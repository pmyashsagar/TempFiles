import { PAL, shape, ink, spline, ellipse, rect, rrect, move, xform, path, reg, clamp, lerp, TAU, plane } from './engine/toon.js';
Object.assign(PAL, { paper: '#FAF4E6', paperD: '#EBDFC4', paperDD: '#D8C8A4', ink: '#302A24', coral: '#E57255', coralD: '#BC4F37', coralL: '#F2A48F', mustard: '#F1BF4E', mustardD: '#CC942A', mustardL: '#F8DE9C', teal: '#4B8F7E', tealD: '#356B5E', tealDD: '#24493F', tealL: '#9CC9BB', blue: '#B9A5D6', blueD: '#8E78B0', blueL: '#D8CBEA', white: '#FFFBF1', skin: '#F4CBA8', skinD: '#DDA37C', brown: '#7B4B2E', brownL: '#A8704A' });
export const NIGHT = '#22305C';
const S2 = ['#F4CBA8', '#C98B63', '#8A5A3C', '#F0BD98'];
export function hand(g, x, y, col = PAL.skin, r = 19) { shape(g, ellipse(x, y, r, r * .92, 16), { fill: col, line: 4, seed: 71, grain: .1, breaks: 0 }); }
export function limb(g, pts, w, col, seed = 5) { const P = spline(pts, false, 8); ink(g, P, w + 8, { seed, taper: false, wob: .06 }); const o = reg(seed, .5); ink(g, move(P, o[0] * .5, o[1] * .5), w, { seed: seed + 1, taper: false, wob: .04, color: col }); }
// bust: origin = middle of the table edge; about 330 high. o: coat, hair, skin, face:{eye,mouth,open,brow}, arms:[[x,y],..], dir
export function bust(g, x, y, s, o = {}) {
  const { coat = PAL.teal, skin = PAL.skin, hair = 'grey', hairCol = '#CFC6B8', dir = 1, tilt = 0, seed = 1, outline = false } = o, f = o.face || {}, line = outline ? 3 : 4.5;
  const F = c => outline ? null : c;
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  shape(g, spline([[-112, 10], [-104, -92], [-62, -140], [0, -152], [62, -140], [104, -92], [112, 10]], true, 7), { fill: F(coat), line, seed: seed + 10, breaks: outline ? .5 : .14, shade: outline ? null : [{ pts: [[46, -160], [130, -160], [130, 20], [58, 20]], color: '#000', alpha: .13 }] });
  if (o.apron && !outline) shape(g, [[-50, -120], [50, -120], [62, 10], [-62, 10]], { fill: PAL.white, line: 3, seed: seed + 11 });
  if (o.bands && !outline) { shape(g, [[-22, -150], [22, -150], [15, -128], [-15, -128]], { fill: PAL.white, line: 3, seed: 12 }); [-1, 1].forEach(k => shape(g, [[k * 3, -132], [k * 17, -132], [k * 27, -62], [k * 6, -62]], { fill: PAL.white, line: 3, seed: 13 + k })); }
  if (o.scarf && !outline) shape(g, spline([[-52, -160], [0, -138], [52, -160], [48, -124], [0, -108], [-48, -124]], true, 6), { fill: o.scarf, line: 3.5, seed: seed + 14 });
  g.save(); g.translate(0, -228); g.rotate(tilt);
  const back = { wig: () => { [-1, 1].forEach(k => [0, 1, 2].forEach(i => shape(g, ellipse(k * (70 + i * 3), -14 + i * 34, 25, 20, 18), { fill: F(PAL.white), line: 3.5, seed: seed + 20 + i + k, breaks: .1 }))); shape(g, spline([[-74, 10], [-78, -52], [-40, -98], [20, -102], [66, -72], [76, 0]], true, 6), { fill: F(PAL.white), line: 4, seed: seed + 26 }); },
    bun: () => { shape(g, ellipse(-10, -104, 32, 28, 20), { fill: F(hairCol), line: 0, seed: seed + 20 }); shape(g, spline([[-72, 20], [-76, -50], [-30, -96], [40, -90], [72, -40], [70, 10]], true, 6), { fill: F(hairCol), line: 0, seed: seed + 21 }); },
    bob: () => shape(g, spline([[-92, 52], [-82, -50], [-34, -98], [36, -96], [84, -46], [90, 52], [40, 40], [-40, 40]], true, 6), { fill: F(hairCol), line: 0, seed: seed + 21 }),
    grey: () => [-1, 1].forEach(k => shape(g, ellipse(k * 62, -2, 20, 32, 16), { fill: F(hairCol), line: 0, seed: seed + 22 + k })), short: () => shape(g, spline([[-70, 0], [-74, -56], [-24, -96], [44, -88], [72, -40], [66, 0]], true, 6), { fill: F(hairCol), line: 0, seed: seed + 23 }) }[hair];
  if (back) back();
  shape(g, [...spline([[56, -34], [40, -68], [0, -80], [-44, -66], [-62, -20], [-56, 36], [-24, 72], [20, 74], [50, 46], [60, 22]], false, 7), [88, 6]], { fill: F(skin), line, seed: seed + 30, grain: .12, breaks: outline ? .5 : .1 });
  if (!outline) {
    if (hair === 'wig') shape(g, spline([[-66, -28], [-54, -78], [0, -98], [48, -80], [62, -38], [28, -56], [-20, -56]], true, 6), { fill: PAL.white, line: 3.5, seed: seed + 31 });
    if (hair === 'bob' || hair === 'short' || hair === 'bun') shape(g, spline([[-66, -18], [-54, -76], [4, -94], [52, -74], [62, -40], [16, -46], [-34, -44]], true, 6), { fill: hairCol, line: 0, seed: seed + 32 });
    if (o.beard) shape(g, spline([[-58, 14], [-30, 30], [30, 34], [56, 28], [44, 84], [0, 108], [-44, 82]], true, 6), { fill: hairCol, line: 3.5, seed: seed + 33 });
    const ey = -10, eye = f.eye || 'dot';[-6, 34].forEach((ex, i) => { if (eye === 'closed' || eye === 'happy') { const u = eye === 'happy' ? -1 : 1; ink(g, spline([[ex - 13, ey], [ex, ey + 9 * u], [ex + 13, ey]], false, 5), 5.5, { seed: 40 + i, taper: false }); } else if (eye === 'squeeze') { ink(g, [[ex - 12 , ey - 9], [ex + 10, ey], [ex - 12, ey + 9]], 5, { seed: 40 + i, taper: false }); } else { const R = eye === 'wide' ? 17 : 0; if (R) shape(g, ellipse(ex, ey, R, R * 1.15, 18), { fill: PAL.white, line: 3.5, seed: 42 + i, grain: 0, breaks: 0 }); g.fillStyle = PAL.ink; g.beginPath(); g.ellipse(ex + (f.lx || 0), ey + (f.ly || 0), 7, 9.5, 0, 0, TAU); g.fill(); }
      const br = f.brow || 0; ink(g, [[ex - 15, ey - 26 + (i ? 1 : -1) * -br * 8 - (f.lift && i ? f.lift : 0)], [ex + 15, ey - 26 + (i ? 1 : -1) * br * 8 - (f.lift && i ? f.lift : 0)]], 6, { seed: 46 + i, taper: false }); });
    const mx = 18, my = 40, m = f.mouth || 'smile', op = f.open ?? 1;
    if (m === 'sing') shape(g, ellipse(mx, my + 4, 17 + 4 * op, 5 + 25 * op, 22), { fill: '#7A2E26', line: 4, seed: 50, grain: 0, breaks: 0, shade: [{ pts: ellipse(mx, my + 28 * op, 15, 11 * op, 14), color: PAL.coral }] });
    else if (m === 'grin') shape(g, spline([[mx - 28, my - 6], [mx, my], [mx + 26, my - 8], [mx + 12, my + 19], [mx - 13, my + 19]], true, 6), { fill: '#7A2E26', line: 4, seed: 51, grain: 0, breaks: 0 });
    else if (m === 'grim') { ink(g, [[mx - 26, my + 6], [mx - 13, my - 4], [mx, my + 7], [mx + 13, my - 4], [mx + 26, my + 6]], 5.5, { seed: 52, taper: false }); }
    else ink(g, spline([[mx - 22, my - 2], [mx, my + (m === 'flat' ? -2 : 11)], [mx + 20, my - 4]], false, 6), 5.5, { seed: 53, taper: false });
    if (!o.beard || true) [[-34, 20], [52, 24]].forEach(([a, b], i) => { g.globalAlpha = .5; shape(g, ellipse(a, b, 13, 9, 14), { fill: PAL.coral, line: 0, grain: 0, seed: 55 + i }); g.globalAlpha = 1; });
    if (o.glasses) [-6, 34].forEach((ex, i) => ink(g, ellipse(ex, ey, 19, 19, 24), 4, { closed: true, seed: 58 + i }));
    if (o.crown) shape(g, [[-66, -62], [-60, -122], [-34, -92], [-8, -134], [16, -94], [44, -126], [58, -66]], { fill: o.crown, line: 3.5, seed: 60 });
    if (o.tricorn) { shape(g, spline([[-46, -84], [-34, -132], [26, -134], [44, -84]], true, 6), { fill: PAL.ink, line: 0, seed: 61 }); shape(g, spline([[-112, -98], [-40, -92], [0, -112], [46, -92], [110, -100], [60, -62], [-60, -62]], true, 6), { fill: '#433A33', line: 4, seed: 62 }); }
  }
  g.restore();
  (o.arms || []).forEach((a, i) => { if (!a) return; const sx = i ? 84 : -84; limb(g, [[sx, -92], [lerp(sx, a[0], .5) + (i ? 34 : -34), lerp(-92, a[1], .55) + 26], a], 30, outline ? PAL.paper : coat, 80 + i * 3); if (!outline) hand(g, a[0], a[1], skin); });
  g.restore();
}
export const parson = (g, x, y, s, o = {}) => bust(g, x, y, s, { coat: '#3B3A4A', hair: 'wig', bands: true, seed: 7, ...o });
// whole parson walking, feet at y
export function parsonWalk(g, x, y, s, ph, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const a = Math.sin(ph) * 58, b = Math.abs(Math.cos(ph)) * 9;
  [[a, 1], [-a, 0]].forEach(([k, i]) => { limb(g, [[0, -200], [k * .5 + 8, -104], [k, -16]], 34, i ? '#3B3A4A' : '#2E2D3A', 90 + i); shape(g, spline([[k - 18, -22], [k + 14, -26], [k + 46, -6], [k + 40, 4], [k - 18, 4]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0] }); });
  shape(g, [[-72, -300], [72, -300], [96, -128], [-92, -128]], { fill: '#3B3A4A', line: 4.5, seed: 95 }); g.restore();
  parson(g, x, y - (285 + b) * s, s * .86, o);
}
export const PEOPLE = [{ coat: PAL.coral, hair: 'bun', hairCol: '#DDD5C8', skin: S2[0], glasses: true, crown: PAL.mustard }, { coat: PAL.mustard, hair: 'short', hairCol: '#2C211C', skin: S2[1], beard: false, crown: PAL.teal }, { coat: PAL.blue, hair: 'bob', hairCol: '#3A2621', skin: S2[2], crown: PAL.coral }, { coat: PAL.teal, hair: 'short', hairCol: '#A5562F', skin: S2[3], crown: PAL.blueL, beard: true }];
export const OLD = [{ coat: PAL.brownL, hair: 'grey', hairCol: '#EDE6DA', beard: true }, { coat: PAL.tealD, hair: 'grey', hairCol: '#C9BFB0', scarf: PAL.mustard }, { coat: PAL.coralD, hair: 'grey', hairCol: '#EDE6DA', glasses: true }, { coat: PAL.blueD, hair: 'grey', hairCol: '#D8CFC0', beard: true, scarf: PAL.coral }];
export const CHOIR = [{ coat: PAL.coral, hair: 'bun', hairCol: '#7B4B2E' }, { coat: PAL.white, hair: 'grey', hairCol: '#E0D8CA', scarf: PAL.coral }, { coat: PAL.teal, hair: 'short', hairCol: '#2C211C' }, { coat: PAL.blue, hair: 'bob', hairCol: '#C98B3C' }, { coat: PAL.mustard, hair: 'grey', hairCol: '#CFC6B8', beard: true }];
