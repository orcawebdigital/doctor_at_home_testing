'use strict';
const path = require('node:path');
const fs = require('node:fs');

// Tiny .env loader (no dependency). Real environment variables always win.
(function loadEnv() {
  const file = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
    if (!m || line.trim().startsWith('#')) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
})();

const env = process.env;
const root = path.join(__dirname, '..');
const flag = (v, d = false) => (v === undefined || v === '' ? d : /^(1|true|yes|on)$/i.test(String(v)));

module.exports = {
  root,
  isProd: env.NODE_ENV === 'production',
  port: parseInt(env.PORT, 10) || 3000,
  siteUrl: (env.SITE_URL || 'https://doctorathomedelhi.in').replace(/\/+$/, ''),
  // number of reverse proxies in front of this server (0 = none). TRUST_PROXY=1 is right for most hosts.
  trustProxy: /^\d+$/.test(env.TRUST_PROXY || '') ? parseInt(env.TRUST_PROXY, 10) : (flag(env.TRUST_PROXY, false) ? 1 : 0),
  // hostnames allowed to call the API from a browser (your public site domain). SITE_URL's host is always allowed.
  allowedHosts: [env.SITE_URL || 'https://doctorathomedelhi.in'].concat((env.ALLOWED_ORIGINS || '').split(',')).map((s) => s.trim()).filter(Boolean).map((s) => { try { return new URL(/^https?:/.test(s) ? s : 'https://' + s).host; } catch (e) { return ''; } }).filter(Boolean),
  dataDir: path.resolve(root, env.DATA_DIR || './data'),
  publicDir: path.join(root, 'public'),
  viewsDir: path.join(root, 'views'),
  admin: {
    email: env.ADMIN_EMAIL || 'Safdarjungdoctorathome@gmail.com',
    password: env.ADMIN_PASSWORD || '',
  },
  smtp: {
    host: env.SMTP_HOST || '',
    port: parseInt(env.SMTP_PORT, 10) || 465,
    secure: flag(env.SMTP_SECURE, (parseInt(env.SMTP_PORT, 10) || 465) === 465),
    user: env.SMTP_USER || '',
    pass: env.SMTP_PASS || '',
    from: env.MAIL_FROM || '',
  },
  sessionHours: 2,
  maxDoctors: 24,
};
