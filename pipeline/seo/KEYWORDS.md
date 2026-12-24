# Search phrases for the captions (owner, 2026-12-24: "people should get our reel while searching for journaling, writing, gratitude journal etc.")

Taken from YouTube's own search suggestions on 2026-12-24: real searches, in YouTube's order, but no volumes. EVERY RUN: `node pipeline/seo/suggest.mjs "phrase one" "phrase two"` (2-4 phrases close to the article, each in its own quotes) and prefer a phrase that comes back. If it gives no answer, use the table. Read the article first, then choose:
- `main`: ONE phrase a person would type, true for THIS video. An occasion may be added at the end ("what to write in a diary at Christmas"), so the searched words stay together. It goes in the spoken hook or takeaway, on the cover or as a small label in the first scene, Instagram line 1, YouTube title and line 1, Facebook title.
- `topic`: one broad word or phrase from the first column. It goes in the text of every platform, once, in a normal sentence.
- `also`: 2-4 close phrases, in the text where they fit and in the YouTube tags.

| topic | main phrases to choose from |
|---|---|
| journaling | how to start journaling, how to start journaling when you don't know what to write, journaling for beginners, journaling ideas, journaling for mental health, journaling for self improvement, journaling for men |
| journal | what to write in a journal, what to write in a journal for beginners, journal prompts, journal prompts for self discovery, journal prompts to know yourself |
| gratitude journal | how to start a gratitude journal, gratitude journal ideas, gratitude journal prompts, gratitude journaling for beginners, gratitude journaling benefits |
| diary | what to write in a diary, what to write in a diary first page, diary writing, diary writing ideas, daily diary writing |
| writing | daily writing habit, writing habits of famous writers, freewriting, freewriting exercise, creative writing for beginners, creative writing prompts |
| letter | how to write a letter, how to write a letter to a friend, how to write a letter to your future self, letter to my future self |
| digital journaling | digital journaling, digital journaling for beginners, digital journaling vs paper, online diary, online diary app |
| new year / reading | new year journal ideas, new year journaling ideas, new year journal setup, reading journal ideas, reading journal setup |

Rules
- Honest: a phrase the video does not answer brings people who swipe away. "gratitude journal" goes only on a video about gratitude.
- A sentence, never a list of words. A person must enjoy reading it. Main phrase at most 3 times.
- Hashtags: 1 broad (#journaling), 1-2 for the topic (#gratitudejournal), 1-2 for this video (#christmasdiary). Instagram 3-5, YouTube and Facebook 2-3. In the caption, not in a comment.
- Two videos on one day: two different `main` phrases. Do not repeat a `main` within 14 days (`seo.main` in state/posted.json).
- Health phrases (mental health, anxiety): only when the article itself is about that, and never promise a cure.
- YouTube: title and description matter most, tags very little. `captions.srt` gives it every spoken word.
