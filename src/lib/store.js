'use strict';
/**
 * Tiny JSON file store. One file per collection in DATA_DIR.
 * Writes are atomic (temp file + rename) and serialized, so a crash never leaves half a file.
 */
const fs = require('node:fs');
const path = require('node:path');
const { dataDir } = require('../config');

fs.mkdirSync(dataDir, { recursive: true });
const memo = new Map();
const queues = new Map();

const file = (name) => path.join(dataDir, name + '.json');

function read(name, fallback) {
  if (memo.has(name)) return structuredClone(memo.get(name));
  let v = fallback;
  try { v = JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch (e) { /* missing or corrupt -> fallback */ }
  memo.set(name, v);
  return structuredClone(v);
}

function write(name, value) {
  memo.set(name, structuredClone(value));
  const tmp = file(name) + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file(name));
  return true;
}

/** read-modify-write in one synchronous step (Node is single-threaded, so this is race-free) */
function update(name, fallback, fn) {
  const cur = read(name, fallback);
  const next = fn(cur);
  write(name, next === undefined ? cur : next);
  return next === undefined ? cur : next;
}

const photoPath = (id) => path.join(dataDir, 'uploads', 'doctor-' + id + '.jpg');
function savePhoto(id, buf) { fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true }); fs.writeFileSync(photoPath(id), buf); }
function readPhoto(id) { try { return fs.readFileSync(photoPath(id)); } catch (e) { return null; } }
function hasPhoto(id) { return fs.existsSync(photoPath(id)); }
function photoVersion(id) { try { return Math.floor(fs.statSync(photoPath(id)).mtimeMs / 1000); } catch (e) { return 0; } }
function deletePhoto(id) { try { fs.unlinkSync(photoPath(id)); } catch (e) { /* ignore */ } }

module.exports = { read, write, update, savePhoto, readPhoto, hasPhoto, photoVersion, deletePhoto, dataDir };
