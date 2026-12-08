/* Welcome popup: appears once, a few seconds after the page loads. Works on phone, tablet and laptop. */
(function () {
  'use strict';
  var DELAY = 6000;                 // milliseconds before it appears
  var HIDE_FOR = 12 * 3600 * 1000;  // after it was shown, do not show again for 12 hours
  var KEY = 'dah-popup';
  var box = document.getElementById('wpop');
  if (!box) return;
  var card = box.querySelector('.wpop-card'), root = document.documentElement;
  var lastFocus = null, shown = false, tries = 0;

  function recentlySeen() {
    try { var t = parseInt(localStorage.getItem(KEY), 10); return t && Date.now() - t < HIDE_FOR; } catch (e) { return false; }
  }
  function markSeen() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }

  function focusable() {
    return [].slice.call(box.querySelectorAll('a[href],button:not([disabled])')).filter(function (el) { return el.offsetParent !== null; });
  }
  function busy() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;       // someone is typing
    var mm = document.getElementById('mm'); if (mm && mm.classList.contains('o')) return true; // mobile menu is open
    var pre = document.getElementById('pre'); if (pre && pre.style.display !== 'none' && !pre.classList.contains('out')) return true;
    return false;
  }

  function open() {
    if (shown) return;
    if (busy()) { if (++tries < 6) setTimeout(open, 4000); return; }
    shown = true; markSeen();
    lastFocus = document.activeElement;
    box.hidden = false;
    root.classList.add('no-scroll');
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('on'); }); });
    try { card.focus({ preventScroll: true }); } catch (e) { card.focus(); }
  }

  function close() {
    if (!shown || box.hidden) return;
    box.classList.remove('on');
    root.classList.remove('no-scroll');
    setTimeout(function () { box.hidden = true; }, 280);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.closest('[data-x]')) { close(); return; }
    var req = e.target.closest('[data-req]');
    if (req) {
      var target = document.getElementById('request');
      if (target) { e.preventDefault(); close(); setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); }
      else close();
      return;
    }
    if (e.target.closest('a[href]')) setTimeout(close, 150); // call / WhatsApp links: let them open, then tidy up
  });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {                                     // keep keyboard focus inside the popup
      var f = focusable(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  if (recentlySeen()) return;
  function start() { setTimeout(open, DELAY); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
