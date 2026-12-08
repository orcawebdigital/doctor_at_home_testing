'use strict';
const config = require('./config');
const { create } = require('./lib/router');
const { send, json } = require('./lib/http');
const { serve } = require('./lib/static');
const { securityHeaders, clientIp } = require('./middleware');

const router = create();
require('./routes/public').register(router);
require('./routes/admin').register(router);

async function handle(req, res) {
  securityHeaders(req, res);
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname.replace(/\/{2,}/g, '/');
  const ctx = { req, res, url, ip: clientIp(req), params: {} };

  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST') return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD, POST' });

  const m = router.match(req.method, pathname);
  if (m) { ctx.params = m.params; return m.handler(ctx); }

  if ((req.method === 'GET' || req.method === 'HEAD') && !pathname.startsWith('/api/')) {
    if (serve(req, res, config.publicDir, pathname)) return;
    // friendly 404 page (status 404)
    const body = require('./lib/template').render('', 'notfound', {});
    return send(res, 404, body, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
  }
  return json(res, { error: 'Not found' }, 404);
}

function onRequest(req, res) {
  Promise.resolve(handle(req, res)).catch((err) => {
    const status = err.status || 500;
    if (status === 500) console.error('[error]', req.method, req.url, err);
    if (res.headersSent) return res.end();
    json(res, { error: status === 500 ? 'Something went wrong on the server.' : err.message }, status);
  });
}
module.exports = { onRequest };
