// Nothing false about the site (owner, 2026-12-25: "these are fake claims ... Nothing of this sort is there on itsmynotebook.com"). Used by check_run.mjs and check_meta.mjs. Returns a list of faults.
import fs from 'fs';
const F = JSON.parse(fs.readFileSync(new URL('./features.json', import.meta.url))).features.filter(f => f.say.length), n = s => (s || '').toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const PROMISE = /\b(starter|starters|course|challenge|printable|pdf|download|worksheet|is waiting|are waiting|ill tell you where|the other (\w+ )?(questions|prompts|lines)|more (prompts|questions|lines|examples) (at|on)|with a page to copy)\b/;
const PLAN = /\b(for free|a free|free of charge|writer plan|newuser|no card needed|20 000 words|free (\w+ )?(template|templates|tracker|page|pages|notebook|journal|plan|account))\b/;
export function script(id, lines, endCard) {
  const f = F.find(x => x.id === id), bad = []; if (!f) return [`meta.qa.feature must be one feature of pipeline/site/features.json (${F.map(x => x.id).join(', ')})`];
  const S = lines.flatMap(l => (l.text || '').split(/(?<=[.!?])\s+/)), site = S.filter(s => /my notebook/i.test(s)), ok = f.say.map(n);
  if (!site.length) bad.push('no spoken line names the site'); for (const s of site) if (!ok.includes(n(s))) bad.push(`"${s}" is not a true site line. Say exactly: ${f.say.join(' / ')}`);
  for (const s of S) if (!ok.includes(n(s)) && PROMISE.test(n(s))) bad.push(`"${s}" promises something that is not on the site`); else if (PLAN.test(n(s))) bad.push(`"${s}": the video never says free, a price or a plan`);
  if (endCard !== undefined && !f.card.map(n).includes(n(endCard))) bad.push(`end card "${endCard}": use exactly "${f.card.join('" / "')}"`);
  return bad;
}
export function posts(m) {
  const f = F.find(x => x.id === (m.qa || {}).feature); if (!f) return ['meta.qa.feature missing (pipeline/site/features.json)'];
  const bad = [], ok = f.post.map(n), T = { Instagram: m.instagram_caption, 'Instagram comment': m.instagram_first_comment, YouTube: (m.youtube || {}).description, 'YouTube comment': (m.youtube || {}).first_comment, Facebook: m.facebook_description, 'Facebook comment': m.facebook_first_comment };
  for (const [k, t] of Object.entries(T)) for (const l of (t || '').split('\n')) {
    if (PLAN.test(n(l))) bad.push(`${k}: "${l}" sells a plan or a price: name the feature only`);
    const words = n(l.replace(/https?:\/\/\S+/g, '').replace(/\(?link in bio\)?/i, ''));
    if (/itsmynotebook\.com\/blog\//.test(l)) { if (!/\b(article|blog post)\b/.test(words)) bad.push(`${k}: "${l}" must say it is an article ("In the blog article: ...")`); }
    else if (/itsmynotebook\.com|link in bio/i.test(l)) { if (words && !ok.includes(words)) bad.push(`${k}: "${l}" must be only the link, or exactly: ${f.post.join(' / ')}`); }
    else if (/my notebook/i.test(l) || PROMISE.test(words)) bad.push(`${k}: "${l}" says something about the site outside the allowed lines`);
  }
  return bad;
}
