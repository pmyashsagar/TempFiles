"""Voice for one film.  python say.py <film folder>      env: MODELS=<folder with the models>   (see README.md)
in : lines.json [{id, v, gap, text, mood}]  cast.json {"n": "Aiden", "q": "quote-old-parson"}     out: voice/<id>.wav (48 kHz), timeline.json (time of every word), voice/report.txt
Lines in a row with the same voice and mood are one take, so the speech flows. `mood` is the acting direction (ready and design voices follow it; clone voices only follow their reference).
A take is done again (up to 3 times) when a script word is not heard, or the pace is off; if it still fails the script exits 1."""
import json, os, sys, time, soxr, numpy as np, soundfile as sf, torch
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); from align import Aligner, norm, spoken
from qwen_tts import Qwen3TTSModel
F = sys.argv[1]; M = os.environ.get('MODELS', '/root/voices'); CAT = json.load(open(here + '/voices.json')); L = json.load(open(F + '/lines.json')); CAST = json.load(open(F + '/cast.json')); os.makedirs(F + '/voice', exist_ok=True)
torch.set_num_threads(os.cpu_count()); dt = torch.bfloat16 if 'amx_bf16' in open('/proc/cpuinfo').read() else torch.float32
AL = Aligner(M + '/wav2vec2-base-960h'); report = []; runs = []
for l in L:
    if runs and runs[-1][0]['v'] == l['v'] and runs[-1][0].get('mood') == l.get('mood') and not l.get('take'): runs[-1].append(l)
    else: runs.append([l])
SMALL = {'A', 'AN', 'THE', 'AND', 'OF', 'TO', 'IN', 'IT', 'IS', 'AT', 'THEY'}   # the only words that may be soft in a long take
def trim(x, sr): i = np.where(np.abs(x) > .012)[0]; return x[max(0, i[0] - int(.05 * sr)):i[-1] + int(.12 * sr)]
def stats(x, sr, words, sec):                                        # energy: pitch movement, pace
    import librosa; f, _, _ = librosa.pyin(x.astype(np.float32), fmin=65, fmax=420, sr=sr, hop_length=1024); f = f[~np.isnan(f)]; st = 12 * np.log2(f / np.median(f)) if len(f) else np.zeros(1)
    return round(float(np.percentile(st, 95) - np.percentile(st, 5)), 1), round(words / sec, 2)
def make(kind, jobs):
    if not jobs: return
    m = Qwen3TTSModel.from_pretrained(f"{M}/Qwen3-TTS-12Hz-1.7B-{dict(ready='CustomVoice', design='VoiceDesign', clone='Base')[kind]}", device_map='cpu', dtype=dt); prompts = {}
    for r in jobs:
        name = CAST[r[0]['v']]; c = CAT[name]; text = ' '.join(' '.join(spoken(l.get('say', l['text'])).split()) for l in r); disp = [w for l in r for w in l['text'].split()]; sayw = [w for l in r for w in l.get('say', l['text']).split()]
        assert len(disp) == len(sayw), 'say and text need the same number of words: ' + text
        key = json.dumps([name, c, text, r[0].get('mood'), r[0].get('seed', 0)]); kf = f"{F}/voice/{r[0]['id']}.take"
        for k in range(3):
            if k == 0 and os.path.exists(kf + '.json') and open(kf + '.json').read() == key: x, sr = sf.read(kf + '.wav'); a = AL(x, sr, sayw); report.append(f"{r[0]['id']} {name} unchanged"); break
            torch.manual_seed(11 + k * 100 + int(r[0].get('seed', 0))); t = time.time(); cap = int(len(disp) * 9 + 60)
            if kind == 'ready': w, sr = m.generate_custom_voice(text=text, speaker=c['speaker'], language='English', instruct=r[0].get('mood') or c['mood'], max_new_tokens=cap)
            elif kind == 'design': w, sr = m.generate_voice_design(text=text, instruct=c['voice'] + ' ' + (r[0].get('mood') or c['mood']), language='English', max_new_tokens=cap)
            else:
                if name not in prompts: prompts[name] = m.create_voice_clone_prompt(ref_audio=os.path.join(here, c['ref']), ref_text=c['ref_text'])
                w, sr = m.generate_voice_clone(text=text, language='English', voice_clone_prompt=prompts[name], max_new_tokens=cap)
            x = trim(np.asarray(w[0], np.float64), sr); a = AL(x, sr, sayw); sec = len(x) / sr; bad = [(d, round(q[2], 2)) for d, q in zip(disp, a) if q[2] < .12 and norm(d)]; mv, pace = stats(x, sr, sum(len(norm(s)) for s in sayw), sec)
            long = len(disp) > 20; hard = [b for b in bad if b[1] < .06 and ''.join(norm(b[0])) not in SMALL] if long else bad; ok = not hard and len(bad) <= max(0, len(disp) // 12 if long else 0) and 1.3 < pace < 4.2   # long steady takes: a few softly spoken SMALL words are natural
            s = f"{r[0]['id']}..{r[-1]['id']} {name} take {k + 1}: {sec:.1f}s, {pace} words/s, pitch range {mv} st, weak words {bad}, {time.time() - t:.0f}s work {'OK' if ok else 'AGAIN'}"; print(s, flush=True); report.append(s)
            if ok: sf.write(kf + '.wav', x, sr); open(kf + '.json', 'w').write(key); x, sr = sf.read(kf + '.wav'); break
        else: open(F + '/voice/report.txt', 'w').write('\n'.join(report)); sys.exit('voice take failed: ' + text)
        x *= .1 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); x /= max(1, np.abs(x).max() / .97); p = 0; s0 = 0.0
        for j, l in enumerate(r):                                    # cut in the quietest moment between two lines
            n = len(l['text'].split()); A = a[p:p + n]; p += n
            if p < len(a): i, e = int(A[-1][1] * sr), max(int(A[-1][1] * sr) + 400, int(a[p][0] * sr)); s1 = (i + int(np.argmin(np.convolve(np.abs(x[i:e]), np.ones(200), 'same')))) / sr
            else: s1 = len(x) / sr
            q = x[int(s0 * sr):int(min(s1, A[-1][1] + .25) * sr)].copy(); lead = max(0, A[0][0] - s0 - .06); q = q[int(lead * sr):]; d = int(.008 * sr); q[:d] *= np.linspace(0, 1, d); q[-d:] *= np.linspace(1, 0, d)
            sf.write(f"{F}/voice/{l['id']}.wav", soxr.resample(q, sr, 48000), 48000); l['w'] = [[t, u - s0 - lead, v - s0 - lead] for t, (u, v, _) in zip(l['text'].split(), A)]; l['len'] = len(q) / sr; s0 = s1
    del m
for kd in ('ready', 'design', 'clone'): make(kd, [r for r in runs if CAT[CAST[r[0]['v']]]['kind'] == kd])
t = 0
for l in L:
    t += l['gap']; l['t0'] = round(t, 3); l['w'] = [[a, round(t + b, 3), round(t + c, 3)] for a, b, c in l['w']]; l['t1'] = l['w'][-1][2]; t += l.pop('len')
for i, l in enumerate(L): assert l['t1'] > l['t0'] and (not i or l['t0'] >= L[i - 1]['t1']), l['id']
json.dump({'lines': L, 'dur': round(t + 1.5, 2)}, open(F + '/timeline.json', 'w'), indent=0); open(F + '/voice/report.txt', 'w').write('\n'.join(report)); print('dur', round(t + 1.5, 2))
