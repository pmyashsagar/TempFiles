import fs from 'fs';
const dur = JSON.parse(fs.readFileSync('voice/dur.json')), lines = JSON.parse(fs.readFileSync('lines.json'));
let t = 0; const out = [];
lines.forEach((l, i) => { t += (l.gap ?? (i === 0 ? 0.3 : 0.5)); out.push({ id: l.id, t0: +t.toFixed(3), t1: +(t + dur[l.id]).toFixed(3), text: l.text }); t += dur[l.id]; });
const total = +(t + (+process.env.TAIL || 1.6)).toFixed(2);
fs.writeFileSync('timeline.json', JSON.stringify({ lines: out, dur: total }, null, 1));
console.log(out.map(o => `${o.id} ${o.t0}-${o.t1}`).join(' | '), '\ntotal', total);
