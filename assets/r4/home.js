/* AUTOMAIT R4: page choreography (GSAP 3.15.1 + ScrollTrigger + SplitText + ScrambleText, Lenis 1.3.27).
   The 3D paper world lives in world.js. Adapted open-source motion keeps its credit below. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var R4 = window.__R4 || (window.__R4 = {}), K = R4.K;
  var d = document, html = d.documentElement, root = d.scrollingElement || html;
  var G = window.gsap, ST = window.ScrollTrigger;
  var DEBUG = /[?&]debug/.test(location.search);
  function safe(name, fn, onFail) { try { fn(); } catch (e) { if (DEBUG) console.warn('[r4 ' + name + ']', e); if (onFail) try { onFail(); } catch (e2) {} } }
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var sstep = function (t) { return t * t * (3 - 2 * t); };
  function env(v, k) { var s1 = sstep(seg(v, k[0], k[1])), s2 = sstep(seg(v, k[2], k[3])); return s1 * (1 - s2); }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) { var A = hex(a), B = hex(b); return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')'; }
  var phone = function () { return innerWidth <= 860; };
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (html.classList.contains('still')) return;
  if (!G || !ST) { html.classList.remove('anim'); if (!html.classList.contains('rm')) html.classList.add('rm'); return; }
  var RM = html.classList.contains('rm'), ANIM = !RM;
  var plugins = [ST]; if (window.SplitText) plugins.push(window.SplitText); if (window.ScrambleTextPlugin) plugins.push(window.ScrambleTextPlugin);
  G.registerPlugin.apply(G, plugins);
  var EO = 'expo.out', EIO = 'power3.inOut';
  var lenis = null;

  /* ── smooth scroll ── */
  safe('lenis', function () {
    if (!ANIM || !window.Lenis) return;
    lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.75, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
    R4.lenis = lenis;
  });
  /* ── in-page links ("See how it works" glides into the first night card instead of skipping the story) ── */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = d.querySelector(id); if (!t) return;
      e.preventDefault();
      if (lenis && a.closest('.hero')) { var s = $('#top'); lenis.scrollTo(s.offsetTop + (s.offsetHeight - innerHeight) * (K.p1[1] + 0.01), { duration: 3.2 }); return; }
      if (lenis) lenis.scrollTo(t, { duration: 2.6, onComplete: function () { t.focus({ preventScroll: true }); } });
      else { t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); t.focus({ preventScroll: true }); }
    });
  });
  /* ── menu ── */
  safe('menu', function () {
    var b = $('.nav-menu'), m = $('#menu');
    function set(open) {
      b.setAttribute('aria-expanded', String(open)); html.classList.toggle('menu-open', open);
      if (lenis) { if (open) lenis.stop(); else lenis.start(); }
      if (open) { var f = m.querySelector('a'); if (f) setTimeout(function () { f.focus(); }, 60); }
    }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('menu-open')) { set(false); b.focus(); } });
  });

  /* ── hero headline: settles out of a blur, like a live transcript line ──
     Adapted from "Blur-to-sharp text" (Codrops ScrollBlurTypography, MIT,
     https://github.com/codrops/ScrollBlurTypography), played on load instead of on scroll. */
  safe('h1', function () {
    if (RM || !window.SplitText) return;
    var h = $('#h1');
    var sp = SplitText.create(h, { type: 'words,chars', charsClass: 'ch' });
    G.set(h, { visibility: 'visible' });
    G.fromTo(sp.chars, { opacity: 0.12, filter: 'blur(12px)', y: 10 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.25, ease: 'power2.out', stagger: 0.026, delay: 0.15,
      onComplete: function () { G.set(sp.chars, { clearProps: 'filter' }); } });
    if (!phone()) G.fromTo(h, { fontStretch: '80%' }, { fontStretch: '104%', duration: 2.1, ease: EO, delay: 0.15, clearProps: 'fontStretch' });
    G.from('.hero-sub, .hero .ctas', { opacity: 0, y: 18, duration: 1.1, ease: EO, stagger: 0.12, delay: 0.75 });
  });

  /* ── chapter times: split-flap shuffle on arrival ──
     Adapted from "LCD type shuffle" (Codrops TypeShuffleAnimation, MIT,
     https://github.com/codrops/TypeShuffleAnimation). */
  var GL = '0123456789:APM';
  function shuffleIn(el) {
    if (RM || el.__busy) return; var final = el.getAttribute('data-final') || el.textContent; el.setAttribute('data-final', final);
    el.__busy = true; var chars = final.split(''), out = chars.slice(), n = 0, steps = 7;
    var iv = setInterval(function () {
      n++;
      for (var i = 0; i < chars.length; i++) out[i] = (n > steps + i * 1.4 || chars[i] === ' ') ? chars[i] : GL[(Math.random() * GL.length) | 0];
      el.textContent = out.join('').toLowerCase();
      if (n > steps + chars.length * 1.4) { clearInterval(iv); el.textContent = final; el.__busy = false; }
    }, 42);
  }

  /* ── 1-3. the night: chapters, tags, the count, the turn, the pile labels ── */
  safe('storm', function () {
    var st = $('.st'), ch = $$('.chap'), hero = $('.hero'), tags = $('.tags'), plab = $('.plabels'), count = $('#count'), poster = $('.poster');
    // the turn line, split into words that light up one by one ("Pinned story paragraph lit word by word",
    // Magic UI Text Reveal, MIT, https://github.com/magicuidesign/magicui)
    var tl0 = $('#turnLine'), words = tl0.textContent.trim().split(/\s+/); tl0.innerHTML = '';
    var lit = words.map(function (w) { var s = d.createElement('span'); s.className = 'tw'; var a = d.createElement('span'), b = d.createElement('span'); a.textContent = b.textContent = w; a.setAttribute('aria-hidden', 'true'); s.appendChild(a); s.appendChild(b); tl0.appendChild(s); return s; });
    if (RM) { lit.forEach(function (s) { s.style.setProperty('--lit', 1); }); count.classList.add('landed'); return; }
    var tl = G.timeline({ defaults: { ease: 'none' } });
    function io(el, k, out) {
      tl.fromTo(el, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: k[1] - k[0], ease: 'power2.out' }, k[0]);
      if (out !== false) tl.to(el, { autoAlpha: 0, y: -44, duration: k[3] - k[2], ease: 'power2.inOut' }, k[2]);
    }
    tl.fromTo(hero, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -80, duration: K.heroOut[1] - K.heroOut[0], ease: 'power2.inOut' }, K.heroOut[0]);
    io(ch[0], K.p1); io(ch[1], K.p2); io(ch[2], K.p3); io(ch[3], [K.turn[0], K.turn[1]], false);
    tl.fromTo(tags, { autoAlpha: 0 }, { autoAlpha: 1, duration: K.tags[1] - K.tags[0] }, K.tags[0]);
    tl.to(tags, { autoAlpha: 0, duration: K.tags[3] - K.tags[2] }, K.tags[2]);
    tl.fromTo(plab, { autoAlpha: 0 }, { autoAlpha: 1, duration: K.labels[1] - K.labels[0] }, K.labels[0]);
    tl.fromTo(plab.children, { y: 14 }, { y: 0, duration: K.labels[1] - K.labels[0], stagger: 0.004, ease: 'power2.out' }, K.labels[0]);
    tl.set({}, {}, 1);
    var shown = [false, false, false, false], lastN = -1;
    ST.create({ trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 1.4 : 0.8, animation: tl,
      onUpdate: function (s) {
        var p = s.progress;
        // night to dawn: the veil and the bottom fade follow the 3D sky colour
        var n = sstep(seg(p, K.dawn[0], K.dawn[1]));
        if (Math.abs(n - lastN) > 0.004) {
          lastN = n; var bg = mix('#0B0F17', '#1B2846', n);
          st.style.setProperty('--veil', bg.replace('rgb', 'rgba').replace(')', ',' + (0.84 - 0.2 * n).toFixed(3) + ')'));
          st.style.setProperty('--fade', bg); st.style.setProperty('--fadeA', seg(p, 0.935, 0.995).toFixed(3));
          if (R4.glFailed || !html.classList.contains('gl-on')) d.body.style.background = bg;
        }
        // chapter times flip when each chapter arrives
        [K.p1, K.p2, K.p3, [K.turn[0], K.turn[1], 2, 3]].forEach(function (k, i) {
          var on = p > k[0] + (k[1] - k[0]) * 0.4 && p < k[2]; if (on && !shown[i]) shuffleIn(ch[i].querySelector('[data-shuffle]')); shown[i] = on;
        });
        // the email count only shows once the envelopes have landed
        count.classList.toggle('landed', p >= K.mail[1] - 0.004);
        // the turn line lights word by word
        var lp = seg(p, K.lit[0], K.lit[1]), nW = lit.length;
        lit.forEach(function (s, i) { var v = clamp((lp - i / nW) * nW, 0, 1); if (s.__v !== v) { s.__v = v; s.style.setProperty('--lit', v.toFixed(3)); } });
        if (poster) poster.classList.toggle('sorted', p > K.order[0] + 0.069);
      } });
  });

  /* ── the clock: Sunday 9:04pm to Monday 7:30am, from scroll ── */
  var T0 = 1264, TEND = 1890, anchors = [], themeEls = [];
  var D10 = '0123456789'.split(''), D6 = '012345'.split(''), H12 = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  function buildOdo(el, spec) {
    el.innerHTML = ''; var out = [];
    spec.forEach(function (c) {
      if (c.text != null) { var s = d.createElement('span'); s.textContent = c.text; el.appendChild(s); return; }
      var w = d.createElement('span'); w.className = 'odo-c' + (c.cls ? ' ' + c.cls : ''); var stk = d.createElement('span'); stk.className = 'odo-s';
      c.chars.forEach(function (chr) { var x = d.createElement('span'); x.textContent = chr; stk.appendChild(x); }); w.appendChild(stk); el.appendChild(w); out.push(stk);
    });
    return out;
  }
  function setCol(stk, i) { if (stk.__i !== i) { stk.style.transform = 'translateY(' + (-i) + 'em)'; stk.__i = i; } }
  var clocks = [];
  safe('odo', function () { $$('[data-odo]').forEach(function (el) { clocks.push(buildOdo(el, [{ chars: H12, cls: 'odo-h' }, { text: ':' }, { chars: D6 }, { chars: D10 }])); }); });
  function fmt(t) { var day = t >= 1440 ? 'Mon' : 'Sun', m = Math.floor(t) % 1440, h = Math.floor(m / 60), mm = m % 60; return { day: day, h: h, mm: mm, ap: h < 12 ? 'am' : 'pm' }; }
  var rail = $('#rail'), dayEls = $$('[data-day]'), dayShort = $$('[data-day-short]'), apEls = $$('[data-ap]'), nav = $('#nav');
  function measure() {
    var sy = window.scrollY || root.scrollTop, vh = innerHeight, list = [{ y: 0, t: T0 }];
    var s = $('#top'), top = s.getBoundingClientRect().top + sy, len = Math.max(1, s.offsetHeight - vh);
    if (ANIM) [[K.p1[0], 1278], [K.p1[2], 1286], [K.p2[0], 1362], [K.p2[2], 1371], [K.p3[0], 1437], [K.p3[2], 1446], [K.turn[0], 1530], [K.labels[1], 1556], [1, 1620]].forEach(function (a) { list.push({ y: top + len * a[0], t: a[1] }); });
    else list.push({ y: top + s.offsetHeight - vh * 0.5, t: 1620 });
    $$('[data-t]').forEach(function (el) { list.push({ y: Math.max(0, el.getBoundingClientRect().top + sy - vh * 0.55), t: +el.getAttribute('data-t') }); });
    list.push({ y: ST.maxScroll(window), t: TEND });
    list.sort(function (a, b) { return (a.y - b.y) || (a.t - b.t); });
    var out = [], lt = -1; list.forEach(function (a) { if (a.t >= lt) { out.push(a); lt = a.t; } }); anchors = out;
  }
  function timeAt(y) {
    var A = anchors; if (!A.length) return T0; if (y <= A[0].y) return A[0].t;
    for (var i = 1; i < A.length; i++) { if (y <= A[i].y) { var a = A[i - 1], b = A[i], f = (b.y - a.y) > 0 ? (y - a.y) / (b.y - a.y) : 1; return lerp(a.t, b.t, f); } }
    return A[A.length - 1].t;
  }
  var lastMin = -1;
  function setTime(t) {
    var p = clamp((t - T0) / (TEND - T0), 0, 1);
    if (rail) {
      rail.style.setProperty('--p', p.toFixed(4));
      var night = 1 - seg(t, 1600, 1800); rail.style.setProperty('--night', night.toFixed(3));
      rail.style.setProperty('--knob', t < 1760 ? mix('#E9EEF7', '#FF9F5A', seg(t, 1600, 1760)) : mix('#FF9F5A', '#FFC531', seg(t, 1760, 1890)));
      rail.style.setProperty('--glow', t < 1640 ? 'rgba(233,238,247,.55)' : 'rgba(255,170,60,.7)');
      rail.style.setProperty('--rc', t < 1780 ? mix('#FFD23F', '#FF8A6B', seg(t, 1600, 1780)) : mix('#FF8A6B', '#D97512', seg(t, 1780, 1880)));
    }
    var mi = Math.floor(t);
    if (mi !== lastMin) {
      lastMin = mi; var f = fmt(t), m1 = Math.floor(f.mm / 10), m2 = f.mm % 10;
      clocks.forEach(function (c) { setCol(c[0], f.h % 12); setCol(c[1], m1); setCol(c[2], m2); });
      dayEls.forEach(function (e) { e.textContent = f.day.toUpperCase(); }); dayShort.forEach(function (e) { e.textContent = f.day; });
      apEls.forEach(function (e) { e.textContent = e.closest('.rail') ? f.ap.toUpperCase() : f.ap; });
    }
  }
  // nav and rail colour: whatever section (or stacked card) is under them right now
  function themeUnder(x, y) {
    var els = d.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.closest('.nav,.rail,.menu')) continue; var c = e.closest('[data-theme]'); if (c) return c.getAttribute('data-theme'); }
    return null;
  }
  var lastTheme = 0;
  function themes(force) {
    var now = performance.now(); if (!force && now - lastTheme < 110) return; lastTheme = now;
    var nt = themeUnder(innerWidth / 2, 40), rt = themeUnder(innerWidth - 40, innerHeight / 2);
    if (nt && nav.__th !== nt) { nav.setAttribute('data-theme', nt); nav.__th = nt; }
    if (rt && rail && rail.__th !== rt) { rail.setAttribute('data-theme', rt); rail.__th = rt; }
  }
  safe('clock', function () {
    $$('.card').forEach(function (c) { c.setAttribute('data-theme', c.classList.contains('c-sun') || c.classList.contains('c-paper') ? 'light' : 'dark'); });
    function onScroll() { setTime(timeAt(window.scrollY || root.scrollTop)); themes(); }
    ST.addEventListener('refresh', function () { measure(); onScroll(); themes(true); });
    ST.create({ start: 0, end: 'max', onUpdate: onScroll });
    if (lenis) lenis.on('scroll', function () { themes(); });
    measure(); onScroll();
  });

  /* ── 4. outcomes: "software" struck out, the apps collapse into one quote, it types and gets stamped ── */
  safe('outcomes', function () {
    var sec = $('#outcomes'), sw = $('.sw', sec), bar = $('.sw-bar', sec), apps = $$('.app', sec), quote = $('#quote'), stamp = $('.q-stamp', quote), qOut = $('#qOut');
    var typed = false, cyc = null;
    var LIST = ['Fewer evenings on admin', 'Customer details typed in once', 'Enquiries answered faster', 'Quotes out sooner'];
    if (RM) { sw.classList.add('struck'); qOut.classList.add('done'); return; }
    /* typing: adapted from "Cursor scramble typing" (Codrops TextCharacterAnimations, MIT,
       https://github.com/codrops/TextCharacterAnimations): a block cursor types each letter with random
       characters running just ahead of it. */
    function typeOut(done) {
      if (!window.SplitText) { qOut.classList.add('done'); done(); return; }
      var split = SplitText.create(qOut, { type: 'chars', charsClass: 'char' }), chars = split.chars, n = chars.length;
      var typer = d.createElement('span'); typer.className = 'cs-typer'; typer.setAttribute('aria-hidden', 'true');
      var guess = d.createElement('span'), cur = d.createElement('span'); cur.className = 'cs-cursor'; typer.appendChild(guess); typer.appendChild(cur);
      qOut.style.position = 'relative'; qOut.appendChild(typer);
      var o = { h: 0 }, G2 = 'abcdefghijklmnopqrstuvwxyz', lr = qOut.getBoundingClientRect();
      var stops = chars.map(function (c) { var r = c.getBoundingClientRect(); return { x: r.left - lr.left, y: r.top - lr.top }; });
      G.to(o, { h: n, duration: n * 0.055, ease: 'none', onUpdate: function () {
        var hd = Math.floor(o.h); for (var i = 0; i < n; i++) chars[i].style.opacity = i < hd ? 1 : 0;
        var s = stops[Math.min(hd, n - 1)]; typer.style.transform = 'translate(' + (s.x + (hd >= n ? 10 : 0)) + 'px,' + s.y + 'px)';
        guess.textContent = hd < n ? G2[(Math.random() * 26) | 0] + G2[(Math.random() * 26) | 0] : '';
      }, onComplete: function () { chars.forEach(function (c) { c.style.opacity = 1; }); qOut.classList.add('done'); G.to(typer, { autoAlpha: 0, duration: 0.25, delay: 0.5, onComplete: function () { typer.remove(); split.revert(); } }); done(); } });
    }
    function stampIt() {
      G.fromTo(stamp, { autoAlpha: 0, scale: 1.9, rotation: -20 }, { autoAlpha: 0.86, scale: 1, rotation: -8, duration: 0.32, ease: 'power4.in' });
      G.to(quote, { keyframes: { x: [0, -4, 3, -1, 0], y: [0, 2, -1, 0, 0] }, duration: 0.36, ease: 'power2.out', delay: 0.3 });
      setTimeout(startCycle, 2600);
    }
    function play() { if (typed) return; typed = true; typeOut(stampIt); }
    function startCycle() {
      if (cyc || !window.ScrambleTextPlugin) return; var i = 0;
      cyc = setInterval(function () {
        var r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || d.hidden) return;
        i = (i + 1) % LIST.length; G.to(qOut, { duration: 1.1, scrambleText: { text: LIST[i], chars: 'lowerCase', speed: 0.5 } });
      }, 4200);
    }
    G.set(stamp, { autoAlpha: 0 });
    qOut.style.opacity = 0;
    // each app sits at the stage centre plus its own offset (CSS left/top in % of the stage); fly it back to the centre
    function deltas() { var st = $('.oc-stage', sec), W = st.clientWidth, H = st.clientHeight; return apps.map(function (a) { var cs = getComputedStyle(a); return { x: -parseFloat(cs.getPropertyValue('--x')) / 100 * W, y: -parseFloat(cs.getPropertyValue('--y')) / 100 * H }; }); }
    var D = deltas();
    function build(tl) {
      tl.to(bar, { scaleX: 1, duration: 0.16, ease: 'power2.inOut' }, 0.05)
        .call(function () { sw.classList.add('struck'); }, null, 0.2)
        .fromTo(quote, { autoAlpha: 0, y: 70, rotation: -5, scale: 0.92 }, { autoAlpha: 1, y: 0, rotation: -1.4, scale: 1, duration: 0.3, ease: 'power3.out' }, 0.3);
      apps.forEach(function (a, i) {
        tl.fromTo(a, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: function () { return (D[i] || {}).x || 0; }, y: function () { return (D[i] || {}).y || 0; }, rotation: 0, scale: 0.3, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 0.16 + i * 0.035);
      });
      tl.set(qOut, { opacity: 1 }, 0.55).call(play, null, 0.58).set({}, {}, 1);
    }
    if (phone()) {
      var tl = G.timeline({ paused: true, defaults: { ease: 'none' } }); build(tl); tl.timeScale(0.45);
      ST.create({ trigger: sec, start: 'top 55%', once: true, onEnter: function () { D = deltas(); tl.invalidate().play(); } });
    } else {
      var tl2 = G.timeline({ defaults: { ease: 'none' } }); build(tl2);
      ST.addEventListener('refreshInit', function () { D = deltas(); });
      ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6, animation: tl2, invalidateOnRefresh: true });
    }
  });

  /* ── 5. the back office runs itself (R1's live demo, moved down the page) ── */
  safe('office', function () {
    var stage = $('#stage'); if (!stage) return;
    var SC = [
      { who: "Example: a plumber's back office, after hours", inbox: [['Ellie W.', 'Thanks for Friday', '6:12pm'], ['Parts order', 'Ready to collect Monday', '4:40pm'], ['Mark T.', 'Quote for the hot water service', 'Fri']],
        from: 'Priya S.', subj: 'Leaking tap under the kitchen sink',
        html: 'Hi, the <mark class="tok" data-k="job">tap under our kitchen sink</mark> is leaking again. Could someone come out <mark class="tok" data-k="when">Tuesday morning</mark>? We\'re in <mark class="tok" data-k="where">Brunswick</mark>. Thanks, <mark class="tok" data-k="name">Priya</mark>',
        jc: { title: 'New job', labels: ['Customer', 'Job', 'Suburb', 'When'], vals: { name: 'Priya S.', job: 'Leaking kitchen tap', where: 'Brunswick', when: 'Tue morning' } },
        reply: "Hi Priya, thanks for getting in touch. I've pencilled you in for Tuesday at 10am to look at the tap. Just reply if another time suits better. Dan",
        events: [{ d: 0, s: 0, l: 2, b: 'Hot water service', t: 'Mark T.' }, { d: 0, s: 5, l: 1, b: 'Quote visit', t: 'Northcote' }, { d: 1, s: 5, l: 1.5, b: 'Blocked drain', t: 'Sam K.' }, { d: 2, s: 1, l: 4, b: 'Bathroom reno', t: 'Lee R.' }, { d: 3, s: 3, l: 1, b: 'Gutters', t: 'Jo L.' }, { d: 4, s: 0, l: 3, b: 'Kitchen refit', t: 'Ellie W.' }],
        ev: { d: 1, s: 2, l: 1.5, b: 'Priya S.', t: 'Leaking tap, pencilled in' },
        inv: [['INV-0140', 'Mark T.', 'Paid'], ['INV-0141', 'Ellie W.', 'Paid']], invNew: ['INV-0143', 'Draft'], rem: "Reminder 7 days after it's due", invTitle: 'Invoices',
        notes: [['New enquiry, Priya S.', 'Leaking tap, Brunswick', 'i-mail', '#3D8BFF'], ['Pencilled in: Tue 10am', 'Priya S., leaking tap', 'i-cal', '#F05A4E'], ['Automatic reply sent', 'Asked if Tuesday suits', 'i-send', '#3D8BFF'], ['Invoice drafted', 'Reminder set for 7 days after due', 'i-ledger', '#21A366']] },
      { who: "Example: a physio clinic's front desk, after hours", inbox: [['Ana P.', 'Can I move Thursday?', '7:48pm'], ['Supplies', 'Your order has shipped', '3:15pm'], ['Leo M.', 'Thanks for today', 'Fri']],
        from: 'Tom R.', subj: 'New patient: sore lower back',
        html: 'Hi, I\'d like to book a <mark class="tok" data-k="job">first appointment for my lower back</mark>. <mark class="tok" data-k="when">Thursday afternoon</mark> would suit me best. Thanks, <mark class="tok" data-k="name">Tom</mark>',
        jc: { title: 'New patient', labels: ['Patient', 'Visit', 'Form', 'When'], vals: { name: 'Tom R.', job: 'Initial consult, lower back', where: 'Intake form to send', when: 'Thu afternoon' } },
        reply: "Hi Tom, thanks for reaching out. You're booked in for Thursday at 2:30pm. Your intake form is on its way, so you can fill it in before you arrive.",
        events: [{ d: 0, s: 1, l: 1, b: 'Follow-up', t: 'Ana P.' }, { d: 0, s: 3, l: 1, b: 'Initial consult', t: 'Kim D.' }, { d: 1, s: 0.5, l: 1, b: 'Follow-up', t: 'Leo M.' }, { d: 2, s: 2, l: 2, b: 'Pilates class', t: 'Studio 1' }, { d: 3, s: 1, l: 1, b: 'Follow-up', t: 'Ravi K.' }, { d: 4, s: 5, l: 1, b: 'Initial consult', t: 'Mia H.' }],
        ev: { d: 3, s: 6.5, l: 1, b: 'Tom R.', t: 'Initial consult' },
        inv: [['INV-2204', 'Ana P.', 'Paid'], ['INV-2205', 'Leo M.', 'Paid']], invNew: ['INV-2207', 'Draft'], rem: 'Intake form reminder, day before', invTitle: 'Invoices',
        notes: [['New patient, Tom R.', 'Lower back, first visit', 'i-mail', '#3D8BFF'], ['Booked: Thu 2:30pm', 'Tom R., initial consult', 'i-cal', '#F05A4E'], ['Automatic reply sent', 'Intake form went with it', 'i-send', '#3D8BFF'], ['Invoice drafted', 'Form reminder set', 'i-ledger', '#21A366']] },
      { who: "Example: a bookkeeper's inbox, after hours", inbox: [['Ravi K.', 'Signed engagement letter', '8:20pm'], ['Bank feed', 'Statement ready', '5:02pm'], ['Josh B.', 'Receipts attached', 'Fri']],
        from: 'Grace L.', subj: 'Help with my BAS',
        html: 'Hi, I run a small <mark class="tok" data-k="where">café</mark> and I\'m <mark class="tok" data-k="job">behind on my BAS</mark>. Could we talk on <mark class="tok" data-k="when">Wednesday morning</mark>? Thanks, <mark class="tok" data-k="name">Grace</mark>',
        jc: { title: 'New client', labels: ['Client', 'Work', 'Business', 'When'], vals: { name: 'Grace L.', job: 'BAS catch-up', where: 'Café', when: 'Wed morning' } },
        reply: "Hi Grace, happy to help. I've booked us in for Wednesday at 9:30am and sent a short list of what to bring.",
        events: [{ d: 0, s: 1, l: 1.5, b: 'Payroll run', t: 'Three clients' }, { d: 0, s: 6, l: 1, b: 'Client call', t: 'Josh B.' }, { d: 1, s: 2, l: 2, b: 'BAS review', t: 'Ravi K.' }, { d: 2, s: 5, l: 1, b: 'Year-end prep', t: 'Lena F.' }, { d: 3, s: 3, l: 1, b: 'Client call', t: 'A café client' }, { d: 4, s: 1, l: 3, b: 'Bookkeeping', t: 'Josh B.' }],
        ev: { d: 2, s: 1.5, l: 1, b: 'Grace L.', t: 'BAS catch-up' },
        inv: [['Q-0316', 'Ravi K.', 'Accepted'], ['INV-0317', 'Josh B.', 'Paid']], invNew: ['Q-0318', 'Draft'], rem: 'Document reminder, Tuesday 9am', invTitle: 'Quotes and invoices',
        notes: [['New enquiry, Grace L.', 'BAS catch-up for a café', 'i-mail', '#3D8BFF'], ['Booked: Wed 9:30am', 'Grace L., BAS catch-up', 'i-cal', '#F05A4E'], ['Automatic reply sent', 'With a list of what to bring', 'i-send', '#3D8BFF'], ['Quote drafted', 'Document reminder set', 'i-ledger', '#21A366']] }
    ];
    var inbox = $('#inbox'), ibNew = $('#ibNew'), msgWrap = $('#msgWrap'), msgText = $('#msgText'), reply = $('#reply'), replyText = $('#replyText'), sendBtn = $('#sendBtn'), sentLine = $('#sentLine'), jobcard = $('#jobcard'), invNew = $('#invNew'), invRem = $('#invRem'), phNotes = $('#phNotes'), flyLayer = $('#flyLayer'), who = $('#stageWho');
    var wins = $$('.win', stage), calCols = $$('.cal-col', stage), dayHeads = $$('.cal-head span', stage).slice(1), olds = $$('.ib-row', inbox).slice(1), invRows = $$('[data-inv]', stage);
    var evNew = null, idx = 0, tl = null, running = false;
    function setF(n, v) { $$('[data-f="' + n + '"]', stage).forEach(function (el) { el.textContent = v; }); }
    function setClock(k) { $$('[data-wclock]', stage).forEach(function (el) { el.textContent = k ? 'Sun 9:05 pm' : 'Sun 9:04 pm'; }); setF('phTime', k ? '9:05' : '9:04'); }
    function focusW(w) { stage.classList.toggle('is-focus', !!w); wins.forEach(function (x) { x.classList.toggle('is-active', x.getAttribute('data-w') === w); }); }
    function render(sc) {
      who.textContent = sc.who; setF('from', sc.from); setF('subj', sc.subj); setF('time', '9:04pm');
      olds.forEach(function (r, i) { var o = sc.inbox[i]; r.children[0].textContent = o[0]; r.children[1].textContent = o[2]; r.children[2].textContent = o[1]; });
      msgText.innerHTML = sc.html;
      setF('jcTitle', sc.jc.title); sc.jc.labels.forEach(function (l, i) { setF('l' + i, l); });
      $$('[data-jk]', jobcard).forEach(function (dd) { dd.textContent = sc.jc.vals[dd.getAttribute('data-jk')] || ''; });
      replyText.textContent = sc.reply;
      calCols.forEach(function (c) { c.innerHTML = ''; });
      sc.events.forEach(function (e) { var el = d.createElement('div'); el.className = 'ev'; el.style.setProperty('--s', e.s); el.style.setProperty('--l', e.l); el.innerHTML = '<b>' + e.b + '</b><span>' + e.t + '</span>'; calCols[e.d].appendChild(el); });
      evNew = d.createElement('div'); evNew.className = 'ev ev-new'; evNew.style.setProperty('--s', sc.ev.s); evNew.style.setProperty('--l', sc.ev.l); evNew.innerHTML = '<b>' + sc.ev.b + '</b><span>' + sc.ev.t + '</span>'; calCols[sc.ev.d].appendChild(evNew);
      dayHeads.forEach(function (h, i) { h.classList.toggle('is-day', i === sc.ev.d); });
      invRows.forEach(function (r, i) { var v = sc.inv[i]; if (!v) return; r.children[0].textContent = v[0]; r.children[1].textContent = v[1]; r.children[2].textContent = v[2]; });
      setF('invNo', sc.invNew[0]); setF('invSt', sc.invNew[1]); setF('remTxt', sc.rem); setF('invTitle', sc.invTitle);
      phNotes.innerHTML = sc.notes.map(function (n) { return '<div class="note"><span class="ap" style="--apc:' + n[3] + '"><svg class="i"><use href="#' + n[2] + '"/></svg></span><span><b>' + n[0] + '</b>' + n[1] + '</span><em>now</em></div>'; }).join('');
      setClock(0);
    }
    function typeTween(el, text, dur) { var o = { n: 0 }; return G.to(o, { n: text.length, duration: dur, ease: 'none', onStart: function () { el.classList.add('is-typing'); }, onUpdate: function () { el.textContent = text.slice(0, Math.round(o.n)); }, onComplete: function () { el.classList.remove('is-typing'); } }); }
    function flyTokens() {
      var lr = flyLayer.getBoundingClientRect(), used = {}, n = 0;
      $$('.tok', msgText).forEach(function (tk) {
        var k = tk.getAttribute('data-k'), dd = $('[data-jk="' + k + '"]', jobcard); if (!dd) return; used[k] = 1;
        var a = tk.getBoundingClientRect(), b = dd.getBoundingClientRect(), f = d.createElement('span');
        f.className = 'flyer'; f.textContent = dd.textContent; flyLayer.appendChild(f);
        G.set(f, { x: a.left - lr.left, y: a.top - lr.top + (a.height - 24) / 2, opacity: 1, scale: 0.92 });
        G.to(f, { x: b.left - lr.left, y: b.top - lr.top + (b.height - 24) / 2, scale: 1, duration: 0.9, delay: n * 0.16, ease: EIO, onComplete: function () { G.to(dd, { autoAlpha: 1, duration: 0.2 }); G.to(f, { opacity: 0, duration: 0.2, onComplete: function () { f.remove(); } }); } });
        n++;
      });
      $$('[data-jk]', jobcard).forEach(function (dd) { if (!used[dd.getAttribute('data-jk')]) G.to(dd, { autoAlpha: 1, duration: 0.3, delay: 0.9 }); });
    }
    function flyJob() {
      if (!evNew) return; var a = jobcard.getBoundingClientRect(), b = evNew.getBoundingClientRect();
      G.to(jobcard, { x: '+=' + (b.left - a.left), y: '+=' + (b.top - a.top), scaleX: b.width / a.width, scaleY: b.height / a.height, transformOrigin: '0 0', duration: 0.95, ease: EIO });
      G.to(jobcard, { autoAlpha: 0, duration: 0.3, delay: 0.8 });
    }
    function noteIn(n) { return n ? G.fromTo(n, { autoAlpha: 0, y: -10, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: EO }) : G.to({}, { duration: 0.01 }); }
    function build(sc) {
      var t = G.timeline({ paused: true, onComplete: next }), toks = $$('.tok', msgText), jcv = $$('[data-jk]', jobcard), notes = $$('.note', phNotes);
      t.set([msgWrap, reply, sentLine, jobcard, evNew, invNew, invRem, ibNew].concat(notes, jcv), { autoAlpha: 0 })
        .set(toks, { '--hl': 0 }).set(jobcard, { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1 })
        .call(function () { focusW('mail'); setClock(0); ibNew.classList.remove('is-sel'); replyText.textContent = ''; })
        .fromTo(ibNew, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: EO }, 0.3)
        .add(noteIn(notes[0]), 0.6)
        .call(function () { ibNew.classList.add('is-sel'); }, null, 1.2)
        .fromTo(msgWrap, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: EO }, 1.25)
        .to(toks, { '--hl': 1, duration: 0.45, stagger: 0.24, ease: 'power2.out' }, 2.05)
        .fromTo(jobcard, { autoAlpha: 0, y: 14, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: EO }, 3.1)
        .call(flyTokens, null, 3.7)
        .call(function () { focusW('cal'); }, null, 5.5)
        .call(flyJob, null, 5.7)
        .fromTo(evNew, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'back.out(1.8)' }, 6.55)
        .add(noteIn(notes[1]), 6.7)
        .call(function () { focusW('mail'); }, null, 7.4)
        .fromTo(reply, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: EO }, 7.5)
        .add(typeTween(replyText, sc.reply, 2.9), 7.85)
        .to(sendBtn, { scale: 0.92, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, 10.95)
        .call(function () { setClock(1); }, null, 11.1)
        .fromTo(sentLine, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: EO }, 11.15)
        .add(noteIn(notes[2]), 11.3)
        .call(function () { focusW('inv'); }, null, 12)
        .fromTo(invNew, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: EO }, 12.2)
        .fromTo(invRem, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: EO }, 12.7)
        .add(noteIn(notes[3]), 12.9)
        .call(function () { focusW(null); }, null, 14)
        .to([msgWrap, reply, sentLine, evNew, invNew, invRem, ibNew].concat(notes), { autoAlpha: 0, duration: 0.45, ease: 'power2.in', stagger: 0.012 }, 17.8)
        .to({}, { duration: 0.35 });
      return t;
    }
    function next() { idx = (idx + 1) % SC.length; render(SC[idx]); tl = build(SC[idx]); if (running) tl.play(); }
    if (RM) { stage.classList.add('hero-static'); render(SC[0]); return; }
    render(SC[0]); tl = build(SC[0]);
    if (fine) {
      var layers = [['.w-cal', 10], ['.w-mail', 5], ['.w-inv', 8], ['.ph-office', 16], ['#jobcard', 12]].map(function (l) { return { el: $(l[0], stage), k: l[1] }; }), par = { x: 0, y: 0 };
      var qx = G.quickTo(par, 'x', { duration: 0.9, ease: 'power3' }), qy = G.quickTo(par, 'y', { duration: 0.9, ease: 'power3' }), lpx = null, lpy = null;
      G.ticker.add(function () { if (!running || (par.x === lpx && par.y === lpy)) return; lpx = par.x; lpy = par.y; layers.forEach(function (l) { if (l.el) l.el.style.translate = (par.x * l.k).toFixed(2) + 'px ' + (par.y * l.k).toFixed(2) + 'px'; }); });
      $('#office').addEventListener('pointermove', function (e) { qx((e.clientX / innerWidth - 0.5) * -1.4); qy((e.clientY / innerHeight - 0.5) * -1.4); });
      $('#office').addEventListener('pointerleave', function () { qx(0); qy(0); });
    }
    ST.create({ trigger: stage, start: 'top 85%', end: 'bottom top', onToggle: function (s) { running = s.isActive; if (tl) { if (running) tl.play(); else tl.pause(); } } });
  }, function () { var s = $('#stage'); if (s) s.classList.add('hero-static'); });

  /* ── 6. how we help: cards stick and stack; the one underneath shrinks and dims ──
     Adapted from "Stacking sticky sections" (Codrops StickySections, MIT,
     https://github.com/codrops/StickySections). CSS sticky does the stacking, GSAP the shrink. */
  safe('help', function () {
    var cards = $$('.card');
    cards.forEach(function (c) { var s = d.createElement('div'); s.className = 'shade'; s.setAttribute('aria-hidden', 'true'); c.appendChild(s); });
    if (RM) { finishCards(); return; }
    cards.forEach(function (c, i) {
      var nx = cards[i + 1]; if (!nx) return;
      G.timeline({ scrollTrigger: { trigger: nx, start: 'top bottom', end: function () { return 'top top+=' + (parseFloat(getComputedStyle(nx).top) || 92); }, scrub: true } })
        .to(c, { scale: 0.93, ease: 'none' }, 0).to($('.shade', c), { opacity: 0.42, ease: 'none' }, 0);
    });
    // once the sky behind the cards is coral, the clock and nav read it as a light background
    var helpSec = $('#help');
    ST.create({ trigger: helpSec, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { var t = s.progress > 0.36 ? 'light' : 'dark'; if (helpSec.getAttribute('data-theme') !== t) helpSec.setAttribute('data-theme', t); } });
    // the sun comes up behind the cards
    G.fromTo('.sunrise i', { yPercent: 30, opacity: 0.35 }, { yPercent: -16, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#help', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    var loops = {
      steps: function (el) {
        var rows = $$('.srow:not(.keep)', el), keep = $('.srow.keep', el), meta = $('[data-steps]', el), dests = $$('.dests span', el);
        var t = G.timeline({ repeat: -1, repeatDelay: 2.2 });
        t.call(function () { rows.forEach(function (r) { r.classList.remove('gone'); }); keep.classList.remove('on'); dests.forEach(function (s) { s.classList.remove('on'); }); meta.textContent = '4 steps by hand'; })
          .set($$('.x', el), { scaleX: 0 });
        rows.forEach(function (r, i) { t.to($('.x', r), { scaleX: 1, duration: 0.5, ease: 'power2.inOut', onComplete: function () { r.classList.add('gone'); } }, 0.9 + i * 0.55); });
        t.call(function () { keep.classList.add('on'); meta.textContent = 'Typed once'; }, null, 3.4);
        dests.forEach(function (s, i) { t.call(function () { s.classList.add('on'); }, null, 3.9 + i * 0.32); });
        t.to({}, { duration: 2.6 });
        return t;
      },
      glass: function (el) {
        var glass = $('#caseGlass'), recs = $$('.rec', el), out = $('.rec-out', el), W = 0, H = 0, t0 = 0, hitAt = -9;
        function size() { W = glass.clientWidth; H = glass.clientHeight; }
        size(); addEventListener('resize', size);
        var tick = function (time) {
          var n = recs.length;
          recs.forEach(function (r, i) {
            var a = time * 0.32 + i / n * Math.PI * 2, rx = W * 0.3, ry = H * 0.27, k = 1;
            if (r === out) {
              var ph = (time % 6.5) / 6.5; // every 6.5s the yellow record tries to leave, hits the glass and bounces back
              k = ph < 0.45 ? 1 : ph < 0.6 ? 1 + 0.62 * sstep(seg(ph, 0.45, 0.6)) : 1 + 0.62 * Math.max(0, 1 - seg(ph, 0.6, 0.9)) * (1 + 0.25 * Math.sin(seg(ph, 0.6, 0.9) * Math.PI * 3) * (1 - seg(ph, 0.6, 0.9)));
              if (ph >= 0.6 && ph < 0.62 && time - hitAt > 1) { hitAt = time; glass.classList.add('hit'); setTimeout(function () { glass.classList.remove('hit'); }, 380); }
            }
            var x = W / 2 + Math.cos(a) * rx * k - r.offsetWidth / 2, y = H / 2 + Math.sin(a) * ry * k - r.offsetHeight / 2;
            x = clamp(x, 6, W - r.offsetWidth - 6); y = clamp(y, 6, H - r.offsetHeight - 6);
            r.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
          });
        };
        var o = { t: 0 }; tick(0);
        return G.to(o, { t: 1000, duration: 1000, ease: 'none', repeat: -1, onUpdate: function () { tick(o.t); } });
      },
      build: function (el) {
        var imgs = $$('.dv-img', el), url = $('#dvUrl'), urls = ['getpreheat.com', 'willbuddy.com.au'], i = 0;
        var t = G.timeline({ repeat: -1 });
        function one(k) {
          var img = imgs[k], box = img.parentNode;
          t.call(function () { imgs.forEach(function (m, j) { m.classList.toggle('on', j === k); }); url.textContent = urls[k]; G.set(img, { y: 0 }); });
          t.to(img, { y: function () { return -Math.max(0, img.offsetHeight - box.offsetHeight); }, duration: 9, ease: 'sine.inOut' }, '+=1.2');
          t.to({}, { duration: 1.4 });
        }
        one(0); one(1);
        return t;
      },
      train: function (el) {
        var lis = $$('.agenda li', el), faces = $$('.who-sq span', el), tog = $('.tog', el), tabs = $$('.tog span', el);
        var t = G.timeline({ repeat: -1, repeatDelay: 2.4 });
        t.call(function () { lis.forEach(function (l) { l.classList.remove('done'); }); faces.forEach(function (f) { f.classList.remove('on'); }); });
        faces.forEach(function (f, i) { t.call(function () { f.classList.add('on'); }, null, 0.5 + i * 0.25); });
        lis.forEach(function (l, i) { t.call(function () { l.classList.add('done'); }, null, 1.8 + i * 1.1); });
        t.call(function () { tog.classList.add('alt'); tabs[0].classList.remove('on'); tabs[1].classList.add('on'); }, null, 5.6)
         .call(function () { tog.classList.remove('alt'); tabs[1].classList.remove('on'); tabs[0].classList.add('on'); }, null, 7.4)
         .to({}, { duration: 1.2 });
        return t;
      }
    };
    cards.forEach(function (c) {
      var key = c.getAttribute('data-card'), vis = $('.card-vis', c), anim = null;
      ST.create({ trigger: c, start: 'top 80%', end: 'bottom top', onToggle: function (s) {
        if (s.isActive) { if (!anim) anim = loops[key](vis); else anim.resume(); } else if (anim) anim.pause();
      } });
    });
    function finishCards() {
      $$('.srow:not(.keep)').forEach(function (r) { r.classList.add('gone'); $('.x', r).style.transform = 'scaleX(1)'; });
      $$('.srow.keep, .dests span').forEach(function (r) { r.classList.add('on'); });
      $$('.agenda li, .who-sq span').forEach(function (l) { l.classList.add(l.tagName === 'LI' ? 'done' : 'on'); });
    }
  });

  /* ── code glow under the pointer on the "Build" card ──
     Adapted from "Code-glow hover cards" (Codrops AnimatedCodeBackground, MIT,
     https://github.com/codrops/AnimatedCodeBackground). */
  safe('codeglow', function () {
    if (RM || !fine) return;
    var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789<>/{}=;';
    var rnd = function (n) { var s = ''; for (var i = 0; i < n; i++) s += CH[(Math.random() * CH.length) | 0]; return s; };
    var mouse = { x: 0, y: 0 }; addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    $$('[data-code-hover]').forEach(function (el) {
      var deco = $('.cc-deco', el), sx = G.quickSetter(el, '--x', 'px'), sy = G.quickSetter(el, '--y', 'px'), pos = { x: 0, y: 0 }, first = true, stale = true, last = 0;
      function render() {
        var r = deco.getBoundingClientRect(), tx = mouse.x - r.left, ty = mouse.y - r.top; if (first) { pos.x = tx; pos.y = ty; first = false; }
        var k = 1 - Math.pow(0.9, G.ticker.deltaRatio()); pos.x += (tx - pos.x) * k; pos.y += (ty - pos.y) * k; sx(pos.x); sy(pos.y);
        var now = performance.now(); if (stale && now - last > 70) { deco.textContent = rnd(2600); stale = false; last = now; }
      }
      el.addEventListener('mouseenter', function () { stale = true; first = true; G.to(deco, { opacity: 1, duration: 0.5, ease: 'power3' }); G.ticker.add(render); });
      el.addEventListener('mousemove', function () { stale = true; });
      el.addEventListener('mouseleave', function () { G.ticker.remove(render); G.to(deco, { opacity: 0, duration: 0.5, ease: 'power3' }); });
    });
  });

  /* ── 7. things we've built: tiles lean toward a light that follows the pointer ── */
  safe('tiles', function () {
    var wrap = $('#tiles'), tiles = $$('.tile', wrap); if (!tiles.length || RM) return;
    var L = { x: innerWidth * 0.5, y: innerHeight * 0.2 }, T = { x: L.x, y: L.y }, active = false, hasPtr = false;
    $('#work').addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; T.x = e.clientX; T.y = e.clientY; hasPtr = true; });
    $('#work').addEventListener('pointerleave', function () { hasPtr = false; });
    ST.create({ trigger: '#work', start: 'top bottom', end: 'bottom top', onToggle: function (s) { active = s.isActive; } });
    G.ticker.add(function (time) {
      if (!active || phone()) return;
      if (!hasPtr) { T.x = innerWidth * (0.5 + 0.32 * Math.sin(time * 0.35)); T.y = innerHeight * 0.18; }
      L.x += (T.x - L.x) * 0.07; L.y += (T.y - L.y) * 0.07;
      tiles.forEach(function (t) {
        var r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = clamp((L.x - cx) / innerWidth, -0.6, 0.6), dy = clamp((L.y - cy) / innerHeight, -0.6, 0.6);
        t.style.setProperty('--ry', (dx * 16).toFixed(2) + 'deg'); t.style.setProperty('--rx', (-dy * 9).toFixed(2) + 'deg');
        t.style.setProperty('--sx', clamp((L.x - r.left) / r.width * 100, -40, 140).toFixed(1) + '%'); t.style.setProperty('--sy', clamp((L.y - r.top) / r.height * 100, -60, 160).toFixed(1) + '%');
      });
    });
    // hover: the real screen scrolls
    tiles.forEach(function (t) {
      var img = $('.t-screen > img', t); if (!img) return; var box = img.parentNode;
      t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; G.to(img, { y: -Math.max(0, img.offsetHeight - box.offsetHeight), duration: 6, ease: 'sine.inOut', overwrite: true }); });
      t.addEventListener('pointerleave', function () { G.to(img, { y: 0, duration: 1.4, ease: 'power3.out', overwrite: true }); });
    });
  });

  /* ── 8. how we work: five paper labels float in scattered, then settle into a neat list ── */
  safe('how', function () {
    var strips = $$('.strip'), ps = $$('.step-p'); if (RM) return;
    var R = [[-34, -26, -12], [28, -30, 9], [-20, 22, 7], [36, 18, -10], [-6, 34, 13]];
    if (phone()) {
      G.from($$('.step'), { opacity: 0, y: 30, duration: 0.9, ease: EO, stagger: 0.12, scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
      return;
    }
    var tl = G.timeline({ defaults: { ease: 'none' } });
    strips.forEach(function (s, i) {
      tl.fromTo(s, { xPercent: R[i][0] * 2.2, yPercent: R[i][1] * 4, rotation: R[i][2], opacity: 0.5 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, duration: 0.5, ease: 'power2.inOut' }, 0.06 + i * 0.07);
    });
    tl.fromTo(ps, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.2, stagger: 0.04, ease: 'power2.out' }, 0.62).set({}, {}, 1);
    ST.create({ trigger: '#how', start: 'top top', end: 'bottom bottom', scrub: 0.5, animation: tl });
  });

  /* ── 9. questions ── */
  safe('faq', function () {
    $$('.qa button').forEach(function (b) {
      b.addEventListener('click', function () {
        var qa = b.closest('.qa'), open = !qa.classList.contains('open');
        qa.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
        setTimeout(function () { ST.refresh(); }, 600);
      });
    });
  });

  /* ── 10. Monday 7:30am: the night's notifications land on the lock screen ──
     Adapted from "Live review feed" (Magic UI Animated List, MIT,
     https://github.com/magicuidesign/magicui), used here for notifications; entries grow from 0.95, not 0. */
  safe('feed', function () {
    if (RM) return;
    $$('[data-animated-list]').forEach(function (list) {
      var items = Array.prototype.slice.call(list.children), delay = +(list.getAttribute('data-delay') || 1000);
      items.forEach(function (el) { el.remove(); });
      var i = 0, timer = null, running = false;
      function add() {
        var el = items[i], before = Array.prototype.slice.call(list.children).map(function (c) { return [c, c.getBoundingClientRect().top]; });
        G.set(el, { clearProps: 'all' }); list.insertBefore(el, list.firstChild);
        before.forEach(function (p) { G.fromTo(p[0], { y: p[1] - p[0].getBoundingClientRect().top }, { y: 0, duration: 0.55, ease: 'power3.out' }); });
        G.fromTo(el, { scale: 0.95, opacity: 0, y: -8 }, { scale: 1, opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' });
        i++;
        if (i < items.length) timer = setTimeout(add, delay); else timer = setTimeout(restart, delay * 4);
      }
      function restart() { G.to(Array.prototype.slice.call(list.children), { opacity: 0, scale: 0.96, duration: 0.35, stagger: 0.04, onComplete: function () { Array.prototype.slice.call(list.children).forEach(function (c) { c.remove(); }); i = 0; if (running) timer = setTimeout(add, 400); } }); }
      ST.create({ trigger: list, start: 'top 85%', end: 'bottom top', onToggle: function (s) {
        running = s.isActive; clearTimeout(timer);
        if (running && i < items.length) timer = setTimeout(add, i ? delay : 300); else if (running) timer = setTimeout(restart, delay);
      } });
    });
  });

  /* ── magnetic call to action ──
     Adapted from "Magnetic call-to-action button" (Codrops MagneticButtons, MIT,
     https://github.com/codrops/MagneticButtons). */
  safe('magnetic', function () {
    if (RM || !fine) return;
    var mx = -1e4, my = -1e4; addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    $$('[data-magnetic]').forEach(function (btn) {
      var text = $('.mg-text', btn), inner = $('.mg-text-in', btn), near = false, tx = 0, ty = 0, on = false;
      ST.create({ trigger: btn, start: 'top bottom', end: 'bottom top', onToggle: function (s) { on = s.isActive; } });
      function swap(up) { G.timeline().to(inner, { duration: 0.15, ease: 'power2.in', opacity: 0, y: up ? '-20%' : '20%' }).to(inner, { duration: 0.22, ease: EO, opacity: 1, startAt: { y: up ? '100%' : '-100%' }, y: '0%' }); }
      G.ticker.add(function () {
        if (!on) return;
        var r = btn.getBoundingClientRect(), cx = r.left + r.width / 2 - tx, cy = r.top + r.height / 2 - ty;
        var inR = Math.hypot(mx - cx, my - cy) < r.width * 0.75, x = 0, y = 0;
        if (inR) { x = (mx - cx) * 0.3; y = (my - cy) * 0.3; }
        if (inR !== near) { near = inR; btn.classList.toggle('is-near', near); G.killTweensOf(inner); swap(near); }
        tx = lerp(tx, x, 0.1); ty = lerp(ty, y, 0.1);
        btn.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
        text.style.transform = 'translate3d(' + (-tx * 0.6).toFixed(2) + 'px,' + (-ty * 0.6).toFixed(2) + 'px,0)';
      });
    });
  });

  /* fonts and images can change layout: re-measure once they're in */
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ST.refresh(); });
  addEventListener('load', function () { ST.refresh(); });
});
