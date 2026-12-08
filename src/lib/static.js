'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.svg', '.txt']);
const gz = new Map();

/** Serve a file from rootDir. Returns false if there is no such file. */
function serve(req, res, rootDir, rel) {
  let p;
  try { p = decodeURIComponent(rel); } catch (e) { return false; }
  if (p.includes('\0') || p.split('/').some((seg) => seg.startsWith('.'))) return false;
  const file = path.join(rootDir, path.normalize(p));
  if (!file.startsWith(rootDir + path.sep)) return false;
  let st;
  try { st = fs.statSync(file); } catch (e) { return false; }
  if (!st.isFile()) return false;
  const ext = path.extname(file).toLowerCase();
  const etag = '"' + st.size.toString(16) + '-' + Math.floor(st.mtimeMs).toString(16) + '"';
  const versioned = /[?&]v=/.test(req.url);
  const headers = {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    ETag: etag,
    // Versioned URLs (?v=hash) never change -> cache for a year. Anything else must be re-checked, so an old file can never get stuck.
    'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : (/\.(css|js|html)$/.test(ext) ? 'no-cache' : 'public, max-age=86400'),
    Vary: 'Accept-Encoding',
  };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); res.end(); return true; }
  let body = null, enc = '';
  if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    const hit = gz.get(file);
    if (hit && hit.etag === etag) body = hit.buf; else { body = zlib.gzipSync(fs.readFileSync(file)); gz.set(file, { etag, buf: body }); }
    enc = 'gzip';
  }
  if (!body) body = fs.readFileSync(file);
  if (enc) headers['Content-Encoding'] = enc;
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
  return true;
}
module.exports = { serve };
