"""Cinematic route: put REAL word times into <project>/audio/timing.json (run after build_narration.py, before any scene work).
/root/voices/venv/bin/python pipeline/voice/word_times.py <project>
Adds to every segment: vo_t (start of each spoken word) and cap_t (start of each caption word). engine.py W() and captions.py use them."""
import json, os, subprocess, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from align import Aligner, norm
P = sys.argv[1] + '/audio/'; T = json.load(open(P + 'timing.json')); A = Aligner(os.environ.get('MODELS', '/root/voices') + '/wav2vec2-base-960h'); sr = 16000; bad = []
x = np.frombuffer(subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-v', 'error', '-i', P + 'narration.m4a', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
for s in T['segments']:
    a = max(0, s['start'] - .1); y = x[int(a * sr):int((s['end'] + .15) * sr)]
    for key, text in (('vo_t', s['vo']), ('cap_t', s['caption'].replace('"', ''))):
        r = A(y, sr, text.split()); t = []
        for w, q in zip(text.split(), r):
            t.append(round(a + q[0], 3) if norm(w) else (t[-1] if t else s['start']))
            if norm(w) and q[2] < .12: bad.append((s['id'], key, w, round(q[2], 2)))
        s[key] = t
json.dump(T, open(P + 'timing.json', 'w'), indent=2); print('word times written;', 'unclear words (times still set; re-voice only if say.py's report also flags them):' if bad else 'every word heard', bad or '')
