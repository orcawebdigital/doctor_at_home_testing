'use strict';
const store = require('../lib/store');
const { clean, isHex } = require('../lib/validate');
const content = require('./content');
const { maxDoctors } = require('../config');

const MAX_PHOTO = 600 * 1024;

function view(d) {
  return {
    id: d.id, name: d.name || '', role: d.role || '', qualification: d.qualification || '',
    experience: d.experience || '', regNo: d.regNo || '', active: d.active !== false,
    photo: store.photoVersion(d.id),
  };
}
const list = () => content.get().doctors.map(view);

function mutate(fn) {
  let result;
  store.update('content', {}, (raw) => {
    const c = content.shape(raw);
    result = fn(c.doctors);
    if (result && result.error) return undefined; // nothing saved
    c.doctors = result.list;
    return c;
  });
  if (!result.error) content.bump();
  return result;
}

function save(input) {
  const d = input && typeof input === 'object' ? input : {};
  const id = isHex(d.id) ? d.id : '';
  if (!id) return { error: 'Bad doctor id.' };
  const rec = {
    id, name: clean(d.name, 80), role: clean(d.role, 80), qualification: clean(d.qualification, 160),
    experience: clean(d.experience, 60), regNo: clean(d.regNo, 60), active: d.active !== false,
  };
  if (!rec.name) return { error: 'Doctor name is required.' };
  const r = mutate((L) => {
    const i = L.findIndex((x) => x.id === id);
    if (i >= 0) L[i] = { ...L[i], ...rec };
    else { if (L.length >= maxDoctors) return { error: 'Maximum ' + maxDoctors + ' doctors.' }; L.push(rec); }
    return { list: L };
  });
  return r.error ? r : { ok: true, doctors: list() };
}

function remove(id) {
  if (!isHex(id)) return { error: 'Bad doctor id.' };
  const r = mutate((L) => ({ list: L.filter((x) => x.id !== id) }));
  store.deletePhoto(id);
  return r.error ? r : { ok: true, doctors: list() };
}

function setActive(id, active) {
  const r = mutate((L) => ({ list: L.map((x) => (x.id === id ? { ...x, active: !!active } : x)) }));
  return r.error ? r : { ok: true, doctors: list() };
}

function move(id, dir) {
  const r = mutate((L) => {
    const i = L.findIndex((x) => x.id === id), n = i + (dir < 0 ? -1 : 1);
    if (i >= 0 && n >= 0 && n < L.length) [L[i], L[n]] = [L[n], L[i]];
    return { list: L };
  });
  return r.error ? r : { ok: true, doctors: list() };
}

function setPhoto(id, dataUrl) {
  if (!isHex(id)) return { error: 'Bad doctor id.' };
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) return { error: 'Photo must be a JPEG image.' };
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length < 200 || buf.length > MAX_PHOTO) return { error: 'Photo is too large. Please choose a smaller photo.' };
  if (!(buf[0] === 0xff && buf[1] === 0xd8)) return { error: 'Not a valid photo.' };
  store.savePhoto(id, buf);
  content.bump();
  return { ok: true };
}

function deletePhoto(id) { if (isHex(id)) { store.deletePhoto(id); content.bump(); } return { ok: true }; }

/** public view for the website: only visible doctors */
function publicList() {
  return list().filter((d) => d.active).map((d) => ({ ...d, photoUrl: d.photo ? '/media/doctor/' + d.id + '.jpg?v=' + d.photo : '' }));
}

module.exports = { list, save, remove, setActive, move, setPhoto, deletePhoto, publicList };
