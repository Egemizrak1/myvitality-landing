/* Home page and the inner pages (home.css). Draws the medals with the app's
   own medal code (screens.js, window.mvParts) and runs each row's live bit
   only while the row is on screen: the ride's clock, the flyover's playback
   (a Mapbox map), the food search, a like. Under reduced motion everything stays still (the flyover
   shows one frame of the run). */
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

  /* Flyover, drawn with Mapbox GL JS the way the app draws it with the
     Mapbox Maps SDK (WorkoutFlyoverMap.swift): Satellite Streets cut down to
     the photo and place names, Mapbox terrain at 1.4x, the app's atmosphere
     colours, the walked line in black and teal up to the runner, and the
     app's follow camera: 480 m behind, at least 115 m up (60 m more than the
     ground behind rises), Mapbox's 36.87 degree field of view, the runner
     held at 65% of the height, heading from 30 m behind to 150 m ahead and
     turning at most 30 degrees a second. Elevation gain and gradient come
     from the map's terrain, as in the app. The map script (Mapbox GL JS)
     loads only when the row is a screen away; without WebGL or the map, a
     still satellite picture shows instead. */
  var FLY = (function () {
    var fv = d.querySelector('.fv'); if (!fv) return null;
    var A = function (k) { return fv.getAttribute('data-' + k); };
    var box = fv.querySelector('.fv-map');
    var fd = fv.querySelector('[data-fd]'), fe = fv.querySelector('[data-fe]'), fg = fv.querySelector('[data-fg]');
    var ctl = fv.querySelector('.fv-ctl'), pp = fv.querySelector('.fv-pp'), sp = fv.querySelector('.fv-sp');
    var LIB = 'https://api.mapbox.com/mapbox-gl-js/v3.33.0/';
    // The app chases from 480 m behind and 115 m up, nearly level with the
    // ground. On the website's flat park loop that looked low and smeared
    // (the owner, 2026-12-01: "bulanık, çok alçaktan"), so the camera here
    // sits higher and looks down more steeply (about 58°).
    var BACK = 600, MIN_UP = 380, EXAG = 1.4, TOP = .3, DUR = 26000, HOLD = 1800, SLOTS = 240;
    var rad = Math.PI / 180;

    // the route as [lon, lat], with metres along it
    var R = A('route').split(' ').map(function (s) { var a = s.split(','); return [+a[0], +a[1]]; });
    function hav(a, b) {
      var p1 = a[1] * rad, p2 = b[1] * rad, dl = (b[0] - a[0]) * rad;
      var h = Math.pow(Math.sin((p2 - p1) / 2), 2) + Math.cos(p1) * Math.cos(p2) * Math.pow(Math.sin(dl / 2), 2);
      return 2 * 6371008.8 * Math.asin(Math.sqrt(h));
    }
    var cum = [0];
    for (var i = 1; i < R.length; i++) cum.push(cum[i - 1] + hav(R[i - 1], R[i]));
    var L = cum[cum.length - 1], KM = L / 1000;
    function at(s) {
      s = Math.max(0, Math.min(L, s));
      var lo = 0, hi = cum.length - 1;
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      var f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      return [R[lo][0] + (R[hi][0] - R[lo][0]) * f, R[lo][1] + (R[hi][1] - R[lo][1]) * f];
    }
    function wrap(x) { x %= 360; return x >= 180 ? x - 360 : x < -180 ? x + 360 : x; }
    function bearing(a, b) {
      var dl = (b[0] - a[0]) * rad, p1 = a[1] * rad, p2 = b[1] * rad;
      return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / rad;
    }
    function heading(s) { return bearing(at(s - Math.min(30, L * .3)), at(s + Math.min(150, L * .45))); }
    function offset(p, m, brg) {
      var ad = m / 6371000, la = p[1] * rad, an = brg * rad;
      var la2 = Math.asin(Math.sin(la) * Math.cos(ad) + Math.cos(la) * Math.sin(ad) * Math.cos(an));
      var dl = Math.atan2(Math.sin(an) * Math.sin(ad) * Math.cos(la), Math.cos(ad) - Math.sin(la) * Math.sin(la2));
      return [wrap(p[0] + dl / rad), la2 / rad];
    }

    var map = null, ready = false, started = false;
    var p = 0, e = 0, head = null, up = null, upWant = MIN_UP, paused = false, speed = 1;
    var lastClear = 0, lastTerrain = 0, profile = [];
    function flat() { fv.classList.add('flat'); }
    function lib(done) {
      if (window.mapboxgl) return done();
      var css = d.createElement('link'); css.rel = 'stylesheet'; css.href = LIB + 'mapbox-gl.css'; d.head.appendChild(css);
      var js = d.createElement('script'); js.src = LIB + 'mapbox-gl.js'; js.async = true;
      js.onload = done; js.onerror = flat; d.head.appendChild(js);
    }
    function start() {
      if (started) return; started = true;
      lib(function () {
        var mb = window.mapboxgl; if (!mb) return flat();
        mb.accessToken = A('token');
        try {
          map = new mb.Map({ container: box, style: 'mapbox://styles/mapbox/satellite-streets-v12', projection: 'mercator',
            interactive: false, attributionControl: false, fadeDuration: 0, maxPitch: 85,
            center: at(0), zoom: 15, pitch: 76, bearing: heading(0) });
        } catch (err) { return flat(); }
        map.addControl(new mb.AttributionControl({ compact: true }), 'bottom-right');
        map.on('error', function () { if (!ready) flat(); });
        map.on('style.load', function () {
          // Satellite Streets, reduced to the photo and place names
          var names = ['settlement', 'state-label', 'country-label', 'natural', 'water'];
          map.getStyle().layers.forEach(function (l) {
            var keep = l.type === 'raster' || l.type === 'background' ||
              (l.type === 'symbol' && names.some(function (n) { return l.id.indexOf(n) >= 0; }));
            if (!keep) map.setLayoutProperty(l.id, 'visibility', 'none');
          });
          map.setFog({ color: 'rgb(184, 212, 240)', 'high-color': 'rgb(41, 92, 158)', 'space-color': 'rgb(18, 41, 82)',
            'horizon-blend': .06, 'star-intensity': 0, range: [1, 12] });
          map.addSource('terrain-dem', { type: 'raster-dem', url: 'mapbox://mapbox.mapbox-terrain-dem-v1', tileSize: 512 });
          map.setTerrain({ source: 'terrain-dem', exaggeration: EXAG });
          map.addSource('route', { type: 'geojson', lineMetrics: true,
            data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: R } } });
          [['casing', 'rgba(0, 0, 0, .92)', 12], ['trace', '#5EE6CF', 7]].forEach(function (l) {
            map.addLayer({ id: l[0], type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' },
              paint: { 'line-color': l[1], 'line-width': l[2], 'line-trim-offset': [0, 1] } });
          });
          render(0);
          // show the map (and start the run) once the pictures in view have
          // loaded, or after 5 s whatever has come
          var shown = function () {
            if (ready) return;
            ready = true; fv.classList.add('ready'); map.off('render', check);
          };
          var check = function () { if (map.areTilesLoaded()) shown(); };
          map.on('render', check); setTimeout(shown, 5000);
        });
      });
    }

    function elev(ll, exaggerated) {
      var v = map.queryTerrainElevation(ll, { exaggerated: exaggerated });
      return v === null || v === undefined || isNaN(v) ? null : v;
    }
    // Keep the runner on the line while the camera rises over ground behind it
    function clearance(c, hd) {
      var a = elev(offset(c, BACK, hd + 180), true), b = elev(c, true);
      return Math.max(MIN_UP, (a !== null && b !== null ? a - b : 0) + 60);
    }
    function terrain(f) {
      var alt = function (x) { return elev(at(Math.max(0, Math.min(1, x)) * L), false); };
      var here = alt(f), slot = Math.round(Math.max(0, Math.min(1, f)) * SLOTS);
      if (here !== null) profile[slot] = here;
      var climbed = null, prev = null;
      for (var i = 0; i <= slot; i++) {
        var h = profile[i]; if (h === undefined || h === null) continue;
        climbed = (climbed || 0) + Math.max(0, h - (prev === null ? h : prev)); prev = h;
      }
      if (climbed !== null) fe.textContent = Math.round(climbed);
      var w = 35 / L, s0 = Math.max(0, f - w), s1 = Math.min(1, f + w), lo = alt(s0), hi = alt(s1);
      if (lo !== null && hi !== null) { var g = Math.round((hi - lo) / ((s1 - s0) * L) * 100); fg.textContent = g === 0 ? '0' : g; }
    }

    // draw the run at progress e (0-1); dt = ms since the last frame while playing, 0 for a jump
    function render(dt) {
      fd.textContent = (e * KM).toFixed(1);
      ctl.style.setProperty('--fp', e.toFixed(4));
      if (!map || !map.getLayer('trace')) return;
      var now = performance.now(), cont = dt > 0 && dt < 250, s = e * L, c = at(s), want = heading(s);
      if (head === null || !cont) head = want;
      else {
        var delta = wrap(want - head), step = Math.min(30 * dt / 1000, Math.abs(delta) * (1 - Math.exp(-dt / 900)));
        head = wrap(head + (delta < 0 ? -step : step));
      }
      if (!cont || now - lastClear > 200) { upWant = clearance(c, head); lastClear = now; }
      if (up === null || !cont) up = upWant;
      else up += (upWant - up) * (1 - Math.exp(-dt / 1000 / (upWant > up ? .35 : .6)));
      ['casing', 'trace'].forEach(function (id) { map.setPaintProperty(id, 'line-trim-offset', [Math.min(1, e), 1]); });
      var hpx = box.clientHeight || 600, ray = Math.hypot(BACK, up);
      var earth = 40075016.686 * Math.max(.08, Math.cos(c[1] * rad));
      map.jumpTo({ center: c, zoom: Math.min(19, Math.log2(earth * 1.5 * hpx / (512 * ray))), bearing: head,
        pitch: Math.atan2(BACK, up) / rad, padding: { top: hpx * TOP, left: 0, bottom: 0, right: 0 } });
      if (!cont || now - lastTerrain > 220) { lastTerrain = now; terrain(e); }
    }

    pp.addEventListener('click', function () {
      paused = !paused; fv.classList.toggle('paused', paused);
      pp.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    });
    sp.addEventListener('click', function () { speed = speed === 1 ? 2 : speed === 2 ? .5 : 1; sp.textContent = speed + 'x'; });

    return {
      // load the map; under reduced motion it shows one still moment of the run
      load: function (still) { if (still) e = .4; start(); },
      play: function () {
        var raf, last = null;
        start();
        function frame(now) {
          var dt = last === null ? 16.7 : Math.min(64, now - last); last = now;
          if (!paused && ready) {
            p += dt * speed / DUR;
            if (p > 1 + HOLD / DUR) { p = 0; head = null; up = null; profile = []; dt = 0; }
          }
          e = Math.min(1, p);
          render(dt);
          raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
        return function () { cancelAnimationFrame(raf); };
      }
    };
  })();
  // load the map a screen before the row arrives; under reduced motion show one still frame
  if (FLY && FLY.load) {
    var fvRow = d.querySelector('.fv');
    if ('IntersectionObserver' in window) {
      var fvIO = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { fvIO.disconnect(); FLY.load(reduce); }
      }, { rootMargin: '900px 0px' });
      fvIO.observe(fvRow);
    } else FLY.load(true);
  }

  /* Inner pages: a notification written beside a phone goes onto its screen,
     where iOS shows one, once screens.js has drawn the screen */
  var notifs = function () {
    [].forEach.call(d.querySelectorAll('.pf > .notif'), function (n) {
      var s = n.parentNode.querySelector('.iphone .screen'); if (s) s.appendChild(n);
    });
  };
  if (d.querySelector('.iphone .screen')) notifs(); else d.addEventListener('mv:phones', notifs);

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
    'fly': function (t) { return FLY ? FLY.play() : function () {}; },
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
    var t = d.querySelector('.h-row[data-row="' + sel + '"], .p-photo[data-row="' + sel + '"]'); if (!t) return;
    var stop = null;
    new IntersectionObserver(function (en) {
      var on = en[0].isIntersecting;
      if (on && !stop) stop = LIVE[sel](t);
      else if (!on && stop) { stop(); stop = null; }
    }, { threshold: .3 }).observe(t);
  });
})();
