// Shared helpers for the four extra looks (own code, 1080x1920, plain Canvas 2D, pure functions of t).
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const eo = t => 1 - Math.pow(1 - clamp(t), 3);
export const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const back = (t, s = 1.6) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
export function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h1 = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const vn = x => { const i = Math.floor(x), f = x - i; return lerp(h1(i), h1(i + 1), f * f * (3 - 2 * f)); };
export const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export function canvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.c = c; return g; }
// paper: warm base + soft mottle + fibres. Build ONCE, draw every frame.
export function paper(base = '#F6EFE0', seed = 1, strength = 1) {
  const g = canvas(), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, R = 80 + r() * 260, a = (.012 + r() * .014) * strength; const gr = g.createRadialGradient(x, y, 0, x, y, R); const c = r() < .5 ? '255,252,240' : '120,90,50'; gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, a = r() * TAU, l = 6 + r() * 22; g.strokeStyle = `rgba(110,84,50,${(.03 + r() * .05) * strength})`; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .5) * l * 1.6, y + Math.sin(a + .5) * l * 1.6); g.stroke(); }
  return g.c;
}
// handwritten / printed text, revealed left to right
export function write(g, s, x, y, px, font, col, k = 1, align = 'center', halo = null) {
  if (k <= 0) return; g.save(); g.font = `${px}px ${font}`; g.textBaseline = 'alphabetic'; const w = g.measureText(s).width, x0 = align === 'center' ? x - w / 2 : x;
  g.beginPath(); g.rect(x0 - 20, y - px * 1.2, (w + 40) * k, px * 1.7); g.clip(); g.textAlign = 'left';
  if (halo) { g.strokeStyle = halo; g.lineWidth = px * .3; g.lineJoin = 'round'; g.strokeText(s, x0, y); }
  g.fillStyle = col; g.fillText(s, x0, y); g.restore();
}
export async function fonts(root = '.') { for (const [n, f] of [['Kalam', 'kalam700'], ['Caveat', 'caveat600'], ['Bricolage', 'bricolage800'], ['Cormorant', 'cormorant600i']]) { const F = new FontFace(n, `url(${root}/fonts/${f}.woff2)`); await F.load(); document.fonts.add(F); } }
