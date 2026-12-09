# Learnings from Zernio insights (maintained by the daily agent; read at the start of every run)

Last updated: 2026-12-09. Status: early. No Confirmed rule yet; the duration experiment continues.

## Confirmed (n >= 5 per side, gap >= 30%)
- none yet

## Watching (not rules)
- Instagram reels (n=4, all ~100-115 s): 2-3 reach each. Average watch time 22-43 s of 101-115 s (about 20-40% watched). One reel shows 100% skip rate on only 2 views (noise). Idea to test: a stronger first 2 seconds.
- YouTube Shorts: the older 57-58 s videos got 1-2 views, the 102-116 s videos got 0-6 views (noise at this size).
- All data so far is from day one of the series; reach is limited by account size, not by the videos.

- 2026-12-04 refresh (Instagram, since 10-05): reels from 12-01 to 12-03 (short-format era) show reach 102-238, skip rate 44-60%, avg watch 6.6-10.2 s, vs baseline ~100 reach, skip 62%, 5.6 s. Direction positive but n small and no duration field in analytics, so still NOT a rule. Carousels: reach 0-6 each, nothing to conclude.

- 2026-12-05 refresh (Instagram reels, 12-03/12-04): 36-37 s reels reach 23-145 (skip 60-70%, avg watch 6.4-6.8 s); 61 s reels reach 46-108 (skip 44-65%, avg watch 4.1-9.8 s). Watch_ratio ~18% short vs ~7-16% standard, but n=2 per bucket and reach differences are noise. Carousels reach 1-3. Not a rule.

- 2026-12-06 refresh (Instagram, 34 mature reels with duration): <=45 s n=10 reach 97, watch_ratio 0.15, skip 68%; 46-80 s n=15 reach 83, wr 0.12, skip 63%; >80 s n=9 reach 60, wr 0.13. No gap >= 30% on reach/watch_ratio (short vs standard: reach +17%, wr +25%). Experiment era (12-01..12-04): short n=4, standard n=4; best reels 5-minute-journal-prompts (66 s, reach 227, skip 46%, 7 saves) and one-line-a-day (43 s, reach 239). YouTube: views only (reach 0): 46-80 s avg 28 views vs <=45 s 18 (n 14/9), reach not reported, so watching.
- 2026-12-07 duration experiment, first full read (n=5 per side, posts >= 36 h, 12-01..12-05). Instagram: SHORT reach 109 avg, avg watch 7.2 s, skip 59%, eng 3.8%; STANDARD reach 131, avg watch 9.0 s, skip 50%, eng 3.2%. watch_ratio favours short (~0.19 vs ~0.14) only because the denominator is smaller; absolute watch, skip and reach favour standard (gaps 20-25%, under the bar). YouTube views: SHORT avg 4 vs STANDARD avg 22 (big gap). CONFOUNDED: every short so far was a story, every standard a how-to, so this may be topic, not length. Kept as Watching; experiment continues.
- 2026-12-07 hook/variety package (from 12-06): Leonardo reel skip 39.6%, memory jar 28.2% (best ever) but < 36 h old; re-read next run.

- 2026-12-08 duration read (Instagram reels >= 36 h, durations from YouTube videoDurationSeconds). SHORT (37-44 s) n=5: reach 111, avg watch 7.7 s, skip 56%; STANDARD (62-69 s) n=6: reach 129, avg watch 9.0 s, skip 47%. Reach/avg-watch gaps 16% (under bar). watch_ratio 0.19 vs 0.14 (+37%) only from the smaller denominator while absolute watch and skip favour standard: contradictory, NOT confirmed. YouTube views n=6/6: short avg 7 vs standard 20 (+170%); partly unconfounded now (one-line-a-day = how-to short, Van Gogh = story standard). Strongest lean so far: standard on YouTube. Re-read with n>=8.
- 2026-12-08 hook_type (young, n=2 each): surprise hooks Beatrix 13.5 s watch / 35% skip, Leonardo 10.2 s / 41%; stakes (memory jar) 9.3 s / 29%; contrast (weekly review) 8.1 s / 57%. Retention package from 12-06 looks better than baseline (skip 29-57% vs ~62%). Carousels still reach 1-8.
- Best time (Zernio, 12-08): Instagram Mon 01:00 UTC (n=5, eng 3.4), Wed 01:00 (n=5, 2.4), Sun 02:00 (n=8, 2.1); 12:00 UTC slots 0.5-1.4. Posting ~01-02 UTC already matches; not changed.
- 2026-12-09 read (Instagram reels >= 36 h with experiment label in insights): SHORT n=4 reach 81, avg watch 8.8 s, skip 51%, eng 1.8%; STANDARD n=4 reach 121 (+49%), avg watch 8.0 s, skip 49%, eng 4.1%. Reach/engagement favour standard but n<5 labelled per side: Watching. YouTube views (all experiment posts, n=8/8): short avg ~11 vs standard ~21 (+90%); YouTube gives no reach, so still a lean, not a rule. Best time (Zernio, 12-09): Instagram Tue 01:00 UTC (n=10, eng 2.5), Thu 01:00 (n=5, 2.4), Mon 02:00 (n=8, 2.1); posting ~01-02 UTC matches.

## Experiments in flight
- STARTS 2026-12-01: duration. Video 1 = SHORT 35-45 s, video 2 = STANDARD 60-80 s (meta.json `experiment`). Baseline to beat (old format, 90-120 s): ~100 reach per reel, skip rate ~62%, avg watch ~5.6 s on a 98 s reel, so watch_ratio ~6%.

## Changes applied
- none
- 2026-11-29: refreshed from Zernio (Instagram, 60 days): all posts still 0-210 views, reach tracks account size, no per-video duration field in the summary view. Nothing applied; no experiment run (both videos used the standard formula: story = cut-paper, how-to = sketchnote).
- 2026-11-30: refreshed from Zernio (Instagram, since 2026-10-01): still 0-210 views per post, reach tracks account size (e.g. word-of-the-year reel: 99 reach, skip rate 61.9%, avg watch 5.6 s of 98 s). Below the n>=5 / 30% gap bar, so nothing applied and no experiment run. Both videos used the standard formula (story = cut-paper + sketchnote, how-to = sketchnote).
- 2026-11-30 (owner request, applies from 2026-12-01 runs): retention package. (1) videos shortened (see experiment); (2) payoff-first hook, first spoken sentence <= 12 words at t<0.4 s; (3) beat every 3-4 s; (4) captions 66 px, speed 1.0, tighter gaps; (5) one save/share CTA; (6) Instagram hashtags 3-5 instead of 12-15, keyword-first caption; (7) YouTube title = search phrase, max 3 hashtags; (8) Facebook stays Zapier page_video (no Zernio, no Reel route available). Read the effect first from: watch_ratio, reelsSkipRate, reach per post vs the baseline above, grouped by duration bucket.
- 2026-11-30: YouTube channel verified by owner; thumbnails set via posts_update_post_metadata on the 4 Shorts from 11-29/11-30.
- 2026-11-30 (owner request, from 2026-12-01 runs): an Instagram carousel for EVERY new video, i.e. 2 per day (RUNBOOK_CREATE 6b / RUNBOOK_PUBLISH 2a-3). Track it as its own bucket in insights (saves, shares, reach per carousel vs per reel); no conclusions before n >= 5 carousels.
- 2026-12-04: nothing applied (below n>=5/30% bar). Both videos used sketchnote style; v1 short 37 s, v2 standard 61 s. State repair: runs of 12-01..12-03 posted but never saved state; their slugs were back-filled as considered.
- 2026-12-05: nothing applied (below n>=5/30% bar). v1 short 37 s (Curie story, sketchnote), v2 standard 63.6 s (Christmas card how-to, sketchnote). Best-time call skipped (too little data).
- 2026-12-05 (owner request): analytics review of 29 Reels: avg views ~110, avg watch 5-8 s whatever the length (36-50 s: 5.3 s; 50-80 s: 7.5 s; 80+ s: 7.5 s), skip ~60%, 30 likes / 25 saves / 6 shares in total; followers 147 -> 156 in two weeks, YouTube 1 subscriber. Length alone did not fix it. Applied: loop ending, rotating Kokoro voices with per-line speed, 4 transitions + slow push-in, hook_type recorded in meta.json (RUNBOOK_CREATE 3 and 3b). Goal for the next 10+ Reels: skip < 45%, avg watch >= 12 s, shares >= 2 per 100 reach. Posting stays at two videos a day.
- 2026-12-06: nothing applied (still below n>=5 per side in the experiment, no >=30% gap). Merged the 12-05 state that had been saved on its session branch only.
- 2026-12-07: nothing applied (no Confirmed rule). Picked Beatrix Potter (story, cut-paper night, short) + weekly review template (how-to, sketchnote, standard). State repair: merged the 12-05/12-06 state that was saved only on session branches (pushes to main were not landing).
- 2026-12-08: nothing applied (no Confirmed rule). Picked Jane Austen letters (story, cut-paper night, short) + first page of a journal (how-to, sketchnote, standard).
- 2026-12-09: nothing applied (no Confirmed rule). Picked Christmas truce letters (story, cut-paper night, short) + family time capsule letter (how-to, sketchnote, standard).
