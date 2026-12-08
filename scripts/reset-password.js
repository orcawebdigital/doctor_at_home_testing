'use strict';
/**
 * Emergency password reset from the server console:
 *   npm run reset-password                 -> sets a new random password and prints it
 *   npm run reset-password -- MyNewPass123 -> sets that password
 */
const crypto = require('node:crypto');
const config = require('../src/config');
const store = require('../src/lib/store');
const pw = require('../src/lib/password');

const given = process.argv[2];
const next = given || crypto.randomBytes(6).toString('hex') + 'A9';
const weak = pw.strongEnough(next);
if (weak) { console.error(weak); process.exit(1); }
store.write('auth', { ...pw.hash(next), updated: new Date().toISOString() });
store.write('sessions', {});
store.write('resets', []);
console.log('Admin password reset. Data folder: ' + config.dataDir);
console.log('New password: ' + next);
console.log('If the website is running, no restart is needed.');
