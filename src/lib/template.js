'use strict';
/**
 * Very small template engine (no dependencies).
 *   {{ path }}            HTML-escaped value
 *   {{{ path }}}          raw value
 *   {{> partial }}        include views/partials/partial.html
 *   {{#if path}}..{{else}}..{{/if}}
 *   {{#each path}}..{{/each}}   (inside: fields of the item, "." = the item itself)
 */
const fs = require('node:fs');
const path = require('node:path');
const { viewsDir } = require('../config');

const cache = new Map();
const TAG = /\{\{\{\s*([^}]+?)\s*\}\}\}|\{\{\s*([#\/>]?)\s*([^}]*?)\s*\}\}/g;

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function lookup(ctx, expr) {
  if (expr === '.') return ctx[ctx.length - 1];
  const parts = expr.split('.');
  for (let i = ctx.length - 1; i >= 0; i--) {
    let cur = ctx[i];
    if (cur == null || typeof cur !== 'object') continue;
    if (!(parts[0] in cur)) continue;
    for (const p of parts) {
      if (cur == null) return undefined;
      cur = cur[p];
    }
    return cur;
  }
  return undefined;
}

function parse(src) {
  // returns an AST: [{t:'text',v}, {t:'esc',v}, {t:'raw',v}, {t:'inc',v}, {t:'if',v,yes,no}, {t:'each',v,body}]
  const root = [];
  const stack = [{ node: null, list: root }];
  let last = 0, m;
  TAG.lastIndex = 0;
  const push = (n) => stack[stack.length - 1].list.push(n);
  while ((m = TAG.exec(src))) {
    if (m.index > last) push({ t: 'text', v: src.slice(last, m.index) });
    last = TAG.lastIndex;
    if (m[1] !== undefined) { push({ t: 'raw', v: m[1] }); continue; }
    const kind = m[2], body = m[3];
    if (kind === '>') push({ t: 'inc', v: body });
    else if (kind === '#') {
      const [name, ...rest] = body.split(/\s+/);
      const node = { t: name, v: rest.join(' '), yes: [], no: [], body: [] };
      push(node);
      stack.push({ node, list: name === 'if' ? node.yes : node.body });
    } else if (kind === '/') stack.pop();
    else if (body === 'else') { const top = stack[stack.length - 1]; top.list = top.node.no; }
    else push({ t: 'esc', v: body });
  }
  if (last < src.length) push({ t: 'text', v: src.slice(last) });
  return root;
}

function load(kind, name) {
  const file = path.join(viewsDir, kind, name + '.html');
  const mtime = fs.statSync(file).mtimeMs;
  const hit = cache.get(file);
  if (hit && hit.mtime === mtime) return hit.ast;
  const ast = parse(fs.readFileSync(file, 'utf8'));
  cache.set(file, { mtime, ast });
  return ast;
}

function run(ast, ctx) {
  let out = '';
  for (const n of ast) {
    switch (n.t) {
      case 'text': out += n.v; break;
      case 'esc': out += escapeHtml(lookup(ctx, n.v)); break;
      case 'raw': { const v = lookup(ctx, n.v); out += v == null ? '' : v; break; }
      case 'inc': out += run(load('partials', n.v), ctx); break;
      case 'if': {
        const v = lookup(ctx, n.v);
        out += run(v && !(Array.isArray(v) && !v.length) ? n.yes : n.no, ctx);
        break;
      }
      case 'each': {
        const v = lookup(ctx, n.v);
        if (Array.isArray(v)) v.forEach((item) => { out += run(n.body, ctx.concat([item])); });
        break;
      }
    }
  }
  return out;
}

/** Render views/<kind>/<name>.html with data */
function render(kind, name, data) { return run(load(kind, name), [data]); }

module.exports = { render, escapeHtml };
