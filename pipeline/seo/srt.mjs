// Subtitle file for YouTube search: node pipeline/seo/srt.mjs <film>/timeline.json captions.srt   Exact spoken words, real times.
import fs from 'fs';
const [, , src, out] = process.argv, TL = JSON.parse(fs.readFileSync(src)), all = [];
const T = s => { const m = Math.max(0, Math.round(s * 1000)), p = (n, k = 2) => String(n).padStart(k, '0'); return `${p(Math.floor(m / 3600000))}:${p(Math.floor(m / 60000) % 60)}:${p(Math.floor(m / 1000) % 60)},${p(m % 1000, 3)}`; };
for (const L of TL.lines) { let g = []; (L.w || []).forEach((w, i) => { g.push(w); if (/[.?!]["”']?$/.test(w[0]) || i === L.w.length - 1) { const k = Math.ceil(g.map(x => x[0]).join(' ').length / 64); for (let q = 0; q < k; q++) all.push(g.slice(Math.round(g.length * q / k), Math.round(g.length * (q + 1) / k))); g = []; } }); }   // sentences; long ones in equal parts
if (!all.length) { console.error('no word times in ' + src); process.exit(1); }
fs.writeFileSync(out, all.map((g, i) => { const end = Math.min(g.at(-1)[2] + .3, all[i + 1] ? all[i + 1][0][1] - .01 : 1e9); return `${i + 1}\n${T(g[0][1])} --> ${T(end)}\n${g.map(x => x[0]).join(' ')}\n`; }).join('\n')); console.log(all.length + ' subtitles -> ' + out);
