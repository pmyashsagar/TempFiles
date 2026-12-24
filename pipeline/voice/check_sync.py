"""Do the subtitles match the voice in the finished video?  python check_sync.py <film folder> <video.mp4>
Aligns the words again on the sound of the video itself (music included), line by line, and compares with timeline.json. PASS: median <= 0.08 s, 95% <= 0.25 s."""
import json, os, subprocess, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from align import Aligner
F, V = sys.argv[1:3]; A = Aligner(os.environ.get('MODELS', '/root/voices') + '/wav2vec2-base-960h'); sr = 16000
if os.path.exists(F + '/audio/timing.json'):                        # cinematic route
    LINES = [dict(id=g['id'], text=g['caption'].replace('"', ''), t0=g['start'], t1=g['end'], w=[[w, t, t] for w, t in zip(g['caption'].replace('"', '').split(), g['cap_t'])]) for g in json.load(open(F + '/audio/timing.json'))['segments']]
else: LINES = json.load(open(F + '/timeline.json'))['lines']
x = np.frombuffer(subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-v', 'error', '-i', V, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32); D = []
for l in LINES:
    a = max(0, l['t0'] - .4); y = x[int(a * sr):int((l['t1'] + .4) * sr)]; r = A(y, sr, l.get('say', l['text']).split())
    for (w, t, _), (u, _, c) in zip(l['w'], r):
        if c > .5: D.append((abs(u + a - t), u + a - t, l['id'], w))
e = np.array([d[0] for d in D]); n = sum(len(l['w']) for l in LINES); ok = np.median(e) <= .08 and np.percentile(e, 95) <= .25 and len(D) > .7 * n
print('PASS' if ok else 'FAIL', f'{len(D)} of {n} words measured, median {np.median(e):.3f} s, 95% {np.percentile(e, 95):.3f} s, worst', sorted(D)[-3:]); sys.exit(not ok)
