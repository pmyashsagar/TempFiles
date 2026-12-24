# Voices
Realistic narration with Qwen3-TTS 1.7B (Apache-2.0: free, commercial use allowed), the model family inside the Voicebox app (code reviewed 2026-12-24, app itself not used).
| File | What |
|---|---|
| `voices.json` | the voices to rank: who, energy, world, fits, avoid. `ready` = fixed voice that follows a mood; `design` = made from a description, for quote characters (small differences from take to take); `clone` = one of our own invented narrators, kept the same by its reference file |
| `setup.sh` | installs everything into `/root/voices` |
| `say.py` | lines.json (id, v, gap, text, mood) + cast.json -> voice/*.wav, timeline.json (time of every word), voice/report.txt |
| `align.py` | finds when each script word is spoken; a swallowed word gets a score near 0 |
| `hear.py` | prints what a listener hears next to the script |
| `steady.py` | how much the narrator's pitch moves from line to line |
| `check_sync.py` | measures caption times against the sound of the FINISHED video |
`narrator-woman` and `narrator-man` are invented voices; no real person was copied. Never add a recording of a real person.
