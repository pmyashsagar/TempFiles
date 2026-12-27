# Daily run, step 10: publish (rewritten clean 2026-12-24)
Publish today's staged video: at most VIDEOS PER DAY (RUNBOOK_CREATE.md, rule 7; now 1). If that is 2 again: one after the other, at least 10 minutes apart. Only a video whose `meta.qa.passed` is true, set by `check_run.mjs` (ALL GATES OK, or BEST OF THE DAY when nothing else passed). Never a slug already `posted` in state.

## The bodies
`node pipeline/seo/build_posts.mjs <folder> <branch>` must say ROUTING OK. It writes `posts.json`: `instagram_reel`, `instagram_story`, `youtube`, `facebook`. Send them UNCHANGED; never retype a text. A backup service gets the text of the SAME platform.
Raw links: `https://raw.githubusercontent.com/pmyashsagar/TempFiles/<branch>/video.mp4` (also cover.jpg, captions.srt).

## Order and services
| | 1st | 2nd | 3rd |
|---|---|---|---|
| Instagram reel + Story | Zernio | Windsor | keep the branch, notify |
| YouTube | Zernio | Zapier `upload_video` | Metricool (credits usually used up) |
| Facebook | Zapier `post_reel` | Zapier `page_video` | keep the branch, notify |
Go to the next one ONLY when the check below shows the one before did not publish.

**Zernio** (tools `mcp__Zernio_MCP__*`; Instagram account `6b0980a733e982d064533e8b`, YouTube `6b098156cc1f25f7624e53b8`)
1. `call_operation` `validatePost` with the body. Post only when `valid` is true and there are no issues. A warning is a real problem (one hid our covers for four days). Subtitle rejected: post without it.
2. `create_post` with the same body and `idempotencyKey` `reel-`, `yt-` or `story-` + `<date>-<slug>`. After a timeout send the SAME key again.
3. A job answer: `get_job` until done, then `get_post` for status, id and link.
- What the bodies must keep: Instagram cover in `platformOptions.thumbnailUrl`; YouTube cover in `mediaItems[0].thumbnail`; AI labels `isAiGenerated` (Instagram) and `containsSyntheticMedia` (YouTube), always; first comments.
- Story: after the reel is confirmed live, cover.jpg as `instagram_story`. One per reel. If it fails, note it and go on.
- v2 missing: the old connector `mcp__Zernio__*` (until 2027-03-07), `posts_create_post` found with `search_tools`, same accounts, same texts, `platformSpecificData` instead of `platformOptions`, Instagram cover as `media_items[0].instagramThumbnail`.

**Zapier, Facebook** (page `1526608943860835`)
1. `execute_zapier_write_action`, app FacebookV2CLIAPI, `code_action_facebookv2cliapi__post_reel`, params = the `facebook` body.
2. Backup `page_video` {page, title, source: video link, description + the article link line}. FIRST run `code_action_facebookv2cliapi__page_video_stats` {page_id, limit: 5} twice, 2 minutes apart: is it there already? Never two copies.
3. COVER, ALWAYS, for every Facebook post: upload the real `cover.jpg` (found 2026-12-27: Facebook does take a cover file for a published video). Call `code_action_facebookv2cliapi__upload_video_cover` {page_id, video_id, image_url: raw link of cover.jpg}. Good = `upload_response.success` true and the thumbnail with `is_preferred` true is a NEW one (last in the list). Open its `uri` and compare with cover.jpg: only then `"cover": true`. Error or video still processing: again after 2 minutes, up to 3 times. Backup: `code_action_facebookv2cliapi__upload_video_covers_batch` {page_id, video_ids, image_urls} (comma separated; also repairs old posts). A frame of the video (`set_video_cover`) is not a cover: last resort only, state `"cover": false` and say it in the notification. Do this BEFORE the branch is deleted. Never put the cover in the video for this.

**Backups in detail**
- Windsor: `execute_action` connector instagram, account 17841477130761070, `create_video_post` {video_url, caption, share_to_feed: true, cover_url}; Story `create_story` {image_url}.
- Zapier YouTube: YouTubeV4CLIAPI `upload_video` {title, description, video, thumbnail, privacy_status: "public", tags, made_for_kids: false}. It has no AI label: record `"ai_label": "MISSING"` and ask in the notification to set it in YouTube Studio.
- Metricool: `createScheduledPost` blogId 8265875, now + 3 minutes Asia/Calcutta, youtubeData {title, type "short", privacy "public", tags, category "EDUCATION", madeForKids false, isAiGeneratedContent true}, info.videoThumbnailUrl.
- File too big for one service: `pipeline/compress.sh video.mp4 video_small.mp4` for that service only.

## Never post twice
- Before each post write `{"status": "attempted", "at": ...}` in state for that platform. A later run that sees "attempted" checks first.
- A timeout, 5xx or lost connection means UNKNOWN, not failed. Check up to 3 times in 5 minutes: Zernio `get_post`/`list_posts`; Windsor `get_data` (media_caption, last 2 days); Facebook `page_video_stats`; Metricool `getScheduledPosts`. Only when it is surely absent, post again once.
- A clear error: fix the cause, once more after 2 minutes, then the next service.

## Look at every post
- Read back title and text and compare with posts.json: `"metadata_checked": true|false`. Wrong on YouTube: `createYouTubeVideoEdit`. Wrong on Instagram or Facebook: never repost, tell the owner.
- Cover: look at the Instagram post, the YouTube thumbnail and the Facebook cover: is it cover.jpg? `"cover": true` only then. Missing on YouTube: `createYouTubeVideoEdit` {accountId, videoId} with the cover.

GATE: for each video, Instagram, Story, YouTube and Facebook each have an id and a link, or a named reason.
COVER GATE (owner, 2026-12-27: "Covers for all the posts, be it instagram facebook or youtube"): the real cover.jpg on Instagram, YouTube AND Facebook, every post, also when a backup service posted it. Not confirmed on one of them: repair it (YouTube `createYouTubeVideoEdit`, Facebook `upload_video_cover`) before closing the day. Instagram cannot be repaired after publishing, so before `create_post` check that `thumbnailUrl` is in the body and that the raw cover link answers 200 with a 1080x1920 JPEG. The notification says for each platform: cover yes or no.

## Close the day
1. State on main: `posted`, ids, links, via, cover, metadata_checked, length, `_last_run`. Push.
2. Delete the branch only when all platforms are done: `git push origin --delete <branch>`. Refused: write "(not deleted)" and leave it (a daily job removes it).
3. Numbers: `get_post_metrics` of the last 30 days into `state/insights.json` (always with slug, type REEL or SHORT, publishedAt, views, avgwatch_ms, skip, saves, shares), Facebook `page_video_stats`. Then `python3 pipeline/seo/learn.py`: it links the results to HOW each video was made (style, narrator, second voice, hook, topic type, length) and writes `state/learnings.md`. Push it. At most 4 minutes in all; skip if it fails, posting is never held up for it. What may be done with it: RUNBOOK_CREATE.md, OWN LEARNINGS.
4. One line in LEARNINGS.md about anything that broke and its fix. When `state/learnings.md` has a new CONFIRMED line, say it in one plain sentence in the notification.
5. One push notification: titles, links, and for each video the 10 steps with pass or the backup used.
