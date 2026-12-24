"""lines.json [{id, v:'n'|'q', gap, text}] -> voice/<id>.wav + timeline.json (a time for every word).  Free Microsoft neural voices, no key.
Natural delivery (owner 2026-12-24: the first film "sounded bit robotic"): each run of lines by one speaker is read in ONE take, at natural
speed, then cut in the pauses, so the voice flows from sentence to sentence. NARRATOR / QUOTE env pick the voices; RATE stays between -4% and +4%."""
import asyncio, json, os, subprocess, edge_tts
V = {'n': (os.environ.get('NARRATOR', 'en-US-AvaMultilingualNeural'), os.environ.get('RATE', '+0%')), 'q': (os.environ.get('QUOTE', 'en-US-BrianMultilingualNeural'), '-4%')}
FF = os.environ.get('FFMPEG', 'ffmpeg'); L = json.load(open('lines.json')); os.makedirs('voice', exist_ok=True)
runs = []
for l in L:
    if runs and runs[-1][0]['v'] == l['v'] and not l.get('take'): runs[-1].append(l)
    else: runs.append([l])                                             # "take": true on a line starts a new take
async def speak(text, v, out):
    for k in range(6):
        try:
            w, a = [], b''
            async for c in edge_tts.Communicate(text, V[v][0], rate=V[v][1], boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY')).stream():
                if c['type'] == 'audio': a += c['data']
                elif c['type'] == 'WordBoundary': w.append([c['text'], c['offset'] / 1e7, (c['offset'] + c['duration']) / 1e7])
            if len(a) > 2000 and w: open(out, 'wb').write(a); return w
        except Exception as e: print('retry', e)
        await asyncio.sleep(2 + k)
    raise SystemExit('voice service failed: use Kokoro')
def cut(src, a, b, out): subprocess.run([FF, '-v', 'error', '-y', '-i', src, '-ss', f'{a:.3f}', *(['-to', f'{b:.3f}'] if b else []), '-af', 'afade=t=in:d=0.01', '-ar', '48000', '-ac', '1', out], check=True)
async def take(i, run, sem):
    async with sem:
        src = f'voice/take{i}.mp3'; w = await speak(' '.join(l['text'] for l in run), run[0]['v'], src); n = [len(l['text'].split()) for l in run]
        if sum(n) != len(w):                                           # words do not line up: read these lines one by one
            print('take', i, 'split per line:', sum(n), 'words,', len(w), 'heard')
            for l in run: s = f"voice/{l['id']}.mp3"; l['w'] = await speak(l['text'], l['v'], s); cut(s, 0, None, f"voice/{l['id']}.wav")
            return
        p, a = 0, 0.0
        for j, l in enumerate(run):
            ws = w[p:p + n[j]]; p += n[j]; b = ws[-1][2] + min(.25, (w[p][1] - ws[-1][2]) * .6) if p < len(w) else None
            a = max(a, ws[0][1] - .08) if j else 0.0; cut(src, a, b, f"voice/{l['id']}.wav"); l['w'] = [[x, s - a, e - a] for x, s, e in ws]; a = b
async def main(): sem = asyncio.Semaphore(4); await asyncio.gather(*[take(i, r, sem) for i, r in enumerate(runs)])
asyncio.run(main()); t = 0
def words(l):                                                          # the service returns bare words: give back the script's own words, with their punctuation
    norm = lambda s: ''.join(c for c in s.lower() if c.isalnum()); d = l['text'].split(); h = list(l['w']); out = []
    if len(d) == len(h): return [[x, a, b] for x, (_, a, b) in zip(d, h)]
    for x in d:
        got, a, b = '', None, out[-1][2] if out else 0.0
        while h and len(got) < len(norm(x)): y, s, e = h.pop(0); got += norm(y); a = s if a is None else a; b = e
        out.append([x, b if a is None else a, b])
    return out
for l in L:
    l['w'] = words(l)
    t += l['gap']; end = l['w'][-1][2]; l['t0'] = round(t, 3); l['w'] = [[a, round(t + b, 3), round(t + c, 3)] for a, b, c in l['w']]; t += end; l['t1'] = round(t, 3)
json.dump({'lines': L, 'dur': round(t + 1.6, 2)}, open('timeline.json', 'w'), indent=0)
for l in L: print(l['id'], l['t0'], l['t1'])
print('dur', t + 1.6)
