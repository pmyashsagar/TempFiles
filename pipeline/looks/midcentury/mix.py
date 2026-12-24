import json, os, sys; import numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB'])
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh, thump, pop, ding, creak, clack
TL = json.load(open('timeline.json')); PLAN = json.load(open('plan.json')); DUR = TL['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; R = np.random.default_rng(5)
L = {l['id']: l for l in TL['lines']}; w = lambda i, k: L[i]['w'][k][1]
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12)); st = lambda x: np.stack([x, x], 1)
vo = np.zeros(N); vm = np.zeros(N)
for l in TL['lines']:
    x, sr = sf.read(f"voice/{l['id']}.wav"); assert sr == SR, 'voice files must be 48 kHz'; i = int(l['t0'] * SR); n = min(len(x), N - i); vo[i:i + n] += x[:n] / rms(x[np.abs(x) > .01]) * .1; vm[i:int(l['t1'] * SR)] = 1
vo = compress(hp(vo, 85), thr=.2, ratio=2.5); k = int(.18 * SR); duck = np.convolve(vm, np.ones(k) / k, 'same')
# ---- a five-voice choir, "aah": sung sharp, flat and late in 1775, in tune in 1793
def sing(notes, dur, bad, seed):
    r = np.random.default_rng(seed); out = np.zeros((int((dur + .5) * SR), 2)); n0 = len(out)
    for v, seq in enumerate(notes):
        lag = r.uniform(0, .16) if bad else r.uniform(0, .02); f = np.zeros(n0); t = np.arange(n0) / SR; each = dur / len(seq)
        for j, m in enumerate(seq): f[int(max(0, j * each + (lag if j else 0)) * SR):] = 440 * 2 ** ((m - 69 + (r.uniform(-.85, .85) if bad else r.uniform(-.05, .05))) / 12)
        f = lp(np.r_[np.full(2000, f[0]), f], 9)[2000:]; vib = (.035 if bad else .009) * np.sin(2 * np.pi * (r.uniform(4, 7.5)) * t + r.uniform(0, 6)); ph = np.cumsum(f * (1 + vib)) / SR
        src = sum(np.sin(2 * np.pi * h * ph) / h ** 1.15 for h in range(1, 22)); up = 1.12 if v > 2 else 1
        y = 1.0 * bp(src, 620 * up, 860 * up, 1) + .65 * bp(src, 1050 * up, 1330 * up, 1) + .3 * bp(src, 2500, 3100, 1) + .12 * src
        e = np.clip((t - lag) / .08, 0, 1) * np.clip((dur + (r.uniform(-.1, .3) if bad else .12) - t) / .2, 0, 1); y = y * e / rms(y); p = (v - 2) * .35; out += np.stack([y * (1 - p) / 2, y * (1 + p) / 2], 1)
    return S.room(out, size=.7, mix=.34)[:n0]
fx = np.zeros((N + SR * 2, 2))
def put(x, t, g=1., p=0.):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * (1 - p) / 2, x * (1 + p) / 2], 1) * 1.3; m = min(len(x), len(fx) - i); fx[i:i + m] += x[:m] * g
b0, b1 = w('l03', 12) + .05, L['l04']['t0'] - .15; put(sing([[53, 58, 53], [57, 62, 57], [60, 65, 60], [65, 70, 65], [69, 74, 69]], b1 - b0, True, 4), b0, .05)
g0, g1 = w('l11', 10) + .05, L['l12']['t0'] - .15; put(sing([[53, 46, 53], [57, 58, 57], [60, 62, 60], [65, 65, 65], [69, 70, 72]], g1 - g0, False, 8), g0, .05)
# ---- foley
def scratch(d, s): t = np.arange(int(d * SR)) / SR; x = bp(R.standard_normal(len(t)), 2200, 6200); return x * (.35 + .65 * np.abs(np.sin(2 * np.pi * (6 + s) * t))) * np.clip(t / .02, 0, 1) * np.clip((d - t) / .04, 0, 1) * .16
for i in ('l05', 'l13'):
    for j, (_, a, b) in enumerate(L[i]['w']): put(scratch(b - a + .05, j % 3), a - .04, .55, .2)
for t in (L['l02']['t0'] - .15, L['l03']['t0'] - .15, L['l06']['t0'] - .1, L['l08']['t0'] - .12, L['l11']['t0'] - .15, w('l11', 6) - .1, L['l14']['t0'] - .1, L['l15']['t0'] - .12, L['l16']['t0'] - .12, L['l18']['t0'] - .1): put(lp(whoosh(.34), 2600), t - .02, .12)
for t in (w('l02', 8), w('l03', 1) + .05, w('l08', 1), w('l10', 1)): put(thump(1, 90), t, .22); put(pop(), t, .12)
for t in [w('l08', 2), w('l08', 6), w('l01', 9) - .1] + [w('l08', 15) + i * .24 for i in range(4)] + [PLAN[2]['t'] + a for a in PLAN[2]['props']['at']]: put(pop(), t, .16)
for i in range(11): put(clack(.6 + i * .06), w('l06', 7) - .1 + i * .091, .09)
a = w('l07', 0) - .1; d = w('l07', 6) - a; t = np.arange(int(d * SR)) / SR; put(lp(bp(R.standard_normal(len(t)), 250, 1100), 1400) * (.55 + .45 * np.sin(2 * np.pi * .9 * t)) * np.clip(t / .2, 0, 1) * np.clip((d - t) / .2, 0, 1), a, .1)
for i in range(4): put(creak(), a + .3 + i * .42, .1, (-1) ** i * .4)
for i in range(7): put(hp(click(1.8 + i * .15), 2000), w('l07', 9) + i * .1, .12); 
for i in range(18): put(click(1 + i * .03), PLAN[1]['t'] + .2 + (i / 18) ** 1.7 * 2.4, .1)       # the year dial, one tick a year
put(ding(), PLAN[1]['t'] + 2.7, .1); put(scratch(.35, 1), w('l05', 2) + .5, .5)
# ---- cool-jazz trio, 112 bpm; it drops out for both written lines so the pen is alone
B = 60 / 112; ev = []; CH = [(41, [57, 60, 64, 67]), (38, [57, 60, 65, 69]), (43, [58, 62, 65, 69]), (36, [58, 62, 64, 69])]
gaps = [(b0 - .1, L['l06']['t0'] - .05), (L['l10']['t0'] - .1, L['l11']['t0'] - .1), (g0 - .1, L['l14']['t0'] - .05)]; quiet = lambda t: any(a <= t < b for a, b in gaps)
bt = 0
while bt * B < DUR - 2.6:
    t = bt * B + .02; root, vo4 = CH[(bt // 4) % 4]; nx = CH[(bt // 4 + 1) % 4][0]; h = t > L['l14']['t0']
    if not quiet(t):
        ev.append((t, 'jazz_bass', [root, vo4[0] - 12 if vo4[0] - 12 > 40 else root + 7, root + 7, nx + 1][bt % 4], B * .95, .72, 0, 1.0))
        if bt % 4 in (0, 2): ev += [(t + (B * .66 if bt % 4 == 2 else 0), 'vibraphone', n, 1.1, .4, -.25 + i * .15, .5) for i, n in enumerate(vo4)]
        if bt % 2: ev.append(dict(t=t, inst='snare2', pitch='taps', dur=.2, vel=.34, pan=.25, gain=.32))
        for q in (0, .66): ev.append(dict(t=t + q * B, inst='drum_kit', pitch='ride_right', dur=.4, vel=.22 if q else .3, pan=.3, gain=.22)) if h or L['l06']['t0'] < t < L['l10']['t0'] else None
        if bt % 8 == 6 or (h and bt % 4 == 2): ev += [(t + i * B * .33, 'flute_stac' if i < 2 else 'flute', [81, 84, 77][i] if (bt // 8) % 2 else [77, 81, 84][i], .3 if i < 2 else B, .42, .15, .34) for i in range(3)]
    bt += 1
ev += [(L['l10']['t0'] + i * .27, 'jazz_bass', 41 + i, .25, .7, 0, .9) for i in range(8)]
ev += [(DUR - 2.4 + i * .05, 'vibraphone', n, 2.6, .5, -.3 + i * .12, .6) for i, n in enumerate((53, 57, 60, 64, 67, 72))] + [(DUR - 2.4, 'jazz_bass', 41, 2, .8, 0, 1)]
S.seed(5); m = S.room(S.render(ev, dur=DUR + 2, master=False), size=.35, mix=.15)[:N]
sp = vm > 0; m = m / rms(m[sp].mean(1)) * rms(vo[sp]) * 10 ** (-13 / 20) ; m *= (1.5 - .5 * duck)[:, None]
mix = st(vo) + m + fx[:N] * 1.15; mix *= np.clip((DUR - tt) / .5, 0, 1)[:, None]; mix = mix / np.abs(mix).max() * .95
mix = np.stack([limit(compress(mix[:, c], thr=.45, ratio=2)) for c in (0, 1)], 1); sf.write('out/mix.wav', mix.astype(np.float32), SR); print('ok', len(ev), rms(fx[int(b0 * SR):int(b1 * SR)]) / rms(vo[sp]))
