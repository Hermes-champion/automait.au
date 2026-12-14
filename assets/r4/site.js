/* AUTOMAIT inner pages, R4 motion (no libraries). Adapted open-source motion:
   blur-to-sharp headlines (Codrops ScrollBlurTypography, MIT), tiles that lean toward a light,
   magnetic call to action (Codrops MagneticButtons, MIT), split-flap characters (Codrops TypeShuffleAnimation, MIT),
   labels that settle into a list (R4 home). Everything is finished and still for reduced motion. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  html.classList.add('js');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function ready(fn) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn, { once: true }); else fn(); }

  ready(function () {
    /* menu */
    var btn = d.querySelector('.r4n-menu'), sheet = d.getElementById('r4menu');
    if (btn && sheet) {
      var set = function (open) { btn.setAttribute('aria-expanded', String(open)); html.classList.toggle('r4-menu-open', open); if (open) { var f = sheet.querySelector('a'); if (f) setTimeout(function () { f.focus(); }, 60); } };
      btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
      sheet.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('r4-menu-open')) { set(false); btn.focus(); } });
    }

    /* nav colour: light or dark, from whatever background is under it */
    var nav = d.querySelector('.r4n');
    function lum(c) { var m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(',').map(parseFloat); if (p.length > 3 && p[3] < 0.5) return null; return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255; }
    function bgUnder(x, y) {
      var els = d.elementsFromPoint(x, y);
      for (var i = 0; i < els.length; i++) {
        var e = els[i]; if (e.closest('.r4n,.r4n-sheet')) continue;
        for (var n = e; n && n !== d.documentElement; n = n.parentElement) {
          var cs = getComputedStyle(n), l = lum(cs.backgroundColor);
          if (cs.backgroundImage && cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage) && l === null) {
            var g = cs.backgroundImage.match(/rgba?\([^)]+\)/g); if (g) { var lastL = lum(g[g.length - 1]); if (lastL !== null) return lastL; }
          }
          if (l !== null) return l;
        }
      }
      return 1;
    }
    var lastT = 0;
    function theme() {
      if (!nav) return; var now = performance.now(); if (now - lastT < 100) return; lastT = now;
      var t = bgUnder(innerWidth / 2, 40) < 0.45 ? 'dark' : 'light';
      if (nav.getAttribute('data-theme') !== t) nav.setAttribute('data-theme', t);
    }
    addEventListener('scroll', theme, { passive: true }); addEventListener('resize', theme); theme(); setTimeout(theme, 300);

    /* headlines settle out of a blur */
    $$('[data-blur], .phero h1').forEach(function (h, k) {
      if (RM || h.__done) return; h.__done = true;
      var parts = []; (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) { var words = c.textContent.split(/(\s+)/); var frag = d.createDocumentFragment(); words.forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(w)); return; } var s = d.createElement('span'); s.className = 'w8'; s.textContent = w; frag.appendChild(s); parts.push(s); }); node.replaceChild(frag, c); }
          else if (c.nodeType === 1 && !/^(SVG|IMG|BR)$/i.test(c.tagName)) walk(c);
        });
      })(h);
      parts.forEach(function (s, i) { s.style.setProperty('--d', (0.08 + i * 0.06).toFixed(2) + 's'); });
      h.classList.add('bw');
      if (h.closest('.phero') || !('IntersectionObserver' in window)) { requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('in'); }); }); return; }
      var iob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { h.classList.add('in'); iob.disconnect(); } }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
      iob.observe(h);
    });

    /* reveal on scroll: section heads, cards, rows */
    var targets = $$('.rv, main section .head, .r4-big, .r4-p, .pc, .sc, .tp, .op, .panel2, .plist li, .r4-svc, .r4-kit, .r4-row, .how4 li, .tbanner, .r4-win, .r4-letter, .r4-quote, .r4-invite, .faq details, .prose > h2, .r4-flow li, .r4-sample, .r4-shot, .r4-week li, .r4-path li, .r4-chips3 li, .r4-soon, .r4-next, .r4-case-txt').filter(function (el) { return !el.closest('.phero') && !el.hasAttribute('data-blur'); });
    targets.forEach(function (el) { el.classList.add('rv'); });
    if (RM || !('IntersectionObserver' in window)) { targets.forEach(function (el) { el.classList.add('in'); }); }
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var el = e.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0; el.style.transitionDelay = Math.min(sib, 6) * 60 + 'ms'; el.classList.add('in'); io.unobserve(el); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      targets.forEach(function (el) { io.observe(el); });
    }

    /* tiles lean toward a light that follows the pointer */
    var leans = $$('[data-lean]');
    if (leans.length && FINE && !RM) {
      var L = { x: innerWidth / 2, y: innerHeight * 0.2 }, T = { x: L.x, y: L.y }, on = false, ptr = false;
      addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; T.x = e.clientX; T.y = e.clientY; ptr = true; }, { passive: true });
      (function loop(t) {
        if (!ptr) { T.x = innerWidth * (0.5 + 0.3 * Math.sin(t / 2800)); T.y = innerHeight * 0.18; }
        L.x += (T.x - L.x) * 0.07; L.y += (T.y - L.y) * 0.07;
        leans.forEach(function (el) {
          var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
          var dx = Math.max(-0.6, Math.min(0.6, (L.x - (r.left + r.width / 2)) / innerWidth)), dy = Math.max(-0.6, Math.min(0.6, (L.y - (r.top + r.height / 2)) / innerHeight));
          el.style.setProperty('--ry', (dx * 14).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-dy * 8).toFixed(2) + 'deg');
        });
        requestAnimationFrame(loop);
      })(0);
    }

    /* steps float in scattered and settle into a list as they scroll into view */
    $$('.r4-steps').forEach(function (list) {
      var strips = $$('.r4-strip', list), ps = $$('.r4-step p', list); if (RM || innerWidth < 760) return;
      var R = [[-34, -26, -12], [28, -30, 9], [-20, 22, 7], [36, 18, -10], [-6, 34, 13], [22, -14, -6]];
      function upd() {
        var r = list.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * 0.92 - r.top) / (innerHeight * 0.7)));
        strips.forEach(function (s, i) {
          var k = Math.max(0, Math.min(1, (p - i * 0.07) / 0.6)), e = 1 - Math.pow(1 - k, 3), q = R[i % R.length];
          s.style.transform = 'translate(' + (q[0] * 1.5 * (1 - e)).toFixed(1) + '%,' + (q[1] * 3 * (1 - e)).toFixed(1) + '%) rotate(' + (q[2] * (1 - e)).toFixed(2) + 'deg)';
          s.style.opacity = (0.5 + 0.5 * e).toFixed(3);
        });
        ps.forEach(function (el, i) { var k = Math.max(0, Math.min(1, (p - 0.55 - i * 0.04) / 0.25)); el.style.opacity = k.toFixed(3); el.style.transform = 'translateX(' + (-14 * (1 - k)).toFixed(1) + 'px)'; });
      }
      addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    });

    /* split-flap characters (session invite "coming soon") */
    $$('[data-flap]').forEach(function (box) {
      var flaps = $$('.flap', box), GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      if (RM || !('IntersectionObserver' in window)) return;
      var io2 = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; io2.disconnect();
        flaps.forEach(function (f, i) { var fin = f.textContent, n = 0, iv = setInterval(function () { n++; if (n > 8 + i * 2) { f.textContent = fin; clearInterval(iv); } else f.textContent = GL[(Math.random() * GL.length) | 0]; }, 55); });
      }, { threshold: 0.6 });
      io2.observe(box);
    });

    /* notifications arrive one by one when the phone comes into view (Magic UI Animated List, MIT, rebuilt without React) */
    $$('[data-notes]').forEach(function (box) {
      var notes = $$('.r4-note', box), gap = +box.getAttribute('data-notes') || 650;
      if (RM || !('IntersectionObserver' in window)) { notes.forEach(function (n) { n.classList.add('on'); }); return; }
      var ion = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; ion.disconnect();
        notes.forEach(function (n, i) { setTimeout(function () { n.classList.add('on'); }, 300 + i * gap); });
      }, { threshold: 0.3 });
      ion.observe(box);
    });

    /* magnetic call to action */
    $$('[data-magnetic]').forEach(function (b) {
      if (!FINE || RM) return;
      var text = b.querySelector('.mg-text'), inner = b.querySelector('.mg-text-in'), mx = -1e4, my = -1e4, tx = 0, ty = 0, near = false;
      addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
      (function tick() {
        var r = b.getBoundingClientRect();
        if (r.bottom > -50 && r.top < innerHeight + 50) {
          var cx = r.left + r.width / 2 - tx, cy = r.top + r.height / 2 - ty, inR = Math.hypot(mx - cx, my - cy) < r.width * 0.75, x = 0, y = 0;
          if (inR) { x = (mx - cx) * 0.3; y = (my - cy) * 0.3; }
          if (inR !== near) { near = inR; b.classList.toggle('is-near', near); if (inner && inner.animate) inner.animate([{ transform: 'translateY(' + (near ? '-100%' : '100%') + ')', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' }); }
          tx += (x - tx) * 0.1; ty += (y - ty) * 0.1;
          b.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
          if (text) text.style.transform = 'translate3d(' + (-tx * 0.6).toFixed(2) + 'px,' + (-ty * 0.6).toFixed(2) + 'px,0)';
        }
        requestAnimationFrame(tick);
      })();
    });
  });
})();
