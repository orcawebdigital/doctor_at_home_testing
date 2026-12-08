/* Runs first (in <head>). Marks that JavaScript works and makes every page open at the TOP. */
(function () {
  var d = document.documentElement;
  d.className += ' js';
  // The browser must not "restore" an old scroll position (this is what made the site open at the bottom).
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  if (!location.hash) { try { window.scrollTo(0, 0); } catch (e) {} }
})();
