#!/usr/bin/env python3
"""What the numbers say about HOW a video is made: style, voice, hook, length, topic type.
python3 pipeline/seo/learn.py   reads state/posted.json + state/insights.json, writes state/learnings.md
A video is compared with the typical (median) video of the SAME platform posted within 10 days of it, so growth of the
account does not look like a good style. 1.0 = typical. HINT = 5 or more on both sides and a gap of 30%. CONFIRMED = 8 or
more on both sides, a gap of 30% AND less than 1 in 200 that luck alone makes such a gap (shuffle test): we compare many
things with few views, so luck finds "patterns" all the time."""
import json, random, re, statistics as S, datetime as D, collections as C
P = json.load(open('state/posted.json')); I = json.load(open('state/insights.json'))['posts']
MIN, SURE, GAP, LUCK = 5, 8, .30, .005
def luck(a, b, n=4000):          # how often a random split gives a gap this big (on ranks, so one viral video does not decide)
    z = sorted(a + b); k = [S.mean([i for i, q in enumerate(z) if q == v]) for v in a + b]; g = lambda q: abs(S.mean(q[:len(a)]) - S.mean(q[len(a):]))
    t, R, c = g(k), random.Random(1), 0
    for _ in range(n): R.shuffle(k); c += g(k) >= t - 1e-9
    return c / n
FAM = [('cinematic', 'cinematic'), ('cut-paper', 'cut-paper + sketchnote'), ('sketchnote', 'sketchnote')]
OLD = {'af_heart', 'af_nicole', 'af_bella', 'am_michael', 'bf_emma', 'bm_george'}
def style(e):
    s = (e.get('style') or '').lower()
    return next((n for k, n in FAM if k in s), s or None)
def voice(e):
    v = re.split(r'[ (+]', (e.get('voice') or '').strip())[0]
    return ('edge-Andrew' if 'edge-tts' in (e.get('voice') or '') else v) or None
def feats(e, r):
    v, raw, n = voice(e), e.get('voice') or '', r.get('duration') or e.get('length_s')
    return {'style': style(e), 'narrator': v, 'voice engine': v and ('old (Kokoro)' if v in OLD else 'edge' if v.startswith('edge') else 'new (from 24 Dec)'),
        'second voice': v and ('yes' if '+' in raw or re.search(r'\((quote|example)', raw) else 'no'),
        'hook': e.get('hook_type'), 'topic type': e.get('topic_type'),
        'length': n and ('under 45 s' if n < 45 else '45-60 s' if n < 60 else '60-75 s' if n < 75 else '75 s and more')}
rows = []; now = D.datetime.now(D.timezone.utc)
for r in I.values():
    e = P.get(r.get('slug')); t = r.get('publishedAt')
    if not isinstance(e, dict) or r.get('type') not in ('REEL', 'REELS', 'SHORT', 'VIDEO', 'video', None): continue
    t = t or (e.get(r['platform']) or {}).get('at') or (e.get('date') and e['date'] + 'T01:45:00Z')
    if not t: continue
    t = D.datetime.fromisoformat(t.replace('Z', '+00:00')); t = t if t.tzinfo else t.replace(tzinfo=D.timezone.utc)
    if (now - t).total_seconds() < 48 * 3600: continue          # too young to judge
    aw = (r.get('avgwatch_ms') or 0) / 1000
    rows.append(dict(p=r['platform'], t=t, slug=r['slug'], f=feats(e, r), views=r.get('views') or 0, watch=aw or None,
        stay=100 - r['skip'] if r['platform'] == 'instagram' and r.get('skip') else None,
        react=sum(r.get(k) or 0 for k in ('saves', 'shares', 'comments', 'likes'))))
def rel(x, m):
    near = [y[m] for y in rows if y['p'] == x['p'] and y[m] is not None and abs((y['t'] - x['t']).days) <= 10]
    b = S.median(near) if near else 0
    return x[m] / b if x[m] is not None and b else None
MET = [('views', 'views'), ('watch', 'seconds watched'), ('stay', 'did not skip')]
for x in rows: x['r'] = {m: rel(x, m) for m, _ in MET}
out = ['# What our own numbers say about how the videos are made', f'Made by pipeline/seo/learn.py on {now:%Y-%m-%d}. Do not edit. 1.0 = a typical video of ours at that time; n = number of videos.',
       'How to use it: RUNBOOK_CREATE.md, "OWN LEARNINGS". Only CONFIRMED lines count; everything else is a hint.', '']
conf = []
for p in sorted({x['p'] for x in rows}):
    R = [x for x in rows if x['p'] == p]; out += [f'## {p} ({len(R)} videos older than 48 hours)', '| what | value | n | ' + ' | '.join(n for _, n in MET) + ' | verdict |', '|---' * (4 + len(MET)) + '|']
    for f in ['style', 'narrator', 'voice engine', 'second voice', 'hook', 'topic type', 'length']:
        G = C.defaultdict(list)
        for x in R:
            if x['f'].get(f): G[x['f'][f]].append(x)
        for g, xs in sorted(G.items(), key=lambda q: -len(q[1])):
            rest = [y for k, ys in G.items() if k != g for y in ys]; cells, ver = [], []
            for m, n in MET:
                a = [x['r'][m] for x in xs if x['r'][m] is not None]; b = [y['r'][m] for y in rest if y['r'][m] is not None]
                cells.append(f'{S.median(a):.2f}' if a else '-')
                if len(a) >= MIN and len(b) >= MIN and S.median(b):
                    d = S.median(a) / S.median(b) - 1
                    if abs(d) >= GAP: ver.append((min(len(a), len(b)) >= SURE and luck(a, b) < LUCK, f'{n} {d:+.0%}'))
            for sure, w in ver:
                if sure: conf.append(f'{p}: {f} = {g}: {w} (n={len(xs)} against {len(rest)})')
            out.append(f'| {f} | {g} | {len(xs)} | ' + ' | '.join(cells) + ' | ' + (', '.join(('CONFIRMED ' if q else 'hint ') + w for q, w in ver) if ver else 'too few' if len(xs) < MIN else 'no clear gap') + ' |')
    out.append('')
out[4:4] = ['## CONFIRMED (8 or more videos on each side, gap of 30% or more, not luck)'] + ([f'- {c}' for c in conf] or ['- nothing yet']) + ['']
open('state/learnings.md', 'w').write('\n'.join(out)); print('\n'.join(out))
