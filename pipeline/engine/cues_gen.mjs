import fs from 'fs';
const TL = JSON.parse(fs.readFileSync('timeline.json')), LN = JSON.parse(fs.readFileSync('lines.json')); const M = Object.fromEntries(LN.map(l => [l.id, l.phrases]));
const cues = [];
for (const L of TL.lines) {
  const ph = M[L.id], w = ph.map(p => { const x = p.replace('|', ' '); return x.length + 5 + (/[.?:]$/.test(x) ? 5 : /,$/.test(x) ? 2 : 0); }), tot = w.reduce((a, b) => a + b, 0);
  const a0 = L.t0 + .02, a1 = L.t1; let acc = 0;
  ph.forEach((p, i) => { const s = a0 + (a1 - a0) * acc / tot; acc += w[i]; const e = a0 + (a1 - a0) * acc / tot; cues.push({ id: L.id, k: i, t0: +(s - .04).toFixed(2), t1: +(e + .3).toFixed(2), text: p.replace('|', '\n') }); });
}
for (let i = 0; i < cues.length; i++) { const nx = cues[i + 1] ? cues[i + 1].t0 - .04 : 1e9; cues[i].t1 = +Math.min(Math.max(cues[i].t1, cues[i].t0 + 1.8), nx).toFixed(2); }
for (const c of cues) { const L = c.text.split('\n'); if (L.some(l => l.length > 34) || L.length > 2) console.log('LONG LINE', c.text); }
fs.writeFileSync('cues.json', JSON.stringify(cues, null, 1));
console.log(cues.map(c => `${c.id}.${c.k} ${c.t0}-${c.t1}`).join(' | '));
