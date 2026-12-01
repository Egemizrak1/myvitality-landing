/* MyVitality — iPhone screens (ios-native/MyVitality/Features), drawn in
 * HTML for the website. Loaded before mvui.js, which calls
 * mvPhones.init() once both are in.
 *
 *   <div class="iphone" data-phone="home,activity,..."></div>
 *
 * Each phone gets one view per key. el.mv.show(key) moves between them the
 * way the app does: tab roots cross-fade while the glass lens slides to the
 * tab; Record, Flyover and Story are full-screen covers that slide up; the
 * food sheet rises over Nutrition; Challenges, Sleep, Recovery, Strain and a
 * chat are pushed, and keep the glass tab bar as the app does. Content sits
 * above the bar (MainTabView stacks it there), never under it. Views with
 * something live (the recording clock, the flyover camera, the feed's like,
 * a chat message) run it only while they are showing. Sample data only:
 * "today" is Saturday, November 28, 2026, 9:41 AM. */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Icons: SF Symbol stand-ins. Outline ones are 1.6 strokes, `.fill`
     ones solid; the rest come from mvui.js (window.mvIcons). ── */
  var O = function (b) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>'; };
  var F = function (b) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd">' + b + '</svg>'; };
  function sealD(cx, cy, r) {
    var s = '';
    for (var i = 0; i <= 144; i++) {
      var a = i / 144 * 2 * Math.PI, k = .93 + .055 * Math.cos(a * 12);
      s += (i ? 'L' : 'M') + (cx + r * k * Math.cos(a - Math.PI / 2)).toFixed(2) + ' ' + (cy + r * k * Math.sin(a - Math.PI / 2)).toFixed(2);
    }
    return s + 'Z';
  }
  function gearD() {
    var s = '';
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * 2 * Math.PI;
      [[-.27, 7.2], [-.14, 9.6], [.14, 9.6], [.27, 7.2]].forEach(function (q, j) {
        s += (i || j ? 'L' : 'M') + (12 + q[1] * Math.cos(a + q[0])).toFixed(2) + ' ' + (12 + q[1] * Math.sin(a + q[0])).toFixed(2);
      });
    }
    return s + 'Z';
  }
  var X = {
    gridO: O('<rect x="3.6" y="3.6" width="7" height="7" rx="1.8"/><rect x="13.4" y="3.6" width="7" height="7" rx="1.8"/><rect x="3.6" y="13.4" width="7" height="7" rx="1.8"/><rect x="13.4" y="13.4" width="7" height="7" rx="1.8"/>'),
    gridF: F('<rect x="3" y="3" width="8" height="8" rx="2.2"/><rect x="13" y="3" width="8" height="8" rx="2.2"/><rect x="3" y="13" width="8" height="8" rx="2.2"/><rect x="13" y="13" width="8" height="8" rx="2.2"/>'),
    swO: O('<circle cx="12" cy="13.6" r="7.6"/><path d="M12 13.6V9.6M9.8 2.8h4.4M12 2.8V6M18.2 6.8l1.4-1.4"/>'),
    swF: F('<path d="M12 5.2a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8zM11.1 9h1.8v5.4h-1.8z"/><rect x="9.6" y="1.9" width="4.8" height="2" rx="1"/><path d="m17.9 5.6 1.3-1.3 1.5 1.5-1.3 1.3z"/>'),
    carrotO: O('<path d="M14.8 9.2c-2.3-2.3-6-1.5-7.4 1.4L3.5 20.5l9.9-3.9c2.9-1.4 3.7-5.1 1.4-7.4z"/><path d="M14.8 9.2l3.6-3.6M14.8 9.2l5.3-.5M14.8 9.2l.5-5.3M8.8 13.6l1.7 1.7M6.6 17.1l1.2 1.2"/>'),
    carrotF: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.3 8.7c-2.6-2.6-6.8-1.7-8.4 1.6L3 21l10.7-4c3.3-1.6 4.2-5.7 1.6-8.3z"/><path d="M15 9l3.6-3.6M15 9l5.3-.5M15 9l.5-5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    p2O: O('<circle cx="9" cy="8" r="3.4"/><path d="M2.8 19.6c.6-3.4 3-5.4 6.2-5.4s5.6 2 6.2 5.4z"/><path d="M15.2 4.9a3.1 3.1 0 1 1 1.4 5.9M17.4 14.1c2.2.4 3.6 2.2 3.9 5.1h-3.2"/>'),
    p2F: F('<circle cx="9" cy="7.8" r="3.8"/><path d="M2.4 20.2c.6-4 3.3-6.2 6.6-6.2s6 2.2 6.6 6.2z"/><circle cx="16.8" cy="8.3" r="3"/><path d="M17 20.2h4.8c-.3-3.6-2-5.6-4.6-6-.7.1-1.3.3-1.9.6 1 1.4 1.6 3.2 1.7 5.4z"/>'),
    heartO: O('<path d="M12 20.2s-7.4-4.6-9.3-9.1C1.3 7.8 3.4 4.4 6.8 4.4c2.1 0 3.6 1.2 5.2 2.9 1.6-1.7 3.1-2.9 5.2-2.9 3.4 0 5.5 3.4 4.1 6.7-1.9 4.5-9.3 9.1-9.3 9.1z"/>'),
    heartF: F('<path d="M12 20.8s-7.8-4.8-9.8-9.5C.7 7.8 3 4 6.7 4c2.2 0 3.8 1.3 5.3 3 1.5-1.7 3.1-3 5.3-3 3.7 0 6 3.8 4.5 7.3-2 4.7-9.8 9.5-9.8 9.5z"/>'),
    mapO: O('<path d="M9 4.6 3.6 6.6v12.8L9 17.4l6 2 5.4-2V4.6l-5.4 2zM9 4.6v12.8M15 6.6v12.8"/>'),
    mapF: F('<path d="M8.2 4.2 3 6.1v13.6l5.2-1.9zM9.8 4.2v13.6l4.4 1.9V6.1zM15.8 6.2v13.6L21 17.9V4.3z"/>'),
    personF: F('<circle cx="12" cy="7.6" r="4.1"/><path d="M4 20.4c.7-4.3 4-6.6 8-6.6s7.3 2.3 8 6.6z"/>'),
    flameF: F('<path d="M12 21.8c-4.1 0-7-2.8-7-6.6 0-4 3.5-5.9 4.1-10.2 2.7 1.5 4.2 3.9 4.5 6.5.9-.6 1.6-1.7 1.8-2.9 2 1.7 3.6 4 3.6 6.6 0 3.8-2.9 6.6-7 6.6z"/>'),
    flameO: O('<path d="M12 21c-3.8 0-6.4-2.6-6.4-6.1 0-3.7 3.2-5.4 3.8-9.4 2.5 1.4 3.9 3.6 4.2 6 .9-.6 1.5-1.6 1.7-2.7 1.8 1.6 3.1 3.7 3.1 6.1 0 3.5-2.6 6.1-6.4 6.1z"/>'),
    battery: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.3" y="6.6" width="17.4" height="10.8" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M21.6 10.3v3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path fill="currentColor" fill-rule="evenodd" d="M5.4 8.9h11.2a1 1 0 0 1 1 1v4.2a1 1 0 0 1-1 1H5.4a1 1 0 0 1-1-1V9.9a1 1 0 0 1 1-1zM12.2 9.4 9 12.6h2.3l-.9 2 3.3-3.2h-2.3z"/></svg>',
    bedF: F('<path d="M2.8 19V6.2a.9.9 0 0 1 1.8 0v5.6h14.9a1.9 1.9 0 0 1 1.9 1.9V19a.9.9 0 0 1-1.8 0v-1.6H4.6V19a.9.9 0 0 1-1.8 0z"/><rect x="5.6" y="8" width="5.8" height="3" rx="1.3"/><rect x="12.6" y="8" width="5.8" height="3" rx="1.3"/>'),
    minusC: O('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
    checkC: O('<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7 5.5-5.6"/>'),
    boltF: F('<path d="M13.6 2.4 4.8 13.6h6.1l-1.5 8 8.8-11.3h-6.1z"/>'),
    cal: O('<rect x="3.6" y="4.8" width="16.8" height="15.6" rx="3"/><path d="M3.6 9.8h16.8M8 2.8v3.6M16 2.8v3.6"/>'),
    calCF: F('<path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM7.6 10.6h8.8v5.3a.9.9 0 0 1-.9.9H8.5a.9.9 0 0 1-.9-.9z"/>'),
    ecgRect: O('<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3.6"/><path d="M5.6 12.4h2.5l1.6-3.4 2.6 6.4 1.8-4.4 1 1.4h3.3"/>'),
    ecg: O('<path d="M2.4 12.4h4l1.9-4.6 3.4 9.2 2.4-6.6 1.5 2h6"/>'),
    dropO: O('<path d="M12 3.2S6 9.8 6 14.2a6 6 0 0 0 12 0C18 9.8 12 3.2 12 3.2z"/>'),
    dropF: F('<path d="M12 2.4S5.4 9.6 5.4 14.4a6.6 6.6 0 0 0 13.2 0C18.6 9.6 12 2.4 12 2.4z"/>'),
    fork: O('<path d="M6.5 3v5.6a2.2 2.2 0 0 0 4.4 0V3M8.7 3v18M17.5 21V3c-2.3 1.1-3.6 3.9-3.6 7.4v3.2h3.6"/>'),
    mind: O('<circle cx="12" cy="4.6" r="2"/><path d="M12 8.4v5.2M5.8 11.6 9 9.2h6l3.2 2.4M4.6 18.6c1.6-1.9 4.3-3 7.4-3s5.8 1.1 7.4 3M7.8 19.8l4.2-1.6 4.2 1.6"/>'),
    lungs: O('<path d="M12 3.4v7.4M12 10.6c-.4 1.3-1.4 2-2.6 2.2M12 10.6c.4 1.3 1.4 2 2.6 2.2M8.9 6.8c-2.6.3-5.3 5.5-5.3 10.1 0 2 1.1 3.1 2.7 3.1 2.6 0 4-1.7 4-4.7V8.6c0-1.1-.5-1.9-1.4-1.8zM15.1 6.8c2.6.3 5.3 5.5 5.3 10.1 0 2-1.1 3.1-2.7 3.1-2.6 0-4-1.7-4-4.7V8.6c0-1.1.5-1.9 1.4-1.8z"/>'),
    thermo: O('<path d="M9.8 13.9V5.2a2.2 2.2 0 0 1 4.4 0v8.7a4.2 4.2 0 1 1-4.4 0z"/><path d="M12 10v6.4"/><circle cx="12" cy="17.4" r="1.4" fill="currentColor"/>'),
    moon: O('<path d="M19.6 14.8A8.2 8.2 0 0 1 9.2 4.4a8.2 8.2 0 1 0 10.4 10.4z"/>'),
    moonStars: O('<path d="M17.8 15.6A7.6 7.6 0 0 1 8.4 6.2a7.6 7.6 0 1 0 9.4 9.4z"/><path d="M17.5 3v3.4M15.8 4.7h3.4M20.6 8.4v2.2M19.5 9.5h2.2"/>'),
    chevD: O('<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>'),
    chevUD: O('<path d="m8 9.5 4-4 4 4M8 14.5l4 4 4-4"/>'),
    chevR: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></svg>',
    backB: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m14.8 4.8-7.2 7.2 7.2 7.2"/></svg>',
    xmark: O('<path d="M6.2 6.2l11.6 11.6M17.8 6.2 6.2 17.8"/>'),
    xmarkB: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    ellipsis: F('<circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/>'),
    watch: O('<rect x="6.4" y="6.2" width="11.2" height="11.6" rx="3"/><path d="M8.6 6.2l.6-3.2h5.6l.6 3.2M8.6 17.8l.6 3.2h5.6l.6-3.2M17.6 10.6h.9"/>'),
    swap: O('<path d="M4 8h15.5M15.5 4l4 4-4 4M20 16H4.5M8.5 12l-4 4 4 4"/>'),
    target: O('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>'),
    book: O('<path d="M12 6.6C10.2 5.2 7.5 4.6 3.5 4.6v13c4 0 6.7.6 8.5 2 1.8-1.4 4.5-2 8.5-2v-13c-4 0-6.7.6-8.5 2zM12 6.6v13"/>'),
    chart: O('<path d="M3.5 20.5h17M6.5 17v-5M10.5 17V6.5M14.5 17V9.5M18.5 17v-3.5"/>'),
    sunrise: O('<path d="M2.8 17.6h18.4M7 17.6a5 5 0 0 1 10 0M12 3.6v5M9.6 6 12 3.6 14.4 6M4.6 12.2l1.5 1M19.4 12.2l-1.5 1M6 21h12"/>'),
    sun: O('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5"/>'),
    undo: O('<path d="M5.2 12.4a7 7 0 1 0 2-5.2"/><path d="M4.6 3.6v4.2h4.2"/>'),
    refresh: O('<path d="M18.8 12.4a7 7 0 1 1-2-5.2"/><path d="M19.4 3.6v4.2h-4.2"/>'),
    xcF: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.6" fill="currentColor"/><path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4" stroke="var(--xc, #fff)" stroke-width="1.9" stroke-linecap="round"/></svg>',
    camF: F('<path d="M4.6 7.3h2.9l1.6-2.4h5.8l1.6 2.4h2.9a1.6 1.6 0 0 1 1.6 1.6v9.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 18.5V8.9a1.6 1.6 0 0 1 1.6-1.6zM12 10a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/>'),
    camO: O('<path d="M4.6 7.6h2.8l1.7-2.4h5.8l1.7 2.4h2.8a1.4 1.4 0 0 1 1.4 1.4v9.4a1.4 1.4 0 0 1-1.4 1.4H4.6a1.4 1.4 0 0 1-1.4-1.4V9a1.4 1.4 0 0 1 1.4-1.4z"/><circle cx="12" cy="13.4" r="3.4"/>'),
    docScan: O('<path d="M3.5 8V5.6a2 2 0 0 1 2-2H8M16 3.6h2.5a2 2 0 0 1 2 2V8M20.5 16v2.4a2 2 0 0 1-2 2H16M8 20.4H5.5a2 2 0 0 1-2-2V16"/><rect x="7.6" y="6.6" width="8.8" height="10.8" rx="1.4"/><path d="M9.8 10h4.4M9.8 12.4h4.4M9.8 14.8h2.6"/>'),
    barVF: O('<path d="M3.5 8V5.6a2 2 0 0 1 2-2H8M16 3.6h2.5a2 2 0 0 1 2 2V8M20.5 16v2.4a2 2 0 0 1-2 2H16M8 20.4H5.5a2 2 0 0 1-2-2V16M7.4 8v8M9.8 8v8M12.4 8v8M14.6 8v8M16.6 8v8"/>'),
    pencil: O('<path d="M11.4 4.6h-5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5"/><path d="m17.6 3.6 2.8 2.8-8.3 8.3-3.5.7.7-3.5z"/>'),
    sealF: F('<path d="' + sealD(12, 12, 11.4) + 'M10.6 15.8 7.2 12.4l1.3-1.3 2.1 2.1 4.9-4.9 1.3 1.3z"/>'),
    planeO: O('<path d="M21 3 3.4 10.3l6.9 2.9L13.2 20zM21 3 10.3 13.2"/>'),
    planeF: F('<path d="M21.8 2.2 2.2 10.4l7.7 3.2 7-6.4-5.6 7.6 3.2 7.6z"/>'),
    trophy: O('<path d="M7.4 3.8h9.2v5.4a4.6 4.6 0 0 1-9.2 0zM7.4 5.8H4.2v1.6a3.2 3.2 0 0 0 3.4 3.2M16.6 5.8h3.2v1.6a3.2 3.2 0 0 1-3.4 3.2M12 13.8v3.4M8.4 20.6h7.2M9.4 20.6c0-1.9 1.1-3.4 2.6-3.4s2.6 1.5 2.6 3.4"/>'),
    searchO: O('<circle cx="10.8" cy="10.8" r="6.6"/><path d="m20 20-4.4-4.4"/>'),
    plusO: O('<path d="M12 4.8v14.4M4.8 12h14.4"/>'),
    plusB: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
    bubble: O('<path d="M12 4.2c4.7 0 8.5 3.1 8.5 6.9s-3.8 6.9-8.5 6.9c-1 0-2-.1-2.9-.4l-4.6 2 1.3-3.4C4.4 15 3.5 13.1 3.5 11.1c0-3.8 3.8-6.9 8.5-6.9z"/>'),
    shareO: O('<path d="M12 14.6V3.4M8 7.2l4-3.8 4 3.8M8.6 10H6.4a1.6 1.6 0 0 0-1.6 1.6v7.6a1.6 1.6 0 0 0 1.6 1.6h11.2a1.6 1.6 0 0 0 1.6-1.6v-7.6a1.6 1.6 0 0 0-1.6-1.6h-2.2"/>'),
    bookmark: O('<path d="M6.6 3.6h10.8v17L12 16.6l-5.4 4z"/>'),
    arrowUp: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19.5v-15M5.8 10.6 12 4.4l6.2 6.2"/></svg>',
    flag: O('<path d="M5 21V3.8"/><path d="M5 4.4c4.6-2 8.4 2 14 0v9.4c-5.6 2-9.4-2-14 0z"/><path fill="currentColor" stroke="none" d="M5 4.4c1.4-.6 2.7-.8 4-.7v4.7c-1.3-.1-2.6.1-4 .7zM13 5.3c1.3.4 2.6.6 4 .5v4.6c-1.4.1-2.7-.1-4-.5zM9 8.4c1.4.1 2.7.5 4 .9v4.6c-1.3-.4-2.6-.8-4-.9z"/>'),
    clap: O('<path d="M9.2 10.8 6.3 7.9a1.3 1.3 0 0 1 1.8-1.8l4.6 4.6M10.4 9 8.2 6.8a1.3 1.3 0 0 1 1.8-1.8l5.4 5.4c2.6 2.6 2.7 6.2.4 8.5-2.3 2.3-5.9 2.2-8.5-.4L4.4 15.6a1.3 1.3 0 0 1 1.8-1.8l2.8 2.8M5.7 12.4l-.4-.4a1.3 1.3 0 0 1 1.8-1.8l2.4 2.4"/><path d="M15.4 3.4l.4-1.4M18.2 5l1.2-1M19.2 8h1.4"/>'),
    infoF: F('<path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM11 10.4h2v6.6h-2zM12 6.4a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z"/>'),
    warnF: F('<path d="M10.3 3.6a2 2 0 0 1 3.4 0l8.1 14.2a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3zM11 8.6h2v6h-2zM12 15.9a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z"/>'),
    medalF: F('<path d="M6 2.4h3.9l2.1 4.4-2.6 2.3zM18 2.4h-3.9l-1.5 3.1 2.1 3.6z"/><path d="M12 8.6a6.6 6.6 0 1 1 0 13.2 6.6 6.6 0 0 1 0-13.2zM12 11.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>'),
    medalO: O('<circle cx="12" cy="15" r="5.6"/><path d="M9 10 6.4 3.4h3.8L12 7.6M15 10l2.6-6.6h-3.8l-1 2.4"/>'),
    mountain: O('<path d="M2.2 19.4 8.4 8l3.8 6.6 2.4-3.6 7.2 8.4z"/>'),
    stand: O('<circle cx="12" cy="4.2" r="2"/><path d="M9.4 21v-7.6L8.4 13V8.6h7.2V13l-1 .4V21M12 14v7"/>'),
    flip: O('<path d="M4.6 11.2a7.4 7.4 0 0 1 12.8-4.6M19.4 12.8a7.4 7.4 0 0 1-12.8 4.6"/><path d="M18.4 3.4v3.6h-3.6M5.6 20.6V17h3.6"/>'),
    mixed: O('<circle cx="12" cy="4.2" r="2" fill="currentColor" stroke="none"/><path d="M6.4 6.6 12 9l5.6-2.4M12 9v5l-3.6 6.6M12 14l3.6 6.6"/>'),
    ruler: O('<rect x="2.6" y="7.6" width="18.8" height="8.8" rx="1.6"/><path d="M6.4 7.6v3M9.8 7.6v4.2M13.2 7.6v3M16.6 7.6v4.2"/>'),
    sort: O('<path d="M8 20V4M4.6 7.4 8 4l3.4 3.4M16 4v16M12.6 16.6 16 20l3.4-3.4"/>'),
    layers: O('<path d="M12 3.4 21 8l-9 4.6L3 8z"/><path d="m3 12 9 4.6 9-4.6M3 16l9 4.6 9-4.6"/>'),
    locF: F('<path d="M20.6 3.4 3.4 10.6l7.6 2.4 2.4 7.6z"/>'),
    arrowUR: O('<path d="M7 17 17 7M8.6 7H17v8.4"/>'),
    curve: O('<circle cx="5.2" cy="5.2" r="2.2"/><circle cx="18.8" cy="18.8" r="2.2"/><path d="M7.4 5.2h4.8a3.4 3.4 0 0 1 0 6.8h-.4a3.4 3.4 0 0 0 0 6.8h4.8"/>'),
    list: O('<path d="M9 6.2h11M9 12h11M9 17.8h11"/><circle cx="4.6" cy="6.2" r="1.1" fill="currentColor"/><circle cx="4.6" cy="12" r="1.1" fill="currentColor"/><circle cx="4.6" cy="17.8" r="1.1" fill="currentColor"/>'),
    gear: O('<path d="' + gearD() + '"/><circle cx="12" cy="12" r="3"/>'),
    personSq: O('<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3.6"/><circle cx="12" cy="10" r="3"/><path d="M6.6 20.2c.9-2.6 2.9-4 5.4-4s4.5 1.4 5.4 4"/>'),
    photos: O('<rect x="6.6" y="3.6" width="14.4" height="12" rx="2"/><path d="M3.6 7.4v10.4a2.6 2.6 0 0 0 2.6 2.6h11.4"/><path d="m8.8 13.6 3.4-3.4 2.4 2.4 2-2 3.2 3.2"/>'),
    stackF: F('<rect x="7.5" y="3" width="13.5" height="13.5" rx="2.5"/><path d="M5 7.5v11A2.5 2.5 0 0 0 7.5 21h11"/>'),
    playF: F('<path d="M7.2 4.6c0-.8.9-1.3 1.6-.9l11 7.3c.6.4.6 1.4 0 1.8l-11 7.3c-.7.4-1.6-.1-1.6-.9z"/>'),
    pauseF: F('<rect x="6.2" y="4.6" width="4" height="14.8" rx="1.2"/><rect x="13.8" y="4.6" width="4" height="14.8" rx="1.2"/>')
  };
  var I = function (n) { return X[n] || (window.mvIcons && window.mvIcons[n]) || ''; };

  /* Which tab each view belongs to (lens position); covers hide the bar */
  var TAB = { home: 0, activity: 1, plan: 1, nutrition: 2, social: 3, badges: 3, chat: 3, health: 4, sleep: 4, recovery: 4, strain: 4, maps: 5, profile: 6 };
  var COVER = { record: 1, fly: 1, story: 1, add: 1 };
  var PUSH = { badges: 1, sleep: 1, recovery: 1, strain: 1, chat: 1 };
  var DARK = { record: 1, fly: 1 };

  /* ── Shared bits ── */
  /* ProgressRing; `arc` = [from, to] (0–1) draws the faint target range */
  var ring = function (size, w, color, to, inner, track, arc) {
    var r = (size - w) / 2, c = size / 2;
    return '<div class="a-ring" style="width:' + size + 'px;height:' + size + 'px;--rc:' + color + ';--to:' + to + (track ? ';--rt:' + track : '') + '">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '"><circle class="tr" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + w + '"/>' +
      (arc ? '<circle class="tg" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + w + '" pathLength="100" stroke-dasharray="' + ((arc[1] - arc[0]) * 100).toFixed(2) + ' 100" stroke-dashoffset="' + (-arc[0] * 100).toFixed(2) + '"/>' : '') +
      '<circle class="pr" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-width="' + w + '" pathLength="100"/></svg>' +
      '<div class="in">' + (inner || '') + '</div></div>';
  };
  /* AppScreen's large title: optional overline, actions, "Updated" line */
  var head = function (title, over, acts, upd) {
    return '<div class="a-head"><div class="a-sp">' + (over ? '<div class="a-over">' + over + '</div>' : '') + '<div class="a-title">' + title + '</div></div>' +
      (acts ? '<div class="a-acts">' + acts.map(function (a) { return a.charAt(0) === '<' ? a : '<span class="a-hbtn">' + I(a) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      (upd ? '<div class="a-upd">Updated 9:41 AM</div>' : '');
  };
  /* The pushed screen's inline bar: a round glass back button, the title */
  var nav = function (title, right) {
    return '<div class="a-nav"><span class="a-glass">' + I('backB') + '</span><b>' + title + '</b>' + (right ? '<span class="a-glass">' + I(right) + '</span>' : '<span></span>') + '</div>';
  };
  var sec = function (ic, t) { return '<div class="a-sec">' + I(ic) + '<span>' + t + '</span></div>'; };
  var stat = function (ic, t, c) { return '<span class="a-stat"' + (c ? ' style="color:' + c + '"' : '') + '>' + I(ic) + t + '</span>'; };
  var chev = '<span class="a-chev">' + I('chevR') + '</span>';
  /* featureRow: a 44 tile on the background, title, subtitle, chevron */
  var frow = function (ic, t, sub, tint) {
    return '<div class="a-frow"' + (tint ? ' style="--ft:' + tint + '"' : '') + '><span class="a-tile">' + I(ic) + '</span><div class="a-sp"><div class="t">' + t + '</div>' + (sub ? '<div class="a-sm">' + sub + '</div>' : '') + '</div>' + chev + '</div>';
  };
  var num = function (n, dec, sep) { return '<span data-n="' + n + '"' + (dec ? ' data-d="' + dec + '"' : '') + (sep === false ? ' data-nosep' : '') + '>' + fmt(n, dec, sep) + '</span>'; };
  function fmt(n, dec, sep) {
    var s = (+n).toFixed(dec || 0);
    if (sep === false) return s;
    var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }
  var unit = function (u) { return '<span class="a-unit">' + u + '</span>'; };
  /* A smooth line through points (Catmull-Rom as cubic Béziers) */
  var smooth = function (pts) {
    var s = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      s += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return s;
  };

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

  /* ── BadgeMedal.swift: a metal outline, a dark plate (0.84) with light on
     its upper half and a thin metal edge, the mark in metal, three pips
     inside the plate (lit up to the level). Locked: a faint dashed shape. ── */
  var METAL = {
    bronze: ['#FAC799', '#D1804D', '#7A4224', '#331C12', 'rgba(122,66,36,.35)'],
    silver: ['#F5FAFF', '#B8C4D6', '#667387', '#1C2430', 'rgba(102,115,135,.35)'],
    gold: ['#FFED9E', '#F5BD3D', '#9E660F', '#302108', 'rgba(158,102,15,.35)']
  };
  var LVL = { bronze: 1, silver: 2, gold: 3 };
  var medalN = 0;
  function shapeD(shape, s) {
    var c = 50, r = 50 * s;
    var P = function (x, y) { return (c + r * x).toFixed(2) + ' ' + (c + r * y).toFixed(2); };
    if (shape === 'circle') { var q = (r * .97).toFixed(2); return 'M' + P(-.97, 0) + 'A' + q + ' ' + q + ' 0 1 0 ' + P(.97, 0) + 'A' + q + ' ' + q + ' 0 1 0 ' + P(-.97, 0) + 'Z'; }
    if (shape === 'seal') return sealD(c, c, r);
    if (shape === 'shield') {
      var v = [[0, -.96], [.30, -.80], [.58, -.72], [.84, -.70], [.90, -.42], [.88, -.14], [.80, .10], [.68, .52], [.36, .82], [0, .98], [-.36, .82], [-.68, .52], [-.80, .10], [-.88, -.14], [-.90, -.42], [-.84, -.70], [-.58, -.72], [-.30, -.80], [0, -.96]];
      var sd = 'M' + P(v[0][0], v[0][1]);
      for (var i = 1; i < v.length; i += 3) sd += 'C' + P(v[i][0], v[i][1]) + ' ' + P(v[i + 1][0], v[i + 1][1]) + ' ' + P(v[i + 2][0], v[i + 2][1]);
      return sd + 'Z';
    }
    var cs = [], t;
    if (shape === 'diamond') { cs = [[0, -1], [1, 0], [0, 1], [-1, 0]]; t = .184; }
    else { for (var j = 0; j < 6; j++) { var a = j * Math.PI / 3 - Math.PI / 2; cs.push([Math.cos(a), Math.sin(a)]); } t = .104; }
    var n = cs.length, out = '';
    for (var k = 0; k < n; k++) {
      var p = cs[k], pr = cs[(k + n - 1) % n], nx = cs[(k + 1) % n];
      out += (k ? 'L' : 'M') + P(p[0] + (pr[0] - p[0]) * t, p[1] + (pr[1] - p[1]) * t) + 'Q' + P(p[0], p[1]) + ' ' + P(p[0] + (nx[0] - p[0]) * t, p[1] + (nx[1] - p[1]) * t);
    }
    return out + 'Z';
  }
  /* medal(level, outline, icon or label, size, pips, k): level is bronze,
     silver, gold or locked; pips < 0 hides them (the consistency emblem). */
  var medal = function (lvl, shape, sym, size, pips) {
    shape = shape === 'hexagon' ? 'hex' : shape;
    var m = METAL[lvl], id = 'mvm' + (++medalN), hasP = pips >= 0, up = hasP ? -4 : 0;
    var outer = shapeD(shape, 1), inner = shapeD(shape, .84), px = 100 / size;
    var paint = m ? 'url(#' + id + 'm)' : 'currentColor';
    var icon = X[sym] || (window.mvIcons && window.mvIcons[sym]), mark;
    if (icon) {
      var w = shape === 'diamond' ? 25 : 30;
      mark = icon.replace('<svg ', '<svg x="' + (50 - w / 2) + '" y="' + (50 - w / 2 + up) + '" width="' + w + '" height="' + w + '" ').replace(/currentColor/g, paint);
    } else {
      mark = '<text x="50" y="' + (51 + up) + '" text-anchor="middle" dominant-baseline="central" font-size="' + (String(sym).length > 2 ? 24 : 28) + '" font-weight="800" fill="' + paint + '">' + sym + '</text>';
    }
    var pipsSvg = '';
    if (hasP) {
      var py = 50 + (shape === 'shield' || shape === 'diamond' ? 20 : 25), on = LVL[lvl] || 0;
      for (var i = 0; i < 3; i++) {
        pipsSvg += '<circle cx="' + (50 + (i - 1) * 9.5) + '" cy="' + py + '" r="3" fill="' + (m ? m[0] : 'currentColor') + '" fill-opacity="' + (m ? (i < on ? 1 : .22) : .14) + '"/>';
      }
    }
    var body;
    if (m) {
      body = '<defs><linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".25" stop-color="' + m[1] + '"/><stop offset=".5" stop-color="' + m[2] + '"/><stop offset=".75" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[0] + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + m[3] + '" stop-opacity=".92"/><stop offset="1" stop-color="' + m[3] + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2=".5"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset="1" stop-color="' + m[1] + '"/></linearGradient></defs>' +
        '<path d="' + outer + '" fill="url(#' + id + 'a)"/><path d="' + inner + '" fill="url(#' + id + 'p)"/><path d="' + inner + '" fill="url(#' + id + 'g)"/>' +
        '<path d="' + inner + '" fill="none" stroke="' + m[0] + '" stroke-opacity=".55" stroke-width="' + (Math.max(.75, size * .012) * px).toFixed(2) + '"/>' +
        '<g class="mk">' + mark + '</g>' + pipsSvg;
    } else {
      body = '<path d="' + outer + '" fill="currentColor" fill-opacity=".07"/><path d="' + inner + '" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="' + (Math.max(.75, size * .014) * px).toFixed(2) + '" stroke-dasharray="5 4"/>' +
        '<g opacity=".26">' + mark + '</g>' + pipsSvg;
    }
    return '<span class="medal' + (m ? '' : ' locked') + '" style="--ms:' + size + 'px' + (m ? ';--msh:' + m[4] : '') + '"><svg viewBox="0 0 100 100">' + body + '</svg></span>';
  };
  window.mvMedal = medal;

  /* ======================================================================
     Views
     ====================================================================== */
  var V = {};

  /* Home — Features/Home/HomeView.swift (cards 16 apart) */
  V.home = function () {
    var gym = '', seed = 7;
    for (var c = 0; c < 15; c++) for (var r = 0; r < 7; r++) {
      seed = (seed * 9301 + 49297) % 233280; var x = seed / 233280;
      var lv = (r === 6 || r === 5) ? (x > .8 ? 1 : 0) : (x > .55 ? (x > .9 ? 3 : x > .75 ? 2 : 1) : 0);
      if (c === 14) lv = [2, 0, 1, 0, 3, 1, 0][r];
      /* today is Saturday: Sunday of this week has not happened yet */
      gym += '<i class="' + (c === 14 && r === 6 ? 'fut' : lv ? 'l' + lv : '') + '" style="--c:' + c + '"></i>';
    }
    var score = function (ic, color, v, lbl, st, arc) {
      return '<div class="h-score">' + ring(60, 5, color, v[1], '<span class="ic" style="color:' + color + '">' + I(ic) + '</span>', '', arc) +
        '<div class="n">' + v[0] + '</div><div class="a-sm">' + lbl + '</div>' + stat(st[0], st[1], color) + '</div>';
    };
    var statCard = function (ic, v, u, lbl) {
      return '<div class="a-card h-tile"><span class="bx">' + I(ic) + '</span><div><div class="v">' + v + (u ? unit(u) : '') + '</div><div class="a-sm">' + lbl + '</div></div></div>';
    };
    var chip = function (c, g, nm) { return '<div class="h-macro" style="--mc:' + c + '"><div class="sw"></div><div class="g">' + num(g) + unit('g') + '</div><div class="a-sm">' + nm + '</div></div>'; };
    var vital = function (ic, nm, v, u, y) {
      return '<div class="a-card h-vital"><div class="a-sp"><div class="nm">' + I(ic) + nm + '</div><div class="a-metric">' + v + (u ? unit(u) : '') + '</div>' +
        '<div class="ok">' + I('checkC') + 'Normal</div></div><div class="h-gauge"><i style="--y:' + y + '%"></i></div></div>';
    };
    return '<div class="a-scroll">' +
      head('Alex', 'Good morning,', ['personF']) +
      '<div class="a-card a-hero h-steps">' + ring(96, 9, '#FFFFFF', .84, '<b>84%</b>', '#2C2C2E') +
        '<div><div class="a-lbl">Daily Steps</div><div class="big">' + num(8412) + '</div><div class="a-sm">Goal: 10,000 steps</div><div class="burn">' + I('flameF') + num(412) + '&nbsp;kcal burned</div></div></div>' +
      '<div class="a-card"><div class="a-h">' + I('ecgRect') + 'Today’s Scores</div><div class="h-scores">' +
        score('flameF', 'var(--a-training)', ['12.4', 12.4 / 21], 'Strain', ['minusC', 'Moderate'], [14 / 21, 18 / 21]) + '<i class="sep"></i>' +
        score('battery', 'var(--a-accent)', ['78%', .78], 'Recovery', ['checkC', 'Good']) + '<i class="sep"></i>' +
        score('bedF', 'var(--a-sleep)', ['82%', .82], 'Sleep', ['checkC', 'Good']) +
      '</div></div>' +
      '<div class="a-card h-sugg"><span class="bub">' + I('boltF') + '</span><div class="a-sp"><div class="a-lbl">Today</div><div class="a-h">Ready for a hard day</div><div class="a-sm">Recovery is high (78%). If you train, aim for strain 14–18.</div></div></div>' +
      '<div class="a-card h-streak"><span class="fl">' + I('flameO') + '</span><div><div class="a-h">5-day workout streak</div><div class="a-sm">Best: 12 days</div></div></div>' +
      '<div class="a-card"><div class="a-row"><span class="a-lbl">Gym days · 15 wks</span><span class="a-sp"></span><span class="a-lbl">41 sessions</span></div><div class="h-gym">' + gym + '</div></div>' +
      '<div class="a-card h-week"><span class="ic">' + I('cal') + '</span><div class="a-sp"><div class="a-h">Your week</div><div class="a-sm">4 workouts · 2h 28m</div></div>' + chev + '</div>' +
      sec('cal', 'Today') +
      '<div class="h-tiles">' + statCard('heartF', num(72), 'bpm', 'Heart rate · now') + statCard('run', num(5.2, 1), 'km', 'Distance') +
        statCard('dropF', num(1.3, 1), 'L', 'Water') + statCard('boltF', num(4), 'this week', 'Activities') + '</div>' +
      '<div class="a-card"><div class="a-row"><span class="a-h">' + I('fork') + 'Today’s Nutrition</span><span class="a-sp"></span><span class="a-h">' + num(1640, 0, false) + '</span><span class="a-cap">kcal</span></div>' +
        '<div class="h-bar h-kcal"><i style="--w:71%"></i></div><div class="h-macros">' +
        chip('var(--a-protein)', 92, 'Protein') + chip('var(--a-carbs)', 180, 'Carbs') + chip('var(--a-fat)', 48, 'Fat') + '</div></div>' +
      '<div class="a-card h-stress"><div class="a-row"><span class="a-h">' + I('mind') + 'Daily Stress</span><span class="a-sp"></span>' + stat('minusC', 'Moderate') + '</div>' +
        '<div class="a-metric">' + num(42) + unit('/100') + '</div><div class="h-bar ink"><i style="--w:42%"></i></div><div class="a-cap">Log your recovery data to track stress</div></div>' +
      '<div class="a-row h-monh"><span class="a-t2">Health monitor</span>' + chev + '</div>' +
      '<div class="h-mon">' + vital('lungs', 'RR', 15, '/min', 52) + vital('heartO', 'RHR', 52, 'bpm', 46) + vital('ecg', 'HRV', 61, 'ms', 40) +
        vital('dropO', 'SpO₂', 97, '%', 44) + vital('thermo', 'Temp', '36.5', '°C', 55) + vital('moon', 'Sleep', '7h 24m', '', 50) + '</div>' +
      '</div>';
  };

  /* Activities — Features/Activities/ActivitiesView.swift */
  var seg = function (a, b, on) { return '<div class="a-seg"><span' + (on ? '' : ' class="s"') + '>' + a + '</span><span' + (on ? ' class="s"' : '') + '>' + b + '</span></div>'; };
  V.activity = function () {
    var row = function (ic, tint, nm, sub, day) {
      return '<div class="ac-row"><span class="a-tile" style="color:' + tint + '">' + I(ic) + '</span><div class="a-sp"><div class="nm">' + nm + '</div><div class="a-sm">' + sub + '</div><div class="a-cap">' + day + '</div></div>' + chev + '</div>';
    };
    return '<div class="a-scroll">' + head('Activities') +
      seg('Workouts', 'Training plan', 0) +
      '<div class="a-btn">' + I('playF') + 'Start activity</div>' +
      '<div class="a-card"><div class="a-lbl">This week</div><div class="ac-week">' +
        '<div><div class="a-t2">' + num(4) + '</div><div class="a-cap">Workouts</div></div>' +
        '<div><div class="a-t2">2 h 28 min</div><div class="a-cap">Time</div></div>' +
        '<div><div class="a-t2">' + num(9.8, 1) + ' km</div><div class="a-cap">Distance</div></div></div></div>' +
      '<div class="a-h ac-recent">Recent</div>' +
      '<div class="a-card flush ac-list">' +
        row('run', 'var(--a-training)', 'Morning Tempo', 'Running · 5.24 km · 28:03', 'Nov 28') +
        row('lift', 'var(--a-sleep)', 'Pull day', 'Strength training · 14 sets · 52:10', 'Nov 27') +
        row('swim', 'var(--a-hydration)', 'Pool swim', 'Pool swimming · 1.50 km · 31:15', 'Nov 25') +
        row('walk', 'var(--a-accent)', 'Evening walk', 'Walking · 3.10 km · 36:40', 'Nov 24') +
        row('ride', 'var(--a-hydration)', 'Sunday Loop', 'Cycling · 24.60 km · 58:10', 'Nov 22') +
      '</div></div>';
  };

  /* Training plan — the Activities tab's second segment */
  V.plan = function () {
    var days = [['Monday', 'Push'], ['Tuesday', 'Pull'], ['Wednesday', 'Legs'], ['Thursday', 'Push'], ['Friday', 'Pull'], ['Saturday', 'Legs', 1], ['Sunday', 'Rest']];
    return '<div class="a-scroll">' + head('Activities') +
      seg('Workouts', 'Training plan', 1) +
      sec('cal', 'This week') +
      '<div class="a-card flush ac-plan">' + days.map(function (x) {
        return frow(x[2] ? 'calCF' : 'cal', x[0], (x[2] ? 'Today · ' : '') + x[1], x[2] ? 'var(--a-training)' : '');
      }).join('') + '</div>' +
      '<div class="a-btn sec">' + I('swap') + 'Change plan</div></div>';
  };

  /* Live recording — WorkoutCaptureView.swift (always dark) */
  V.record = function () {
    return '<div class="in"><div class="top"><span class="x">' + I('xmarkB') + '</span><b>' + I('run') + 'Running</b><span class="x"></span></div>' +
      '<div class="rec-dial"><svg viewBox="0 0 310 310"><circle cx="155" cy="155" r="150" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/>' +
        '<g class="arc"><circle cx="155" cy="155" r="150" pathLength="100" data-arc style="stroke-dashoffset:100"/></g>' +
        '<g class="tip" data-tip><circle cx="155" cy="5" r="4.5"/></g></svg>' +
        '<div class="c"><div class="rec-time"><span data-t>28:03</span><small data-cs>.47</small></div><div class="rec-state">Recording</div></div></div>' +
      '<div class="rec-read"><div><b><span data-km>5.24</span><small>km</small></b><span>Distance</span></div><i></i><div><b>5:21<small>/km</small></b><span>Avg pace</span></div><i></i><div><b><span data-hr>152</span><small>bpm</small></b><span>Heart rate</span></div></div>' +
      '<div class="rec-cap">Last km 5:12&nbsp;&nbsp;·&nbsp;&nbsp;Climb 40 m&nbsp;&nbsp;·&nbsp;&nbsp;<span data-kc>214</span> kcal</div>' +
      '<div class="rec-watch">' + I('watch') + 'Apple Watch</div>' +
      '<div class="rec-pause">' + I('pauseF') + '</div><div class="rec-pl">Pause</div></div>';
  };

  /* Flyover — WorkoutFlyoverView.swift / WorkoutFlyoverMap.swift: daylight
     sky, satellite ground, the trace drawn as the camera follows it */
  var FLY = 'M750 1150 C740 1080 780 1030 765 960 C750 890 690 860 705 790 C720 720 800 700 810 630 C820 560 750 520 760 450 C770 380 850 350 840 280 C830 210 760 180 780 110';
  V.fly = function () {
    var patches = '', seed = 3;
    for (var i = 0; i < 120; i++) {
      seed = (seed * 9301 + 49297) % 233280; var a = seed / 233280;
      seed = (seed * 9301 + 49297) % 233280; var b = seed / 233280;
      var cols = ['#2f4a2c', '#3c5a33', '#4f6b3a', '#6b6a45', '#2a3d28', '#5a5f3c'];
      patches += '<rect x="' + Math.round(a * 1440) + '" y="' + Math.round(b * 1640) + '" width="' + Math.round(60 + a * 140) + '" height="' + Math.round(50 + b * 120) + '" rx="10" fill="' + cols[i % cols.length] + '" opacity=".9" transform="rotate(' + Math.round(a * 40 - 20) + ')"/>';
    }
    var st = function (nm, attr, v, u) { return '<div><span>' + nm + '</span><b ' + attr + '>' + v + '</b><em>' + u + '</em></div>'; };
    return '<div class="sky"></div>' +
      '<div class="cam"><div class="plane" data-plane><svg viewBox="0 0 1500 1700" width="1500" height="1700">' +
        '<rect width="1500" height="1700" fill="#33472f"/>' + patches +
        '<path d="M-20 300 C300 340 500 250 830 300 S1300 380 1520 340" stroke="#24384a" stroke-width="44" fill="none"/>' +
        '<path d="M430 -10 L490 1710 M1010 -10 L950 1710 M-10 700 L1510 640 M-10 1320 L1510 1380 M200 -10 L150 1710 M1300 -10 L1340 1710" stroke="#8b8572" stroke-width="7" fill="none" opacity=".55"/>' +
        '<path class="casing" d="' + FLY + '" data-fc/><path class="route" d="' + FLY + '" data-fr/></svg></div></div>' +
      '<div class="marker"></div>' +
      '<span class="fbtn l">' + I('xmarkB') + '</span><span class="fbtn r">' + I('ellipsis') + '</span>' +
      '<div class="hud"><div class="wm"><img src="/logo.svg" alt="">MyVitality</div><h4>Morning Tempo</h4>' +
        '<div class="st">' + st('Distance', 'data-fd', '0.0', 'km') + st('Elevation gain', 'data-fe', '0', 'm') + st('Gradient', 'data-fg', '0', '%') + '</div></div>' +
      '<div class="ctl">' + I('pauseF') + '<div class="sl"><i></i></div><b>1x</b></div>';
  };

  /* Story card composer — WorkoutStoryCard.swift (360×640, shown at 300),
     with a photo picked from the library: the photo fills the card, never
     dimmed, the type sits on it in white with a soft shadow, and the route
     shrinks to a white-edged square (132 pt in the app) */
  V.story = function () {
    var sat = '', seed = 11;
    for (var i = 0; i < 40; i++) {
      seed = (seed * 9301 + 49297) % 233280; var a = seed / 233280;
      seed = (seed * 9301 + 49297) % 233280; var b = seed / 233280;
      sat += '<rect x="' + Math.round(a * 250 - 20) + '" y="' + Math.round(b * 250 - 20) + '" width="' + Math.round(20 + a * 50) + '" height="' + Math.round(16 + b * 40) + '" rx="4" fill="' + ['#2b3d2a', '#3a4c30', '#4a5236', '#26362a', '#55573a'][i % 5] + '" transform="rotate(' + Math.round(b * 30 - 15) + ')"/>';
    }
    var R = 'M80 185 C60 150 62 100 92 78 C122 56 190 58 208 98 C226 138 204 186 160 196 C130 203 108 196 96 188';
    return '<div class="in"><div class="bar"><span class="b">' + I('xmarkB') + '</span>Workout Story<span class="b">' + I('ellipsis') + '</span></div>' +
      '<div class="story st-photo"><div class="tp"><span class="wm"><img src="/logo.svg" alt="">MyVitality</span><span>Nov 28, 2026</span></div>' +
        '<div class="map"><svg viewBox="0 0 257 250" preserveAspectRatio="xMidYMid slice"><rect width="257" height="250" fill="#2a3826"/>' + sat +
          '<path d="M0 62 L257 44 M0 172 L257 192 M70 0 L52 250 M192 0 L210 250" stroke="#77715e" stroke-width="3" opacity=".6"/>' +
          '<path class="casing" pathLength="1" d="' + R + '"/><path class="route" pathLength="1" d="' + R + '"/>' +
          '<circle cx="80" cy="185" r="5" fill="#fff" stroke="rgba(0,0,0,.6)" stroke-width="2"/><circle class="end" cx="96" cy="188" r="5" fill="#E8C78A" stroke="rgba(0,0,0,.6)" stroke-width="2"/></svg></div>' +
        '<span class="pill"><span class="rm">' + I('medalF') + '</span>Gold · 5K · 24:31</span>' +
        '<div class="sp">Running</div><div class="nm">Morning Tempo</div><div class="ln"></div>' +
        '<div class="hl"><div><span>Distance</span><b>5.24 km</b></div><div><span>Time</span><b>28:03</b></div><div><span>Avg pace</span><b>5:21 /km</b></div></div></div>' +
      '<div class="btns"><div class="a-btn sec">' + I('camO') + 'Take Photo</div><div class="a-btn sec">' + I('photos') + 'Photo Library</div></div>' +
      '<div class="a-btn">' + I('camO') + 'Instagram Stories</div></div>';
  };

  /* Nutrition — NutritionView.swift (sections 16 apart) */
  V.nutrition = function () {
    var days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (l, i) { return '<div class="n-day' + (i === 5 ? ' s' : '') + '"><span>' + l + '</span><b>' + (23 + i) + '</b></div>'; }).join('');
    var mac = function (nm, c, g, of, w) { return '<div style="--mc:' + c + '"><div class="nm">' + nm + '</div><b>' + num(g) + ' g</b><small>of ' + of + ' g</small><div class="h-bar"><i style="--w:' + w + '%"></i></div></div>'; };
    var food = function (nm, sub) { return '<div class="n-food"><div class="a-sp"><b>' + nm + '</b><span class="a-cap">' + sub + '</span></div><span class="more">' + I('ellipsis') + '</span></div>'; };
    var meal = function (ic, nm, kc, body) {
      return '<div class="a-card n-meal"><div class="hd"><span class="a-h">' + I(ic) + nm + '</span><span class="a-cap">' + kc + '</span><span class="add">' + I('plusB') + '</span></div>' + body + '</div>';
    };
    return '<div class="a-scroll">' + head('Nutrition', '', ['target'], 1) +
      '<div class="n-date">' + I('cal') + '<b>Today</b>' + I('chevD') + '</div><div class="n-days">' + days + '</div>' +
      '<div class="a-card a-hero n-cal"><div class="tp"><span class="a-h">' + I('flameO') + 'Calories</span><b>Edit goals</b></div>' +
        '<div class="k"><span class="a-metric">' + num(1640) + ' kcal</span><span class="of">of 2,300 kcal</span></div><div class="h-bar"><i style="--w:71%"></i></div><div class="dv"></div>' +
        '<div class="n-macros">' + mac('Protein', '#5EEAD4', 92, 140, 66) + mac('Carbs', '#F2B54B', 180, 260, 69) + mac('Fat', '#E9A8FA', 48, 75, 64) + '</div></div>' +
      '<div class="a-card n-water"><span class="a-h">' + I('dropO') + 'Water</span><div class="v"><span class="a-t2"><span data-water>1,250</span> ml</span><span class="a-sm">of 2,500 ml</span></div>' +
        '<div class="h-bar"><i data-wbar style="--w:50%"></i></div><div class="n-wbtns"><span>−250</span><span data-wadd>+250</span><span>+500</span><span>Custom</span></div></div>' +
      sec('book', 'Food diary') +
      '<div class="a-card flush">' + frow('chart', 'Weekly overview') + '</div>' +
      meal('sunrise', 'Breakfast', '340 kcal', food('Greek yogurt with berries', '1 bowl · 210 kcal') + food('Oat milk latte', '1 cup · 130 kcal') + '<div class="n-save">Save as a meal</div>') +
      meal('sun', 'Lunch', '620 kcal', food('Chicken rice bowl', '1 bowl · 620 kcal') + '<div class="n-save">Save as a meal</div>') +
      meal('moonStars', 'Dinner', '0 kcal', '<div class="n-again"><b>' + I('undo') + 'Add yesterday’s dinner</b><span class="a-cap">Salmon fillet, roasted potatoes, green salad</span></div>') +
      meal('carrotO', 'Snack', '0 kcal', '') +
      '</div>';
  };

  /* Add food — NutritionFoodPicker.swift, a sheet over Nutrition. With no
     query it offers the four ways and recent foods; from two letters on only
     the results show. */
  V.add = function () {
    var res = function (k, nm, br, kc) { return '<div class="n-res" style="--k:' + k + '"><div class="a-sp"><b>' + nm + I('sealF') + '</b><span class="a-cap">' + br + '</span></div><span class="kc">' + kc + ' kcal</span><span class="pl"' + (k === 0 ? ' data-pick' : '') + '>' + I('plusB') + '</span></div>'; };
    var recent = function (nm, sub) { return '<div class="n-res"><div class="a-sp"><b>' + nm + '</b><span class="a-cap">' + sub + '</span></div><span class="pl">' + I('plusB') + '</span></div>'; };
    return '<div class="sh q" data-sheet><div class="bar"><span class="cn">Cancel</span><b>Add to lunch</b><span class="cn" style="visibility:hidden">Cancel</span></div>' +
      '<div class="n-search">' + I('searchO') + '<span class="ph">Search foods and brands</span><span class="typed" data-type="greek yogurt">greek yogurt</span><span class="caret"></span><span class="clr">' + I('xcF') + '</span></div>' +
      '<div class="n-ways"><div class="n-tiles"><div class="n-tile">' + I('camF') + 'Photo of the food</div><div class="n-tile">' + I('docScan') + 'Photo of the label</div>' +
        '<div class="n-tile">' + I('barVF') + 'Barcode</div><div class="n-tile">' + I('pencil') + 'Type it in</div></div>' +
        '<div class="a-h">Recent</div><div class="a-card n-list">' + recent('Greek yogurt with berries', '1 bowl · 210 kcal') + recent('Oat milk latte', '1 cup · 130 kcal') + '</div>' +
        '<div class="a-h">Saved foods</div><div class="a-card n-list">' + recent('Overnight oats', '1 jar · 380 kcal') + '</div>' +
        '<div class="a-h">Saved meals</div></div>' +
      '<div class="n-found"><div class="a-card n-list">' +
        res(0, 'Greek Yogurt 0%', 'Fage Total · 170 g', '92') +
        res(1, 'Greek Style Natural', 'Oikos · 150 g', '135') +
        res(2, 'Greek Yoghurt 5%', 'Fage Total · 170 g', '163') +
      '</div><div class="n-link">Can’t find it? Add the product from its label</div></div></div>';
  };

  /* A workout post's map (WorkoutRouteView): a dark map picture drawn from
     OpenStreetMap by tools/build_maps.py, framed on the route as the app
     frames it, with the route on top (white 6 pt under the hydration colour)
     and the place names over both, as Apple Maps draws them */
  /* maps:start */
  var ROUTES = {
    'hyde-park': 'M319 224.5 318.5 223.5 319 222.5 316.5 221.5 314.5 216.5 313 215.5 313.5 214.5 314.5 212.5 312.5 210.5 305 209 286.5 203.5 271.5 199 250.5 191.5 240.5 189.5 234 189.5 235.5 189.5 235 181.5 238.5 180 241.5 176 252 170 252.5 167.5 254.5 166 258.5 157.5 260 157 259.5 154.5 270 130.5 277.5 137 277 134 278.5 133 276.5 128 269.5 129.5 276.5 128 277 129 275.5 122 271 122.5 261 124 261 123.5 259.5 123 259.5 121.5 256.5 117 255 116.5 225.5 121.5 175.5 129.5 147 136 119.5 142.5 86.5 146.5 86 144.5 83 145 83 141 84.5 141 83 141 83 145 86 145 89 157.5 102 204.5 99 205.5 89.5 225.5 95 228 105.5 231 110.5 231 118.5 233.5 119 232.5 120.5 232 122 230.5 123.5 229.5 131.5 228 147.5 225 147.5 228 150 227.5 150 230 155 229.5 154.5 227 156.5 226.5 156 222.5 160 222.5 169 218.5 171.5 213.5 172.5 213 179 216.5 184 216 203 216 203.5 209 202.5 207 201 204.5 201 201.5 202.5 202.5 206 203 210 205.5 217.5 206.5 222 205 231.5 206 250 211 255.5 211.5 262.5 211.5 263 213 264.5 213 264 214.5 275 215 275.5 217.5 295.5 218.5 296 220.5 304 219 305.5 220 307.5 219.5 307.5 220 307 220.5 308.5 220 312 218.5 314.5 216.5 316.5 221.5 319 222.5 318.5 223.5 319 224.5',
    'richmond-park': 'M148.5 91.5 147.5 90.5 147 92 148 94 149.5 95 163.5 99 176.5 101.5 182.5 101.5 188.5 101 192.5 100 205.5 93 226 86.5 241 84 249.5 83.5 251 84 254 84 262.5 82 277.5 78 284 73.5 285 72.5 288 72 288.5 73 290.5 75 288.5 73 288 72 285.5 72.5 284.5 74 287 77 288.5 79 291 87.5 291.5 91 288 109 289 123.5 288.5 135 287 143 286.5 152 284.5 156 284 158 284 166.5 283.5 170 287.5 171.5 289 173 289 173 289 173.5 290.5 174 289 176 289 177 287 183 286.5 186.5 286.5 192 288 209 289.5 208.5 288 209 286.5 192 286.5 186.5 287 183 289 177 289 176 290.5 174 290.5 174 289 175.5 286.5 175.5 272 185.5 265 191.5 260 196 251 207 240 214.5 232.5 221 227.5 229 211.5 262.5 209 262 205.5 261.5 199.5 263 196.5 264.5 194 267 187.5 274.5 183.5 275.5 182.5 272.5 183 272.5 184 272.5 182.5 272.5 183.5 275.5 175 278 174.5 266.5 170 250.5 169 240.5 168 238 163 235 146 227.5 141.5 225 138 222.5 126.5 212 123.5 210 117 207.5 110.5 207 110.5 200.5 111.5 193.5 116.5 176.5 119 171 120 159.5 123.5 145 123.5 140.5 125.5 134.5 126 127 125 123.5 124.5 117.5 126 116.5 130.5 115.5 135.5 116 138 115.5 139 115 147 102.5 147.5 100 148 94 147 92 147.5 90.5 148.5 91.5'
  };
  /* maps:end */
  var postMap = function (name) {
    return '<img class="so-map" src="/assets/maps/' + name + '.svg" alt="" loading="lazy" decoding="async">' +
      '<svg viewBox="0 0 402 350" aria-hidden="true"><path class="rt-casing" d="' + ROUTES[name] + '"/><path class="rt" d="' + ROUTES[name] + '"/></svg>' +
      '<img class="so-map" src="/assets/maps/' + name + '-names.svg" alt="" loading="lazy" decoding="async">';
  };

  /* Social — SocialView.swift, SocialPostView.swift */
  V.social = function () {
    var st = function (ini, nm, seen) { return '<div class="so-st' + (seen ? ' seen' : '') + '"><div class="rg"><i>' + ini + '</i></div>' + nm + '</div>'; };
    var post = function (ini, nm, where, route, wk, ic, tint, cap, likes, cm, live) {
      return '<div class="so-post"><div class="hd"><span class="a-ava">' + ini + '</span><div class="a-sp"><b>' + nm + '</b><span class="a-cap">' + where + '</span></div><span class="mo">' + I('ellipsis') + '</span></div>' +
        '<div class="so-media"' + (live ? ' data-like' : '') + '>' + postMap(route) + '<span class="so-heart">' + I('heartF') + '</span></div>' +
        '<div class="so-acts"><span class="lk">' + I('heartO') + '<b data-likes>' + likes + '</b></span><span>' + I('bubble') + '<b>' + cm + '</b></span><span>' + I('shareO') + '</span><span class="bm">' + I('bookmark') + '</span></div>' +
        '<div class="so-wk"><span class="a-tile" style="color:' + tint + '">' + I(ic) + '</span><div><b>' + wk[0] + '</b><span class="a-sm">' + wk[1] + '</span></div></div>' +
        '<div class="so-cap">' + cap + '</div><div class="so-more">View all ' + cm + ' comments</div></div>';
    };
    var r1 = 'hyde-park', r2 = 'richmond-park';
    var dm = '<span class="a-hbtn dm">' + I('planeF') + '<i></i></span>';
    return '<div class="a-scroll">' + head('Social', '', [dm, 'trophy', 'searchO', 'plusO']) +
      '<div class="so-stories"><div class="so-st"><span class="plus">' + I('plusO') + '</span>Add story</div><div class="so-st"><span class="grp">' + I('p2O') + '</span>Groups</div>' +
        st('MC', 'maya.runs') + st('JO', 'jonas') + st('SA', 'sara.k', 1) + '</div>' +
      post('MC', 'maya.runs', 'Hyde Park · 2 hours ago', r1, ['Morning Run', '8.40 km · 42:15'], 'run', 'var(--a-training)', 'Negative splits for the first time this year', 128, 12, 1) +
      post('JO', 'jonas', 'Richmond Park · 5 hours ago', r2, ['Sunday Loop', '24.60 km · 58:10'], 'ride', 'var(--a-hydration)', 'Hills felt easier today', 64, 5) +
      '</div>';
  };

  /* Challenges — Social/ChallengesView.swift, pushed from Social: the badge
     entry (consistency level, this week, the warning, latest medals), the two
     ways to start, a running challenge, goal ideas. */
  V.badges = function () {
    var member = function (ini, nm, prog, add, claps, mine) {
      return '<div class="b-mem"><span class="a-ava">' + ini + '</span><div class="a-sp"><b>' + nm + '</b><span class="a-cap">' + prog + '</span>' + (add ? '<span class="a-cap ac">' + add + '</span>' : '') + '</div>' +
        '<span class="clap' + (mine ? ' on' : '') + '">' + I('clap') + claps + '</span></div>';
    };
    var idea = function (ic, tint, len, v, u, t, sp) {
      return '<div class="b-idea" style="--it:' + tint + '"><div class="a-row"><span class="ic">' + I(ic) + '</span><span class="a-sp"></span><span class="len">' + len + '</span></div>' +
        '<div class="v">' + v + unit(u) + '</div><b>' + t + '</b><span class="a-cap">' + sp + '</span></div>';
    };
    return nav('Challenges') + '<div class="a-scroll">' +
      '<div class="a-card b-entry"><div class="tp">' + medal('silver', 'hex', '4', 54, -1) + '<div class="a-sp"><span class="a-cap">Badges</span><b>Level 4</b><span class="wk">2 of 3 workouts this week</span></div>' + chev + '</div>' +
        '<div class="a-cap">Week ends Sunday 11:59 PM</div>' +
        '<div class="b-warn">' + I('warnF') + 'Miss this week and you drop to Level 3.</div>' +
        '<div class="b-shelf">' + medal('gold', 'circle', '5K', 37, 3) + medal('silver', 'diamond', 'mapF', 37, 2) + medal('bronze', 'seal', 'sealF', 37, 1) + '<span class="a-sp"></span><span class="a-cap">View badges</span></div></div>' +
      '<div class="b-opts"><div class="a-btn">' + I('target') + 'Set a custom goal</div><div class="a-btn sec">' + I('flag') + 'Challenge a friend</div></div>' +
      '<div class="a-card b-ch"><div class="a-row" style="align-items:flex-start"><div class="a-sp"><div class="kind">' + I('p2F') + 'Team challenge</div><div class="ttl">November 30K</div><div class="a-cap">Running · Distance</div></div><span class="a-cap">2 days</span></div>' +
        '<div class="pr">' + num(18.4, 1) + ' / 30 km</div><div class="h-bar acc"><i style="--w:61%"></i></div>' +
        member('AL', 'You', '7.6 km', 'Running · +5.2 km', 3, 0) + member('MC', 'maya.runs', '6.4 km', 'Running · +8.4 km', 5, 1) + member('JO', 'jonas', '4.4 km', '', 2, 0) + '</div>' +
      '<div class="b-ideas"><div class="a-t2">Goal ideas</div><div class="a-sm">Pick one to start. You can change every number before it begins.</div>' +
        '<div class="grp"><b>Quick</b><span class="a-cap">1 to 3 days</span></div>' +
        '<div class="strip">' + idea('mixed', 'var(--a-accent)', '1 day', 1, 'workouts', 'Move today', 'Any sport') + idea('timer', 'var(--a-hydration)', '1 day', 30, 'min', 'Lunch break', 'Any sport') + idea('mapO', 'var(--a-liked)', '1 day', 15, 'km', 'Big day out', 'Any sport') + '</div></div>' +
      '</div>';
  };

  /* Health — HealthView.swift, HealthBodySection.swift (spacing 12) */
  var muscleFig = function () {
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
    return '<svg class="he-fig" viewBox="0 0 150 300">' +
      '<path class="sk" d="M75 6a15 15 0 1 1 0 30a15 15 0 1 1 0-30zM67 36h16v10l26 8c6 2 9 7 10 13l6 62 4 40h-9l-8-38-5-30-4 28 3 30 4 60-3 66h-12l-6-60-6-50-6 50-6 60H52l-3-66 4-60 3-30-4-28-5 30-8 38h-9l4-40 6-62c1-6 4-11 10-13l26-8z"/>' +
      mus.map(function (m) {
        var t = m[5] ? ' t' : '', st = m[5] ? ' style="--s:' + m[6] + '%;--k:' + (k++) + '"' : '';
        return m[0] === 'e' ? '<ellipse class="mu' + t + '"' + st + ' cx="' + m[1] + '" cy="' + m[2] + '" rx="' + m[3] + '" ry="' + m[4] + '"/>' : '<rect class="mu' + t + '"' + st + ' x="' + m[1] + '" y="' + m[2] + '" width="' + m[3] + '" height="' + m[4] + '" rx="5"/>';
      }).join('') + '</svg>';
  };
  var sleepCard = function (more) {
    return '<div class="a-card a-hero he-sleep"><div class="a-sp"><span class="a-h">' + I('moonStars') + 'Sleep</span><div class="v">7h 24m</div><div class="a-cap">Nov 28, 2026</div><div class="a-sm">Good</div></div>' +
      ring(70, 5, '#C4B5FD', .82, '<b>' + num(82) + '</b>', 'rgba(255,255,255,.18)') + (more ? chev : '') + '</div>';
  };
  V.health = function () {
    var browse = function (ic, t, sub) { return '<div class="a-card he-row"><span class="bx">' + I(ic) + '</span><div class="a-sp"><b>' + t + '</b><span class="a-cap">' + sub + '</span></div>' + chev + '</div>'; };
    var daily = function (ic, nm, v, u) { return '<div class="a-card he-day"><span class="ic">' + I(ic) + '</span><div class="a-sm">' + nm + '</div><div class="a-t2">' + v + (u ? unit(u) : '') + '</div></div>'; };
    var vt = function (ic, nm, v, u, usual) {
      return '<div class="a-card he-vt"><div class="tp">' + I(ic) + chev + '</div><b>' + nm + '</b><div class="a-metric">' + v + unit(u) + '</div>' +
        '<div class="a-cap">Today</div><div class="a-cap he-in">' + I('checkC') + 'In range</div><div class="a-cap">Usual ' + usual + '</div></div>';
    };
    var wpts = [], wv = [72.6, 72.9, 72.4, 72.5, 72.1, 72.3, 71.9, 72.0, 71.8, 71.6, 71.9, 71.5, 71.4];
    wv.forEach(function (v, i) { wpts.push([8 + i * (306 / 12), 10 + (73.2 - v) / 2 * 100]); });
    var wline = smooth(wpts);
    return '<div class="a-scroll">' + head('Health', '', ['refresh'], 1) +
      sec('ecgRect', 'MyVitality scores') +
      '<div class="a-card he-rec"><div class="a-sp"><span class="a-h">' + I('battery') + 'Recovery</span><div class="v">' + num(78) + unit('/100') + '</div>' + stat('checkC', 'Good', 'var(--a-accent)') + '<div class="a-cap">MyVitality estimate</div></div>' + chev + '</div>' +
      sleepCard(1) +
      browse('ecg', 'ECG', 'Sinus rhythm · Nov 28, 2026 at 8:12 AM') +
      browse('lungs', 'VO₂ max', '45.3 mL/kg/min') +
      sec('stand', 'Body') +
      '<div class="a-card he-mus"><div class="a-row" style="align-items:flex-start"><div class="a-sp"><div class="a-h">Muscles trained</div><div class="a-cap">Strength sets, last 7 days</div></div><span class="rb">' + I('flip') + '</span></div>' +
        '<div class="he-body">' + muscleFig() + '</div>' +
        '<div class="he-tags"><span class="a-tag">Chest · 12 sets</span><span class="a-tag">Quads · 10 sets</span><span class="a-tag">Shoulders · 8 sets</span><span class="a-tag">Biceps · 6 sets</span><span class="a-tag">Abs · 4 sets</span></div></div>' +
      '<div class="a-card he-wt"><div class="a-row"><span class="a-h a-sp">Weight</span><span class="rb">' + I('plusB') + '</span></div>' +
        '<div class="v">' + num(71.4, 1) + unit('kg') + '</div><div class="a-cap">Nov 28, 2026</div><div class="a-sm">Down 1.2 kg since Oct 31</div>' +
        seg('30 days', '90 days', 0) +
        '<svg class="he-wchart" viewBox="0 0 322 120"><line x1="0" x2="322" y1="10" y2="10"/><line x1="0" x2="322" y1="60" y2="60"/><line x1="0" x2="322" y1="110" y2="110"/>' +
          '<path class="ln" pathLength="1" d="' + wline + '"/><circle cx="' + wpts[12][0].toFixed(1) + '" cy="' + wpts[12][1].toFixed(1) + '" r="4"/></svg></div>' +
      sec('walk', 'Daily activity') +
      '<div class="he-grid">' + daily('steps', 'Steps', num(8412)) + daily('flameO', 'Active energy', num(412), 'kcal') + daily('walk', 'Walking + running distance', num(6.1, 1), 'km') +
        daily('run', 'Exercise minutes', num(46), 'min') + daily('dropO', 'Water', '1.25', 'L') + daily('sun', 'Time in daylight', num(38), 'min') + '</div>' +
      sec('ecg', 'Latest vitals') +
      '<div class="he-grid">' + vt('heartO', 'Resting heart rate', 52, 'bpm', '50–56 bpm') + vt('ecg', 'Heart rate variability', 61, 'ms', '52–68 ms') +
        vt('lungs', 'Breathing rate', 15, '/min', '14–16 /min') + vt('dropO', 'Blood oxygen', 97, '%', '95–99 %') + vt('thermo', 'Wrist temperature', '36.5', '°C', '36.2–36.7 °C') + '</div>' +
      '</div>';
  };

  /* Sleep — HealthSleepView.swift: the night, tonight's need, stages, score */
  V.sleep = function () {
    var ST = [['Awake', 'var(--a-st-awake)'], ['REM', 'var(--a-st-rem)'], ['Core', 'var(--a-st-core)'], ['Deep', 'var(--a-st-deep)']];
    var segs = [[2,0,18],[3,18,62],[2,62,110],[1,110,128],[2,128,170],[3,170,212],[2,212,250],[0,250,256],[1,256,288],[2,288,330],[3,330,348],[2,348,380],[1,380,412],[0,412,418],[2,418,436],[1,436,456],[0,456,462]];
    var mins = [0, 0, 0, 0], k = 0;
    segs.forEach(function (s) { mins[s[0]] += s[2] - s[1]; });
    var hm = function (m) { return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'; };
    var lanes = ST.map(function (st, i) {
      return '<div class="sl-lane">' + segs.filter(function (s) { return s[0] === i; }).map(function (s) {
        return '<i style="--k:' + (k++) + ';left:' + (s[1] / 462 * 100).toFixed(2) + '%;width:' + ((s[2] - s[1]) / 462 * 100).toFixed(2) + '%;background:' + st[1] + '"></i>';
      }).join('') + '</div>';
    }).join('');
    var part = function (nm, v) { return '<div class="sl-part"><span class="a-sm">' + nm + '</span><span class="a-cap">' + v + '/100</span><div class="h-bar"><i style="--w:' + v + '%"></i></div></div>'; };
    var kv = function (a, b) { return '<div class="sl-kv"><span>' + a + '</span><span>' + b + '</span></div>'; };
    return nav('Sleep') + '<div class="a-scroll">' +
      '<div class="sl-night">Saturday, November 28, 2026' + I('chevUD') + '</div>' +
      sleepCard(0) +
      '<div class="a-card"><div class="a-h">Tonight’s sleep need</div><div class="a-t2 sl-need">8h 5m</div>' + kv('Baseline', '7h 30m') + kv('Training', '20m') + kv('Recent shortfall', '15m') + '</div>' +
      '<div class="a-card"><div class="a-h">Sleep stages</div><div class="sl-times"><div><span class="a-cap">In bed</span><b>11:06 PM</b></div><div><span class="a-cap">Out of bed</span><b>6:48 AM</b></div></div>' +
        '<div class="sl-lanes">' + lanes + '</div><div class="sl-legend">' + ST.map(function (s, i) { return '<div><i style="background:' + s[1] + '"></i><span class="a-sp">' + s[0] + '</span>' + hm(mins[i]) + '</div>'; }).join('') + '</div></div>' +
      '<div class="a-card sl-score"><div class="a-h">Score breakdown</div><div class="a-sm">Sleep need: 8h 5m</div>' +
        part('Sleep duration', 88) + part('Efficiency', 94) + part('Deep sleep', 81) + part('REM sleep', 85) + part('Consistency', 72) + part('Restfulness', 76) + '</div>' +
      '</div>';
  };

  /* Recovery — RecoveryHealthView.swift: today, what makes it, 14 days */
  V.recovery = function () {
    var vals = [62, 70, 58, 81, 76, 66, 59, 72, 85, 74, 63, 69, 80, 78];
    var W = 290, H = 160, pts = vals.map(function (v, i) { return [6 + i * (W - 12) / 13, 8 + (100 - v) / 100 * (H - 16)]; });
    var line = smooth(pts), last = pts[13];
    var area = line + 'L' + last[0].toFixed(1) + ' ' + H + 'L' + pts[0][0].toFixed(1) + ' ' + H + 'Z';
    var part = function (t, v, det, c) { return '<div class="rc-part"><div class="a-row"><b class="a-sp">' + t + '</b><span class="a-cap">' + v + '/100</span></div><div class="a-sm">' + det + '</div><div class="h-bar" style="--bc:' + c + '"><i style="--w:' + v + '%"></i></div></div>'; };
    return nav('Recovery') + '<div class="a-scroll">' +
      '<div class="a-card a-hero rc-sum"><div class="a-sp"><span class="a-h">' + I('battery') + 'Recovery</span><div class="v">' + num(78) + '<small>of 100</small></div><div class="a-sm">Good</div><div class="a-cap">MyVitality estimate · today</div></div>' +
        ring(70, 5, 'var(--a-accent)', .78, '<b>' + num(78) + '</b>', 'rgba(255,255,255,.18)') + '</div>' +
      '<div class="a-card"><div class="a-h">Score breakdown</div>' +
        part('Sleep', 82, 'Last night’s sleep score', 'var(--a-sleep)') +
        part('Heart rate variability', 74, '61 ms today · 5% above your average of 58', 'var(--a-hydration)') +
        part('Resting heart rate', 76, '52 bpm today · 4% below your average of 54', 'var(--a-hydration)') + '</div>' +
      '<div class="a-card rc-trend"><div class="a-row"><span class="a-h a-sp">Last 14 days</span><span class="a-cap">Average 71</span></div>' +
        '<div class="rd"><span class="a-t2">78</span> <span class="a-sm">of 100</span><div class="a-cap">Today</div></div>' +
        '<div class="rc-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><linearGradient id="mvRcA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a-hydration)" stop-opacity=".3"/><stop offset="1" stop-color="var(--a-hydration)" stop-opacity=".02"/></linearGradient></defs>' +
          [8, 8 + (H - 16) / 2, H - 8].map(function (y) { return '<line x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"/>'; }).join('') +
          '<path class="ar" d="' + area + '"/><path class="ln" pathLength="1" d="' + line + '"/>' +
          '<circle class="halo" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="11"/><circle class="ring" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="6.5"/><circle class="dot" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="4"/></svg>' +
          '<div class="ya"><span>100</span><span>50</span><span>0</span></div></div>' +
        '<div class="xa"><span>Nov 15</span><span>Nov 22</span><span></span></div><div class="a-cap">Drag to read a day</div></div>' +
      '<div class="a-sm">Today is 7 above your two-week average.</div>' +
      '</div>';
  };

  /* Strain — Strain.swift: 0–21, how far to push today, today's workouts,
     the last 14 days */
  V.strain = function () {
    var vals = [8.4, 13.0, 0, 11.6, 14.9, 6.3, 0, 10.1, 13.9, 12.2, 0, 15.5, 11.5, 12.4];
    var labels = ['Nov 15', '', '', 'Nov 18', '', '', 'Nov 21', '', '', 'Nov 24', '', '', 'Nov 27', ''];
    return nav('Strain') + '<div class="a-scroll">' +
      '<div class="a-card a-hero rc-sum st-sum"><div class="a-sp"><span class="a-h">' + I('flameF') + 'Strain</span><div class="v">' + num(12.4, 1) + '<small>of 21</small></div><div class="a-cap">Today</div><div class="a-sm">Moderate</div></div>' +
        ring(84, 6, '#FDBA74', 12.4 / 21, '<b>' + num(12.4, 1) + '</b>', 'rgba(255,255,255,.18)', [14 / 21, 18 / 21]) + '</div>' +
      '<div class="a-card"><div class="a-h">How far to push today</div><div class="st-room"><span class="a-t2">14–18</span>' + unit('strain') + '</div><div class="a-sm">Recovery is 78 (good).</div>' +
        '<div class="st-scale"><i class="rg" style="left:' + (14 / 21 * 100).toFixed(1) + '%;width:' + (4 / 21 * 100).toFixed(1) + '%"></i><i class="mk" style="--x:' + (12.4 / 21 * 100).toFixed(1) + '%"></i></div>' +
        '<div class="st-ends"><span>0</span><span>21</span></div>' +
        '<div class="st-adv">To reach it: about 15 min to 45 min at a steady effort (zone 3), or 10 min to 35 min hard (zone 4).</div></div>' +
      '<div class="a-card"><div class="a-h">Today’s workouts</div><div class="st-wk"><div class="a-row"><b class="a-sp">Morning Tempo</b><span class="a-cap">62% of the load</span></div>' +
        '<div class="a-sm">28 min · avg 152 bpm · zone 4</div><div class="h-bar"><i style="--w:62%"></i></div></div></div>' +
      '<div class="a-card"><div class="a-row"><span class="a-h a-sp">Last 14 days</span><span class="a-cap">7-day average 10.8</span></div>' +
        '<div class="st-chart"><div class="bars">' + vals.map(function (v, k) { return '<span><i style="--h:' + (v / 21 * 100).toFixed(1) + '%;--k:' + k + '"' + (k === 13 ? ' class="on"' : '') + '></i></span>'; }).join('') + '</div>' +
          '<div class="ya"><span>21</span><span>14</span><span>7</span><span>0</span></div></div>' +
        '<div class="xa">' + labels.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>' +
        '<div class="a-cap">Tap a day to see its workouts.</div></div>' +
      '</div>';
  };

  /* Messages — MessagesViews.swift: a conversation with someone you follow.
     The app polls for new messages; there is no typing indicator. */
  V.chat = function () {
    var b = function (mine, t, k) { return '<div class="ch-b' + (mine ? ' me' : '') + '" style="--k:' + k + '">' + t + '</div>'; };
    return nav('jonas', 'ellipsis') + '<div class="ch">' +
      '<div class="ch-list"><div class="ch-day">Saturday, Nov 28</div>' +
        b(0, 'Saw your tempo run. 5:21 a km?', 0) + b(1, 'Negative splits too. Legs felt great', 1) +
        b(0, 'Sunday loop again? 8am at the gate', 2) + b(1, 'I’m in. Bringing Sara', 3) +
        '<div class="ch-b me ch-new" data-new>See you there</div></div>' +
      '<div class="ch-bar"><span class="ch-in"><span class="ph" data-ph>Message</span><span class="tx" data-tx></span></span><span class="ch-send" data-send>' + I('arrowUp') + '</span></div></div>';
  };

  /* Maps — MapsView.swift: search, filter chips, the map with a route
     picked, the nearby list */
  V.maps = function () {
    var balloon = function (x, y, ic, seg, k) {
      return '<span class="mp-pin' + (seg ? ' seg' : '') + '" style="left:' + x + 'px;top:' + y + 'px;--k:' + k + '"><svg viewBox="0 0 30 40"><path d="M15 39c-1-4.6-4-7.3-7.4-10.6A13 13 0 1 1 22.4 28.4C19 31.7 16 34.4 15 39z"/></svg><span class="g">' + I(ic) + '</span></span>';
    };
    var card = function (ic, nm, sub, sel) {
      return '<div class="a-card mp-card"><span class="a-tile">' + I(ic) + '</span><div class="a-sp"><div class="a-h">' + nm + '</div><div class="a-cap">' + sub + '</div></div><span class="ck">' + I(sel ? 'check' : 'chevR') + '</span></div>';
    };
    var chip = function (t, ic, on) { return '<span class="mp-chip' + (on ? ' on' : '') + '">' + I(ic) + t + '</span>'; };
    return '<div class="a-scroll mp">' +
      '<div class="mp-top"><div class="mp-search"><span class="b">' + I('mixed') + '</span><span class="a-sp">Search routes or places</span><span class="b">' + I('bookmark') + '</span></div>' +
        '<div class="mp-chips">' + chip('Routes', 'chevD', 1) + chip('Length', 'ruler') + chip('Difficulty', 'mountain') + chip('Sort', 'sort') + chip('Search this area', 'refresh') + '</div></div>' +
      '<div class="mp-map">' + cityMap(402, 470, '<path class="rt-casing" d="' + LOOP + '"/><path class="rt" pathLength="1" d="' + LOOP + '"/>') +
        balloon(70, 96, 'run', 0, 0) + balloon(334, 70, 'ride', 0, 1) + balloon(250, 400, 'walk', 0, 2) + balloon(56, 346, 'run', 1, 3) + balloon(360, 262, 'ride', 1, 4) +
        '<span class="mp-loop" style="left:150px;top:300px">' + I('refresh') + '</span>' +
        '<div class="mp-ctl"><span>' + I('layers') + '</span><span>' + I('locF') + '</span><span>' + I('xmarkB') + '</span></div>' +
        '<span class="mp-go">' + I('arrowUR') + 'View details</span></div>' +
      '<div class="mp-res"><div class="a-row mp-rh"><span class="a-h">' + I('list') + '12 Routes</span><span class="a-sp"></span><span class="rf">' + I('refresh') + '</span></div>' +
        '<div class="mp-cards">' + card('run', 'Park Loop', '5.2 km · 64 m · Easy', 1) + card('ride', 'River Path', '12.8 km · 40 m · Moderate', 0) + '</div></div>' +
      '</div>';
  };

  /* Profile — ProfileView.swift, ProfileBadgeShelf.swift */
  V.profile = function () {
    var photo = function (bg, hills) { return '<i class="ph" style="background:' + bg + '"><svg viewBox="0 0 134 178" preserveAspectRatio="none"><path d="' + hills + '" fill="rgba(0,0,0,.28)"/></svg></i>'; };
    var wk = function (ic, t) { return '<i class="wk">' + I(ic) + '<span>' + t + '</span></i>'; };
    var tiles = photo('linear-gradient(#F6C28B, #E07A5F 60%, #8E5B6B)', 'M0 130 C30 110 50 120 70 105 S110 95 134 112 V178 H0Z') +
      wk('run', 'Morning Tempo') +
      photo('linear-gradient(#9CC9E0, #CFE3D2 58%, #6E9A63)', 'M0 120 C25 100 45 112 66 96 S112 104 134 90 V178 H0Z') +
      wk('lift', 'Pull day') +
      photo('linear-gradient(#20344A, #4B6178 65%, #2B3440)', 'M0 140 L18 118 L34 132 L56 104 L78 128 L98 110 L134 136 V178 H0Z') +
      wk('ride', 'Hills felt easier today');
    var tab = function (ic, t, on) { return '<span' + (on ? ' class="s"' : '') + '><i>' + I(ic) + '</i>' + t + '</span>'; };
    return '<div class="a-scroll">' +
      '<div class="pr-top">@maya.runs<span class="a-glass">' + I('gear') + '</span></div>' +
      '<div class="pr-id"><span class="ring"><span class="a-ava">MC</span></span><div class="pr-stats"><div><b>48</b><span class="a-cap">Posts</span></div><div><b>1,204</b><span class="a-cap">Followers</span></div><div><b>310</b><span class="a-cap">Following</span></div></div></div>' +
      '<div class="pr-who"><div class="pr-name">Maya Chen <span class="pr-pill">Marathoner</span></div><div class="pr-bio">Running before work. London.</div></div>' +
      '<div class="pr-edit">Edit profile</div>' +
      '<div class="pr-shelfw"><div class="pr-cons">' + I('flameF') + 'Consistency · Level 4</div><div class="pr-shelf">' +
        '<div>' + medal('gold', 'circle', '5K', 48, 3) + '<span>5K</span></div><div>' + medal('silver', 'diamond', 'mapF', 48, 2) + '<span>Distance</span></div><div>' + medal('gold', 'seal', 'sealF', 48, 3) + '<span>Regular</span></div></div>' +
        '<div class="a-card pr-row"><span class="bx">' + I('medalO') + '</span><div class="a-sp"><div class="a-h">Badges</div><div class="a-cap">Your collection and profile showcase</div></div>' + chev + '</div></div>' +
      '<div class="pr-tabs">' + tab('gridF', 'Posts', 1) + tab('run', 'Workouts') + tab('medalO', 'Records') + tab('personSq', 'Tagged') + '</div>' +
      '<div class="pr-grid">' + tiles + '</div></div>';
  };

  /* ======================================================================
     Live bits, run only while their view shows
     ====================================================================== */
  var LIVE = {};
  /* rAF timestamps can be older than performance.now() when the page is
     throttled, so every clock starts from its own first frame. */
  LIVE.record = function (v) {
    var t0 = null, base = 28 * 60 + 3.47, raf;
    var tEl = v.querySelector('[data-t]'), cs = v.querySelector('[data-cs]'), arc = v.querySelector('[data-arc]'), tip = v.querySelector('[data-tip]');
    var km = v.querySelector('[data-km]'), hr = v.querySelector('[data-hr]'), kc = v.querySelector('[data-kc]'), lastHr = 0;
    var frame = function (now) {
      if (t0 === null) t0 = now;
      var s = base + Math.max(0, now - t0) / 1000, sec = Math.floor(s);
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
    var L = path.getTotalLength(), t0 = null, raf, rot = null, DUR = 10000;
    path.style.strokeDasharray = cas.style.strokeDasharray = L;
    var frame = function (now) {
      if (t0 === null) t0 = now;
      var p = (Math.max(0, now - t0) % (DUR + 1200)) / DUR; if (p > 1) p = 1;
      var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; e = p * .6 + e * .4;
      var at = e * L, pt = path.getPointAtLength(at), ah = path.getPointAtLength(Math.min(L, at + 40));
      var ang = Math.atan2(ah.y - pt.y, ah.x - pt.x) * 180 / Math.PI, want = -90 - ang;
      rot = rot === null ? want : rot + (want - rot) * .06;
      plane.style.transform = 'rotateX(62deg) rotateZ(' + rot.toFixed(2) + 'deg) translate(' + (-pt.x).toFixed(1) + 'px,' + (-pt.y).toFixed(1) + 'px)';
      path.style.strokeDashoffset = cas.style.strokeDashoffset = (L - at).toFixed(1);
      fd.textContent = (e * 5.2).toFixed(1);
      fe.textContent = Math.round(e * 86);
      fg.textContent = Math.max(0, Math.round(3 + Math.sin(e * 14) * 2));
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
  /* Type a search: the four ways and recent foods give way to the results
     at two letters, then the first result is added */
  LIVE.add = function (v) {
    var sh = v.querySelector('[data-sheet]'), el = v.querySelector('[data-type]'), txt = el.getAttribute('data-type'), i = 0, ts = [];
    var pick = v.querySelector('[data-pick]');
    el.textContent = ''; sh.classList.remove('q', 'typing');
    var step = function () {
      if (i > txt.length) return;
      el.textContent = txt.slice(0, i); sh.classList.toggle('typing', i > 0); sh.classList.toggle('q', i >= 2); i++;
      ts.push(setTimeout(step, 70 + Math.random() * 60));
    };
    ts.push(setTimeout(step, 600));
    ts.push(setTimeout(function () { pick.classList.add('ok'); pick.innerHTML = I('check'); }, 3000));
    return function () { ts.forEach(clearTimeout); pick.classList.remove('ok'); pick.innerHTML = I('plusB'); el.textContent = txt; sh.classList.add('q'); sh.classList.remove('typing'); };
  };
  /* Write a reply in the composer and send it */
  LIVE.chat = function (v) {
    var tx = v.querySelector('[data-tx]'), ph = v.querySelector('[data-ph]'), send = v.querySelector('[data-send]'), nw = v.querySelector('[data-new]');
    var txt = nw.textContent, i = 0, ts = [];
    var reset = function () { tx.textContent = ''; ph.style.display = ''; send.classList.remove('on'); nw.classList.remove('on'); };
    reset();
    var step = function () {
      if (i > txt.length) {
        ts.push(setTimeout(function () { tx.textContent = ''; ph.style.display = ''; send.classList.remove('on'); nw.classList.add('on'); }, 450));
        return;
      }
      tx.textContent = txt.slice(0, i); ph.style.display = i ? 'none' : ''; send.classList.toggle('on', i > 0); i++;
      ts.push(setTimeout(step, 80 + Math.random() * 70));
    };
    ts.push(setTimeout(step, 1400));
    return function () { ts.forEach(clearTimeout); reset(); };
  };

  /* Numbers count up when a view arrives (1 s, as the app's) */
  function countUp(v) {
    [].forEach.call(v.querySelectorAll('[data-n]'), function (el) {
      var to = +el.getAttribute('data-n'), dec = +(el.getAttribute('data-d') || 0), sep = !el.hasAttribute('data-nosep');
      var t0 = null, done = false;
      var tick = function (now) {
        if (done) return;
        if (t0 === null) t0 = now;
        var p = Math.max(0, Math.min(1, (now - t0) / 1000)), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * e, dec, sep);
        if (p < 1) requestAnimationFrame(tick); else done = true;
      };
      requestAnimationFrame(tick);
      /* a throttled page may stop drawing frames: never leave a number short */
      setTimeout(function () { if (!done) { done = true; el.textContent = fmt(to, dec, sep); } }, 1400);
    });
  }

  /* ======================================================================
     Phone: render + navigation
     ====================================================================== */
  var status = '<div class="a-status"><span>9:41</span><span class="ic">' +
    '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>' +
    '<svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.2 6.6a6.8 6.8 0 0 1 9.6 0l-1.4 1.4a4.8 4.8 0 0 0-6.8 0zM.8 4.2a10.2 10.2 0 0 1 14.4 0l-1.4 1.4a8.2 8.2 0 0 0-11.6 0z" fill="currentColor"/></svg>' +
    '<svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45"/></svg></span></div>';
  /* GlassTabBarView: outline symbol, `.fill` when selected; the avatar gets a
     1.5 pt ring on its edge */
  var tabIcons = [['gridO', 'gridF'], ['swO', 'swF'], ['carrotO', 'carrotF'], ['p2O', 'p2F'], ['heartO', 'heartF'], ['mapO', 'mapF']];
  var tabbar = '<div class="a-tabbar"><span class="a-lens"></span>' + tabIcons.map(function (n) {
    return '<span class="a-tab"><span class="o">' + I(n[0]) + '</span><span class="f">' + I(n[1]) + '</span></span>';
  }).join('') + '<span class="a-tab"><span class="ava">MC</span></span></div>';

  var CLS = { record: 'rec', fly: 'fly', story: 'story-v', add: 'sheet-v', social: 'so-v', chat: 'ch-v', maps: 'mp-v', home: 'gap16', nutrition: 'gap16', profile: 'pr-v' };

  function renderPhone(el) {
    var keys = el.getAttribute('data-phone').split(',');
    var views = keys.map(function (k) {
      var cls = (CLS[k] || '') + (COVER[k] ? '' : ' tabbed') + (PUSH[k] ? ' pushed' : '');
      return '<div class="a-view ' + cls + '" data-v="' + k + '">' + V[k]() + '</div>';
    }).join('');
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
      var max = Math.max(0, s.offsetHeight - v.clientHeight);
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
  /* The home page draws medals and icons with the same code */
  window.mvParts = { medal: medal, icon: I, ring: ring };
})();
