'use strict';
const crypto = require('node:crypto');
const store = require('../lib/store');
const { clean, digits } = require('../lib/validate');

const STATUS = ['new', 'called', 'scheduled', 'done', 'cancelled'];
const all = () => store.read('requests', []);

function validate(b) {
  const n = clean(b.name, 80);
  let m = digits(b.mobile); if (m.length > 10) m = m.slice(-10);
  const l = clean(b.locality, 120), p = digits(b.pin), c = clean(b.concern, 300);
  if (n.length < 2) return { error: 'Please enter the patient name.' };
  if (!/^[6-9]\d{9}$/.test(m)) return { error: 'Please enter a valid 10-digit mobile number.' };
  if (l.length < 2) return { error: 'Please enter your locality.' };
  if (p && !/^\d{6}$/.test(p)) return { error: 'PIN code should be 6 digits.' };
  if (c.length < 2) return { error: 'Please tell us the main concern.' };
  if (!b.consent) return { error: 'Please agree to the terms.' };
  return { value: { name: n, mobile: m, locality: l, pin: p, concern: c, when: clean(b.when, 60), notes: clean(b.notes, 500, true) } };
}


function create(b) {
  const v = validate(b);
  if (v.error) return v;
  const rec = { id: crypto.randomBytes(8).toString('hex'), time: new Date().toISOString(), status: 'new', ...v.value };
  store.update('requests', [], (L) => [rec, ...L].slice(0, 3000));
  return { ok: true };
}

function setStatus(id, status) {
  if (!STATUS.includes(status)) return { error: 'Bad status.' };
  store.update('requests', [], (L) => L.map((x) => (x.id === id ? { ...x, status } : x)));
  return { ok: true };
}
function remove(id) { store.update('requests', [], (L) => L.filter((x) => x.id !== id)); return { ok: true }; }

module.exports = { all, create, setStatus, remove, STATUS };
