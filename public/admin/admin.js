(function () {
  'use strict';
  /* ========== tiny helpers ========== */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function h(tag, props) {
    var el = document.createElement(tag), kids = [].slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return add(c);
        el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return el;
  }
  var ICONS = {
    home: '<path d="M3 11l9-8 9 8v10H3z"/>', inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v7H2v-7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', plus: '<path d="M12 5v14M5 12h14"/>', up: '<path d="M12 19V5M5 12l7-7 7 7"/>', down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>', edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>', cross: '<path d="M24 6h16v18h18v16H40v18H24V40H6V24h18z" fill="currentColor" stroke="none" transform="scale(.375)"/>'
  };
  function icon(n, size) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', size || 18); s.setAttribute('height', size || 18); s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[n] || ''; return s;
  }
  function toast(msg, bad) {
    var t = h('div', { class: 'toast' + (bad ? ' bad' : ''), role: bad ? 'alert' : 'status' }, msg);
    $('#toasts').appendChild(t); setTimeout(function () { t.remove(); }, bad ? 5000 : 2600);
  }
  function fmtDate(iso) { try { return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } }
  function debounce(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
  function newId() { var b = new Uint8Array(8); crypto.getRandomValues(b); return [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ========== API ========== */
  var S = { csrf: '', data: null, content: null, savedContent: '', route: 'dashboard', sub: 'text', page: 'index.html', rq: '', rf: '', dq: '' };
  function api(method, path, body) {
    var opt = { method: method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF': S.csrf } };
    if (body !== undefined) opt.body = JSON.stringify(body);
    return fetch('/api/admin' + path, opt).then(function (r) {
      return r.text().then(function (t) {
        var j; try { j = JSON.parse(t); } catch (e) { j = { error: 'Server error. Please try again.' }; }
        if (r.status === 401 && path !== '/login') { showLogin(); throw { silent: 1 }; }
        if (!r.ok) throw j;
        return j;
      });
    });
  }
  function fail(e) { if (e && !e.silent) toast((e && e.error) || 'Something went wrong', true); }

  /* ========== modal helpers ========== */
  function modal(content, opts) {
    opts = opts || {};
    var prevFocus = document.activeElement;
    var overlay = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' });
    var sheet = h('div', { class: 'sheet' + (opts.small ? ' small' : ''), tabindex: '-1' }, content);
    overlay.appendChild(sheet);
    function close() { overlay.remove(); document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; if (prevFocus && prevFocus.focus) prevFocus.focus(); }
    function onKey(e) { if (e.key === 'Escape' && !opts.locked) close(); }
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay && !opts.locked) close(); });
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden'; document.body.appendChild(overlay);
    var first = sheet.querySelector('input,textarea,select,button'); (first || sheet).focus();
    return { close: close, sheet: sheet };
  }
  function confirmBox(o) {
    return new Promise(function (resolve) {
      var m;
      var done = function (v) { m.close(); resolve(v); };
      m = modal([h('h2', null, o.title), h('p', { class: 'hint', style: 'font-size:.95rem;color:var(--text)' }, o.text),
        h('div', { class: 'acts' }, h('button', { class: 'btn ghost', onclick: function () { done(false); } }, 'Cancel'),
          h('button', { class: 'btn ' + (o.danger ? 'danger' : 'primary'), onclick: function () { done(true); } }, o.ok || 'OK'))], { small: true });
    });
  }

  /* ========== auth screens ========== */
  var root = function () { return $('#app'); };
  function brand() { return h('div', { class: 'brand' }, h('div', { class: 'mark', style: 'color:#e11d2a' }, icon('cross', 26)), h('div', null, h('b', null, 'Doctor at Home'), h('small', null, 'Admin panel · Delhi'))); }
  function pwField(id, label, auto) {
    var inp = h('input', { id: id, type: 'password', autocomplete: auto || 'current-password', required: true });
    var tgl = h('button', { type: 'button', 'aria-label': 'Show or hide password', onclick: function () { var s = inp.type === 'password'; inp.type = s ? 'text' : 'password'; tgl.textContent = s ? 'Hide' : 'Show'; } }, 'Show');
    return h('div', { class: 'field' }, h('label', { for: id }, label), h('div', { class: 'pwrap' }, inp, tgl));
  }
  function meter(inp) {
    var bar = h('i'), box = h('div', { class: 'meter' }, bar);
    inp.addEventListener('input', function () {
      var v = inp.value, s = 0; if (v.length >= 10) s++; if (/[a-z]/i.test(v) && /\d/.test(v)) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v) || v.length >= 14) s++;
      bar.style.width = (v ? Math.max(15, s * 25) : 0) + '%'; bar.style.background = ['#e11d2a', '#e11d2a', '#e8a317', '#2d9d6b', '#12805c'][s];
    });
    return box;
  }
  function authShell(title, sub, body) { root().replaceChildren(h('div', { class: 'auth' }, h('div', { class: 'auth-card' }, brand(), h('h1', null, title), sub ? h('p', { class: 'sub' }, sub) : null, body))); }

  function showLogin(msg) {
    var err = h('p', { class: 'err', role: 'alert' }), btn = h('button', { class: 'btn primary', type: 'submit' }, 'Log in');
    var form = h('form', { onsubmit: function (e) {
      e.preventDefault(); btn.disabled = true; err.textContent = '';
      api('POST', '/login', { password: $('#pw').value }).then(function (j) { S.csrf = j.csrf; boot(); })
        .catch(function (x) { err.textContent = (x && x.error) || 'Could not log in.'; btn.disabled = false; $('#pw').select(); });
    } }, pwField('pw', 'Password'), err, btn,
      h('div', { class: 'auth-links' }, h('button', { type: 'button', class: 'linkbtn', onclick: showForgot }, 'Forgot password?'), h('a', { href: '/' }, '← Back to website')));
    authShell('Welcome back', 'Log in to manage requests, doctors and website content.', [msg ? h('div', { class: 'notice ok' }, msg) : null, form]);
    $('#pw').focus();
  }
  function showForgot() {
    var err = h('p', { class: 'err', role: 'alert' }), btn = h('button', { class: 'btn primary', type: 'submit' }, 'Send reset link'), out = h('div');
    var form = h('form', { onsubmit: function (e) {
      e.preventDefault(); btn.disabled = true; err.textContent = '';
      api('POST', '/forgot', { email: $('#fe').value }).then(function (j) {
        form.hidden = true;
        out.replaceChildren(h('div', { class: 'notice ok' }, 'If that is the admin email address, a reset link is on its way. It works for 30 minutes and can be used once. Check Spam too.'),
          j.mailConfigured ? null : h('div', { class: 'notice warn' }, 'Email is not set up on this server yet, so nothing could be sent. The developer can find the link in the server log, or run “npm run reset-password”.'),
          h('button', { class: 'btn ghost', onclick: function () { showLogin(); } }, 'Back to login'));
      }).catch(function (x) { err.textContent = (x && x.error) || 'Could not send.'; btn.disabled = false; });
    } }, h('div', { class: 'field' }, h('label', { for: 'fe' }, 'Admin email address'), h('input', { id: 'fe', type: 'email', autocomplete: 'email', required: true, placeholder: 'name@example.com' })), err, btn,
      h('div', { class: 'auth-links' }, h('button', { type: 'button', class: 'linkbtn', onclick: function () { showLogin(); } }, '← Back to login')));
    authShell('Forgot password?', 'Enter the admin email address and we will email you a link to choose a new password.', [form, out]);
    $('#fe').focus();
  }
  function showReset(token) {
    authShell('Choose a new password', null, h('div', { class: 'boot', style: 'min-height:100px' }, h('span', { class: 'spin' })));
    fetch('/api/admin/reset-check?token=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.valid) {
        authShell('Link expired', 'This reset link is invalid, already used, or older than 30 minutes.', h('button', { class: 'btn primary', onclick: function () { history.replaceState(null, '', '/admin'); showForgot(); } }, 'Request a new link'));
        return;
      }
      var err = h('p', { class: 'err', role: 'alert' }), btn = h('button', { class: 'btn primary', type: 'submit' }, 'Save new password');
      var p1 = pwField('np', 'New password (min 10 characters, letters + numbers)', 'new-password'), p2 = pwField('np2', 'Repeat new password', 'new-password');
      var form = h('form', { onsubmit: function (e) {
        e.preventDefault(); err.textContent = '';
        if ($('#np').value !== $('#np2').value) { err.textContent = 'The two passwords do not match.'; return; }
        btn.disabled = true;
        api('POST', '/reset', { token: token, password: $('#np').value }).then(function () { history.replaceState(null, '', '/admin'); showLogin('Password changed. Please log in with your new password.'); })
          .catch(function (x) { err.textContent = (x && x.error) || 'Could not save.'; btn.disabled = false; });
      } }, p1, meter(p1.querySelector('input')), h('div', { style: 'height:12px' }), p2, err, btn);
      authShell('Choose a new password', 'You will be logged out everywhere else once it is saved.', form);
      $('#np').focus();
    }).catch(function () { authShell('Could not check the link', 'Please check your connection and reload the page.', null); });
  }

  /* ========== boot ========== */
  function boot() {
    api('GET', '/overview').then(function (d) {
      S.data = d; S.content = clone(d.content); S.savedContent = JSON.stringify(S.content);
      shell();
    }).catch(fail);
  }
  function start() {
    var m = location.pathname.replace(/\/+$/, '');
    if (m === '/admin/reset') { var t = new URLSearchParams(location.search).get('token') || ''; showReset(t); return; }
    fetch('/api/admin/session', { credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { if (x.ok) { S.csrf = x.j.csrf; boot(); } else showLogin(); }).catch(function () { showLogin(); });
  }

  /* ========== shell ========== */
  var NAV = [['dashboard', 'Dashboard', 'home'], ['requests', 'Requests', 'inbox'], ['doctors', 'Doctors', 'user'], ['website', 'Website', 'globe'], ['account', 'Account', 'gear']];
  function isDirty() { return S.content && JSON.stringify(S.content) !== S.savedContent; }
  function shell() {
    var newCount = S.data.requests.filter(function (r) { return r.status === 'new'; }).length;
    var nav = h('nav', { class: 'nav', 'aria-label': 'Admin sections' }, NAV.map(function (n) {
      return h('a', { href: '#/' + n[0], class: S.route === n[0] ? 'on' : '', onclick: function () { document.body.classList.remove('drawer'); } }, icon(n[2]), n[1], n[0] === 'requests' && newCount ? h('span', { class: 'badge' }, newCount) : null);
    }));
    var side = h('aside', { class: 'side' }, brand(), nav,
      h('div', { class: 'foot' }, h('a', { href: '/', target: '_blank', rel: 'noopener' }, icon('ext'), 'View website'), h('button', { type: 'button', onclick: logout }, icon('out'), 'Log out')));
    var title = (NAV.filter(function (n) { return n[0] === S.route; })[0] || NAV[0])[1];
    var top = h('header', { class: 'topbar' }, h('button', { class: 'btn ghost icon menu-btn', 'aria-label': 'Open menu', onclick: function () { document.body.classList.add('drawer'); } }, icon('menu')), h('h1', null, title), h('a', { class: 'btn ghost sm', href: '/', target: '_blank', rel: 'noopener' }, icon('ext', 16), 'Website'));
    var main = h('div', { class: 'main' }, top, h('div', { class: 'content', id: 'view' }));
    root().replaceChildren(h('div', { class: 'shell' }, side, main), h('div', { class: 'scrim', onclick: function () { document.body.classList.remove('drawer'); } }));
    VIEWS[S.route]();
    window.scrollTo(0, 0);
  }
  function logout() { api('POST', '/logout', {}).catch(function () {}).then(function () { S.data = null; showLogin('You have been logged out.'); }); }
  function go(route) { if (location.hash !== '#/' + route) location.hash = '#/' + route; else routeChanged(); }
  function routeChanged() {
    var r = location.hash.replace(/^#\//, '') || 'dashboard';
    if (!VIEWS[r]) r = 'dashboard';
    if (S.route === 'website' && r !== 'website' && isDirty() && !window.__forceLeave) {
      confirmBox({ title: 'Leave without saving?', text: 'You changed the website content but have not saved it yet.', ok: 'Leave anyway', danger: true }).then(function (ok) {
        if (ok) { S.content = JSON.parse(S.savedContent); S.route = r; if (S.data) shell(); } else location.hash = '#/website';
      });
      return;
    }
    S.route = r;
    if (S.data && (r === 'dashboard' || r === 'requests')) {   // always show the newest requests
      api('GET', '/overview').then(function (d) { S.data.requests = d.requests; S.data.doctors = d.doctors; S.data.mail = d.mail; shell(); }).catch(function () { shell(); });
    } else if (S.data) shell();
  }
  window.addEventListener('hashchange', routeChanged);
  window.addEventListener('beforeunload', function (e) { if (S.data && S.route === 'website' && isDirty()) { e.preventDefault(); e.returnValue = ''; } });

  var VIEWS = {};

  /* ========== dashboard ========== */
  function reqCard(r, compact) {
    var follow = /^\[Follow-up\]\s*/.test(r.concern), concern = r.concern.replace(/^\[Follow-up\]\s*/, '');
    var sel = h('select', { 'aria-label': 'Status', onchange: function () {
      api('POST', '/requests/' + r.id + '/status', { status: sel.value }).then(function () { r.status = sel.value; toast('Status updated'); refreshBadge(); card.className = 'req ' + (r.status === 'new' ? 'new' : ''); pill.className = 'pill ' + r.status; pill.textContent = r.status; }).catch(fail);
    } }, S.data.statuses.map(function (s) { return h('option', { value: s, selected: s === r.status }, s.charAt(0).toUpperCase() + s.slice(1)); }));
    var pill = h('span', { class: 'pill ' + r.status }, r.status);
    var card = h('article', { class: 'req ' + (r.status === 'new' ? 'new' : '') },
      h('div', { class: 'req-top' }, h('b', null, r.name), pill, follow ? h('span', { class: 'pill followup' }, 'Follow-up') : null, h('time', null, fmtDate(r.time))),
      h('div', { class: 'req-meta' },
        h('div', null, h('span', null, 'Mobile  '), h('a', { href: 'tel:+91' + r.mobile }, r.mobile)),
        h('div', null, h('span', null, 'Area  '), r.locality + (r.pin ? ' (' + r.pin + ')' : '')),
        h('div', null, h('span', null, 'Concern  '), concern),
        h('div', null, h('span', null, 'Preferred time  '), r.when || '-')),
      r.notes && !compact ? h('div', { class: 'req-notes' }, r.notes) : null,
      compact ? null : h('div', { class: 'req-act' },
        h('a', { class: 'btn sm primary', href: 'tel:+91' + r.mobile }, icon('phone', 15), 'Call'),
        h('a', { class: 'btn sm soft', href: 'https://wa.me/91' + r.mobile, target: '_blank', rel: 'noopener' }, 'WhatsApp'),
        sel,
        h('button', { class: 'btn sm ghost', style: 'margin-left:auto', 'aria-label': 'Delete request', onclick: function () {
          confirmBox({ title: 'Delete this request?', text: 'The request from ' + r.name + ' will be removed permanently.', ok: 'Delete', danger: true }).then(function (ok) {
            if (!ok) return;
            api('POST', '/requests/' + r.id + '/delete', {}).then(function () { S.data.requests = S.data.requests.filter(function (x) { return x.id !== r.id; }); toast('Request deleted'); VIEWS.requests(); refreshBadge(); }).catch(fail);
          });
        } }, icon('trash', 15))));
    return card;
  }
  function refreshBadge() {
    var n = S.data.requests.filter(function (r) { return r.status === 'new'; }).length, a = $('.nav a[href="#/requests"]'); if (!a) return;
    var b = $('.badge', a); if (b) b.remove(); if (n) a.appendChild(h('span', { class: 'badge' }, n));
  }
  VIEWS.dashboard = function () {
    var R = S.data.requests, week = Date.now() - 7 * 864e5, D = S.data.doctors;
    var v = $('#view');
    v.replaceChildren(
      !S.data.mail.configured ? h('div', { class: 'notice warn' }, h('b', null, 'Email is not set up yet. '), '“Forgot password” cannot send its reset link until it is. ', h('a', { href: '#/account' }, 'See how to set it up')) : null,
      h('div', { class: 'notice info' }, 'Requests from the website form open in WhatsApp on the patient’s phone. A copy also appears here, so nothing is missed.'),
      h('div', { class: 'stats' },
        h('div', { class: 'stat' + (R.filter(function (r) { return r.status === 'new'; }).length ? ' hot' : '') }, h('b', null, R.filter(function (r) { return r.status === 'new'; }).length), h('span', null, 'New requests')),
        h('div', { class: 'stat' }, h('b', null, R.length), h('span', null, 'Total requests')),
        h('div', { class: 'stat' }, h('b', null, R.filter(function (r) { return new Date(r.time).getTime() > week; }).length), h('span', null, 'Last 7 days')),
        h('div', { class: 'stat' }, h('b', null, D.filter(function (d) { return d.active; }).length + ' / ' + D.length), h('span', null, 'Doctors shown on website'))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Latest requests'), h('a', { class: 'btn sm ghost', href: '#/requests' }, 'See all')),
        R.length ? h('div', { class: 'rlist' }, R.slice(0, 5).map(function (r) { return reqCard(r, true); })) : h('div', { class: 'empty' }, h('h3', null, 'No requests yet'), h('p', null, 'They appear here when someone sends the request slip on your website.'))),
      h('div', { class: 'card' }, h('h2', null, 'Quick actions'), h('div', { class: 'toolbar', style: 'margin:12px 0 0' },
        h('button', { class: 'btn primary', onclick: function () { go('doctors'); setTimeout(function () { editDoctor(); }, 50); } }, icon('plus', 16), 'Add a doctor'),
        h('a', { class: 'btn ghost', href: '#/website' }, icon('edit', 16), 'Edit website text'),
        h('a', { class: 'btn ghost', href: '#/account' }, icon('gear', 16), 'Change password'))));
  };

  /* ========== requests ========== */
  function csv() {
    var keys = ['time', 'name', 'mobile', 'locality', 'pin', 'concern', 'when', 'notes', 'status'];
    var c = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var rows = [keys.join(',')].concat(S.data.requests.map(function (r) { return keys.map(function (k) { return c(r[k]); }).join(','); }));
    var a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: 'requests-' + new Date().toISOString().slice(0, 10) + '.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  }
  VIEWS.requests = function () {
    var v = $('#view'), list = h('div', { class: 'rlist' });
    function draw() {
      var q = S.rq.toLowerCase(), a = S.data.requests.filter(function (r) { return (!S.rf || r.status === S.rf) && (!q || [r.name, r.mobile, r.locality, r.pin, r.concern].join(' ').toLowerCase().indexOf(q) >= 0); });
      list.replaceChildren.apply(list, a.length ? a.map(function (r) { return reqCard(r); }) : [h('div', { class: 'empty' }, h('h3', null, S.data.requests.length ? 'Nothing found' : 'No requests yet'), h('p', null, S.data.requests.length ? 'Try a different search or filter.' : 'Requests from the website slip appear here.'))]);
    }
    var chips = h('div', { class: 'chips' }, [''].concat(S.data.statuses).map(function (s) {
      var n = s ? S.data.requests.filter(function (r) { return r.status === s; }).length : S.data.requests.length;
      var b = h('button', { class: 'chip' + (S.rf === s ? ' on' : ''), onclick: function () { S.rf = s; [].forEach.call(chips.children, function (c) { c.classList.remove('on'); }); b.classList.add('on'); draw(); } }, (s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All') + ' (' + n + ')');
      return b;
    }));
    v.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Booking requests'), h('button', { class: 'btn sm ghost', onclick: csv, disabled: !S.data.requests.length }, icon('download', 15), 'Export CSV')),
      h('p', { class: 'hint' }, 'Patients send the slip on WhatsApp; a copy lands here. Work through each: new → called → scheduled → done.'),
      h('div', { class: 'toolbar' }, h('input', { type: 'search', placeholder: 'Search name, mobile, area, concern…', value: S.rq, 'aria-label': 'Search requests', oninput: debounce(function (e) { S.rq = e.target.value; draw(); }, 150) })), chips, h('div', { style: 'height:14px' }), list));
    draw();
  };

  /* ========== doctors ========== */
  function avatar(d, big) {
    var url = d.preview || (d.photo ? '/media/doctor/' + d.id + '.jpg?v=' + d.photo : '');
    return h('div', { class: 'avatar' + (big ? ' lg' : '') }, url ? h('img', { src: url, alt: '' }) : icon('user', big ? 40 : 30));
  }
  function shrink(file) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onerror = function () { no({ error: 'Could not read the photo.' }); };
      r.onload = function () {
        var im = new Image();
        im.onerror = function () { no({ error: 'This file is not a valid image.' }); };
        im.onload = function () {
          var side = Math.min(im.width, im.height), z = Math.min(520, side), c = document.createElement('canvas'); c.width = c.height = z;
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, z, z);
          x.drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, z, z);
          var q = 0.88, u = c.toDataURL('image/jpeg', q);
          while (u.length > 520000 && q > 0.4) { q -= 0.1; u = c.toDataURL('image/jpeg', q); }
          ok(u);
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  function editDoctor(existing) {
    var D = existing ? clone(existing) : { id: newId(), isNew: true, name: '', role: '', qualification: '', experience: '', regNo: '', active: true, photo: 0 };
    var pending = null, removePhoto = false, avBox = h('div'), err = h('p', { class: 'err', role: 'alert' });
    function drawAv() { avBox.replaceChildren(avatar(D, true)); }
    var file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true, onchange: function () {
      var f = file.files && file.files[0]; if (!f) return;
      if (f.size > 15e6) return toast('Photo is too big (max 15 MB).', true);
      shrink(f).then(function (u) { pending = u; removePhoto = false; D.preview = u; drawAv(); }).catch(fail);
    } });
    drawAv();
    function field(label, key, ph, max, req) {
      return h('div', { class: 'field' }, h('label', null, label), h('input', { type: 'text', maxlength: max, placeholder: ph || '', value: D[key], required: !!req, oninput: function (e) { D[key] = e.target.value; } }));
    }
    var saveBtn = h('button', { class: 'btn primary', type: 'submit' }, D.isNew ? 'Add doctor' : 'Save changes');
    var m = modal(h('form', { onsubmit: function (e) {
      e.preventDefault(); err.textContent = '';
      if (!String(D.name).trim()) { err.textContent = 'Doctor name is required.'; return; }
      saveBtn.disabled = true;
      var body = { doctor: { id: D.id, name: D.name, role: D.role, qualification: D.qualification, experience: D.experience, regNo: D.regNo, active: D.active !== false } };
      if (pending) body.photo = pending; else if (removePhoto) body.removePhoto = true;
      api('POST', '/doctors', body).then(function (j) { S.data.doctors = j.doctors; m.close(); toast(D.isNew ? 'Doctor added. Live on the website now.' : 'Saved. Live on the website now.'); if (S.route === 'doctors') VIEWS.doctors(); })
        .catch(function (x) { if (x && x.doctors) S.data.doctors = x.doctors; err.textContent = (x && x.error) || 'Could not save.'; saveBtn.disabled = false; });
    } },
      h('h2', null, D.isNew ? 'Add doctor' : 'Edit doctor'),
      h('div', { class: 'photo-row' }, avBox, h('div', null, file,
        h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, h('button', { type: 'button', class: 'btn sm soft', onclick: function () { file.click(); } }, 'Choose photo'),
          h('button', { type: 'button', class: 'btn sm ghost', onclick: function () { pending = null; removePhoto = true; D.preview = ''; D.photo = 0; drawAv(); } }, 'Remove photo')),
        h('p', { class: 'hint', style: 'margin-top:6px' }, 'Square photos look best. It is resized automatically.'))),
      field('Name *', 'name', 'Dr. Anita Sharma', 80, true), field('Role', 'role', 'General Physician', 80),
      field('Qualification', 'qualification', 'MBBS, MD (Medicine)', 160), field('Experience', 'experience', '8 years', 60), field('Registration no.', 'regNo', 'DMC/12345', 60),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: D.active !== false, onchange: function (e) { D.active = e.target.checked; } }), 'Show on website'),
      err, h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn ghost', onclick: function () { m.close(); } }, 'Cancel'), saveBtn)));
  }
  VIEWS.doctors = function () {
    var v = $('#view'), grid = h('div', { class: 'dgrid' });
    function act(d, label, cls, fn, ic) { return h('button', { class: 'btn sm ' + cls, type: 'button', 'aria-label': label, title: label, onclick: fn }, ic ? icon(ic, 15) : null, ic && cls.indexOf('icon') < 0 ? label : null); }
    function call(p) { return p.then(function (j) { S.data.doctors = j.doctors; draw(); }).catch(fail); }
    function draw() {
      var L = S.data.doctors, q = S.dq.toLowerCase();
      var a = L.filter(function (d) { return !q || [d.name, d.role, d.qualification, d.regNo].join(' ').toLowerCase().indexOf(q) >= 0; });
      count.textContent = 'Doctors (' + L.length + ')';
      grid.replaceChildren.apply(grid, a.length ? a.map(function (d) {
        var i = L.indexOf(d);
        return h('article', { class: 'doc' + (d.active ? '' : ' off') },
          h('div', { class: 'doc-top' }, avatar(d), h('div', null, h('b', null, d.name), d.role ? h('span', { class: 'role' }, d.role) : null, h('div', null, h('span', { class: 'pill ' + (d.active ? 'live' : 'hidden') }, d.active ? 'Live on website' : 'Hidden')))),
          h('dl', null, d.qualification ? h('dd', null, d.qualification) : null, d.experience ? h('dd', null, 'Experience: ' + d.experience) : null, d.regNo ? h('dd', null, 'Reg. no.: ' + d.regNo) : null),
          h('div', { class: 'doc-act' },
            act(d, 'Edit', 'soft grow', function () { editDoctor(d); }, 'edit'),
            act(d, d.active ? 'Hide' : 'Show', 'ghost', function () { call(api('POST', '/doctors/' + d.id + '/active', { active: !d.active })).then(function () { toast(d.active ? 'Shown on website' : 'Hidden from website'); }); }, 'eye'),
            q ? null : act(d, 'Move up', 'ghost icon', function () { call(api('POST', '/doctors/' + d.id + '/move', { dir: -1 })); }, 'up'),
            q ? null : act(d, 'Move down', 'ghost icon', function () { call(api('POST', '/doctors/' + d.id + '/move', { dir: 1 })); }, 'down'),
            h('button', { class: 'btn sm ghost icon', 'aria-label': 'Remove ' + d.name, title: 'Remove doctor', style: 'color:var(--red)', onclick: function () {
              confirmBox({ title: 'Remove ' + d.name + '?', text: 'This deletes the doctor and the photo permanently, and removes the profile from the website. To only hide it for now, use “Hide”.', ok: 'Remove doctor', danger: true }).then(function (ok) {
                if (ok) call(api('POST', '/doctors/' + d.id + '/delete', {})).then(function () { toast('Doctor removed'); });
              });
            } }, icon('trash', 15))));
      }) : [h('div', { class: 'empty', style: 'grid-column:1/-1' }, h('h3', null, L.length ? 'Nothing found' : 'No doctors yet'), h('p', null, L.length ? 'Try a different search.' : 'Press “Add doctor” to create the first profile. It appears on the website straight away.'))]);
    }
    var count = h('h2', null, 'Doctors');
    v.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'card-h' }, count, h('button', { class: 'btn primary', onclick: function () { editDoctor(); } }, icon('plus', 16), 'Add doctor')),
      h('p', { class: 'hint' }, 'Add, edit, hide/show, reorder or remove doctors. Every change is live on the “Meet the doctors” section at once.'),
      h('div', { class: 'toolbar' }, h('input', { type: 'search', placeholder: 'Search doctors…', value: S.dq, 'aria-label': 'Search doctors', oninput: debounce(function (e) { S.dq = e.target.value; draw(); }, 150) })), grid));
    draw();
  };

  /* ========== website editor ========== */
  var TEXTS = {};
  function strip(s) { return String(s).replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function pageTexts(p) { if (!S.content.texts[p] || Array.isArray(S.content.texts[p])) S.content.texts[p] = {}; return S.content.texts[p]; }
  var bar;
  function updateBar() {
    if (!bar) return; var d = isDirty();
    bar.className = 'savebar' + (d ? ' dirty' : ''); $('.msg', bar).textContent = d ? 'You have unsaved changes.' : 'All changes saved. Changes go live as soon as you save.';
    $('button', bar).disabled = !d;
  }
  function saveContent() {
    var b = $('button', bar); b.disabled = true; b.textContent = 'Saving…';
    api('POST', '/content', S.content).then(function () {
      S.savedContent = JSON.stringify(S.content); S.data.content = clone(S.content); toast('Saved. Your website is updated.');
      var f = $('#pv'); if (f) f.src = pvUrl();
    }).catch(fail).then(function () { b.textContent = 'Save changes'; updateBar(); });
  }
  function pvUrl() { return '/admin/preview/' + S.page + '?t=' + Date.now(); }

  function tabText(box) {
    var wide = window.matchMedia('(min-width:1180px)').matches, showPv = wide, q = '';
    var list = h('div'), pv = h('div', { class: 'preview', hidden: !showPv });
    var search = h('input', { type: 'search', placeholder: 'Search any text on this page…', 'aria-label': 'Search page text', oninput: debounce(function (e) { q = e.target.value.toLowerCase(); drawList(); }, 150) });
    var chips = h('div', { class: 'chips', style: 'margin-bottom:12px' }, S.data.pages.map(function (p) {
      return h('button', { class: 'chip' + (S.page === p.key ? ' on' : ''), onclick: function () { S.page = p.key; tabText(box); } }, p.label.replace(' page', ''));
    }));
    var info = h('div', { class: 'notice info' }, h('b', null, 'Easiest way: '), 'click the text you want to change in the live preview and its box opens here. Edited boxes turn blue; “Original” restores the first text.');
    var tgl = wide ? null : h('button', { class: 'btn sm ghost', style: 'margin-bottom:12px', onclick: function () { pv.hidden = !pv.hidden; tgl.textContent = pv.hidden ? 'Show live preview' : 'Hide live preview'; if (!pv.hidden && !$('iframe', pv)) buildPv(); } }, 'Show live preview');
    function buildPv() {
      var f = h('iframe', { id: 'pv', title: 'Live preview', src: pvUrl(), onload: function () { hook(f); } });
      pv.replaceChildren(h('div', { class: 'preview-h' }, h('span', null, 'Live preview · click any text'), h('button', { class: 'btn sm ghost', onclick: function () { f.src = pvUrl(); } }, icon('refresh', 14), 'Reload'), h('a', { class: 'btn sm ghost', href: S.data.pages.filter(function (p) { return p.key === S.page; })[0].url, target: '_blank', rel: 'noopener' }, icon('ext', 14))), f);
    }
    function hook(f) {
      var d; try { d = f.contentDocument; } catch (e) { return; }
      if (!d || !d.head) return;
      var st = d.createElement('style'); st.textContent = '#pre,#wpop{display:none!important}body *{cursor:pointer!important}'; d.head.appendChild(st);
      d.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); locate(e.target); }, true);
    }
    function locate(el) {
      var groups = TEXTS[S.page] || [], T = pageTexts(S.page), map = {};
      groups.forEach(function (g, gi) { g.items.forEach(function (it, ii) { var cur = own(T, it.k) ? T[it.k] : it.k; map[strip(cur)] = [gi, ii]; if (!own(map, strip(it.k))) map[strip(it.k)] = [gi, ii]; }); });
      for (var n = 0, e = el; e && n < 6; n++, e = e.parentElement) {
        var cand = []; [].forEach.call(e.childNodes, function (x) { if (x.nodeType === 3) cand.push(strip(x.nodeValue)); }); cand.push(strip(e.getAttribute && e.getAttribute('aria-label') || '')); cand.push(strip(e.textContent || ''));
        for (var i = 0; i < cand.length; i++) if (cand[i] && own(map, cand[i])) return show(map[cand[i]]);
      }
      toast('Could not find that text. Use the search box.', true);
    }
    function show(p) {
      search.value = ''; q = ''; drawList(p);
      var t = list.querySelector('textarea[data-g="' + p[0] + '"][data-i="' + p[1] + '"]'); if (!t) return;
      var f = t.closest('.fld'); t.closest('details').open = true; f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.classList.add('flash'); setTimeout(function () { t.focus({ preventScroll: true }); }, 400);
    }
    function drawList(openPair) {
      var groups = TEXTS[S.page] || [], T = pageTexts(S.page), shown = 0, nodes = [];
      groups.forEach(function (g, gi) {
        var rows = [];
        g.items.forEach(function (it, ii) {
          var ed = own(T, it.k), cur = ed ? T[it.k] : it.k;
          if (q && (it.k + ' ' + cur).toLowerCase().indexOf(q) < 0) return;
          var fld = h('div', { class: 'fld' + (ed ? ' ed' : '') });
          var ta = h('textarea', { 'data-g': gi, 'data-i': ii, rows: Math.min(6, Math.max(2, Math.ceil(cur.length / 70))), value: cur, oninput: function (e) {
            if (e.target.value === it.k) { delete T[it.k]; fld.classList.remove('ed'); } else { T[it.k] = e.target.value; fld.classList.add('ed'); } updateBar();
          } });
          fld.append(h('div', { class: 'fh' }, h('span', null, it.t + (it.n > 1 ? ' · same text in ' + it.n + ' places' : '')), h('button', { class: 'btn sm ghost rs', type: 'button', onclick: function () { delete T[it.k]; ta.value = it.k; fld.classList.remove('ed'); updateBar(); } }, 'Original')), ta);
          rows.push(fld);
        });
        if (!rows.length) return; shown += rows.length;
        var open = q ? true : (openPair ? openPair[0] === gi : nodes.length === 0);
        nodes.push(h('details', { class: 'grp', open: open }, h('summary', null, g.label, h('em', null, rows.length + ' texts')), h('div', { class: 'grp-b' }, rows)));
      });
      list.replaceChildren.apply(list, nodes.length ? nodes : [h('p', { class: 'hint' }, 'Nothing found.')]);
    }
    box.replaceChildren(h('div', { class: 'editor split' }, h('div', null, h('div', { class: 'card' }, chips, info, tgl, search), list), pv));
    list.replaceChildren(h('div', { class: 'boot', style: 'min-height:120px' }, h('span', { class: 'spin' })));
    if (showPv) buildPv();
    (TEXTS[S.page] ? Promise.resolve({ groups: TEXTS[S.page] }) : api('GET', '/texts/' + S.page)).then(function (j) { TEXTS[S.page] = j.groups; drawList(); }).catch(fail);
  }

  function setting(key, label, ph, hint, type) {
    var v = S.content.settings[key] || '';
    return h('div', { class: 'field' }, h('label', null, label), h('input', { type: type || 'text', value: v, placeholder: ph || '', oninput: function (e) { var t = e.target.value.trim(); if (t) S.content.settings[key] = t; else delete S.content.settings[key]; updateBar(); } }), hint ? h('p', { class: 'hint', style: 'margin-top:4px' }, hint) : null);
  }
  var THEME = [['red', 'Red (buttons, highlights)'], ['navy', 'Dark navy (dark areas)'], ['green', 'Main blue (labels, icons)'], ['lime', 'Light blue (gradients)']];
  function tabContact(box) {
    var D = S.data.defaults;
    box.replaceChildren(
      h('div', { class: 'card' }, h('h2', null, 'Phone, fee & email'), h('p', { class: 'hint' }, 'Changing these updates the whole website at once: every page, call/WhatsApp button, popup and footer.'),
        h('div', { class: 'grid' },
          setting('phoneDisp', 'Phone number (as shown)', D.settings.phoneDisp), setting('phone', 'Phone for links (with country code)', D.settings.phone, 'Digits only, e.g. 917015401570'),
          setting('fee', 'Visit fee', D.settings.fee), setting('notify_email', 'Admin email (for password reset)', S.data.mail.to, 'The password-reset link is sent here. Leave empty to use the default admin email.', 'email'))),
      h('div', { class: 'card' }, h('h2', null, 'Colors'), h('p', { class: 'hint' }, 'The WhatsApp button always stays green.'),
        h('div', { class: 'grid' }, THEME.map(function (t) {
          var inp = h('input', { type: 'color', value: S.content.theme[t[0]] || D.theme[t[0]], oninput: function (e) { S.content.theme[t[0]] = e.target.value; updateBar(); } });
          return h('div', { class: 'field' }, h('label', null, t[1]), h('div', { class: 'swatch-row' }, inp, h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { delete S.content.theme[t[0]]; inp.value = D.theme[t[0]]; updateBar(); } }, 'Default')));
        }))));
  }

  function tabExtras(box) {
    var B = S.content.banner, faqBox = h('div'), revBox = h('div');
    function drawFaqs() {
      faqBox.replaceChildren.apply(faqBox, S.content.faqs.map(function (f, i) {
        return h('div', { class: 'li' }, h('div', { class: 'li-h' }, h('b', null, 'FAQ ' + (i + 1)),
          h('button', { class: 'btn sm ghost icon', type: 'button', 'aria-label': 'Move up', disabled: i === 0, onclick: function () { S.content.faqs.splice(i - 1, 0, S.content.faqs.splice(i, 1)[0]); drawFaqs(); updateBar(); } }, icon('up', 14)),
          h('button', { class: 'btn sm ghost icon', type: 'button', 'aria-label': 'Move down', disabled: i === S.content.faqs.length - 1, onclick: function () { S.content.faqs.splice(i + 1, 0, S.content.faqs.splice(i, 1)[0]); drawFaqs(); updateBar(); } }, icon('down', 14)),
          h('button', { class: 'btn sm ghost icon', type: 'button', 'aria-label': 'Delete FAQ', style: 'color:var(--red)', onclick: function () { S.content.faqs.splice(i, 1); drawFaqs(); updateBar(); } }, icon('trash', 14))),
          h('input', { type: 'text', maxlength: 200, placeholder: 'Question', value: f[0], oninput: function (e) { f[0] = e.target.value; updateBar(); } }),
          h('textarea', { rows: 3, maxlength: 1500, placeholder: 'Answer', value: f[1], oninput: function (e) { f[1] = e.target.value; updateBar(); } }));
      }));
    }
    function drawRev() {
      revBox.replaceChildren.apply(revBox, S.content.reviews.map(function (r, i) {
        return h('div', { class: 'li' }, h('div', { class: 'li-h' }, h('b', null, 'Review ' + (i + 1)), h('button', { class: 'btn sm ghost icon', type: 'button', 'aria-label': 'Delete review', style: 'color:var(--red)', onclick: function () { S.content.reviews.splice(i, 1); drawRev(); updateBar(); } }, icon('trash', 14))),
          h('input', { type: 'text', maxlength: 60, placeholder: 'Patient name (e.g. Ravi S.)', value: r.name, oninput: function (e) { r.name = e.target.value; updateBar(); } }),
          h('textarea', { rows: 3, maxlength: 500, placeholder: 'Review text', value: r.text, oninput: function (e) { r.text = e.target.value; updateBar(); } }));
      }));
    }
    drawFaqs(); drawRev();
    box.replaceChildren(
      h('div', { class: 'card' }, h('h2', null, 'Top announcement banner'), h('p', { class: 'hint' }, 'A thin bar at the very top of every page. Use it for an offer, holiday timings or a notice.'),
        h('label', { class: 'check', style: 'margin-bottom:12px' }, h('input', { type: 'checkbox', checked: !!B.on, onchange: function (e) { B.on = e.target.checked; updateBar(); } }), 'Show the banner'),
        h('div', { class: 'grid' }, h('div', { class: 'field' }, h('label', null, 'Banner text'), h('input', { type: 'text', maxlength: 160, value: B.text || '', oninput: function (e) { B.text = e.target.value; updateBar(); } })),
          h('div', { class: 'field' }, h('label', null, 'Link (optional)'), h('input', { type: 'text', maxlength: 200, placeholder: '/book-visit.html or tel:+91…', value: B.link || '', oninput: function (e) { B.link = e.target.value; updateBar(); } })))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'FAQs (Book & FAQs page)'),
        h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { if (!S.content.faqs.length || confirm('Replace your FAQs with the current site FAQs?')) { S.content.faqs = S.data.defaults.faqs.map(function (f) { return [f[0], f[1]]; }); drawFaqs(); updateBar(); } } }, 'Start from current FAQs'),
        h('button', { class: 'btn sm primary', type: 'button', onclick: function () { S.content.faqs.push(['', '']); drawFaqs(); updateBar(); } }, icon('plus', 14), 'Add FAQ')),
        h('p', { class: 'hint', style: 'margin-bottom:12px' }, 'Until you add one here, the site’s original 6 FAQs are shown. Once you add even one, only your FAQs are shown.'), faqBox),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Patient reviews'), h('button', { class: 'btn sm primary', type: 'button', onclick: function () { S.content.reviews.push({ name: '', text: '' }); drawRev(); updateBar(); } }, icon('plus', 14), 'Add review')),
        h('p', { class: 'hint', style: 'margin-bottom:12px' }, 'Only add reviews from patients who gave permission.'), revBox));
  }

  function tabSeo(box) {
    box.replaceChildren(h('div', { class: 'notice info' }, 'The title and description shown in Google search. Keep the title near 60 characters and the description near 155. Leave empty to use the default.'),
      S.data.pages.map(function (p) {
        var s = S.content.seo[p.key] = S.content.seo[p.key] || {};
        var t = h('input', { type: 'text', maxlength: 90, placeholder: p.title, value: s.title || '' }), d = h('textarea', { rows: 2, maxlength: 220, placeholder: p.description }), ct = h('span', { class: 'cnt' }), cd = h('span', { class: 'cnt' });
        d.value = s.description || '';
        var sT = h('div', { class: 't' }), sD = h('div', { class: 'd' });
        function upd() {
          s.title = t.value; s.description = d.value; ct.textContent = t.value.length + '/60'; ct.className = 'cnt' + (t.value.length > 60 ? ' over' : ''); cd.textContent = d.value.length + '/155'; cd.className = 'cnt' + (d.value.length > 155 ? ' over' : '');
          sT.textContent = t.value || p.title; sD.textContent = d.value || p.description; updateBar();
        }
        t.addEventListener('input', upd); d.addEventListener('input', upd); upd(); updateBar();
        return h('div', { class: 'card' }, h('h2', null, p.label), h('div', { class: 'field', style: 'margin-top:12px' }, h('label', null, 'Google title', ct), t), h('div', { class: 'field' }, h('label', null, 'Google description', cd), d),
          h('div', { class: 'serp' }, h('div', { class: 'u' }, S.data.siteUrl + p.url), sT, sD));
      }));
    // typing into the boxes above must not count as a change until the person really edits: re-baseline empty seo objects
    S.savedContent = JSON.stringify(normalizeSeo(JSON.parse(S.savedContent))); updateBar();
  }
  function normalizeSeo(c) { S.data.pages.forEach(function (p) { c.seo[p.key] = c.seo[p.key] || { title: '', description: '' }; if (c.seo[p.key].title === undefined) c.seo[p.key].title = ''; if (c.seo[p.key].description === undefined) c.seo[p.key].description = ''; }); return c; }

  VIEWS.website = function () {
    var TABS = [['text', 'Page text'], ['extras', 'Banner, FAQs & reviews'], ['contact', 'Phone, fee & colors'], ['seo', 'Google (SEO)']];
    var v = $('#view'), box = h('div');
    var tabs = h('div', { class: 'tabs', role: 'tablist' }, TABS.map(function (t) {
      return h('button', { class: 'tab' + (S.sub === t[0] ? ' on' : ''), role: 'tab', onclick: function () { S.sub = t[0]; VIEWS.website(); } }, t[1]);
    }));
    bar = h('div', { class: 'savebar' }, h('span', { class: 'msg' }), h('button', { class: 'btn primary', onclick: saveContent }, 'Save changes'));
    v.replaceChildren(tabs, box, bar);
    ({ text: tabText, extras: tabExtras, contact: tabContact, seo: tabSeo })[S.sub](box);
    updateBar();
  };

  /* ========== account ========== */
  VIEWS.account = function () {
    var v = $('#view'), err = h('p', { class: 'err', role: 'alert' }), btn = h('button', { class: 'btn primary', type: 'submit' }, 'Change password');
    var c = pwField('cp', 'Current password'), n = pwField('npw', 'New password (min 10 characters, letters + numbers)', 'new-password'), n2 = pwField('npw2', 'Repeat new password', 'new-password');
    var form = h('form', { onsubmit: function (e) {
      e.preventDefault(); err.textContent = '';
      if ($('#npw').value !== $('#npw2').value) { err.textContent = 'The two new passwords do not match.'; return; }
      btn.disabled = true;
      api('POST', '/password', { current: $('#cp').value, next: $('#npw').value }).then(function () { form.reset(); toast('Password changed. Other devices were logged out.'); }).catch(function (x) { err.textContent = (x && x.error) || 'Could not change.'; }).then(function () { btn.disabled = false; });
    } }, h('div', { class: 'grid' }, c, h('div', null, n, meter(n.querySelector('input'))), n2), err, h('div', { style: 'margin-top:10px' }, btn));
    var mailCard = h('div', { class: 'card' }, h('h2', null, 'Email'),
      S.data.mail.configured ? h('div', { class: 'notice ok', style: 'margin-top:10px' }, 'Email is set up. Password-reset links go to ', h('b', null, S.data.mail.to), '.')
        : h('div', { class: 'notice warn', style: 'margin-top:10px' }, 'Email is not set up on the server yet. Add SMTP_HOST, SMTP_USER, SMTP_PASS (and MAIL_FROM) in the hosting environment settings. For Gmail, create an App Password. The README has the exact steps.'),
      h('button', { class: 'btn ghost', onclick: function (e) { var b = e.currentTarget; b.disabled = true; api('POST', '/test-mail', {}).then(function (j) { toast('Test email sent to ' + j.to + '. Also check Spam.'); }).catch(fail).then(function () { b.disabled = false; }); } }, 'Send test email'));
    v.replaceChildren(h('div', { class: 'card' }, h('h2', null, 'Change password'), h('p', { class: 'hint' }, 'Use at least 10 characters with letters and numbers. Forgot it later? Use “Forgot password?” on the login page.'), form), mailCard,
      h('div', { class: 'card' }, h('h2', null, 'Log out'), h('p', { class: 'hint', style: 'margin-bottom:12px' }, 'Sessions also end by themselves after 2 hours without activity.'), h('button', { class: 'btn ghost', onclick: logout }, icon('out', 16), 'Log out')));
  };

  /* ========== go ========== */
  (function init() {
    var r = location.hash.replace(/^#\//, ''); S.route = VIEWS[r] ? r : 'dashboard';
    start();
  })();
})();
