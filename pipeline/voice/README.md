# Voice candidates (2026-12-24, NOT in the daily run yet: the owner is choosing)
Made with Qwen3-TTS 1.7B VoiceDesign (Apache-2.0, free, commercial use allowed; one of the engines inside the Voicebox app). Fully synthetic: described in words, no real person was copied.
- `narrator-woman`, `narrator-man`, `quote-old-parson` (.flac): the reference takes. The model invents a new voice on every call, so a fixed narrator must be cloned from its reference file with `Qwen/Qwen3-TTS-12Hz-1.7B-Base` (not tested yet).
- `design_recipe.json` + `qwen_say.py`: the descriptions and the script (`pip install qwen-tts torch torchaudio soundfile`; run in a folder that has `m/<model>` and `o/`).
- Download with `HF_HUB_DISABLE_XET=1` (hosts huggingface.co and us.aws.cdn.hf.co). On 4 CPUs: about 4-5 s of work per second of speech.
- Check every take with Whisper: Chatterbox Turbo dropped a word ("Ouch") in the test; the Qwen takes were word-perfect.
