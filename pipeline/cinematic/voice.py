"""Narration takes for a history film: one WAV per take (section) in <project>/audio/takes/, ready for split_takes.py.

Usage (repo root):  lib/.venv/bin/python -I pipeline/cinematic/voice.py <project> [--voice en-GB-RyanNeural] [--quote-voice en-GB-SoniaNeural]
Primary: Microsoft edge-tts (free, online, natural). Lines with "quote": true in script.json use --quote-voice (a letter or
diary read in a second voice). If edge-tts fails for a line after 8 tries, that line falls back to offline Kokoro
(lib/core/tts/tts.py; bm_george for narration, bf_emma for quotes), so the run never stops on the voice.
Each take = its lines joined with 0.75 s of silence (split_takes.py --gap 0.22 --take-gap 0.45 cuts them back apart).
Voice rotation for variety (by day of month): even -> en-GB-RyanNeural, odd -> en-US-AndrewNeural (quotes: en-GB-SoniaNeural).
"""
import argparse
import asyncio
import datetime
import json
import os
import pathlib
import shutil
import subprocess
import sys

REPO = pathlib.Path(__file__).resolve().parents[2]
FF = shutil.which("ffmpeg") or "/root/ffbin/ffmpeg"


def edge(text, voice, out, rate):
    import edge_tts

    async def go():
        for k in range(8):
            try:
                c = edge_tts.Communicate(text, voice, rate=rate, pitch="-2Hz", proxy=os.environ.get("HTTPS_PROXY"))
                await c.save(str(out))
                if out.exists() and out.stat().st_size > 2000:
                    return True
            except Exception as e:                                   # network hiccup: back off and retry
                print(f"  edge-tts retry {k + 1}: {e}")
            await asyncio.sleep(2 + 2 * k)
        return False
    return asyncio.run(go())


def kokoro(text, voice, out_wav, tmp):
    spec = tmp / "kokoro_line.json"
    spec.write_text(json.dumps([{"id": "k", "text": text, "voice": voice, "speed": 0.95}]))
    subprocess.run([str(REPO / "lib/.venv/bin/python"), str(REPO / "lib/core/tts/tts.py"), str(spec), str(tmp / "kokoro")], check=True)
    subprocess.run([FF, "-y", "-v", "error", "-i", str(tmp / "kokoro" / "k.wav"), "-ar", "48000", "-ac", "1", str(out_wav)], check=True)


def main():
    day = datetime.date.today().day
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--voice", default="en-GB-RyanNeural" if day % 2 == 0 else "en-US-AndrewNeural")
    ap.add_argument("--quote-voice", default="en-GB-SoniaNeural")
    ap.add_argument("--rate", default="-3%")
    ap.add_argument("--fresh", action="store_true", help="re-synthesise lines already on disk")
    ap.add_argument("--cast", action="store_true", help="realistic voices: <project>/cast.json + pipeline/voice/say.py (see pipeline/voice/README.md)")
    a = ap.parse_args()
    proj = pathlib.Path(a.project).resolve()
    s = json.loads((proj / "script.json").read_text())
    td = proj / "audio" / "takes"; td.mkdir(parents=True, exist_ok=True)
    tmp = proj / "audio" / "tmp"; tmp.mkdir(parents=True, exist_ok=True)
    sil = tmp / "sil.wav"
    subprocess.run([FF, "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.75", str(sil)], check=True)
    used = set()
    if a.cast:                                                        # whole passages with the cast's voices; a failure falls back to edge-tts below
        lines = [{"id": f"{ln['id']:02d}", "v": "q" if ln.get("quote") else "n", "gap": 0.3, "text": ln["spoken"], "mood": ln.get("mood"), "take": k == 0}
                 for t in s["takes"] for k, ln in enumerate(t["lines"])]
        (proj / "lines.json").write_text(json.dumps(lines))
        ok = subprocess.run([os.environ.get("VOICE_PY", "/root/voices/venv/bin/python"), str(REPO / "pipeline/voice/say.py"), str(proj)]).returncode == 0
        a.cast = ok
        if ok: used.add("cast " + (proj / "cast.json").read_text().strip())
    for t in s["takes"]:
        parts = []
        for ln in t["lines"]:
            q = bool(ln.get("quote"))
            mp, wv = tmp / f"{ln['id']:02d}.mp3", tmp / f"{ln['id']:02d}.wav"
            key = tmp / f"{ln['id']:02d}.key"   # cache key: the spoken text and the voice, so an edited line is re-voiced
            want = json.dumps([ln["spoken"], a.quote_voice if q else a.voice, a.rate])
            if a.cast:
                subprocess.run([FF, "-y", "-v", "error", "-i", str(proj / "voice" / f"{ln['id']:02d}.wav"), "-ar", "48000", "-ac", "1", str(wv)], check=True)
                key.unlink(missing_ok=True); parts.append(wv); continue
            if a.fresh or not wv.exists() or not key.exists() or key.read_text() != want:
                if edge(ln["spoken"], a.quote_voice if q else a.voice, mp, a.rate):
                    subprocess.run([FF, "-y", "-v", "error", "-i", str(mp), "-ar", "48000", "-ac", "1", str(wv)], check=True)
                    used.add("edge-tts " + (a.quote_voice if q else a.voice))
                else:
                    print(f"  line {ln['id']}: edge-tts unavailable, using offline Kokoro")
                    kokoro(ln["spoken"], "bf_emma" if q else "bm_george", wv, tmp)
                    used.add("kokoro " + ("bf_emma" if q else "bm_george"))
                key.write_text(want)
            else:
                used.add(("edge-tts " + (a.quote_voice if q else a.voice)) + " (cached)")
            parts.append(wv)
        lst = tmp / "list.txt"
        lst.write_text("".join(f"file '{p}'\nfile '{sil}'\n" for p in parts))
        subprocess.run([FF, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "pcm_s16le",
                        str(td / f"{t['take']}.wav")], check=True)
        print("take", t["take"], f"({len(parts)} lines)")
    (proj / "audio" / "voices_used.txt").write_text("\n".join(sorted(used)) + "\n")
    print("voices:", ", ".join(sorted(used)) or "(cached lines)")


if __name__ == "__main__":
    sys.exit(main())
