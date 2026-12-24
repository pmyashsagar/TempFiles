# Style menu: all 99 Lemo-Opuscar styles, sorted for It's My Notebook (2026-12-24)

Get the guides and demo code each run: `sh pipeline/styles/get_library.sh` (prints STYLES=<path>). They stay outside this repository: the guides may be read and followed for our own films, not republished. Demo CODE is MIT and may be adapted (keep its notice in the project folder); demo stories, music, voices, characters and logos are never reused.
"ms" = measured time per 1080x1920 frame on the daily machine (4 CPUs, no GPU). A 60 s film is 1,800 frames over 3 workers: 1000 ms = about 10 minutes.

## A. Fits the brand (choose here first)
| Style folder | ms | Good for |
|---|---|---|
| READY `lightbox` (from paper-lantern) | 130 | night, winter, home, letters |
| READY `riso` (from risograph) | 130 | daily life, work, travel, energy |
| READY `watercolor` | 130 | seasons, gratitude, looking back |
| READY `oneline` (from one-line) | 130 | people, letters, memory |
| READY `sketchnote` | 150 | how-to, steps, checklists, comparisons |
| READY `cut-paper` (own) | 130 | dramatic stories, fire, storm, candlelight |
| midcentury-toon (READY: looks/midcentury) | 120 | friendly how-to, stories with a person and humour, with a presenter, habits, myths |
| stick-explainer | 80 | relationships, small everyday scenes, humour |
| instruction-manual | 110 | "how to" in numbered pictures, fun rules |
| rubber-hose | 130 | playful objects with faces, procrastination, morning coffee |
| isometric-picture-book | 100 | rooms, homes, a day in a place, many people |
| silkscreen-poster | 140 | travel journals, places, new year, big views |
| marker-paper | 180 | quick ideas, prompts, one question |
| halftone-dossier | 150 | "case file" on a habit, a mystery, a real letter |
| whiteboard | 250 | plain explanations |
| ipad-sketch | 250 | step-by-step processes |
| urban-sketch | 400 | travel, cities, a walk, cafes |
| papercut-red (recolour: tomato + mustard on cream) | 500 | celebrations, family, new year |
| gilded-illumination (teal + mustard) | 500 | old books, treasured letters, quotes |
| woodcut | 500 | history, craft, winter, proverbs |
| engraving | 150-800 | nature notes, old journals, objects in detail |
| crayon-book | 950 | childhood, parents and babies, bedtime |
| crayon-world | 850 | childhood, growth, gardens (3D) |
| stained-glass | 1000 | wonder, faith, light, one symbol per scene |
Not measured as shipped (their demos need extra files); allowed for a careful build, test speed on 3 stills first: chalkboard, colored-pencil, pen-plotter, vintage-collage, paper-popup, shadow-puppet, firefly-pointillism.
Too slow here: impasto (3300), memphis-diorama (2300), paper-lantern original (13000; use `lightbox`).

## B. Only when the topic asks for it (not measured: test 3 stills first, drop it above 1200 ms)
- Print and type: ukiyoe, ink-wash, printed-long-take, pop-art, art-deco, swiss-motion, bauhaus-shapes, pictogram-motion, silhouette-rhythm, spy-titles, double-exposure, scratch-film
- How things work, notebooks and pens taken apart: blueprint, iso-infographic, teardown, hardcore-info, assembly-line-diagram, precise-mechanism, briefing-board, flat-space-explainer
- Games and nostalgia: pixel-rpg, hd-2d, microgame, game-show, brick-toy, cel-anime-80s, silent-film
- Screens, digital journaling: desktop-flythrough, spreadsheet, one-bit-dither, ascii-crt, neon-tubes
- Numbers, maps, places: dataviz, data-physical, transit-map, map-explainer, white-model, pip-simulation, flow-field, archive-lighttable, lowpoly-island, tilt-shift

## C. Do not use
- Need an image generator we do not have: text-flash-cuts, comic-history, manga-panels
- Need real footage of the subject: caption-news, newsreel, countdown, city-symphony, visual-investigation, kino-montage, telestrator, news-package
- Wrong mood or someone else's mark for a private, warm journal: living-screencast, backrooms, dark-keynote, hologram-hud, glass-product, circuit-board, oscilloscope-math, satellite-briefing, lidar-survey, microscope, security-xray, dark-documentary, thermal-camera, scifi-toon

## How to choose (every video, step 3: after the script passed its gate, before any drawing)
1. Write the article's mood in one line and its main picture (a person, object or place).
2. RANK at least FIVE styles from A (or B when the topic asks for it) not used in the last 5 videos or by today's other video. Score each 0-2: MOOD fit, PICTURE (can this style draw the main picture beautifully?), FRESH (2 = never used, 1 = not in the last 14 days, 0 = recent), SAFE (2 = READY, 1 = measured, 0 = not measured). Rank 1 (the highest) is used, always; a tie goes to the better PICTURE, then the one used longest ago.
3. Put the ranking, scores and one-line reason in `meta.style_rank` (a list of {style, score, why}), the winner in `meta.style` (the READY name or the folder name).

## How to adapt a style to It's My Notebook (the style gives the technique, the brand gives the skin)
1. Read `$STYLES/<folder>/STYLE.md` (materials, motion, camera, pitfalls). Write your own treatment. Only then open its `demo/` for the drawing code you need.
2. COLOUR: map its palette to ours by role. Paper/background -> cream #FAF4E6 (night scenes: deep blue #101A44); darkest line -> ink #302A24; main accent -> mustard #F1BF4E; second -> tomato #E57255; third -> teal #4B8F7E; quiet -> lilac #B9A5D6. Keep the style's own contrast rules (how many colours, which layer is darkest).
3. TYPE: Kalam (titles), Caveat or Patrick Hand (notes, captions). A style may keep ONE of its own display fonts for the title when the lettering is the style (riso, woodcut, poster), from Google Fonts, OFL.
4. OBJECTS: at least one scene shows a notebook, page, pen or letter, drawn in that style.
5. FRAME: redraw for 1080x1920. Hero in y 420-1430, captions at y 1480-1670, never a cropped 16:9 scene.
6. CONSTANT in every film: our caption slip, voice, sound mix, cover, Remotion cards (pipeline/motion) and end card. That is what makes different styles look like one channel.
7. Use the daily engine (partE renderer via `scene()`), porting the style's drawing functions. If the style needs WebGL or its own renderer, use its page as the base and bring captions in from cues.json.
8. SPEED CHECK before building all scenes: 3 stills of the first finished scene. Above 1200 ms a frame: simplify, or take the next style on the shortlist.
