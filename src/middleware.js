'use strict';
const config = require('./config');
const { parseCookies } = require('./lib/http');

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";

function clientIp(req) {
  const hops = config.trustProxy;
  if (hops > 0) {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (xff.length) return xff[Math.max(0, xff.length - hops)];
  }
  return req.socket.remoteAddress || '0';
}
function isHttps(req) {
  return !!req.socket.encrypted || (config.trustProxy > 0 && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https');
}

function securityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', CSP + (isHttps(req) ? '; upgrade-insecure-requests' : ''));
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.removeHeader('X-Powered-By');
}

function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  try {
    const host = new URL(o).host;
    // same host, or the public site domain (Vercel) that proxies to this backend (Render)
    return host === req.headers.host || config.allowedHosts.includes(host);
  } catch (e) { return false; }
}

const SESSION_COOKIE = 'dah_admin';
const sessionId = (req) => parseCookies(req)[SESSION_COOKIE] || '';

module.exports = { securityHeaders, clientIp, isHttps, sameOrigin, SESSION_COOKIE, sessionId };
