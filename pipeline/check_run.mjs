// The gates: node pipeline/check_run.mjs <film folder> script | cast | video      Exit 1 = fix it before the next step.
// script = step 2, cast = steps 3-4, video = steps 2-8 together; only "video" with no fault writes meta.qa.passed = true. It cannot see or hear: LOOK and LISTEN too (meta.qa.looked).
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import { script as claims } from './site/claims.mjs';
const [, , D, STEP = 'video'] = process.argv, P = path.dirname(fileURLToPath(import.meta.url)), f = n => path.join(D, n), has = n => fs.existsSync(f(n)) && fs.statSync(f(n)).size > 0;
const J = n => { try { return JSON.parse(fs.readFileSync(f(n))); } catch { return null; } }, T = n => has(n) ? fs.readFileSync(f(n), 'utf8') : '';
if (!['script', 'cast', 'video'].includes(STEP)) { console.log('steps: script, cast, video'); process.exit(2); }
const m = J('meta.json') || {}, L = J('lines.json') || [], q = m.qa || {}, bad = [], note = [], need = (s, ok, t) => { if (!ok) bad.push(`step ${s}: ${t}`); };
const flat = s => (s || '').toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), nw = s => flat(s).split(' ').filter(Boolean).length, story = m.topic_type === 'story';
const run = (c, a) => { const r = spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1e8 }); return (r.stdout || '') + (r.stderr || ''); };
const top = (list, key, name) => Array.isArray(list) && list.length && Math.max(...list.map(x => +x.score)) === +(list.find(x => x[key] === name) || {}).score;

function script() {
  need(1, /https:\/\/itsmynotebook\.com\/blog\//.test(m.source_url || ''), 'meta.source_url missing'); need(1, q.pick, 'meta.qa.pick (scores) missing'); 
  const S = T('SCRIPT.md'), F = flat(S); need(2, S, 'SCRIPT.md missing (pipeline/script/IG_REEL.md)');
  for (const h of ['Hooks', 'Script', 'On-screen text', 'Beats', 'Facts']) need(2, new RegExp('^## ' + h, 'm').test(S), `SCRIPT.md has no "## ${h}"`);
  need(2, L.length > 4, 'lines.json missing or too short'); if (!L.length) return;
  for (const l of L) { need(2, F.includes(flat(l.text)), `${l.id} is not in SCRIPT.md: "${l.text}"`); need(2, !/[—–]/.test(l.text), `${l.id}: dash in the text`); need(2, !/in this video|unlock|transform your|journey|game.?changer|welcome back/i.test(l.text), `${l.id}: stock phrase`);
    for (const s of l.text.split(/(?<=[.!?])\s+/)) need(2, nw(s) <= 18, `${l.id}: sentence of ${nw(s)} words (aim 16)`); }
  const H = Array.isArray(q.hooks) ? q.hooks : [], c = H.find(h => h.chosen);
  need(2, H.length >= 3 && new Set(H.map(h => h.formula)).size >= 3 && H.every(h => h.spoken && h.screen && h.score >= 0), 'meta.qa.hooks: 3 hooks, 3 formulas, each {formula, spoken, screen, score}');
  need(2, c && c.score >= 7 && top(H, 'spoken', c.spoken), 'the chosen hook must have the best score, 7 or more'); if (c) need(2, flat(c.spoken) === flat(L[0].text), 'line 1 is not the chosen hook');
  need(2, nw(L[0].text) <= 16 && (L[0].text.match(/[.!?](\s|$)/g) || []).length <= 1, `hook: one sentence, at most 16 words (now ${nw(L[0].text)})`);
  const si = L.findIndex(l => l.id === q.start_line); need(2, si >= 2, 'meta.qa.start_line: the id where the story starts, after the hook and at least one bridge line'); if (si > 0) need(2, L[si].gap >= .6 && L[1].gap >= .6, 'a breath (gap .6 or more) before the bridge and before the start');
  L.slice(1).forEach(l => need(2, !/^(one|two|three|four|five|six|seven)\.(\s|$)/i.test(l.text), `${l.id}: a bare number, say "Number two."`));
  const words = L.reduce((a, l) => a + nw(l.text), 0); note.push(`${words} words, about ${Math.round(words / 2)} s. No limit: is every line needed, and is it clear enough to understand and do?`);
  const JOB = ['hook', 'bridge', 'start', 'fact', 'step', 'example', 'turn', 'feeling', 'payoff', 'site', 'ask'], jb = q.jobs || {}, cut = q.cut || {};
  for (const l of L) need(2, JOB.includes(jb[l.id]), `${l.id} "${l.text}": its job is missing in meta.qa.jobs (${JOB.join(', ')}). No job = delete the line`);
  need(2, Object.values(jb).filter(j => j === 'feeling').length <= 2, 'more than 2 "feeling" lines'); need(2, Object.values(jb).filter(j => j === 'bridge').length <= 1, 'more than one bridge line');
  need(2, cut.before > cut.after && Array.isArray(cut.out) && cut.out.length > 0, 'meta.qa.cut {before, after, out}: the cutting pass was not done');
  for (const s of L.flatMap(l => l.text.split(/(?<=[.!?])\s+/))) need(2, !/^(so,? what (does|do|is|about)|thats (all|it)( \w+)?$|has (one|any) of (them|these)|heres the thing|you know what|guess what|and then,? the|but wait|now,? (listen|look|imagine))|\b(actually|basically|literally|honestly|simply)\b/.test(flat(s)), `filler: "${s}"`);
  need(2, L.slice(-2).some(l => /my notebook dot com/i.test((l.say || '') + l.text)), 'the ending does not say the address'); const key = w => w.length > 3, hw = new Set(flat(L[0].text).split(' ').filter(key)); need(2, L.slice(-3).some(l => flat(l.text).split(' ').some(w => hw.has(w))), 'the ending does not use a word of the hook');
  for (const b of claims(q.feature, L)) need(2, false, 'SITE CLAIM ' + b);
  const S2 = m.seo || {}; need(2, S2.main && flat(L.map(l => l.text).join(' ')).includes(flat(S2.main)), 'seo.main is never spoken');
}
function cast() {
  need(3, Array.isArray(m.style_rank) && m.style_rank.length >= 5 && m.style_rank.every(x => x.why), 'meta.style_rank: 5 styles or more, each {style, score, why}'); need(3, top(m.style_rank, 'style', m.style) || m.style_backup, 'meta.style is not rank 1 (or say why in meta.style_backup)');
  need(4, Array.isArray(m.voice_rank) && m.voice_rank.length >= 4 && m.voice_rank.every(x => x.why), 'meta.voice_rank: every narrator {voice, score, why}'); need(4, top(m.voice_rank, 'voice', m.voice) || m.voice_backup, 'meta.voice is not rank 1 (or say why in meta.voice_backup)');
  const C = J('cast.json') || {}, vs = [...new Set(L.map(l => l.v))], sw = L.filter((l, i) => i && l.v !== L[i - 1].v).length; need(4, C.n === m.voice || m.voice_backup, 'cast.json "n" is not meta.voice');
  for (const v of vs) if (v !== 'n') need(4, ((m.extra_voices || {})[v] || '').length > 15, `extra voice "${v}": who speaks as "I" (or which story sound) belongs in meta.extra_voices, or use the narrator`); need(4, sw <= 6, `the voice changes ${sw} times: too many for one video`);
  const N = L.filter(l => l.v === 'n'), md = new Set(N.map(l => l.mood)), turns = N.filter((l, i) => i && l.mood !== N[i - 1].mood).length; need(5, N.every(l => l.mood), 'every line needs a mood');
  if (story) need(5, turns <= 6, `the mood turns ${turns} times (story: 6 at most)`); else need(5, md.size === 1, `${md.size} moods: a how-to film has ONE`);
}
function video() {
  const tl = J('timeline.json'), X = (tl || {}).lines || []; need(5, X.length === L.length && L.length, 'timeline.json does not match lines.json: record again');
  if (X.length) { need(5, X[0].t1 <= 7.5, `the hook ends at ${X[0].t1.toFixed(1)} s (7 at most)`); const s = X.find(l => l.id === q.start_line); if (s) need(5, s.t0 <= 13, `the story starts at ${s.t0.toFixed(1)} s (13 at most)`); X.forEach((l, i) => need(5, flat(l.text) === flat((L[i] || {}).text), `${l.id}: recorded text is not the script text`)); }
  const plan = J('plan.json') || [], cards = plan.map(c => c.card); need(7, cards.filter(c => c === 'end').length === 1 && cards.length <= 4, 'plan.json: one end card, and at most 3 others'); { const e = plan.find(c => c.card === 'end'); if (e) for (const b of claims(q.feature, L, (e.props || {}).line || '')) if (/^end card/.test(b)) need(7, false, 'SITE CLAIM ' + b); } need(7, !cards.includes('hook') || q.hook_card, 'Remotion hook card: the first scene should have its own title (or say why in meta.qa.hook_card)');
  need(7, has('video.mp4'), 'video.mp4 missing'); need(7, /PASS/.test(T('sync.txt')) || m.no_subtitles, 'sync.txt lacks PASS (pipeline/finish_film.sh)'); if (!has('video.mp4')) return;
  const V = f('video.mp4'), i = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,width,height', '-of', 'json', V]) || '{}'), v = (i.streams || []).find(s => s.width) || {}, d = +(i.format || {}).duration;
  need(7, v.width === 1080 && v.height === 1920 && (i.streams || []).some(s => s.codec_type === 'audio'), 'not 1080x1920 with sound'); need(7, d >= 8, `length ${d} s: a broken file?`); note.push(`${d.toFixed(0)} s long`); need(7, +i.format.size < 95e6 && +i.format.size > 3e6, `size ${i.format.size}`);
  const lufs = +((run('ffmpeg', ['-hide_banner', '-nostats', '-i', V, '-af', 'loudnorm=print_format=summary', '-vn', '-f', 'null', '-']).match(/Input Integrated:\s+(-?[\d.]+)/) || [])[1]); need(7, lufs >= -15 && lufs <= -13, `loudness ${lufs} LUFS (-14)`);
  const ssim = (a, b) => +((run('ffmpeg', ['-hide_banner', ...a, ...b, '-filter_complex', '[0:v]scale=270:480,format=gray[a];[1:v]scale=270:480,format=gray[b];[a][b]ssim', '-frames:v', '1', '-f', 'null', '-']).match(/All:([\d.]+)/) || [])[1]), f0 = ['-i', V];
  need(8, has('cover.jpg') || m.cover === null, 'cover.jpg missing'); if (has('cover.jpg')) { need(8, /1080x1920/.test(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=s=x:p=0', f('cover.jpg')])), 'cover is not 1080x1920'); const c = ssim(f0, ['-i', f('cover.jpg')]); need(6, c < .85, `THE VIDEO OPENS ON THE COVER (${c}): the cover is a separate image`); }
  const h = ssim(f0, ['-ss', '1', '-i', V]); need(6, h > .6, `frame 0 and second 1 are different pictures (${h}): frame 0 must be the finished hook scene`);
  const k = q.looked || {}; for (const n of ['frame0', 'scenes', 'cards', 'cover', 'voice']) need(n === 'voice' ? 5 : n === 'cover' ? 8 : 6, (k[n] || '').length > 15, `meta.qa.looked.${n}: look (or listen) and write what you saw`);
  const c = run('node', [path.join(P, 'seo/check_meta.mjs'), D]); need(8, /SEARCH CHECK OK/.test(c), 'texts: ' + c.trim().replace(/\n/g, ' '));
}
script(); if (STEP !== 'script') cast(); if (STEP === 'video') video();
const hard = bad.filter(b => /^step [78]:|OPENS ON THE COVER|does not match lines|recorded text|SITE CLAIM|source_url|not in SCRIPT|"## Facts"/.test(b)), best = STEP === 'video' && process.argv.includes('--best') && bad.length && !hard.length;   // --best: only when nothing else passed that day
if (STEP === 'video' && m.qa) { m.qa.passed = !bad.length || !!best; m.qa.gates = best ? 'BEST OF THE DAY, missed: ' + bad.join(' | ') : bad.length ? bad : 'ALL GATES OK'; fs.writeFileSync(f('meta.json'), JSON.stringify(m, null, 1)); }
note.forEach(n => console.log('note: ' + n)); if (best) { console.log('BEST OF THE DAY, missed:\n- ' + bad.join('\n- ')); process.exit(0); }
console.log(bad.length ? `NOT YET (${bad.length})\n- ` + bad.join('\n- ') : { script: 'SCRIPT OK', cast: 'CAST OK', video: 'ALL GATES OK' }[STEP]); process.exit(bad.length ? 1 : 0);
