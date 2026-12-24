// Remotion cards over a finished picture track.   node motion.mjs <plan.json> <in.mp4> <out.mp4>
// plan.json: [{ "card": "hook|steps|number|end", "t": 0, "props": { "sec": 3, ... } }]   (t = start in the film, seconds)
// Renders each card with alpha (local Chromium, no download), then overlays all of them in one pass. Audio is copied.
import { bundle } from '@remotion/bundler'; import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url'; import fs from 'fs'; import path from 'path'; import os from 'os';
const [plan, src, out] = process.argv.slice(2); if (!out) { console.error('usage: node motion.mjs plan.json in.mp4 out.mp4'); process.exit(2); }
const here = path.dirname(fileURLToPath(import.meta.url)), P = JSON.parse(fs.readFileSync(plan)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
const base = '/opt/pw-browsers', dir = fs.readdirSync(base).find(d => d.startsWith('chromium_headless_shell-')), find = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = find(p); if (r) return r; } else if (/^(chrome-)?headless[-_]shell$/.test(e.name)) return p; } };
const browserExecutable = process.env.CHROME || find(path.join(base, dir));
const serveUrl = await bundle({ entryPoint: path.join(here, 'src/index.jsx'), publicDir: path.join(here, 'public') });
const clips = [];
for (const [i, c] of P.entries()) { const inputProps = c.props || {}, composition = await selectComposition({ serveUrl, id: c.card, inputProps, browserExecutable }), f = path.join(tmp, `${i}.mov`);
  await renderMedia({ serveUrl, composition, inputProps, browserExecutable, codec: 'prores', proResProfile: '4444', pixelFormat: 'yuva444p10le', imageFormat: 'png', outputLocation: f, concurrency: 3, muted: true, logLevel: 'error' }); clips.push({ f, t: c.t, d: composition.durationInFrames / 30 }); console.log(c.card, c.t, 's', clips[i].d, 's'); }
const chain = clips.map((c, i) => `[${i + 1}:v]setpts=PTS-STARTPTS+${c.t}/TB[c${i}];[${i ? 'v' + (i - 1) : '0:v'}][c${i}]overlay=eof_action=pass:enable='between(t,${c.t},${c.t + c.d})':format=auto[v${i}]`).join(';');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, ...clips.flatMap(c => ['-i', c.f]), '-filter_complex', `${chain};[v${clips.length - 1}]format=yuv420p[v]`, '-map', '[v]', '-map', '0:a?', '-c:a', 'copy', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-r', '30', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true }); console.log('wrote', out);
