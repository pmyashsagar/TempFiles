import fs from 'fs';
const dur = JSON.parse(fs.readFileSync('voice/dur.json')), lines = JSON.parse(fs.readFileSync('lines.json'));
const G = +(process.env.GAP || 0.5), gap = new Proxy({}, { get: (_, k) => k === 'l01' ? 0.3 : G });
let t = 0; const out = [];
for (const l of lines) { t += gap[l.id]; out.push({ id: l.id, t0: +t.toFixed(3), t1: +(t + dur[l.id]).toFixed(3), text: l.text }); t += dur[l.id]; }
const total = +(t + +(process.env.END || 4.0)).toFixed(2);
fs.writeFileSync('timeline.json', JSON.stringify({ lines: out, dur: total }, null, 1));
console.log(out.map(o => `${o.id} ${o.t0}-${o.t1}`).join(' | '), '\ntotal', total);
