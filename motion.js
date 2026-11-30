/* MyVitality — scroll motion. Loaded by app.js once the page has settled
 * (after load, the boot screen and the first translation pass), right
 * after GSAP + ScrollTrigger and, on hover + fine pointer devices, Lenis.
 * Never loaded under reduced motion.
 *
 * - Section headings rise line by line out of a mask, once, on entering;
 *   the text beside them follows.
 * - Phones open from the bottom (clip-path) while the screen settles from
 *   1.15x to 1x.
 * - Desktop: Lenis smooth scroll. Touch keeps native scrolling.
 *
 * Only things still below the fold when this runs are prepared (hidden),
 * so nothing on screen blinks out, and without JS or GSAP nothing is
 * hidden at all. Transforms and clip-path only (no layout shift); a
 * heading is split into lines only while it waits, and restored after. */
(function () {
  'use strict';
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var d = document;
  var nav = d.querySelector('.site-nav');
  var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight; };
  var all = function (sel, ctx) { return [].slice.call((ctx || d).querySelectorAll(sel)); };

  /* ── Smooth scroll (desktop) ── */
  if (window.Lenis && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var lenis = new window.Lenis({ allowNestedScroll: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.mvLenis = lenis; /* app.js stops it while the menu is open */
    /* In-page links glide too, and land below the sticky header. The skip
     * link keeps its native jump, which also moves keyboard focus. */
    d.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
      if (!a || a.classList.contains('skip-link') || a.pathname !== location.pathname || a.hash.length < 2) return;
      var target = d.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -((nav && nav.offsetHeight) || 0) - 12 });
      if (a.hash !== location.hash) history.pushState(null, '', a.hash);
    });
  }

  /* ── Headings: split into masked lines while waiting ── */
  var SPACE = /([ \t\n\r\f]+)/; /* not \s: a no-break space must stay inside its word */

  function split(h) {
    var orig = [].slice.call(h.childNodes);
    var work = h.cloneNode(true), words = [], spaced = false;
    (function wrap(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.textContent.split(SPACE).forEach(function (p) {
            if (!p) return;
            if (SPACE.test(p)) { frag.appendChild(d.createTextNode(' ')); spaced = true; return; }
            var w = d.createElement('span');
            w.textContent = p;
            w._mvSpaced = spaced; /* was there a space before it? */
            spaced = false;
            frag.appendChild(w);
            words.push(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') {
          wrap(c);
        }
      });
    })(work);
    if (!words.length) return false;
    h.replaceChildren.apply(h, [].slice.call(work.childNodes));

    /* Group the words by the line they landed on */
    var lines = [], top = null;
    words.forEach(function (w) {
      var t = w.offsetTop;
      if (top === null || t > top + 2) { lines.push([]); top = t; }
      lines[lines.length - 1].push(w);
    });

    /* Rebuild: each line a mask holding its words, each word wrapped in
     * shallow copies of its inline ancestors (e.g. the grey .grad span) */
    var built = lines.map(function (line, n) {
      var mask = d.createElement('span'), inner = d.createElement('span');
      mask.className = 'mv-line'; inner.className = 'mv-line-in';
      mask.appendChild(inner);
      var prevChain = null, prevLeaf = null;
      line.forEach(function (w, i) {
        var chain = [];
        for (var p = w.parentNode; p && p !== h; p = p.parentNode) chain.unshift(p);
        var same = prevChain && chain.length === prevChain.length &&
          chain.every(function (el, k) { return el === prevChain[k]; });
        var gap = i && w._mvSpaced ? ' ' : '';
        if (same) {
          prevLeaf.appendChild(d.createTextNode(gap + w.textContent));
        } else {
          if (gap) inner.appendChild(d.createTextNode(gap));
          var parent = inner;
          chain.forEach(function (el) { var c = el.cloneNode(false); parent.appendChild(c); parent = c; });
          parent.appendChild(d.createTextNode(w.textContent));
          prevChain = chain; prevLeaf = parent;
        }
      });
      /* keep the space at the line break (it collapses there), so the
       * heading's text reads the same while split */
      var next = lines[n + 1];
      if (next && next[0]._mvSpaced) inner.appendChild(d.createTextNode(' '));
      return mask;
    });
    h.replaceChildren.apply(h, built);
    h._mvOrig = orig;
    gsap.set(all('.mv-line-in', h), { yPercent: 135 }); /* clear of the mask, accents included */
    return true;
  }

  function unsplit(h) {
    /* if i18n.js replaced the heading meanwhile, its new content stays */
    if (h._mvOrig && h.querySelector('.mv-line')) h.replaceChildren.apply(h, h._mvOrig);
    h._mvOrig = null;
  }

  var pending = [];

  all('.section-title, .cta h2, .article-cta h2').filter(below).forEach(function (h) {
    if (!split(h)) return;
    /* A heading's block used to fade in whole ([data-reveal]); now the
     * heading rises and the rest of the block follows it up */
    var box = h.closest('[data-reveal]'), followers = [];
    if (box) {
      box.removeAttribute('data-reveal');
      followers = [].slice.call(box.children).filter(function (el) {
        return !el.contains(h) && !el.matches('[data-reveal]') && !el.querySelector('[data-reveal]');
      });
      gsap.set(followers, { opacity: 0, y: 28 });
    }
    var item = { h: h, followers: followers, done: false };
    pending.push(item);
    ScrollTrigger.create({
      trigger: h, start: 'clamp(top 88%)', once: true,
      onEnter: function () {
        item.done = true;
        var tl = gsap.timeline({ onComplete: function () { unsplit(h); } });
        var inners = all('.mv-line-in', h);
        if (inners.length) tl.to(inners, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.08 }, 0);
        if (followers.length) {
          tl.to(followers, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' }, 0.18);
        }
      }
    });
  });

  /* Lines are measured at one width: re-split waiting headings when the
   * width changes, and after a language switch rewrote them */
  var resplit = function (force) {
    pending.forEach(function (item) {
      if (item.done) return;
      if (force || !item.h.querySelector('.mv-line')) { unsplit(item.h); split(item.h); }
    });
    ScrollTrigger.refresh();
  };
  var lastW = window.innerWidth, rT;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rT);
    rT = setTimeout(function () { resplit(true); }, 200);
  });
  d.addEventListener('mv:lang', function () { resplit(false); });

  /* ── Phones: open from the bottom, the screen settling as it does ── */
  all('.phone-wrap .feature-phone').filter(below).forEach(function (ph) {
    var box = ph.closest('[data-reveal]');
    if (box) box.removeAttribute('data-reveal');
    var r = getComputedStyle(ph).borderTopLeftRadius || '44px';
    var screen = ph.querySelector('.phone-screen img, .chat-screen');
    gsap.set(ph, { clipPath: 'inset(100% 0% 0% 0% round ' + r + ')' });
    if (screen) gsap.set(screen, { scale: 1.15, transformOrigin: '50% 35%' });
    ScrollTrigger.create({
      trigger: ph, start: 'clamp(top 90%)', once: true,
      onEnter: function () {
        gsap.to(ph, { clipPath: 'inset(0% 0% 0% 0% round ' + r + ')', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath' });
        if (screen) gsap.to(screen, { scale: 1, duration: 1.6, ease: 'power3.out', clearProps: 'transform' });
      }
    });
  });


  /* ── Hero: the devices sink back as you scroll away ── */
  var heroDev = d.querySelector('.hero2-devices');
  if (heroDev) {
    gsap.to(heroDev, {
      yPercent: 14, scale: .92, opacity: .35, ease: 'none',
      scrollTrigger: { trigger: '.hero2', start: 'top top', end: 'bottom top', scrub: .6 }
    });
    gsap.to('.hero2-copy', {
      yPercent: -10, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero2', start: '35% top', end: 'bottom top', scrub: .6 }
    });
  }

  /* ── Watches turn in as their band arrives ── */
  all('.watch2-devices .watch').forEach(function (w, i) {
    gsap.from(w, {
      rotateY: i ? 30 : -30, rotateZ: i ? 8 : -6, y: 80, opacity: 0, duration: 1.4, ease: 'expo.out', delay: i * .15,
      scrollTrigger: { trigger: '.watch2', start: 'top 70%', once: true }
    });
  });

  /* ── "The small things": vertical scroll moves the row sideways
   * (desktop); phones swipe it natively ── */
  var more = d.querySelector('.extras'), track = more && more.querySelector('.more-track');
  if (more && track && window.matchMedia('(min-width: 901px) and (hover: hover)').matches) {
    d.documentElement.classList.add('more-pinned');
    var wrap = more.querySelector('.more-track-wrap');
    var dist = function () {
      var pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
      return Math.max(0, track.scrollWidth + pad * 2 - window.innerWidth);
    };
    gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: more, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true }
    });
  }

  /* ── Dark bands open up: they arrive as a rounded card inset from the
   * edges and widen to the full page as they reach the middle ── */
  all('.stage:not(.hero2)').forEach(function (band) {
    gsap.fromTo(band, { clipPath: 'inset(0% 5% 0% 5% round 44px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: band, start: 'top bottom', end: 'top 30%', scrub: .6 }
    });
  });

  /* ── Inner pages: phone + copy sections ── */
  all('.fsplit').forEach(function (sec) {
    var flip = sec.classList.contains('flip'), dev = sec.querySelector('.split-dev');
    var ph = dev && dev.querySelector('.iphone'), lis = all('.feature-list li', sec);
    if (!dev) return;
    var waiting = below(sec);
    /* the device arrives from below, tilted back, and stands up */
    if (waiting) {
      gsap.set(dev, { y: 140, scale: .84, rotateX: 22, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 100%' });
      gsap.set(lis, { opacity: 0, x: flip ? 24 : -24 });
      ScrollTrigger.create({
        trigger: sec, start: 'clamp(top 78%)', once: true,
        onEnter: function () {
          gsap.to(dev, { y: 0, scale: 1, rotateX: 0, opacity: 1, duration: 1.3, ease: 'expo.out', clearProps: 'transform,opacity' });
          gsap.to(lis, { opacity: 1, x: 0, duration: .8, ease: 'power3.out', stagger: .09, delay: .45, clearProps: 'opacity,transform' });
        }
      });
    }
    /* then the phone drifts against the scroll, turning to face you */
    if (ph) gsap.fromTo(ph, { y: 70, rotateY: flip ? 14 : -14 }, { y: -70, rotateY: flip ? -4 : 4, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: .8 } });
  });

  /* ── Cards tip forward into place, a few at a time ── */
  all('.mc-grid').forEach(function (g) { g.removeAttribute('data-reveal'); });
  var cards = all('.mc-grid .more-card').filter(below);
  if (cards.length) {
    gsap.set(cards, { opacity: 0, y: 70, rotateX: -28, transformPerspective: 900, transformOrigin: '50% 0%' });
    ScrollTrigger.batch(cards, {
      start: 'top 92%', once: true,
      onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, rotateX: 0, duration: 1, ease: 'expo.out', stagger: .08, clearProps: 'opacity,transform' }); }
    });
  }

  /* ── The closing call grows into place as it rises ── */
  all('.cta h2').forEach(function (h) {
    gsap.fromTo(h, { scale: .82 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 45%', scrub: .6 } });
  });

  /* ── Watches on inner pages turn in ── */
  gsap.utils.toArray('.split-dev .watch').forEach(function (w) {
    gsap.from(w, { y: 60, rotateY: 30, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: w, start: 'top 85%', once: true } });
  });
})();
