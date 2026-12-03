# Learnings from Zernio insights (maintained by the daily agent; read at the start of every run)

Last updated: 2026-12-02. Status: TOO EARLY. Almost every post has 0-6 views, so nothing below is a rule yet.

## Confirmed (n >= 5 per side, gap >= 30%)
- none yet

## Watching (not rules)
- Instagram reels (n=4, all ~100-115 s): 2-3 reach each. Average watch time 22-43 s of 101-115 s (about 20-40% watched). One reel shows 100% skip rate on only 2 views (noise). Idea to test: a stronger first 2 seconds.
- YouTube Shorts: the older 57-58 s videos got 1-2 views, the 102-116 s videos got 0-6 views (noise at this size).
- All data so far is from day one of the series; reach is limited by account size, not by the videos.

- 2026-12-02 refresh (Instagram, 60 days, n=36 reels incl. old format): first retention-package reels (2026-12-01): 5-minute prompts reel 203 reach, skip 46.7%, avg watch 9.6 s (best so far); Lewis & Clark reel 100 reach, skip 57.6%, avg watch 7.4 s. Old-format baseline skip ~60-85%, avg watch 2-9 s. Direction is encouraging but n=2 per bucket (short vs standard unknown without durations in summary view): NOT a rule. The 2026-12-01 run's posts were live on Instagram but state/posted.json was not updated by that run; recorded now.
- Best-time call: skipped this run (no tool budget); retry next run.

- 2026-12-03 refresh (Instagram reels, new format, n=2 per bucket, so NOT a rule): SHORT 40-43 s: reach 101 / 233, skip 58% / 47.9%, avg watch 7.3 s / 9.7 s (watch_ratio ~0.18 / 0.22). STANDARD 66-68 s: reach 226 / 108, skip 45.3% / 50.9%, avg watch 10.2 s / 10.0 s (watch_ratio ~0.15). Short is ahead on watch_ratio, standard similar on reach; need n>=5 each. Carousels: reach 1-3 each, 0-1 saves (n=6, too small, mostly tiny reach).

## Experiments in flight
- STARTS 2026-12-01: duration. Video 1 = SHORT 35-45 s, video 2 = STANDARD 60-80 s (meta.json `experiment`). Baseline to beat (old format, 90-120 s): ~100 reach per reel, skip rate ~62%, avg watch ~5.6 s on a 98 s reel, so watch_ratio ~6%.

## Changes applied
- 2026-12-02: nothing new applied (data below the n>=5 / 30% bar). Standing duration experiment continues: video 1 = one-line-a-day-journal (short), video 2 = van-gogh-letters-to-theo (standard).
- 2026-11-29: refreshed from Zernio (Instagram, 60 days): all posts still 0-210 views, reach tracks account size, no per-video duration field in the summary view. Nothing applied; no experiment run (both videos used the standard formula: story = cut-paper, how-to = sketchnote).
- 2026-11-30: refreshed from Zernio (Instagram, since 2026-10-01): still 0-210 views per post, reach tracks account size (e.g. word-of-the-year reel: 99 reach, skip rate 61.9%, avg watch 5.6 s of 98 s). Below the n>=5 / 30% gap bar, so nothing applied and no experiment run. Both videos used the standard formula (story = cut-paper + sketchnote, how-to = sketchnote).
- 2026-11-30 (owner request, applies from 2026-12-01 runs): retention package. (1) videos shortened (see experiment); (2) payoff-first hook, first spoken sentence <= 12 words at t<0.4 s; (3) beat every 3-4 s; (4) captions 66 px, speed 1.0, tighter gaps; (5) one save/share CTA; (6) Instagram hashtags 3-5 instead of 12-15, keyword-first caption; (7) YouTube title = search phrase, max 3 hashtags; (8) Facebook stays Zapier page_video (no Zernio, no Reel route available). Read the effect first from: watch_ratio, reelsSkipRate, reach per post vs the baseline above, grouped by duration bucket.
- 2026-11-30: YouTube channel verified by owner; thumbnails set via posts_update_post_metadata on the 4 Shorts from 11-29/11-30.
- 2026-11-30 (owner request, from 2026-12-01 runs): an Instagram carousel for EVERY new video, i.e. 2 per day (RUNBOOK_CREATE 6b / RUNBOOK_PUBLISH 2a-3). Track it as its own bucket in insights (saves, shares, reach per carousel vs per reel); no conclusions before n >= 5 carousels.

- 2026-12-03: nothing applied (below n>=5 / 30% bar). Standing duration experiment continues: video 1 = benjamin-franklin-13-virtues (short, 36 s), video 2 = thank-you-note-for-gift (standard, 61 s). Pipeline note: mix.py/timeline.mjs/cues.mjs are now generic (captions.json per project, GAP/END env); loudness must be checked on the master and loudnorm applied if outside -14.5..-13.5.
