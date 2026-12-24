// ONE LINE: a single ink line that never lifts; the camera follows the nib, then pulls back to show it was one picture.
// Use for: letters, relationships, "then and now", memory, a day or a life as one thread.
// API: const L = line(svgPathStrings, {start, dur, stops:[[fraction, seconds]]}); L.draw(g, t, zoom); L.nib(t)
import { W, H, TAU, clamp, lerp, seg, ss, eio, vn, paper, write } from './base.js';
const NS = 'http://www.w3.org/2000/svg';
export function line(d, { start = 0, dur = 5, base = 9, accent = null } = {}) {
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); const len = p.getTotalLength(), n = Math.round(len / 5), P = [];
  for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(len * i / n); P.push([q.x, q.y]); }
  // time per point: sharp turns take longer, smoothed so the speed never jumps
  let turn = P.map((_, i) => { if (i < 3 || i > n - 3) return 0; const a = Math.atan2(P[i][1] - P[i - 3][1], P[i][0] - P[i - 3][0]), b = Math.atan2(P[i + 3][1] - P[i][1], P[i + 3][0] - P[i][0]); let x = Math.abs(b - a); if (x > Math.PI) x = TAU - x; return x; });
  const sm = turn.map((_, i) => { let s = 0, k = 0; for (let j = -14; j <= 14; j++) if (turn[i + j] !== undefined) { s += turn[i + j]; k++; } return s / k; });
  const T = [0]; for (let i = 1; i <= n; i++) T.push(T[i - 1] + 1 + 9 * sm[i]); const tot = T[n];
  const time = T.map(v => start + dur * v / tot), wid = P.map((_, i) => base * (.72 + 1.5 * clamp(sm[i] * 2.2, 0, .45)) * (.88 + .24 * vn(i * .09)));
  const at = t => { if (t <= start) return 0; if (t >= start + dur) return n; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; time[m] <= t ? a = m : b = m; } return a + clamp((t - time[a]) / (time[b] - time[a])); };
  return {
    P, len, frac: t => at(t) / n,
    nib(t) { const f = at(t), i = Math.min(n - 1, Math.floor(f)), k = f - i; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; },
    draw(g, t, zoom = 1, col = '#1D1A17') {
      const f = at(t), m = Math.floor(f), minW = 5.5 / zoom; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < m; i++) {
        const u = i / n, hot = accent && u >= accent.a && u <= accent.b; const w = Math.max(minW, wid[i]);
        g.strokeStyle = hot ? accent.col : col; g.lineWidth = w * (hot ? 1.25 : 1);
        g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke();
      }
      g.globalAlpha = 1;
      if (f > 0 && f < n) { const [x, y] = this.nib(t); g.save(); g.translate(x, y); g.rotate(.62); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(60,44,24,.30)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(330, -34); g.lineTo(348, 26); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#1D1A17'; g.beginPath(); g.arc(x, y, wid[m] * .8, 0, TAU); g.fill(); }
    }
  };
}
// ---- demo: one letter between two houses (world is 2160 x 3840, exactly the final frame at zoom .5)
export function demo() {
  const bg = paper('#F5EFE2', 3);
  const d = `M -260 3130 C 0 3090 120 3140 300 3120 L 300 2760 L 220 2790 L 560 2500 L 690 2612 L 690 2520 L 760 2520 L 760 2672 L 900 2790 L 820 2760 L 820 3120 L 640 3120 L 640 2900 C 640 2850 500 2850 500 2900 L 500 3120 L 820 3120
   C 1050 3120 1240 3080 1200 2900 C 1160 2720 860 2560 900 2380 C 920 2290 760 2260 700 2180
   L 700 1660 L 1460 1660 L 1460 2180 L 700 2180 L 1000 1900 L 700 1660 L 1050 1960
   C 1064 1990 1070 2010 1080 2030 C 980 1950 950 1880 1000 1846 C 1040 1822 1074 1846 1080 1880 C 1086 1846 1120 1822 1160 1846 C 1210 1880 1180 1950 1080 2030
   L 1460 1660 L 1160 1900 L 1460 2180
   C 1640 2180 1880 2060 1860 1880 C 1840 1700 1560 1620 1500 1500 C 1470 1440 1400 1380 1400 1300
   L 1400 1290 L 1400 930 L 1320 960 L 1650 680 L 1980 960 L 1900 930 L 1900 1290 L 1560 1290 L 1560 1090 L 1740 1090 L 1740 1290 L 1560 1290 L 1900 1290 C 2060 1290 2200 1250 2500 1270`;
  const L = line(d, { start: -.35, dur: 5.5, base: 13, accent: { a: .5583, b: .5999, col: '#E57255' } });
  return (g, t) => {
    g.drawImage(bg, 0, 0);
    const N = [-.2, -.1, 0, .1, .2].map(q => L.nib(t + q)), fx = N.reduce((s, p) => s + p[0], 0) / 5, fy = N.reduce((s, p) => s + p[1], 0) / 5, k = eio(seg(t, 4.35, 5.9)), wob = Math.sin(t * .9) * .008;
    const z = lerp(.95 + .05 * Math.sin(t), .5, k), cx = lerp(fx, 1080, k), cy = lerp(fy - 40, 1920, k);
    g.save(); g.translate(W / 2, H / 2 + lerp(-60, 0, k)); g.rotate(wob * (1 - k)); g.scale(z, z); g.translate(-cx, -cy); L.draw(g, t, z); g.restore();
    write(g, 'One letter.', 330, 330, 104, 'Caveat', '#1D1A17', ss(seg(t, 5.35, 5.8)), 'center', '#F5EFE2');
    write(g, 'Two homes.', 750, 1720, 104, 'Caveat', '#1D1A17', ss(seg(t, 5.8, 6.25)), 'center', '#F5EFE2');
  };
}
