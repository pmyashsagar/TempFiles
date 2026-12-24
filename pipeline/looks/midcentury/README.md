# midcentury (READY since 2026-12-24)
1950s printed cartoon in the brand colours: colour a few px off a broken ink line, held bodies, moving hands and faces, sunburst grounds.
Best for: a story with a person in it, humour, then a "do this tonight" list. First film: parson-woodforde-diary (72 s).

| File | Use |
|---|---|
| `cast.js` | brand palette, `bust()` (faces: eye dot/wide/closed/happy/squeeze, mouth smile/grin/flat/grim/sing), `parson`, `parsonWalk`, `limb`, family / choir / old men |
| `example_film.js` | the whole first film. Reuse the helpers (page + quill writing on the spoken word, table, food, bunting, year sign, church, choir, captions, iris and wipe). Write NEW scenes for a new story, never reshoot these |
| `tts.py` | lines.json -> voice/*.wav + timeline.json with a time for every word (free Microsoft voices). If the voice service fails: Kokoro + `engine/timeline_gen.mjs` |
| `mix.py` | jazz trio + foley. The cue times and the choir belong to the first film: rewrite the cue list for yours |
| `sheet.sh` | `LIB=.. sh sheet.sh a 0 2.5 ...` -> contact sheet st_a/sheet.png |

Build: copy these files to `<slug>/` (example_film.js -> film.js as a start), the style engine `toon.js` from the library (`$STYLES/styles/midcentury-toon/demo/engine/toon.js`, MIT) to `<slug>/engine/`, fonts kalam700, caveat600, bricolage800 to `<slug>/fonts/`.
Render 1080x1920 with `video.mjs` (2150 frames in 2 min on 4 workers), mux, then the Remotion plan with `"look": "ink"` on every card.
Learned: captions end at the scene cut; nothing rises through the caption area (start at y >= 2300); keep y 215-700 calm under the hook card; end on the first picture so the video loops.
