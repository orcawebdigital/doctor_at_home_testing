'use strict';
/** Trim, strip control characters, cap the length. multi=true keeps line breaks. */
function clean(v, max, multi = false) {
  let s = String(v == null ? '' : v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  if (!multi) s = s.replace(/\s+/g, ' ');
  return Array.from(s.trim()).slice(0, max).join('');
}
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '')) && String(e).length <= 120;
const digits = (v) => String(v == null ? '' : v).replace(/\D/g, '');
const isHex = (v) => /^[a-f0-9]{4,32}$/.test(String(v || ''));
function safeLink(l) {
  l = clean(l, 200);
  return /^(https?:\/\/|\/|tel:|#|[\w.\-]+\.html)/i.test(l) && !/^\s*javascript:/i.test(l) ? l : '';
}
const isColor = (v) => /^#[0-9a-f]{6}$/i.test(String(v || ''));
module.exports = { clean, isEmail, digits, isHex, safeLink, isColor };
