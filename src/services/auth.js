'use strict';
const store = require('../lib/store');
const pw = require('../lib/password');
const mailer = require('../lib/mailer');
const rate = require('../lib/rateLimit');
const config = require('../config');
const { isEmail } = require('../lib/validate');
const content = require('./content');

const SESSION_MS = config.sessionHours * 3600 * 1000;
const RESET_MS = 30 * 60 * 1000;
const loginFails = rate.create(5, 15 * 60 * 1000);
const forgotLimit = rate.create(3, 60 * 60 * 1000);
const resetTries = rate.create(10, 15 * 60 * 1000);

/* ---------- admin account ---------- */
function bootstrap() {
  if (store.read('auth', null)) return;
  const initial = config.admin.password || pw.token(6) + 'A9';
  store.write('auth', { ...pw.hash(initial), updated: new Date().toISOString() });
  if (!config.admin.password) {
    console.log('\n==============================================================');
    console.log(' First start: your ADMIN PASSWORD is:  ' + initial);
    console.log(' Log in at /admin, then change it in Account > Password.');
    console.log(' (Shown only once. Forgot it later? use "Forgot password" or `npm run reset-password`.)');
    console.log('==============================================================\n');
  }
}
const adminEmail = () => (config.admin.email || '').toLowerCase();
const knownEmails = () => [adminEmail(), (content.get().settings.notify_email || '').toLowerCase()].filter(Boolean);

/* ---------- sessions (persisted, so a restart does not log the admin out) ---------- */
function loadSessions() {
  const now = Date.now(), s = store.read('sessions', {});
  for (const k of Object.keys(s)) if (now - s[k].t > SESSION_MS) delete s[k];
  return s;
}
function createSession() {
  const id = pw.token(32), csrf = pw.token(16);
  const s = loadSessions(); s[pw.sha256(id)] = { csrf, t: Date.now() }; store.write('sessions', s);
  return { id, csrf };
}
function getSession(id) {
  if (!id) return null;
  const key = pw.sha256(id), s = store.read('sessions', {}), rec = s[key];
  if (!rec) return null;
  if (Date.now() - rec.t > SESSION_MS) { delete s[key]; store.write('sessions', s); return null; }
  if (Date.now() - rec.t > 60 * 1000) { rec.t = Date.now(); store.write('sessions', s); } // sliding expiry
  return { csrf: rec.csrf };
}
function destroySession(id) { if (!id) return; const s = store.read('sessions', {}); delete s[pw.sha256(id)]; store.write('sessions', s); }
function destroyAllSessions(exceptId) {
  const keep = exceptId ? pw.sha256(exceptId) : null, s = store.read('sessions', {}), n = {};
  if (keep && s[keep]) n[keep] = s[keep];
  store.write('sessions', n);
}

/* ---------- login ---------- */
function login(password, ip) {
  if (!loginFails.left(ip)) return { status: 429, error: 'Too many wrong attempts. Please wait 15 minutes, or use "Forgot password".' };
  if (!pw.verify(password, store.read('auth', null))) {
    loginFails.take(ip);
    return { status: 401, error: 'Wrong password.' };
  }
  loginFails.reset(ip);
  return { ok: true, ...createSession() };
}

function changePassword(current, next, sessionId) {
  if (!pw.verify(current, store.read('auth', null))) return { error: 'Current password is wrong.' };
  const weak = pw.strongEnough(next); if (weak) return { error: weak };
  store.write('auth', { ...pw.hash(next), updated: new Date().toISOString() });
  destroyAllSessions(sessionId);
  return { ok: true };
}

/* ---------- forgot / reset ---------- */
async function forgot(email, ip) {
  const generic = { ok: true, mailConfigured: mailer.configured() };
  if (!forgotLimit.take(ip)) return { status: 429, error: 'Too many reset requests. Please try again in an hour.' };
  email = String(email || '').trim().toLowerCase();
  if (!isEmail(email) || !knownEmails().includes(email)) return generic; // never reveal which emails exist
  const token = pw.token(32);
  const t = store.read('resets', []).filter((r) => r.exp > Date.now());
  t.push({ h: pw.sha256(token), exp: Date.now() + RESET_MS });
  store.write('resets', t.slice(-5));
  const link = `${config.siteUrl}/admin/reset?token=${token}`;
  const text = `Someone asked to reset the admin password for Doctor at Home Delhi.\n\nOpen this link within 30 minutes to choose a new password:\n${link}\n\nIf this was not you, ignore this email - your password has not changed.\n`;
  if (mailer.configured()) {
    try { await mailer.send({ to: email, subject: 'Reset your admin password', text }); } catch (e) { console.error('[mail] reset email failed:', e.message); }
  } else {
    console.log('\n[reset] Email is not configured. Password reset link (valid 30 min):\n' + link + '\n');
  }
  return generic;
}

function checkResetToken(token) {
  const h = pw.sha256(token || '');
  return store.read('resets', []).some((r) => r.exp > Date.now() && pw.safeEqual(r.h, h));
}
function reset(token, next, ip) {
  if (!resetTries.take(ip)) return { status: 429, error: 'Too many attempts. Please wait a few minutes.' };
  if (!checkResetToken(token)) return { error: 'This reset link is invalid or has expired. Please request a new one.' };
  const weak = pw.strongEnough(next); if (weak) return { error: weak };
  store.write('auth', { ...pw.hash(next), updated: new Date().toISOString() });
  store.write('resets', []);          // single use
  destroyAllSessions(null);
  loginFails.reset(ip);
  return { ok: true };
}

module.exports = { bootstrap, login, createSession, getSession, destroySession, changePassword, forgot, checkResetToken, reset, mailerConfigured: mailer.configured };
