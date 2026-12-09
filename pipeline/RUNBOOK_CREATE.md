# Daily creator runbook (part 1 of the single daily routine, unattended)

> DEFAULT = FULL RUN, END TO END: build and stage the videos, then CONTINUE IN THE SAME SESSION with RUNBOOK_PUBLISH.md and post them. Staging is only an intermediate step, never the end of a normal run. Stop after staging ONLY if the routine prompt literally says `MODE=create-only`; that flag exists solely for one-off debugging and must never appear in the daily routine prompt.


Goal: from the It's My Notebook blog RSS, pick 2 NEW posts, make one 9:16 video for each (length set by the content, never over 90 s, every video useful to the viewer; see section 3), stage them for publishing.
When both videos are staged, continue in the SAME session with RUNBOOK_PUBLISH.md, which posts them and deletes them. You never post anything in this runbook.

## 0. Inputs and state
- RSS: https://itsmynotebook.com/blog/rss.xml  (items: title, link, description, pubDate)
- State: `state/posted.json` on the `main` branch of pmyashsagar/TempFiles = list of source slugs already staged or posted. Never reuse a slug.
- NEW means: `pubDate` is AFTER `state/posted.json` -> `_last_run` (ISO timestamp), and the slug is not already a key in state. Never treat the whole feed as candidates (it holds ~25 old items). If `_last_run` is missing, use the `pubDate` of the newest slug already in state.
- Record EVERY blog you considered, not only the ones you build: add each non-chosen new slug as `{"status": "considered", "date": "<today>"}` so it is never picked again. Chosen ones become `staged`, then `posted`. At the end of the run set `_last_run` to the newest `pubDate` seen in the feed (not the wall-clock time), so a post published during the run is caught next time.
- If there are no new posts, stop quietly (no videos, no notification).
- Pick the 2 best NEW posts (not in state). Prefer: variety of topic/style between the two, posts with a story or concrete steps, newest first. Skip pure product-comparison pages if a story/how-to exists.
- Read the full article (curl the page, strip tags). EVERY fact in the video must come from the article. No invented numbers, dates or quotes.

## 0b. LEARN FROM INSIGHTS (do this BEFORE picking posts; ~5 minutes; never blocks the run)
Zernio exposes per-post analytics. Use them so every run improves on the last.
1. Pull: `mcp__Zernio__analytics_get_analytics` (platform=instagram, then youtube; from_date = 60 days ago; limit 40, view summary; page through). Only use posts that are at least 36 hours old (data lags). Ignore Stories and posts without `videoDurationSeconds`.
2. Per post record in `state/insights.json` (key = platformPostId): platform, publishedAt, slug (match by the blog URL inside the caption/description or via state/posted.json), style (from state), duration s, views, reach, likes, comments, shares, saves, `igReelsAvgWatchTime` (ms, Instagram), `reelsSkipRate` (Instagram, %), `completionRate`, follows, profileViews, websiteClicks. Derived: watch_ratio = igReelsAvgWatchTime/1000/duration; engagement = (likes+comments+shares+saves)/max(reach,1).
3. Compare WITHIN a platform only, by one variable at a time: style (cut-paper / sketchnote / other), topic type (story / how-to / comparison), duration bucket (<90 s, 90-105 s, >105 s), hook type (question / surprising fact / statement), caption length, number of hashtags, publish hour. A pattern counts only if each side has n >= 5 posts AND the gap is large (>= 30% relative on reach, watch_ratio or engagement). Below that, record it as "watching", NOT as a rule.
4. Write the result to `pipeline/LEARNINGS.md` (keep it under 40 lines): "Confirmed (n, evidence)", "Watching", "Changes applied" with dates. Commit it with the state update.
5. APPLY learnings only as soft preferences: which blog to pick when two are otherwise equal, hook wording, length inside 90-120 s, scene pacing, caption format, hashtag count, CTA wording. NEVER let a learning override the HARD RULES (section 4), the facts-only rule, or the brand cues. Change at most TWO things per run, and log each change in LEARNINGS.md so its effect can be read next time.
6. Length (owner rule 2026-12-09, replaces the SHORT/STANDARD experiment): length follows the content, never over 90 s, and every video must give the viewer something they can use. Still record the length bucket in meta.json (`"experiment": "duration=<35-50|50-70|70-90>"`) so insights can keep comparing lengths, but never pad or cut a video to hit a bucket.
7. If Zernio analytics are unavailable or the numbers are all ~0 (early days: very few views), skip applying anything, still record the data, and continue.
8. Also fold in the quality signals you can see. Most important: `reelsSkipRate` (lower is better) and `igReelsAvgWatchTime`, then shares per reach. Baseline 2026-12-05: avg watch 5-8 s, skip ~60%. Goal: skip < 45%, avg watch >= 12 s, shares >= 2 per 100 reach. Compare `hook_type` once n >= 5 per type.

## 1. Environment (fresh container every run)
1. Library: it is VENDORED in this repository under `lib/` (no other repository needs to be attached). `cd lib && npm install && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt -r requirements-voice.txt -r requirements-music.txt`. Then download the big files: `sh tools/fetch.sh voice` (Kokoro TTS model) and, for the score, `.venv/bin/python core/audio/sampler.py --need <your mix.py>` (it fetches the sample libraries it needs). If a download is blocked by the network policy, stop and send the push notification naming the blocked host. Set `LIB=<repo>/lib`.
2. ffmpeg 7+: the system has 6.x. `uv venv /root/ffmpeg7/.venv && uv pip install --python /root/ffmpeg7/.venv/bin/python imageio-ffmpeg`, symlink the binary (imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-*) to /root/ffbin/ffmpeg and `export PATH=/root/ffbin:$PATH`.
3. Instruments (about 1.1 GB, once per run): `cd $LIB && .venv/bin/python core/audio/sampler.py --need <your mix.py>`.
4. Fonts (GitHub raw is blocked; use the Google Fonts CSS API with &text=, woff2): Kalam 700 -> fonts/kalam700.woff2, Patrick Hand -> fonts/patrickhand.woff2, Caveat 600 -> fonts/caveat600.woff2. Request the CSS with `curl -s -G` and a generic browser User-Agent, `--data-urlencode "family=Kalam:wght@700"` and `--data-urlencode "text=<ASCII 32-126 plus ≈·×→’>"`, take the first https URL from the CSS and download it.
5. Hugging Face is blocked: there is NO speech-to-text check. Caption times are estimated (cues.mjs).
6. Engine files for this pipeline: `pipeline/engine/` in this repo (partA sketchnote engine, partI icon library, partD cut-paper scene blocks + the Pepys scenes as a worked example, partE renderer/transitions, mix.py, timeline.mjs, cues.mjs, glyphs.json). Copy to a project folder `<slug>/` and assemble: `cat partA.js partI.js partD.js partE.js > index.html` (replace partD's scenes with your own).

## 2. Choose the STYLE from the content (this is part of the job)
FIRST, the ROUTE (owner decision 2026-12-09). Two kinds of articles, two routes:
- HISTORY (a person, an event, an era, old letters or diaries, the history of journaling or letter writing) -> the CINEMATIC route:
  follow `pipeline/cinematic/HISTORY_ROUTE.md` end to end (real Wikimedia photos, animated maps and cut-paper people when no right
  photo exists, script written with the ig-reel method, notebook subtitles, CC0 string score, It's My Notebook end card). It then
  rejoins this runbook at section 5 (compress, QA, cover, carousel, meta, stage). Length and value as in section 3 (length
  follows the content, never over 90 s, always a takeaway the viewer can use). If the cinematic render fails twice, fall back to CUT-PAPER NIGHT below.
- JOURNALING (how-to, prompts, lists, comparisons, the practice itself) -> the existing lemo-opuscar route below (sections 2-3b).
If both picked articles are history, both use the cinematic route (vary the look: `wall` / `slate` / `paper`, and the score mood).
Read the article, then choose. Do not default to one style.
- Story / history / biography (a person, an event, a diary): CUT-PAPER NIGHT (partD blocks: skyGrad, stars, moon, skyline, houses, flameDraw, embers, persSil, candleDraw, pepysBust, windows). Dramatic light, warm glow, each scene its own full frame, burn transition between scenes. Then finish with a short NOTEBOOK (sketchnote) section for "what you can do" + brand call to action.
- How-to / prompts / lists / steps / checklists (journaling prompts, gratitude letter structure, end-of-year review): SKETCHNOTE on the brand's dotted cream paper (partA engine + partI icons: ribbon, rows with icons, checklists, sticker, big numbers). Warm mustard accent.
- Comparison (X vs Y, myths vs research, privacy guide): two-column SKETCHNOTE or an engraving/diagram look; use icons and ticks/crosses, one idea per scene.
- Other lemo-opuscar styles are available in $LIB/styles/*/STYLE.md; you may choose one if it fits the content better (read its STYLE.md first; write your own treatment before reading its demo).
Brand cues (always): cream paper #FAF4E6, warm ink #302A24, mustard #F1BF4E, tomato #E57255, teal #4B8F7E, lilac; handwriting fonts Kalam / Patrick Hand / Caveat; dotted grid; end card with "It's My Notebook" and itsmynotebook.com. Colours beyond these are welcome when the story needs them (fire, night, etc.).

## 3. Script and scenes (rewritten 2026-11-30 for retention; Instagram data showed ~62% skip and ~5 s average watch on 98 s videos)
- LENGTH AND VALUE (owner rule 2026-12-09): length follows the content, usually 50-85 s, NEVER above 90 s (keeps Facebook video/Reel eligibility). "The content should be well written and it should help users to get some value out of it": every video ends with something the viewer can do tonight (steps, prompts or a habit from the article), and every line must either move the story or give value. History films follow pipeline/cinematic/HISTORY_ROUTE.md section 2 for the script. Warm but brisk voice (Kokoro voices as below), gaps between lines 0.4-0.6 s (GAP=0.5 for timeline.mjs). End card <= 4 s.
- HOOK (the whole game): the FIRST spoken sentence is the payoff or the most surprising fact, <= 12 words, starting at t <= 0.4 s (no 1 s leading silence: set the l01 gap to 0.3). The first frame must already show the most interesting picture of the story or a finished big title; never an empty page. The big on-screen hook text must be fully visible by 1.2 s (write it fast, <= 0.8 s, or pop it in).
- PACE: a new visual beat (scene change, new object drawn, zoom push, highlight) at least every 3-4 s; scenes of 6-10 s must contain at least two beats. Cut scene count up, scene length down.
- CAPTIONS: bigger and faster. Subtitle slip font 66 px (partE), <= 34 characters per line, 2 lines max, phrase length <= 3 s. Keep it in the existing safe area (bottom slip, above the Instagram UI zone).
- STRUCTURE: hook -> context in one line -> 2-3 concrete beats (story beats or steps) -> one takeaway -> brand line + site. Cut anything that is not a beat. Facts only from the article.
- CTA for saves/shares: the last spoken line before the brand line asks for ONE action: "Save this for tonight" (how-to) or "Send this to a friend who journals" (story). Wording may vary but always one ask.
- LOOP ENDING: the last line echoes the opening words so the video replays seamlessly; the second-to-last line is the payoff/twist (put a 0.5 s gap before it). Plant an open loop in the first 10 s ("...and the reason is in the last line") and pay it off at the end. Do not recap.
- VOICE VARIETY (free, Kokoro; added 2026-12-05 because every video used the same voice at the same speed): narrator rotates by date so the feed does not sound identical: even day-of-month -> video 1 `af_heart`, video 2 `bf_emma`; odd day -> video 1 `am_michael`, video 2 `af_nicole` (check `k.get_voices()`; if one is missing use `af_heart`). Per-line `speed` in lines.json follows the story: hook 1.0, setup 0.95, build-up 1.0-1.05, twist/payoff 0.85, CTA 0.92. Quotes from a diary or letter go in a SECOND voice (the other gender of the pair) at speed 0.9, so quote and narration differ. Write for the ear: short sentences, a question every ~15 s, commas and full stops where the voice should breathe. Never read a whole video at one flat speed.
- Record `"hook_type": "surprise"|"question"|"stakes"|"contrast"` in meta.json (for the insights loop).
- timeline.mjs -> timeline.json; cues.mjs -> cues.json (hand-split into caption phrases).
- Plan each scene as: title strip (y 130-400), picture (y 420-1320), caption slip below (y ~1500-1670).

## 3b. ANIMATION VARIETY (so no two videos or scenes feel the same)
- Engine transitions (partE): `burn` (fire/night stories), `push` (old page slides up), `ink` (a circle opens in a mustard ring), `zoom` (old page flies past). By default they cycle per scene (TR_CYCLE); set `scene.tr` explicitly where the story needs it (burn only for fire/night/danger; ink for a reveal/answer; zoom for a time jump; push for the next step in a how-to). Do NOT use the same transition twice in a row. Every scene also gets a slow camera push-in (`scene.push`, default 0.04; 0 for scenes with a big drawn-out figure). If rendering fails with the new transitions set `window.VARIETY=false` and `window.PUSH_IN=false` at the top of the page script (burn only) and say so in the notification.
- Alternate the STYLE (section 2) from the previous run's: read `state/posted.json`; do not use the same style for video 1 as the last video of the previous run. Vary scene composition too (hero picture, split, big number, checklist, quote slip, timeline strip) instead of one layout repeated.
- At least one scene per video must have motion that is not just drawing-on (an object moving across the frame, a counter, a page turning, a pen underlining a key word). Let the word being spoken pop in the caption (mustard highlight, estimated from cues).

## 4. HARD RULES from the owner (feedback already given; violating these fails QA)
1. Text: captions are the ONLY running text. No label plates/boxes that repeat what the caption says. Titles are 1 short line that does not repeat the caption. On-screen text is limited to graphics (big numbers, checklists, a year on a book, brand name/URL). Hide the caption when the same words are already big on screen (the opening question).
2. Layout: nothing overlaps. Labels never sit on drawings. Nothing from the previous scene shows in the next scene (each scene is a clean frame; transitions are the burn/page effect).
3. Sound: the VOICE must be clear. No fire crackle or loud effects. Pen/paper sounds only as a very faint texture (<= 0.2x), one soft whoosh per scene change. Music about 10 dB under the voice. Master -14 LUFS.
4. Quality: professional, tidy alignment, every element placed deliberately.
5. Facts only from the article; no claims about the product beyond what the site says (private, encrypted in the browser with your own passphrase, no AI).

## 5. Build and QA
- Cinematic (history) films: build per `pipeline/cinematic/HISTORY_ROUTE.md` sections 1-6; their master is `out/master.mp4`. Everything from COMPRESS on is the same for both routes, EXCEPT compression: history films use `pipeline/cinematic/compress_cinematic.sh` (up to 25 MB, SSIM >= 0.985; owner decision 2026-12-09) instead of `pipeline/compress.sh`, and the staged `video.mp4` may then be up to 25 MB.
- Render: `node $LIB/core/render/events.mjs <slug>`, `python mix.py`, `node $LIB/core/render/video.mjs <slug> --fps 30 --workers 3 --size 1080x1920 --out <slug>/out/video.mp4`, `sh $LIB/core/render/mux.sh out/video.mp4 out/mix.wav master.mp4 30 0`.
- COMPRESS (mandatory, after the master passes QA): `pipeline/compress.sh master.mp4 video.mp4` makes the file to stage. It keeps full 1080x1920, re-encodes with x264 (slow, animation tune) and a 128k voice track, and accepts only a result that is <= 9.5 MB with SSIM >= 0.985 versus the master (typical: 8-9.3 MB, was 22-24 MB). If it exits non-zero, do not stage (notify). The staged `video.mp4` is the COMPRESSED file; keep the master out of the repo. Then re-check the compressed file: duration within 0.5 s of the master, 1080x1920, loudness still -14.5..-13.5 LUFS.
- COVER (mandatory, one per video): `pipeline/cover/make_cover.mjs` builds a 1080x1920 JPEG on the brand's cream dotted paper: small tag line, a big Kalam hook (max 3 lines of 18 characters, one key phrase highlighted in mustard), a taped "photo" of the video's own artwork, and the brand line. Example: `pipeline/cover/example_vindolanda.jpg`.
  1. Pick the frame: from the QA contact sheet choose a time when the scene's PICTURE is finished and is the most recognisable image of the story (a person, object or place, not an empty scene, not a closing/CTA scene). `ffmpeg -ss <t> -i master.mp4 -frames:v 1 frame.png` (full 1080x1920 frame).
  2. Choose the crop: the picture area is y 420..1320 by default; tighten with `--crop y0,y1` so no title strip, caption slip or half-cut object enters the picture (look at the result).
  3. Hook text: not a copy of the caption or the video's first line; a curiosity or promise in plain words that reads at 110 px wide (e.g. "A birthday invite|that lasted|2,000 years"); `--highlight` = the 1-3 words that carry the hook; `--tag` = topic label in capitals.
  4. Run: `node pipeline/cover/make_cover.mjs --frame frame.png --hook "..|..|.." --highlight ".." --tag ".." --crop 400,1290 --out cover.jpg` (needs `require('playwright')`, preinstalled; fetches Kalam/Patrick Hand from Google Fonts). The script checks the safe band (all content inside y 240..1680, the Instagram 3:4 grid crop), overlaps and line width, and exits non-zero with PROBLEMS if any fail: fix and re-run.
  5. LOOK at cover.jpg (Read the image): no overlaps, no cropped objects, text readable, art relevant. Also view it at 216x384 to confirm it reads small. If it fails twice, stage without a cover (`"cover": null`) and say so in the notification; never block the video on the cover.
- QA (all must pass, else do not stage): contact sheet of stills every ~8 s and at every scene start/mid: no overlapping text/drawings, no cropped text, no label-in-drawing; readcheck OK; `blackdetect` only at transitions; loudness within -14.5..-13.5 LUFS; duration never over 90 s and fitting the content (no padding); voice clearly audible over everything else.
- Fix and re-render once if QA fails; if it still fails, do not stage.

## 6. Stage for publishing
For each video: branch `v-YYYYMMDD-<slug>` (no slash) in pmyashsagar/TempFiles containing ONLY `video.mp4` (the compressed 1080x1920 file: under 9.5 MB, or under 25 MB for a cinematic history film), `cover.jpg` (see COVER) and `meta.json` and `meta.json`:
```
{ "slug": "...", "source_url": "https://itsmynotebook.com/blog/...", "order": 1 | 2, "cover": "cover.jpg",
  "instagram_caption": "<=700 chars. Line 1 = hook with the topic search keywords. 2-4 short lines of value. One ask (Save this / Send this to a friend). Link line: https://itsmynotebook.com. Blank line, then 3-5 specific hashtags (no more)",
  "facebook_title": "...", "facebook_description": "caption text + https://itsmynotebook.com + article link + hashtags",
  "youtube": { "title": "starts with the search phrase people type (e.g. How to start a journal), <=70 chars, then #Shorts", "description": "...article link, then https://itsmynotebook.com...hashtags", "tags": ["..."], "category": "EDUCATION", "ai_generated": true },
  "experiment": "duration=<35-50|50-70|70-90>", "hook_type": "...", "qa": { "passed": true, "notes": "..." } }
```
LINK RULE (owner, 2026-12-09): every caption and description (Instagram reel caption, carousel caption, Facebook description, YouTube description) contains the full link `https://itsmynotebook.com` on its own line, e.g. "More at https://itsmynotebook.com". Keep the article link too where the format already has one. A meta.json without it fails QA.
order 1 = first video, order 2 = second video. Push the branches (this needs the TempFiles repository attached to the routine with push access; if git push is refused, stop, email/notify the owner and do not post). Update `state/posted.json` on main with both slugs (status "staged"). Do NOT keep videos on main.
If you only manage to make one good video, stage and post one; never post a video that failed QA.

## 6b. INSTAGRAM CAROUSEL (added 2026-11-30; updated: ONE carousel for EVERY chosen article, so two per run; Instagram only)
Carousels earn saves and shares, which drive reach more than reels do. Make one carousel for each chosen article (story posts too: use the story's key beats plus the lesson/steps to try). Not a re-telling of the video: pick the 4-6 most useful points from the same article.
1. Write `slides.json` (spec in the header of `pipeline/carousel/make_carousel.mjs`): cover (kicker + hook title, one highlighted word) -> 3-5 step slides (head <= 28 chars, body <= 38 words, facts only from the article) -> cta slide ("Save this|for tonight", one line about itsmynotebook.com, private and encrypted). 5-7 slides total, never more than 10.
2. `node pipeline/carousel/make_carousel.mjs --spec slides.json --out slides/`. It exits non-zero with PROBLEMS on overflow; fix and re-run. LOOK at the slides (contact sheet): no clipped text, readable at phone size.
3. Put `slides/01.jpg ... NN.jpg` in the branch of the video made from the SAME article, and add to its meta.json: `"carousel": {"slides": ["slides/01.jpg", ...], "caption": "<hook line with keywords; 2-4 short lines; 'Save this' ask; link line: https://itsmynotebook.com; blank line; 3-5 hashtags>"}`. If the carousel fails QA twice, skip it (`"carousel": null`) and mention it in the notification; never block the videos on it.

## 7. If anything fails
Do not stage a video that failed QA. If the Gmail connector is available in this session, email the account owner (use the Gmail profile address) a short note saying what failed; otherwise write the failure to `state/last_error.txt` on main. Never post anything from this runbook.
