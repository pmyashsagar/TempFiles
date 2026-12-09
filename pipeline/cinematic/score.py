"""A quiet background score for a history film, from CC0 samples only (VSCO2 CE strings + VCSL harp), no credit needed.

Usage (from the repo root, with the vendored lemo library set up):
    lib/.venv/bin/python pipeline/cinematic/score.py --dur 84 --out <project>/audio/score.wav [--mood elegy|warm|tense] [--seed 7]
First run, fetch the samples once:  cd lib && .venv/bin/python core/audio/sampler.py --need ../pipeline/cinematic/score.py

Shape: harp alone for the hook (so the voice owns the first seconds), low strings come in at ~12%, a gentle swell around
70%, and a resolution to the major chord for the last chord so the end card lands warm. Chords change every `bar` seconds.
The mix_soundtrack.py ducker sits it about 10 dB under the voice: pass --music-db -10 --music-eq-dip 3.
"""
import argparse
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "lib"))
from core.audio import sampler as S          # noqa: E402

import numpy as np                            # noqa: E402
import soundfile as sf                        # noqa: E402

# instruments used (all CC0): S.credits() lists them as thanks only
INST = ["cellos", "violas", "violins", "contrabass", "harp"]

MOODS = {
    # (chord roots / voicings as note lists per bar, final chord)   minor keys, slow harmonic rhythm
    "elegy": [["D2", "A2", "F3", "A3", "D4"], ["Bb1", "F2", "D3", "F3", "Bb3"], ["F2", "C3", "A3", "C4", "F4"], ["C2", "G2", "E3", "G3", "C4"],
              ["D2", "A2", "F3", "A3", "D4"], ["G1", "D2", "Bb2", "D3", "G3"], ["Bb1", "F2", "D3", "F3", "Bb3"], ["A1", "E2", "C#3", "E3", "A3"]],
    "warm":  [["C2", "G2", "E3", "G3", "C4"], ["A1", "E2", "C3", "E3", "A3"], ["F2", "C3", "A3", "C4", "F4"], ["G2", "D3", "B3", "D4", "G4"]],
    "tense": [["E2", "B2", "G3", "B3", "E4"], ["C2", "G2", "E3", "G3", "C4"], ["A1", "E2", "C3", "E3", "A3"], ["B1", "F#2", "D#3", "F#3", "B3"]],
}
FINAL = {"elegy": ["D2", "A2", "F#3", "A3", "D4"], "warm": ["C2", "G2", "E3", "G3", "C4"], "tense": ["E2", "B2", "G#3", "B3", "E4"]}


def build(dur, mood, bar, seed):
    rng = np.random.default_rng(seed); S.seed(seed)
    prog = MOODS[mood]; ev = []
    n = max(2, int(round(dur / bar)))
    bar = dur / n
    for i in range(n):
        t = i * bar; u = t / dur
        ch = FINAL[mood] if i == n - 1 else prog[i % len(prog)]
        swell = 0.75 + 0.35 * np.exp(-((u - 0.7) / 0.16) ** 2)              # gentle lift around 70%
        last = i == n - 1
        hold = bar + (2.5 if last else 0.6)
        # harp: a slow broken chord every bar (alone for the first ~12%)
        arp = [ch[2], ch[3], ch[4], ch[3]] if not last else [ch[2], ch[3], ch[4]]
        step = bar / len(arp)
        for k, p in enumerate(arp):
            ev.append(dict(t=t + k * step + rng.uniform(0, 0.04), inst="harp", pitch=p, dur=step * 1.5, vel=0.42 + 0.06 * rng.random(),
                           pan=-0.25 + 0.5 * (k / max(1, len(arp) - 1)), gain=0.55))
        if u < 0.12:
            continue
        ev.append(dict(t=t, inst="contrabass", pitch=ch[0], dur=hold, vel=0.45 * swell, pan=-0.05, gain=0.5, attack=0.8))
        ev.append(dict(t=t, inst="cellos", pitch=ch[1], dur=hold, vel=0.5 * swell, pan=-0.3, gain=0.55, attack=0.9))
        ev.append(dict(t=t, inst="violas", pitch=ch[2], dur=hold, vel=0.42 * swell, pan=0.25, gain=0.45, attack=1.0))
        if 0.45 < u or last:
            ev.append(dict(t=t + 0.2, inst="violins", pitch=ch[4], dur=hold, vel=0.32 * swell, pan=0.35, gain=0.32, attack=1.4))
    x = S.render(ev, dur + 3.0)
    x = S.room(x, size=0.65, mix=0.32, damp=0.6)
    # fades: 1.5 s in, 3 s out, trimmed to the film length
    N = int(dur * S.SR); x = x[:N]
    env = np.ones(N, np.float32)
    fi, fo = int(1.5 * S.SR), int(3.0 * S.SR)
    env[:fi] = np.linspace(0, 1, fi); env[-fo:] = np.linspace(1, 0, fo)
    x = x * env[:, None]
    pk = float(np.max(np.abs(x))) or 1.0
    return (x / pk * 0.7).astype(np.float32)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dur", type=float, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--mood", default="elegy", choices=sorted(MOODS))
    ap.add_argument("--bar", type=float, default=5.0, help="seconds per chord")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    x = build(a.dur, a.mood, a.bar, a.seed)
    sf.write(a.out, x, S.SR)
    print(f"score: {a.out} ({a.dur:.1f} s, {a.mood}); credits (CC0, thanks only): {S.credits(INST)}")


if __name__ == "__main__":
    main()
