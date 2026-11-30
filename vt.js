/* Page transitions (styles.css, "Page transitions"): remember where a link
   was tapped, so the next page opens as a circle from that spot. Loaded
   blocking in <head> so pagereveal is caught on the first frame. */
(function () {
  var d = document, root = d.documentElement;
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || e.metaKey || e.ctrlKey) return;
    var p = e.detail ? [e.clientX / innerWidth, e.clientY / innerHeight] : [.5, .5];
    try { sessionStorage.setItem('mv-tap', JSON.stringify(p)); } catch (err) {}
  }, true);
  window.addEventListener('pagereveal', function (e) {
    var p = null;
    try { p = JSON.parse(sessionStorage.getItem('mv-tap')); sessionStorage.removeItem('mv-tap'); } catch (err) {}
    if (!e.viewTransition) return;
    p = p || [.5, .5];
    root.style.setProperty('--vx', (p[0] * 100).toFixed(1) + '%');
    root.style.setProperty('--vy', (p[1] * 100).toFixed(1) + '%');
  });
})();
