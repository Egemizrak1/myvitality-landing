/* MyVitality — page transitions (cross-document View Transitions).
 * Loaded blocking in <head> so the reveal hook is in place before the
 * first frame. It picks the direction the page moves (along the menu's
 * order, like pushing and popping in the app; home zooms back in) and names
 * the hero phone and watch so they fly from one page to the next when both
 * pages show them on screen. The animations live in styles.css. */
(function () {
  var d = document, root = d.documentElement;
  var ORDER = ['/', '/features/', '/workout-tracker/', '/recovery-tracker/', '/sleep-tracker/', '/community/', '/pricing/', '/blog/', '/about/'];
  var rank = function (p) {
    var i = ORDER.indexOf(p);
    if (i >= 0) return i;
    return p.indexOf('/blog/') === 0 ? 7.5 : 9;
  };
  var onScreen = function (el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 40 && r.top < window.innerHeight - 40;
  };
  var name = function () {
    [['.hero2-devices .iphone', 'hero-phone'], ['.hero2-devices .watch', 'hero-watch']].forEach(function (x) {
      var el = d.querySelector(x[0]);
      if (el) el.style.viewTransitionName = onScreen(el) ? x[1] : 'none';
    });
  };
  var clear = function () {
    root.removeAttribute('data-vt');
    [].forEach.call(d.querySelectorAll('.hero2-devices .iphone, .hero2-devices .watch'), function (el) { el.style.viewTransitionName = ''; });
  };
  window.addEventListener('pageswap', function (e) {
    try { sessionStorage.setItem('mv-from', location.pathname); } catch (err) {}
    if (e.viewTransition) name();
  });
  window.addEventListener('pagereveal', function (e) {
    var from = null;
    try { from = sessionStorage.getItem('mv-from'); sessionStorage.removeItem('mv-from'); } catch (err) {}
    if (!e.viewTransition) return;
    var to = location.pathname, dir = 'up';
    if (from && from !== to) dir = to === '/' ? 'home' : rank(to) > rank(from) ? 'forward' : 'back';
    root.setAttribute('data-vt', dir);
    name();
    e.viewTransition.finished.then(clear, clear);
  });
  /* back/forward cache: never come back with names or a direction set */
  window.addEventListener('pageshow', function (e) { if (e.persisted) clear(); });
})();
