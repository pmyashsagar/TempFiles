// ---- shared helpers for sketchnote-only films (replaces partD) ----
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const hsh = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
let PQ = {}; const P = (id, k = 0) => PQ[id][k].t0;
const SCN = [];
function scene(id, a, b, kind, draw) { SCN.push({ id, a, b, kind, draw }); }
const PUSH = (t, a, b, z0 = 1, z1 = 1.035) => { const z = lerp(z0, z1, clamp((t - a) / (b - a))); ctx.translate(0, 45); ctx.translate(W / 2, 900); ctx.scale(z, z); ctx.translate(-W / 2, -900); };
const dots = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); ctx.fillStyle = TILE; ctx.fillRect(0, 0, W, H); ctx.fillStyle = DOT; for (let y = 15; y < H; y += 30) for (let x = 15; x < W; x += 30) ctx.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); };
const drawEL = (id, t) => { for (const e of EL) { if (e.tag !== id || t < e.t0) continue; SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); } };
const part2 = (id, a, b) => scene(id, a, b, 'p2', t => { dots(); ctx.save(); PUSH(t, a, b, 1, 1.02); drawEL(id, t); ctx.restore(); });
// extra icons
function treeIcon(cx, b, s, t0) {
  const tri = (y0, hw, h) => [[cx, b - y0 - h], [cx + hw * s, b - y0], [cx - hw * s, b - y0]];
  obj([[cx - 20 * s, b], [cx + 20 * s, b], [cx + 20 * s, b - 40 * s], [cx - 20 * s, b - 40 * s]], t0, { d: 0.2, fill: GRY2, mw: 10 });
  [[30, 110, 90], [100, 90, 85], [165, 68, 80]].forEach(([y0, hw, h], i) => obj(tri(y0 * s, hw, h * s).map(p => p), t0 + 0.15 + i * 0.18, { d: 0.3, fill: GRY, mw: 12, ang: 0.8 }));
  sparks(cx, b - 270 * s, 20 * s, 44 * s, [-Math.PI / 2, -1.0, -2.14, 0, Math.PI], t0 + 0.8, 0.25);
  return t0 + 1.1;
}
function giftIcon(cx, cy, s, t0) {
  const body = rrect(cx - 70 * s, cy - 40 * s, 140 * s, 110 * s, 6), lid = rrect(cx - 80 * s, cy - 76 * s, 160 * s, 38 * s, 6);
  obj(body, t0, { d: 0.35, fill: GRY, mw: 12 }); obj(lid, t0 + 0.2, { d: 0.25, fill: GRY2, mw: 10 });
  MRK([rrect(cx - 12 * s, cy - 76 * s, 24 * s, 146 * s, 2)], { col: YEL, w: 10 }, t0 + 0.45, 0.2); INK_(line(cx - 12 * s, cy - 76 * s, cx - 12 * s, cy + 70 * s), { w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.45, 0.1); INK_(line(cx + 12 * s, cy - 76 * s, cx + 12 * s, cy + 70 * s), { w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.5, 0.1);
  INK_(bez([cx, cy - 76 * s], [cx - 60 * s, cy - 130 * s], [cx - 64 * s, cy - 84 * s], [cx, cy - 76 * s], 14), { w: 3, amp: 0.3, passes: 1 }, t0 + 0.55, 0.12); INK_(bez([cx, cy - 76 * s], [cx + 60 * s, cy - 130 * s], [cx + 64 * s, cy - 84 * s], [cx, cy - 76 * s], 14), { w: 3, amp: 0.3, passes: 1 }, t0 + 0.65, 0.12);
  return t0 + 0.8;
}
function envelopeIcon(cx, cy, s, t0) {
  const r = rrect(cx - 90 * s, cy - 60 * s, 180 * s, 120 * s, 6); obj(r, t0, { d: 0.35, fill: GRY, mw: 12 });
  INK_([[cx - 90 * s, cy - 60 * s], [cx, cy + 10 * s], [cx + 90 * s, cy - 60 * s]], { w: 3, amp: 0.4, passes: 1 }, t0 + 0.3, 0.2);
  const h = ell(cx, cy + 14 * s, 14 * s, 14 * s, 0, TAU, 16); MRK([h], { col: YEL, w: 10 }, t0 + 0.5, 0.1); INK_(h, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.5, 0.1);
  return t0 + 0.7;
}
function rulerIcon(cx, cy, w, h, t0) {
  const r = rrect(cx - w / 2, cy - h / 2, w, h, 6); obj(r, t0, { d: 0.35, fill: YEL, mw: 14 });
  for (let i = 1; i < 14; i++) { const x = cx - w / 2 + i * w / 14; INK_(line(x, cy - h / 2, x, cy - h / 2 + (i % 2 ? 22 : 36)), { w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.3 + i * 0.02, 0.05); }
  return t0 + 0.7;
}
function crossOut(cx, cy, r, t0) { MST(line(cx - r, cy - r, cx + r, cy + r), { w: 14, col: 'rgba(229,114,85,.9)' }, t0, 0.15); return MST(line(cx + r, cy - r, cx - r, cy + r), { w: 14, col: 'rgba(229,114,85,.9)' }, t0 + 0.16, 0.15); }
function tableIcon(cx, y, w, t0) {
  const top = rrect(cx - w / 2, y, w, 30, 6); obj(top, t0, { d: 0.3, fill: GRY2, mw: 12 });
  INK_(line(cx - w / 2 + 50, y + 30, cx - w / 2 + 40, y + 190), { w: 4, amp: 0.4, passes: 1 }, t0 + 0.3, 0.15); INK_(line(cx + w / 2 - 50, y + 30, cx + w / 2 - 40, y + 190), { w: 4, amp: 0.4, passes: 1 }, t0 + 0.4, 0.15);
  return t0 + 0.6;
}
function noteCard(x, y, w, h, t0) { const r = rrect(x, y, w, h, 8); dropShadow(r, 8, 9, t0 + 0.3, 0.15); FILL(r, t0); MRK([r], { col: YELS, w: 20 }, t0 + 0.2, 0.25); INK_(r, { closed: true, w: 3.2, amp: 1.2 }, t0, 0.3); return t0 + 0.5; }
function numDot(n, x, y, t0) { const c = ell(x, y, 52, 52, 0, TAU, 40); FILL(c, t0); MRK([c], { col: YEL, w: 16 }, t0 + 0.12, 0.2); INK_(c, { closed: true, w: 3.4, amp: 0.7 }, t0, 0.25); TXT(n, x, y + 24, 66, { f: 'KB', align: 'center', jit: 0.4 }, t0 + 0.2, 0.3); }
function rowTxt(label, x, y, t0, size = 64) { TXT(label, x, y + 22, size, { f: 'PH', align: 'left' }, t0, 1.0); INK_([[x, y + 52], [x + 640, y + 52 + (Math.round(x) % 2) * 3]], { w: 2, amp: 0.8, passes: 1, alpha: 0.55 }, t0 + 0.5, 0.5); }
function endCard(id, T) {
  CURTAG = id;
  notebookIcon(540, 760, 1.15, T.n0 + 0.2, 'My Day');
  TXT("It's My Notebook", 540, 1140, 100, { f: 'KB', align: 'center' }, T.n1, 1.5);
  TXT('itsmynotebook.com', 540, 1342, 80, { f: 'KB', align: 'center' }, T.n2, 1.3); MST([[200, 1372], [540, 1382], [880, 1368]], { w: 16, col: YEL }, T.n2 + 1.3, 0.35);
  sparkles(790, 560, 40, 70, 5, T.n2 + 1.5, 0.4);
}
