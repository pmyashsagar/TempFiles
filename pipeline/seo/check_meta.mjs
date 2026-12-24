// Search check before staging: node pipeline/seo/check_meta.mjs <folder with meta.json>   Exit 1 = fix meta.json, then run again.
import fs from 'fs';
const D = process.argv[2] || '.', m = JSON.parse(fs.readFileSync(D + '/meta.json')), bad = [], S = m.seo || {}, y = m.youtube || {}, n = s => (s || '').toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ');
const has = (t, k) => n(t).includes(n(k)), tags = t => (t || '').match(/#[\p{L}\p{N}_]+/gu) || [], need = (ok, msg) => { if (!ok) bad.push(msg); }, first = t => (t || '').split('\n')[0], site = 'https://itsmynotebook.com';
need(S.main && S.topic && (S.also || []).length >= 2, 'seo: {main, topic, also: [2-4 phrases]} missing (pipeline/seo/KEYWORDS.md)');
if (S.main) {
  need(has(first(m.instagram_caption), S.main), `Instagram line 1 lacks "${S.main}"`); need(n(y.title).indexOf(n(S.main)) >= 0 && n(y.title).indexOf(n(S.main)) < 12, `YouTube title must open with "${S.main}"`);
  need(has(first(y.description), S.main), `YouTube description line 1 lacks "${S.main}"`); need(has(m.facebook_title + ' ' + first(m.facebook_description), S.main), `Facebook title or line 1 lacks "${S.main}"`);
  need((y.tags || []).some(t => n(t) === n(S.main)), 'YouTube tags lack the main phrase'); need(has(S.spoken, S.main) || S.spoken_ok, 'seo.spoken: the sentence of the script that says the main phrase (or spoken_ok with the reason)');
  for (const [k, t] of [['Instagram', m.instagram_caption], ['YouTube', y.description], ['Facebook', m.facebook_description]]) { need(has(t, S.topic), `${k} text lacks the topic word "${S.topic}"`); const c = n(t).split(n(S.main)).length - 1; need(c <= 3, `${k}: main phrase ${c} times reads as spam (max 3)`); }
}
for (const [k, t, a, b] of [['Instagram', m.instagram_caption, 3, 5], ['YouTube', y.description, 2, 3], ['Facebook', m.facebook_description, 2, 3]]) { const h = tags(t).length; need(h >= a && h <= b, `${k}: ${h} hashtags, need ${a}-${b}`); need((t || '').includes(site), `${k}: site link missing`); }
need(!/utm_/.test((y.description || '') + (m.instagram_caption || '')), 'no utm link on YouTube Shorts or Instagram: it cannot be clicked, people read or type it'); need((m.facebook_description || '').includes('utm_source=facebook'), 'Facebook: tracked article link missing');
need((y.title || '').length <= 70, 'YouTube title over 70'); need((m.instagram_caption || '').length <= 900, 'Instagram caption over 900'); need((y.tags || []).length >= 4 && (y.tags || []).length <= 8, 'YouTube: 4-8 tags');
const sl = m.carousel?.slides || []; need(!sl.length || (m.carousel.alt || []).length === sl.length, 'carousel.alt: one plain description per slide'); need(fs.existsSync(D + '/captions.srt'), 'captions.srt missing (pipeline/seo/srt.mjs)');
console.log(bad.length ? 'FIX\n- ' + bad.join('\n- ') : 'SEARCH CHECK OK'); process.exit(bad.length ? 1 : 0);
