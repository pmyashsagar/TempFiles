# midcentury (READY since 2026-12-24)
1950s printed cartoon in the brand colours: colour a few px off a broken ink line, held bodies, moving hands and faces, sunburst grounds.
Best for: a story with a person in it, humour, then a "do this tonight" list. First film: parson-woodforde-diary (72 s).

| File | Use |
|---|---|
| `cast.js` | brand palette, `bust()` (faces: eye dot/wide/closed/happy/squeeze, mouth smile/grin/flat/grim/sing), `parson`, `parsonWalk`, `limb`, family / choir / old men |
| `example_film.js` | the whole first film. Reuse the helpers (page + quill writing on the spoken word, table, food, bunting, year sign, church, choir, captions, iris and wipe). Write NEW scenes for a new story, never reshoot these |
| voice | `pipeline/voice/say.py` with lines.json (a `mood` on every line) and cast.json; see `example_lines.json`, `example_cast.json`. `tts.py` (Microsoft voices) is only the fallback |
| `retime.py` | after the voice: writes the card times of plan.json from timeline.json. Adapt its line ids to your script |
| `mix.py` | jazz trio + foley. The cue times and the choir belong to the first film: rewrite the cue list for yours |
| `sheet.sh` | `LIB=.. sh sheet.sh a 0 2.5 ...` -> contact sheet st_a/sheet.png |

Build: copy these files to `<slug>/` (example_film.js -> film.js as a start), the style engine `engine/toon.js` (kept here, MIT) to `<slug>/engine/`, fonts kalam700, caveat600, bricolage800 to `<slug>/fonts/`.
Render 1080x1920 with `video.mjs` (2150 frames in 2 min on 4 workers), mux, then the Remotion plan with `"look": "ink"` on every card.
Learned: captions end at the scene cut; nothing rises through the caption area (start at y >= 2300); the first film still used a Remotion `hook` card; since 2026-12-24 the title belongs in the first scene itself, finished on frame 0, so take `hook` out of the plan; end on the first picture so the video loops.
