// Exact post bodies per platform, so no text is copied by hand: node pipeline/seo/build_posts.mjs <folder with meta.json> <branch>   -> posts.json; exit 1 = mixed up or missing, do not post.
import fs from 'fs';
const [, , D, B] = process.argv, m = JSON.parse(fs.readFileSync(D + '/meta.json')), y = m.youtube, c = m.carousel, raw = f => `https://raw.githubusercontent.com/pmyashsagar/TempFiles/${B}/${f}`;
const IG = '6b0980a733e982d064533e8b', YT = '6b098156cc1f25f7624e53b8', video = raw('video.mp4'), cover = raw(m.cover || 'cover.jpg'), srt = fs.existsSync(D + '/captions.srt');
const ig = (content, mediaItems, platformOptions) => ({ content, mediaItems, platforms: [{ platform: 'instagram', accountId: IG, ...(platformOptions && { platformOptions }) }], publishNow: true });
const P = {
  instagram_reel: ig(m.instagram_caption, [{ type: 'video', url: video }], { thumbnailUrl: cover, isAiGenerated: true, firstComment: m.instagram_first_comment }),
  instagram_story: ig('', [{ type: 'image', url: cover }], { contentType: 'story' }),
  instagram_carousel: c ? ig(c.caption, c.slides.map((s, i) => ({ type: 'image', url: raw(s), altText: c.alt[i] }))) : null,
  youtube: { content: y.description, tags: y.tags, mediaItems: [{ type: 'video', url: video, thumbnail: cover, ...(srt && { subtitles: [{ url: raw('captions.srt'), language: 'en' }] }) }],
    platforms: [{ platform: 'youtube', accountId: YT, platformOptions: { title: y.title, visibility: 'public', madeForKids: false, containsSyntheticMedia: true, categoryId: '27', defaultLanguage: 'en', firstComment: y.first_comment } }], publishNow: true },
  facebook: { page_id: '1526608943860835', video_url: video, title: m.facebook_title, description: m.facebook_description, is_ai_generated: true, first_comment: m.facebook_first_comment, dry_run: false },
};
const bad = [], need = (ok, t) => { if (!ok) bad.push(t); }, low = o => JSON.stringify(o || '').toLowerCase();
const texts = { instagram: [m.instagram_caption, m.instagram_first_comment], youtube: [y.title, y.description, y.first_comment], facebook: [m.facebook_title, m.facebook_description, m.facebook_first_comment] };
for (const [k, l] of Object.entries(texts)) l.forEach((t, i) => need(typeof t === 'string' && t.trim(), `${k}: text ${i + 1} is empty`));
const own = Object.entries(texts).flatMap(([k, l]) => l.map(t => [k, (t || '').trim().toLowerCase()])); own.forEach(([k, t], i) => own.slice(i + 1).forEach(([q, u]) => need(k === q || !t || t !== u, `the same text is used on ${k} and ${q}`)));
need(!/link in bio|#shorts|utm_/.test(low([y.description, y.first_comment])), 'YouTube text has Instagram or Facebook wording'); need(/#shorts/i.test(y.title), 'YouTube title lacks #Shorts');
need(!/#shorts|utm_|subscribe/.test(low([m.instagram_caption, m.instagram_first_comment, c?.caption])), 'Instagram text has YouTube or Facebook wording'); need(/link in bio/i.test(m.instagram_caption), 'Instagram caption lacks "Link in bio"');
need(!/link in bio|#shorts|subscribe/.test(low([m.facebook_title, m.facebook_description, m.facebook_first_comment])), 'Facebook text has Instagram or YouTube wording');
need(B && B.includes(m.slug), 'branch and meta.slug are different videos'); const s = (m.source_url || '').split('/blog/')[1]; need(s && [y.description, m.facebook_first_comment].every(t => (t || '').includes('/blog/' + s)), 'an article link points to another article');
if (bad.length) { console.log('MIXED UP, do not post\n- ' + bad.join('\n- ')); process.exit(1); }
fs.writeFileSync(D + '/posts.json', JSON.stringify(P, null, 1)); console.log('ROUTING OK -> ' + D + '/posts.json (' + Object.entries(P).filter(([, v]) => v).map(([k]) => k).join(', ') + ')' + (srt ? '' : ' WITHOUT subtitles'));
