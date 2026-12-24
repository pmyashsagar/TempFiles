// timeline.json (real word times from pipeline/voice/say.py) -> cues.json. No estimates.  node cues_words.mjs   (run in the film folder)
// Phrases: lines.json "phrases": ["first part|second row", ...] when given (same words as text), else split here at punctuation / 7 words. "caption": false on a line = its words are on a card.
import fs from 'fs';
const TL = JSON.parse(fs.readFileSync('timeline.json')), ROW = 30, cues = [];
const rows = ws => { const s = ws.join(' '); if (s.length <= ROW) return s; let best = 1, d = 1e9; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' ').length, b = s.length - a - 1; if (Math.max(a, b) < d) { d = Math.max(a, b); best = i; } } return ws.slice(0, best).join(' ') + '\n' + ws.slice(best).join(' '); };
const NOW = fs.existsSync('lines.json') ? Object.fromEntries((x => x.lines || x)(JSON.parse(fs.readFileSync('lines.json'))).map(l => [l.id, l])) : {};   // caption / phrases may change after recording
for (const L of TL.lines) {
  const N = NOW[L.id]; if (N) { delete L.caption; delete L.phrases; if ('caption' in N) L.caption = N.caption; if (N.phrases) L.phrases = N.phrases; }
  if (L.caption === false) continue;
  if (!L.w) throw new Error(L.id + ': no word times; run say.py first (cues_gen.mjs is only for the Kokoro fallback)');
  let groups = [];
  if (L.phrases) { let p = 0; for (const ph of L.phrases) { const n = ph.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length; groups.push([L.w.slice(p, p + n), ph.replace('|', '\n')]); p += n; } if (p !== L.w.length || L.phrases.join(' ').replace(/\|/g, ' ').replace(/\s+/g, ' ').trim() !== L.w.map(w => w[0]).join(' ')) throw new Error(L.id + ': phrases and text differ'); }
  else {
    const cost = g => g.map(x => x[0]).join(' ').length, parts = []; let g = [];
    L.w.forEach((w, i) => { g.push(w); if (/[.?!:;]["”']?$/.test(w[0]) || (/,$/.test(w[0]) && g.length >= 3) || i === L.w.length - 1) { parts.push(g); g = []; } });
    for (const p of parts) { const n = Math.max(1, Math.ceil(p.length / 7), Math.ceil(cost(p) / 44)); for (let k = 0; k < n; k++) groups.push([p.slice(Math.round(p.length * k / n), Math.round(p.length * (k + 1) / n)), null]); }   // equal parts: no lonely last words
  }
  groups.forEach(([w, text], k) => cues.push({ id: L.id, k, t0: +(w[0][1] - .06).toFixed(3), t1: +(w.at(-1)[2] + .35).toFixed(3), text: text ?? rows(w.map(x => x[0])), w: w.map(x => [x[0], x[1], x[2]]) }));
}
cues.forEach((c, i) => { if (cues[i + 1]) c.t1 = Math.min(c.t1, cues[i + 1].t0 - .01); const l = c.text.split('\n'); if (l.length > 2 || l.some(r => r.length > 34)) console.log('LONG LINE, give this line "phrases":', c.text.replace('\n', '|')); });
fs.writeFileSync('cues.json', JSON.stringify(cues, null, 1)); console.log(cues.length + ' captions, exact times');
