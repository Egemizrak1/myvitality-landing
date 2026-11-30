/* Home page (home.css). Draws the medals with the app's own medal code
   (screens.js, window.mvParts) and runs each row's live bit only while the
   row is on screen: the ride's clock, the flyover's playback, the food
   search, a like. Under reduced motion everything stays at its final state. */
(function () {
  'use strict';
  var d = document;
  if (!d.body.classList.contains('v3')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var P = window.mvParts || {}, IC = window.mvIcons || {};

  [].forEach.call(d.querySelectorAll('[data-medal]'), function (el) {
    var a = el.getAttribute('data-medal').split(',');
    if (P.medal) { el.innerHTML = P.medal(a[0], a[1], a[2], +a[3], +a[4]); el.style.width = a[3] + 'px'; }
  });

  if (reduce || !('IntersectionObserver' in window)) return;

  /* Each live bit: start(el) returns stop() */
  var LIVE = {
    'rec': function (t) {
      var clock = t.querySelector('[data-clock]'), hr = t.querySelector('.hr');
      var base = +clock.getAttribute('data-clock'), t0 = null, raf, beat = 0;
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var tick = function (now) {
        if (t0 === null) t0 = now;
        var s = Math.floor(base + (now - t0) / 1000);
        clock.textContent = Math.floor(s / 60) + ':' + pad(s % 60);
        if (now - beat > 2200) { beat = now; hr.textContent = 146 + Math.round(Math.random() * 5); }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return function () { cancelAnimationFrame(raf); base += t0 === null ? 0 : (performance.now() - t0) / 1000; };
    },
    'fly': function (t) {
      var fly = t.querySelector('.h-fly'), svg = fly.querySelector('svg'), path = fly.querySelector('.rt');
      var mk = fly.querySelector('.mk'), bar = fly.querySelector('.bar em');
      var dist = fly.querySelector('.cols div:nth-child(1) b'), time = fly.querySelector('.cols div:nth-child(2) b');
      if (mk.parentNode !== fly) fly.appendChild(mk);
      var probe = d.createElementNS('http://www.w3.org/2000/svg', 'circle');
      probe.setAttribute('r', '.5'); probe.setAttribute('fill', 'none'); svg.appendChild(probe);
      var len = path.getTotalLength(), raf, t0 = null, wait = setTimeout(go, 3600);
      function go() { raf = requestAnimationFrame(frame); }
      function frame(now) {
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / 12000), pt = path.getPointAtLength(p * len);
        probe.setAttribute('cx', pt.x); probe.setAttribute('cy', pt.y);
        var r = probe.getBoundingClientRect(), f = fly.getBoundingClientRect();
        mk.style.opacity = 1;
        mk.style.transform = 'translate(' + (r.left + r.width / 2 - f.left) + 'px,' + (r.top + r.height / 2 - f.top) + 'px)';
        bar.style.setProperty('--p', p);
        dist.textContent = (5.24 * p).toFixed(2);
        var s = Math.round(1683 * p); time.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
        if (p < 1) raf = requestAnimationFrame(frame);
        else wait = setTimeout(function () { t0 = null; go(); }, 1800);
      }
      return function () { clearTimeout(wait); cancelAnimationFrame(raf); };
    },
    'food': function (t) {
      var box = t.querySelector('.ov-food'), q = t.querySelector('[data-type]'), add = t.querySelector('.add');
      var txt = q.getAttribute('data-type'), ts = [];
      var run = function () {
        var i = 0;
        q.textContent = ''; box.classList.add('typing');
        add.classList.remove('ok'); add.innerHTML = IC.plus || '';
        var step = function () {
          q.textContent = txt.slice(0, i);
          if (i >= 2) box.classList.remove('typing');
          if (i++ < txt.length) ts.push(setTimeout(step, 70 + Math.random() * 70));
          else ts.push(setTimeout(function () { add.classList.add('ok'); add.innerHTML = IC.check || ''; }, 900));
        };
        ts.push(setTimeout(step, 500));
        ts.push(setTimeout(run, 9000));
      };
      run();
      return function () { ts.forEach(clearTimeout); ts = []; q.textContent = txt; box.classList.remove('typing'); };
    },
    'soc': function (t) {
      var lk = t.querySelector('.lk'), n = lk.querySelector('[data-likes]');
      var a = setTimeout(function () { lk.classList.add('on'); n.textContent = '129'; }, 1200);
      return function () { clearTimeout(a); lk.classList.remove('on'); n.textContent = '128'; };
    }
  };

  Object.keys(LIVE).forEach(function (sel) {
    var t = d.querySelector('.h-row[data-row="' + sel + '"]'); if (!t) return;
    var stop = null;
    new IntersectionObserver(function (en) {
      var on = en[0].isIntersecting;
      if (on && !stop) stop = LIVE[sel](t);
      else if (!on && stop) { stop(); stop = null; }
    }, { threshold: .3 }).observe(t);
  });
})();
