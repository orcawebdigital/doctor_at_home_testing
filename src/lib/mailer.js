'use strict';
/**
 * Minimal SMTP client (implicit TLS on 465, or STARTTLS on 587). No dependencies.
 * Works with Gmail (App Password), Hostinger email, Brevo, SendGrid SMTP, etc.
 */
const net = require('node:net');
const tls = require('node:tls');
const crypto = require('node:crypto');
const { smtp } = require('../config');

const configured = () => !!(smtp.host && smtp.user && smtp.pass);

function b64(s) { return Buffer.from(s, 'utf8').toString('base64'); }
const mimeWord = (s) => (/^[\x20-\x7E]*$/.test(s) ? s : '=?UTF-8?B?' + b64(s) + '?=');
const addrOnly = (s) => (String(s).match(/<([^>]+)>/) || [null, s])[1].trim();

function buildMessage({ from, to, subject, text, replyTo }) {
  const domain = addrOnly(from).split('@')[1] || 'localhost';
  const lines = [
    'From: ' + from,
    'To: ' + to,
    'Subject: ' + mimeWord(subject),
    'Date: ' + new Date().toUTCString(),
    'Message-ID: <' + crypto.randomBytes(12).toString('hex') + '@' + domain + '>',
    replyTo ? 'Reply-To: ' + replyTo : null,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text).replace(/(.{76})/g, '$1\r\n'),
  ].filter((x) => x !== null);
  return lines.join('\r\n');
}

function session(socket) {
  let buf = '';
  const waiters = [];
  const onData = (d) => {
    buf += d.toString('utf8');
    for (;;) {
      const m = buf.match(/^(?:\d{3}-.*\r?\n)*\d{3} .*\r?\n/);
      if (!m) break;
      const reply = m[0]; buf = buf.slice(reply.length);
      const w = waiters.shift();
      if (w) w.resolve({ code: parseInt(reply.slice(0, 3), 10), text: reply });
    }
  };
  socket.on('data', onData);
  const fail = (e) => { while (waiters.length) waiters.shift().reject(e); };
  socket.on('error', fail);
  socket.on('close', () => fail(new Error('SMTP connection closed')));
  const read = () => new Promise((resolve, reject) => waiters.push({ resolve, reject }));
  return {
    read,
    async cmd(line, ok) {
      if (line !== null) socket.write(line + '\r\n');
      const r = await read();
      if (!ok.includes(r.code)) throw new Error('SMTP ' + r.code + ': ' + r.text.trim().slice(0, 200));
      return r;
    },
    detach() { socket.off('data', onData); },
  };
}

async function send({ to, subject, text, replyTo }, cfg = smtp) {
  if (!(cfg.host && cfg.user && cfg.pass)) throw new Error('Email is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS).');
  const from = cfg.from || cfg.user;
  const timeoutMs = 20000;
  let socket = cfg.secure
    ? tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host, rejectUnauthorized: cfg.rejectUnauthorized !== false })
    : net.connect({ host: cfg.host, port: cfg.port });
  socket.setTimeout(timeoutMs, () => socket.destroy(new Error('SMTP timeout')));
  let s = session(socket);
  try {
    await s.cmd(null, [220]);
    const ehlo = await s.cmd('EHLO ' + (require('node:os').hostname() || 'localhost'), [250]);
    if (!cfg.secure && /STARTTLS/i.test(ehlo.text)) {
      await s.cmd('STARTTLS', [220]);
      s.detach();
      socket = tls.connect({ socket, servername: cfg.host, rejectUnauthorized: cfg.rejectUnauthorized !== false });
      socket.setTimeout(timeoutMs, () => socket.destroy(new Error('SMTP timeout')));
      s = session(socket);
      await new Promise((r, j) => { socket.once('secureConnect', r); socket.once('error', j); });
      await s.cmd('EHLO ' + (require('node:os').hostname() || 'localhost'), [250]);
    }
    await s.cmd('AUTH LOGIN', [334]);
    await s.cmd(b64(cfg.user), [334]);
    await s.cmd(b64(cfg.pass), [235]);
    await s.cmd('MAIL FROM:<' + addrOnly(from) + '>', [250]);
    await s.cmd('RCPT TO:<' + addrOnly(to) + '>', [250, 251]);
    await s.cmd('DATA', [354]);
    const msg = buildMessage({ from, to, subject, text, replyTo }).replace(/^\./gm, '..');
    await s.cmd(msg + '\r\n.', [250]);
    try { await s.cmd('QUIT', [221]); } catch (e) { /* ignore */ }
    return true;
  } finally { socket.destroy(); }
}

module.exports = { send, configured, buildMessage };
