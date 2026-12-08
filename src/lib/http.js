'use strict';
const { StringDecoder } = require('node:string_decoder');

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch (e) { /* skip */ }
  }
  return out;
}

function setCookie(res, name, value, opts = {}) {
  const bits = [`${name}=${encodeURIComponent(value)}`, 'Path=' + (opts.path || '/'), 'HttpOnly', 'SameSite=Strict'];
  if (opts.secure) bits.push('Secure');
  if (opts.maxAge !== undefined) bits.push('Max-Age=' + opts.maxAge);
  const prev = res.getHeader('Set-Cookie');
  const list = prev ? [].concat(prev) : [];
  list.push(bits.join('; '));
  res.setHeader('Set-Cookie', list);
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const dec = new StringDecoder('utf8');
    let size = 0, data = '';
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error('Request too large'), { status: 413 })); req.destroy(); return; }
      data += dec.write(c);
    });
    req.on('end', () => resolve(data + dec.end()));
    req.on('error', reject);
  });
}

async function readJson(req, limit) {
  const raw = await readBody(req, limit);
  if (!raw) return {};
  try { const j = JSON.parse(raw); return j && typeof j === 'object' ? j : {}; } catch (e) {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}
function json(res, data, status = 200) {
  send(res, status, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
}
function redirect(res, to, status = 302) { send(res, status, '', { Location: to }); }

module.exports = { parseCookies, setCookie, readJson, readBody, send, json, redirect };
