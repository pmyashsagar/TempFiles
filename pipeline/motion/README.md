# Motion graphics with Remotion (brand cards over any style)

Remotion 4.0.551, free licence (individuals and companies of up to 3 people; the owner works alone, confirmed 2026-12-24). No account, no download of a browser: it uses the preinstalled Chromium.
Setup once per run: `cd pipeline/motion && npm install` (about 15 s; not committed).
Use: `node pipeline/motion/motion.mjs plan.json <in.mp4> <out.mp4>` (about 60 s for three cards). Example: `example_plan.json`. Test on stills first: `try_cards.mjs`.

| card | what it does | props |
|---|---|---|
| `hook` | taped paper title, readable on frame 0, mustard highlight sweeps under the key words, flies up | lines[], mark, tag, top, sec |
| `steps` | paper slides up, each step springs in and its tick draws itself | title, items[] (max 4, up to 18 characters each), at[] (seconds when each is spoken), top, sec |
| `number` | dial fills while the number counts | from, to, unit, note, top, sec |
| `end` | shared end card: notebook, It's My Notebook, itsmynotebook.com | line, sec (until the film ends, usually 5-10) |

Rules
- Every film: `end`, plus 0-2 of `steps` / `number`, only where the words need a graphic. The `hook` card only if the first scene has no title of its own (normally it has). No more: the drawn style is the star.
- ORDER: `pipeline/finish_film.sh` runs it at the right moment. Audio is copied untouched. The cover is never part of the video.
- `at` and `t` come from timeline.json (the spoken word). While a card is up, the engine's captions must not repeat its words: leave those phrases out of cues.json.
- A card covers y ~440-1150; with `top: 215`, three steps with `subs` reach down to y ~945. Put it over a calm moment: no title, face or key drawing behind it (plan that scene as background only).
- With a `hook` card the film itself draws no title in y 200-700 for those seconds.
- Do not draw a second end card or the same steps in the film itself.
- New card types are welcome (a chart, a calendar filling, a timeline): add a component to src/cards.jsx and an entry in src/Root.jsx, same colours and fonts, and keep it in the repository.
- If Remotion fails twice, draw the steps and end card in the engine as before and say so in the notification.

Since 2026-12-24: every card takes `"look": "ink"` (solid ink line, flat shadow) to match drawn styles; `steps` takes `subs` (a small example under each item) and shows empty circles until each item lands; `number` takes `speed` (14 = slow count, 60 = quick); `end` with `look: "ink"` is a card at the top, so the film can show its opening picture below it and loop.
