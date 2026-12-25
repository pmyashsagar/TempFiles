# The four extra looks (own code, plain Canvas 2D, 1080x1920; free, offline, no image generator)

| Look (`meta.style`) | Module | Best for | Signature move |
|---|---|---|---|
| `lightbox` | lightbox.js | night, winter, home, letters, evening pages | layers of cut card, windows light up one by one, the camera glides in to one lit window |
| `riso` | riso.js | daily life, work, travel, energy, humour, lists with momentum | ink plates arrive one after another, a figure moves through a scrolling world, big printed type |
| `watercolor` | watercolor.js | seasons, nature, gratitude, looking back, calm rituals | things paint themselves in, then change with time (blossom, green, gold, falling) |
| `oneline` | oneline.js | people, letters, memory, "then and now", a day or life as a thread | one ink line never lifts; the camera follows the pen, then pulls back: it was one picture |

Ideas (grammar only) come from the Lemo-Opuscar styles Paper-cut Lightbox, Risograph Print, Watercolor Brush and One-line Drawing.

## How to use one
1. Write your scenes in `work/<slug>/film.js`; `pipeline/sheet.sh` and `finish_film.sh` build the page and copy the looks in. `looks/example_scenes.js` is a tested example (all four looks, captions, transitions).
2. In `buildScenes()`: build heavy things once (paper, sheets, sprites, one `press()`), then `scene(id, a, b, 'look', t => ...)` with the engine's `ctx`. `scene()` returns nothing: set `SCN[i].push = 0` and `SCN[i].tr` afterwards.
3. The API of each module is in its first comment lines. Read its `demo()` to see how the pieces combine, then write NEW drawings for the article. Never ship a demo scene (the town window, the letter carrier, the year tree, the two houses).
4. Everything is a pure function of `t` (no Math.random, no state between frames): frames render in parallel.

## Rules learned while building them (check every one on the stills)
- The hero sits in y 420-1430. The caption slip covers y ~1480-1670: nothing important there.
- Frame 0 is never an empty page: start animations at a negative time so something is already drawn.
- Ideas for depth: 6-10 different scenes per film in the SAME look, not one long scene; every scene has a moving subject and a camera or light change.
- lightbox: back layers light, front layers almost black; keep strips of text off the moon and lamps; large windows get a weak glow (a strong one turns the wall yellow-green).
- riso: three inks only; at most two plates in one area and at most one of them a tint; no halftone dots of tomato on skin; flying objects never cross the headline.
- watercolor: washes multiply, but dense leaves/petals must be drawn normally (multiplied they turn black); keep the canopy below the title.
- oneline: one accent colour once; test the whole path at the final wide view first; keep the pen inside the frame (the camera averages +-0.2 s); connectors must follow natural lines.
- Narration, captions, music, cover, end card and QA are exactly as in RUNBOOK_CREATE (the steps there win over this page).
- oneline, whole film: `example_oneline/` (one-line-a-day-journal, 77 s, rehearsal 2026-12-24; helpers to reuse: legs per spoken line, camera keys, words written on the spoken word, strip text that shrinks to fit). New story = new paths, never these drawings. Learned: paper strength .4 (full strength looks grubby); fade the old title before the camera moves; no page text behind a card; hold the final pull-back about 2 s.
- Remotion cards: `number` unit at most 7 characters ("minutes") or it touches the ring.
- Every scene is a finished place (owner, 2026-12-24: "feels unconstructed/unfinished"): a coloured wall, a table line, light; never a drawing alone on empty paper. `example_oneline/film.js` shows it: `hook()` = the full opening scene with title, label and page; `tints` = one wall colour per item; plain paper only for the final pull-back. The Remotion `hook` card is not used on films whose opening scene has its own title.
- cut-paper, whole film: `example/standard/film.js` (approved by the owner 2026-12-25). Learned there: hands hold a page from its edges with the arms behind it; the table is drawn over the body (`b` = where the body ends); warm light goes behind the person, never over the face; nothing (a pencil, a card) covers a label or a head.
