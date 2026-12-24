// Quick look at every Remotion card on its scene, BEFORE the full render (about 30 s):  node pipeline/motion/try_cards.mjs work/<slug>   -> work/<slug>/st_cards/sheet.png
// One still per card, at 80% of its time, laid over the film's own still. Look: does the card cover a face, a title or handwriting?
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url'; import fs from 'fs'; import path from 'path';
const here = path.dirname(fileURLToPath(import.meta.url)), F = path.resolve(process.argv[2]), LIB = process.env.LIB || path.join(here, '../../lib'), O = path.join(F, 'st_cards'); fs.mkdirSync(O, { recursive: true });
const P = JSON.parse(fs.readFileSync(path.join(F, 'plan.json'))), base = '/opt/pw-browsers', dir = fs.readdirSync(base).find(d => d.startsWith('chromium_headless_shell-'));
const find = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = find(p); if (r) return r; } else if (/^(chrome-)?headless[-_]shell$/.test(e.name)) return p; } };
const browserExecutable = process.env.CHROME || find(path.join(base, dir)), serveUrl = await bundle({ entryPoint: path.join(here, 'src/index.jsx'), publicDir: path.join(here, 'public') }), out = [];
for (const [i, c] of P.entries()) {
  const inputProps = c.props || {}, composition = await selectComposition({ serveUrl, id: c.card, inputProps, browserExecutable }), frame = Math.floor(composition.durationInFrames * .8), t = (c.t + frame / composition.fps).toFixed(2), card = path.join(O, `card${i}.png`), bg = path.join(O, `bg${i}`), f = path.join(O, `both${i}.png`);
  await renderStill({ serveUrl, composition, inputProps, browserExecutable, frame, output: card, imageFormat: 'png' });
  fs.rmSync(bg, { recursive: true, force: true }); execFileSync('node', ['core/render/still.mjs', F, t, '--out', bg, '--size', '1080x1920'], { cwd: LIB, stdio: 'pipe' });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(bg, fs.readdirSync(bg).find(x => x.endsWith('.jpg'))), '-i', card, '-filter_complex', '[0][1]overlay,scale=432:-2', f]); out.push(f); console.log(c.card, 'at', t);
}
execFileSync('ffmpeg', ['-v', 'error', '-y', ...out.flatMap(f => ['-i', f]), '-filter_complex', out.length > 1 ? `hstack=inputs=${out.length}` : 'null', path.join(O, 'sheet.png')]); console.log('look at', path.join(O, 'sheet.png'));
