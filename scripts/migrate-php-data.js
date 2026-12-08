'use strict';
/**
 * Import data from the old PHP version.
 * Copy the old site's data/ folder somewhere (e.g. ./old-data) and run:
 *   npm run migrate-php -- ./old-data
 * Imports: requests, content (texts, FAQs, reviews, banner, doctors, settings, SEO), doctor photos, admin password.
 */
const fs = require('node:fs');
const path = require('node:path');
const store = require('../src/lib/store');

const src = path.resolve(process.argv[2] || './old-data');
if (!fs.existsSync(src)) { console.error('Folder not found: ' + src + '\nUsage: npm run migrate-php -- <path to old data folder>'); process.exit(1); }

function readPhp(name) {
  try {
    const s = fs.readFileSync(path.join(src, name + '.json.php'), 'utf8').replace(/^<\?php exit; \?>\r?\n/, '');
    return JSON.parse(s);
  } catch (e) { return null; }
}
let n = 0;
const content = readPhp('content'); if (content) { store.write('content', content); n++; console.log('content: imported'); }
const requests = readPhp('requests'); if (Array.isArray(requests)) { store.write('requests', requests); n++; console.log('requests: ' + requests.length + ' imported'); }
const auth = readPhp('auth');
if (auth && auth.salt && auth.hash) { store.write('auth', { algo: 'pbkdf2-legacy', salt: auth.salt, hash: auth.hash }); n++; console.log('admin password: imported (your old password still works)'); }
let photos = 0;
for (const f of fs.readdirSync(src)) {
  const m = /^docphoto_([a-f0-9]+)\.jpg$/.exec(f);
  if (m) { store.savePhoto(m[1], fs.readFileSync(path.join(src, f))); photos++; }
}
if (photos) console.log('doctor photos: ' + photos + ' imported');
console.log(n || photos ? 'Done.' : 'Nothing found to import in ' + src);
