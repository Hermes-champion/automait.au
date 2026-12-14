/* AUTOMAIT R4: the paper world (three.js 0.187.0). Built on R2's paper storm engine.
   Night: a storm of real-looking paperwork under one desk lamp, a visible beam with dust in it, the cursor as a draught.
   Scroll: 3 copies of one form line up (9:18pm), the chasing pile lands under the lamp (10:42pm), the same emails heap
   up (11:57pm), then everything arcs into labelled piles while the sky turns to dawn (1:30am onward). */
const R4 = window.__R4 || (window.__R4 = {});
const K = R4.K;
const html = document.documentElement;
const QS = new URLSearchParams(location.search);
const STILL = QS.get('still');
const DEBUG = QS.has('debug');
let stopLoop = null;
function fail(e) {
  html.classList.add('no-gl'); html.classList.remove('gl-on'); R4.glFailed = true;
  if (stopLoop) stopLoop();
  if (DEBUG && e) console.warn('[r4 gl]', e);
}
if (html.classList.contains('rm') && !STILL) fail();
else {
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => boot().catch(fail)));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true }); else go();
}

async function boot() {
  const THREE = await import('three');
  const [{ RoomEnvironment }] = await Promise.all([import('three/addons/environments/RoomEnvironment.js')]);
  try {
    await Promise.race([
      Promise.all(['800 24px "Anybody"', '500 20px "Schibsted Grotesk"', '20px "Martian Mono"', '500 30px "Caveat"'].map(f => document.fonts.load(f))),
      new Promise(r => setTimeout(r, 2600))
    ]);
  } catch (e) { /* draw with fallbacks */ }

  /* ---------------- helpers ---------------- */
  const PHONE = matchMedia('(max-width: 860px)').matches || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820);
  const sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const env4 = (v, k) => smooth(k[0], k[1], v) * (1 - smooth(k[2], k[3], v));
  const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- the document atlas: 40 believable, generic documents (from R2) ---------------- */
  const COLS = 8, ROWS = 5, CW = PHONE ? 192 : 384, KS = CW / 256, CH = Math.round(362 * KS);
  const AW = COLS * CW, AH = ROWS * CH;
  const atlas = document.createElement('canvas'); atlas.width = AW; atlas.height = AH;
  const ag = atlas.getContext('2d');
  const r = mulberry(1407);
  const nzc = document.createElement('canvas'); nzc.width = nzc.height = 96;
  { const ng = nzc.getContext('2d'), id = ng.createImageData(96, 96); for (let i = 0; i < id.data.length; i += 4) { const v = 225 + (r() * 30 | 0); id.data[i] = v; id.data[i + 1] = v; id.data[i + 2] = v - 4; id.data[i + 3] = r() * 22 | 0; } ng.putImageData(id, 0, 0); }
  const noise = ag.createPattern(nzc, 'repeat');
  const INK = '#2a2b30', GREY = '#86888d', BAR = '#cfd0cb', BAR2 = '#e1e1dc', RULE = '#d4d4ce', FILL = '#eeede7', PEN = '#26356b', RED = '#c0463a';
  const SANS = '"Schibsted Grotesk", Arial, sans-serif', DISP = '"Anybody", Arial, sans-serif', MONO = '"Martian Mono", Consolas, monospace', HAND = '"Caveat", "Segoe Print", cursive';
  const rr = (g, x, y, w, h, rad) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, rad); else g.rect(x, y, w, h); };
  const paper = (g, col = '#fbfbf8', w = 256, h = 362) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(90,80,60,.05)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = noise; g.fillRect(0, 0, w, h); };
  const T = (g, s, x, y, size, o = {}) => { g.font = `${o.w || 400} ${size}px ${o.f || SANS}`; g.fillStyle = o.c || INK; g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
  const bar = (g, x, y, w, h = 3, c = BAR) => { g.fillStyle = c; rr(g, x, y, w, h, h / 2); g.fill(); };
  const para = (g, x, y, w, n, gap = 7.5, c = BAR) => { for (let i = 0; i < n; i++) bar(g, x, y + i * gap, w * (i === n - 1 ? 0.3 + r() * 0.4 : 0.8 + r() * 0.2), 3, c); };
  const line = (g, x1, y1, x2, y2, c = RULE, lw = 0.8) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const hand = (g, s, x, y, size = 12, c = PEN, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); T(g, s, 0, 0, size, { f: HAND, c, w: 500 }); g.restore(); };
  const field = (g, label, x, y, w, val, vs = 12) => { T(g, label, x, y, 6.2, { c: GREY, w: 500 }); line(g, x, y + 13, x + w, y + 13, '#cfcfc9', 0.7); if (val) hand(g, val, x + 2, y + 11.5, vs, PEN, (r() - 0.5) * 0.035); };
  const check = (g, x, y, on, label) => { g.strokeStyle = '#8a8c90'; g.lineWidth = 0.8; g.strokeRect(x, y, 7, 7); if (on) { g.strokeStyle = PEN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 1, y + 3.8); g.lineTo(x + 3, y + 6.4); g.lineTo(x + 8.5, y - 1.5); g.stroke(); } if (label) T(g, label, x + 11, y + 6.5, 6.8, { c: '#55575c' }); };
  const logo = (g, x, y, s = 20) => { g.fillStyle = '#e2e1db'; rr(g, x, y, s, s, 4); g.fill(); bar(g, x + s + 7, y + 4, 52, 4, '#bdbdb7'); bar(g, x + s + 7, y + 12, 34, 3, BAR2); };
  const sig = (g, x, y, w = 60) => { g.strokeStyle = PEN; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 7; i++) g.bezierCurveTo(x + (i - 0.66) * w / 7, y - 8 + r() * 4, x + (i - 0.33) * w / 7, y + 6 - r() * 4, x + i * w / 7, y + (r() - 0.5) * 3); g.stroke(); };
  const hl = (g, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(255,212,60,.8)'; rr(g, x, y, w, h, 2); g.fill(); g.restore(); };
  const scrib = (g, x, y, w) => { g.strokeStyle = PEN; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 5; i++) g.quadraticCurveTo(x + (i - 0.5) * w / 5, y - 5 + r() * 6, x + i * w / 5, y - r() * 2); g.stroke(); };
  const barcode = (g, x, y, w, h) => { let cx = x; g.fillStyle = INK; while (cx < x + w - 2) { const bw = 0.6 + r() * 2.2; g.fillRect(cx, y, bw, h); cx += bw + 0.8 + r() * 1.8; } };
  const stampTo = (g, s, x, y, rot, c = RED, size = 14) => {
    const oc = document.createElement('canvas'), w = Math.ceil(size * s.length * 0.82 + 30), h = Math.ceil(size * 2.1);
    oc.width = w * 2; oc.height = h * 2; const o = oc.getContext('2d'); o.scale(2, 2);
    o.font = `800 ${size}px ${DISP}`; const bw = Math.min(w - 4, o.measureText(s).width + 18);
    o.strokeStyle = c; o.lineWidth = 2.2; rr(o, (w - bw) / 2, 3, bw, h - 6, 4); o.stroke();
    o.fillStyle = c; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(s, w / 2, h / 2 + 0.5);
    o.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 80; i++) { o.globalAlpha = 0.25 + r() * 0.6; o.fillRect(r() * w, r() * h, 0.6 + r() * 1.8, 0.6 + r() * 1.4); }
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.85; g.drawImage(oc, -w / 2, -h / 2, w, h); g.restore();
  };
  const header = (g, title, num, size = 13.5) => { logo(g, 18, 18); T(g, title, 238, 31, size, { w: 800, f: DISP, a: 'right' }); if (num) T(g, num, 238, 43, 6.6, { f: MONO, c: '#5e6065', a: 'right' }); line(g, 18, 55, 238, 55, '#cfcfc9', 0.8); };
  const bill = (title, num, rows, total, o = {}) => g => {
    paper(g); header(g, title, num);
    T(g, o.to || 'Bill to', 18, 71, 6.4, { c: GREY, w: 600 }); bar(g, 18, 77, 70, 3.2, '#c2c3be'); bar(g, 18, 84, 56); bar(g, 18, 91, 62);
    T(g, 'Date', 156, 71, 6.4, { c: GREY, w: 600 }); T(g, o.date || '12/03', 238, 71, 6.4, { f: MONO, a: 'right' });
    T(g, o.dl || 'Due', 156, 83, 6.4, { c: GREY, w: 600 }); T(g, o.due || '26/03', 238, 83, 6.4, { f: MONO, a: 'right' });
    g.fillStyle = FILL; g.fillRect(18, 106, 220, 14);
    T(g, 'Description', 23, 115.5, 6.2, { w: 600, c: '#55575c' }); T(g, 'Qty', 172, 115.5, 6.2, { w: 600, c: '#55575c', a: 'right' }); T(g, 'Amount', 233, 115.5, 6.2, { w: 600, c: '#55575c', a: 'right' });
    rows.forEach((rw, i) => { const y = 134 + i * 17; T(g, rw[0], 23, y, 7.2, { c: '#3b3c40' }); T(g, rw[1], 172, y, 6.4, { f: MONO, a: 'right' }); T(g, rw[2], 233, y, 6.4, { f: MONO, a: 'right' }); line(g, 18, y + 6, 238, y + 6, '#e6e6e1', 0.6); });
    let ty = 134 + rows.length * 17 + 14;
    if (o.sub) { T(g, 'Subtotal', 172, ty, 6.6, { c: GREY, a: 'right' }); T(g, o.sub, 233, ty, 6.4, { f: MONO, a: 'right' }); ty += 12; }
    if (o.gst) { T(g, 'GST', 172, ty, 6.6, { c: GREY, a: 'right' }); T(g, o.gst, 233, ty, 6.4, { f: MONO, a: 'right' }); ty += 12; }
    g.fillStyle = INK; g.fillRect(140, ty - 5, 98, 16); T(g, 'Total', 146, ty + 6, 7.2, { w: 700, c: '#fbfbf8' }); T(g, total, 233, ty + 6, 7.2, { f: MONO, c: '#fbfbf8', a: 'right' });
    para(g, 18, 296, 140, 3, 7, BAR2); if (o.code) barcode(g, 172, 294, 66, 18);
    if (o.sign) { T(g, 'Accepted by', 18, 326, 6.2, { c: GREY, w: 600 }); line(g, 18, 343, 120, 343, '#cfcfc9'); sig(g, 22, 338, 56); }
    if (o.stamp) stampTo(g, o.stamp, o.sx || 150, o.sy || 254, o.sr || -0.24, o.sc || RED, 15);
  };
  const form = (title, num, fields, o = {}) => g => {
    paper(g); header(g, title, num, o.ts || 12.5);
    let y = 68;
    fields.forEach(f => {
      if (f[0] === 'check') { let x = 18; f[1].forEach((lab, i) => { check(g, x, y, f[2] && f[2][i], lab); x += 20 + lab.length * 3.5; }); y += 21; }
      else if (f[0] === 'box') { T(g, f[1], 18, y, 6.2, { c: GREY, w: 500 }); g.strokeStyle = '#cfcfc9'; g.lineWidth = 0.7; g.strokeRect(18, y + 5, 220, f[2]); (f[3] || []).forEach((s, i) => hand(g, s, 25, y + 21 + i * 15, 12.5)); y += f[2] + 19; }
      else if (f[0] === 'boxes') { T(g, f[1], 18, y, 6.2, { c: GREY, w: 500 }); for (let i = 0; i < f[2]; i++) { g.strokeStyle = '#cfcfc9'; g.lineWidth = 0.7; g.strokeRect(18 + i * 13, y + 5, 12, 14); if (f[3] && f[3][i]) hand(g, f[3][i], 21 + i * 13, y + 17, 11); } y += 31; }
      else { field(g, f[0], 18, y, f[2] || 220, f[1]); y += 27; }
    });
    if (o.sign) { T(g, 'Signature', 18, y + 10, 6.2, { c: GREY, w: 500 }); line(g, 18, y + 29, 132, y + 29, '#cfcfc9'); if (o.sign !== 'blank') sig(g, 24, y + 24, 62); else hand(g, 'sign here', 30, y + 24, 12, RED, -0.04); T(g, 'Date', 150, y + 10, 6.2, { c: GREY, w: 500 }); line(g, 150, y + 29, 238, y + 29, '#cfcfc9'); if (o.sign !== 'blank') hand(g, o.date || '14/3', 156, y + 26, 12); }
    if (o.tear) { g.setLineDash([3, 3]); line(g, 8, o.tear, 248, o.tear, '#b4b4ae', 0.8); g.setLineDash([]); T(g, 'Please return this part', 18, o.tear + 16, 6.4, { c: GREY }); para(g, 18, o.tear + 26, 200, 3, 7, BAR2); }
    if (o.hl) o.hl.forEach(h => hl(g, h[0], h[1], h[2], h[3]));
    if (o.foot) para(g, 18, 318, 160, 3, 7, BAR2);
  };
  const letter = (title, o = {}) => g => {
    paper(g); logo(g, 18, 18); para(g, 168, 20, 70, 3, 6, BAR2);
    T(g, o.date || '14 March', 18, 72, 7, { c: '#55575c' });
    T(g, title, 18, 95, o.ts || 11.5, { w: 800, f: DISP }); if (o.sub) T(g, o.sub, 18, 109, 7.6, { c: '#3b3c40', w: 600 });
    para(g, 18, 124, 220, 6); para(g, 18, 176, 220, 5); para(g, 18, 220, 220, o.checks ? 2 : 4);
    if (o.checks) { let y = 246; o.checks.forEach(c => { check(g, 18, y, c[1], c[0]); y += 14; }); }
    sig(g, 22, 318, 64); bar(g, 18, 330, 64, 3, '#c9c9c4'); bar(g, 18, 337, 42, 3, BAR2);
  };
  const table = (title, cols, rows, o = {}) => g => {
    paper(g); header(g, title, o.num, o.ts || 12.5);
    const x0 = 18, x1 = 238, y0 = 66, rh = o.rh || 17, cw = (x1 - x0) / cols.length;
    g.fillStyle = FILL; g.fillRect(x0, y0, x1 - x0, 14);
    cols.forEach((c, i) => T(g, c, x0 + 4 + i * cw, y0 + 9.6, 6, { w: 600, c: '#55575c' }));
    rows.forEach((rw, ri) => {
      const y = y0 + 14 + ri * rh; line(g, x0, y + rh, x1, y + rh, '#e3e3de', 0.6);
      rw.forEach((cell, ci) => {
        if (cell == null) return; const x = x0 + 4 + ci * cw;
        if (typeof cell === 'object') {
          if (cell.hl) hl(g, x - 3, y + 2, cw - 4, rh - 4);
          if (cell.h) hand(g, cell.h, x, y + rh - 4, 12);
          if (cell.s) scrib(g, x, y + rh - 6, cw * 0.7);
          if (cell.m) T(g, cell.m, x, y + rh - 5, 6.2, { f: MONO });
          if (cell.c) { g.strokeStyle = RED; g.lineWidth = 1; g.beginPath(); g.ellipse(x + 6, y + rh / 2 + 0.5, 11, 7, -0.12, 0, 6.3); g.stroke(); }
        } else T(g, cell, x, y + rh - 5.5, 6.4, { f: ci === 0 ? SANS : MONO, c: '#3b3c40' });
      });
    });
    for (let i = 1; i < cols.length; i++) line(g, x0 + i * cw, y0, x0 + i * cw, y0 + 14 + rows.length * rh, '#ecebe6', 0.6);
    if (o.foot) T(g, o.foot, x1, y0 + 14 + rows.length * rh + 16, 6.8, { f: MONO, a: 'right', w: 600 });
    para(g, 18, 318, 150, 3, 7, BAR2);
  };
  const roster = () => g => {
    paper(g); header(g, 'ROSTER', 'Week 11');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], x0 = 52, cw = 26.5, y0 = 70;
    days.forEach((dd, i) => T(g, dd, x0 + i * cw + cw / 2, y0, 6.2, { w: 600, c: '#55575c', a: 'center' }));
    for (let s = 0; s < 7; s++) {
      const y = y0 + 10 + s * 30; bar(g, 18, y + 10, 26, 3.2, '#c3c4bf');
      for (let dd = 0; dd < 7; dd++) { if (r() > 0.42) { g.fillStyle = r() > 0.82 ? 'rgba(255,210,60,.75)' : '#e3e2dc'; rr(g, x0 + dd * cw + 2, y + 3, cw - 4, 20, 3); g.fill(); T(g, r() > 0.5 ? '7-3' : '3-11', x0 + dd * cw + cw / 2, y + 16, 5.2, { f: MONO, a: 'center', c: '#55575c' }); } }
      line(g, 18, y + 27, 238, y + 27, '#ebebe6', 0.6);
    }
    hand(g, 'swap Sat?', 150, 312, 14, PEN, -0.06);
  };
  const sticky = (lines, o = {}) => g => {
    const s = 256; g.fillStyle = o.col || '#FFD84D'; g.fillRect(0, 0, s, s);
    const gr = g.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.16, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(120,80,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, s, s);
    g.globalAlpha = 0.7; g.fillStyle = noise; g.fillRect(0, 0, s, s); g.globalAlpha = 1;
    lines.forEach((ln, i) => hand(g, ln, 26, 92 + i * 58, 50, '#25262b', -0.05 + r() * 0.06));
    if (o.ul) line(g, 28, 92 + (lines.length - 1) * 58 + 12, 28 + o.ul, 92 + (lines.length - 1) * 58 + 9, '#25262b', 2.6);
  };
  const receipt = (items, total) => g => {
    const w = 137, x0 = (256 - w) / 2, h = 362, n = 20, step = w / n;
    g.save(); g.translate(x0, 0);
    g.beginPath(); g.moveTo(0, 6);
    for (let i = 0; i <= n; i++) g.lineTo(i * step, i % 2 ? 0 : 6);
    g.lineTo(w, h - 6);
    for (let i = n; i >= 0; i--) g.lineTo(i * step, i % 2 ? h : h - 6);
    g.closePath(); g.fillStyle = '#fbfaf6'; g.fill();
    g.save(); g.clip(); g.fillStyle = noise; g.fillRect(0, 0, w, h); g.restore();
    T(g, 'HARDWARE CO', w / 2, 34, 8, { f: MONO, a: 'center', w: 600 }); bar(g, 30, 42, 77, 2.6, BAR2); bar(g, 40, 48, 57, 2.6, BAR2);
    T(g, '14/03  07:12', w / 2, 66, 5.8, { f: MONO, a: 'center', c: '#55575c' });
    g.setLineDash([2, 2]); line(g, 10, 74, w - 10, 74, '#b5b5af', 0.7); g.setLineDash([]);
    items.forEach((it, i) => { const y = 90 + i * 14; T(g, it[0], 12, y, 5.8, { f: MONO }); T(g, it[1], w - 12, y, 5.8, { f: MONO, a: 'right' }); });
    const ty = 90 + items.length * 14 + 10;
    g.setLineDash([2, 2]); line(g, 10, ty - 6, w - 10, ty - 6, '#b5b5af', 0.7); g.setLineDash([]);
    T(g, 'TOTAL', 12, ty + 8, 7, { f: MONO, w: 600 }); T(g, total, w - 12, ty + 8, 7, { f: MONO, a: 'right', w: 600 });
    T(g, 'EFTPOS APPROVED', w / 2, ty + 30, 5.4, { f: MONO, a: 'center', c: '#55575c' });
    barcode(g, 22, h - 64, w - 44, 22); T(g, 'THANK YOU', w / 2, h - 28, 5.8, { f: MONO, a: 'center', c: '#55575c' });
    g.restore();
  };
  const envelope = (o = {}) => g => {
    const w = 256, h = 181; g.fillStyle = o.win ? '#f6f5f0' : '#d9c39b'; g.fillRect(0, 0, w, h); g.fillStyle = noise; g.fillRect(0, 0, w, h);
    if (!o.win) { g.strokeStyle = 'rgba(90,64,30,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(80,70,50,.06)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (o.win) { g.fillStyle = 'rgba(222,226,229,.95)'; rr(g, 24, 92, 122, 52, 4); g.fill(); g.strokeStyle = 'rgba(150,156,162,.55)'; g.lineWidth = 0.8; g.stroke(); bar(g, 33, 104, 70, 3.6, '#979a9e'); bar(g, 33, 113, 90, 3, '#b2b4b7'); bar(g, 33, 121, 62, 3, '#b2b4b7'); bar(g, 33, 129, 44, 3, '#b2b4b7'); T(g, 'PRIORITY', 24, 34, 6.4, { f: MONO, c: '#55575c' }); }
    else { hand(g, 'Accounts', 74, 104, 22); bar(g, 76, 116, 100, 3, '#b8b8b2'); bar(g, 76, 125, 80, 3, '#b8b8b2'); }
    g.strokeStyle = '#c9c9c3'; g.lineWidth = 0.8; g.strokeRect(w - 60, 16, 42, 46);
    if (!o.win) { g.fillStyle = '#e8c94e'; g.fillRect(w - 57, 19, 36, 40); g.strokeStyle = 'rgba(0,0,0,.18)'; g.setLineDash([1.5, 1.5]); g.strokeRect(w - 57, 19, 36, 40); g.setLineDash([]); }
    if (o.urgent) stampTo(g, 'URGENT', 70, 48, -0.12, RED, 12);
  };
  const email = subj => g => {
    paper(g); T(g, 'Inbox', 18, 27, 6.4, { f: MONO, c: GREY }); line(g, 18, 33, 238, 33, '#cfcfc9');
    T(g, 'From:', 18, 49, 6.6, { w: 600, c: '#55575c' }); bar(g, 52, 45, 86, 3, '#c6c6c0');
    T(g, 'To:', 18, 61, 6.6, { w: 600, c: '#55575c' }); bar(g, 52, 57, 60, 3, '#c6c6c0');
    T(g, 'Date:', 18, 73, 6.6, { w: 600, c: '#55575c' }); T(g, 'Sun 9:12 pm', 52, 73, 6.2, { f: MONO });
    T(g, 'Subject:', 18, 91, 6.6, { w: 600, c: '#55575c' }); T(g, subj, 54, 91, 7.6, { w: 700 });
    line(g, 18, 99, 238, 99, '#e1e1dc'); para(g, 18, 113, 220, 4);
    g.fillStyle = '#d8d8d2'; g.fillRect(18, 150, 1.6, 54); para(g, 26, 152, 200, 6, 8, BAR2);
    para(g, 18, 218, 220, 3); para(g, 18, 252, 150, 2);
  };
  const appt = () => g => {
    paper(g, '#fdfdfb'); T(g, 'Appointment', 24, 46, 17, { w: 800, f: DISP }); T(g, 'reminder', 24, 64, 17, { w: 800, f: DISP, c: '#8a8c90' }); line(g, 24, 78, 232, 78, '#d6d6d0');
    field(g, 'Day', 24, 100, 200, 'Tuesday', 18); field(g, 'Time', 24, 136, 200, '2:30 pm', 18); field(g, 'With', 24, 172, 200, '', 18);
    para(g, 24, 210, 200, 3); T(g, 'Please arrive 10 minutes early', 24, 256, 7.6, { c: '#55575c' }); bar(g, 24, 300, 120, 3, BAR2); bar(g, 24, 308, 90, 3, BAR2);
  };
  const classPass = () => g => {
    paper(g, '#fdfdfb'); T(g, '10 CLASS', 24, 54, 24, { w: 800, f: DISP }); T(g, 'PASS', 24, 80, 24, { w: 800, f: DISP, c: '#8a8c90' }); field(g, 'Name', 24, 104, 208, '', 12);
    for (let i = 0; i < 10; i++) {
      const cx = 50 + (i % 5) * 39, cy = 176 + ((i / 5) | 0) * 50;
      g.strokeStyle = '#bdbdb7'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 13, 0, 6.283); g.stroke(); T(g, String(i + 1), cx, cy + 3, 7, { f: MONO, a: 'center', c: '#9a9ca0' });
      if (i < 6) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx + (r() - 0.5) * 2, cy + (r() - 0.5) * 2, 7.5, 0, 6.283); g.fill(); g.restore(); }
    }
    T(g, 'Valid 3 months', 24, 304, 7, { c: '#55575c' }); bar(g, 24, 316, 100, 3, BAR2);
  };
  const shipLabel = () => g => {
    paper(g); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(12, 12, 232, 338);
    T(g, 'PRIORITY', 24, 43, 17, { w: 800, f: DISP }); g.fillStyle = INK; g.fillRect(172, 24, 60, 26); T(g, 'P', 202, 43, 17, { w: 800, f: DISP, c: '#fbfbf8', a: 'center' });
    line(g, 12, 60, 244, 60, INK, 1.4); T(g, 'SHIP TO', 24, 80, 7, { w: 700 }); bar(g, 24, 90, 150, 5, '#9fa09d'); bar(g, 24, 101, 120, 4, '#b9b9b3'); bar(g, 24, 111, 96, 4, '#b9b9b3'); bar(g, 24, 121, 60, 4, '#b9b9b3');
    line(g, 12, 140, 244, 140, INK, 1.4); barcode(g, 28, 158, 200, 70); T(g, '4471 0093 2216 08', 128, 244, 7, { f: MONO, a: 'center' });
    line(g, 12, 260, 244, 260, INK, 1.4); T(g, 'FROM', 24, 280, 7, { w: 700 }); bar(g, 24, 290, 110, 4, '#b9b9b3'); bar(g, 24, 300, 80, 4, '#b9b9b3'); T(g, '1 of 1', 232, 332, 7, { f: MONO, a: 'right' });
  };
  const checklist = (title, items, ticks, o = {}) => g => {
    paper(g); header(g, title, o.num, o.ts || 12.5);
    items.forEach((it, i) => { const y = 78 + i * 22; check(g, 22, y, ticks[i]); T(g, it, 38, y + 6.6, 7.8, { c: '#3b3c40' }); line(g, 38, y + 12.5, 238, y + 12.5, '#ecece7', 0.6); if (o.notes && o.notes[i]) hand(g, o.notes[i], 158, y + 8, 12.5); });
    para(g, 18, 300, 150, 3, 7, BAR2);
  };
  const quoteBlank = () => g => {
    paper(g, '#fcfcfa'); T(g, 'Quote', 22, 42, 18, { w: 800, f: DISP });
    T(g, 'Prepared for your business', 22, 58, 7.2, { c: '#6b6d72' }); line(g, 22, 72, 234, 72, '#dcdcd6');
    ['THE OUTCOME', 'PRICE', 'NEW SOFTWARE', 'LOCK-IN CONTRACT'].forEach((s, i) => { const y = 96 + i * 52; T(g, s, 22, y, 5.4, { f: MONO, c: '#8a8c90' }); bar(g, 22, y + 9, [150, 132, 160, 40][i], 5, '#ecebe6'); });
    line(g, 22, 316, 234, 316, '#e3e3de'); bar(g, 22, 330, 90, 3, BAR2);
  };
  const sheetDoc = () => g => {
    paper(g); T(g, 'Jobs 2026.xlsx', 18, 27, 6.4, { f: MONO, c: GREY });
    const x0 = 18, y0 = 36, cw = 36.6, rh = 13.4;
    g.fillStyle = FILL; g.fillRect(x0, y0, 220, 11);
    for (let c = 0; c < 6; c++) T(g, 'ABCDEF'[c], x0 + 18 + c * cw, y0 + 8.4, 5.6, { f: MONO, c: '#77797e', a: 'center' });
    for (let i = 0; i < 20; i++) {
      const y = y0 + 11 + i * rh; line(g, x0, y + rh, x0 + 220, y + rh, '#e6e6e1', 0.5);
      if (i === 4 || i === 12) hl(g, x0 + cw, y + 1, cw * 2, rh - 2);
      for (let c = 0; c < 6; c++) { if (c === 0) bar(g, x0 + 4, y + 5.5, 22 + r() * 8, 2.6, '#c8c8c3'); else if (r() > 0.18) T(g, (r() * 900 + 40).toFixed(c % 3 === 0 ? 0 : 2), x0 + c * cw + cw - 3, y + 9.6, 5.4, { f: MONO, a: 'right', c: '#4a4b50' }); }
    }
    for (let c = 1; c < 6; c++) line(g, x0 + c * cw, y0, x0 + c * cw, y0 + 11 + 20 * rh, '#ecebe6', 0.5);
  };

  // [kind, draw, pile]   kind: 0 A4, 1 card, 2 sticky, 3 receipt, 4 envelope.  pile: 0 invoices, 1 forms, 2 mail, 3 notes, 4 receipts, 5 bookings
  const DOCS = [
    [0, bill('TAX INVOICE', 'INV-1042', [['Labour 2.5 h', '1', '225.00'], ['Parts and fittings', '1', '186.40'], ['Call-out', '1', '90.00'], ['Disposal', '1', '45.00']], '546.40', { sub: '496.73', gst: '49.67', stamp: 'OVERDUE', code: 1 }), 0],
    [0, bill('QUOTE', 'Q-2207', [['Supply and install', '1', '2,840.00'], ['Materials', '1', '760.00'], ['Old unit removal', '1', '180.00']], '3,780.00', { sign: 1, dl: 'Valid', due: '30 days' }), 0],
    [0, form('JOB SHEET', 'No. 318', [['Customer', 'Kim, unit 4'], ['Site', '12 Example St'], ['Phone', '04xx xxx 318'], ['box', 'Job', 58, ['Replace HWS, check valve', 'gas tap stiff']], ['check', ['Parts ordered', 'Done', 'Invoiced'], [1, 1, 0]], ['Time in / out', '7:40 / 11:15', 110]], { sign: 1 }), 1],
    [3, receipt([['PVC 40MM X4', '23.60'], ['SEALANT', '12.95'], ['FITTINGS', '31.20'], ['GLOVES', '9.90']], '77.65'), 4],
    [0, table('TIMESHEET', ['Day', 'Start', 'Finish', 'Hours'], [['Mon', '7:00', '15:30', '8.0'], ['Tue', '6:45', '16:00', '8.75'], ['Wed', '7:00', '15:00', '7.5'], ['Thu', { h: '7:10' }, { h: '3:40' }, { h: '8' }], ['Fri', '7:00', '14:00', '6.5'], ['Sat', null, null, null], ['Sun', null, null, null]], { foot: 'Total 38.75 h', num: 'Week 11' }), 0],
    [2, sticky(['Call back', 're quote!'], { ul: 150 }), 3],
    [0, form('NEW PATIENT FORM', '', [['Full name', 'Sam Example'], ['Date of birth', '02 / 07 / 1986', 140], ['boxes', 'Medicare number', 10, ['2', '4', '6', '8', '1', '3', '5', '7', '9', '0']], ['Phone', '04xx xxx 552'], ['check', ['Allergies', 'Medication', 'Pregnant'], [0, 1, 0]], ['box', 'Reason for visit', 44, ['Sore lower back']]], { sign: 1, ts: 11.5 }), 1],
    [1, appt(), 5],
    [0, letter('CONSENT FORM', { sub: 'Treatment and privacy', checks: [['I have read the information', 1], ['I agree to the treatment plan', 0], ['Send reminders by SMS', 0]] }), 1],
    [0, letter('REFERRAL', { sub: 'Re: physiotherapy assessment' }), 1],
    [2, sticky(['Missing form', 'Tue 2pm']), 3],
    [0, bill('ORDER', '#4471', [['Linen tote, natural', '2', '58.00'], ['Ceramic mug', '4', '96.00'], ['Gift wrap', '1', '6.00']], '160.00', { dl: 'Ship by', due: 'Fri', code: 1, to: 'Ship to' }), 0],
    [0, checklist('PACKING SLIP', ['Linen tote x2', 'Ceramic mug x4', 'Gift wrap', 'Thank-you card', 'Returns slip'], [1, 1, 1, 0, 1], { num: '#4471' }), 1],
    [0, table('STOCK COUNT', ['Item', 'Shelf', 'Count'], [['Mugs', 'A2', { h: '14' }], ['Totes', 'A3', { h: '6', c: 1 }], ['Candles', 'B1', { h: '22' }], ['Cards', 'B2', { h: '41' }], ['Wrap', 'C1', { h: '3', c: 1 }], ['Jars', 'C2', { h: '18' }], ['Bags', 'D1', { h: '60' }]], { num: 'Fri count' }), 0],
    [1, shipLabel(), 5],
    [2, sticky(['Where’s my', 'order? x20']), 3],
    [0, letter('DOCUMENTS NEEDED', { sub: 'Still waiting on your statements' }), 1],
    [0, checklist('DOCUMENT CHECKLIST', ['Bank statements', 'Receipts', 'Sales invoices', 'Payroll summary', 'Super contributions', 'Vehicle log'], [1, 0, 1, 0, 0, 1], { notes: ['', 'still waiting', '', '', 'chase', ''] }), 1],
    [0, letter('LETTER OF ENGAGEMENT', { sub: 'Scope and fees' }), 1],
    [2, sticky(['Chase docs', 'Friday']), 3],
    [0, table('SATURDAY BOOKINGS', ['Time', 'Name', 'Pax', 'Notes'], [['6:00', { s: 1 }, '4', { h: 'window' }], ['6:30', { s: 1 }, '2', null], ['6:30', { s: 1 }, '6', { h: 'bday' }], ['7:00', { s: 1 }, '3', null], ['7:15', { s: 1 }, '8', { h: 'IG msg' }], ['7:45', { s: 1 }, '2', null], ['8:00', { s: 1 }, '5', { h: 'call back' }]], { num: 'Sat' }), 0],
    [0, roster(), 0],
    [0, form('SUPPLIER ORDER', 'Thu', [['Milk', 'x 12'], ['Eggs', '6 trays'], ['Lemons', '5 kg'], ['Coffee beans', '4 bags'], ['Bread', 'x 20'], ['box', 'Notes', 40, ['Short on cups last week']]], { ts: 12 }), 1],
    [2, sticky(['Order milk', '+ eggs!']), 3],
    [1, classPass(), 5],
    [0, form('MEMBERSHIP FORM', '', [['Name', 'Alex Example'], ['Phone', '04xx xxx 907'], ['check', ['Monthly', '10-class pack', 'Casual'], [1, 0, 0]], ['Start date', '3 / 2'], ['box', 'Goals', 44, ['Get back to running']]], { sign: 1 }), 1],
    [2, sticky(['7am cancel', 'rebook?']), 3],
    [0, form('MAINTENANCE REQUEST', 'MR-77', [['Property', 'Unit 3, 12 Example St'], ['Tenant phone', '04xx xxx 140'], ['check', ['Plumbing', 'Electrical', 'Other'], [1, 0, 0]], ['box', 'Problem', 58, ['Leaking tap in bathroom', 'since Sunday']], ['Access', 'Weekdays after 10am']], { ts: 10.5 }), 1],
    [0, table('OPEN FOR INSPECTION', ['Day', 'Time', 'Address'], [['Sat', '10:00-10:15', { s: 1 }], ['Sat', '10:30-10:45', { s: 1 }], ['Sat', '11:00-11:15', { s: 1 }], ['Sat', '11:45-12:00', { s: 1 }], ['Wed', '5:30-5:45', { s: 1 }]], { ts: 10.5 }), 0],
    [0, letter('OWNER UPDATE', { sub: 'Your property this week' }), 1],
    [0, form('TERM 1 ENROLMENT', '', [['Student', 'Jamie Example'], ['Year level', '4', 90], ['Parent phone', '04xx xxx 266'], ['check', ['Medical form', 'Photo consent', 'Fees paid'], [1, 0, 0]], ['box', 'Notes', 40, ['Bus pass needed']]], { sign: 1 }), 1],
    [0, form('PERMISSION SLIP', '', [['Excursion', 'Museum visit'], ['Date', 'Friday 21 March'], ['Student', 'Jamie Example'], ['check', ['I give permission', 'Lunch packed'], [0, 0]]], { sign: 'blank', tear: 262 }), 1],
    [0, table('VOLUNTEER ROSTER', ['Day', 'Task', 'Name'], [['Mon', 'Canteen', { s: 1 }], ['Tue', 'Canteen', null], ['Wed', 'Library', { s: 1 }], ['Thu', 'Canteen', null], ['Fri', 'Sport', { s: 1 }], ['Sat', 'Working bee', null]], { ts: 11.5 }), 0],
    [2, sticky(['Payment', 'reminder?']), 3],
    [4, envelope({ win: 1 }), 2],
    [4, envelope({ urgent: 1 }), 2],
    [0, email('Re: Re: quote for Tuesday?'), 2],
    [0, form('CUSTOMER DETAILS', '', [['Name', 'Kim, unit 4'], ['Phone', '04xx xxx 318'], ['Email', 'kim@example.com'], ['Address', '12 Example St'], ['box', 'Notes', 50, ['Wants a quote by Friday']]], { hl: [[16, 70, 150, 15], [16, 97, 150, 15]] }), 1],
    [0, quoteBlank(), 0],
    [0, sheetDoc(), 0],
  ];
  DOCS.forEach((dd, i) => { ag.save(); ag.translate((i % COLS) * CW, ((i / COLS) | 0) * CH); ag.scale(KS, KS); ag.beginPath(); ag.rect(0, 0, 256, 362); ag.clip(); try { dd[1](ag); } catch (e) { /* skip a broken doc */ } ag.restore(); });

  const KSC = [[1, 1], [0.74, 0.74], [0.68, 0.481], [0.5, 0.933], [1.28, 0.64]];
  const KUV = [[0, 0, 256, 362], [0, 0, 256, 362], [0, 0, 256, 256], [59.5, 0, 137, 362], [0, 0, 256, 181]];
  const KTH = [0.0062, 0.007, 0.0045, 0.004, 0.012];
  function uvOf(doc, out, o) {
    const k = DOCS[doc][0], u = KUV[k], cx = (doc % COLS) * CW, cy = ((doc / COLS) | 0) * CH;
    const px = cx + u[0] * KS + 1, py = cy + u[1] * KS + 1, pw = u[2] * KS - 2, ph = u[3] * KS - 2;
    out[o] = px / AW; out[o + 1] = 1 - (py + ph) / AH; out[o + 2] = pw / AW; out[o + 3] = ph / AH;
  }

  /* ---------------- renderer, scene, night light ---------------- */
  const canvas = document.getElementById('gl');
  { const tc = document.createElement('canvas'), tg = tc.getContext('webgl2'); if (!tg) throw new Error('WebGL2 unavailable'); const lose = tg.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !PHONE, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, PHONE ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  const vpW = () => document.documentElement.clientWidth || innerWidth;
  renderer.setSize(vpW(), innerHeight, true);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.08;
  pmrem.dispose();
  const NIGHT = new THREE.Color('#0B0F17'), DAWN = new THREE.Color('#1B2846');
  const FLOOR_N = new THREE.Color('#141922'), FLOOR_D = new THREE.Color('#25304C');
  const SKY_N = new THREE.Color('#7f92c4'), SKY_D = new THREE.Color('#c9b8e6');
  const bgCol = new THREE.Color();
  scene.fog = new THREE.Fog(NIGHT.clone(), 15, 44);
  const hemi = new THREE.HemisphereLight(0x8fa3d0, 0x161a22, 0.3); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xbfcdf2, 0.45); moon.position.set(-8, 9, -5); scene.add(moon);
  const dawnKey = new THREE.DirectionalLight(0xffb59a, 0); dawnKey.position.set(-11, 3.4, 7); scene.add(dawnKey);
  const lamp = new THREE.SpotLight(0xffb45e, 80, 0, 0.62, 0.78, 1.35); lamp.position.set(2.1, 7.6, 2.3); lamp.target.position.set(2.0, 0, -0.3); scene.add(lamp, lamp.target);

  // the floor the lamp pools on
  const floorMat = new THREE.MeshStandardMaterial({ color: FLOOR_N.clone(), roughness: 0.93, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), floorMat); floor.rotation.x = -Math.PI / 2; floor.renderOrder = -2; scene.add(floor);

  // the visible lamp beam (soft cone, brightest along its axis) and dust drifting in it
  const DOWN = new THREE.Vector3(0, -1, 0);
  const beamGeo = new THREE.ConeGeometry(1, 1, 72, 1, true); beamGeo.translate(0, -0.5, 0);
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0.11 }, uC: { value: new THREE.Color(0xffc27a) } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV;\nvoid main(){ vY = -position.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uI; uniform vec3 uC; varying float vY; varying vec3 vN; varying vec3 vV;\nvoid main(){ float f = abs(dot(normalize(vN), normalize(vV))); float edge = pow(f, 2.0); float fall = pow(1.0 - vY, 1.35) * smoothstep(0.0, 0.05, vY); float a = uI * edge * fall; gl_FragColor = vec4(uC * a, a); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false
  });
  const beam = new THREE.Mesh(beamGeo, beamMat); beam.renderOrder = 5; beam.frustumCulled = false; scene.add(beam);
  const ND = PHONE ? 110 : 260, dPos = new Float32Array(ND * 3), dSeed = new Float32Array(ND), RD = mulberry(5);
  for (let i = 0; i < ND; i++) { const y = -(0.12 + 0.84 * RD()), a = RD() * 6.283, rr2 = Math.sqrt(RD()) * 0.86 * -y; dPos[i * 3] = Math.cos(a) * rr2; dPos[i * 3 + 1] = y; dPos[i * 3 + 2] = Math.sin(a) * rr2; dSeed[i] = RD(); }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dustGeo.setAttribute('aS', new THREE.BufferAttribute(dSeed, 1));
  const dustMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uSize: { value: 22 * dpr }, uI: { value: 0.75 } },
    vertexShader: [
      'attribute float aS; uniform float uT; uniform float uSize; uniform float uI; varying float vA;',
      'void main(){',
      '  vec3 p = position; float y0 = -p.y; float t = uT * (0.012 + aS * 0.016);',
      '  float y = fract(y0 + t); y = 0.1 + y * 0.86;',
      '  float rr = length(p.xz); vec2 dir = rr > 0.0001 ? p.xz / rr : vec2(1.0, 0.0);',
      '  float rad = rr / max(y0, 0.05) * y;',
      '  vec3 q = vec3(dir * rad, -y);',
      '  q.x += sin(uT * 0.37 + aS * 31.0) * 0.035 * y; q.z += cos(uT * 0.29 + aS * 23.0) * 0.035 * y;',
      '  vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv;',
      '  float tw = 0.55 + 0.45 * sin(uT * (0.7 + aS) + aS * 40.0);',
      '  vA = uI * tw * smoothstep(0.1, 0.22, y) * (1.0 - smoothstep(0.78, 0.96, y));',
      '  gl_PointSize = uSize * (0.45 + aS) / -mv.z;',
      '}'].join('\n'),
    fragmentShader: 'varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); float a = smoothstep(0.5, 0.05, d) * vA; gl_FragColor = vec4(vec3(1.0, 0.84, 0.58) * a, a); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
  });
  const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; dust.renderOrder = 6; beam.add(dust);

  const atlasTex = new THREE.CanvasTexture(atlas);
  atlasTex.colorSpace = THREE.SRGBColorSpace;
  atlasTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  atlasTex.generateMipmaps = true; atlasTex.minFilter = THREE.LinearMipmapLinearFilter;

  /* ---------------- instance layout ---------------- */
  const NS = PHONE ? 140 : 280, N = NS;
  const R_DUP = 1, R_MAIL = 4, NMAIL = 20, R_DESK = 24, NDESK = 9;
  const DESKDOCS = [16, 17, 0, 31, 8, 6, 19, 10, 33];

  const geo = new THREE.PlaneGeometry(1, 1.414, 5, 7);
  const aUvArr = new Float32Array(N * 4), aBendArr = new Float32Array(N), aTintArr = new Float32Array(N);
  const aUv = new THREE.InstancedBufferAttribute(aUvArr, 4), aBend = new THREE.InstancedBufferAttribute(aBendArr, 1), aTint = new THREE.InstancedBufferAttribute(aTintArr, 1);
  aBend.setUsage(THREE.DynamicDrawUsage); aTint.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aUv', aUv); geo.setAttribute('aBend', aBend); geo.setAttribute('aTint', aTint);
  const uTime = { value: 0 };
  const mat = new THREE.MeshStandardMaterial({ map: atlasTex, roughness: 0.86, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.5 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aUv;\nattribute float aBend;\nattribute float aTint;\nuniform float uTime;\nvarying float vTint;\nvarying vec2 vPaperUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = aUv.xy + uv * aUv.zw;\nvPaperUv = aUv.xy + vec2(0.035, 0.5) * aUv.zw;\n#endif\nvTint = aTint;')
      .replace('#include <beginnormal_vertex>', [
        'float bPh = float(gl_InstanceID) * 1.7;',
        'float bS = sin(position.y * 2.6 + uTime * 2.1 + bPh);',
        'float bC = cos(position.y * 2.6 + uTime * 2.1 + bPh);',
        'float dzdy = aBend * (1.5 * position.y) + aBend * 0.5 * bC * 2.6 * position.x;',
        'float dzdx = aBend * 0.5 * bS;',
        'vec3 objectNormal = normalize(vec3(-dzdx, -dzdy, 1.0));',
        '#ifdef USE_TANGENT',
        'vec3 objectTangent = vec3( tangent.xyz );',
        '#endif'].join('\n'))
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position);\ntransformed.z += aBend * (0.75 * position.y * position.y - 0.18) + aBend * 0.5 * bS * position.x;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTint;\nvarying vec2 vPaperUv;')
      .replace('#include <map_fragment>', [
        '#ifdef USE_MAP',
        'vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
        'if (!gl_FrontFacing) { vec3 pc = texture2D( map, vPaperUv ).rgb; sampledDiffuseColor.rgb = mix(pc * 0.975, sampledDiffuseColor.rgb, 0.07); }',
        'sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sampledDiffuseColor.rgb * vec3(1.0, 0.92, 0.7), vTint * 0.5);',
        'diffuseColor *= sampledDiffuseColor;',
        '#endif'].join('\n'))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vTint * vec3(0.92, 0.76, 0.5);');
  };
  mat.customProgramCacheKey = () => 'r4-sheet';
  const sheets = new THREE.InstancedMesh(geo, mat, N);
  sheets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sheets.frustumCulled = false;
  scene.add(sheets);

  // soft contact shadows: one instanced quad per sheet
  function blobTexture() {
    const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
    g.fillStyle = '#fff'; rr(g, s * 0.22, s * 0.22, s * 0.56, s * 0.56, s * 0.06); g.fill();
    const img = g.getImageData(0, 0, s, s), a = new Float32Array(s * s), tmp = new Float32Array(s * s), R = 7;
    for (let i = 0; i < s * s; i++) a[i] = img.data[i * 4 + 3] / 255;
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < s; y++) { let acc = 0; for (let x = -R; x <= R; x++) acc += a[y * s + Math.min(s - 1, Math.max(0, x))]; for (let x = 0; x < s; x++) { tmp[y * s + x] = acc / (2 * R + 1); acc += a[y * s + Math.min(s - 1, x + R + 1)] - a[y * s + Math.max(0, x - R)]; } }
      for (let x = 0; x < s; x++) { let acc = 0; for (let y = -R; y <= R; y++) acc += tmp[Math.min(s - 1, Math.max(0, y)) * s + x]; for (let y = 0; y < s; y++) { a[y * s + x] = acc / (2 * R + 1); acc += tmp[Math.min(s - 1, y + R + 1) * s + x] - tmp[Math.max(0, y - R) * s + x]; } }
    }
    for (let i = 0; i < s * s; i++) { img.data[i * 4] = 255; img.data[i * 4 + 1] = 255; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = Math.round(a[i] * 255); }
    g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const blobTex = blobTexture();
  const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
  const aAlphaArr = new Float32Array(N), aAlpha = new THREE.InstancedBufferAttribute(aAlphaArr, 1); aAlpha.setUsage(THREE.DynamicDrawUsage);
  blobGeo.setAttribute('aAlpha', aAlpha);
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, color: 0x05060a, transparent: true, depthWrite: false, toneMapped: false });
  blobMat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAlpha;\nvarying float vAlpha;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvAlpha = aAlpha;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlpha;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vAlpha;');
  };
  blobMat.customProgramCacheKey = () => 'r4-blob';
  const blobs = new THREE.InstancedMesh(blobGeo, blobMat, N);
  blobs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); blobs.frustumCulled = false; blobs.renderOrder = -1;
  scene.add(blobs);

  /* ---------------- per-instance data ---------------- */
  const docOf = new Int16Array(N), kindOf = new Uint8Array(N), pileOf = new Int8Array(N).fill(-1), pileK = new Int16Array(N), pileN = new Int16Array(6);
  const sx = new Float32Array(N), sy = new Float32Array(N);
  const simP = new Float32Array(N * 3), simV = new Float32Array(N * 3), simQ = new Float32Array(N * 4), simW = new Float32Array(N * 3), xW = new Float32Array(N * 3);
  const rad = new Float32Array(N), hgt = new Float32Array(N), seed = new Float32Array(N), delay = new Float32Array(N), arcH = new Float32Array(N);
  const pileP = new Float32Array(N * 3), pileQ = new Float32Array(N * 4);
  function setDoc(i, dc) { docOf[i] = dc; const k = DOCS[dc][0]; kindOf[i] = k; sx[i] = KSC[k][0]; sy[i] = KSC[k][1]; uvOf(dc, aUvArr, i * 4); }
  const R0 = mulberry(77);
  const pool = []; DOCS.forEach((dd, i) => { if (i === 37) return; const w = dd[0] === 0 ? 3 : 2; for (let k = 0; k < w; k++) pool.push(i); });
  for (let i = 0; i < NS; i++) {
    let dc;
    if (i >= R_DUP && i < R_DUP + 3) dc = 37; else if (i >= R_MAIL && i < R_MAIL + NMAIL) dc = [34, 35, 36][(i - R_MAIL) % 3];
    else if (i >= R_DESK && i < R_DESK + NDESK) dc = DESKDOCS[i - R_DESK]; else dc = pool[(R0() * pool.length) | 0];
    setDoc(i, dc); seed[i] = R0();
  }
  aUv.needsUpdate = true;
  // the sorted piles: invoices, forms, mail, notes, receipts, bookings
  const PILES = PHONE ? [[-0.72, -0.4], [0.55, -0.4], [1.98, -0.32], [-0.45, 1.42], [0.5, 1.5], [1.42, 1.44]] : [[-1.22, 0.32], [0.08, 0.32], [1.5, 0.38], [2.62, 0.28], [3.38, 0.4], [4.18, 0.32]];
  const TH_MUL = PHONE ? 1.9 : 1;
  const pileH = new Float32Array(6), pileKind = new Uint8Array(6);
  {
    const members = [[], [], [], [], [], []];
    for (let i = 0; i < NS; i++) { const p = DOCS[docOf[i]][2]; pileOf[i] = p; members[p].push(i); }
    const _q = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _e = new THREE.Euler();
    members.forEach((list, p) => {
      list.sort((a, b) => seed[a] - seed[b]);
      let y = 0; pileN[p] = list.length;
      list.forEach((i, k) => {
        const th = KTH[kindOf[i]] * TH_MUL; y += th;
        pileK[i] = k;
        const jit = k > list.length - 5 ? 0.03 : 0.012;
        pileP[i * 3] = PILES[p][0] + (R0() - 0.5) * jit; pileP[i * 3 + 1] = y - th / 2; pileP[i * 3 + 2] = PILES[p][1] + (R0() - 0.5) * jit;
        _e.set(-Math.PI / 2, 0, 0); _qa.setFromEuler(_e); _q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (R0() - 0.5) * (k > list.length - 4 ? 0.08 : 0.035)); _q.multiply(_qa); _q.toArray(pileQ, i * 4);
        delay[i] = list.length > 1 ? k / (list.length - 1) : 0;
        arcH[i] = 0.4 + R0() * 1.1;
      });
      pileH[p] = y; pileKind[p] = list.length ? kindOf[list[0]] : 0;
    });
  }
  // solid bodies under the sorted piles (paper-edge stripes), so each pile reads as a real stack
  const edgeTex = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#f6f5f1'; g.fillRect(0, 0, 4, 64);
    for (let y = 0; y < 64; y += 2) { g.fillStyle = `rgba(105,95,80,${(0.07 + R0() * 0.12).toFixed(3)})`; g.fillRect(0, y, 4, 1); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  const bodyGeo = new THREE.BoxGeometry(1, 1, 1); bodyGeo.translate(0, 0.5, 0);
  const bodyTop = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.9 });
  const bodies = [];
  for (let p = 0; p < 6; p++) {
    const k = pileKind[p], th = KTH[k] * TH_MUL, t = edgeTex.clone(); t.needsUpdate = true;
    t.repeat.set(1, Math.max(1, pileH[p] / th / 32));
    const side = new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: 0.92 });
    const mesh = new THREE.Mesh(bodyGeo, [side, side, bodyTop, bodyTop, side, side]);
    mesh.position.set(PILES[p][0], 0, PILES[p][1]);
    mesh.userData = { w: KSC[k][0] - 0.014, d: KSC[k][1] * 1.414 - 0.014, h: pileH[p], th };
    mesh.scale.set(mesh.userData.w, 0.0001, mesh.userData.d); mesh.visible = false;
    scene.add(mesh); bodies.push(mesh);
  }
  // the storm
  const VC = PHONE ? new THREE.Vector3(1.7, 0, -0.6) : new THREE.Vector3(2.3, 0, -0.7);
  const RMAX = PHONE ? 4.4 : 6.4;
  {
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < NS; i++) {
      const th = R0() * Math.PI * 2, R = 0.9 + (RMAX - 0.9) * Math.sqrt(R0()), h = 0.55 + 6.4 * Math.pow(R0(), 1.25);
      rad[i] = R; hgt[i] = h;
      simP[i * 3] = VC.x + Math.cos(th) * R; simP[i * 3 + 1] = h; simP[i * 3 + 2] = VC.z + Math.sin(th) * R * 0.75;
      simV[i * 3] = -Math.sin(th) * 1.2; simV[i * 3 + 2] = Math.cos(th) * 0.9;
      e.set(R0() * 6.28, R0() * 6.28, R0() * 6.28); q.setFromEuler(e); q.toArray(simQ, i * 4);
      simW[i * 3] = (R0() - 0.5) * 2.0; simW[i * 3 + 1] = (R0() - 0.5) * 1.6; simW[i * 3 + 2] = (R0() - 0.5) * 2.0;
    }
  }
  // the chasing pile: where it lands under the lamp (10:42pm)
  const DESKC = PHONE ? new THREE.Vector3(1.0, 0, 2.6) : new THREE.Vector3(1.5, 0, 2.4);
  const DS = PHONE ? 0.78 : 1;
  const DESK = [[-0.98, -0.42, 0.1], [0.06, -0.62, -0.06], [1.08, -0.34, 0.09], [-0.58, 0.52, -0.13], [0.48, 0.42, 0.05], [1.3, 0.64, -0.11], [-0.2, -0.08, 0.32], [0.86, 0.06, -0.26], [0.22, 0.92, 0.18]];
  const DKP = new Float32Array(NDESK * 3), DKQ = new Float32Array(NDESK * 4);
  {
    const q = new THREE.Quaternion(), qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    for (let j = 0; j < NDESK; j++) {
      const k = kindOf[R_DESK + j], up = k === 2 ? 0.03 : 0.004 + j * 0.003;
      DKP[j * 3] = DESKC.x + DESK[j][0] * DS; DKP[j * 3 + 1] = up; DKP[j * 3 + 2] = DESKC.z + DESK[j][1] * DS;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), DESK[j][2]); q.multiply(qa); q.toArray(DKQ, j * 4);
    }
  }

  /* ---------------- camera ---------------- */
  const cam = new THREE.PerspectiveCamera(PHONE ? 40 : 30, 1, 0.1, 140);
  function applyView(w, h, ox, oy) { cam.aspect = w / h; cam.setViewOffset(w, h, -ox * w, -oy * h, w, h); cam.updateProjectionMatrix(); }
  const HPOS = PHONE ? [1.7, 5.2, 16.2] : [0.7, 5.9, 16.4], HTGT = PHONE ? [1.7, 2.3, -0.4] : [1.9, 2.55, -0.6];
  const DPOS = PHONE ? [DESKC.x, 7.4, DESKC.z + 6.6] : [DESKC.x + 0.25, 5.3, DESKC.z + 5.8], DTGT = PHONE ? [DESKC.x, 0, DESKC.z - 0.1] : [DESKC.x + 0.3, 0.0, DESKC.z - 0.2];
  const OPOS = PHONE ? [0.62, 8.2, 10.6] : [1.48, 3.7, 8.4], OTGT = PHONE ? [0.62, 0.0, 0.6] : [1.48, 0.45, 0.3];
  const DUPCS = PHONE ? [[-0.7, -0.42, -9.9], [0, -1.02, -9.4], [0.7, -0.42, -9.9]] : [[0.15, -0.25, -9.4], [1.62, -0.1, -9.0], [3.1, -0.25, -9.4]];
  const MAILC = PHONE ? [0.6, 0, 3.6] : [3.1, 0, 3.4];
  const MAILLOOK = [0.493, 0.551, 0.643, 0.689];

  /* ---------------- DOM it renders under ---------------- */
  const stormSec = document.getElementById('top');
  const stage = document.querySelector('[data-stage="storm"]');
  const tagEls = Array.from(document.querySelectorAll('.tag'));
  const labEls = Array.from(document.querySelectorAll('.plab'));

  /* ---------------- pointer: the cursor is a draught, and the lamp follows it ---------------- */
  const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, t: -10, nx: 0, ny: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; if (ptr.x > -9000) { ptr.vx += dx; ptr.vy += dy; } ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); }, { passive: true });
  const onTouch = e => { const t = e.touches[0]; if (!t) return; const dx = t.clientX - ptr.x, dy = t.clientY - ptr.y; if (performance.now() - ptr.t < 200) { ptr.vx += dx; ptr.vy += dy; } ptr.x = t.clientX; ptr.y = t.clientY; ptr.t = performance.now(); };
  addEventListener('touchstart', onTouch, { passive: true }); addEventListener('touchmove', onTouch, { passive: true });

  /* ---------------- temp objects (no allocations per frame) ---------------- */
  const _p = new THREE.Vector3(), _p2 = new THREE.Vector3(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _s = new THREE.Vector3();
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _m = new THREE.Matrix4();
  const _ro = new THREE.Vector3(), _rd = new THREE.Vector3(), _gust = new THREE.Vector3(), _up = new THREE.Vector3(), _lt = new THREE.Vector3(), _lp = new THREE.Vector3();
  const QX = new THREE.Quaternion(), QY = new THREE.Vector3(0, 1, 0);
  const curP = new Float32Array(N * 3), curQ = new Float32Array(N * 4), curS = new Float32Array(N * 2);

  let time = 0, last = performance.now(), firstFrame = true, slowAcc = 0, slowN = 0, frameN = 0;
  const RMEDIA = matchMedia('(prefers-reduced-motion: reduce)');
  const TOUCH = matchMedia('(pointer: coarse)').matches; let spS = null;   // smoothed storm progress
  let vis = false, rect = null;
  function stageRect() { const r = stage.getBoundingClientRect(); rect = r; vis = r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight; }
  function progressOf(sec) { const r = sec.getBoundingClientRect(), len = r.height - innerHeight; return len > 1 ? sat(-r.top / len) : 0; }

  function simStep(dt, energy, windOn, lift) {
    const kRel = 1 - Math.exp(-1.5 * dt), WR = PHONE ? 2.4 : 2.1, WR2 = WR * WR;
    for (let i = 0; i < NS; i++) {
      if (i >= R_MAIL && i < R_MAIL + NMAIL) continue;
      const j = i * 3; let px = simP[j], py = simP[j + 1], pz = simP[j + 2];
      if (energy > 0.002) {
        const dx = px - VC.x, dz = (pz - VC.z) / 0.75, rr2 = Math.sqrt(dx * dx + dz * dz) + 1e-4;
        const tx = -dz / rr2, tz = dx / rr2 * 0.75, sd = seed[i] * 6.283;
        const spd = (0.45 + 0.95 / (1 + rr2 * 0.28)) * (0.8 + 0.4 * Math.sin(time * 0.37 + sd)) * energy;
        const radial = (rad[i] - rr2) * 0.32 * energy;
        const vx = tx * spd + dx / rr2 * radial + Math.sin(time * 0.6 + sd * 1.7) * 0.2 * energy;
        const vz = tz * spd + dz / rr2 * radial * 0.75 + Math.cos(time * 0.5 + sd * 1.1) * 0.16 * energy;
        const vy = (hgt[i] + lift + Math.sin(time * 0.45 + sd * 1.4) * 0.75 - py) * 0.42 * Math.max(energy, lift > 0.01 ? 0.5 : 0) + Math.sin(time * 1.3 + sd * 0.8) * 0.12 * energy;
        simV[j] += (vx - simV[j]) * kRel; simV[j + 1] += (vy - simV[j + 1]) * kRel; simV[j + 2] += (vz - simV[j + 2]) * kRel;
      } else { simV[j] *= 1 - kRel; simV[j + 1] *= 1 - kRel; simV[j + 2] *= 1 - kRel; }
      if (windOn) {
        const ox = px - _ro.x, oy = py - _ro.y, oz = pz - _ro.z, t = ox * _rd.x + oy * _rd.y + oz * _rd.z;
        if (t > 0) {
          const cx = ox - _rd.x * t, cy = oy - _rd.y * t, cz = oz - _rd.z * t, d2 = cx * cx + cy * cy + cz * cz;
          if (d2 < WR2) {
            const dd = Math.sqrt(d2) + 1e-3, f = 1 - dd / WR, ff = f * f * windOn;
            simV[j] += (cx / dd * 4.2 + _gust.x * 1.4) * ff * dt * 6; simV[j + 1] += (cy / dd * 3.2 + _gust.y * 1.4 + 0.6) * ff * dt * 6; simV[j + 2] += (cz / dd * 4.2 + _gust.z * 1.4) * ff * dt * 6;
            xW[j] += (seed[i] - 0.5) * 22 * ff * dt; xW[j + 1] += (0.5 - seed[i]) * 14 * ff * dt; xW[j + 2] += (seed[i] - 0.3) * 22 * ff * dt;
          }
        }
      }
      px += simV[j] * dt; py += simV[j + 1] * dt; pz += simV[j + 2] * dt;
      if (py < 0.2) { py = 0.2; if (simV[j + 1] < 0) simV[j + 1] *= -0.3; }
      simP[j] = px; simP[j + 1] = py; simP[j + 2] = pz;
      const dec = Math.exp(-1.4 * dt); xW[j] *= dec; xW[j + 1] *= dec; xW[j + 2] *= dec;
      const wx = simW[j] * energy + xW[j], wy = simW[j + 1] * energy + xW[j + 1], wz = simW[j + 2] * energy + xW[j + 2];
      const wl = Math.sqrt(wx * wx + wy * wy + wz * wz);
      if (wl > 1e-4) { _q.fromArray(simQ, i * 4); _v.set(wx / wl, wy / wl, wz / wl); _q2.setFromAxisAngle(_v, wl * dt); _q.multiply(_q2); _q.toArray(simQ, i * 4); }
    }
  }
  function writeInst(i, p, q, ssx, ssy) {
    _s.set(ssx, ssy, 1); _m.compose(p, q, _s); sheets.setMatrixAt(i, _m);
    const o = i * 3; curP[o] = p.x; curP[o + 1] = p.y; curP[o + 2] = p.z; q.toArray(curQ, i * 4); curS[i * 2] = ssx; curS[i * 2 + 1] = ssy;
  }
  function blob(i, mode, fade, extra) {
    // mode 0 free, 1 hidden, 2 pile member (only the bottom sheet casts), 3 lying flat
    const o = i * 3, y = curP[o + 1], sw = curS[i * 2], sh = curS[i * 2 + 1] * 1.414;
    let a = 0;
    _q.fromArray(curQ, i * 4);
    const x = _q.x, yq = _q.y, z = _q.z, w = _q.w;
    const ny = Math.abs(2 * (yq * z - w * x));
    if (mode !== 1 && mode !== 2 && sw > 0.01) {
      const hh = Math.max(0, y);
      a = 0.32 * (0.3 + 0.7 * ny) * Math.exp(-hh * 0.5);
      if (mode === 3) a = 0.55;
      if (fade !== undefined) a *= fade;
    }
    const ax = 1 - 2 * (yq * yq + z * z), az = 2 * (x * z - w * yq), yaw = Math.atan2(-az, ax);
    const soft = Math.max(0, y) * 0.34;
    const ex = extra || 0, fw = sw * (0.45 + 0.55 * ny) + soft + 0.06 + ex, fd = sh * (0.45 + 0.55 * ny) + soft + 0.06 + ex;
    _p.set(curP[o] + 0.18 * Math.max(0, y), 0.002, curP[o + 2] + 0.1 * Math.max(0, y));
    _q2.setFromAxisAngle(QY, yaw); _s.set(fw / 0.56, 1, fd / 0.56);
    _m.compose(_p, _q2, _s); blobs.setMatrixAt(i, _m); aAlphaArr[i] = a;
  }
  function project(x, y, z, el, lift) {
    _v.set(x, y, z); if (lift) { _up.set(0, 1, 0).applyQuaternion(cam.quaternion); _v.addScaledVector(_up, lift); }
    _v.project(cam);
    el.style.transform = `translate3d(${((_v.x + 1) / 2 * rect.width).toFixed(1)}px, ${((1 - _v.y) / 2 * rect.height).toFixed(1)}px, 0)`;
  }

  /* ---------------- the frame ---------------- */
  function frame() {
    const now = performance.now();
    let dt = (now - last) / 1000; last = now; if (dt > 0.05) dt = 0.05; if (dt <= 0) dt = 1 / 60;
    if (document.hidden) return;
    const W = vpW(), H = innerHeight;
    stageRect();
    if (STILL) { vis = true; rect = { left: 0, top: 0, width: W, height: H, right: W, bottom: H }; }
    if (!vis && !firstFrame) return;
    const reduce = RMEDIA.matches && !STILL;
    if (!reduce) time += dt;
    uTime.value = time; dustMat.uniforms.uT.value = time;

    // scroll state
    const rawSp = STILL === 'storm' ? 0.0 : STILL === 'order' ? 0.964 : progressOf(stormSec);
    if (spS === null || STILL || reduce || firstFrame) spS = rawSp;
    else spS += (rawSp - spS) * (1 - Math.exp(-(TOUCH ? 2.6 : 4.5) * Math.min(dt, 0.1)));
    const sp = spS;
    const orderStart = K.order[0];
    const dW = easeIO(env4(sp, K.desk));
    const energy = (1 - 0.72 * dW) * (1 - smooth(orderStart - 0.034, orderStart + 0.115, sp));
    const dupW = easeIO(env4(sp, K.dup));
    const mailP = sat((sp - K.mail[0]) / (K.mail[1] - K.mail[0]));
    const mailW = env4(sp, [K.mail[0], K.mail[0] + 0.046, K.mail[1] + 0.011, K.mail[1] + 0.057]);
    const ordP = sat((sp - orderStart) / (K.order[1] - orderStart));
    const oW = easeIO(smooth(K.cam[0], K.cam[1], sp));
    const dawn = smooth(K.dawn[0], K.dawn[1], sp);

    // camera: hero, down to the chasing pile, back, then over the sorted piles
    ptr.nx += (((ptr.x / W) * 2 - 1) * (ptr.x > -9000 ? 1 : 0) - ptr.nx) * (1 - Math.exp(-3 * dt));
    ptr.ny += (((ptr.y / H) * 2 - 1) * (ptr.y > -9000 ? 1 : 0) - ptr.ny) * (1 - Math.exp(-3 * dt));
    {
      const push = smooth(0.069, 0.482, sp) * (1 - oW) * (1 - dW), drift = (1 - oW);
      _p.set(lerp(HPOS[0], DPOS[0], dW), lerp(HPOS[1], DPOS[1], dW), lerp(HPOS[2], DPOS[2], dW) - push * 1.4);
      _p.set(lerp(_p.x, OPOS[0], oW), lerp(_p.y, OPOS[1], oW), lerp(_p.z, OPOS[2], oW));
      _p.x += Math.sin(time * 0.11) * 0.3 * drift + ptr.nx * 0.4 * drift; _p.y += Math.sin(time * 0.083) * 0.14 * drift - ptr.ny * 0.22 * drift;
      _p2.set(lerp(HTGT[0], DTGT[0], dW), lerp(HTGT[1], DTGT[1], dW) - 0.75 * env4(sp, MAILLOOK), lerp(HTGT[2], DTGT[2], dW));
      _p2.set(lerp(_p2.x, OTGT[0], oW), lerp(_p2.y, OTGT[1], oW), lerp(_p2.z, OTGT[2], oW));
      cam.position.copy(_p); cam.lookAt(_p2);
      const ox = PHONE ? 0 : lerp(lerp(0.02, 0.2, dW), -0.035, oW), oy = PHONE ? lerp(0.17, 0.2, oW) : lerp(0, 0.16, oW);
      applyView(rect.width, rect.height, ox, oy);
      cam.updateMatrixWorld();
    }

    // the lamp: over the storm, then the chasing pile, then the mail, then the piles; its pool follows the pointer
    {
      _lt.set(2.0, 0, -0.3);
      _lt.lerp(DESKC, dW); _v.set(MAILC[0] - 0.4, 0, MAILC[2] - 0.6); _lt.lerp(_v, mailW * 0.85); _v.set(OTGT[0], 0, OTGT[2] + 0.1); _lt.lerp(_v, oW);
      const follow = (1 - oW) * (PHONE ? 0.5 : 1);
      _lt.x += ptr.nx * 1.5 * follow; _lt.z += ptr.ny * 1.0 * follow;
      lamp.target.position.lerp(_lt, 1 - Math.exp(-4 * dt)); if (firstFrame) lamp.target.position.copy(_lt);
      _lp.set(lamp.target.position.x + 0.15, lerp(7.6, 6.4, dW), lamp.target.position.z + 2.6 - dW * 1.2);
      _lp.lerp(_v.set(OTGT[0] + 0.2, 8.4, OTGT[2] + 2.2), oW);
      lamp.position.copy(_lp);
      lamp.angle = lerp(lerp(0.62, 0.42, dW), 0.7, oW);
      lamp.target.updateMatrixWorld();
      _v.copy(lamp.target.position).sub(lamp.position); const len = _v.length(); _v.normalize();
      beam.position.copy(lamp.position); beam.quaternion.setFromUnitVectors(DOWN, _v);
      const br = Math.tan(lamp.angle * 0.82) * len; beam.scale.set(br, len, br);
    }

    // wind ray from the pointer
    let windOn = 0;
    if (vis && energy > 0.05 && !reduce) {
      const age = (now - ptr.t) / 1000;
      let gx = ptr.x, gy = ptr.y;
      if (PHONE && age > 3) { const gt = (time % 7) / 7; if (gt < 0.45) { gx = W * (gt / 0.45) * 1.2 - W * 0.1; gy = H * (0.55 + 0.1 * Math.sin(time)); windOn = 0.7; ptr.vx += W * 0.02; } }
      else if (age < 1.2) windOn = 1 - age / 1.2;
      if (windOn > 0) {
        const nx = ((gx - rect.left) / rect.width) * 2 - 1, ny = -(((gy - rect.top) / rect.height) * 2 - 1);
        _ro.copy(cam.position); _rd.set(nx, ny, 0.5).unproject(cam).sub(_ro).normalize();
        const dist = 14, wpp = 2 * dist * Math.tan(cam.fov * Math.PI / 360) / rect.height;
        _up.set(0, 1, 0).applyQuaternion(cam.quaternion); _v2.set(1, 0, 0).applyQuaternion(cam.quaternion);
        _gust.copy(_v2).multiplyScalar(ptr.vx * wpp).addScaledVector(_up, -ptr.vy * wpp).multiplyScalar(1 / Math.max(dt, 0.008) * 0.06);
        _gust.clampLength(0, 9);
        windOn *= energy;
      }
    }
    ptr.vx *= Math.exp(-10 * dt); ptr.vy *= Math.exp(-10 * dt);

    const lift = dW * (PHONE ? 6 : 5.5);
    if (STILL === 'storm' && firstFrame) { for (let k = 0; k < 300; k++) { time += 1 / 60; simStep(1 / 60, 1, 0, 0); } }
    else if (energy > 0.002 || windOn > 0 || lift > 0.01) simStep(dt, reduce ? 0 : energy, windOn, lift);
    const landed = sat((ordP * 1.65 - 1) / 0.65);
    for (let p = 0; p < 6; p++) { const b = bodies[p], u = b.userData, hh = landed * u.h - 2 * u.th; b.visible = hh > 0.004; if (b.visible) b.scale.y = hh; }
    for (let i = 0; i < NS; i++) {
      const isMail = i >= R_MAIL && i < R_MAIL + NMAIL, isDup = i >= R_DUP && i < R_DUP + 3, isDesk = i >= R_DESK && i < R_DESK + NDESK;
      let ssx = sx[i], ssy = sy[i], bend = 0.16 + 0.12 * Math.sin(time * 1.3 + seed[i] * 9), tint = 0, mode = 0, bf = 1, bx = 0;
      if (isMail) {
        const m = i - R_MAIL, mp = sat(mailP * 1.75 - m * 0.0375), t = easeIO(mp);
        const s0x = (PHONE ? -6.5 : -11) - (m % 5) * 0.3, s0y = 3.2 + (m % 4) * 0.45, s0z = 5.2 + (m % 3) * 0.5;
        const c0x = PHONE ? 0.2 : -0.6, c0y = 4.4 + (m % 3) * 0.3, c0z = 6.6;
        const hx = MAILC[0] + (seed[i] - 0.5) * 1.7, hy = 0.012 + m * 0.012, hz = MAILC[2] + (((seed[i] * 7.3) % 1) - 0.5) * 1.1;
        const grow = 1 + 0.22 * Math.sin(Math.PI * mp); ssx *= grow; ssy *= grow; tint = 0.42 * Math.sin(Math.PI * Math.min(1, mp * 1.15));
        const u = 1 - t;
        _p.set(u * u * s0x + 2 * u * t * c0x + t * t * hx, u * u * s0y + 2 * u * t * c0y + t * t * hy, u * u * s0z + 2 * u * t * c0z + t * t * hz);
        _q.fromArray(simQ, i * 4); _q2.setFromAxisAngle(QY, (seed[i] - 0.5) * 2.2); QX.setFromAxisAngle(_v.set(1, 0, 0), -Math.PI / 2); _q2.multiply(QX);
        _q.slerp(_q2, smooth(0.55, 1, mp));
        bend *= 1 - smooth(0.6, 1, mp);
        if (mp <= 0) mode = 1; else if (mp > 0.99) mode = 3;
      } else {
        _p.fromArray(simP, i * 3); _q.fromArray(simQ, i * 4);
      }
      bend *= Math.max(energy, isMail ? 1 : 0);
      if (isDup && dupW > 0) {
        const k = i - R_DUP; _v.set(DUPCS[k][0], DUPCS[k][1], DUPCS[k][2]).applyMatrix4(cam.matrixWorld);
        _p.lerp(_v, dupW);
        _q2.copy(cam.quaternion); _q3.setFromAxisAngle(_v2.set(0, 0, 1), (k - 1) * 0.05); _q2.multiply(_q3); _q3.setFromAxisAngle(QY, (1 - k) * 0.12); _q2.multiply(_q3);
        _q.slerp(_q2, dupW); bend = lerp(bend, 0.06, dupW); tint = dupW * 0.55;
        if (PHONE) { const s = lerp(1, 0.8, dupW); ssx *= s; ssy *= s; }
      }
      if (isDesk && dW > 0) {
        const j = i - R_DESK, dj = easeIO(sat(dW * 1.45 - j * 0.05));
        if (dj > 0) {
          _v.fromArray(DKP, j * 3); _v.y += Math.sin(Math.PI * dj) * (0.9 + j * 0.06);
          _p.lerp(_v, dj); _q2.fromArray(DKQ, j * 4); _q.slerp(_q2, dj); bend = lerp(bend, 0.0, dj) + Math.sin(Math.PI * dj) * 0.22;
          if (dj > 0.99) mode = 3;
        }
      }
      const ow = smoother(sat(ordP * 1.65 - delay[i] * 0.65));
      if (ow > 0) {
        _v.fromArray(pileP, i * 3); _v.y += Math.sin(Math.PI * ow) * arcH[i] * (1 - ow * 0.4);
        _p.lerp(_v, ow); _q2.fromArray(pileQ, i * 4); _q.slerp(_q2, ow); bend *= 1 - ow;
        if (pileK[i] > 0) bf = 1 - smooth(0.7, 1, ow); else { const sk = smooth(0.7, 1, ow); bf = 1 + 1.4 * sk; bx = 0.22 * sk; }
        if (ow > 0.995) mode = pileK[i] === 0 ? 0 : 2;
      }
      writeInst(i, _p, _q, ssx, ssy); aBendArr[i] = bend; aTintArr[i] = tint;
      blob(i, mode, bf, bx);
    }
    // the "3 systems" tags follow the three copies of the form
    if (vis && dupW > 0.02) { for (let k = 0; k < 3; k++) { const i = R_DUP + k; project(curP[i * 3], curP[i * 3 + 1], curP[i * 3 + 2], tagEls[k], 0.84); } }
    // the pile labels sit on top of each sorted pile
    if (vis && landed > 0.05) { for (let p = 0; p < 6; p++) project(PILES[p][0], landed * pileH[p] + 0.06, PILES[p][1], labEls[p], 0); }

    sheets.instanceMatrix.needsUpdate = true; blobs.instanceMatrix.needsUpdate = true;
    aBend.needsUpdate = true; aTint.needsUpdate = true; aAlpha.needsUpdate = true;

    // night to dawn
    bgCol.copy(NIGHT).lerp(DAWN, dawn);
    scene.fog.color.copy(bgCol);
    floorMat.color.copy(FLOOR_N).lerp(FLOOR_D, dawn);
    hemi.intensity = lerp(0.3, 0.72, dawn); hemi.color.copy(SKY_N).lerp(SKY_D, dawn);
    moon.intensity = lerp(0.45, 0.2, dawn);
    dawnKey.intensity = dawn * 1.15;
    lamp.intensity = lerp(lerp(80, 46, dW), 20, dawn);
    scene.environmentIntensity = lerp(0.08, 0.34, dawn);
    beamMat.uniforms.uI.value = lerp(lerp(0.11, 0.15, dW), 0.025, dawn);
    dustMat.uniforms.uI.value = lerp(0.75, 0.12, dawn);
    blobMat.color.setRGB(0.02 + 0.06 * dawn, 0.025 + 0.07 * dawn, 0.04 + 0.12 * dawn);

    // render the stage region only
    renderer.setScissorTest(false); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, false);
    if (vis) {
      const x = rect.left, y = H - rect.bottom, w = rect.width, h = rect.height;
      renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true);
      renderer.setClearColor(bgCol, 1); renderer.clear(true, true, false);
      renderer.render(scene, cam);
      renderer.setScissorTest(false);
    }
    if (firstFrame) { firstFrame = false; html.classList.add('gl-on'); R4.glReady = true; }
    if (STILL) { R4.stillReady = true; stop(); return; }

    // adaptive resolution
    frameN++;
    if (frameN > 30 && frameN < 400) { slowAcc += dt; slowN++; if (slowN === 60) { const avg = slowAcc / slowN; slowAcc = 0; slowN = 0; if (avg > 0.026 && dpr > 1.01) { dpr = Math.max(1, dpr - 0.35); renderer.setPixelRatio(dpr); renderer.setSize(vpW(), innerHeight, true); dustMat.uniforms.uSize.value = 22 * dpr; } } }
  }

  let raf = 0, usingTicker = false;
  function stop() { if (usingTicker && window.gsap) window.gsap.ticker.remove(safeFrame); if (raf) cancelAnimationFrame(raf); raf = 0; }
  stopLoop = stop;
  function safeFrame() { try { frame(); } catch (e) { stop(); fail(e); } }
  if (window.gsap && !STILL) { usingTicker = true; window.gsap.ticker.add(safeFrame); }
  else { const loop = () => { safeFrame(); if (!STILL || !R4.stillReady) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { renderer.setSize(vpW(), innerHeight, true); }, 120); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(new Error('context lost')); });
}
