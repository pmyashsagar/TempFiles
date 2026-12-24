// RISO PRINT: two or three translucent spot inks overprinted on warm paper, halftone tints, grain, plates slightly out of register. Flat shapes, no outlines.
// Use for: daily life, work, travel, energy, humour, lists with momentum. Inks are the brand's: teal, mustard, tomato.
// API: const R = press(); R.begin(); R.ink('teal').fillRect(..); R.tint('teal', .4) -> halftone fillStyle; R.knock(fn) paper-white hole in every plate; R.print(g, {gate, kick})
import { W, H, TAU, clamp, lerp, seg, ss, eo, back, rng, canvas, paper } from './base.js';
export const INK = { mustard: '#F2B92F', tomato: '#EE6447', teal: '#1F7C78' }, ORDER = ['mustard', 'tomato', 'teal'];
export function press(seed = 4) {
  const bg = paper('#F4EDDC', seed), P = {}, off = { mustard: [-5, 3, .0011], tomato: [5, -4, -.001], teal: [0, 0, 0] }, ang = { mustard: .26, tomato: 1.31, teal: .79 };
  const g0 = canvas(), r = rng(9); for (let i = 0; i < 52000; i++) { g0.fillStyle = `rgba(0,0,0,${.12 + r() * .5})`; const s = r() < .97 ? 1.4 : 2.8; g0.fillRect(r() * W, r() * H, s, s); } for (let i = 0; i < 40; i++) { g0.fillStyle = `rgba(0,0,0,${.02 + r() * .035})`; g0.fillRect(r() * W, 0, 4 + r() * 34, H); }
  ORDER.forEach(k => P[k] = canvas());
  const tints = {};
  const tint = (k, d) => { const q = k + d; if (tints[q]) return tints[q]; const s = 12, c = canvas(s * 2, s * 2), rad = s * Math.sqrt(d / Math.PI) * 1.02; c.fillStyle = INK[k];[[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]].forEach(([a, b]) => { c.beginPath(); c.arc(a * s, b * s, rad * 1.35, 0, TAU); c.fill(); }); const p = P[k].createPattern(c.c, 'repeat'); p.setTransform(new DOMMatrix().rotate(ang[k] * 57.3)); return tints[q] = p; };
  return { P, tint, begin() { ORDER.forEach(k => { P[k].setTransform(1, 0, 0, 1, 0, 0); P[k].clearRect(0, 0, W, H); }); }, ink(k, d = 1) { P[k].fillStyle = P[k].strokeStyle = d >= 1 ? INK[k] : tint(k, d); return P[k]; },
    all(fn) { ORDER.forEach(k => { P[k].save(); fn(P[k], k); P[k].restore(); }); }, knock(fn) { ORDER.forEach(k => { const g = P[k]; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; fn(g); g.restore(); }); },
    print(g, { gate = {}, kick = 0 } = {}) { g.drawImage(bg, 0, 0); for (const k of ORDER) { const p = P[k], y = gate[k] === undefined ? 1 : gate[k]; if (y <= 0) continue; p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'destination-out'; p.drawImage(g0.c, 0, 0); p.globalCompositeOperation = 'source-over'; g.save(); g.globalCompositeOperation = 'multiply'; g.beginPath(); g.rect(0, 0, W, H * y); g.clip(); const o = off[k], s = 1 + kick * 3; g.translate(o[0] * s, o[1] * s); g.rotate(o[2] * s); g.drawImage(p.c, 0, 0); g.restore(); if (y < 1) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .5; g.fillStyle = INK[k]; g.fillRect(0, H * y - 26, W, 26); g.restore(); } } } };
}
// two-bone leg
function knee(ax, ay, bx, by, l1, l2, s) { const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx); return [ax + Math.cos(b + s * a) * l1, ay + Math.sin(b + s * a) * l1]; }
// ---- demo: the letter carrier
export function demo() {
  const R = press(), hills = (g, y, a, f, x0, p) => { g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 12) g.lineTo(x, y - a * Math.sin((x + x0) * f + p) - a * .4 * Math.sin((x + x0) * f * 2.1 + p)); g.lineTo(W + 20, H + 10); g.closePath(); g.fill(); };
  return (g, t) => {
    const T = Math.floor(t * 12) / 12, X = t * 330, bx = lerp(-330, 500, eo(seg(t, .7, 2.0))) + Math.sin(t * 1.3) * 22 + Math.pow(seg(t, 5.9, 7), 2) * 260, gy = 1300, by = gy + Math.sin(T * 13) * 4, spin = X / 118;
    R.begin();
    // sun, sky band, hills
    let m = R.ink('mustard'); m.beginPath(); m.arc(690, 840, 330 + 8 * Math.sin(t * 2), 0, TAU); m.fill();
    m = R.ink('tomato', .22); m.fillRect(0, 700, W, 400); m = R.ink('teal', .4); hills(m, 1120, 60, .0045, X * .18, 1); R.ink('mustard'); hills(R.P.mustard, 1240, 46, .006, X * .42, 2.2); R.ink('teal', .22); hills(R.P.teal, 1244, 46, .006, X * .42, 2.2);
    // poplars
    for (let i = -1; i < 7; i++) { const sp = 260, x = i * sp - (X * .62) % sp, id = Math.floor(X * .62 / sp) + i, h = 210 + ((id * 57) % 5) * 34; const p = R.ink('teal'); p.beginPath(); p.ellipse(x, 1330 - h / 2, 40, h / 2, .02 * Math.sin(t * 2 + id), 0, TAU); p.fill(); p.fillRect(x - 6, 1320, 12, 60); }
    // road
    R.knock(g => g.fillRect(0, gy + 116, W, 500)); let q = R.ink('teal', .55); q.fillRect(0, gy + 116, W, 500); q = R.ink('teal'); q.fillRect(0, gy + 116, W, 12); R.knock(g => { for (let i = -1; i < 6; i++) g.fillRect(i * 280 - X % 280, gy + 210, 150, 16); });
    // rider (paper halo first)
    const w1 = [bx - 175, by], w2 = [bx + 175, by], hip = [bx - 78, by - 292], cr = [bx - 6, by + 4], sh = [bx + 26, by - 470], hand = [bx + 138, by - 300], f = a => [cr[0] + Math.cos(a) * 50, cr[1] + Math.sin(a) * 50], f1 = f(spin * .55), f2 = f(spin * .55 + Math.PI), poly = (g, pts, w) => { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
    const k1 = knee(...hip, ...f1, 168, 172, -1), k2 = knee(...hip, ...f2, 168, 172, -1), bob = Math.sin(T * 13) * 3, head = [sh[0] + 34, sh[1] - 88 + bob];
    R.knock(g => { [w1, w2].forEach(w => { g.lineWidth = 34; g.beginPath(); g.arc(...w, 108, 0, TAU); g.stroke(); }); poly(g, [hip, k1, f1], 62); poly(g, [hip, k2, f2], 62); poly(g, [hip, sh], 142); poly(g, [sh, hand], 60); g.beginPath(); g.arc(...head, 70, 0, TAU); g.fill(); g.beginPath(); g.roundRect(bx - 236, by - 372, 170, 150, 18); g.fill(); });
    const te = R.ink('teal');[w1, w2].forEach(w => { te.lineWidth = 15; te.beginPath(); te.arc(...w, 108, 0, TAU); te.stroke(); te.lineWidth = 3.5; for (let i = 0; i < 8; i++) { const a = spin + i * TAU / 8; te.beginPath(); te.moveTo(...w); te.lineTo(w[0] + Math.cos(a) * 104, w[1] + Math.sin(a) * 104); te.stroke(); } });
    poly(te, [hip, k2, f2], 40); const to = R.ink('tomato'); poly(to, [w1, [bx - 62, by - 210], [bx + 122, by - 216], cr, w1], 13); poly(to, [cr, [bx - 72, by - 262]], 13); poly(to, [w2, [bx + 116, by - 290], hand], 13); poly(te, [[bx - 116, by - 280], [bx - 40, by - 280]], 20);
    poly(te, [hip, k1, f1], 44); poly(te, [f1, [f1[0] + 36, f1[1] + 4]], 24); poly(to, [[hip[0] + 4, hip[1] - 30], [sh[0], sh[1] + 10 + bob]], 112);
    // satchel, arm, head, cap, scarf
    R.ink('mustard').beginPath(); R.P.mustard.roundRect(bx - 226, by - 362, 150, 130, 14); R.P.mustard.fill(); const s2 = R.ink('tomato', .4); s2.beginPath(); s2.roundRect(bx - 226, by - 362, 150, 62, 14); s2.fill(); R.ink('teal'); poly(te, [[bx - 150, by - 358], [sh[0] + 26, sh[1] + 10]], 9);
    poly(R.ink('mustard'), [[sh[0] + 6, sh[1] + 26 + bob], [bx + 96, by - 372], hand], 40); poly(R.ink('tomato'), [[sh[0] + 6, sh[1] + 26 + bob], [bx + 96, by - 372], hand], 40);
    const sk2 = R.ink('mustard', .22); sk2.beginPath(); sk2.arc(...head, 54, 0, TAU); sk2.fill(); R.ink('teal'); te.beginPath(); te.arc(head[0] - 2, head[1] - 8, 58, Math.PI * .98, TAU * .995); te.fill(); poly(te, [[head[0] + 20, head[1] - 12], [head[0] + 88, head[1] - 4]], 13); te.beginPath(); te.arc(head[0] + 28, head[1] + 12, 5.5, 0, TAU); te.fill(); te.lineWidth = 5; te.beginPath(); te.arc(head[0] + 24, head[1] + 18, 17, .5, 1.7); te.stroke();
    const sc = R.ink('teal'); sc.lineWidth = 30; sc.lineCap = 'round'; sc.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; sc.lineTo(head[0] - 10 - u * 190, head[1] + 62 + Math.sin(T * 10 - u * 6) * 26 * u); } sc.stroke();
    // letters fly out of the satchel
    for (let i = 0; i < 9; i++) { const a = 2.1 + i * .42, u = seg(t, a, a + 2.3); if (u <= 0 || u >= 1) continue; const x = bx - 150 - u * (330 + i * 22) + Math.sin(u * 7 + i) * 40, y = by - 380 - Math.sin(u * 2.2) * (150 + (i % 3) * 50), an = Math.sin(u * 8 + i) * .5, s = .7 + .55 * u; const env = (g, fn) => { g.save(); g.translate(x, y); g.rotate(an); g.scale(s, s); fn(g); g.restore(); };
      R.knock(g => env(g, g => g.fillRect(-72, -50, 144, 100))); const c = i % 2 ? 'tomato' : 'teal', e = R.ink(c); env(e, g => { g.lineWidth = 7; g.lineJoin = 'round'; g.strokeRect(-62, -40, 124, 80); g.beginPath(); g.moveTo(-62, -40); g.lineTo(0, 10); g.lineTo(62, -40); g.stroke(); }); }
    // printed type: double hit on two plates
    const ty = (s, y, px, k, d) => { const g = R.ink(k, d); g.font = `${px}px Bricolage`; g.textAlign = 'center'; g.fillText(s, 540, y); };
    if (t > 1.5) { ty('WHO GETS', 290, 150, 'teal'); } if (t > 1.85) { ty('YOUR NEXT', 425, 150, 'teal'); } if (t > 2.2) { ty('LETTER?', 590, 190, 'tomato'); g; const p = R.P.mustard; p.save(); p.translate(9, 9); ty('LETTER?', 590, 190, 'mustard'); p.restore(); }
    const kick = [.3, 1.5, 1.85, 2.2].reduce((s, a) => s + (t >= a ? Math.exp(-(t - a) * 11) * .9 : 0), 0);
    R.print(g, { gate: { mustard: 1, teal: eo(seg(t, -.25, .4)), tomato: eo(seg(t, .3, .8)) }, kick });
  };
}
