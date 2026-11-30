/* MyVitality — the app and the watch app, drawn in HTML.
 *
 * Pages hold empty devices:
 *   <div class="iphone" data-phone="home,activity,..." data-play="tour"></div>
 *   <div class="watch" data-watch="demo"></div>
 * and this file fills them with screens copied from ios-native
 * (MyVitality/Features, MyVitalityWatch). The copy inside the devices is
 * the app's own English UI, so i18n.js leaves it alone (no shared classes).
 *
 * Players:
 *   data-play="tour"   the phone walks through its screens on a timer,
 *                      the glass tab bar following (hero).
 *   data-play="scroll" the page's .tour section drives the screen (see
 *                      initTour) — one chapter per screen.
 *   data-watch="demo"  start a run from the wrist and finish it, on a loop.
 * Players run only while their device is on screen, and not at all under
 * reduced motion (the first screen stays). */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Icons (original line drawings, 24×24, currentColor) ── */
  var S = function (body, fill) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') + '>' + body + '</svg>';
  };
  var I = {
    run: S('<circle cx="15" cy="4.2" r="2.1" fill="currentColor" stroke="none"/><path d="M13.6 7.6 10 11l2.8 2.6-1.6 5.9M10 11l-3.6-.9M12.9 13.8l3.6 1.6 1.9 4.1M13.9 8.3l2.4 2.6 3.1.4"/>'),
    walk: S('<circle cx="13" cy="4.2" r="2.1" fill="currentColor" stroke="none"/><path d="M12.2 7.6 10.6 13l2.4 3 .8 4.5M10.6 13l-1.8 7.5M11.7 9.2 8 11.2v3M12.3 9.4l2.5 2.4 2.6.6"/>'),
    ride: S('<circle cx="6" cy="16.5" r="3.6"/><circle cx="18" cy="16.5" r="3.6"/><path d="M6 16.5 9.8 9h5.6l2.6 7.5M9.8 9l3 7.5h-6.8M14 6h2.4"/>'),
    lift: S('<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
    swim: S('<path d="M3 17c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/><circle cx="16" cy="7" r="2" fill="currentColor" stroke="none"/><path d="M5 13.5 9.5 9l3 2.5 3-1"/>'),
    heart: S('<path d="M12 20.6s-7.6-4.7-9.6-9.3C.9 7.9 3.1 4.2 6.7 4.2c2.2 0 3.7 1.3 5.3 3 1.6-1.7 3.1-3 5.3-3 3.6 0 5.8 3.7 4.3 7.1-2 4.6-9.6 9.3-9.6 9.3z"/>', true),
    drop: S('<path d="M12 2.6S5.6 9.6 5.6 14.3a6.4 6.4 0 0 0 12.8 0C18.4 9.6 12 2.6 12 2.6z"/>', true),
    timer: S('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.6M9.5 2.8h5"/>'),
    play: S('<path d="M7.2 4.6v14.8L19.6 12z"/>', true),
    pause: S('<path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/>', true),
    stop: S('<rect x="6" y="6" width="12" height="12" rx="2.5"/>', true),
    check: S('<path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm-1.4 13.6-3.9-3.9 1.5-1.5 2.4 2.4 5.3-5.4 1.5 1.5z"/>', true),
    arrow: S('<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>'),
    chev: S('<path d="m9.5 6 6 6-6 6"/>'),
    back: S('<path d="m14.5 6-6 6 6 6"/>'),
    bed: S('<path d="M3 18.5V6.5M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7V14"/><circle cx="7" cy="11" r="1.8"/>'),
    flame: S('<path d="M12 21.5c-3.9 0-6.6-2.7-6.6-6.3 0-3.8 3.3-5.6 3.9-9.7 2.6 1.4 4 3.7 4.3 6.2.9-.6 1.5-1.6 1.7-2.8 1.9 1.6 3.3 3.8 3.3 6.3 0 3.6-2.7 6.3-6.6 6.3z"/>', true),
    steps: S('<path d="M8.6 3.5c1.8 0 2.7 1.9 2.7 4.4 0 2.2-.8 3.6-1.4 5.2H6.4c-.4-1.7-.9-2.9-.9-4.7 0-2.6 1.3-4.9 3.1-4.9zM6.6 14.6h3.3v1.8a1.7 1.7 0 0 1-3.3 0zM15.4 7c1.8 0 3.1 2.3 3.1 4.9 0 1.8-.5 3-.9 4.7h-3.5c-.6-1.6-1.4-3-1.4-5.2 0-2.5.9-4.4 2.7-4.4zM14.1 18.1h3.3v1.8a1.7 1.7 0 0 1-3.3 0z"/>', true),
    wave: S('<path d="M2.5 12h4l2-5 3.5 10 2.5-7 1.5 2h5.5"/>'),
    gauge: S('<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/>'),
    /* tab bar */
    grid: S('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
    stopwatch: S('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M10 2.8h4M18.4 6.4l1.3-1.3"/>'),
    carrot: S('<path d="M14.6 9.4c-2.3-2.3-6.2-1.6-7.6 1.6L3.6 20.4l9.4-3.4c3.2-1.4 3.9-5.3 1.6-7.6z"/><path d="M14.6 9.4 17.8 6.2M14.6 9.4l5.2-.9M14.6 9.4l.9-5.2M9 13.6l1.8 1.8M7.3 17.2l1.4 1.4"/>'),
    people: S('<circle cx="9" cy="8" r="3.3"/><path d="M3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2"/><path d="M16 5.2a3 3 0 0 1 0 5.7M18 14.6c1.6.7 2.6 2.2 3 4.4"/>'),
    map: S('<path d="m9 4.5-5.5 2v13l5.5-2 6 2 5.5-2v-13l-5.5 2-6-2zM9 4.5v13M15 6.5v13"/>'),
    person: S('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.9-4 3.8-6 7.5-6s6.6 2 7.5 6"/>'),
    plus: S('<path d="M12 5v14M5 12h14"/>'),
    bell: S('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>'),
    search: S('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>'),
    barcode: S('<path d="M4 6v12M7 6v12M10.5 6v12M13 6v12M16.5 6v12M20 6v12"/>'),
    camera: S('<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v10.5H4z"/><circle cx="12" cy="13.5" r="3.3"/>'),
    sparkle: S('<path d="M12 3.5 13.7 9l5.3 1.7-5.3 1.8L12 18l-1.7-5.5L5 10.7 10.3 9z"/>', true),
    comment: S('<path d="M20 11.5c0 4-3.6 7-8 7-1.2 0-2.3-.2-3.3-.6L4 19.5l1.4-3.6C4.5 14.6 4 13.1 4 11.5c0-4 3.6-7 8-7s8 3 8 7z"/>'),
    share: S('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5v7h14v-7"/>'),
    location: S('<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    lock: S('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    medal: S('<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10 6 3.5h4.2L12 8M15.5 10 18 3.5h-4.2"/>'),
    cube: S('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12 4 7.5"/>'),
    scale: S('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0M12 9.5l1.4-2"/>')
  };
  window.mvIcons = I;

  var esc = function (s) { return String(s); };

  /* ======================================================================
     Apple Watch — MyVitalityWatch/WatchScreens.swift (46 mm, 208×248 pt)
     Text the app sets in `design: .rounded` carries .wr; the rest is the
     plain system face, as on the watch.
     ====================================================================== */
  var Z = { 1: '#8CC2FA', 2: '#33D499', 3: '#FFDE5C', 4: '#FCB061', 5: '#FA6B85' };
  var ZN = ['Easy', 'Light', 'Steady', 'Hard', 'Max'];
  var zoneOf = function (bpm) { var s = bpm / 190; return s >= .9 ? 5 : s >= .8 ? 4 : s >= .7 ? 3 : s >= .6 ? 2 : 1; };
  var heavy = function (svg, w) { return svg.replace('stroke-width="2"', 'stroke-width="' + w + '"'); };
  /* SF Symbols the watch app uses, drawn solid where the app's are */
  var WI = {
    run: heavy(I.run, 2.9), walk: heavy(I.walk, 2.9),
    ride: S('<circle cx="5.6" cy="17" r="3.6" stroke-width="1.9"/><circle cx="18.4" cy="17" r="3.6" stroke-width="1.9"/><circle cx="14.6" cy="4.3" r="2.1" fill="currentColor" stroke="none"/><path d="M13.3 7.4 9.8 11l3.4 2.4-.9 3.6M13.6 8.3l2.2 2.4 2.6.3M5.6 17 9.6 11" stroke-width="2.6"/>'),
    lift: S('<rect x="6.2" y="10.9" width="11.6" height="2.2" rx=".6"/><rect x="3.6" y="6.6" width="3.4" height="10.8" rx="1.3"/><rect x="17" y="6.6" width="3.4" height="10.8" rx="1.3"/><rect x="1.4" y="9.2" width="2.6" height="5.6" rx="1"/><rect x="20" y="9.2" width="2.6" height="5.6" rx="1"/>', true),
    heart: I.heart, drop: I.drop, flame: I.flame, play: I.play, pause: I.pause, stop: I.stop, check: I.check,
    arrow: heavy(I.arrow, 2.7), chev: heavy(I.chev, 3.2), back: heavy(I.back, 2.8),
    down: S('<path d="m6 9.5 6 6 6-6" stroke-width="3"/>'),
    timer: S('<path d="M12 3.6a8.6 8.6 0 1 1-6.1 2.5" stroke-width="2.3"/><path d="M12 12 8.2 7.6" stroke-width="2.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
    bed: S('<rect x="2" y="4.8" width="2.6" height="14.4" rx="1.3"/><path d="M4.4 12.2h14.4a3 3 0 0 1 3 3V19.2h-2.6V17H4.4z"/><rect x="6" y="8.3" width="5.6" height="3.1" rx="1.4"/><rect x="12.6" y="8.3" width="5.6" height="3.1" rx="1.4"/>', true),
    ecg: S('<path d="M2 12.5h4.2l1.9-4.8 3.4 10 2.7-7.6 1.7 2.4H22" stroke-width="2.3"/>'),
    gear: S('<circle cx="12" cy="12" r="7.6" stroke-width="3.4" stroke-dasharray="2.7 3.27" stroke-linecap="butt"/><circle cx="12" cy="12" r="5.6" stroke-width="2"/><circle cx="12" cy="12" r="2" stroke-width="2"/>'),
    xmark: S('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke-width="2.6"/>'),
    gaugeNeedle: S('<path d="M3.5 16.5a8.5 8.5 0 1 1 17 0" stroke-width="2.4"/><path d="m12 16.5 4.2-4.6" stroke-width="2.6"/><circle cx="12" cy="16.5" r="1.8" fill="currentColor" stroke="none"/>')
  };
  var mix = function (hex, a) { return 'color-mix(in srgb,' + hex + ' ' + a + '%,transparent)'; };

  /* The bar along the top: a back button on pushed pages, the title, the
     time (drawn once, in .w-clock) */
  var bar = function (title, pushed) {
    return '<div class="w-bar">' + (pushed ? '<span class="w-backbtn">' + WI.back + '</span>' : '') + '<span class="w-navt">' + title + '</span></div>';
  };
  var W = {};
  W.home = function () {
    return '<div class="w-page" data-w="home">' + bar('MyVitality') + '<div class="w-scroll w-stack">' +
      '<div class="w-start" data-tap>' + WI.run + '<b>Start workout</b><span class="w-arrow">' + WI.arrow + '</span></div>' +
      '<div class="w-rec"><div><b>Recovery</b><small>High</small></div><span class="v" style="color:var(--w-good)">78%</span><i>' + WI.chev + '</i></div>' +
      '<div class="w-tiles"><div class="w-tile"><span style="color:var(--w-heart)">' + WI.heart + '</span>Heart rate</div>' +
      '<div class="w-tile"><span style="color:var(--w-calm)">' + WI.drop + '</span>Water</div></div>' +
      '</div></div>';
  };
  W.workouts = function () {
    var row = function (ic, name, run) {
      return '<div class="w-sport' + (run ? ' run" data-tap' : '"') + '><span class="ic">' + WI[ic] + '</span>' + name + '<span class="go">' + WI.play + '</span></div>';
    };
    return '<div class="w-page" data-w="workouts">' + bar('Workouts', true) +
      '<div class="w-scroll w-list">' + row('run', 'Run', 1) + row('walk', 'Walk') + row('ride', 'Ride') + row('lift', 'Strength') +
      '<div class="w-sport set"><span class="ic gear">' + WI.gear + '</span>Workout settings<span class="go dn">' + WI.down + '</span></div></div>' +
      /* the countdown replaces the list inside the same page */
      '<div class="w-count wr"><div class="n"><b data-count>3</b></div><span class="w-cl">' + WI.run + 'Run</span><small>Tap to cancel</small></div>' +
      '</div>';
  };
  W.numbers = function () {
    return '<div class="w-page w-full" data-w="numbers">' +
      '<div class="w-top"><span class="nm">' + WI.run + 'Run</span><span class="w-zone" data-zone>Z1</span></div>' +
      '<div class="w-label">Avg pace /km</div>' +
      '<div class="w-head" data-pace>–</div>' +
      '<div class="w-mid"><span>' + WI.timer + '<b data-time>00:00</b></span><span class="hr">' + WI.heart + '<b data-hr>96</b>&nbsp;BPM</span></div>' +
      '<div class="w-foot"><div class="w-div"></div>' +
      '<div class="w-stats"><span><b data-km>0.00</b><small>KM</small></span><span><b data-kcal style="color:var(--w-energy)">0</b><small>KCAL</small></span></div>' +
      '<div class="w-banner" data-banner></div></div>' +
      '</div>';
  };
  W.controls = function () {
    return '<div class="w-page w-full" data-w="controls"><div class="w-ctrl">' +
      '<div class="w-cbtn"><span style="color:var(--w-accent)">' + WI.pause + '</span>Pause</div>' +
      '<div class="w-cbtn" data-tap><span style="color:var(--w-heart)">' + WI.stop + '</span>End</div></div></div>';
  };
  W.hr = function () {
    var steps = [1, 2, 3, 4, 5].map(function (z) { return '<i style="--c:' + Z[z] + '" data-z="' + z + '"></i>'; }).join('');
    return '<div class="w-page w-full w-hrpage wr" data-w="hr">' +
      '<div class="w-hk">Heart rate</div>' +
      '<div class="w-zl"><b data-zname>Zone 3</b><span data-zword>Steady</span></div>' +
      '<div class="w-zbar">' + steps + '</div>' +
      '<div class="w-cols"><div><b data-hr2>148</b><small>NOW</small></div><div><b data-avg>141</b><small>AVG</small></div><div><b data-max>172</b><small>MAX</small></div></div>' +
      '</div>';
  };
  W.confirm = function () {
    return '<div class="w-page w-full w-sheet" data-w="confirm"><span class="w-backbtn x">' + WI.xmark + '</span>' +
      '<div class="t">End workout?</div><div class="w-wide" data-tap>End and save</div></div>';
  };
  W.summary = function () {
    var r = function (k, key) { return '<div class="w-srow"><span>' + k + '</span><b data-s="' + key + '"></b></div>'; };
    return '<div class="w-page w-full" data-w="summary"><div class="w-scroll w-sumlist wr">' +
      '<div class="w-sum-h">' + WI.check + 'Run</div>' +
      r('Time', 'time') + r('Distance', 'km') + r('Avg heart rate', 'avg') + r('Max heart rate', 'max') + r('Active', 'kcal') +
      '<div class="w-srow"><span>Route</span><b>Recorded</b></div>' +
      '<p class="w-note">Saved to MyVitality.</p>' +
      '<div class="w-wide done" data-tap>Done</div></div></div>';
  };
  W.today = function () {
    var ring = function (title, col, v, frac, lo, hi) {
      var C = 2 * Math.PI * 24, arc = '';
      if (lo != null) arc = '<circle class="a" cx="28" cy="28" r="24" style="stroke-dasharray:' + (C * (hi - lo)).toFixed(1) + ' ' + C.toFixed(1) + ';stroke-dashoffset:' + (-C * lo).toFixed(1) + '"/>';
      return '<div class="w-ring" style="--c:' + col + ';--off:' + (C * (1 - frac)).toFixed(1) + '"><div class="o"><svg viewBox="0 0 56 56"><circle class="t" cx="28" cy="28" r="24"/>' + arc +
        '<circle class="p" cx="28" cy="28" r="24"/></svg><b>' + v + '</b></div><small>' + title + '</small></div>';
    };
    var row = function (ic, col, k, v) { return '<div><span style="color:' + col + '">' + WI[ic] + '</span>' + k + '<b>' + v + '</b></div>'; };
    var link = function (ic, col, k, v) {
      return '<div class="w-link"><span class="ic" style="color:' + col + ';background:' + mix(col, 20) + '">' + WI[ic] + '</span><div><b>' + k + '</b><small>' + v + '</small></div><i>' + WI.chev + '</i></div>';
    };
    return '<div class="w-page" data-w="today">' + bar('Today', true) + '<div class="w-scroll wr">' +
      '<div class="w-rings">' + ring('Strain', '#FCB061', '12', 12 / 21, 8 / 21, 14 / 21) + ring('Recovery', '#33D499', '78', .78) + ring('Sleep', '#C4B5FC', '86', .86) + '</div>' +
      '<div class="w-upd">Updated 9:30 AM</div>' +
      '<div class="w-detail">' + row('bed', '#C4B5FC', 'Sleep', '7h 12m') + row('heart', '#FA6B85', 'Resting HR', '52 bpm') +
      row('ecg', '#33D499', 'HRV', '61 ms') + row('walk', '#FFDE5C', 'Steps', '8,412') + row('flame', '#FCB061', 'Active', '486 kcal') + '</div>' +
      '<div class="w-links">' + link('gaugeNeedle', '#FCB061', 'Push today', 'Aim for 8–14') + link('bed', '#C4B5FC', 'Sleep', '7h 12m · 86') +
      link('flame', '#FCB061', 'This week', '3 of 4 workouts · Level 2') + '</div>' +
      '</div></div>';
  };

  function renderWatch(el) {
    var mode = el.getAttribute('data-watch');
    var pages = mode === 'today' ? ['today'] : ['home', 'workouts', 'numbers', 'controls', 'hr', 'confirm', 'summary'];
    el.innerHTML = '<div class="band top"></div><div class="band bottom"></div><div class="crown"></div><div class="side-btn"></div>' +
      '<div class="case"><div class="glass"><div class="w-ui"><div class="w-clock">9:41</div>' +
      pages.map(function (p) { return W[p](); }).join('') + '<div class="w-dots"><i></i><i></i><i></i></div><div class="w-tap"></div></div></div></div>';
    el.setAttribute('role', 'img');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', mode === 'today' ? 'MyVitality on Apple Watch: today’s strain, recovery and sleep' : 'MyVitality on Apple Watch: starting a run, live pace and heart rate, then the summary');
    el.querySelector('.w-page').classList.add('on');
    if (reduce) return;
    if (mode === 'demo') watchDemo(el);
    if (mode === 'today') watchToday(el);
  }

  /* Shared by both players: the crown's ridges move as it turns */
  var crownTurn = function (el, by) {
    var crown = el.querySelector('.crown');
    el._crown = (el._crown || 0) + by;
    crown.style.backgroundPosition = '0 0, 0 ' + el._crown + 'px';
  };
  var EASE = 'cubic-bezier(.32,.72,0,1)';
  var anim = function (node, frames, ms, delay) {
    if (!node.animate) return null;
    return node.animate(frames, { duration: ms, easing: EASE, delay: delay || 0, fill: 'both' });
  };

  /* Today: the crown scrolls down through the numbers to the links, and back */
  function watchToday(el) {
    var page = el.querySelector('[data-w="today"]'), sc = page.querySelector('.w-scroll');
    var timers = [];
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    var scroll = function (y) { crownTurn(el, y > 0 ? 14 : -14); sc.style.transform = 'translateY(' + -y + 'px)'; };
    var loop = function () {
      page.classList.remove('on'); void page.offsetWidth; page.classList.add('on'); /* rings fill again */
      at(3200, function () { scroll(110); });
      at(6200, function () { scroll(236); });
      at(9600, function () { scroll(0); });
      at(12600, loop);
    };
    onScreen(el, function (vis) {
      timers.forEach(clearTimeout); timers = [];
      scroll(0);
      if (vis) loop();
    });
  }

  /* The run, as on the wrist (~27 s, then again): Start workout pushes
     the sport list; Run counts down in place; the workout takes the whole
     screen, time fast-forwards to the end of a long run, a kilometre split
     slides up; the crown pages to the controls and the heart page and
     back; End, confirm, the summary scrolls to Done; home. */
  function watchDemo(el) {
    var ui = el.querySelector('.w-ui'), tap = el.querySelector('.w-tap'), dots = el.querySelector('.w-dots');
    var page = function (n) { return ui.querySelector('[data-w="' + n + '"]'); };
    var q = function (s) { return ui.querySelector(s); };
    var cur = null, timers = [], ticking = null, ramp = null;
    var state;

    /* Moves between pages, each the way the watch does it */
    var MOVES = {
      push: [[{ transform: 'translateX(100%)' }, { transform: 'none' }], [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-28%)', opacity: 0 }]],
      pop: [[{ transform: 'translateX(-28%)', opacity: 0 }, { transform: 'none', opacity: 1 }], [{ transform: 'none' }, { transform: 'translateX(100%)' }]],
      present: [[{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.08)', opacity: 0 }]],
      dismiss: [[{ transform: 'scale(1.08)', opacity: 0 }, { transform: 'none', opacity: 1 }], [{ transform: 'none', opacity: 1 }, { transform: 'scale(.86)', opacity: 0 }]],
      down: [[{ transform: 'translateY(100%)' }, { transform: 'none' }], [{ transform: 'none' }, { transform: 'translateY(-100%)' }]],
      up: [[{ transform: 'translateY(-100%)' }, { transform: 'none' }], [{ transform: 'none' }, { transform: 'translateY(100%)' }]],
      sheet: [[{ transform: 'translateY(100%)' }, { transform: 'none' }], [{ transform: 'none', opacity: 1 }, { transform: 'scale(.92)', opacity: .0 }]]
    };
    var go = function (n, how) {
      var next = page(n), old = cur;
      if (next === old) return;
      next.classList.add('on');
      cur = next;
      if (!old) return;
      var m = MOVES[how] || MOVES.present, ms = how === 'down' || how === 'up' ? 420 : 520;
      old.style.zIndex = how === 'pop' || how === 'dismiss' ? 2 : 1; next.style.zIndex = how === 'pop' || how === 'dismiss' ? 1 : 2;
      anim(next, m[0], ms);
      anim(old, m[1], ms);
      /* a timer, not onfinish: animations stall in hidden tabs, timers don't */
      timers.push(setTimeout(function () {
        if (old !== cur) old.classList.remove('on');
        [old, next].forEach(function (p) { if (p.getAnimations) p.getAnimations().forEach(function (x) { x.cancel(); }); });
      }, ms + 40));
      if (how === 'down' || how === 'up') {
        crownTurn(el, how === 'down' ? 12 : -12);
        var i = ['numbers', 'controls', 'hr'].indexOf(n);
        [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); });
        dots.classList.add('show'); clearTimeout(dots._t); dots._t = setTimeout(function () { dots.classList.remove('show'); }, 1300);
      }
    };
    var tapOn = function (sel) {
      var t = cur.querySelector(sel); if (!t) return;
      var r = t.getBoundingClientRect(), u = ui.getBoundingClientRect(), k = u.width / 208; /* zoom: rects come back scaled */
      tap.style.left = ((r.left - u.left + r.width * .6) / k) + 'px';
      tap.style.top = ((r.top - u.top + r.height / 2) / k) + 'px';
      tap.classList.remove('go'); void tap.offsetWidth; tap.classList.add('go');
      clearTimeout(tap._t); tap._t = setTimeout(function () { tap.classList.remove('go'); }, 560);
      t.classList.add('tap'); setTimeout(function () { t.classList.remove('tap'); }, 240);
    };
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };

    var clock = function (s) {
      s = Math.max(0, Math.round(s));
      var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = ('0' + s % 60).slice(-2);
      return h ? h + ':' + ('0' + m).slice(-2) + ':' + x : ('0' + m).slice(-2) + ':' + x;
    };
    var paint = function () {
      var s = state, z = zoneOf(s.hr);
      q('[data-time]').textContent = clock(s.sec);
      q('[data-km]').textContent = s.km.toFixed(2);
      q('[data-kcal]').textContent = Math.round(s.kcal).toLocaleString('en-US');
      q('[data-pace]').textContent = s.km < .05 ? '–' : (function (p) { return Math.floor(p / 60) + ':' + ('0' + Math.round(p % 60)).slice(-2); })(s.sec / s.km);
      q('[data-hr]').textContent = s.hr; q('[data-hr2]').textContent = s.hr;
      var zb = q('[data-zone]'); zb.textContent = 'Z' + z; zb.style.setProperty('--zc', Z[z]);
      q('[data-zname]').textContent = 'Zone ' + z; q('[data-zname]').style.color = Z[z]; q('[data-zword]').textContent = ZN[z - 1];
      page('hr').style.setProperty('--zc', Z[z]);
      [].forEach.call(ui.querySelectorAll('.w-zbar i'), function (i) { i.classList.toggle('on', +i.getAttribute('data-z') === z); });
    };
    /* After the countdown the clock fast-forwards to the end of a 13 km run */
    var start = function () {
      state = { sec: 0, km: 0, kcal: 0, hr: 96, split: false };
      paint();
      var A = { sec: 4520, km: 12.99, kcal: 1236, hr: 148 }, t0 = performance.now(), D = 1700;
      ramp = setInterval(function () {
        var p = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - p, 3);
        state.sec = A.sec * e; state.km = A.km * e; state.kcal = A.kcal * e; state.hr = Math.round(96 + (A.hr - 96) * e);
        paint();
        if (p >= 1) { clearInterval(ramp); ramp = null; tick(); }
      }, 50);
    };
    var tick = function () {
      ticking = setInterval(function () {
        state.sec += 1; state.km += 1 / 341; state.kcal += .27;
        state.hr = 146 + Math.round(Math.random() * 4);
        paint();
        if (!state.split && state.km >= 13) {
          state.split = true;
          var b = q('[data-banner]'); b.textContent = 'KM 13 · 05:41';
          page('numbers').classList.add('banner');
          setTimeout(function () { page('numbers').classList.remove('banner'); }, 4200);
        }
      }, 1000);
    };
    var summary = function () {
      var s = state;
      var set = function (k, v) { q('[data-s="' + k + '"]').textContent = v; };
      set('time', clock(s.sec)); set('km', s.km.toFixed(2) + ' km'); set('avg', '141 bpm'); set('max', '172 bpm');
      set('kcal', Math.round(s.kcal).toLocaleString('en-US') + ' kcal');
    };
    var count = function (n) {
      var box = q('.w-count .n'), old = box.querySelector('b'), b = d.createElement('b');
      b.textContent = n; box.appendChild(b);
      anim(b, [{ transform: 'translateY(-55%)', opacity: 0, filter: 'blur(4px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], 420);
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(55%)', opacity: 0, filter: 'blur(4px)' }], 420);
      timers.push(setTimeout(function () { old.remove(); }, 460));
    };
    var scrollSummary = function (y) {
      crownTurn(el, 14);
      anim(page('summary').querySelector('.w-scroll'), [{ transform: 'translateY(0)' }, { transform: 'translateY(' + -y + 'px)' }], 700);
    };

    var run = function () {
      at(1500, function () { tapOn('[data-tap]'); });
      at(1800, function () { go('workouts', 'push'); });
      at(3300, function () { tapOn('[data-tap]'); });
      at(3550, function () { page('workouts').classList.add('counting'); });
      at(4550, function () { count(2); });
      at(5550, function () { count(1); });
      at(6550, function () { go('numbers', 'present'); start(); });
      at(7200, function () { var w = page('workouts'); w.classList.remove('counting'); var box = w.querySelector('.w-count .n'); box.innerHTML = '<b data-count>3</b>'; });
      at(15400, function () { go('controls', 'down'); });
      at(16600, function () { go('hr', 'down'); });
      at(19600, function () { go('controls', 'up'); });
      at(20800, function () { tapOn('[data-tap]'); });
      at(21100, function () { clearInterval(ticking); go('confirm', 'sheet'); });
      at(22400, function () { tapOn('[data-tap]'); });
      at(22700, function () { summary(); go('summary', 'present'); });
      at(24900, function () { scrollSummary(74); });
      at(26300, function () { tapOn('[data-tap]'); });
      at(26600, function () { go('home', 'dismiss'); });
      at(27400, function () { var sc = page('summary').querySelector('.w-scroll'); sc.getAnimations && sc.getAnimations().forEach(function (x) { x.cancel(); }); });
      at(28600, run);
    };
    var playing = false;
    var reset = function () {
      timers.forEach(clearTimeout); timers = []; clearInterval(ticking); clearInterval(ramp); ramp = null;
      [].forEach.call(ui.querySelectorAll('.w-page'), function (p) {
        p.classList.remove('on', 'banner', 'counting'); p.style.zIndex = '';
        if (p.getAnimations) p.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
      });
      q('.w-count .n').innerHTML = '<b data-count>3</b>';
      cur = null; go('home');
    };
    onScreen(el, function (vis) {
      if (vis && !playing) { playing = true; reset(); run(); }
      else if (!vis && playing) { playing = false; reset(); }
    });
  }

  /* ── Helpers ── */
  function onScreen(el, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: .25 }).observe(el);
  }
  window.mvOnScreen = onScreen;


  /* ======================================================================
     Page behaviour around the devices
     ====================================================================== */

  /* The tour: the step crossing the reading line picks the phone's screen;
   * how far you are through a step scrolls the screen's content (and, for a
   * step with two screens, switches to the second one past 45 %). */
  function initTour() {
    var tour = d.querySelector('.tour');
    if (!tour) return;
    var phone = tour.querySelector('.iphone'), count = tour.querySelector('.tour-count b'), stage = tour.querySelector('.tour-stage');
    var steps = [].slice.call(tour.querySelectorAll('.tour-step'));
    if (!phone || !phone.mv || !steps.length) return;
    var narrow = window.matchMedia('(max-width: 900px)');
    var active = -1, curKey = null, queued = false;
    tour.classList.add('live');
    /* The active step is the one whose text sits closest to the reading
     * line (screen centre; lower on phones, below the sticky phone) */
    var update = function () {
      queued = false;
      var vh = window.innerHeight, idx = 0, best = Infinity;
      /* phones: the middle of the space left under the sticky phone */
      var line = narrow.matches ? (stage.getBoundingClientRect().bottom + vh) / 2 : vh * .5;
      var mids = steps.map(function (st) {
        var a = st.firstElementChild.getBoundingClientRect(), b = st.lastElementChild.getBoundingClientRect();
        return (a.top + b.bottom) / 2;
      });
      mids.forEach(function (m, i) { var dd = Math.abs(m - line); if (dd < best) { best = dd; idx = i; } });
      var r = steps[idx].getBoundingClientRect();
      /* 0 when the text is a half-step below the line, 1 a half-step above */
      var p = Math.max(0, Math.min(1, .5 + (line - mids[idx]) / Math.max(1, r.height)));
      if (idx !== active) {
        steps.forEach(function (s, n) { s.classList.toggle('on', n === idx); });
        if (count) count.textContent = ('0' + (idx + 1)).slice(-2);
        active = idx;
      }
      var keys = steps[idx].getAttribute('data-screen').split(','), k = keys[0], sub = p;
      if (keys.length > 1) { var cut = .45; k = p < cut ? keys[0] : keys[1]; sub = p < cut ? p / cut : (p - cut) / (1 - cut); }
      if (k !== curKey) { phone.mv.show(k); curKey = k; }
      if (!reduce) phone.mv.scrollTo(sub * 1.15);
    };
    var ask = function () { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    update();
  }

  /* The header goes dark while it sits over a black band */
  function initNavTone() {
    var nav = d.querySelector('.site-nav'), stages = [].slice.call(d.querySelectorAll('.stage'));
    if (!nav || !stages.length) return;
    var queued = false;
    var update = function () {
      queued = false;
      var h = nav.offsetHeight, over = stages.some(function (st) { var r = st.getBoundingClientRect(); return r.top <= h * .5 && r.bottom > h * .5; });
      nav.classList.toggle('over-dark', over);
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Hero devices lean toward the cursor (desktop) */
  function initLean() {
    var box = d.querySelector('.hero2-devices'), hero = d.querySelector('.hero2');
    if (!box || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var raf = 0, mx = 0, my = 0;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - .5) * 2; my = ((e.clientY - r.top) / r.height - .5) * 2;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; box.style.setProperty('--mx', mx.toFixed(3)); box.style.setProperty('--my', my.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', function () { box.style.setProperty('--mx', 0); box.style.setProperty('--my', 0); });
  }

  function initIcons() {
    [].forEach.call(d.querySelectorAll('[data-ic]'), function (el) { if (!el.firstChild) el.innerHTML = I[el.getAttribute('data-ic')] || ''; });
  }

  d.addEventListener('mv:phones', function () { initTour(); }, { once: true });

  /* ── Boot ── */
  function init() {
    [].forEach.call(d.querySelectorAll('[data-watch]'), renderWatch);
    initIcons(); initNavTone(); initLean();
    window.mvUIReady = true;
    if (window.mvPhones) window.mvPhones.init(); /* else screens.js runs it when it arrives */
  }
  window.mvUI = { I: I, onScreen: onScreen, reduce: reduce };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
