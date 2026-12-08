'use strict';
const { json, readJson, send, redirect } = require('../lib/http');
const rate = require('../lib/rateLimit');
const config = require('../config');
const store = require('../lib/store');
const { sameOrigin } = require('../middleware');
const { isHex } = require('../lib/validate');
const { PAGES, byUrl } = require('../data/pages');
const site = require('../services/site');
const requests = require('../services/requests');

const requestLimit = rate.create(5, 60 * 60 * 1000);

function register(router) {
  // ---- pages ----
  for (const page of PAGES) {
    router.add('GET', page.url === '/' ? '/' : page.url.replace(/\./g, '\\.'), ({ req, res }) => {
      const html = site.getPage(page);
      const body = Buffer.from(html);
      send(res, 200, req.method === 'HEAD' ? undefined : body, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Length': body.length });
    });
    if (page.url !== '/') {
      const clean = page.url.replace(/\.html$/, '');
      router.add('GET', clean, ({ res }) => redirect(res, page.url, 301)); // /how-it-works -> /how-it-works.html
    }
  }
  router.add('GET', '/index\\.html', ({ res }) => redirect(res, '/', 301));

  router.add('GET', '/robots\\.txt', ({ res }) => send(res, 200, site.robots(), { 'Content-Type': 'text/plain; charset=utf-8' }));
  router.add('GET', '/sitemap\\.xml', ({ res }) => send(res, 200, site.sitemap(), { 'Content-Type': 'application/xml; charset=utf-8' }));
  router.add('GET', '/healthz', ({ res }) => json(res, { ok: true }));

  // ---- doctor photos ----
  router.add('GET', '/media/doctor/:file', ({ res, params }) => {
    const id = params.file.replace(/\.jpg$/, '');
    const buf = isHex(id) ? store.readPhoto(id) : null;
    if (!buf) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
    send(res, 200, buf, { 'Content-Type': 'image/jpeg', 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=86400' });
  });

  // ---- home visit request slip ----
  router.add('POST', '/api/request', async ({ req, res, ip }) => {
    if (!sameOrigin(req)) return json(res, { error: 'Blocked' }, 403);
    const b = await readJson(req);
    if (b.website) return json(res, { ok: 1 });                      // bot trap field
    if (!requestLimit.take(ip)) return json(res, { error: 'Too many requests from your connection. Please call us instead.' }, 429);
    const r = await requests.create(b);
    if (r.error) return json(res, r, 400);
    json(res, { ok: 1 });
  });
}
module.exports = { register };
