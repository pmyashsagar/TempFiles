// Instagram carousel generator (1080x1350 JPEGs, 4:5) in the It's My Notebook look: cream dotted paper, Kalam + Patrick Hand, mustard marker.
// Usage: node make_carousel.mjs --spec slides.json --out outdir
// spec = {"slides":[{"type":"cover","kicker":"HOW TO","title":"Start a gratitude|journal","highlight":"gratitude"},
//                   {"type":"step","n":1,"head":"Pick a time","body":"Evening works well..."},
//                   {"type":"cta","title":"Save this|for tonight","body":"..."}]}   (2 to 10 slides; titles split lines with |)
// Checks: text must fit its box (no overflow), body <= 38 words, head <= 28 chars. Exits non-zero with PROBLEMS otherwise.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const a = Object.fromEntries(process.argv.slice(2).reduce((r, v, i, all) => (v.startsWith('--') ? r.concat([[v.slice(2), all[i + 1]]]) : r), []));
if (!a.spec || !a.out) { console.error('need --spec --out'); process.exit(2); }
const spec = JSON.parse(readFileSync(a.spec, 'utf8')); const S = spec.slides; mkdirSync(a.out, { recursive: true });
if (S.length < 2 || S.length > 10) { console.error('2-10 slides'); process.exit(2); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const all = JSON.stringify(spec) + "It's My Notebook itsmynotebook.com swipe 0123456789/→";
async function font(family, wght) {
  const u = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${wght}&text=${encodeURIComponent([...new Set(all.toUpperCase() + all + ' ')].join(''))}`;
  const css = await (await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36' } })).text();
  return Buffer.from(await (await fetch(css.match(/url\((https:[^)]+)\)/)[1])).arrayBuffer()).toString('base64');
}
const kalam = await font('Kalam', 700), patrick = await font('Patrick Hand', 400);
const hl = (t, h) => { let x = t.split('|').map(esc).join('<br>'); if (h) { const e = esc(h); x = x.replace(new RegExp(e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), m => `<span class="mk">${m}</span>`); } return x; };
const slideHtml = (s, i) => {
  const foot = `<div class="foot"><span>It's My Notebook</span><span>${i + 1} / ${S.length}</span></div>`;
  let body = '';
  if (s.type === 'cover') body = `<div class="kick">${esc((s.kicker || '').toUpperCase())}</div><h1 id="fit">${hl(s.title, s.highlight)}</h1><div class="swipe">swipe →</div>`;
  else if (s.type === 'step') body = `<div class="badge">${esc(s.n)}</div><h2 id="fit">${hl(s.head, s.highlight)}</h2><p id="fit2">${esc(s.body)}</p>`;
  else body = `<h1 id="fit" class="cta">${hl(s.title, s.highlight)}</h1><p id="fit2" class="ctap">${esc(s.body || '')}</p><div class="url">itsmynotebook.com</div>`;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:K;src:url(data:font/woff2;base64,${kalam})}@font-face{font-family:P;src:url(data:font/woff2;base64,${patrick})}
html,body{margin:0;width:1080px;height:1350px;overflow:hidden}
body{background:#FAF4E6;background-image:radial-gradient(circle,rgba(48,42,36,.16) 1.4px,transparent 1.6px);background-size:30px 30px;background-position:15px 15px;color:#302A24;font-family:P;position:relative}
.wrap{position:absolute;left:90px;right:90px;top:150px;bottom:190px;display:flex;flex-direction:column;justify-content:center}
.kick{font:400 40px P;letter-spacing:.14em;color:#8a6414;margin-bottom:28px}
h1{font:700 130px/1.08 K;margin:0}h1.cta{font-size:118px}
h2{font:700 92px/1.1 K;margin:26px 0 30px}
p{font:400 54px/1.38 P;margin:0}p.ctap{margin-top:36px}
.mk{background:linear-gradient(transparent 52%,#F1BF4E 52%,#F1BF4E 92%,transparent 92%);padding:0 6px}
.badge{width:130px;height:130px;border-radius:50%;background:#F1BF4E;border:5px solid #302A24;font:700 80px/120px K;text-align:center}
.swipe{font:400 52px P;margin-top:60px;color:#8a6414}.url{font:700 60px K;margin-top:56px;border-bottom:14px solid #F1BF4E;display:inline-block;align-self:flex-start;padding-bottom:4px}
.foot{position:absolute;left:90px;right:90px;bottom:80px;display:flex;justify-content:space-between;font:400 38px P;color:#6a5f52}
</style><body><div class="wrap">${body}</div>${foot}</body>`;
};
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } }); const problems = [];
for (let i = 0; i < S.length; i++) {
  const s = S[i]; const words = (s.body || '').split(/\s+/).filter(Boolean).length;
  if (words > 38) problems.push(`slide ${i + 1}: body ${words} words (max 38)`);
  if (s.head && s.head.length > 28) problems.push(`slide ${i + 1}: head too long`);
  await page.setContent(slideHtml(s, i)); await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => { const w = document.querySelector('.wrap').getBoundingClientRect(); const f = document.querySelector('.foot').getBoundingClientRect(); const last = [...document.querySelectorAll('.wrap > *')].pop().getBoundingClientRect(); const first = document.querySelector('.wrap > *').getBoundingClientRect(); return { top: first.top, bottom: last.bottom, wTop: w.top, wBottom: w.bottom, footTop: f.top, sw: document.documentElement.scrollWidth }; });
  if (m.bottom > m.wBottom + 2 || m.top < m.wTop - 2) problems.push(`slide ${i + 1}: content overflows its box (${Math.round(m.top)}..${Math.round(m.bottom)} vs ${Math.round(m.wTop)}..${Math.round(m.wBottom)})`);
  if (m.sw > 1080) problems.push(`slide ${i + 1}: horizontal overflow`);
  await page.screenshot({ path: `${a.out}/${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 92 });
}
await browser.close();
if (problems.length) { console.error('PROBLEMS:\n' + problems.join('\n')); process.exit(1); }
console.log('QA OK', S.length, 'slides ->', a.out);
