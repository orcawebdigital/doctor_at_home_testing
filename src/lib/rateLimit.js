'use strict';
/** In-memory sliding-window limiter, keyed by string (usually the IP). */
function create(max, windowMs) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) { const f = v.filter((t) => now - t < windowMs); if (f.length) hits.set(k, f); else hits.delete(k); }
  }, 60 * 1000).unref();
  return {
    /** true = allowed (and counted). */
    take(key) {
      const now = Date.now();
      const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
      if (list.length >= max) { hits.set(key, list); return false; }
      list.push(now); hits.set(key, list); return true;
    },
    /** how many are left without counting */
    left(key) { const now = Date.now(); return Math.max(0, max - (hits.get(key) || []).filter((t) => now - t < windowMs).length); },
    reset(key) { hits.delete(key); },
  };
}
module.exports = { create };
