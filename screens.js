/* MyVitality — iPhone screens (ios-native/MyVitality/Features), drawn in
 * HTML for the website. Loaded before mvui.js, which calls
 * mvPhones.init() once both are in.
 *
 *   <div class="iphone" data-phone="home,activity,..."></div>
 *
 * Each phone gets one view per key. el.mv.show(key) moves between them the
 * way the app does: tab roots cross-fade while the glass lens slides to the
 * tab; Record, Flyover and Story are full-screen covers that slide up; the
 * food sheet rises over Nutrition; Badges is pushed from Social. Views with
 * something live (the recording clock, the flyover camera, the feed's like)
 * run it only while they are showing. Sample data only. */
(function () {
  'use strict';
  var d = document;
  var I = function (n) { return window.mvIcons[n] || ''; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Which tab each view belongs to (lens position); covers hide the bar */
  var TAB = { home: 0, activity: 1, plan: 1, nutrition: 2, social: 3, badges: 3, chat: 3, health: 4, sleep: 4, recovery: 4, strain: 4, maps: 5, profile: 6 };
  var COVER = { record: 1, fly: 1, story: 1, add: 1 };
  var PUSH = { badges: 1, sleep: 1, recovery: 1, strain: 1, chat: 1 };
  var NOBAR = { add: 1, chat: 1 };
  var DARK = { record: 1, fly: 1 };

  /* ── Shared bits ── */
  var ring = function (size, w, color, to, inner, track) {
    var r = (size - w) / 2, c = size / 2;
    return '<div class="a-ring" style="width:' + size + 'px;height:' + size + 'px;--rc:' + color + ';--to:' + to + (track ? ';--rt:' + track : '') + '">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '"><circle class="tr" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + w + '"/>' +
      '<circle class="pr" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + w + '" pathLength="100"/>' +
      '<g class="dot"><circle cx="' + (c + r) + '" cy="' + c + '" r="' + (w * .62) + '"/></g></svg>' +
      '<div class="in">' + (inner || '') + '</div></div>';
  };
  var head = function (title, over, acts) {
    return '<div class="a-head"><div>' + (over ? '<div class="a-over">' + over + '</div>' : '') + '<div class="a-title">' + title + '</div></div>' +
      (acts ? '<div class="a-acts">' + acts.map(function (a) { return '<span class="a-hbtn">' + I(a) + '</span>'; }).join('') + '</div>' : '') + '</div>';
  };
  var chev = '<span class="a-chev">' + I('chev') + '</span>';
  var num = function (n, dec, sep) { return '<span data-n="' + n + '"' + (dec ? ' data-d="' + dec + '"' : '') + (sep === false ? ' data-nosep' : '') + '>' + fmt(n, dec, sep) + '</span>'; };
  function fmt(n, dec, sep) {
    var s = (+n).toFixed(dec || 0);
    if (sep === false) return s;
    var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }

  /* Map art (original, stylised): land, a park, a river, streets */
  var streets = function (w, h) {
    var s = '';
    var ys = [40, 120, 205, 300, 380], xs = [30, 110, 235, 330];
    ys.forEach(function (y, i) { var y2 = y + (i % 2 ? 18 : -14); s += '<path d="M-10 ' + y + ' L' + (w + 10) + ' ' + y2 + '" stroke="var(--m-road-e)" stroke-width="13"/><path d="M-10 ' + y + ' L' + (w + 10) + ' ' + y2 + '" stroke="var(--m-road)" stroke-width="10"/>'; });
    xs.forEach(function (x, i) { var x2 = x + (i % 2 ? -22 : 16); s += '<path d="M' + x + ' -10 L' + x2 + ' ' + (h + 10) + '" stroke="var(--m-road-e)" stroke-width="11"/><path d="M' + x + ' -10 L' + x2 + ' ' + (h + 10) + '" stroke="var(--m-road)" stroke-width="8"/>'; });
    return s;
  };
  var cityMap = function (w, h, route) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="' + w + '" height="' + h + '" fill="var(--m-land)"/>' +
      '<path d="M120 130 C170 95 270 100 320 140 C360 180 350 290 300 320 C240 360 150 350 120 300 C95 250 90 170 120 130Z" fill="var(--m-park)"/>' +
      '<path d="M-20 ' + (h - 70) + ' C80 ' + (h - 110) + ' 160 ' + (h - 40) + ' 260 ' + (h - 80) + ' S380 ' + (h - 130) + ' ' + (w + 20) + ' ' + (h - 100) + ' L' + (w + 20) + ' ' + (h - 60) + ' C360 ' + (h - 80) + ' 300 ' + (h - 30) + ' 240 ' + (h - 35) + ' C150 ' + (h - 5) + ' 80 ' + (h - 60) + ' -20 ' + (h - 25) + 'Z" fill="var(--m-water)"/>' +
      streets(w, h) + (route || '') + '</svg>';
  };
  var LOOP = 'M150 300 C120 260 118 190 140 160 C165 125 230 112 280 135 C325 158 338 220 320 265 C300 310 240 330 200 322 C175 318 165 312 150 300Z';

  /* ======================================================================
     Views
     ====================================================================== */
  var V = {};

  /* Home — Features/Home/HomeView.swift */
  V.home = function () {
    var gym = '', seed = 7;
    for (var c = 0; c < 15; c++) for (var r = 0; r < 7; r++) {
      seed = (seed * 9301 + 49297) % 233280; var x = seed / 233280;
      var lv = (r === 6 || r === 5) ? (x > .8 ? 1 : 0) : (x > .55 ? (x > .9 ? 3 : x > .75 ? 2 : 1) : 0);
      gym += '<i class="' + (lv ? 'l' + lv : '') + '" style="--c:' + c + '"></i>';
    }
    var vital = function (ic, nm, v, u, y) {
      return '<div class="a-card h-vital"><div><div class="nm">' + I(ic) + nm + '</div><div class="a-metric">' + v + '<span class="a-unit">' + u + '</span></div>' +
        '<div class="ok">' + I('check') + 'Normal</div></div><div class="h-gauge"><i style="--y:' + y + '%"></i></div></div>';
    };
    return '<div class="a-scroll">' +
      head('Alex', 'Good morning,', ['person']) +
      '<div class="a-card a-hero h-steps">' + ring(96, 9, '#FFFFFF', .84, '<b style="font-size:17px;font-weight:600;color:#fff">84%</b>', '#2C2C2E') +
        '<div><div class="a-lbl">Daily Steps</div><div class="big">' + num(8.4, 1) + 'k</div><div class="a-sm">Goal: 10,000 steps</div><div class="burn">' + I('flame') + num(412) + '&nbsp;kcal burned</div></div></div>' +
      '<div class="a-card"><div class="a-h">' + I('wave') + 'Today’s Scores</div><div class="h-scores">' +
        '<div class="h-score">' + ring(60, 5, 'var(--a-training)', 12 / 21, '<span class="ic" style="--rc:var(--a-training)">' + I('flame') + '</span>') + '<div class="n">' + num(12) + '</div><div class="a-sm">Strain</div><div class="st" style="--rc:var(--a-training)">Moderate</div></div><i class="sep"></i>' +
        '<div class="h-score">' + ring(60, 5, 'var(--a-accent)', .78, '<span class="ic" style="--rc:var(--a-accent)">' + I('gauge') + '</span>') + '<div class="n">' + num(78) + '%</div><div class="a-sm">Recovery</div><div class="st" style="--rc:var(--a-accent)">Good</div></div><i class="sep"></i>' +
        '<div class="h-score">' + ring(60, 5, 'var(--a-sleep)', .84, '<span class="ic" style="--rc:var(--a-sleep)">' + I('bed') + '</span>') + '<div class="n">' + num(84) + '%</div><div class="a-sm">Sleep</div><div class="st" style="--rc:var(--a-sleep)">Good</div></div>' +
      '</div></div>' +
      '<div class="a-card h-sugg a-row" style="align-items:flex-start"><span class="bub" style="--tc:var(--a-training)">' + I('flame') + '</span><div><div class="a-lbl">Today</div><div class="a-h" style="margin:2px 0">Ready for a hard day</div><div class="a-sm">Recovery is high (78%). If you train, aim for strain 14–18.</div></div></div>' +
      '<div class="a-card"><div class="a-row"><span class="a-lbl">Gym days · 15 wks</span><span class="a-sp"></span><span class="a-lbl">38 sessions</span></div><div class="h-gym">' + gym + '</div></div>' +
      '<div class="h-tiles">' +
        '<div class="a-card h-tile"><span class="bx" style="--tc:var(--a-liked)">' + I('heart') + '</span><div><div class="v">' + num(72) + '<span class="a-unit">bpm</span></div><div class="a-sm">Heart rate · now</div></div></div>' +
        '<div class="a-card h-tile"><span class="bx" style="--tc:var(--a-training)">' + I('run') + '</span><div><div class="v">' + num(5.2, 1) + '<span class="a-unit">km</span></div><div class="a-sm">Distance</div></div></div>' +
        '<div class="a-card h-tile"><span class="bx" style="--tc:var(--a-hydration)">' + I('drop') + '</span><div><div class="v">' + num(1.8, 1) + '<span class="a-unit">L</span></div><div class="a-sm">Water</div></div></div>' +
        '<div class="a-card h-tile"><span class="bx" style="--tc:var(--a-accent)">' + I('stopwatch') + '</span><div><div class="v">4<span class="a-unit">this week</span></div><div class="a-sm">Activities</div></div></div>' +
      '</div>' +
      '<div class="a-card"><div class="a-row"><span class="a-h">' + I('carrot') + 'Today’s Nutrition</span><span class="a-sp"></span><span class="a-h">' + num(1640, 0, false) + '</span><span class="a-cap">kcal</span></div>' +
        '<div class="h-bar"><i style="--w:82%"></i></div><div class="h-macros">' +
        '<div class="h-macro" style="--mc:var(--a-protein)"><div class="sw"></div><div class="g">' + num(112) + '<span class="a-unit">g</span></div><div class="a-sm">Protein</div></div>' +
        '<div class="h-macro" style="--mc:var(--a-carbs)"><div class="sw"></div><div class="g">' + num(186) + '<span class="a-unit">g</span></div><div class="a-sm">Carbs</div></div>' +
        '<div class="h-macro" style="--mc:var(--a-fat)"><div class="sw"></div><div class="g">' + num(54) + '<span class="a-unit">g</span></div><div class="a-sm">Fat</div></div></div></div>' +
      '<div class="a-row" style="margin-top:4px"><span class="a-t2">Health monitor</span><span class="a-sp"></span>' + chev + '</div>' +
      '<div class="h-mon">' + vital('heart', 'RHR', 58, 'bpm', 46) + vital('wave', 'HRV', 52, 'ms', 55) + vital('drop', 'SpO₂', 97, '%', 40) + vital('bed', 'Sleep', '7h 24m', '', 50) + '</div>' +
      '</div>';
  };

  /* Activities — Features/Activities/ActivitiesView.swift */
  V.activity = function () {
    var row = function (ic, tint, nm, sub, day) {
      return '<div class="ac-row"><span class="a-tile" style="color:' + tint + '">' + I(ic) + '</span><div class="a-sp"><div class="nm">' + nm + '</div><div class="a-sm">' + sub + '</div><div class="a-cap">' + day + '</div></div>' + chev + '</div>';
    };
    return '<div class="a-scroll">' + head('Activities') +
      '<div class="a-seg"><span class="s">Workouts</span><span>Training plan</span></div>' +
      '<div class="a-btn">' + I('play') + 'Start activity</div>' +
      '<div class="a-card"><div class="a-lbl">This week</div><div class="ac-week">' +
        '<div><div class="a-t2">' + num(4) + '</div><div class="a-cap">Workouts</div></div>' +
        '<div><div class="a-t2">3 h 12 min</div><div class="a-cap">Time</div></div>' +
        '<div><div class="a-t2">' + num(24.6, 1) + ' km</div><div class="a-cap">Distance</div></div></div></div>' +
      '<div class="a-h" style="margin-top:6px">Recent</div>' +
      '<div class="a-card flush">' +
        row('run', 'var(--a-training)', 'Morning Tempo', 'Running · 5.24 km · 28:03', 'Nov 28') +
        row('lift', 'var(--a-sleep)', 'Pull day', 'Strength · 14 sets · 52:10', 'Nov 27') +
        row('ride', 'var(--a-hydration)', 'Sunday Loop', 'Cycling · 24.6 km · 58:10', 'Nov 26') +
        row('swim', 'var(--a-hydration)', 'Pool swim', 'Swimming · 1,500 m · 31:15', 'Nov 25') +
        row('walk', 'var(--a-accent)', 'Evening walk', 'Walking · 3.1 km · 36:40', 'Nov 24') +
      '</div></div>';
  };

  /* Training plan — the Activities tab's second segment */
  V.plan = function () {
    var days = [['Mon', 'Push'], ['Tue', 'Pull', 1], ['Wed', 'Legs'], ['Thu', 'Push'], ['Fri', 'Pull'], ['Sat', 'Legs'], ['Sun', 'Off']];
    return '<div class="a-scroll">' + head('Activities') +
      '<div class="a-seg"><span>Workouts</span><span class="s">Training plan</span></div>' +
      '<div class="a-sec">' + I('grid') + 'This week</div>' +
      '<div class="a-card flush ac-plan">' + days.map(function (x) {
        return '<div class="ac-row' + (x[2] ? ' today' : '') + '"><span class="a-tile">' + I(x[1] === 'Off' ? 'bed' : 'lift') + '</span><div class="a-sp"><div class="nm">' + x[0] + '</div><div class="a-sm">' + (x[2] ? 'Today · ' : '') + x[1] + '</div></div>' + chev + '</div>';
      }).join('') + '</div>' +
      '<div class="a-btn sec">' + I('arrow') + 'Change plan</div></div>';
  };

  /* Live recording — WorkoutCaptureView.swift (always dark) */
  V.record = function () {
    return '<div class="in"><div class="top">' + I('plus').replace('<svg', '<svg style="transform:rotate(45deg)"') + '<b>' + I('run') + 'Running</b><span style="width:20px"></span></div>' +
      '<div class="rec-dial"><svg viewBox="0 0 310 310"><circle cx="155" cy="155" r="150" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="2"/>' +
        '<g class="arc"><circle cx="155" cy="155" r="150" pathLength="100" data-arc style="stroke-dashoffset:100"/></g>' +
        '<g class="tip" data-tip><circle cx="155" cy="5" r="4.5"/></g></svg>' +
        '<div class="c"><div class="rec-time"><span data-t>28:03</span><small data-cs>.47</small></div><div class="rec-state">Recording</div></div></div>' +
      '<div class="rec-read"><div><b><span data-km>5.24</span><small>km</small></b><span>Distance</span></div><i></i><div><b>5:21<small>/km</small></b><span>Avg pace</span></div><i></i><div><b><span data-hr>152</span><small>bpm</small></b><span>Heart rate</span></div></div>' +
      '<div class="rec-cap">Last km 5:12 · Climb 40 m · <span data-kc>214</span> kcal</div>' +
      '<div class="rec-watch">' + I('timer') + 'Apple Watch</div>' +
      '<div class="rec-pause">' + I('pause') + '</div><div class="rec-pl">Pause</div></div>';
  };

  /* Flyover — Activities/Flyover (satellite, 3D, follows the route) */
  var FLY = 'M750 1150 C740 1080 780 1030 765 960 C750 890 690 860 705 790 C720 720 800 700 810 630 C820 560 750 520 760 450 C770 380 850 350 840 280 C830 210 760 180 780 110';
  V.fly = function () {
    var patches = '', seed = 3;
    for (var i = 0; i < 120; i++) {
      seed = (seed * 9301 + 49297) % 233280; var a = seed / 233280;
      seed = (seed * 9301 + 49297) % 233280; var b = seed / 233280;
      var cols = ['#2f4a2c', '#3c5a33', '#4f6b3a', '#6b6a45', '#2a3d28', '#5a5f3c'];
      patches += '<rect x="' + Math.round(a * 1440) + '" y="' + Math.round(b * 1640) + '" width="' + Math.round(60 + a * 140) + '" height="' + Math.round(50 + b * 120) + '" rx="10" fill="' + cols[i % cols.length] + '" opacity=".9" transform="rotate(' + Math.round(a * 40 - 20) + ')"/>';
    }
    return '<div class="sky"></div>' +
      '<div class="plane" data-plane><svg viewBox="0 0 1500 1700" width="1500" height="1700">' +
        '<rect width="1500" height="1700" fill="#33472f"/>' + patches +
        '<path d="M-20 300 C300 340 500 250 830 300 S1300 380 1520 340" stroke="#24384a" stroke-width="44" fill="none"/>' +
        '<path d="M430 -10 L490 1710 M1010 -10 L950 1710 M-10 700 L1510 640 M-10 1320 L1510 1380 M200 -10 L150 1710 M1300 -10 L1340 1710" stroke="#8b8572" stroke-width="7" fill="none" opacity=".55"/>' +
        '<path class="ghost" d="' + FLY + '"/>' +
        '<path class="casing" d="' + FLY + '" data-fc/><path class="route" d="' + FLY + '" data-fr/></svg></div>' +
      '<div class="marker"></div>' +
      '<div class="hud"><div class="wm"><img src="/logo.svg" alt="">MyVitality</div><h4>Morning Tempo</h4>' +
        '<div class="st"><div><b><span data-fd>0.00</span><small> km</small></b><span>Distance</span></div><div><b><span data-fe>0</span><small> m</small></b><span>Elevation gain</span></div><div><b><span data-fg>0.0</span><small> %</small></b><span>Gradient</span></div></div></div>' +
      '<div class="ctl">' + I('pause') + '<div class="sl"><i></i></div><b>1x</b></div>';
  };

  /* Story card composer — WorkoutStoryCard.swift */
  V.story = function () {
    return '<div class="in"><div class="bar">' + I('plus').replace('<svg', '<svg style="transform:rotate(45deg)"') + 'Workout Story<span style="width:22px">…</span></div>' +
      '<div class="story"><div class="tp"><span class="wm"><img src="/logo.svg" alt="">MyVitality</span><span>28 Nov 2026</span></div>' +
        '<div class="map"><svg viewBox="0 0 256 248" preserveAspectRatio="xMidYMid slice"><rect width="256" height="248" fill="#1f2e24"/>' +
          '<path d="M0 60 L256 40 M0 170 L256 190 M70 0 L50 248 M190 0 L210 248" stroke="#3a4a3a" stroke-width="5"/><path d="M90 70 C120 40 200 50 215 95 C230 140 200 200 150 205 C100 210 60 170 70 120Z" fill="#2c4430"/>' +
          '<path class="casing" pathLength="1" d="M80 185 C60 150 62 100 92 78 C122 56 190 58 208 98 C226 138 204 186 160 196 C130 203 100 200 80 185Z"/>' +
          '<path class="route" pathLength="1" d="M80 185 C60 150 62 100 92 78 C122 56 190 58 208 98 C226 138 204 186 160 196 C130 203 100 200 80 185Z"/>' +
          '<circle cx="80" cy="185" r="5" fill="#fff"/></svg></div>' +
        '<span class="medal">' + I('medal') + 'Gold \u00b7 5K \u00b7 24:31</span>' +
        '<div class="sp">Running</div><div class="nm">Morning Tempo</div><div class="ln"></div>' +
        '<div class="hl"><div><span>Distance</span><b>5.24 km</b></div><div><span>Time</span><b>28:03</b></div><div><span>Avg pace</span><b>5:21 /km</b></div></div></div>' +
      '<div class="btns"><div class="a-btn sec">' + I('camera') + 'Take Photo</div><div class="a-btn sec">' + I('grid') + 'Photo Library</div></div>' +
      '<div class="a-btn">' + I('camera') + 'Instagram Stories</div></div>';
  };

  /* Nutrition — NutritionView.swift */
  V.nutrition = function () {
    var days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (l, i) { return '<div class="n-day' + (i === 6 ? ' s' : '') + '"><span>' + l + '</span><b>' + (23 + i) + '</b></div>'; }).join('');
    var mac = function (nm, c, g, of, w) { return '<div style="--mc:' + c + '"><div class="nm">' + nm + '</div><b>' + num(g) + ' g</b><small>of ' + of + ' g</small><div class="h-bar"><i style="--w:' + w + '%"></i></div></div>'; };
    return '<div class="a-scroll">' + head('Nutrition', '', ['gauge']) + '<div class="a-upd">Updated 9:41</div>' +
      '<div class="a-row"><span class="a-h">' + I('grid') + 'Today</span></div><div class="n-days">' + days + '</div>' +
      '<div class="a-card a-hero n-cal"><div class="tp"><span class="a-h">' + I('flame') + 'Calories</span><b>Edit goals</b></div>' +
        '<div class="k">' + num(1640) + ' <small>kcal</small></div><div class="of">of 2,300 kcal</div><div class="h-bar"><i style="--w:71%"></i></div><div class="dv"></div>' +
        '<div class="n-macros">' + mac('Protein', '#5EEAD4', 92, 140, 66) + mac('Carbs', '#F2B54B', 180, 260, 69) + mac('Fat', '#E9A8FA', 48, 75, 64) + '</div></div>' +
      '<div class="a-card n-water"><span class="a-h">' + I('drop') + 'Water</span><div class="v"><span data-water>1,250</span><span class="a-unit">ml</span></div><div class="a-sm">of 2,500 ml</div>' +
        '<div class="h-bar"><i data-wbar style="--w:50%"></i></div><div class="n-wbtns"><span>−250</span><span data-wadd>+250</span><span>+500</span><span>Custom</span></div></div>' +
      '<div class="a-sec">' + I('grid') + 'Food diary</div>' +
      '<div class="a-card n-meal"><div class="hd">' + I('sparkle') + '<span class="a-h">Breakfast</span><span class="a-cap">340 kcal</span><span class="add">' + I('plus') + '</span></div>' +
        '<div class="n-food"><b>Greek yogurt with berries</b><span class="a-cap">1 bowl · 210 kcal</span></div><div class="n-food"><b>Oat milk latte</b><span class="a-cap">1 cup · 130 kcal</span></div></div>' +
      '<div class="a-card n-meal"><div class="hd">' + I('sparkle') + '<span class="a-h">Lunch</span><span class="a-cap">620 kcal</span><span class="add">' + I('plus') + '</span></div>' +
        '<div class="n-food"><b>Chicken rice bowl</b><span class="a-cap">1 bowl · 620 kcal</span></div></div>' +
      '</div>';
  };

  /* Add-food sheet — NutritionFoodPicker.swift: search with brands */
  V.add = function () {
    var res = function (k, nm, br, kc) { return '<div class="n-res" style="--k:' + k + '"><div><b>' + nm + I('check') + '</b><span class="a-cap">' + br + '</span></div><span class="kc">' + kc + '</span><span class="pl"' + (k === 0 ? ' data-pick' : '') + '>' + I('plus') + '</span></div>'; };
    return '<div class="sh"><div class="grab"></div><div class="bar"><span>Cancel</span>Add to lunch<span style="visibility:hidden">Cancel</span></div>' +
      '<div class="n-search">' + I('search') + '<span class="typed" data-type="greek yogurt"></span><span class="caret"></span></div>' +
      '<div class="n-tiles"><div class="n-tile">' + I('camera') + 'Photo of the food</div><div class="n-tile">' + I('scale') + 'Photo of the label</div>' +
        '<div class="n-tile">' + I('barcode') + 'Barcode</div><div class="n-tile">' + I('sparkle') + 'Type it in</div></div>' +
      '<div class="a-card" style="padding:4px 16px">' +
        res(0, 'Greek Yogurt 0%', 'Fage Total · 170 g', '92') +
        res(1, 'Greek Style Natural', 'Oikos · 150 g', '135') +
        res(2, 'Greek Yoghurt 5%', 'Fage Total · 170 g', '163') +
      '</div><div class="a-sm" style="text-align:center">Can’t find it? Add the product from its label</div></div>';
  };

  /* Social — SocialView.swift, SocialPostView.swift */
  V.social = function () {
    var st = function (ini, nm, seen) { return '<div class="so-st' + (seen ? ' seen' : '') + '"><div class="rg"><i>' + ini + '</i></div>' + nm + '</div>'; };
    var post = function (ini, nm, where, route, wk, ic, tint, cap, likes, cm, live) {
      return '<div class="so-post"><div class="hd"><span class="a-ava">' + ini + '</span><div class="a-sp"><b>' + nm + '</b><span class="a-cap">' + where + '</span></div><span style="color:var(--a-text-2)">•••</span></div>' +
        '<div class="so-media"' + (live ? ' data-like' : '') + '>' + cityMap(402, 462, route) + '<span class="so-heart">' + I('heart') + '</span></div>' +
        '<div class="so-acts"><span class="lk">' + I('heart').replace('fill="currentColor"', 'fill="none" stroke="currentColor" stroke-width="2"') + '<b data-likes>' + likes + '</b></span><span>' + I('comment') + cm + '</span><span>' + I('share') + '</span><span class="bm">' + I('medal') + '</span></div>' +
        '<div class="so-wk"><span class="a-tile" style="color:' + tint + '">' + I(ic) + '</span><div><b>' + wk[0] + '</b><span class="a-sm">' + wk[1] + '</span></div></div>' +
        '<div class="so-cap"><b>' + nm + '</b> ' + cap + '</div><div class="so-more">View all ' + cm + ' comments</div></div>';
    };
    var r1 = '<path class="rt-casing" d="' + LOOP + '"/><path class="rt" d="' + LOOP + '"/>';
    var r2 = '<path class="rt-casing" d="M40 420 C90 330 60 250 130 200 S250 140 300 60 L360 20"/><path class="rt" d="M40 420 C90 330 60 250 130 200 S250 140 300 60 L360 20"/>';
    return '<div class="a-scroll">' + head('Social', '', ['share', 'medal', 'search', 'plus']) +
      '<div class="so-stories"><div class="so-st"><span class="plus">' + I('plus') + '</span>Add story</div><div class="so-st"><span class="grp">' + I('people') + '</span>Groups</div>' +
        st('MC', 'maya.runs') + st('JO', 'jonas') + st('SA', 'sara.k', 1) + '</div>' +
      post('MC', 'maya.runs', 'Hyde Park · 2 hours ago', r1, ['Morning Run', '8.4 km · 42:15'], 'run', 'var(--a-training)', 'Negative splits for the first time this year', 128, 12, 1) +
      post('JO', 'jonas', 'Richmond · 5 hours ago', r2, ['Sunday Loop', '24.6 km · 58:10'], 'ride', 'var(--a-hydration)', 'Hills felt easier today', 64, 5) +
      '</div>';
  };

  /* Challenges & badges — ChallengesView.swift, BadgeMedal.swift */
  var medal = function (lvl, shape, sym, size, pips, k) {
    var p = ''; for (var i = 0; i < 3; i++) p += '<i class="' + (i < pips ? 'on' : '') + '"></i>';
    return '<div class="medal m-' + lvl + ' m-' + shape + '" style="--ms:' + size + 'px;--k:' + (k || 0) + '"><div class="rim"><div class="plate"><span class="sym">' + (I(sym) || sym) + '</span></div><div class="shine"></div></div>' + (pips >= 0 ? '<div class="pips">' + p + '</div>' : '') + '</div>';
  };
  window.mvMedal = medal;
  V.badges = function () {
    var b = function (lvl, shape, sym, t, s, pips, k) { return '<div>' + medal(lvl, shape, sym, 84, pips, k) + '<div class="t">' + t + '</div><div class="s">' + s + '</div></div>'; };
    return '<div class="a-scroll"><div class="nav-bar"><span>' + I('back') + '</span>Challenges<span></span></div>' +
      '<div class="a-card b-entry"><div class="tp">' + medal('silver', 'circle', 'flame', 54, -1) + '<div class="a-sp"><span class="a-cap">Badges</span><b>Level 4</b><span style="font-weight:600">2 of 3 workouts this week</span></div>' + chev + '</div>' +
        '<div class="b-warn">' + I('bell') + 'One more workout keeps Level 4.</div>' +
        '<div class="b-shelf">' + medal('gold', 'circle', '5K', 37, -1) + medal('silver', 'diamond', 'run', 37, -1, 1) + medal('bronze', 'hex', 'flame', 37, -1, 2) + '<span class="vb">View badges</span></div></div>' +
      '<div class="a-card b-ch"><div class="kind">' + I('people') + 'Team challenge</div><div class="ttl">November 30K</div><div class="a-cap">Running · Distance · 2 days left</div>' +
        '<div class="pr">' + num(18.4, 1) + ' / 30 km</div><div class="h-bar"><i style="--w:61%"></i></div></div>' +
      '<div class="b-grid">' +
        b('gold', 'circle', '5K', '5K', '24:31', 3, 0) + b('silver', 'circle', '10K', '10K', '52:08', 2, 1) + b('bronze', 'circle', 'HM', 'Half marathon', '1:58:40', 1, 2) +
        b('silver', 'diamond', 'run', 'Distance', '312 / 500 km', 2, 3) + b('gold', 'hex', 'flame', 'Regular', '12 weeks', 3, 4) + b('bronze', 'shield', 'medal', 'Duelist', '3 / 10 wins', 1, 5) +
      '</div></div>';
  };

  /* Health — HealthView.swift, HealthBodySection.swift */
  V.health = function () {
    var mus = [
      ['e', 42, 64, 10, 12, 'Shoulders', 70], ['e', 108, 64, 10, 12, 'Shoulders', 70],
      ['r', 51, 70, 23, 24, 'Chest', 95], ['r', 76, 70, 23, 24, 'Chest', 95],
      ['e', 36, 96, 6.5, 14, 'Biceps', 55], ['e', 114, 96, 6.5, 14, 'Biceps', 55],
      ['e', 29, 133, 5, 15], ['e', 121, 133, 5, 15],
      ['r', 63, 100, 11, 13, 'Abs', 45], ['r', 76, 100, 11, 13, 'Abs', 45], ['r', 63, 115, 11, 13, 'Abs', 45], ['r', 76, 115, 11, 13, 'Abs', 45], ['r', 63, 130, 11, 13], ['r', 76, 130, 11, 13],
      ['e', 63, 205, 11, 30, 'Quads', 80], ['e', 87, 205, 11, 30, 'Quads', 80],
      ['e', 62, 262, 7, 18], ['e', 88, 262, 7, 18]
    ];
    var k = 0;
    var fig = '<svg class="he-fig" viewBox="0 0 150 300">' +
      '<path class="sk" d="M75 6a15 15 0 1 1 0 30a15 15 0 1 1 0-30zM67 36h16v10l26 8c6 2 9 7 10 13l6 62 4 40h-9l-8-38-5-30-4 28 3 30 4 60-3 66h-12l-6-60-6-50-6 50-6 60H52l-3-66 4-60 3-30-4-28-5 30-8 38h-9l4-40 6-62c1-6 4-11 10-13l26-8z"/>' +
      mus.map(function (m) {
        var t = m[5] ? ' t' : '', st = m[5] ? ' style="--s:' + m[6] + '%;--k:' + (k++) + '"' : '';
        return m[0] === 'e' ? '<ellipse class="mu' + t + '"' + st + ' cx="' + m[1] + '" cy="' + m[2] + '" rx="' + m[3] + '" ry="' + m[4] + '"/>' : '<rect class="mu' + t + '"' + st + ' x="' + m[1] + '" y="' + m[2] + '" width="' + m[3] + '" height="' + m[4] + '" rx="5"/>';
      }).join('') + '</svg>';
    var vt = function (ic, c, nm, v, u, usual) {
      return '<div class="a-card he-vt"><div class="tp"><span style="color:' + c + '">' + I(ic) + '</span>' + chev + '</div><b>' + nm + '</b><div class="a-metric">' + v + '<span class="a-unit">' + u + '</span></div>' +
        '<div class="he-st">' + I('check') + 'In range</div><div class="a-cap">Usual ' + usual + '</div></div>';
    };
    return '<div class="a-scroll">' + head('Health', '', ['arrow']) + '<div class="a-upd">Updated 9:41</div>' +
      '<div class="a-sec">' + I('wave') + 'MyVitality scores</div>' +
      '<div class="a-card he-rec"><div class="a-sp"><span class="a-h">' + I('gauge') + 'Recovery</span><div class="v">' + num(78) + ' <small>/100</small></div><div class="he-st">' + I('check') + 'Good</div><div class="a-cap">MyVitality estimate</div></div>' + chev + '</div>' +
      '<div class="a-card a-hero he-sleep"><div class="a-sp"><span class="a-h">' + I('bed') + 'Sleep</span><div class="v">7h 24m</div><div class="a-sm">Last night · Good</div></div>' + ring(70, 5, '#C4B5FD', .82, '<b style="font-size:22px;font-weight:600;color:#fff">82</b>', 'rgba(255,255,255,.18)') + '</div>' +
      '<div class="a-card he-rowc"><span class="bx" style="color:var(--a-liked)">' + I('heart') + '</span><div class="a-sp"><b>ECG</b><span class="a-cap">Sinus rhythm · 64 bpm · Nov 28</span>' +
        '<svg class="he-ecg" viewBox="0 0 240 26" preserveAspectRatio="none"><path pathLength="1" d="M0 16h30l4-3 4 3h12l3 6 5-20 5 24 4-10h18l5-4 6 4h30l4-3 4 3h12l3 6 5-20 5 24 4-10h18l5-4 6 4h40"/></svg></div>' + chev + '</div>' +
      '<div class="a-card he-rowc"><span class="bx" style="color:var(--a-training)">' + I('run') + '</span><div class="a-sp"><b>VO₂ max</b><span class="a-cap">45.3 mL/kg/min · Very good</span></div>' + chev + '</div>' +
      '<div class="a-sec">' + I('person') + 'Body</div>' +
      '<div class="a-card"><div class="a-h">Muscles trained</div><div class="a-sm">Strength sets, last 7 days</div><div class="he-body">' + fig +
        '<div class="he-tags"><span>Chest · 12 sets</span><span>Quads · 10 sets</span><span>Shoulders · 8 sets</span><span>Biceps · 6 sets</span></div></div></div>' +
      '<div class="a-sec">' + I('heart') + 'Latest vitals</div>' +
      '<div class="he-vitals">' + vt('heart', 'var(--a-liked)', 'Resting heart rate', 52, 'bpm', '50–56 bpm') + vt('wave', 'var(--a-accent)', 'Heart rate variability', 61, 'ms', '52–68 ms') + '</div>' +
      '</div>';
  };

  /* Sleep — HealthSleepView.swift: score, stages, breakdown, tonight's need */
  V.sleep = function () {
    var ST = [['Awake', '#F2B54B', '18m'], ['REM', '#7DD3FC', '1h 42m'], ['Core', '#60A5FA', '3h 58m'], ['Deep', '#A78BFA', '1h 44m']];
    var segs = [[2,0,18],[3,18,62],[2,62,110],[1,110,128],[2,128,170],[3,170,212],[2,212,250],[0,250,256],[1,256,288],[2,288,330],[3,330,348],[2,348,380],[1,380,412],[0,412,418],[2,418,436],[1,436,456],[0,456,462]];
    var W = 330, hyp = '<svg class="sl-hyp" viewBox="0 0 ' + W + ' 112">' + [0, 1, 2, 3].map(function (r) { return '<line x1="0" x2="' + W + '" y1="' + (r * 28 + 14) + '" y2="' + (r * 28 + 14) + '"/>'; }).join('') +
      segs.map(function (s, k) { return '<rect style="--k:' + k + '" x="' + (s[1] / 462 * W).toFixed(1) + '" y="' + (s[0] * 28 + 5) + '" width="' + ((s[2] - s[1]) / 462 * W).toFixed(1) + '" height="18" rx="4" fill="' + ST[s[0]][1] + '"/>'; }).join('') + '</svg>';
    var part = function (nm, v) { return '<div class="sl-part"><span>' + nm + '</span><b>' + v + '/100</b><div class="h-bar"><i style="--w:' + v + '%;--bc:#A78BFA"></i></div></div>'; };
    var kv = function (k, v) { return '<div class="sl-kv"><span>' + k + '</span><b>' + v + '</b></div>'; };
    return '<div class="a-scroll"><div class="nav-bar"><span>' + I('back') + '</span>Sleep<span></span></div>' +
      '<div class="a-card a-hero he-sleep"><div class="a-sp"><span class="a-h">' + I('bed') + 'Sleep</span><div class="v">7h 24m</div><div class="a-sm">Sat, Nov 29 · Good</div></div>' + ring(84, 6, '#C4B5FD', .82, '<b style="font-size:26px;font-weight:600;color:#fff">' + num(82) + '</b>', 'rgba(255,255,255,.18)') + '</div>' +
      '<div class="sl-times"><div class="a-card"><span class="a-cap">Bedtime</span><b>23:06</b></div><div class="a-card"><span class="a-cap">Woke up</span><b>6:48</b></div></div>' +
      '<div class="a-card"><div class="a-h">Sleep stages</div>' + hyp + '<div class="sl-legend">' + ST.map(function (s) { return '<div><i style="background:' + s[1] + '"></i>' + s[0] + '<b>' + s[2] + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="a-card"><div class="a-h">Score breakdown</div><div class="a-sm">Sleep need: 8h 05m</div>' +
        part('Sleep duration', 88) + part('Efficiency', 94) + part('Deep sleep', 81) + part('REM sleep', 85) + part('Consistency', 72) + part('Restfulness', 76) + '</div>' +
      '<div class="a-card"><div class="a-h">Tonight’s sleep need</div><div class="a-t2" style="margin:6px 0 8px">8h 05m</div>' + kv('Baseline', '7h 30m') + kv('Training', '20m') + kv('Recent shortfall', '15m') + '</div>' +
      '</div>';
  };

  var days14 = function (vals, color) {
    return '<div class="rc-bars">' + vals.map(function (v, k) { return '<i style="--h:' + v + '%;--k:' + k + ';--bc:' + color + '"></i>'; }).join('') + '</div>';
  };

  /* Recovery — RecoveryHealthView.swift: today's score and the last 14 days */
  V.recovery = function () {
    return '<div class="a-scroll"><div class="nav-bar"><span>' + I('back') + '</span>Recovery<span></span></div>' +
      '<div class="a-card rc-top">' + ring(172, 14, 'var(--a-accent)', .78, '<b class="rc-v">' + num(78) + '</b><span class="a-cap">of 100</span>') +
        '<div class="he-st" style="justify-content:center;margin-top:12px">' + I('check') + 'Good</div><div class="a-sm" style="text-align:center;margin-top:4px">From last night’s sleep, HRV and resting heart rate</div></div>' +
      '<div class="a-card"><div class="a-row"><span class="a-h a-sp">Last 14 days</span><span class="a-sm">Average 71</span></div>' +
        days14([62, 70, 58, 81, 76, 66, 49, 72, 85, 74, 63, 69, 80, 78], 'var(--a-accent)') + '</div>' +
      '<div class="he-vitals">' +
        '<div class="a-card he-vt"><div class="tp"><span style="color:var(--a-accent)">' + I('wave') + '</span></div><b>Heart rate variability</b><div class="a-metric">61<span class="a-unit">ms</span></div><div class="he-st">' + I('check') + 'In range</div><div class="a-cap">Usual 52–68 ms</div></div>' +
        '<div class="a-card he-vt"><div class="tp"><span style="color:var(--a-liked)">' + I('heart') + '</span></div><b>Resting heart rate</b><div class="a-metric">52<span class="a-unit">bpm</span></div><div class="he-st">' + I('check') + 'In range</div><div class="a-cap">Usual 50–56 bpm</div></div>' +
      '</div></div>';
  };

  /* Strain — Strain.swift: 0–21, how far to push today, the last 14 days */
  V.strain = function () {
    var wk = function (ic, c, nm, sub, pc) { return '<div class="ac-row"><span class="a-tile" style="color:' + c + '">' + I(ic) + '</span><div class="a-sp"><b>' + nm + '</b><span class="a-cap">' + sub + '</span></div><span class="a-sm">' + pc + '% of the load</span></div>'; };
    return '<div class="a-scroll"><div class="nav-bar"><span>' + I('back') + '</span>Strain<span></span></div>' +
      '<div class="a-card"><span class="a-h" style="color:var(--a-training)">' + I('flame') + '<span style="color:var(--a-text)">Strain</span></span><div class="st-v">' + num(12.4, 1) + '</div>' +
        '<div class="st-scale"><i class="rg" style="left:' + (14 / 21 * 100).toFixed(1) + '%;width:' + (4 / 21 * 100).toFixed(1) + '%"></i><i class="mk" style="--x:' + (12.4 / 21 * 100).toFixed(1) + '%"></i></div>' +
        '<div class="st-ends"><span>0</span><span>21</span></div></div>' +
      '<div class="a-card"><div class="a-h">How far to push today</div><div class="a-t2" style="margin:6px 0 2px">14–18</div><div class="a-sm">Recovery is 78 (good).</div></div>' +
      '<div class="a-card"><div class="a-row"><span class="a-h a-sp">Last 14 days</span><span class="a-sm">7-day average 10.8</span></div>' +
        days14([40, 62, 0, 55, 71, 30, 0, 48, 66, 58, 0, 74, 52, 59], 'var(--a-training)') + '<div class="a-cap" style="margin-top:8px">Tap a day to see its workouts.</div></div>' +
      '<div class="a-card" style="padding:4px 16px">' + wk('run', 'var(--a-training)', 'Morning Tempo', 'Running · 28:03', 62) + wk('lift', 'var(--a-sleep)', 'Pull day', 'Strength · 52:10', 38) + '</div>' +
      '</div>';
  };

  /* Messages — MessagesViews.swift: a conversation with someone who follows you */
  V.chat = function () {
    var b = function (mine, t, k) { return '<div class="ch-b' + (mine ? ' me' : '') + '" style="--k:' + k + '">' + t + '</div>'; };
    return '<div class="ch"><div class="nav-bar ch-top"><span>' + I('back') + '</span><span class="ch-who"><span class="a-ava">JO</span>jonas</span><span>•••</span></div>' +
      '<div class="ch-list"><div class="ch-day">Today</div>' +
        b(0, 'Saw your tempo run. 5:21 a km?', 0) + b(1, 'Negative splits too. Legs felt great', 1) +
        b(0, 'Sunday loop again? 8am at the gate', 2) + b(1, 'I’m in. Bringing Sara', 3) +
        '<div class="ch-typing" data-typing><i></i><i></i><i></i></div>' +
        '<div class="ch-b ch-new" data-new>See you there</div></div>' +
      '<div class="ch-bar"><span class="ch-in">Message</span><span class="ch-send">' + I('arrow') + '</span></div></div>';
  };

  /* Maps — MapsView.swift */
  V.maps = function () {
    var pins = [[70, 90], [330, 70], [250, 380], [60, 330], [360, 250]];
    var pin = '<svg viewBox="0 0 30 38"><path d="M15 37s13-13.4 13-22A13 13 0 0 0 2 15c0 8.6 13 22 13 22z" fill="currentColor" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="#fff"/></svg>';
    return '<div class="a-scroll" style="padding-top:62px">' +
      '<div class="mp-search">' + I('run') + 'Search routes or places<span class="bk">' + I('medal') + '</span></div>' +
      '<div class="mp-chips"><span class="mp-chip on">' + I('map') + 'Routes</span><span class="mp-chip">Length</span><span class="mp-chip">Difficulty</span><span class="mp-chip">Sort</span><span class="mp-chip">Search this area</span></div>' +
      '<div class="mp-map">' + cityMap(402, 430, '<path class="rt-casing" d="' + LOOP + '"/><path class="rt" pathLength="1" d="' + LOOP + '"/>') +
        pins.map(function (p, i) { return '<span class="mp-pin" style="left:' + p[0] + 'px;top:' + p[1] + 'px;--k:' + i + '">' + pin + '</span>'; }).join('') +
        '<span class="mp-badge" style="left:150px;top:300px;background:var(--a-accent);color:#fff">' + I('play') + '</span>' +
        '<span class="mp-fab" style="top:12px">' + I('cube') + '</span><span class="mp-fab" style="top:64px">' + I('location') + '</span>' +
        '<span class="mp-create">' + I('sparkle') + 'Create route</span></div>' +
      '<div class="a-row"><span class="a-h">' + I('grid') + '12 Routes</span></div>' +
      '<div class="mp-cards"><div class="a-card mp-card"><span class="a-tile">' + I('run') + '</span><div class="a-sp"><div class="a-h">Park Loop</div><div class="a-cap">5.2 km · 64 m elevation · 32 min</div></div>' + chev + '</div>' +
        '<div class="a-card mp-card"><span class="a-tile">' + I('ride') + '</span><div class="a-sp"><div class="a-h">River Path</div><div class="a-cap">12.8 km · 40 m elevation · 41 min</div></div>' + chev + '</div></div>' +
      '</div>';
  };

  /* Profile — ProfileView.swift, ProfileBadgeShelf.swift */
  V.profile = function () {
    var tiles = '';
    for (var i = 0; i < 6; i++) tiles += '<i>' + cityMap(134, 178, '<path class="rt-casing" d="M30 150 C20 100 60 60 90 50 S120 20 110 10" style="stroke-width:4"/><path class="rt" d="M30 150 C20 100 60 60 90 50 S120 20 110 10" style="stroke-width:2.2;fill:none;stroke:var(--a-hydration)"/>') + '</i>';
    return '<div class="a-scroll">' +
      '<div class="pr-top">@maya.runs<span class="gear">' + I('gauge') + '</span></div>' +
      '<div class="pr-id"><span class="a-ava">MC</span><div class="pr-stats"><div><b>48</b><span class="a-cap">Posts</span></div><div><b>1,204</b><span class="a-cap">Followers</span></div><div><b>310</b><span class="a-cap">Following</span></div></div></div>' +
      '<div><div class="pr-name">Maya Chen <span class="pr-pill">Marathoner</span></div><div style="font-size:16px;margin-top:4px">Running before work. London.</div></div>' +
      '<div class="pr-edit">Edit profile</div>' +
      '<div><div class="pr-cons">' + I('flame') + 'Consistency · Level 4</div><div class="pr-shelf">' +
        '<div>' + medal('gold', 'circle', '5K', 48, -1) + '5K</div><div>' + medal('silver', 'diamond', 'run', 48, -1, 1) + 'Distance</div><div>' + medal('gold', 'hex', 'flame', 48, -1, 2) + 'Regular</div></div></div>' +
      '<div class="pr-tabs"><span class="s">' + I('grid') + '</span><span>' + I('run') + '</span><span>' + I('medal') + '</span><span>' + I('person') + '</span></div>' +
      '<div class="pr-grid">' + tiles + '</div></div>';
  };

  /* ======================================================================
     Live bits, run only while their view shows
     ====================================================================== */
  var LIVE = {};
  LIVE.record = function (v) {
    var t0 = performance.now(), base = 28 * 60 + 3.47, raf;
    var tEl = v.querySelector('[data-t]'), cs = v.querySelector('[data-cs]'), arc = v.querySelector('[data-arc]'), tip = v.querySelector('[data-tip]');
    var km = v.querySelector('[data-km]'), hr = v.querySelector('[data-hr]'), kc = v.querySelector('[data-kc]'), lastHr = 0;
    var frame = function (now) {
      var s = base + (now - t0) / 1000, sec = Math.floor(s);
      tEl.textContent = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2);
      cs.textContent = '.' + ('0' + Math.floor((s % 1) * 100)).slice(-2);
      var frac = (s % 60) / 60;
      arc.style.strokeDashoffset = (100 - frac * 100).toFixed(2);
      tip.style.transform = 'rotate(' + (frac * 360).toFixed(2) + 'deg)';
      km.textContent = (5.24 + (s - base) / 321).toFixed(2);
      kc.textContent = Math.round(214 + (s - base) / 5);
      if (now - lastHr > 1300) { lastHr = now; hr.textContent = 150 + Math.round(Math.random() * 5); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  };
  LIVE.fly = function (v) {
    var path = v.querySelector('[data-fr]'), cas = v.querySelector('[data-fc]'), plane = v.querySelector('[data-plane]');
    var fd = v.querySelector('[data-fd]'), fe = v.querySelector('[data-fe]'), fg = v.querySelector('[data-fg]'), sl = v.querySelector('.ctl');
    var L = path.getTotalLength(), t0 = performance.now(), raf, rot = null, DUR = 10000;
    path.style.strokeDasharray = cas.style.strokeDasharray = L;
    var frame = function (now) {
      var p = ((now - t0) % (DUR + 1200)) / DUR; if (p > 1) p = 1;
      var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; e = p * .6 + e * .4;
      var at = e * L, pt = path.getPointAtLength(at), ah = path.getPointAtLength(Math.min(L, at + 40));
      var ang = Math.atan2(ah.y - pt.y, ah.x - pt.x) * 180 / Math.PI, want = -90 - ang;
      rot = rot === null ? want : rot + (want - rot) * .06;
      plane.style.transform = 'rotateX(62deg) rotateZ(' + rot.toFixed(2) + 'deg) translate(' + (-pt.x).toFixed(1) + 'px,' + (-pt.y).toFixed(1) + 'px)';
      path.style.strokeDashoffset = cas.style.strokeDashoffset = (L - at).toFixed(1);
      fd.textContent = (e * 5.24).toFixed(2);
      fe.textContent = Math.round(e * 86);
      fg.textContent = (2.4 + Math.sin(e * 14) * 1.6).toFixed(1);
      sl.style.setProperty('--fp', e.toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  };
  LIVE.social = function (v) {
    var media = v.querySelector('[data-like]'), heart = media.querySelector('.so-heart'), lk = v.querySelector('.lk'), cnt = lk.querySelector('[data-likes]');
    var t = setTimeout(function () {
      heart.classList.remove('pop'); void heart.offsetWidth; heart.classList.add('pop');
      lk.classList.add('on'); cnt.textContent = '129';
    }, 1500);
    return function () { clearTimeout(t); lk.classList.remove('on'); cnt.textContent = '128'; heart.classList.remove('pop'); };
  };
  LIVE.nutrition = function (v) {
    var b = v.querySelector('[data-wadd]'), w = v.querySelector('[data-water]'), bar = v.querySelector('[data-wbar]');
    var t = setTimeout(function () {
      b.classList.add('tap'); setTimeout(function () { b.classList.remove('tap'); }, 180);
      w.textContent = '1,500'; bar.style.setProperty('--w', '60%');
    }, 1700);
    return function () { clearTimeout(t); w.textContent = '1,250'; bar.style.setProperty('--w', '50%'); };
  };
  LIVE.add = function (v) {
    var el = v.querySelector('[data-type]'), txt = el.getAttribute('data-type'), i = 0, ts = [];
    el.textContent = '';
    var step = function () { if (i <= txt.length) { el.textContent = txt.slice(0, i++); ts.push(setTimeout(step, 70 + Math.random() * 60)); } };
    ts.push(setTimeout(step, 500));
    ts.push(setTimeout(function () { var p = v.querySelector('[data-pick]'); p.classList.add('ok'); p.innerHTML = I('check'); }, 2700));
    return function () { ts.forEach(clearTimeout); var p = v.querySelector('[data-pick]'); p.classList.remove('ok'); p.innerHTML = I('plus'); el.textContent = txt; };
  };

  LIVE.chat = function (v) {
    var ty = v.querySelector('[data-typing]'), nw = v.querySelector('[data-new]'), ts = [];
    ts.push(setTimeout(function () { ty.classList.add('on'); }, 1400));
    ts.push(setTimeout(function () { ty.classList.remove('on'); nw.classList.add('on'); }, 3200));
    return function () { ts.forEach(clearTimeout); ty.classList.remove('on'); nw.classList.remove('on'); };
  };

  /* Numbers count up when a view arrives (1 s, as the app's) */
  function countUp(v) {
    [].forEach.call(v.querySelectorAll('[data-n]'), function (el) {
      var to = +el.getAttribute('data-n'), dec = +(el.getAttribute('data-d') || 0), sep = !el.hasAttribute('data-nosep');
      var t0 = performance.now();
      var tick = function (now) {
        var p = Math.min(1, (now - t0) / 1000), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * e, dec, sep);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ======================================================================
     Phone: render + navigation
     ====================================================================== */
  var status = '<div class="a-status"><span>9:41</span><span class="ic">' +
    '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>' +
    '<svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.2 6.6a6.8 6.8 0 0 1 9.6 0l-1.4 1.4a4.8 4.8 0 0 0-6.8 0zM.8 4.2a10.2 10.2 0 0 1 14.4 0l-1.4 1.4a8.2 8.2 0 0 0-11.6 0z" fill="currentColor"/></svg>' +
    '<svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45"/></svg></span></div>';
  var tabIcons = ['grid', 'stopwatch', 'carrot', 'people', 'heart', 'map'];
  var tabbar = '<div class="a-tabbar"><span class="a-lens"></span>' + tabIcons.map(function (n) {
    var o = I(n), f = /fill="currentColor"/.test(o) ? o : o.replace('fill="none" stroke="currentColor"', 'fill="currentColor" fill-opacity=".9" stroke="currentColor"');
    return '<span class="a-tab"><span class="o">' + o + '</span><span class="f">' + f + '</span></span>';
  }).join('') + '<span class="a-tab"><span class="ava">MC</span></span></div>';

  var CLS = { record: 'rec', fly: 'fly', story: 'story-v', add: 'sheet-v', social: 'so-v', chat: 'ch-v' };

  function renderPhone(el) {
    var keys = el.getAttribute('data-phone').split(',');
    var views = keys.map(function (k) { return '<div class="a-view ' + (CLS[k] || '') + '" data-v="' + k + '">' + V[k]() + '</div>'; }).join('');
    el.innerHTML = '<div class="island"></div><div class="screen">' + status + views + tabbar + '<div class="a-homebar"></div></div>';
    el.setAttribute('role', 'img');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'The MyVitality iPhone app');
    var screen = el.querySelector('.screen'), bar = el.querySelector('.a-tabbar'), lens = el.querySelector('.a-lens');
    var tabs = [].slice.call(el.querySelectorAll('.a-tab'));
    var cur = null, stopLive = null, under = null;
    var view = function (k) { return el.querySelector('[data-v="' + k + '"]'); };
    var clean = function (v) { v.classList.remove('in-tab', 'out-tab', 'in-cover', 'out-cover', 'in-push', 'out-push', 'leaving'); };
    var setTab = function (k) {
      var i = TAB[k];
      if (i === undefined) { bar.classList.add('hide'); return; }
      bar.classList.remove('hide');
      lens.style.setProperty('--i', i);
      tabs.forEach(function (t, n) { t.classList.toggle('sel', n === i); });
    };
    var scrollEl = function (v) { return v.querySelector('.a-scroll'); };

    function show(k, opts) {
      opts = opts || {};
      var next = view(k);
      if (!next || k === cur) return;
      var prev = cur && view(cur), anim = !reduce && !opts.instant && prev;
      if (stopLive) { stopLive(); stopLive = null; }
      [].forEach.call(el.querySelectorAll('.a-view'), function (v) { if (v !== prev && v !== next && v !== under) { v.classList.remove('on'); clean(v); } });
      clean(next);
      var leaving = function (v, cls, ms) {
        v.classList.remove('on'); v.classList.add('leaving', cls);
        setTimeout(function () { if (!v.classList.contains('on')) { clean(v); if (v !== under) resetScroll(v); } }, ms);
      };
      if (COVER[k] && !COVER[cur]) {
        /* a cover rises over the current view, which stays behind it */
        if (prev) { under = prev; prev.classList.remove('on'); prev.classList.add('leaving'); }
        next.classList.add('on'); if (anim) next.classList.add('in-cover');
      } else if (COVER[cur] && !COVER[k]) {
        /* the cover slides down; what is under it (or the new view) shows */
        if (under && under !== next) { under.classList.remove('leaving'); clean(under); resetScroll(under); }
        next.classList.add('on');
        if (anim) leaving(prev, 'out-cover', 520); else { prev.classList.remove('on'); clean(prev); }
        under = null;
      } else if (COVER[k] && COVER[cur]) {
        next.classList.add('on'); if (anim) next.classList.add('in-cover');
        if (prev) leaving(prev, '', 620);
      } else if (PUSH[k] && anim) {
        next.classList.add('on', 'in-push'); leaving(prev, 'out-push', 520);
      } else if (PUSH[cur] && anim) {
        next.classList.add('on', 'in-tab'); leaving(prev, 'out-tab', 320);
      } else {
        next.classList.add('on'); if (anim) next.classList.add('in-tab');
        if (prev) { if (anim) leaving(prev, 'out-tab', 320); else { prev.classList.remove('on'); clean(prev); resetScroll(prev); } }
      }
      cur = k;
      setTab(COVER[k] ? null : k);
      if (COVER[k] && k !== 'add') bar.classList.add('hide');
      if (NOBAR[k]) bar.classList.add('hide');
      screen.classList.toggle('dark-top', !!DARK[k]);
      if (!reduce && !opts.quiet) { countUp(next); if (LIVE[k]) stopLive = LIVE[k](next); }
    }
    function replay() { var v = view(cur); stop(); if (!reduce && v) { countUp(v); if (LIVE[cur]) stopLive = LIVE[cur](v); } }
    function stop() { if (stopLive) { stopLive(); stopLive = null; } }
    function resetScroll(v) { var s = scrollEl(v); if (s) { s.style.transition = 'none'; s.style.transform = ''; } }
    /* Scroll the current view's content: 0 = top, 1 = as far as it goes */
    function scrollTo(frac, smooth) {
      var v = view(cur), s = v && scrollEl(v);
      if (!s) return;
      var max = Math.max(0, s.scrollHeight - 874 + 20);
      s.style.transition = smooth ? 'transform 2.8s cubic-bezier(.45,0,.25,1)' : 'none';
      s.style.transform = 'translateY(' + (-max * Math.max(0, Math.min(1, frac))).toFixed(1) + 'px)';
    }
    el.mv = { show: show, scrollTo: scrollTo, replay: replay, stop: stop, keys: keys, current: function () { return cur; } };
    var play = el.getAttribute('data-play');
    show(el.getAttribute('data-start') || keys[0], { instant: true, quiet: play === 'seen' });
    if (play === 'tour' && !reduce) autoTour(el);
    if (play === 'seen' && !reduce) whenSeen(el);
  }

  /* Hero: a walk through the tabs, each one browsed a little */
  function autoTour(el) {
    var keys = el.mv.keys, i = 0, t = null, s = null, playing = false;
    var step = function () {
      el.mv.show(keys[i]);
      clearTimeout(s); s = setTimeout(function () { el.mv.scrollTo(.55, true); }, 900);
      i = (i + 1) % keys.length;
      t = setTimeout(step, 3800);
    };
    window.mvOnScreen(el, function (vis) {
      if (vis && !playing) { playing = true; t = setTimeout(step, 2600); }
      else if (!vis && playing) { playing = false; clearTimeout(t); clearTimeout(s); }
    });
  }


  /* Inner pages: a phone plays only while it is on screen. One screen replays
   * its moment and browses down a little; several screens take turns. */
  function whenSeen(el) {
    var keys = el.mv.keys, i = 0, t = [], on = false, hold = +(el.getAttribute('data-hold') || 5600);
    var peek = el.hasAttribute('data-peek') ? +el.getAttribute('data-peek') : 0;
    var clear = function () { t.forEach(clearTimeout); t = []; };
    var cycle = function () {
      var k = keys[i]; i = (i + 1) % keys.length;
      if (k === el.mv.current()) el.mv.replay(); else el.mv.show(k);
      if (peek) { t.push(setTimeout(function () { el.mv.scrollTo(peek, true); }, 1300)); t.push(setTimeout(function () { el.mv.scrollTo(0, true); }, hold - 1500)); }
      if (keys.length > 1 || el.hasAttribute('data-loop')) t.push(setTimeout(cycle, hold));
    };
    window.mvOnScreen(el, function (vis) {
      if (vis && !on) { on = true; if (keys.length > 1) i = 0; cycle(); }
      else if (!vis && on) { on = false; clear(); el.mv.stop(); }
    });
  }

  window.mvPhones = {
    init: function () {
      [].forEach.call(d.querySelectorAll('.iphone[data-phone]'), function (el) {
        if (el.mv) return;
        renderPhone(el);
      });
      d.dispatchEvent(new Event('mv:phones'));
    },
    medal: medal
  };
  if (window.mvUIReady) window.mvPhones.init();
})();
