'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { json, readJson, send, setCookie, redirect } = require('../lib/http');
const { render } = require('../lib/template');
const { sameOrigin, isHttps, SESSION_COOKIE, sessionId } = require('../middleware');
const config = require('../config');
const auth = require('../services/auth');
const content = require('../services/content');
const doctors = require('../services/doctors');
const requests = require('../services/requests');
const site = require('../services/site');
const mailer = require('../lib/mailer');
const { PAGES, byKey } = require('../data/pages');
const { DEFAULT_FAQS, DEFAULT_SETTINGS, DEFAULT_THEME } = require('../data/defaults');
const { isHex } = require('../lib/validate');

// address that receives password-reset links (settings override, else ADMIN_EMAIL)
const resetEmail = () => content.get().settings.notify_email || config.admin.email;

function shell(res) {
  const html = render('', 'admin', { css: site.assetUrl('admin/admin.css'), js: site.assetUrl('admin/admin.js') });
  send(res, 200, html, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
}

/** wraps a handler so it needs a valid session (+ CSRF token on anything that changes data) */
function secured(fn) {
  return async (ctx) => {
    const { req, res } = ctx;
    const sid = sessionId(req);
    const s = auth.getSession(sid);
    if (!s) return json(res, { error: 'login' }, 401);
    if (req.method !== 'GET') {
      if (!sameOrigin(req) || req.headers['x-csrf'] !== s.csrf) return json(res, { error: 'Session expired. Please reload the page.' }, 403);
    }
    ctx.session = { id: sid, csrf: s.csrf };
    return fn(ctx);
  };
}
const reply = (res, r, okStatus = 200) => json(res, r, r && r.error ? (r.status || 400) : okStatus);

function register(router) {
  // ---- the admin app (one HTML page, JS does the rest) ----
  router.add('GET', '/admin', ({ res }) => shell(res));
  router.add('GET', '/admin/reset', ({ res }) => shell(res));
  router.add('GET', '/admin\\.html', ({ res }) => redirect(res, '/admin', 301));

  // live preview used by the "Page text" editor
  router.add('GET', '/admin/preview/:key', ({ req, res, params }) => {
    if (!auth.getSession(sessionId(req))) return redirect(res, '/admin');
    const page = byKey[params.key];
    if (!page) return send(res, 404, 'Not found');
    send(res, 200, site.getPage(page, { preview: true }), { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
  });

  // ---- session ----
  router.add('GET', '/api/admin/session', ({ req, res }) => {
    const s = auth.getSession(sessionId(req));
    if (!s) return json(res, { error: 'login' }, 401);
    json(res, { ok: 1, csrf: s.csrf });
  });
  router.add('POST', '/api/admin/login', async ({ req, res, ip }) => {
    if (!sameOrigin(req)) return json(res, { error: 'Blocked' }, 403);
    const b = await readJson(req);
    await new Promise((r) => setTimeout(r, 400)); // slows down guessing
    const r = auth.login(b.password, ip);
    if (r.error) return json(res, { error: r.error }, r.status);
    setCookie(res, SESSION_COOKIE, r.id, { secure: isHttps(req), maxAge: config.sessionHours * 3600 });
    json(res, { ok: 1, csrf: r.csrf });
  });
  router.add('POST', '/api/admin/logout', ({ req, res }) => {
    auth.destroySession(sessionId(req));
    setCookie(res, SESSION_COOKIE, '', { secure: isHttps(req), maxAge: 0 });
    json(res, { ok: 1 });
  });
  router.add('POST', '/api/admin/forgot', async ({ req, res, ip }) => {
    if (!sameOrigin(req)) return json(res, { error: 'Blocked' }, 403);
    const b = await readJson(req);
    const r = await auth.forgot(b.email, ip);
    if (r.error) return json(res, { error: r.error }, r.status || 400);
    json(res, { ok: 1, mailConfigured: r.mailConfigured });
  });
  router.add('GET', '/api/admin/reset-check', ({ res, url }) => json(res, { valid: auth.checkResetToken(url.searchParams.get('token')) }));
  router.add('POST', '/api/admin/reset', async ({ req, res, ip }) => {
    if (!sameOrigin(req)) return json(res, { error: 'Blocked' }, 403);
    const b = await readJson(req);
    const r = auth.reset(String(b.token || ''), String(b.password || ''), ip);
    reply(res, r);
  });

  // ---- data ----
  router.add('GET', '/api/admin/overview', secured(({ res }) => {
    json(res, {
      requests: requests.all(),
      content: content.get(),
      doctors: doctors.list(),
      pages: PAGES.map((p) => ({ key: p.key, label: p.label, url: p.url, title: p.title, description: p.description })),
      defaults: { settings: DEFAULT_SETTINGS, theme: DEFAULT_THEME, faqs: DEFAULT_FAQS.map((f) => [f[0], f[1].replace(/<[^>]+>/g, '')]) },
      mail: { configured: mailer.configured(), to: resetEmail() },
      siteUrl: config.siteUrl,
      statuses: requests.STATUS,
    });
  }));
  router.add('GET', '/api/admin/texts/:page', secured(({ res, params }) => {
    if (!byKey[params.page]) return json(res, { error: 'Unknown page' }, 404);
    json(res, { groups: site.editableTexts(params.page) });
  }));
  router.add('POST', '/api/admin/content', secured(async ({ req, res }) => {
    const r = content.save(await readJson(req, 512 * 1024));
    reply(res, r);
  }));

  // ---- requests ----
  router.add('POST', '/api/admin/requests/:id/status', secured(async ({ req, res, params }) => {
    const b = await readJson(req);
    reply(res, isHex(params.id) ? requests.setStatus(params.id, b.status) : { error: 'Bad id' });
  }));
  router.add('POST', '/api/admin/requests/:id/delete', secured(({ res, params }) => {
    reply(res, isHex(params.id) ? requests.remove(params.id) : { error: 'Bad id' });
  }));

  // ---- doctors ----
  router.add('POST', '/api/admin/doctors', secured(async ({ req, res }) => {
    const b = await readJson(req, 900 * 1024);
    const r = doctors.save(b.doctor);
    if (r.error) return json(res, r, 400);
    if (b.photo) { const p = doctors.setPhoto(b.doctor.id, b.photo); if (p.error) return json(res, { ...p, doctors: doctors.list() }, 400); }
    else if (b.removePhoto) doctors.deletePhoto(b.doctor.id);
    json(res, { ok: 1, doctors: doctors.list() });
  }));
  router.add('POST', '/api/admin/doctors/:id/delete', secured(({ res, params }) => reply(res, doctors.remove(params.id))));
  router.add('POST', '/api/admin/doctors/:id/active', secured(async ({ req, res, params }) => {
    const b = await readJson(req); reply(res, doctors.setActive(params.id, !!b.active));
  }));
  router.add('POST', '/api/admin/doctors/:id/move', secured(async ({ req, res, params }) => {
    const b = await readJson(req); reply(res, doctors.move(params.id, Number(b.dir) < 0 ? -1 : 1));
  }));

  // ---- account ----
  router.add('POST', '/api/admin/password', secured(async ({ req, res, session }) => {
    const b = await readJson(req);
    reply(res, auth.changePassword(b.current, b.next, session.id));
  }));
  router.add('POST', '/api/admin/test-mail', secured(async ({ res }) => {
    if (!mailer.configured()) return json(res, { error: 'Email is not set up on the server yet. Add the SMTP_* settings (see README).' }, 400);
    const to = resetEmail();
    try { await mailer.send({ to, subject: 'Test email from your website admin', text: 'This is a test. If you can read this, password-reset emails will reach you.' }); json(res, { ok: 1, to }); }
    catch (e) { json(res, { error: 'Could not send: ' + e.message }, 502); }
  }));
}
module.exports = { register };
