
// ═════════════════════════ Part 1: cut-paper night scenes (screen space, 1080 × 1920) ═════════════════════════
// Layout law for every scene: title strip y 130–400, picture y 420–1320, label strip y 1340–1470, caption slip below y 1520.
// Nothing in the picture carries a label on top of it; labels live in their own strip and never overlap drawings.
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const hsh = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const hshS = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const CRM = '#fff3d6', GOLD = '#ffc857', WIN = [255, 207, 112];
const rg = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
let PQ = {}; const P = (id, k = 0) => PQ[id][k].t0;

function glowAt(x, y, r, col, a) {
  if (a <= 0.002) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rg(col, a)); g.addColorStop(0.4, rg(col, a * 0.35)); g.addColorStop(1, rg(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function skyGrad(stops) { const g = ctx.createLinearGradient(0, 0, 0, H); for (const [p, c] of stops) g.addColorStop(p, c); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function starsDraw(t, n, ymax, seed = 1, a = 1) { for (let i = 0; i < n; i++) { const x = hsh(i * 3.1 + seed) * W, y = hsh(i * 7.7 + seed) * ymax, r = 0.8 + hsh(i + seed) * 1.8, tw = 0.55 + 0.45 * Math.sin(t * 1.6 + i); ctx.fillStyle = `rgba(255,240,210,${0.7 * a * tw})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } }
function moonDraw(x, y, r) {
  glowAt(x, y, r * 3.4, [255, 236, 190], 0.3); ctx.fillStyle = '#f6ecd2'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(190,172,140,.5)'; for (const [dx, dy, rr_] of [[-.3, -.2, .2], [.3, .15, .14], [-.1, .45, .11], [.35, -.35, .09]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr_ * r, 0, TAU); ctx.fill(); }
}
function sil(build, fill, rim) { if (rim) { ctx.save(); ctx.translate(0, -3); ctx.fillStyle = rim; build(); ctx.fill(); ctx.restore(); } ctx.fillStyle = fill; build(); ctx.fill(); }
function houseP(x, b, w, h, rh) { ctx.beginPath(); ctx.moveTo(x, b); ctx.lineTo(x, b - h); ctx.lineTo(x + w / 2, b - h - rh); ctx.lineTo(x + w, b - h); ctx.lineTo(x + w, b); ctx.closePath(); }
function skyline(t, b, seed, x0, x1, fill, rim, o = {}) {              // a row of paper houses; returns them so flames can sit on top
  const out = []; let x = x0, i = 0;
  while (x < x1) {
    const w = (o.w || 70) + hsh(seed + i) * (o.w || 70), h = (o.h || 90) + hsh(seed + i * 1.7) * (o.hv || 150), rh = 36 + hsh(seed + i * 2.3) * 48;
    out.push({ x, b, w, h, rh }); sil(() => houseP(x, b, w, h, rh), fill, rim);
    if (o.win) for (let k = 0; k < 4; k++) {
      const wx = x + w * (0.2 + (k % 2) * 0.4), wy = b - h + h * (0.2 + Math.floor(k / 2) * 0.38);
      if (hsh(seed + i * 9 + k) < o.win) { const fl = 0.7 + 0.3 * Math.sin(t * 3 + i + k * 2); ctx.fillStyle = rg(WIN, 0.85 * fl); ctx.fillRect(wx, wy, w * 0.16, h * 0.14); }
    }
    x += w * (0.86 + hsh(i) * 0.2); i++;
  }
  return out;
}
function flameDraw(cx, b, h, w, t, seed, gl = 1) {
  if (h < 4) return; const sw = Math.sin(t * 7 + seed * 3) * w * 0.12;
  const tg = sc => { const hh = h * sc, ww = w * (0.6 + 0.4 * sc); ctx.beginPath(); ctx.moveTo(cx - ww / 2, b); ctx.bezierCurveTo(cx - ww * 0.8 + sw, b - hh * 0.4, cx - ww * 0.15 + sw, b - hh * 0.62, cx + ww * 0.1 + sw * 2, b - hh); ctx.bezierCurveTo(cx + ww * 0.55 + sw, b - hh * 0.55, cx + ww * 0.8 + sw * 0.5, b - hh * 0.28, cx + ww / 2, b); ctx.closePath(); };
  glowAt(cx, b - h * 0.5, h * 1.5, [255, 130, 50], 0.34 * gl);
  ctx.fillStyle = '#e2452b'; tg(1); ctx.fill(); ctx.fillStyle = '#ff8a2b'; tg(0.72); ctx.fill(); ctx.fillStyle = '#ffd35a'; tg(0.42); ctx.fill();
}
function embers(t, x0, x1, yb, n, seed, a = 1) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.28 * (0.5 + hsh(i + seed)) + hsh(i * 2 + seed)) % 1, x = x0 + hsh(i * 5.3 + seed) * (x1 - x0) + Math.sin(t * 2 + i) * 16, y = yb - ph * 520 * (0.6 + hsh(i + 2) * 0.8);
    ctx.fillStyle = `rgba(255,${150 + (hsh(i) * 80 | 0)},60,${(1 - ph) * 0.9 * a})`; ctx.beginPath(); ctx.arc(x, y, 1.4 + hsh(i + 9) * 2.2, 0, TAU); ctx.fill(); }
}
function smoke(t, x, y, w, a, seed = 1) {
  for (let k = 0; k < 8; k++) { const ph = (t * 0.1 + k / 8) % 1, yy = y - ph * 560, xx = x + Math.sin(ph * 5 + seed + k) * 70 + ph * 140, r = w * (0.9 + ph * 1.5), al = 0.55 * a * (1 - ph * 0.85);
    const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, r); g.addColorStop(0, `rgba(28,12,26,${al})`); g.addColorStop(1, 'rgba(28,12,26,0)'); ctx.fillStyle = g; ctx.fillRect(xx - r, yy - r, r * 2, r * 2); }
}
const LAY = {};
function wText(key, str, x, y, size, font, col, t, t0, dur, o = {}) {
  if (t < t0) return; let T = LAY[key];
  if (!T) { const sv = SEED; SEED = hshS(key); T = textLayout(str, x, y, size, { f: font, align: o.align || 'center', col, jit: o.jit ?? 1 }); SEED = sv; LAY[key] = T; }
  ctx.save(); if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 24; } textDraw(T, clamp((t - t0) / (dur || T.L / 2300))); ctx.restore();
}
function titleDraw(key, l1, l2, t, t0) {                  // the title strip: one big line, one small line, nothing else lives here
  wText(key + 'a', l1, W / 2, 285, 104, 'KB', CRM, t, t0, 0.9, { glow: 'rgba(255,140,60,.55)' });
  if (l2) wText(key + 'b', l2, W / 2, 372, 58, 'PH', GOLD, t, t0 + 0.7, 0.9);
}
function chip(key, lines, cx, cy, t, t0, o = {}) {          // a paper label plate in the label strip
  const age = t - t0; if (age < 0) return;
  ctx.save(); const ws = lines.map(l => { ctx.font = `${l[1]}px ${l[2] || 'PH'}`; return ctx.measureText(l[0]).width; });
  const w = Math.max(...ws) + 90, hgt = lines.reduce((a, l) => a + l[1] * 1.14, 0) + 36, k = eo(age / 0.28), s = 0.88 + 0.12 * k;
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(-0.012 * (1 - k)); ctx.globalAlpha = Math.min(1, age / 0.12);
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff6e2'; ctx.fill(pathOf(rrect(-w / 2, -hgt / 2, w, hgt, 22))); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(70,50,40,.55)'; ctx.lineWidth = 2.2; ctx.stroke(pathOf(rrect(-w / 2 + 6, -hgt / 2 + 6, w - 12, hgt - 12, 18)));
  ctx.save(); ctx.translate(-w / 2 + 40, -hgt / 2 + 2); ctx.rotate(-0.2); ctx.fillStyle = 'rgba(255,200,70,.85)'; ctx.fillRect(-36, -12, 72, 24); ctx.restore(); ctx.restore();
  let y = cy - hgt / 2 + 18;
  lines.forEach(([s, size, font], i) => { y += size * 0.86; wText(key + 'L' + i, s, cx, y, size, font || 'PH', '#2b2420', t, t0 + 0.2 + i * 0.5, null, { jit: 0.6 }); y += size * 0.28; });
  if (o.mark && age > 0.9) { const l = lines[lines.length - 1], wl = ws[ws.length - 1], p = ss((age - 0.9) / 0.5); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = 'rgba(255,196,40,.75)'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - wl / 2, y - 2); ctx.lineTo(cx - wl / 2 + wl * p, y - 2 + 3); ctx.stroke(); ctx.restore(); }
}
function chipSeq(key, arr, t, cx = W / 2, cy = 1405) { let k = -1; arr.forEach(([t0], i) => { if (t >= t0) k = i; }); if (k >= 0) chip(key + k, arr[k][1], cx, cy, t, arr[k][0], arr[k][2] || {}); }

// ───────────── figures ─────────────
function persSil(cx, feet, s, col, o = {}) {                 // a paper-cut person: coat, head, optional cap / wig / candle
  ctx.save(); ctx.translate(cx, feet); ctx.scale(s, s);
  sil(() => { ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(-34, -120); ctx.quadraticCurveTo(0, -150, 34, -120); ctx.lineTo(42, 0); ctx.closePath(); }, col, o.rim);
  sil(() => { ctx.beginPath(); ctx.arc(0, -160, 28, 0, TAU); }, o.skin || col, o.rim);
  if (o.cap) sil(() => { ctx.beginPath(); ctx.ellipse(0, -180, 34, 14, 0, 0, TAU); }, '#efe3cb', null);
  if (o.wig) sil(() => { ctx.beginPath(); ctx.arc(-20, -156, 20, 0, TAU); ctx.moveTo(40, -156); ctx.arc(20, -156, 20, 0, TAU); ctx.moveTo(24, -184); ctx.arc(0, -184, 26, 0, TAU); }, '#6a5870', null);
  ctx.restore();
}
function candleDraw(x, y, t, s = 1) { ctx.fillStyle = '#e9dcc0'; ctx.fillRect(x - 10 * s, y - 10 * s, 20 * s, 40 * s); const fl = 1 + 0.12 * Math.sin(t * 11 + x); glowAt(x, y - 30 * s, 260 * s, [255, 170, 70], 0.35 * fl); flameDraw(x, y - 8 * s, 40 * s * fl, 18 * s, t, x, 0.4); }
function pepysBust(cx, cy, t, o = {}) {                      // Samuel Pepys: great curled wig, white collar, dark coat
  const br = 1 + 0.004 * Math.sin(t * 1.4); ctx.save(); ctx.translate(cx, cy); ctx.scale(br, br);
  sil(() => { ctx.beginPath(); ctx.moveTo(-220, 230); ctx.lineTo(-185, 125); ctx.lineTo(-100, 85); ctx.lineTo(100, 85); ctx.lineTo(185, 125); ctx.lineTo(220, 230); ctx.closePath(); }, '#3b2742', 'rgba(255,170,90,.45)');
  const wigC = '#5a4660'; sil(() => { ctx.beginPath(); ctx.ellipse(-80, 10, 78, 168, 0.1, 0, TAU); ctx.ellipse(80, 10, 78, 168, -0.1, 0, TAU); ctx.ellipse(0, -118, 130, 90, 0, 0, TAU); }, wigC, 'rgba(255,170,90,.5)');
  ctx.strokeStyle = 'rgba(255,225,200,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * (96 - (i % 2) * 22), -30 + i * 36, 16, 0, 5); ctx.stroke(); }
  sil(() => { ctx.beginPath(); ctx.ellipse(0, -8, 62, 80, 0, 0, TAU); }, '#f4d9b8', null);
  ctx.fillStyle = '#2b1e22'; ctx.beginPath(); ctx.arc(-24, -22, 5, 0, TAU); ctx.arc(24, -22, 5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2b1e22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, -36); ctx.lineTo(-14, -39); ctx.moveTo(14, -39); ctx.lineTo(34, -36); ctx.moveTo(0, -18); ctx.quadraticCurveTo(-8, 8, 4, 12); ctx.moveTo(-18, 32); ctx.quadraticCurveTo(0, 42, 20, 30); ctx.stroke();
  ctx.fillStyle = '#fff1d8'; ctx.beginPath(); ctx.moveTo(-50, 90); ctx.lineTo(0, 150); ctx.lineTo(0, 86); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(50, 90); ctx.lineTo(0, 150); ctx.lineTo(0, 86); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ───────────── scenes ─────────────
const SCN = [];
function scene(id, a, b, kind, draw) { SCN.push({ id, a, b, kind, draw }); }
const PUSH = (t, a, b, z0 = 1, z1 = 1.035) => { const z = lerp(z0, z1, clamp((t - a) / (b - a))); ctx.translate(0, 45); ctx.translate(W / 2, 900); ctx.scale(z, z); ctx.translate(-W / 2, -900); };

const dots = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); ctx.fillStyle = TILE; ctx.fillRect(0, 0, W, H); ctx.fillStyle = DOT; for (let y = 15; y < H; y += 30) for (let x = 15; x < W; x += 30) ctx.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); };
const drawEL = (id, t) => { for (const e of EL) { if (e.tag !== id || t < e.t0) continue; SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); } };
const part2 = (id, a, b) => scene(id, a, b, 'p2', t => { dots(); ctx.save(); PUSH(t, a, b, 1, 1.02); drawEL(id, t); ctx.restore(); });
const TOMATO = '#E57255', TEAL = '#4B8F7E';
const RED = rgba([229, 114, 85], 0.9), TEALM = rgba([75, 143, 126], 0.75);
// small extra icons for the sketchnote scenes (screen units)
function giftIcon(cx, b, s, t0) { const w = 150 * s, h = 110 * s, bx = cx - w / 2, by = b - h; const box = [[bx, by], [bx + w, by], [bx + w, b], [bx, b]];
  let e = obj(box, t0, { d: 0.4, fill: YEL }); const lid = [[bx - 10 * s, by - 34 * s], [bx + w + 10 * s, by - 34 * s], [bx + w + 10 * s, by], [bx - 10 * s, by]]; obj(lid, t0 + 0.35, { d: 0.3, fill: YEL, vol: false });
  INK_(line(cx, by - 34 * s, cx, b), { w: 3, amp: 0.5 }, t0 + 0.6, 0.15); const bow1 = bez([cx, by - 34 * s], [cx - 60 * s, by - 90 * s], [cx - 70 * s, by - 30 * s], [cx, by - 34 * s], 20), bow2 = bez([cx, by - 34 * s], [cx + 60 * s, by - 90 * s], [cx + 70 * s, by - 30 * s], [cx, by - 34 * s], 20);
  INK_(bow1, { w: 3, amp: 0.5, closed: true }, t0 + 0.7, 0.15); INK_(bow2, { w: 3, amp: 0.5, closed: true }, t0 + 0.8, 0.15); return t0 + 1; }
function envelopeIcon(cx, cy, s, t0) { const w = 200 * s, h = 138 * s, x = cx - w / 2, y = cy - h / 2; const body = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  obj(body, t0, { d: 0.4, fill: YEL, vol: false }); INK_([[x, y], [cx, cy + 6 * s], [x + w, y]], { w: 3, amp: 0.6 }, t0 + 0.35, 0.25); INK_([[x, y + h], [cx - 20 * s, cy + 6 * s]], { w: 2.4, amp: 0.4, passes: 1 }, t0 + 0.55, 0.1); INK_([[x + w, y + h], [cx + 20 * s, cy + 6 * s]], { w: 2.4, amp: 0.4, passes: 1 }, t0 + 0.6, 0.1); return t0 + 0.8; }
function mugIcon(cx, b, s, t0) { const w = 110 * s, h = 120 * s, x = cx - w / 2; const body = [[x, b - h], [x + w, b - h], [x + w - 12 * s, b], [x + 12 * s, b]];
  obj(body, t0, { d: 0.4, fill: YEL }); INK_(bez([x + w, b - h + 24 * s], [x + w + 56 * s, b - h + 10 * s], [x + w + 56 * s, b - 24 * s], [x + w - 8 * s, b - 28 * s], 20), { w: 3, amp: 0.4 }, t0 + 0.35, 0.2);
  for (const dx of [-24, 6, 34]) wavy(cx + dx * s, b - h - 20 * s, cx + dx * s + 6 * s, b - h - 90 * s, 7 * s, 1.5, t0 + 0.55, 0.3, {}); return t0 + 0.9; }
function paperIcon(cx, cy, s, t0, n = 4) { const w = 150 * s, h = 190 * s, x = cx - w / 2, y = cy - h / 2; const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  obj(p, t0, { d: 0.35, fill: null }); for (let i = 0; i < n; i++) INK_(line(x + 20 * s, y + 40 * s + i * 34 * s, x + w - 20 * s - (i % 2) * 24 * s, y + 40 * s + i * 34 * s), { w: 2.4, amp: 0.5, passes: 1, alpha: 0.7 }, t0 + 0.3 + i * 0.1, 0.12); return t0 + 0.8; }
function bookmarkIcon(cx, cy, s, t0) { const w = 120 * s, h = 220 * s, x = cx - w / 2, y = cy - h / 2; const p = [[x, y], [x + w, y], [x + w, y + h], [cx, y + h - 50 * s], [x, y + h]]; return obj(p, t0, { d: 0.45, fill: YEL, mw: 20 }); }
function tick(cx, cy, s, t0, col = TEAL) { return INK_([[cx - 34 * s, cy], [cx - 10 * s, cy + 28 * s], [cx + 40 * s, cy - 36 * s]], { w: 7, amp: 0.5, passes: 1, col }, t0, 0.22); }
function cross(cx, cy, s, t0, col = TOMATO) { INK_(line(cx - 30 * s, cy - 30 * s, cx + 30 * s, cy + 30 * s), { w: 7, amp: 0.5, passes: 1, col }, t0, 0.14); return INK_(line(cx + 30 * s, cy - 30 * s, cx - 30 * s, cy + 30 * s), { w: 7, amp: 0.5, passes: 1, col }, t0 + 0.14, 0.14); }
function numTag(n, cx, cy, r, t0) { const c = ell(cx, cy, r, r, 0, TAU, 40); FILL(c, t0); MRK([c], { col: YEL, w: 16 }, t0 + 0.12, 0.2); INK_(c, { closed: true, w: 3.4, amp: 0.7 }, t0, 0.26); return TXT(n, cx, cy + r * 0.38, r * 1.2, { f: 'KB', align: 'center', jit: 0.4 }, t0 + 0.15, 0.3); }
