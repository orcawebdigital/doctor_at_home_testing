'use strict';
/**
 * Works on rendered HTML: lists every visible text (for the admin "Page text" editor) and
 * swaps in the texts the admin edited. Matching is by the original text, whitespace-normalised.
 */
const { decode, encode } = require('../lib/entities');
const { SECTION_LABELS } = require('../data/defaults');

const SPLIT = /(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<svg[\s\S]*?<\/svg>|<[^>]+>)/gi;
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** replace edited texts. map: { "original text": "new text" } */
function apply(html, map) {
  if (!map || !Object.keys(map).length) return html;
  const body = html.indexOf('<body');
  const head = body > 0 ? html.slice(0, body) : '';
  const rest = body > 0 ? html.slice(body) : html;
  return head + rest.split(SPLIT).map((seg, i) => {
    if (i % 2 === 1 || !seg.trim()) return seg;
    const key = norm(decode(seg));
    if (!key || !own(map, key)) return seg;
    const lead = seg.match(/^\s*/)[0], trail = seg.match(/\s*$/)[0];
    return lead + encode(map[key]) + trail;
  }).join('');
}

function tagLabel(tag) {
  return ({ h1: 'Heading', h2: 'Heading', h3: 'Sub-heading', h4: 'Sub-heading', p: 'Paragraph', a: 'Link / button', button: 'Button', li: 'List item', label: 'Form label', option: 'Dropdown option', span: 'Text', small: 'Small text', strong: 'Bold text', b: 'Bold text', dd: 'Detail', div: 'Text', summary: 'Text', td: 'Text', th: 'Text', i: 'Text', em: 'Text' })[tag] || 'Text';
}

/** returns [{label, anchor, items:[{k,t,n}]}] in page order */
function extract(html) {
  const bodyAt = html.indexOf('<body');
  const rest = bodyAt > 0 ? html.slice(bodyAt) : html;
  const groups = [];
  let cur = null;
  const open = (label, anchor) => { cur = { label, anchor, items: [], byKey: new Map(), auto: !label }; groups.push(cur); };
  open(SECTION_LABELS.top, 'top');
  let tagStack = [];
  let afterH2 = false;
  rest.split(SPLIT).forEach((seg, i) => {
    if (i % 2 === 1) {
      const m = seg.match(/^<\s*(\/)?\s*([a-z0-9]+)([^>]*)>/i);
      if (!m) return;
      const closing = !!m[1], tag = m[2].toLowerCase(), attrs = m[3] || '';
      if (closing) { for (let j = tagStack.length - 1; j >= 0; j--) if (tagStack[j] === tag) { tagStack = tagStack.slice(0, j); break; } return; }
      if (!/\/$/.test(attrs) && !/^(br|img|input|hr|meta|link|path|circle|rect)$/.test(tag)) tagStack.push(tag);
      const id = (attrs.match(/\bid="([^"]+)"/) || [])[1] || '';
      const cls = (attrs.match(/\bclass="([^"]+)"/) || [])[1] || '';
      if (tag === 'header' && /nav/.test(cls)) open(SECTION_LABELS.nav, 'nav');
      else if (tag === 'main') open(SECTION_LABELS.top, 'top');
      else if (tag === 'section') { open(SECTION_LABELS[id] || '', id); afterH2 = false; }
      else if (tag === 'footer') open(SECTION_LABELS.footer, '');
      else if (id === 'pre') open(SECTION_LABELS.pre, '');
      else if (id === 'mm') open(SECTION_LABELS.mm, '');
      else if (id === 'wpop') open(SECTION_LABELS.wpop, '');
      else if (/\bbar\b/.test(cls) && tag === 'div') open(SECTION_LABELS.bar, '');
      return;
    }
    if (!seg.trim()) return;
    const key = norm(decode(seg));
    if (!key || !/[A-Za-z\u0900-\u097F₹]/.test(key)) return;
    const tag = tagStack[tagStack.length - 1] || 'p';
    if (cur.auto && (tag === 'h2' || tag === 'h1') && /^\s*$/.test(cur.label || '')) { cur.label = key.replace(/\*/g, ''); cur.auto = false; }
    const hit = cur.byKey.get(key);
    if (hit) { hit.n++; return; }
    const item = { k: key, t: tagLabel(tag), n: 1 };
    cur.byKey.set(key, item); cur.items.push(item);
  });
  return groups.filter((g) => g.items.length).map((g) => ({ label: g.label || 'Section', anchor: g.anchor || '', items: g.items }));
}

module.exports = { apply, extract, norm };
