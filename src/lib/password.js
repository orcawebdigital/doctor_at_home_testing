'use strict';
const crypto = require('node:crypto');

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function hash(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(password).slice(0, 200), salt, 64, SCRYPT).toString('hex');
  return { algo: 'scrypt', salt, hash: h };
}

function verify(password, rec) {
  if (!rec || !rec.salt || !rec.hash) return false;
  let h;
  const pw = String(password == null ? '' : password).slice(0, 200);
  if (rec.algo === 'pbkdf2-legacy') {
    // password record imported from the old PHP version
    h = crypto.pbkdf2Sync(pw, rec.salt, 120000, rec.hash.length / 2, 'sha256').toString('hex');
  } else {
    h = crypto.scryptSync(pw, rec.salt, 64, SCRYPT).toString('hex');
  }
  const a = Buffer.from(h), b = Buffer.from(rec.hash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const token = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function strongEnough(pw) {
  pw = String(pw || '');
  if (pw.length < 10) return 'Password must be at least 10 characters.';
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Use both letters and numbers in the password.';
  return '';
}

module.exports = { hash, verify, token, sha256, safeEqual, strongEnough };
