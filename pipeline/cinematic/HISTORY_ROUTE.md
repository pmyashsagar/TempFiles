# History route: cinematic film (owner decision 2026-12-09)

Every HISTORY article (a person, an event, an era, old letters or diaries, the history of journaling or letter writing) is made
as a CINEMATIC FILM with the vendored cinematic-film skill in this folder: one continuous camera move over one dark board of
real archive photos, a map with routes, recreated letters, big numbers and type, every hit landing on the narrator's word.
Journaling how-to / prompts / comparison articles keep the existing lemo-opuscar route (RUNBOOK_CREATE.md sections 2-3).
The owner's reference film is "This photo should not exist" (Christmas truce 1914, 2026-12-09): real IWM photos, the Western
Front map, a recreated letter with highlights, the It's My Notebook end card, notebook subtitles and a quiet string score.

Everything below is free. Folder: `C=<repo>/pipeline/cinematic`; scripts in `$C/scripts` (read `$C/SKILL.md` and
`$C/references/film.md` once per run: they are the skill's own instructions). Project folder: `/root/films/<slug>/`.
Keep all intermediate files out of the repository.

## 1. Environment (adds to RUNBOOK_CREATE section 1; ~2 minutes)
```
apt-get install -y libegl1 libgl1 >/dev/null            # skia needs them
python3 -m venv /root/cine && /root/cine/bin/pip install -q skia-python numpy pillow scipy
export PATH=/root/ffbin:$PATH                            # ffmpeg 7 from RUNBOOK_CREATE section 1
bash $C/new_film.sh /root/films/<slug>                   # fonts (Bebas, Homemade Apple, Kalam, Patrick Hand) + local world map
```
The lemo library from section 1 is still needed: `lib/.venv` (edge-tts, Kokoro fallback, the CC0 string samples for the score).
Run every cinematic script as `/root/cine/bin/python $C/scripts/<script>.py --project /root/films/<slug> ...`.
The scripts are a patched copy of github.com/Moh4696/cinematic-skill (MIT, see `$C/LICENSE`); the patches are noted at the top of each changed file.

## 2. Script: well written, and useful (owner rule 2026-12-09; ig-reel method)
Owner: "keep the video length < 90 s but the content should be well written and it should help users to get some value out
of it." So length follows the content (usually 50-85 s, about 130-220 spoken words), NEVER over 90 s, and every film must
leave the viewer with something they can use tonight. A story with no takeaway fails QA, however good it looks.
1. Read the whole article. Note (a) the ONE specific true thing that makes the hook (a name, a date, a number, a line someone
   wrote) and (b) the VALUE: the practical lesson or steps the article gives (most history posts end with "what you can take
   from it" / "try this tonight"). Every fact and every step must be in the article.
2. Write THREE hooks with different formulas (surprising fact, "this should not exist", time collapse, cost/stakes, nobody tells
   you, a question), each spoken line 5-12 words. Score each 0-2 on: length, specificity (names/numbers), stakes, payload in the
   first 3 words, speaks to the viewer. Keep the best (>= 7/10) and write all three with scores in `beats.md`.
3. Shape (about 55% story, 35% value, 10% close):
   HOOK 0-3.5 s, SEPARATE FROM THE STORY (owner feedback 2026-12-10, after the lighthouse film: "the hook got dissolved in the
   story itself ... it seemed like the story has already started. That's why it is not getting any traction"):
   - The first spoken line is a PROMISE TO THE VIEWER, not the first event of the story. It names the topic in plain search
     words and what the viewer gets, and speaks to "you": "Here's a diary method from 1939 that you can start tonight."
     "This lighthouse keeper's three-line log is the easiest journal you'll ever keep." NEVER open on a story sentence
     ("The sea took her house." / "In 1856, ..."): that reads as if the video started without you.
   - On screen from FRAME 1: a `HookCard` (extras.py), 2 lines of <= 4 words in Kalam, the payoff line on the mustard bar
     ("1939 diary method" / "start it tonight"), size ~400 at zoom ~1 so it fills ~85% of the width, in the upper third
     (y 230-900 px of the frame). `film.fade_in = 0.0` and every item in the first shot already on screen at t=0 (t_in < 0):
     frame 1 is the thumbnail many viewers decide on. The card leaves at E(1)+0.2, before the story starts.
   - Line 2 is the STAKE (why it matters: the number, the cost, the result). The story starts on line 3 with a clear marker:
     a date or place card ("AUGUST 1939", "JANUARY 1856") and a camera move to a new cluster, so the viewer sees the switch.
   - Owner-approved reference (2026-12-10): `pipeline/cinematic/examples/mass-observation-diary` (scene.py lines for HOOK + STAKE). Copy its pattern.
   - Hook test (QA, must pass): watch only the first 2 s MUTED. Do you know (a) the topic and (b) what you will get by
     watching? Then watch with sound: does the first sentence sound like the video talking to you, not like a story in the
     middle? Both yes, or rewrite.
   - Record the three scored hooks in script.json "hook_options" and the winner's formula in meta "hook_type".
   -> STAKE by 7 s (why the viewer should care) -> STORY, one idea per line,
   a new picture or move every line (no line over 4 s) -> THE LESSON in one plain line (what this person's habit teaches) ->
   TRY THIS: 2-3 concrete steps from the article, one line each, shown on a `StepsCard` (extras.py) that ticks each step on
   its spoken word -> ONE ASK ("Save this for tonight" when there are steps; "Send this to ...") -> LOOP line echoing a hook word.
4. Writing quality, check every line before recording:
   - Read it aloud: it must sound like a person talking to a friend. Contractions, short sentences, one breath per line.
   - Each line must either move the story or give value. Cut anything that only sounds nice.
   - Specific over general: "what you ate, who you spoke to, what the weather did" beats "write about your day".
   - No em dashes, no stock phrases ("in a world", "let's dive in", "little did", "a testament to", "timeless").
   - No recap of what was just said. No intro, no greeting.
   - Numbers in `spoken` as words. A quote from a real letter or diary goes on its own line with `"quote": true` (second voice).
   - The value test: after watching, could a viewer do one thing differently tonight? If not, rewrite steps 3-4.
5. Brand: the steps lead naturally to writing today; the end card shows It's My Notebook + itsmynotebook.com (spoken only in the
   ask line, and only if it fits).
Write `script.json` (takes -> lines with id, text, spoken, hero, typed, optional quote), then `make_beats.py`; fix every lint warning.

## 3. Pictures: real first, animated fallback
1. `photos.json` + `fetch_commons.py search|category|get` (patched: 1280 px thumbnails via upload.wikimedia.org, Retry-After
   back-off, 8 s between files, resumes where it stopped). Search 2-4 queries per beat. Only PD / CC0 / CC BY / CC BY-SA files.
2. CHECK EACH PHOTO against the story before using it: the date, place and people must match (example: a 1914 story cannot use a
   photo with steel helmets, which came in 1916). Look at it (Read the image). Wrong or doubtful -> do not use it.
3. If no right photo exists for a beat (or Wikimedia keeps refusing with 429 after the retries), DO NOT STOP: build that beat from
   `extras.py` instead: `Figure`/`Crowd` (animated cut-paper people: soldiers with cap/pickel/helmet, a writer at a desk, a walker
   with a lantern, a waving figure), `GeoMap` + `Route`/`PolyRoute`/`XMarker` (animated maps), `Glow` (lanterns, candles),
   `PaperDoc` (a letter recreation, labelled RECREATION, quoting only real words), `BigText`/`Counter` (dates, numbers).
   A whole film without a single photo is acceptable (maps + people + documents), but never use a photo of the wrong thing.
   Never present a drawn figure as a real person's likeness.
4. Maps: `map.json` with `"source": "data/countries-50m.json", "object": "countries"` (local file; the CDN is blocked), then
   `make_map.py`, then `prep_assets.py` (grade `bw` for archive photos).

## 4. Voice
Since 2026-12-24: rank and cast the voices as in RUNBOOK_CREATE section 3 VOICE, write `cast.json` ({"n": "...", "q": "..."}) in the project, give each line in script.json a `mood`, and add `--cast` to the command below (needs `sh pipeline/voice/setup.sh design`). Without `--cast`, or if it fails: `--voice en-US-AvaMultilingualNeural --quote-voice en-US-BrianMultilingualNeural --rate +0%`.
`lib/.venv/bin/python -I $C/voice.py /root/films/<slug> --cast` (fallback without `--cast`:
the Microsoft voices above; any line they cannot do falls back to offline Kokoro automatically). Then
`split_takes.py --gap 0.22 --take-gap 0.45` and `build_narration.py --lead 0.3` (the first word must start by 0.4 s; the default lead is 0.9 s). Listen-check: every line `split_takes.py` flags must be fixed. Then ALWAYS `/root/voices/venv/bin/python pipeline/voice/word_times.py /root/films/<slug>`: it writes the real time of every word, so captions and hits follow the voice instead of an estimate.

## 5. Scene (scene.py)
Start from a reference: `$C/examples/christmas-truce-1914/scene.py` (owner-approved, 84 s, real photos) or `$C/examples/mass-observation-diary/scene.py` (38 s SHORT, one photo plus cut-paper people, map, recreated page; the dry run). Rules on top of the skill's:
- Vertical 1080x1920: a frame sees 3840/zoom world px across and 6827/zoom down. Keep heroes in y 230..1420 of the frame (the
  bottom 26% is the subtitle band, the right 230 px is Instagram's button column).
- `film = Film(doc.duration, fps=30, look="wall")` (or `slate`/`paper`); grain is OFF in this copy (it cannot survive compression).
- One hero per line, hits on the spoken word (`doc.W(line, "word")`), at least one photo, map or person per line, a camera move
  every line. At least: one map beat with a route or front line, one document/letter beat with highlights, one big number or date.
- End: `BrandCard(0, END_Y, W(last, "<word>") - 0.2, cta="<one short ask>")` from `extras.py`, camera zoom ~1.2 on it for the last
  2-3 s. No other end text.
- Lessons from the 2026-12-09 dry run (mass-observation-diary), each one an empty or broken frame that probes caught:
  * A line under ~1.5 s needs a HOLD key: `shot(E(n) + 0.1, <same place>)`, or the camera is already gliding to the next
    cluster and the hero is off frame.
  * Put consecutive clusters next to each other (left/right of the map, not far below it). A long move over bare board
    shows an empty dark frame for half a second.
  * Map labels: short names (BARROW, not BARROW-IN-FURNESS), on the side with open sea, and frame the camera so the whole
    label is inside x 60..860 of the 1080 frame.
  * Titles that sit above a hero need `t_out`, or they hang at the top edge of the next shots.
  * Never sweep back across the whole board for the payoff line: the move takes ~1.5 s of blur and the payoff is lost.
    Repeat the key number or title NEXT to the last hero instead, and put the BrandCard just below it (~4000 world px).
  * Check the contact sheet of the FINISHED master every 3 s (`fps=1/3`), not only the per-line probes: the moves
    between lines are where the empty frames hide.
  * A Wikimedia file whose licence does not fit its author (e.g. "CC0" credited to a newspaper) is doubtful: skip it and use
    a `Figure` for that person.
- Probe every line: `render.py --probe <one t per line, plus the gaps between lines> --size 540x960` and LOOK at every still (skill self-review list).
  Fix: cut-off labels, text on text, dark-on-dark, empty frames, a spotlight left behind.

## 6. Sound, render, subtitles
```
render.py --cues ; build_sfx.py
lib/.venv/bin/python $C/score.py --dur <total_duration from audio/timing.json> --out /root/films/<slug>/audio/score.wav --mood elegy
mix_soundtrack.py --music audio/score.wav --music-db 1 --music-eq-dip 3 --lufs -14 --stems
render.py --size 1080x1920 --crf 12 --out out/film.mp4 --audio audio/mix.m4a   # ~4 min for 60 s on 3 workers; CRF 12 = near-lossless source
burn_captions.py --video out/film.mp4 --audio audio/mix.m4a --style notebook --crf 14 --out out/master.mp4
fetch_commons.py credits                                                           # credits.md
```
credits.md lists every entry in photos.json: delete the rows of photos you dropped from the scene before using it.
Never credit a photo the film does not show.
Score moods: `elegy` (war, loss, letters home), `warm` (love letters, diaries, inventors), `tense` (crime, disasters). Check: music
stem (`audio/mix_music.wav`) about 10 dB under the narration (ebur128), master -14 LUFS.
Subtitles are the notebook style: cream dotted slip, washi tape, Patrick Hand, mustard swipe on the spoken word. They are the only
running text, as in the hard rules.

## 7. Then the normal pipeline (RUNBOOK_CREATE section 5 onwards, unchanged)
MAKE THE COVER FIRST (make_cover.mjs, below), THEN FINISH WITH `pipeline/finish_hq.sh --cover cover.jpg out/master.mp4 video.mp4`
(the cover becomes frame 0, see RUNBOOK_CREATE 5 FINISH; owner decision 2026-12-10: no quality loss; this
replaces compress_cinematic.sh). It only remuxes the CRF-14 master for fast start when it is under 95 MB (typical 35-60 MB for
60-90 s) and re-encodes at CRF 15-21 only if it is larger; if it exits 1, do not stage. Then QA contact sheet,
cover with `make_cover.mjs` (frame = the hero photo, map or page at its best moment, from out/film.mp4 which has no subtitles; a tall hero such as a page must be cropped to a band about 600 px high, e.g. `--crop 560,1200`, or the card hits the brand line), carousel, meta.json, stage.
In meta.json add `"style": "cinematic"` and `"credits"`: the short credit line(s) from credits.md; append to the YouTube and Facebook
descriptions one line `Photos: <short credits> via Wikimedia Commons` (Instagram: only if the caption stays <= 700 characters).
If the cinematic render fails twice, make the video with the existing cut-paper route instead and say so in the notification.
