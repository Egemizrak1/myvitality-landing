/* Home page (home.css). Draws the medals with the app's own medal code
   (screens.js, window.mvParts) and runs each row's live bit only while the
   row is on screen: the ride's clock, the flyover's playback, the food
   search, a like. Under reduced motion everything stays still (the flyover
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

  /* Flyover, drawn the way the app's map draws it (WorkoutFlyoverMap.swift):
     a camera 480 m behind the runner and 115 m up, Mapbox's 36.87 degree
     field of view, the runner held at 65% of the height, the heading taken
     from 30 m behind to 150 m ahead and eased in (0.9 s). The ground is two
     satellite pictures (sharp near the track, coarse to the horizon) that
     fade into the atmosphere's horizon colour with distance; the line is
     the app's black casing and teal trace, drawn up to the runner.
     World units are metres: x east, z south, y up. */
  var FLY = (function () {
    var fv = d.querySelector('.fv'); if (!fv) return null;
    var cv = fv.querySelector('.fv-gl'), A = function (k) { return fv.getAttribute('data-' + k); };
    var fd = fv.querySelector('[data-fd]'), fe = fv.querySelector('[data-fe]'), fg = fv.querySelector('[data-fg]');
    var ctl = fv.querySelector('.fv-ctl'), pp = fv.querySelector('.fv-pp'), sp = fv.querySelector('.fv-sp');
    var MPP = +A('mpp'), KM = +A('len') / 1000;
    var BACK = 480, UP = 115, TAN = 1 / 3, SHIFT = .3, DUR = 26000, HOLD = 1800, STEP = 1.5;
    var FOG = [.722, .831, .941], FOG_NEAR = 700, FOG_FAR = 2600;

    // (fog distance per pixel: across a big quad, per-corner values would
    // blend into one far, fully fogged value)
    // the route, in metres, with distance along it
    var P = A('route').split(' ').map(function (s) { var a = s.split(','); return [a[0] * MPP, a[1] * MPP]; });
    var cum = [0];
    for (var i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    var L = cum[cum.length - 1];
    function at(s) {
      s = Math.max(0, Math.min(L, s));
      var lo = 0, hi = cum.length - 1;
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      var f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      return [P[lo][0] + (P[hi][0] - P[lo][0]) * f, P[lo][1] + (P[hi][1] - P[lo][1]) * f];
    }

    var gl = null;
    try { gl = cv.getContext('webgl2', { antialias: true }) || cv.getContext('webgl', { antialias: true }); } catch (e) {}
    if (!gl) { fv.classList.add('flat'); return { play: function () { return function () {}; } }; }
    var GL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER,
      'attribute vec3 aP;attribute vec2 aT;uniform mat4 uM;varying vec2 vT;varying vec3 vW;' +
      'void main(){vT=aT;vW=aP;gl_Position=uM*vec4(aP,1.0);}'));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER,
      'precision highp float;uniform sampler2D uTex;uniform vec4 uCol;uniform float uTexOn;uniform float uEdge;' +
      'uniform vec3 uFog;uniform vec2 uFogR;uniform vec3 uEye;varying vec2 vT;varying vec3 vW;' +
      'void main(){vec4 c=mix(uCol,texture2D(uTex,vT),uTexOn);' +
      'float e=uEdge>0.0?smoothstep(0.0,uEdge,min(min(vT.x,1.0-vT.x),min(vT.y,1.0-vT.y))):1.0;' +
      'float a=c.a*e;gl_FragColor=vec4(mix(c.rgb,uFog,smoothstep(uFogR.x,uFogR.y,length(vW-uEye)))*a,a);}'));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { fv.classList.add('flat'); return { play: function () { return function () {}; } }; }
    gl.useProgram(prog);
    var U = {}; ['uM', 'uEye', 'uTex', 'uCol', 'uTexOn', 'uEdge', 'uFog', 'uFogR'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    var aP = gl.getAttribLocation(prog, 'aP'), aT = gl.getAttribLocation(prog, 'aT');
    gl.uniform3fv(U.uFog, FOG); gl.uniform2f(U.uFogR, FOG_NEAR, FOG_FAR); gl.uniform1i(U.uTex, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function buf(data, kind) { var b = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, b); gl.bufferData(kind || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }

    // ground: a picture laid flat, x0/z0 its top-left corner in metres
    function ground(src, x0, z0, w, h, edge) {
      var g = { edge: edge, ready: false,
        pos: buf(new Float32Array([x0, 0, z0, x0 + w, 0, z0, x0, 0, z0 + h, x0 + w, 0, z0 + h])),
        uv: buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), tex: gl.createTexture() };
      var img = new Image();
      img.onload = function () {
        var src = img;
        if (!GL2) { // WebGL 1 can only mip-map power-of-two pictures
          var c = d.createElement('canvas'); c.width = c.height = 2048;
          c.getContext('2d').drawImage(img, 0, 0, 2048, 2048); src = c;
        }
        gl.bindTexture(gl.TEXTURE_2D, g.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        var an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        g.ready = true; draw();
      };
      g.load = function () { if (!img.src) img.src = src; };
      return g;
    }
    var wideM = +A('wmpp') * +A('wpx');
    var wide = ground(A('wide'), A('wx') * MPP, A('wy') * MPP, wideM, wideM, .06);
    var near = ground(A('near'), 0, 0, A('nw') * MPP, A('nh') * MPP, .04);

    // the line: a ribbon on the ground, sampled every STEP metres
    var N = Math.floor(L / STEP) + 1, C = [];
    for (i = 0; i < N; i++) C.push(at(i * STEP));
    function ribbon(width) {
      var v = new Float32Array(N * 6), h = width / 2;
      for (var i = 0; i < N; i++) {
        var a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 1)];
        var tx = b[0] - a[0], tz = b[1] - a[1], k = h / (Math.hypot(tx, tz) || 1);
        v.set([C[i][0] - tz * k, .05, C[i][1] + tx * k, C[i][0] + tz * k, .05, C[i][1] - tx * k], i * 6);
      }
      return buf(v);
    }
    // widths: the app's 12 and 7 points at the runner's scale
    var MPT = Math.hypot(BACK, UP) / (1.5 * 852);
    var cas = ribbon(12 * MPT), trace = ribbon(7 * MPT);
    var idx = new Uint16Array((N - 1) * 6);
    for (i = 0; i < N - 1; i++) idx.set([2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2], i * 6);
    var ibuf = buf(idx, gl.ELEMENT_ARRAY_BUFFER);

    function mul(a, b) {
      var o = new Float32Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    }
    function camera(eye, tg, aspect) {
      var z = [eye[0] - tg[0], eye[1] - tg[1], eye[2] - tg[2]], zl = Math.hypot(z[0], z[1], z[2]);
      z = [z[0] / zl, z[1] / zl, z[2] / zl];
      var x = [z[2], 0, -z[0]], xl = Math.hypot(x[0], x[2]); x = [x[0] / xl, 0, x[2] / xl];
      var y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      var dot = function (a) { return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; };
      var V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x), -dot(y), -dot(z), 1];
      // Mapbox's frustum, moved up so the target sits 15% below the middle
      var n = 2, f = 9000, t = n * TAN, r = t * aspect, b2 = -t + SHIFT * t, t2 = t + SHIFT * t;
      var Pm = [n / r, 0, 0, 0, 0, 2 * n / (t2 - b2), 0, 0, 0, (t2 + b2) / (t2 - b2), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0];
      return mul(Pm, V);
    }

    var p = 0, head = null, paused = false, speed = 1, w = 0, h = 0, sView = 0;
    function size() {
      var r = Math.min(window.devicePixelRatio || 1, 2), cw = cv.clientWidth, ch = cv.clientHeight;
      if (cw && ch && (cw * r !== w || ch * r !== h)) { w = cv.width = Math.round(cw * r); h = cv.height = Math.round(ch * r); }
    }
    function heading(s) { var a = at(s - 30), b = at(s + 150); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
    function draw() {
      size(); if (!w) return;
      var s = sView, tg = at(s), hd = head === null ? heading(s) : head;
      var eye = [tg[0] - Math.cos(hd) * BACK, UP, tg[1] - Math.sin(hd) * BACK];
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(U.uM, false, camera(eye, [tg[0], 0, tg[1]], w / h));
      gl.uniform3fv(U.uEye, eye);
      gl.enableVertexAttribArray(aP);
      [wide, near].forEach(function (g) {
        if (!g.ready) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, g.pos); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.uv); gl.enableVertexAttribArray(aT); gl.vertexAttribPointer(aT, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.uniform1f(U.uTexOn, 1); gl.uniform1f(U.uEdge, g.edge);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      var k = Math.min(N - 1, Math.floor(s / STEP));
      if (k > 0) {
        gl.disableVertexAttribArray(aT); gl.vertexAttrib2f(aT, .5, .5);
        gl.uniform1f(U.uTexOn, 0); gl.uniform1f(U.uEdge, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
        [[cas, [0, 0, 0, .92]], [trace, [.37, .90, .81, 1]]].forEach(function (l) {
          gl.bindBuffer(gl.ARRAY_BUFFER, l[0]); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
          gl.uniform4fv(U.uCol, l[1]); gl.drawElements(gl.TRIANGLES, k * 6, gl.UNSIGNED_SHORT, 0);
        });
      }
    }
    function show(e, dt) {
      sView = e * L;
      var want = heading(sView);
      if (head === null || !dt) head = want;
      else {
        var dl = Math.atan2(Math.sin(want - head), Math.cos(want - head));
        head += dl * (1 - Math.exp(-dt / 900));
      }
      draw();
      fd.textContent = (e * KM).toFixed(1);
      fe.textContent = Math.round(e * 6);
      var g = Math.round(Math.sin(e * Math.PI * 6) * 1.3); fg.textContent = g === 0 ? '0' : g;
      ctl.style.setProperty('--fp', e.toFixed(4));
    }
    pp.addEventListener('click', function () {
      paused = !paused; fv.classList.toggle('paused', paused);
      pp.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    });
    sp.addEventListener('click', function () { speed = speed === 1 ? 2 : speed === 2 ? .5 : 1; sp.textContent = speed + 'x'; });
    window.addEventListener('resize', function () { w = 0; draw(); });

    return {
      load: function (still) { if (still) show(.4, 0); wide.load(); near.load(); },
      play: function () {
        var raf, last = null;
        wide.load(); near.load();
        function frame(now) {
          var dt = last === null ? 16.7 : Math.min(64, now - last); last = now;
          if (!paused) { p += dt * speed / DUR; if (p > 1 + HOLD / DUR) { p = 0; head = null; } }
          show(Math.min(1, p), dt);
          raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
        return function () { cancelAnimationFrame(raf); };
      }
    };
  })();
  // load the pictures a screen before the row arrives; under reduced motion show one still frame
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
    var t = d.querySelector('.h-row[data-row="' + sel + '"]'); if (!t) return;
    var stop = null;
    new IntersectionObserver(function (en) {
      var on = en[0].isIntersecting;
      if (on && !stop) stop = LIVE[sel](t);
      else if (!on && stop) { stop(); stop = null; }
    }, { threshold: .3 }).observe(t);
  });
})();
