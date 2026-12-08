'use strict';
/** Builds public pages: template + live content (doctors, FAQs, reviews, banner, edited texts, settings). */
const fs = require('node:fs');
const path = require('node:path');
const { render, escapeHtml } = require('../lib/template');
const { encode } = require('../lib/entities');
const config = require('../config');
const content = require('./content');
const doctors = require('./doctors');
const textmap = require('./textmap');
const { PAGES, byKey } = require('../data/pages');
const { DEFAULT_SETTINGS, DEFAULT_THEME, DEFAULT_FAQS, MARQUEE } = require('../data/defaults');

/* ---------- cache-busted asset URLs: /css/style.css?v=<hash of file>, so browsers never keep an old CSS ---------- */
const assetCache = new Map();
function assetUrl(rel) {
  const file = path.join(config.publicDir, rel);
  let v = 'x';
  try {
    const st = fs.statSync(file), hit = assetCache.get(rel);
    if (hit && hit.m === st.mtimeMs) return hit.url;
    v = require('node:crypto').createHash('md5').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
    const url = '/' + rel + '?v=' + v;
    assetCache.set(rel, { m: st.mtimeMs, url });
    return url;
  } catch (e) { return '/' + rel; }
}

const X = '<svg width="16" height="16" viewBox="0 0 64 64"><path d="M24 6h16v18h18v16H40v18H24V40H6V24h18z" fill="currentColor"/></svg>';
function marquee(items) { let a = []; for (let i = 0; i < 4; i++) a = a.concat(items); return a.map((t) => '<span class="mi">' + escapeHtml(t) + X + '</span>').join(''); }

function faqs(c) {
  const list = c.faqs.length ? c.faqs.map((f) => ({ q: escapeHtml(f[0]), a: escapeHtml(f[1]).replace(/\n/g, '<br>') })) : DEFAULT_FAQS.map((f) => ({ q: escapeHtml(f[0]), a: f[1] }));
  return list.map((f, i) => ({ ...f, open: i ? '' : ' o', expanded: i ? 'false' : 'true', delay: (i * 0.05).toFixed(2) }));
}

function themeStyle(c) {
  const rules = Object.keys(DEFAULT_THEME).filter((k) => c.theme[k] && c.theme[k].toLowerCase() !== DEFAULT_THEME[k]).map((k) => `--${k}:${c.theme[k]}`);
  return rules.length ? `<style>:root{${rules.join(';')}}</style>` : '';
}

function bannerHtml(c) {
  const b = c.banner;
  if (!b || !b.on || !b.text) return '';
  const inner = b.link ? `<a href="${escapeHtml(b.link)}">${escapeHtml(b.text)}</a>` : `<span>${escapeHtml(b.text)}</span>`;
  return `<div class="ann" role="status">${inner}</div>`;
}

function jsonld(page) {
  return page.jsonld.map((s) => `<script type="application/ld+json">${s.split('{{SITE}}').join(config.siteUrl)}</script>`).join('\n');
}

/** phone / fee edited in admin replace the original everywhere on the page (text, links, structured data) */
function applySettings(html, c) {
  const S = content.effectiveSettings(c);
  for (const k of ['phoneDisp', 'phone', 'fee']) {
    if (S[k] && S[k] !== DEFAULT_SETTINGS[k]) html = html.split(DEFAULT_SETTINGS[k]).join(k === 'fee' ? encode(S[k]) : S[k]);
  }
  return html;
}

const cache = new Map();
function buildPage(page, opts = {}) {
  const c = content.getPublic();
  const seo = c.seo[page.key] || {};
  const title = seo.title || page.title, description = seo.description || page.description;
  const data = {
    doctors: doctors.publicList(),
    faqs: faqs(c),
    reviews: c.reviews,
    mt1: marquee(MARQUEE[0]), mt2: marquee(MARQUEE[1]),
  };
  const main = render('pages', page.view, data);
  const preview = !!opts.preview;
  let html = render('', 'layout', {
    title, description, robots: preview ? 'noindex' : 'index, follow, max-image-preview:large',
    canonical: config.siteUrl + page.url, ogImage: config.siteUrl + '/og-image.png',
    jsonld: jsonld(page), themeStyle: themeStyle(c), banner: bannerHtml(c),
    bodyClass: (c.banner.on && c.banner.text ? 'hasann ' : '') + (preview ? 'preview' : ''),
    preloader: page.key === 'index.html' && !preview, popup: !preview,
    main, asset: { css: assetUrl('css/style.css'), boot: assetUrl('js/boot.js'), main: assetUrl('js/main.js'), popup: assetUrl('js/popup.js') },
    act: { home: page.nav === 'home' ? ' act' : '', how: page.nav === 'how' ? ' act' : '', book: page.nav === 'book' ? ' act' : '', about: page.nav === 'about' ? ' act' : '' },
  });
  html = textmap.apply(html, c.texts[page.key]);
  return applySettings(html, c);
}

function getPage(page, opts = {}) {
  if (opts.preview || !config.isProd) return buildPage(page, opts);
  const key = page.key + '@' + content.getRevision();
  if (!cache.has(key)) { if (cache.size > 40) cache.clear(); cache.set(key, buildPage(page)); }
  return cache.get(key);
}

/** original (unedited) texts of a page, grouped by section, for the admin text editor */
const textCache = new Map();
function editableTexts(pageKey) {
  const page = byKey[pageKey];
  if (!page) return [];
  const sig = pageKey + '@' + Math.max(...['pages/' + page.view + '.html', 'partials/header.html', 'partials/footer.html'].map((f) => { try { return fs.statSync(path.join(config.viewsDir, f)).mtimeMs; } catch (e) { return 0; } }));
  if (textCache.has(sig)) return textCache.get(sig);
  const data = { doctors: [], faqs: faqs({ faqs: [] }), reviews: [], mt1: marquee(MARQUEE[0]), mt2: marquee(MARQUEE[1]) };
  const main = render('pages', page.view, data);
  const html = render('', 'layout', {
    title: '', description: '', robots: '', canonical: '', ogImage: '', jsonld: '', themeStyle: '', banner: '', bodyClass: '', preloader: true, popup: true,
    main, asset: { css: '', boot: '', main: '', popup: '' }, act: {},
  });
  const groups = textmap.extract(html);
  textCache.clear(); textCache.set(sig, groups);
  return groups;
}

function robots() { return `User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${config.siteUrl}/sitemap.xml\n`; }
function sitemap() {
  const items = PAGES.map((p) => `<url><loc>${config.siteUrl}${p.url}</loc></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`;
}

module.exports = { getPage, editableTexts, robots, sitemap, assetUrl };
