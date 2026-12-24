# Publisher runbook (part 2 of the single daily routine; run it right after RUNBOOK_CREATE.md in the same session)

> MODE: read the routine prompt. `MODE=publish-only` (or 'only publish what is already staged'): skip RUNBOOK_CREATE.md entirely, publish every staged `v-*` branch that is not yet posted in state/posted.json (max 2), then stop. In a full run, publish the videos you just staged.


Publish every video staged today (max 2), one after the other, with at least 10 minutes between the first and the second video on all platforms. Never post a slug already marked posted in state/posted.json. If nothing is staged, stop.

## 1. Find and verify
- `git ls-remote --heads origin 'v-*'`; take today's staged branches, read each `meta.json`; require `qa.passed == true`.
- Public video URL (must return HTTP 200, content-length > 1 MB, support range): `https://raw.githubusercontent.com/pmyashsagar/TempFiles/<branch>/video.mp4` (branch names contain no slash: v-YYYYMMDD-slug).

## 2. Call recipes per service (ORDER of use is in 2b: Zernio first for Instagram and YouTube; the list below is only HOW to call each service)
1. Instagram via the Windsor.ai connector (fallback after Zernio): `execute_action` connector=instagram, account=17841477130761070 (findmyinnerpeace), action=create_video_post, params {video_url, caption: meta.instagram_caption, share_to_feed: true}. It publishes immediately.
2. YouTube via Metricool (LAST option; credits exhausted, expect 'account limit'): createScheduledPost blogId=8265875, date = now + 3 minutes in Asia/Calcutta (ISO with +05:30), info = {autoPublish:true, providers:[{network:"youtube"}], text: youtube.description, media:[video_url], publicationDate:{dateTime, timezone:"Asia/Calcutta"}, youtubeData:{title, type:"short", privacy:"public", tags, category:"EDUCATION", madeForKids:false, isAiGeneratedContent:true}}. If Metricool returns an error about credits / plan limit / quota (monthly free credits exhausted), fall back to Zapier: execute_zapier_write_action selected_api=YouTubeV4CLIAPI action=upload_video params {title, description, video: video_url, privacy_status:"public", tags, made_for_kids:false}.
3. Facebook via Zapier: execute_zapier_write_action selected_api=FacebookV2CLIAPI action=page_video params {page:"1526608943860835" (Its my notebook), title: meta.facebook_title, source: video_url, description: meta.facebook_description}.
Use the caption, hashtags and metadata exactly as in meta.json. FILE SIZE (2026-12-10): video.mp4 is now the high-quality file (typically 30-60 MB, always < 95 MB; Zernio Instagram reels allow 300 MB, YouTube and Facebook far more). If one channel (e.g. Zapier, Windsor or Metricool) rejects it for file size or times out fetching it (and the check shows it did NOT publish), make a smaller copy ONLY for that channel: `pipeline/compress.sh video.mp4 video_small.mp4`, push it to the same branch, and retry that channel once with its raw URL. Never shrink the file Instagram and YouTube get. Before posting anything, check that each caption/description contains `https://itsmynotebook.com`; if one is missing it, add the line "More at https://itsmynotebook.com" before the hashtags (owner rule 2026-12-09).

## 2a. COVER IMAGE (every Reel / Short gets one; skip silently only if `meta.cover` is null)
Public cover URL: `https://raw.githubusercontent.com/pmyashsagar/TempFiles/<branch>/cover.jpg` (check HTTP 200, JPEG, under 8 MB, like the video). Pass it on every route:
- Zernio Instagram: use `posts_create_post` (not the simple `posts_create`) with `media_items=[{"type":"video","url":<video>,"instagramThumbnail":<cover>}]`.
- YouTube custom thumbnails are only accepted on a PHONE-VERIFIED channel (youtube.com/verify). On an unverified channel the video still uploads but the thumbnail is silently skipped (Zernio then stops retrying thumbnails for 7 days). If `state/posted.json` shows YouTube posts without a visible thumbnail, say so in the notification as 'verify the YouTube channel'.
- Zernio YouTube: in the same `posts_create_post` call, `media_items=[{"type":"video","url":<video>,"thumbnail":<cover>}]` (YouTube only shows a custom Shorts thumbnail on verified channels; harmless otherwise).
- Windsor Instagram: `create_video_post` param `cover_url` = the cover URL.
- Metricool YouTube: `info.videoThumbnailUrl` = the cover URL.
- Zapier YouTube `upload_video`: `thumbnail` = the cover URL.
- Facebook (Zapier `page_video`): no cover field; nothing to pass.
COVER CHECK (owner report 2026-12-16: no covers on the Instagram reels since the switch to Zernio v2 on 2026-12-13, although state said `"cover": true`). Cause: the v2 recipe put the cover in `mediaItems[].thumbnail`, which Instagram does not read; validatePost said so as a WARNING and the post went out with Instagram's automatic cover. In v2 the Instagram reel cover is `platforms[].platformOptions.thumbnailUrl` (validated 2026-12-16, no warnings); YouTube keeps `mediaItems[].thumbnail`. Belt and braces: since 2026-12-16 the cover is also frame 0 of video.mp4 (finish_hq.sh --cover), so even a dropped cover falls back to our design; before posting, check frame 0 of the staged video.mp4 is the cover. Record `"cover": true` only when validatePost had NO cover warning.
If a cover URL is rejected, post again WITHOUT the cover only after the verify step shows the first attempt did not publish. Record `"cover": true|false` per platform in state/posted.json.

## 2a-2. INSTAGRAM STORY (owner request 2026-11-29: stories were missing)
After a reel is CONFIRMED live on Instagram, post its cover as a Story on the same account so followers see the new reel in the Stories tray. The Story is the 1080x1920 `cover.jpg` (image story; stories take no caption and no link sticker through the API).
- Order (same as the reel): 1) Zernio `posts_create_post` with `platforms=[{"platform":"instagram","accountId":"6b0980a733e982d064533e8b","platformSpecificData":{"contentType":"story"}}]`, `media_items=[{"type":"image","url":<cover url>}]`, `publish_now=true`; 2) Windsor `execute_action` connector=instagram, account=17841477130761070, action=`create_story`, params `{image_url: <cover url>}`.
- One Story per reel, never two: before posting, check state for `ig_story` on that slug; after any timeout, check Zernio analytics/`posts_list` (Stories appear as `mediaProductType: STORY`) before using the other service.
- A Story failure NEVER fails the run: record `"ig_story": "posted"|"failed"` in state/posted.json and mention it in the push notification. Stories disappear after 24 h, so there is nothing to clean up.
- If `meta.cover` is null, skip the Story.

## 2a-3. INSTAGRAM CAROUSEL (added 2026-11-30)
Every staged branch has its own `meta.carousel` (null only if it failed QA twice). Post the carousels AFTER both reels and their Stories are done: carousel 1, then carousel 2, each at least 10 minutes after the previous Instagram post.
- Public slide URLs: `https://raw.githubusercontent.com/pmyashsagar/TempFiles/<branch>/slides/NN.jpg` (check HTTP 200 for each).
- Order: 1) Zernio `posts_create_post` with `platforms=[{"platform":"instagram","accountId":"6b0980a733e982d064533e8b"}]`, `media_items=[{"type":"image","url":<slide1>}, ...]` in order, `content`=meta.carousel.caption, `publish_now=true`, `idempotency_key`="carousel-<date>-<slug>"; 2) Windsor `execute_action` connector=instagram, account=17841477130761070, action=`create_carousel_post` (read its schema with list_actions first).
- Same safety rules as reels: a timeout is UNKNOWN, check `posts_get`/analytics (or Windsor get_data) before using the other service; never post two carousels for one slug; record `"ig_carousel": {"via": ..., "post_id": ..., "permalink": ...}` or `"failed"` in state/posted.json. A carousel failure NEVER fails the run; mention it in the push notification.
- The branch is deleted only after the reel, Story and carousel are all handled.

## 2b. PLATFORM ORDER (owner-decided 2026-11-28) and fallbacks
Try in this order. Move to the next ONLY after the verify step in 3a shows the previous one did not publish, or it failed definitively.
- Instagram: 1) Zernio  2) Windsor.
- YouTube:   1) Zernio  2) Zapier `upload_video`  3) Metricool (LAST: its monthly credits are exhausted; it returned "account limit" errors on 2026-11-28).
- Facebook (changed 2026-12-24):  1) our own Zapier step `code_action_facebookv2cliapi__post_reel` (execute_zapier_write_action, selected_api FacebookV2CLIAPI), params {page_id:"1526608943860835", video_url:<raw URL>, title: meta.facebook_title, description: meta.facebook_description, is_ai_generated:true, first_comment: meta.facebook_first_comment, dry_run:false}: a real Reel with the AI label and the link comment. Dry run passed 2026-12-24; its FIRST real post is still to be proven, so check it.  2) Zapier `page_video`, with the article link line added back to the description.
  BEFORE using 2), run `code_action_facebookv2cliapi__page_video_stats` {page_id, limit:5} (wait 2 minutes, twice) and make sure the title or text is not there already: never two copies. Record `"via"` and the video id.
  COVER: the cover is frame 0, and Facebook picked it on 14 of 15 videos. After posting, call `code_action_facebookv2cliapi__set_video_cover` {page_id, video_id}, download the thumbnail marked `is_preferred` and LOOK at it. If it is not our cover, view the others (often the one whose id is far from the rest) and call it again with `thumbnail_id`. If the picture host is blocked, skip and say so.
  Older note, still true for step 2: Zapier `page_video` has no cover field. Do NOT use Zernio for Facebook (owner decision 2026-11-30: the free Zernio plan covers just the Instagram and YouTube accounts). Windsor has only Instagram connected (no facebook_organic, so no `create_reel`), and Zapier's Facebook Pages app has no Reel action; so Facebook gets the normal page video. Keep videos <= 90 s and 9:16 so Facebook can treat them as short vertical video.
Zernio connector (tools `mcp__Zernio__*`; load schemas with ToolSearch `select:mcp__Zernio__posts_create,mcp__Zernio__posts_list,mcp__Zernio__posts_get,mcp__Zernio__accounts_list`):
- Instagram account id `6b0980a733e982d064533e8b` (@itsmynotebookdotcom; this is the SAME Instagram account Windsor posts to: the media ids match), YouTube account id `6b098156cc1f25f7624e53b8` (channel "itsmynotebook"; same channel the earlier Metricool uploads went to).
- Instagram: `posts_create` platform=instagram, account_id as above, `publish_now=true`, `media_urls`=the public raw.githubusercontent.com video URL, `content`=meta.instagram_caption.
- YouTube: use the full tool `posts_create_post` (find it with `mcp__Zernio__search_tools`, call it with `mcp__Zernio__call_tool`), NOT the simple `posts_create`, because only the full tool can set the AI label. Arguments: `publish_now=true`, `media_items=[{"type":"video","url":<raw URL>}]`, `content`=youtube.description, `tags`=youtube.tags, `platforms=[{"platform":"youtube","accountId":"6b098156cc1f25f7624e53b8","platformSpecificData":{"title":youtube.title,"visibility":"public","madeForKids":false,"containsSyntheticMedia":true,"categoryId":"27"}}]`.
- AI LABEL IS MANDATORY ON YOUTUBE (owner request 2026-11-28, so YouTube does not flag the channel): every YouTube upload must be declared as AI/synthetic content (the voice is synthetic text-to-speech and the visuals are generated). Zernio: `containsSyntheticMedia:true`. Metricool: `isAiGeneratedContent:true`. Zapier `upload_video` has NO such field: if Zapier ever has to be used, upload anyway but record `"ai_label": "MISSING"` in state/posted.json and put 'set Altered content = Yes in YouTube Studio for <title> <url>' in the push notification. Never publish to YouTube through a path that explicitly sets the label to false.
- Verify with `posts_get` / `posts_list` (status published/scheduled/failed) for the same caption/title; never create a duplicate. Record `"via"` and the post id in state/posted.json.
- If the Zernio tools are not available in the session (connector not attached to the routine), skip to the next option and say so in the notification.
- Windsor timeouts (observed repeatedly): a timeout is NOT a failure. Check Zernio `posts_list`/analytics and Windsor get_data (3 checks over ~5 minutes) before using another service; if a duplicate may have been created, record it in state ("possible_duplicate") and mention it in the notification.

## 2b-2. ZERNIO API v2 (added 2026-12-10; v1 is supported until 2027-03-07, then the v1 connector URL switches to v2 by itself)
If the session has the v2 connector (tools `mcp__Zernio_MCP__*`: create_post, get_post, list_posts, get_post_metrics, validate_media,
search_operations, call_operation; load with ToolSearch `select:...`), use it INSTEAD of the v1 `mcp__Zernio__*` calls above. If it is
missing or a v2 call fails with a non-retryable error before anything was created, use the v1 calls above as before. Same accounts:
Instagram `6b0980a733e982d064533e8b`, YouTube `6b098156cc1f25f7624e53b8`. Tested 2026-12-10 with validatePost (no posting):
- BEFORE every post: `call_operation` `validatePost` with the same body as below. It checks every destination without publishing and refuses
  unknown fields. Post only when `valid: true` AND `issues` is empty: a WARNING is a real problem (a warning is how the lost covers showed); fix the body and validate again.
- Reel + cover: `create_post` body `{content: meta.instagram_caption, mediaItems:[{type:"video", url:<video raw URL>}],
  platforms:[{platform:"instagram", accountId:"6b0980a733e982d064533e8b", platformOptions:{thumbnailUrl:<cover raw URL>}}], publishNow:true}`,
  `idempotencyKey:"reel-<date>-<slug>"`. The Instagram cover goes ONLY in platformOptions.thumbnailUrl (mediaItems[].thumbnail is ignored by
  Instagram: that is why 12-13..12-16 reels had no cover).
- YouTube Short: `create_post` body `{content: youtube.description, tags: youtube.tags, mediaItems:[{type:"video", url, thumbnail:<cover>}],
  platforms:[{platform:"youtube", accountId:"6b098156cc1f25f7624e53b8", platformOptions:{title: youtube.title, visibility:"public",
  madeForKids:false, containsSyntheticMedia:true, categoryId:"27"}}], publishNow:true}`, `idempotencyKey:"yt-<date>-<slug>"`. The AI label is
  `containsSyntheticMedia:true` and stays mandatory.
- SUBTITLES on YouTube (search reads them): add `subtitles:[{url:<captions.srt raw URL>, language:"en"}]` to the YouTube `mediaItems[0]` and `defaultLanguage:"en"` to its platformOptions. If validatePost rejects either, post without it. Missing after upload (or "quota exhausted", which resets at midnight Pacific; never repost the video for it): `call_operation` `createYouTubeVideoEdit` {accountId, videoId, body:{platformOptions:{subtitles:[...]}}}.
- AI LABEL ON INSTAGRAM IS MANDATORY (2026-12-24): `isAiGenerated:true` in the platformOptions of every reel (realistic AI voice). Since 2026-12-02 Instagram does not recommend unlabelled realistic AI video or audio. Validated with no issues.
- FIRST COMMENT: `firstComment: meta.instagram_first_comment` (Instagram reel) and `firstComment: meta.youtube.first_comment` (YouTube) in platformOptions. A failed comment never fails the post.
- ALT TEXT: every carousel image gets `altText` = the matching `meta.carousel.alt`.
- Story: `create_post` body `{content:"", mediaItems:[{type:"image", url:<cover>}], platforms:[{platform:"instagram", accountId:...,
  platformOptions:{contentType:"story"}}], publishNow:true}`, `idempotencyKey:"story-<date>-<slug>"`.
- Carousel: `create_post` with the slide images in order as `mediaItems` (type image), content = meta.carousel.caption,
  `idempotencyKey:"carousel-<date>-<slug>"`.
- A post that answers a job (202): follow it with `get_job` until it succeeds or fails. Then `get_post` (postId) shows each platform's
  `status`, `platformPostId` and `platformPostUrl`: record those in state. After a timeout, send the SAME idempotencyKey again: it returns the
  first result instead of a second post (never a new key for the same post).
- Thumbnail missing after a YouTube upload: `call_operation` `createYouTubeVideoEdit` (accountId, videoId = platformPostId) with the cover.
- Facebook numbers: once per run `code_action_facebookv2cliapi__page_video_stats` {page_id:"1526608943860835", limit:14}: write followers and views per video into LEARNINGS.md.
- Insights (RUNBOOK_CREATE 0b): `get_post_metrics` with accountId and fromDate/toDate (YYYY-MM-DD); page with `cursor` = `pagination.nextCursor`
  while `hasMore`. Metrics include reach, views, saves, shares, averageWatchTime, skipRate.
- Best time to post has NO v2 operation yet: keep the v1 `analytics_get_best_time_to_post` call while the v1 connector exists; after
  2027-03-07 skip it (posting time stays ~01:00-02:00 UTC, which LEARNINGS already confirms).
- Errors: branch on `error.code`; retry only when `error.retryable` is true (wait `Retry-After` on 429). v2 ids are `id`, not `_id`.

## 2b-3. RIGHT TEXT TO THE RIGHT PLATFORM (owner, 2026-12-24: "Make sure right metadata goes to the right platform")
- Per video: `node pipeline/seo/build_posts.mjs <staging folder> <branch>` must say ROUTING OK. Send the bodies of its `posts.json` UNCHANGED: `instagram_reel`, `instagram_story`, `instagram_carousel` and `youtube` to validatePost, then create_post; `facebook` as the params of `post_reel`. Never retype or shorten a text. This replaces the hand-written bodies in 2b-2; its keys, order, waits and fallbacks stay. A fallback service gets the text of the SAME platform.
- AFTER posting, read back (get_post for Instagram and YouTube, page_video_stats for Facebook) and compare title and text with posts.json. Wrong text on YouTube: fix it with `createYouTubeVideoEdit` or updatePostMetadata. Wrong on Instagram or Facebook: do not repost, tell the owner. Record `"metadata_checked": true|false` per platform in state/posted.json.

## 2c. METADATA RULES (effective 2026-12-01; use them when writing the post from meta.json, do not pad with extra hashtags)
- Instagram: caption = meta.instagram_caption. Keyword-first line 1, one ask (save/share), link line, then 3-5 specific hashtags only (never 12-15). Cover as before.
- YouTube: title starts with the search phrase and ends with #Shorts; description line 1 = one sentence with the keywords, line 2 = the blog link, then at most 3 hashtags (YouTube shows the first 3); 4-6 tags; AI label still mandatory; thumbnail = cover.jpg (channel is phone-verified since 2026-11-30, so thumbnails now apply; if a thumbnail is missing after upload, call Zernio `posts_update_post_metadata` platform=youtube thumbnail_url=<cover url>).
- Facebook: title, description and first comment exactly as in meta.json (rules: pipeline/seo/PLATFORMS.md).
- Record `"experiment": "duration=short|standard"` and the video length in state/posted.json per slug so insights can be joined to it.
- Best time: once per run call Zernio `analytics_get_best_time_to_post` (instagram and youtube) and write the answer into LEARNINGS.md under Watching. Do not delay posting because of it yet.

## 3. Verify, then delete

### 3a. NEVER blindly retry a post (a timeout is NOT a failure)
Owner-observed fact: Windsor's `create_video_post` timed out (60 s) on 3 of 3 posts, and every one of those posts HAD gone live. Retrying would create a duplicate reel/video. Rule for every platform: a timeout, a 5xx, a dropped connection or any "outcome unknown" error means UNKNOWN. First check, then decide.
- Record intent BEFORE posting: write `state/posted.json[slug].<platform> = {"status":"attempted","at":"<ISO time>"}` locally (push at the end of the run, or immediately if cheap). If the session dies mid-run, the next run sees "attempted" and VERIFIES instead of re-posting.
- Instagram (Windsor): check with `get_data` connector=instagram, accounts=[17841477130761070], fields [media_id, media_permalink, media_caption], date_preset `last_2dT`, NO caption filter (the cache lags and filters miss); look for a media whose caption starts with the first line of `meta.instagram_caption` and whose media_id is not already in state. Not found: wait 90 s and check again; check up to 3 times over about 5 minutes. Only if it is still absent after that, post again ONCE.
- YouTube via Metricool (last option): on an unknown outcome call `getScheduledPosts` for blogId 8265875 around today and look for the exact title; if present, it is created, never create it again. After creating, record the post id and status.
- Facebook (Zapier): a returned `id` means success. On an unknown outcome check the page's recent videos (Zapier Facebook Pages find/read action if enabled) for the same title before posting again; if you cannot verify, do NOT retry; record "unverified" and notify.
- A DEFINITE failure (clear 4xx error message such as invalid token, quota exceeded, media rejected) may be retried once after 2 minutes, after fixing the cause (YouTube credits exhausted -> Zapier upload_video).
- Never post the same slug to the same platform twice. Before any post, check the state entry for that platform.

### 3b. Confirm YouTube really published
Zernio/Zapier posts are public immediately; Metricool shows `Pending` at creation. After the second video has been handled (and again at the very end of the run), call `getScheduledPosts` and record each YouTube post's status (PUBLISHED / PENDING / ERROR). ERROR -> failure notification with the title. PENDING after its scheduled time + 15 min -> notify "YouTube pending".

### 3c. Mark posted, then clean up
- When ALL THREE accepted (or were verified live): mark the slug `"posted"` in `state/posted.json` on main (post ids, permalinks, date), push main. Keep the entry's `branch` field starting with the exact branch name (`v-YYYYMMDD-slug`).
- Try to delete the branch (`git push origin --delete <branch>`). If it is refused or hangs (it often is from sessions), do NOT retry or work around: append " (not deleted)" in the state entry and move on. `pipeline/cleanup_branches.sh` (run by the scheduled GitHub Action, see pipeline/cleanup-workflow.yml) removes posted branches the next day.
- If a platform failed definitively twice: keep the branch, record it in state/posted.json and send a PushNotification naming the platform. Do not delete a video that is not posted everywhere.
- Send one PushNotification at the end: success summary (titles, permalinks/ids, YouTube status) or failure (which platform, which video).
