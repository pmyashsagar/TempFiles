// Search check before staging: node pipeline/seo/check_meta.mjs <folder with meta.json>   Exit 1 = fix meta.json, then run again.
import fs from 'fs'; import { posts } from '../site/claims.mjs';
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
need(!/utm_/.test((y.description || '') + (m.instagram_caption || '')), 'no utm link on YouTube Shorts or Instagram: it cannot be clicked, people read or type it'); need((m.facebook_first_comment || '').includes('utm_source=facebook'), 'facebook_first_comment: tracked article link missing'); need(!/itsmynotebook\.com\/blog/.test(m.facebook_description || ''), 'Facebook text: article link belongs in facebook_first_comment, keep only the plain site link');
need(first(m.instagram_caption).length <= 125, 'Instagram line 1 over 125 characters: the rest is hidden'); need((m.facebook_title || '').length <= 60, 'Facebook title over 60');
need(/\b(send|share|tag|save)\b/i.test(m.instagram_caption || ''), 'Instagram: no ask (Send this to...)');
for (const [k, c] of [['instagram_first_comment', m.instagram_first_comment], ['youtube.first_comment', y.first_comment]]) need(/\?/.test(c || '') && c.length <= 200, k + ': one easy question, under 200 characters');
const same = (a, b) => first(a) && n(first(a)) === n(first(b)); need(!same(m.instagram_caption, m.facebook_description) && !same(m.instagram_caption, y.description) && !same(y.description, m.facebook_description), 'two platforms share the same first line: write each one for its platform (pipeline/seo/PLATFORMS.md)');
need((y.title || '').length <= 70, 'YouTube title over 70'); need((m.instagram_caption || '').length <= 900, 'Instagram caption over 900'); need((y.tags || []).length >= 4 && (y.tags || []).length <= 8, 'YouTube: 4-8 tags');
need(!m.carousel, 'no carousels (owner, 2026-12-24): remove meta.carousel'); need(m.no_subtitles || fs.existsSync(D + '/captions.srt'), 'captions.srt missing (pipeline/seo/srt.mjs)');
bad.push(...posts(m).map(b => 'SITE CLAIM ' + b));
console.log(bad.length ? 'FIX\n- ' + bad.join('\n- ') : 'SEARCH CHECK OK'); process.exit(bad.length ? 1 : 0);
