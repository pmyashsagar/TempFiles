#!/usr/bin/env bash
[ -n "${BASH_VERSION:-}" ] || exec bash "$0" "$@"   # also works when started with sh
# High-quality upload file (owner decision 2026-12-10: "I do not want to degrade the quality").
# Replaces compress.sh for staging. Encodes ONCE from the best source you have
# (a lossless or CRF<=16 render), H.264 High, CRF 15 (visually lossless), max 20 Mbit/s, faststart, AAC 192k.
# If the file is over 95 MB (GitHub refuses files over 100 MB; Zernio/Instagram reels allow 300 MB), it retries at
# CRF 17, 19, 21. Typical results: 30-60 MB for 60-90 s. Exits 1 if nothing fits (then do NOT stage).
# Usage: pipeline/finish_hq.sh <source.mp4> <video.mp4>
#   If the source is already the final CRF<=16 caption burn, pass --copy to
#   only remux it (no second generation loss) when it is under 95 MB.
# --cover cover.jpg (MANDATORY when the video has a cover; owner report 2026-12-16 "I am not seeing cover images on the
#   instagram videos"): the cover is shown full-frame for the first 0.3 s, then fades out by 0.5 s (inside the 0.3 s
#   silent lead of the narration, so nothing is hidden or shifted). Instagram's own cover falls back to frame 0, so the
#   grid shows the cover even when Instagram drops the API cover (Zernio's thumbnail is best-effort and fails silently).
#   It forces one re-encode (CRF 15 from the CRF 14 master: no visible loss).
# Usage: pipeline/finish_hq.sh [--copy] [--cover cover.jpg] <source.mp4> <video.mp4>
set -euo pipefail
COPY=0; COVER=""
while [ $# -gt 2 ]; do
  case "$1" in --copy) COPY=1; shift;; --cover) COVER="$2"; shift 2;; *) echo "unknown option $1" >&2; exit 2;; esac
done
IN="$1"; OUT="$2"; LIMIT=95000000
FC=()
if [ -n "$COVER" ]; then
  [ -f "$COVER" ] || { echo "cover not found: $COVER" >&2; exit 2; }
  COPY=0
  FC=(-loop 1 -t 0.6 -framerate 30 -i "$COVER" -filter_complex
      "[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,format=yuva420p,fade=t=out:st=0.3:d=0.2:alpha=1[c];[0:v][c]overlay=0:0:eof_action=pass:enable='lt(t,0.5)'[v]"
      -map "[v]" -map 0:a?)
fi
if [ "$COPY" = 1 ]; then
  ffmpeg -v error -y -i "$IN" -c copy -movflags +faststart "$OUT"
  size=$(stat -c %s "$OUT")
  if [ "$size" -le "$LIMIT" ]; then echo "OK (remux): $OUT ($size bytes)"; exit 0; fi
  echo "remux is $size bytes, over 95 MB: re-encoding" >&2
fi
for CRF in 15 17 19 21; do
  ffmpeg -v error -y -i "$IN" "${FC[@]}" -c:v libx264 -preset slow -crf "$CRF" -maxrate 20M -bufsize 40M \
    -profile:v high -level 4.2 -pix_fmt yuv420p -r 30 -movflags +faststart -c:a aac -b:a 192k -ar 48000 "$OUT"
  size=$(stat -c %s "$OUT")
  echo "crf=$CRF size=$size"
  if [ "$size" -le "$LIMIT" ]; then echo "OK: $OUT ($size bytes, crf $CRF)"; exit 0; fi
done
echo "FAILED: still over 95 MB at CRF 21" >&2; exit 1
