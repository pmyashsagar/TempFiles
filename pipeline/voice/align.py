"""When is every SCRIPT word spoken?  CTC forced alignment (wav2vec2-base-960h, Apache-2.0): the words come from the script, only the times from the audio."""
import re, numpy as np, torch
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if 1100 <= n <= 1999 or 2010 <= n <= 2099: return num(n // 100) + ' ' + ('hundred' if n % 100 == 0 else ('oh ' if n % 100 < 10 else '') + num(n % 100))
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' and ' + num(n % 100))
    return num(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + num(n % 1000))
def spoken(word): return re.sub(r'\d+', lambda m: ' ' + num(int(m.group())) + ' ', word.replace(',', '') if re.search(r'\d,\d', word) else word)
def norm(word): return re.sub(r"[^A-Z' ]", ' ', spoken(word).replace('\u2019', "'").upper()).split()
class Aligner:
    def __init__(s, path):
        from transformers import Wav2Vec2ForCTC, Wav2Vec2CTCTokenizer
        s.m = Wav2Vec2ForCTC.from_pretrained(path).eval(); s.v = Wav2Vec2CTCTokenizer.from_pretrained(path).get_vocab()
    def __call__(s, x, sr, words):
        """-> [[start, end, confidence 0..1], ...] for each display word (a word like 1775 covers all its spoken words)"""
        import torchaudio
        y = torchaudio.functional.resample(torch.tensor(np.asarray(x, np.float32)), sr, 16000); y = (y - y.mean()) / (y.std() + 1e-7)
        with torch.no_grad(): E = torch.log_softmax(s.m(y[None]).logits[0], -1).numpy()
        tok, own = [s.v['|']], [-1]
        for i, w in enumerate(words):
            for p in norm(w): tok += [s.v[c] for c in p] + [s.v['|']]; own += [i] * len(p) + [-1]
        L = [0]; O = [-1]                                                # blank between all tokens
        for t, o in zip(tok, own): L += [t, 0]; O += [o, -1]
        T, S = len(E), len(L); L = np.array(L); D = np.full(S, -1e9); D[0], D[1] = E[0][0], E[0][L[1]]; B = np.zeros((T, S), np.int64)
        skip = np.zeros(S, bool); skip[3::2] = L[3::2] != L[1:-2:2]
        for t in range(1, T):
            c = np.stack([D, np.r_[-1e9, D[:-1]], np.where(skip, np.r_[-1e9, -1e9, D[:-2]], -1e9)]); b = c.argmax(0); B[t] = b; D = c[b, np.arange(S)] + E[t][L]
        k = S - 1 if D[-1] > D[-2] else S - 2; path = np.zeros(T, int)
        for t in range(T - 1, -1, -1): path[t] = k; k -= B[t][k]
        h = len(y) / 16000 / T; out = []
        for i in range(len(words)):
            f = [t for t in range(T) if O[path[t]] == i]
            best = {}
            for t in f: best[path[t]] = max(best.get(path[t], -99), E[t][L[path[t]]])
            out.append([f[0] * h, (f[-1] + 1) * h, float(np.exp(np.mean(list(best.values()))))] if f else [0, 0, 0])
        return out
