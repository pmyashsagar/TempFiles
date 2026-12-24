// WATERCOLOUR: a journal page that paints itself: translucent washes, dry-brush strokes, hand notes. Colour can carry time or mood.
// Use for: seasons, nature, gratitude, looking back over a year, calm evening rituals.
// API: wash(g, pts, col, alpha, seed) pooled wash; stroke(g, pts, w0, w1, col, k, seed) brush ribbon painted to fraction k; dab(col, seed) leaf sprite
import { W, H, TAU, clamp, lerp, seg, ss, eo, back, rng, vn, mix, canvas, paper, write } from './base.js';
export function blob(cx, cy, rx, ry, seed, n = 26, rough = .16) { const r = rng(seed), o = r() * 99; return Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 + rough * (vn(o + i * .8) - .5) * 2; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }); }
function smooth(g, P) { g.beginPath(); const n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? g.quadraticCurveTo(a[0], a[1], m[0], m[1]) : g.moveTo(m[0], m[1]); } const a = P[0], b = P[1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.closePath(); }
export function wash(g, P, col, alpha = .5, seed = 1, j = 9) { const r = rng(seed); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; for (let p = 0; p < 4; p++) { g.globalAlpha = alpha / 3; smooth(g, P.map(([x, y]) => [x + (r() - .5) * j * 2, y + (r() - .5) * j * 2])); g.fill(); } g.globalAlpha = alpha * .35; g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.restore(); }
export function stroke(g, P, w0, w1, col, k = 1, seed = 1, alpha = .62) {
  if (k <= 0) return; const n = P.length - 1, m = Math.max(1, Math.floor(n * k)), r = rng(seed), o = r() * 99, L = [], R = [];
  for (let i = 0; i <= m; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / n) / 2 * (.8 + .4 * vn(o + i * .5)) * (i === m && k < 1 ? .5 : 1); L.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); R.unshift([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.globalAlpha = alpha; g.beginPath(); [...L, ...R].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  g.strokeStyle = col; g.lineCap = 'round'; for (let b = 0; b < 5; b++) { const f = (b / 4 - .5) * .8; g.globalAlpha = .18 + r() * .3; g.lineWidth = Math.max(1, w0 * .07); g.setLineDash([20 + r() * 60, 8 + r() * 30]); g.beginPath(); for (let i = 0; i <= m; i++) { const q = lerp(w0, w1, i / n) * f; g.lineTo(P[i][0] + q, P[i][1] + q * .2); } g.stroke(); } g.restore();
}
export function dab(col, seed, s = 60) { const g = canvas(s * 2, s * 2); wash(g, blob(s, s, s * .62, s * .4, seed, 12, .3), col, .8, seed, 3); return g.c; }
// ---- demo: one tree, one year
export function demo() {
  const bg = paper('#F8F2E4', 7), r = rng(12), branches = [], leaves = [];
  const curve = (x, y, a, l, bend, n = 14) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { a += bend / n + (r() - .5) * .07; x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; P.push([x, y]); } return [P, a]; };
  (function grow(x, y, a, l, w, d, t0) { const [P, a2] = curve(x, y, a, l, (r() - .5) * .5), e = P[P.length - 1]; branches.push({ P, w0: w, w1: w * .62, t0, t1: t0 + .34, s: branches.length + 5 });
    if (d >= 3) for (let i = 0; i < 5; i++) { const q = P[4 + Math.floor(r() * 10)]; leaves.push({ x: q[0] + (r() - .5) * 120, y: q[1] + (r() - .5) * 110, a: r() * TAU, s: .65 + r() * .7, v: Math.floor(r() * 5), t: r(), f: r() }); }
    if (d < 5) { const n = d === 0 ? 3 : 2; for (let i = 0; i < n; i++) grow(e[0], e[1], a2 + (n === 3 ? (i - 1) * .62 : (i ? .42 : -.42)) + (r() - .5) * .25, l * (.7 + r() * .13), w * .6, d + 1, t0 + .34); } })(540, 1405, -Math.PI / 2, 262, 60, 0, -.45);
  const pal = [['#e9a9b4', '#f0bcc0', '#d98a9c', '#e7a0a8', '#c9d08a'], ['#7fa35a', '#5f8d4e', '#9ab765', '#86a850', '#4f7d4a'], ['#e0902f', '#d9632e', '#efb243', '#c94f2c', '#e5a53a']].map((p, q) => p.map((c, i) => dab(c, i * 7 + q * 31 + 2)));
  const back1 = canvas(); wash(back1, blob(540, 760, 560, 470, 4, 30, .2), '#bcd3dc', .42, 4, 26); wash(back1, blob(320, 560, 300, 170, 9, 20, .3), '#d9e6e6', .5, 8, 20);
  const back2 = canvas(); wash(back2, blob(540, 780, 570, 480, 5, 30, .2), '#f1d2a0', .45, 6, 26);
  const ground = canvas(); wash(ground, blob(540, 1430, 520, 74, 3, 30, .3), '#93a86b', .62, 3, 12); wash(ground, blob(600, 1455, 400, 46, 6, 26, .3), '#7a6a48', .3, 5, 10);
  const trunk = canvas(); branches.forEach(b => stroke(trunk, b.P, b.w0, b.w1, '#5b4636', 1, b.s));
  return (g, t) => {
    g.drawImage(bg, 0, 0); const push = 1 + .035 * t / 7; g.save(); g.translate(540, 1000); g.scale(push, push); g.translate(-540, -1000);
    const aut = ss(seg(t, 3.9, 4.8)); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = eo(seg(t, -.5, .6)) * (1 - aut); g.drawImage(back1.c, 0, 0); g.globalAlpha = aut; g.drawImage(back2.c, 0, 0); g.globalAlpha = eo(seg(t, -.5, .5)); g.drawImage(ground.c, 0, 0); g.restore();
    if (t > 2) g.drawImage(trunk.c, 0, 0); else branches.forEach(b => stroke(g, b.P, b.w0, b.w1, '#5b4636', ss(seg(t, b.t0, b.t1)), b.s));
    g.save(); // leaves: mostly opaque so a thick canopy stays bright, not black
    for (const l of leaves) { const born = 1.0 + l.t * .75, k = back(seg(t, born, born + .35)); if (k <= 0) continue; const sw = Math.sin(t * 1.7 + l.x * .01) * 7, g1 = ss(seg(t, 2.4 + l.t * .7, 2.9 + l.t * .7)), g2 = ss(seg(t, 3.8 + l.t * .7, 4.3 + l.t * .7)), fall = l.f < .72 ? seg(t, 5.0 + l.f * 1.3, 6.5 + l.f * 1.3) : 0;
      const gy = 1385 + l.t * 80, y = lerp(l.y, gy, fall * fall * .4 + fall * .6), x = l.x + sw + Math.sin(fall * 9 + l.t * 6) * 70 * fall, a = l.a + sw * .02 + fall * 5;
      g.save(); g.translate(x, y); g.rotate(a); g.scale(l.s * k * 1.15, l.s * k * 1.15); [[0, 1 - g1], [1, g1 * (1 - g2)], [2, g2]].forEach(([q, al]) => { if (al > .01) { g.globalAlpha = al * .8; g.drawImage(pal[q][l.v], -60, -60); } }); g.restore(); }
    g.restore(); g.restore();
    [['March: we planted it', 2.0, 2.4], ['July: lunch in its shade', 2.95, 3.8], ['October: gold, all at once', 4.45, 99]].forEach(([s, a, b]) => { g.globalAlpha = 1 - seg(t, b, b + .25); write(g, s, 540, 1610, 84, 'Caveat', '#3b2f28', ss(seg(t, a, a + .5))); g.globalAlpha = 1; });
    write(g, 'What did your year', 540, 270, 96, 'Cormorant', '#3b2f28', ss(seg(t, .1, .7)), 'center', 'rgba(248,242,228,.8)'); write(g, 'look like?', 540, 372, 96, 'Cormorant', '#3b2f28', ss(seg(t, .5, 1)), 'center', 'rgba(248,242,228,.8)');
  };
}
