# Daily run, steps 1-9: make the videos (rewritten clean 2026-12-24)
Ten steps, in this order. Each has a GATE. Do not start a step before the gate of the step before it is passed. Step 10 is RUNBOOK_PUBLISH.md, in the same session. This page and the pages it names are the only rules. LEARNINGS.md and STYLE_NOTES.md are logs: never take rules from them. Never ask questions; nobody is there.
**If the routine prompt says something else, this page wins** (an older prompt speaks of refreshing LEARNINGS.md from analytics first, a "section 0b", and 30-45 s videos for low scores: all dropped by the owner on 2026-12-24).

**What it is for (owner):** "I want to create great great quality videos which adds value to the viewers so that they engage with it and at the same time it brings users to the platform itsmynotebook.com." In doubt: quality first, then value, then visits.

## THE SEVEN RULES (owner, 2026-12-25). Every video, every day. Check the finished film against them one by one; they win over every detail below.
1. STRAIGHT TO THE POINT: every line has to earn its place, no filler, no time limit.
2. EASY TO FOLLOW: a strong hook, a clear start, and one line explaining why before any story begins.
3. REAL VALUE: something the viewer can use the same day.
4. ONLY TRUE CLAIMS: just the features that are really on the site (`pipeline/site/features.json`).
5. LEADS TO ITSMYNOTEBOOK.COM: in the voice, on the end card and in every caption.
6. LOOK AND SOUND: one style per video, one narrator, a second voice only when a real person in the story speaks as "I". The cover is always a separate image.
7. EVERY DAY THERE ARE NEW BLOGS: ONE video from that day's posts, no matter what. Reels and stories, no carousels.
   **VIDEOS PER DAY = 1** (owner, 2026-12-27: "reduce my reel number from 2 to 1 for now temporarily"; before: 2). It wins over the routine prompt, which still says "Two videos". Only the owner sets it back to 2.

**THE STANDARD (owner, 2026-12-25: "I loved this one"):** `pipeline/example/standard/`, the habit tracker reel, 58 s: SCRIPT.md, sheet.jpg (whole film), frame0_and_cover.jpg, meta.json, and how it was made: film.js, lines.json, retime.py. Look at the pictures and the script before step 2, and again next to your own contact sheet at step 6. Yours must be as good: ONE idea for the whole film, a hook that gives something and leaves a question, three clear parts, an example that proves the hook, a page worth a screenshot, the first room again at the end with the work done. The same person in finished rooms, a thing that visibly changes (the book shrinks, the light turns on), small jokes. Match the quality, never the pictures, the person, the hook or the style: each story gets its own. Helpers in film.js (paper shapes, person, table, clock, window) may be reused in new drawings.

**Always**
- Free tools only. Firecrawl is off. Films are made only with Lemo Opuscar and Remotion.
- Facts only from the article.
- ATTENTION IS THE MOST PRECIOUS THING (owner, 2026-12-25): "Even if we get 10 viewers it should be worth their time." Every line, scene and pause earns its place or goes. NO time limit, neither shortest nor longest: "if the script can be completed in 20 seconds also its okay and worth", and long enough that the viewer really understands it. The four questions for every script: is it STRAIGHT to the point, does it ENGAGE, does it give VALUE they can use, does it lead them to itsmynotebook.com?
- NOTHING FALSE ABOUT THE SITE (owner, 2026-12-25: "these are fake claims ... Nothing of this sort is there on itsmynotebook.com"; videos had promised a 7-day starter and first lines for kids). What is on the site = the features in `pipeline/site/features.json` (the owner's own list), nothing else; read its `does_not_exist` and `never_say` too. MARKET THE FEATURE, NOT THE PLAN (owner, 2026-12-25: "I want to market my features and not plans ... so that people can click and try the product"): no free, no price, no plan in the voice, on screen or in the posts. End with the invitation: "Try the habit tracker at It's My Notebook dot com." A list, plan, template or example that stands in a blog article is NOT on the site: use it in the video, never promise it there. The site line, end card line and post line are copied word for word from that file; the checker refuses anything else, also with `--best`.
- No copied real voice. No other creator's work.
- One video on every day with new posts (VIDEOS PER DAY, rule 7): never none, never a second one. All the time goes into making that one great. (Set to 2: finish video 1 up to its last gate before drawing video 2.)
- A gate that fails: fix it, once more, then take the backup in the table at the end.
- NO MISSED DAY (owner, 2026-12-24: "i want great videos yes but I also want the posting consistency"): every day with new posts gets at least one video. If none passes all gates after the backups, take the best one, repair what a viewer would notice, and run `check_run.mjs work/<slug> video --best`: it lets matters of taste go, never a broken film, wrong texts, a voice that does not match, or a film that opens on the cover. Say in the report which gates it missed. A made-up fact is never let through.
- One folder per film, OUTSIDE the repository's tracked files: `work/<slug>/` (ignored by git).

## Start (every run is a new machine)
1. `sh pipeline/voice/setup.sh design clone > /root/voices.log 2>&1 &` first of all; it takes 4-5 minutes and ends with VOICES READY.
2. `sh pipeline/preflight.sh`: what is missing has a backup below.
3. `cd lib && npm install && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt -r requirements-voice.txt -r requirements-music.txt`.
4. `. pipeline/env.sh` at the start of EVERY command (it sets LIB and PATH; settings are lost between commands).
5. ffmpeg 7: `uv venv /root/ffmpeg7/.venv && uv pip install --python /root/ffmpeg7/.venv/bin/python imageio-ffmpeg`, link its binary (imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-*) to /root/ffbin/ffmpeg.
6. `node pipeline/site/check_features.mjs`: a feature that is GONE is not named today.
7. `cd pipeline/motion && npm install`; `cd $LIB && .venv/bin/python core/audio/sampler.py --need <repo>/pipeline/engine/mix_gen.py` (instruments, 1.1 GB, once).

Time: about 45 minutes a video. A gate stops the next step's RESULT, not useful waiting time: draw scenes while the voice records, write cover and texts while the film renders.

Slow jobs: `setsid nohup ... > x.log 2>&1 < /dev/null &`, then poll the log. After a restart continue from the first missing file, never from zero.

## OWN LEARNINGS (owner, 2026-12-27: "keep in mind the video style, voice overs etc used, they can also help in learnings which one works and which doesnt")
Read `state/learnings.md` once at the start. Only its CONFIRMED lines may change anything, and only this much: in the ranking of styles (step 3) and narrators (step 4), +1 for what is confirmed better and -1 for what is confirmed worse; for hooks, it breaks a tie. A hint changes nothing. It never chooses the topic, never beats what fits the article, never overrules the seven rules or the "not used lately" rule: styles and voices keep changing, or there is nothing to learn from. Watch time and "did not skip" count more than views.

## 1. Choose the blog
- Feed: https://itsmynotebook.com/blog/rss.xml. State: `state/posted.json` on main. NEW = `pubDate` after `_last_run` and slug not in state. ONLY these (normally 4), never older posts. None new: stop quietly.
- Read every new article in full. Score each 0-2 on: MOMENT (a feeling, person or scene, not a keyword or tool), TONIGHT (doable tonight in 10 minutes), BRIDGE (the next step is naturally to write on itsmynotebook.com), HOOK (promise in 6 plain words), SEND (someone would send it to a person).
- Take the highest (set to 2: the two highest, different in feeling). The next-best is only the backup if the first fails; it is not posted as well. Under 7 is still made, with its single most human or useful angle, and may be shorter. Gear, security, backup and app-comparison posts only when nothing scores higher.
- Every article looked at goes into state: `considered`, or `staged` and later `posted`. At the end `_last_run` = the newest `pubDate` seen.

GATE: scores of all new posts written in `meta.qa.pick`; `meta.qa.feature` = the ONE feature of features.json that fits this story best (thanks: gratitude; habits: habit_tracker; short on time: one_line or timer; nothing fits: private or free_words). Free or writer does not matter, the best fit wins.

## 2. Write the script with ig-reel
- Search phrase first: `pipeline/seo/KEYWORDS.md` and `node pipeline/seo/suggest.mjs "phrase one" "phrase two"` give `meta.seo` {main, topic, also, spoken}. Read `pipeline/seo/WHAT_WORKS.md`.
- Then `pipeline/script/IG_REEL.md`, from top to bottom. ig-reel writes the entire script, then the CUT pass takes out every line the viewer would not miss.

GATE: `node pipeline/check_run.mjs work/<slug> script` says SCRIPT OK, and the stranger test.

## 3. Choose the style
- `sh pipeline/styles/get_library.sh`, then `pipeline/styles/STYLE_MENU.md`: rank at least FIVE styles for this article (its "How to choose"). Rank 1 is used. Not a candidate: a style of the last 5 POSTED videos (tests do not count), or of today's other video. A close cousin (cut-paper night and `lightbox`) gets FRESH 0.
- One style for the whole film. READY styles: pipeline/looks/README.md, looks/midcentury/README.md.

GATE: `meta.style_rank` = [{"style","score","why"}], five or more; `meta.style` = the highest.

## 4. Choose the voice
- Score every narrator in `pipeline/voice/voices.json` 0-5 on feeling, world, topic, fresh (5 = not in the last 5 posted videos, 3 = not in the last 2, 0 = the last one). Highest wins; Aiden wins a tie. Today's two films get two different narrators unless one wins both by 3 points.
- ONE narrator carries the film. Lists, instructions and made-up sample lines ("Soup on the stove") are always the narrator.
- FIRST PERSON = SECOND VOICE (owner, 2026-12-24: "there used to be 2 narrators sometimes, when it had something to do with 1st person, then the narrator changed and it made sense"). When a real person in the story speaks or writes as "I" (their diary, their letter), a second voice that fits them (age, sex, time, place) reads those words, and the narrator tells the rest. The same person always has the same voice. Few and long passages: at most 6 changes in the film. New character: `"kind": "design"` in voices.json; if they speak more than once, save the first good take as `pipeline/voice/quote-<name>.flac` and make the entry `"kind": "clone"` with `ref` and `ref_text`. Never copy a real recording.
- Ask once: is there a SOUND inside this story that would make it more engaging? The choir that sang badly was right. Test: does the scene lose its point without it?
- Each extra voice has its reason in `meta.extra_voices` {"q": "who speaks as I, and where"}.

GATE: `meta.voice_rank` = [{"voice","score","why"}]; `meta.voice` = the highest; `cast.json` {"n": it}; moods written (step 5); `node pipeline/check_run.mjs work/<slug> cast` says CAST OK.

## 5. Record the voice
- `mood` in lines.json is the acting direction. How-to or list film: ONE mood text on every line, 3-5 long takes (`"take": 1` on the first line of each section). Story film: the mood may turn where the story turns (3-6 times, each for several lines), never line by line.
- `/root/voices/venv/bin/python pipeline/voice/say.py work/<slug>` (about 5-6 s of work per second of speech). Too long? Cut words, never speed it up.
- `pipeline/voice/hear.py work/<slug>` prints what is heard next to the script. The hook, the start line and the last line must be perfect. A slurred word: `"seed": 3` (another number) on the first line of that take, run say.py again. So give the hook, the start line and the last lines their own short takes. Slurred twice: change that word in SCRIPT.md and lines.json (same meaning), pass the script gate again.
- `pipeline/voice/steady.py work/<slug>`: how-to films under 6 semitones of range (this number counts, not the pitch range say.py prints).

GATE: report has no failed take; hook, start and last line heard right; steady.

## 6. Make the film in Lemo Opuscar
- Colours: cream #FAF4E6, ink #302A24, mustard #F1BF4E, tomato #E57255, teal #4B8F7E, lilac #B9A5D6. Fonts Kalam, Caveat, Patrick Hand (`pipeline/engine/fonts/`). A notebook, page, pen or letter in at least one scene.
- FRAME 0 IS THE HOOK SCENE, FINISHED: place, objects, light, background and the title are all there and fill the screen; only small things move. The title uses the hook's words. Never the cover, a bare card or an empty page.
- EVERY SCENE IS A FINISHED PLACE: wall, ground, light. Never a lone drawing on empty paper. Something new every 3-4 s; one scene moves in a way that is not drawing-on.
- Show the START: a visible hand-over (the 1 lifts off the list and becomes the heading; the camera walks into the first place).
- Captions are the only running text; hide them while the same words are big on screen. Titles short. Nothing overlaps; labels never on drawings; nothing of the last scene stays. Hero y 420-1430, captions y 1480-1670, no text above y 230.
- All times come from `timeline.json` (the spoken word), never typed in.
- Copy the parts, not the pictures: `pipeline/looks/example_oneline/` (hook scene, one wall colour per item, hand-over) and `pipeline/looks/midcentury/example_*` (the owner's "Best Best!" story film). New story = new drawings.
- `bash pipeline/sheet.sh work/<slug> a 0 2.5 6 ...` builds the page from `film.js` (looks, fonts and captions are copied in) and makes a contact sheet at those seconds: `st_a/sheet.png`.
- Draw 3 stills first (over 1200 ms a frame: simplify or next style), then a contact sheet of every scene BEFORE the full render, and LOOK at it.

GATE: contact sheet looked at, frame 0 looked at small: would a stranger know what they get? Notes in `meta.qa.looked`.

## 7. Add the Remotion graphics and finish
- `plan.json`: `end` always, plus `steps` / `number` only where the words need a graphic (0-2) (pipeline/motion/README.md), `"look": "ink"` for drawn styles. No Remotion `hook` card when the first scene has its own title (it should). No second end card in the film. Write `retime.py` (example: looks/example_oneline/retime.py): it makes plan.json from timeline.json.
- BEFORE the full render: `node pipeline/motion/try_cards.mjs work/<slug>` lays every card on its scene (30 s). Look: does a card cut a face, title or handwriting? A wrong card found later costs 8 minutes.
- Words on a card or big on screen: `"caption": false` on that line in lines.json, also after recording. One word that is a title ("Lighter.") goes on its own line for this.
- `bash pipeline/finish_film.sh work/<slug>` does the rest in order: card times, captions, subtitles, render, music and pen sounds, mix, Remotion, full-quality file, sync and loudness checks. It continues where it stopped.
- Voice clear above everything; music about 10 dB under it; one soft whoosh per scene; no crackle. A story sound may lead for a moment; stop the music for the most important line.

GATE: it ends with FILM OK; one frame of every card looked at.

## 8. Cover and texts
- COVER: a SEPARATE image, never a frame of the video. It goes to Instagram, YouTube and the Story with the post. `node pipeline/cover/make_cover.mjs --frame frame.png --hook "..|..|.." --highlight ".." --tag ".." --crop 400,1290 --out cover.jpg`, from the most recognisable finished picture of the film (not frame 0, not the end). Hook of at most 3 lines of 18 characters. Look at it full size and at 216x384.
- TEXTS: three different posts, `pipeline/seo/PLATFORMS.md` open: Instagram to be sent, YouTube to be found, Facebook to be shared. Every text has https://itsmynotebook.com and says what waits there.
- meta.json: copy the shape of `pipeline/example/meta.json`.

GATE: `node pipeline/check_run.mjs work/<slug> video` says ALL GATES OK (it runs the search check too and only then writes `qa.passed`).

## 9. Store on GitHub
- Branch `v-YYYYMMDD-<slug>` (no slash) with only video.mp4, cover.jpg, captions.srt, meta.json. Push. State on main: `staged`, with `seo.main`, scores, and always these, in the same words every day, for the learnings: `style` (its library name), `voice` (narrator's name, then ` + <quote voice>` only if there is one), `hook_type` (one of: stakes, question, surprise, contrast, steal, do not), `topic_type` (moment, utility, story, practice), `length_s`. No videos on main.

GATE: the raw links of all three files answer 200, the video with its full size. Then step 10: RUNBOOK_PUBLISH.md.

## When something breaks (the videos still go out)
| Part | 1st | 2nd | 3rd |
|---|---|---|---|
| Script | ig-reel skill | IG_REEL.md by hand | - |
| Style | rank 1 | best-ranked READY style | `sketchnote` |
| Voice | say.py | looks/midcentury/tts.py | Kokoro `af_heart` |
| Remotion card | motion.mjs | drawn in the film | end card only |
| Cover | make_cover.mjs | another frame, shorter hook | none, say so |
| Video fails a gate twice | next-best of today's posts | a simple READY style, shorter | best of the day with `--best` |
Kokoro and tts.py give no word times: then set `meta.no_subtitles` to the reason and say so in the report.
