# Step 2: the script, written with ig-reel
The ig-reel skill writes the WHOLE script, not only the hook (owner, 2026-12-24: "Use that IG reel skill to write the script of the entire video because it writes good scripts"). Load `ig-reel:ig-reel` with the Skill tool if it is listed. If it is not, this page is the same method. Either way the owner's settings below win.
Method adapted from Jakeschincariol/instagram-agent-skill (MIT).

## Give it
The article's text, the one angle you chose, `seo.main` (the search phrase), the one site feature (`meta.qa.feature`, pipeline/site/features.json), and the settings below. It must not ask questions (nobody is there) and must not publish.

## Settings that replace the skill's own
| Skill says | We do |
|---|---|
| 15-45 s | Usually 50-85 s, never over 90 s. As long as it gives value; a thin article may be shorter, never padded. About 2 words a second with the pauses: 110-170 words, 175 at most (177 words became 88.5 s) |
| hook in 2 s | one sentence, done in 5-7 s, 16 words at most |
| voice.md, swipe.md | our voice, below; evidence in `pipeline/seo/WHAT_WORKS.md` |
| nothing below y 1440 | captions sit at y 1480-1670, all other text in y 230-1430 |

## Our voice
A warm friend at the kitchen table, talking to one person ("you"). Contractions, everyday words, short sentences (16 words at most), dry humour when the article has it. Never: em dashes, "in this video", greetings, hype, "unlock", "transform", "journey", lists of three adjectives. One idea per sentence.

## The shape
| When | Part | Rule |
|---|---|---|
| 0-6 s | HOOK | ONE sentence: something to use + a question left open. "Copy one of these five lines, and wait till you see what they turn into." Never the first event of the story |
| next 5-8 s | BRIDGE | a breath, a new scene, one or two short lines: who it is for, what it costs. "They're for the nights you don't know what to write in a journal." |
| then | START | say it out loud: "Let's start with number one." / "It begins in 1775, with..." The viewer must know the story has begun |
| middle | BODY | one idea per beat, a new picture every 3-4 s, a surprise or smile about every 10 s, a second small question near the middle. Items are named in full: "Number two. The small win." |
| near the end | PAYOFF | answers the hook with the hook's own words: "...they turn into a tiny film of your life" |
| last line | ASK + LOOP | one ask: the site line, WORD FOR WORD a `say` line of the feature in features.json (its own line, right after a sentence that makes it natural). The last sentence repeats a word of the hook: "Copy your first line tonight." |
The viewer can do one thing tonight. The full answer is in the video. Never hint at more prompts, questions, plans or templates on the site: they are not there.

## Do it in this order
1. THREE hooks from three different formulas (the steal, the loss, time collapse, nobody tells you, do not...). Each: spoken line + on-screen line.
2. SCORE each 0-2 on: length, specifics (numbers, names), stakes, useful words first, clear who it is for. The best must reach 7 of 10, else write new ones. On a tie: the one with something to do AND an open question.
3. WRITE the whole script on the winner. Say `seo.main` once, naturally, in the first 15 s or the takeaway.
4. TIME it: seconds per beat. Flag any beat over 4 s without a new picture.
5. HUMANIZE: read it aloud. Anything a friend would not say, rewrite.
6. FACTS: next to every number, name, date and quote, the sentence of the article it comes from. Not there = cut it.
7. STRANGER TEST: read only the first 20 s. Can you say what you get, and the moment it starts? Then read all of it: is it clear without the article?

## Write it down
`<film>/SCRIPT.md` with exactly these headings: `## Hooks` (three, scores, winner), `## Script` (every spoken line, in order), `## On-screen text` (time + text, 6 words at most each), `## Beats` (time, line, picture, movement), `## Facts`.
Then copy the lines unchanged into `lines.json` (ids l01, l02... and q01... for sample lines; `gap` .4-.6 s, .7-.8 before the bridge and the start). In `meta.json`: `qa.hooks` = [{"formula","spoken","screen","score","chosen":true on one}], `qa.start_line` = the id that starts the story, `qa.feature` = the id in features.json.
GATE: `node pipeline/check_run.mjs <film> script` says SCRIPT OK. Nothing is recorded or drawn before that.
