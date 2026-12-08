'use strict';
const test = require('node:test');
const assert = require('node:assert');
const net = require('node:net');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

// isolated data dir + fake SMTP server (plain, no TLS) so "forgot password" can be tested end to end
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dah-test-'));
const mails = [];
const smtp = net.createServer((s) => {
  let data = '', inData = false;
  s.write('220 fake\r\n');
  s.on('data', (d) => {
    data += d.toString();
    while (true) {
      if (inData) { const i = data.indexOf('\r\n.\r\n'); if (i < 0) break; mails.push(data.slice(0, i)); data = data.slice(i + 5); inData = false; s.write('250 queued\r\n'); continue; }
      const i = data.indexOf('\r\n'); if (i < 0) break;
      const line = data.slice(0, i); data = data.slice(i + 2);
      if (/^EHLO/.test(line)) s.write('250 ok\r\n');
      else if (/^AUTH LOGIN/.test(line)) s.write('334 VXNlcm5hbWU6\r\n');
      else if (/^(MAIL|RCPT)/.test(line)) s.write('250 ok\r\n');
      else if (line === 'DATA') { inData = true; s.write('354 go\r\n'); }
      else if (line === 'QUIT') { s.write('221 bye\r\n'); s.end(); }
      else s.write(/^[A-Za-z0-9+/=]+$/.test(line) ? (mails.authCount = (mails.authCount || 0) + 1, mails.authCount % 2 ? '334 UGFzc3dvcmQ6\r\n' : '235 ok\r\n') : '250 ok\r\n');
    }
  });
});

let server, base, smtpPort;
test.before(async () => {
  await new Promise((r) => smtp.listen(0, '127.0.0.1', r));
  smtpPort = smtp.address().port;
  Object.assign(process.env, { DATA_DIR: dir, ADMIN_PASSWORD: 'Test12345pw', ADMIN_EMAIL: 'admin@example.com', SITE_URL: 'http://site.test', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtpPort), SMTP_SECURE: '0', SMTP_USER: 'u', SMTP_PASS: 'p', MAIL_FROM: 'Site <noreply@site.test>' });
  require('../src/services/auth').bootstrap();
  server = http.createServer(require('../src/app').onRequest);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.after(() => { server.close(); smtp.close(); fs.rmSync(dir, { recursive: true, force: true }); });

async function call(method, url, body, headers = {}) {
  const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = null; }
  return { status: r.status, json: j, text: t, headers: r.headers };
}
async function login() {
  const r = await call('POST', '/api/admin/login', { password: 'Test12345pw' });
  assert.equal(r.status, 200);
  return { cookie: r.headers.get('set-cookie').split(';')[0], csrf: r.json.csrf };
}
const H = (s) => ({ cookie: s.cookie, 'x-csrf': s.csrf });

test('public pages render, home has no "Ready when you are", assets are cache-busted', async () => {
  for (const p of ['/', '/how-it-works.html', '/book-visit.html', '/about.html', '/privacy.html', '/terms.html']) {
    const r = await call('GET', p); assert.equal(r.status, 200, p); assert.match(r.text, /<main id="top">/);
  }
  const home = (await call('GET', '/')).text;
  assert.ok(!home.includes('Ready when you are'));
  assert.match(home, /\/css\/style\.css\?v=[a-f0-9]{8}/);
  assert.equal((await call('GET', '/nope')).status, 404);
  assert.equal((await call('GET', '/how-it-works')).status, 301);
});

test('admin API needs login + CSRF', async () => {
  assert.equal((await call('GET', '/api/admin/overview')).status, 401);
  assert.equal((await call('POST', '/api/admin/login', { password: 'bad' })).status, 401);
  const s = await login();
  assert.equal((await call('GET', '/api/admin/overview', undefined, { cookie: s.cookie })).status, 200);
  assert.equal((await call('POST', '/api/admin/content', {}, { cookie: s.cookie })).status, 403); // no CSRF header
});

test('doctors: add, show on site, hide, reorder, remove', async () => {
  const s = await login();
  const mk = (id, name) => call('POST', '/api/admin/doctors', { doctor: { id, name, role: 'GP', active: true } }, H(s));
  assert.equal((await mk('aa11', 'Dr. One')).status, 200);
  assert.equal((await mk('bb22', 'Dr. Two')).status, 200);
  let home = (await call('GET', '/')).text;
  assert.ok(home.includes('Dr. One') && home.includes('Dr. Two'));
  let r = await call('POST', '/api/admin/doctors/aa11/move', { dir: 1 }, H(s)); assert.equal(r.json.doctors[0].id, 'bb22');
  await call('POST', '/api/admin/doctors/aa11/active', { active: false }, H(s));
  home = (await call('GET', '/')).text; assert.ok(!home.includes('Dr. One') && home.includes('Dr. Two'));
  r = await call('POST', '/api/admin/doctors/aa11/delete', {}, H(s)); assert.equal(r.json.doctors.length, 1);
  await call('POST', '/api/admin/doctors/bb22/delete', {}, H(s));
  assert.ok((await call('GET', '/')).text.includes('Doctor profiles coming soon'));
  assert.equal((await mk('cc33', '')).status, 400);                                            // name required
  assert.equal((await call('POST', '/api/admin/doctors', { doctor: { id: '<x>', name: 'X' } }, H(s))).status, 400); // bad id
});

test('request slip: validation, saved + listed in admin, NO email is sent', async () => {
  assert.equal((await call('POST', '/api/request', { name: 'A', mobile: '123' })).status, 400);
  const before = mails.length;
  const ok = await call('POST', '/api/request', { name: 'Ravi', mobile: '+91 98765 43210', locality: 'Saket', concern: 'Fever', consent: 1 });
  assert.equal(ok.status, 200);
  const s = await login();
  const ov = await call('GET', '/api/admin/overview', undefined, { cookie: s.cookie });
  assert.equal(ov.json.requests[0].mobile, '9876543210');
  assert.equal(mails.length, before);                       // requests go to WhatsApp, not email
});

test('page text edits + phone/fee settings apply on the site', async () => {
  const s = await login();
  const c = (await call('GET', '/api/admin/overview', undefined, { cookie: s.cookie })).json.content;
  c.texts = { 'index.html': { 'Request a home visit': 'Book a visit now' } };
  c.settings = { phoneDisp: '+91 99999 11111', phone: '919999911111', fee: '₹999' };
  c.banner = { on: true, text: 'Open on Diwali', link: '/book-visit.html' };
  assert.equal((await call('POST', '/api/admin/content', c, H(s))).status, 200);
  const home = (await call('GET', '/')).text;
  assert.ok(home.includes('Book a visit now') && home.includes('+91 99999 11111') && home.includes('tel:+919999911111') && home.includes('₹999') && home.includes('Open on Diwali'));
  assert.ok(!home.includes('70154 01570'));
});

test('forgot + reset password by email link', async () => {
  const before = mails.length;
  const unknown = await call('POST', '/api/admin/forgot', { email: 'stranger@example.com' });
  assert.equal(unknown.status, 200); assert.equal(mails.length, before);          // same answer, no email
  const ok = await call('POST', '/api/admin/forgot', { email: 'admin@example.com' });
  assert.equal(ok.status, 200); assert.equal(mails.length, before + 1);
  const body = Buffer.from(mails[mails.length - 1].split('\r\n\r\n').pop().replace(/\r\n/g, ''), 'base64').toString();
  const token = /token=([a-f0-9]{64})/.exec(body)[1];
  assert.equal((await call('GET', '/api/admin/reset-check?token=' + token)).json.valid, true);
  assert.equal((await call('POST', '/api/admin/reset', { token, password: 'short' })).status, 400);
  assert.equal((await call('POST', '/api/admin/reset', { token, password: 'BrandNew2026pass' })).status, 200);
  assert.equal((await call('GET', '/api/admin/reset-check?token=' + token)).json.valid, false); // single use
  assert.equal((await call('POST', '/api/admin/login', { password: 'Test12345pw' })).status, 401);
  assert.equal((await call('POST', '/api/admin/login', { password: 'BrandNew2026pass' })).status, 200);
});

test('legacy PHP password hash is accepted', () => {
  const crypto = require('node:crypto'), pw = require('../src/lib/password');
  const salt = 'abc123', hash = crypto.pbkdf2Sync('oldPass99', salt, 120000, 32, 'sha256').toString('hex');
  assert.ok(pw.verify('oldPass99', { algo: 'pbkdf2-legacy', salt, hash }));
  assert.ok(!pw.verify('nope', { algo: 'pbkdf2-legacy', salt, hash }));
});

test('API accepts the Vercel (public site) origin and rejects strangers', async () => {
  const ok = await fetch(base + '/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://site.test' }, body: JSON.stringify({ name: 'Origin Ok', mobile: '9876543211', locality: 'Saket', concern: 'Cold', consent: 1 }) });
  assert.equal(ok.status, 200);
  const bad = await fetch(base + '/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://evil.example' }, body: JSON.stringify({ name: 'Bad', mobile: '9876543211', locality: 'Saket', concern: 'Cold', consent: 1 }) });
  assert.equal(bad.status, 403);
});

test('about page is rebuilt with sections', async () => {
  const t = (await call('GET', '/about.html')).text;
  for (const s of ['about-stats', 'about-steps', 'about-promise', 'about-contact']) assert.ok(t.includes(s), s);
});
