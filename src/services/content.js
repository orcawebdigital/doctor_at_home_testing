'use strict';
const store = require('../lib/store');
const { clean, isEmail, digits, isColor, safeLink } = require('../lib/validate');
const { DEFAULT_SETTINGS, DEFAULT_THEME } = require('../data/defaults');
const { PAGES } = require('../data/pages');

let revision = 1;
const bump = () => { revision++; };
const getRevision = () => revision;

function shape(c) {
  c = c && typeof c === 'object' && !Array.isArray(c) ? c : {};
  const o = {
    settings: { ...(c.settings || {}) },
    theme: { ...(c.theme || {}) },
    texts: c.texts && !Array.isArray(c.texts) ? c.texts : {},
    seo: c.seo && !Array.isArray(c.seo) ? c.seo : {},
    faqs: Array.isArray(c.faqs) ? c.faqs : [],
    reviews: Array.isArray(c.reviews) ? c.reviews : [],
    banner: { on: false, text: '', link: '', ...(c.banner || {}) },
    doctors: Array.isArray(c.doctors) ? c.doctors : [],
  };
  return o;
}

function get() { return shape(store.read('content', {})); }

/** Same as get() but never leaks private fields (notify email) - used for rendering public pages. */
function getPublic() {
  const c = get();
  delete c.settings.notify_email;
  return c;
}

/** Validate + save everything except doctors (doctors have their own endpoints). */
function save(body) {
  const b = body && typeof body === 'object' ? body : {};
  const out = { settings: {}, theme: {}, texts: {}, seo: {}, faqs: [], reviews: [], banner: { on: false, text: '', link: '' } };
  const s = b.settings || {};
  if (s.phoneDisp) out.settings.phoneDisp = clean(s.phoneDisp, 40);
  if (s.phone) {
    const d = digits(s.phone);
    if (d.length < 10 || d.length > 15) return { error: 'Phone number for links should be 10 to 15 digits with country code (e.g. 917015401570).' };
    out.settings.phone = d;
  }
  if (s.fee) out.settings.fee = clean(s.fee, 30);
  if (s.notify_email) {
    if (!isEmail(s.notify_email)) return { error: 'The email address is not valid.' };
    out.settings.notify_email = clean(s.notify_email, 120);
  }
  for (const k of Object.keys(DEFAULT_THEME)) if (isColor((b.theme || {})[k])) out.theme[k] = b.theme[k];
  for (const pg of PAGES) {
    const m = (b.texts || {})[pg.key];
    if (m && typeof m === 'object') {
      let i = 0;
      for (const [k, v] of Object.entries(m)) {
        if (++i > 800) break;
        if (typeof v !== 'string' || k === v) continue;
        out.texts[pg.key] = out.texts[pg.key] || {};
        out.texts[pg.key][clean(k, 1500, true)] = clean(v, 2000, true);
      }
    }
    const sp = (b.seo || {})[pg.key];
    if (sp && typeof sp === 'object') {
      const t = clean(sp.title, 90), d = clean(sp.description, 220);
      if (t || d) out.seo[pg.key] = { title: t, description: d };
    }
  }
  for (const f of (Array.isArray(b.faqs) ? b.faqs : []).slice(0, 40)) {
    if (Array.isArray(f) && clean(f[0], 200) && clean(f[1], 1500, true)) out.faqs.push([clean(f[0], 200), clean(f[1], 1500, true)]);
  }
  for (const r of (Array.isArray(b.reviews) ? b.reviews : []).slice(0, 30)) {
    if (r && clean(r.name, 60) && clean(r.text, 500, true)) out.reviews.push({ name: clean(r.name, 60), text: clean(r.text, 500, true) });
  }
  const bn = b.banner || {};
  out.banner = { on: !!bn.on, text: clean(bn.text, 160), link: safeLink(bn.link) };
  store.update('content', {}, (cur) => ({ ...out, doctors: shape(cur).doctors }));
  bump();
  return { ok: true };
}

/** effective settings = defaults + admin overrides */
const effectiveSettings = (c) => ({ ...DEFAULT_SETTINGS, ...(c || get()).settings });

module.exports = { get, getPublic, save, shape, bump, getRevision, effectiveSettings };
