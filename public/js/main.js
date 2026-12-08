(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- always start at the top (unless the link points to a section, e.g. /#request) ---- */
  function toTop() { if (!location.hash) window.scrollTo(0, 0); }
  toTop();
  window.addEventListener('load', function () {
    toTop();
    setTimeout(function () { toTop(); root.classList.add('smooth'); }, 60); // smooth scrolling only AFTER the first paint
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) toTop(); });

  /* ---- split-word headings ---- */
  $$('.split').forEach(function (h) {
    var t = h.textContent;
    h.setAttribute('aria-label', t.replace(/\*/g, ''));
    h.innerHTML = t.split(' ').map(function (w, k) {
      var ac = w.charAt(0) === '*', c = w.replace(/\*/g, '');
      return '<span class="split-word" aria-hidden="true"><span' + (ac ? ' class="accent-word"' : '') + ' style="transition-delay:' + (k * 0.06) + 's">' + esc(c) + '</span></span>';
    }).join(' ');
  });

  /* ---- FAQ accordion (markup comes from the server) ---- */
  $$('.ah').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.parentNode, open = a.classList.contains('o');
      $$('.ac').forEach(function (c) { c.classList.remove('o'); var h = $('.ah', c); if (h) h.setAttribute('aria-expanded', 'false'); });
      if (!open) { a.classList.add('o'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---- reveal on scroll ---- */
  var targets = $$('.rv,.split');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (e) { io.observe(e); });
  } else targets.forEach(function (e) { e.classList.add('in'); });

  /* ---- preloader (home page, once per session) ---- */
  function go() { document.body.classList.add('go'); var h = $('#h1'); if (h) h.classList.add('in'); }
  var pre = $('#pre');
  if (pre) {
    var seen = false;
    try { seen = sessionStorage.getItem('pre'); } catch (e) {}
    if (seen || reduce) { pre.style.display = 'none'; go(); }
    else {
      try { sessionStorage.setItem('pre', '1'); } catch (e) {}
      setTimeout(function () { pre.classList.add('out'); go(); toTop(); }, 1600);
      setTimeout(function () { pre.style.display = 'none'; }, 2500);
    }
  } else go();

  /* ---- header + progress bar on scroll ---- */
  var nav = $('#nav'), pt = $('#pt'), bx = $('#bx'), pg = $('#prog'), mm = $('#mm'), prev = 0, tick = false;
  function onScroll() {
    tick = false;
    var y = window.pageYOffset, h = root.scrollHeight - window.innerHeight;
    if (pg) pg.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (nav) {
      nav.classList.toggle('s', y > 30);
      nav.classList.toggle('h', y > 400 && y > prev + 4 && !(mm && mm.classList.contains('o')));
      if (y < prev - 4) nav.classList.remove('h');
    }
    prev = y;
    if (bx && !reduce) bx.style.transform = 'translateY(' + Math.min(y * 0.12, 80) + 'px) scale(' + (1 + Math.min(y / 4000, 0.12)) + ')';
    if (pt) { var r = pt.getBoundingClientRect(); pt.style.setProperty('--p', Math.max(0, Math.min(1, (window.innerHeight * 0.75 - r.top) / (r.height + window.innerHeight * 0.15)))); }
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---- mobile menu ---- */
  function menu(open) {
    if (!mm) return;
    mm.classList.toggle('o', open);
    root.classList.toggle('no-scroll', open);
    var bg = $('#bg'); if (bg) bg.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var x = $('#mx'); if (x && x.focus) x.focus({ preventScroll: true }); }
  }
  var bgBtn = $('#bg'), mxBtn = $('#mx');
  if (bgBtn) bgBtn.addEventListener('click', function () { menu(true); });
  if (mxBtn) mxBtn.addEventListener('click', function () { menu(false); });
  $$('#mm a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mm && mm.classList.contains('o')) menu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && mm && mm.classList.contains('o')) menu(false); });

  /* ---- hover effects: only on devices that really have a mouse (so phones/tablets stay smooth) ---- */
  if (canHover && !reduce) {
    $$('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.3 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.3 + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    $$('.tilt').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--mx', (px + 0.5) * 100 + '%'); c.style.setProperty('--my', (py + 0.5) * 100 + '%');
        c.style.transform = 'perspective(900px) rotateY(' + px * 10 + 'deg) rotateX(' + -py * 10 + 'deg)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  /* ---- request slip -> opens WhatsApp with the message ready to send to our team.
          A copy is also saved in the admin panel (no email is sent). ---- */
  var send = $('#go');
  if (send) {
    var msg = '', st = $('#st');
    var say = function (t, bad) { st.hidden = !t; st.textContent = t || ''; st.className = 'st ' + (bad ? 'bad' : 'good'); };
    var waLink = $('a[href^="https://wa.me/"]');
    var waNumber = waLink ? (waLink.getAttribute('href').match(/wa\.me\/(\d+)/) || [])[1] : '917015401570';
    send.addEventListener('click', function () {
      var g = function (i) { return ($('#' + i).value || '').trim(); }, d = function (i) { return g(i) || '-'; };
      var ty = ($('#ty') && $('#ty').value) || 'New visit', mob = g('m').replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
      if (g('n').length < 2) return say('Please enter the patient name.', 1);
      if (!/^[6-9]\d{9}$/.test(mob)) return say('Please enter a valid 10-digit mobile number.', 1);
      if (g('l').length < 2) return say('Please enter your locality.', 1);
      if (g('p') && !/^\d{6}$/.test(g('p'))) return say('PIN code should be 6 digits.', 1);
      if (g('c').length < 2) return say('Please tell us the main concern.', 1);
      if (!$('#ok').checked) return say('Please tick the box to agree to the terms.', 1);
      msg = 'Home visit request\nRequest type: ' + ty + '\nPatient name: ' + d('n') + '\nMobile: ' + mob + '\nLocality: ' + d('l') + '\nPIN code: ' + d('p') + '\nMain concern: ' + d('c') + '\nPreferred time: ' + $('#t').value + '\nNotes: ' + d('e');
      var o = $('#out'); o.textContent = msg; o.classList.add('on'); $('#oa').hidden = false;
      var url = 'https://wa.me/' + (waNumber || '917015401570') + '?text=' + encodeURIComponent(msg);
      $('#wa').href = url;
      // 1) open WhatsApp right now (must happen inside the click, or phones block it)
      var w = null;
      try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch (e) {}
      if (!w) window.location.href = url;
      say('WhatsApp is opening with your details. Please press Send there to finish. If it did not open, use the green button below.');
      // 2) keep a copy for our team in the admin panel (silent, no email)
      try {
        fetch('/api/request', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
          body: JSON.stringify({ name: g('n'), mobile: mob, locality: g('l'), pin: g('p'), concern: (ty === 'Follow-up visit' ? '[Follow-up] ' : '') + g('c'), when: $('#t').value, notes: g('e'), consent: 1, website: g('web') })
        }).catch(function () {});
      } catch (e) {}
    });
    var cp = $('#cp');
    if (cp) cp.addEventListener('click', function () {
      function done() { cp.textContent = 'Copied ✓'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(done, function () {});
      else { var t = document.createElement('textarea'); t.value = msg; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
    });
  }
})();
