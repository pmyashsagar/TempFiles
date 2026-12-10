#!/usr/bin/env bash
# High-quality upload file (owner decision 2026-12-10: "I do not want to degrade the quality").
# Replaces compress.sh / compress_cinematic.sh for staging. Encodes ONCE from the best source you have
# (a lossless or CRF<=16 render), H.264 High, CRF 15 (visually lossless), max 20 Mbit/s, faststart, AAC 192k.
# If the file is over 95 MB (GitHub refuses files over 100 MB; Zernio/Instagram reels allow 300 MB), it retries at
# CRF 17, 19, 21. Typical results: 30-60 MB for 60-90 s. Exits 1 if nothing fits (then do NOT stage).
# Usage: pipeline/finish_hq.sh <source.mp4> <video.mp4>
#   If the source is already the final CRF<=16 caption burn (cinematic: burn_captions --crf 14), pass --copy to
#   only remux it (no second generation loss) when it is under 95 MB.
set -euo pipefail
COPY=0; [ "${1:-}" = "--copy" ] && { COPY=1; shift; }
IN="$1"; OUT="$2"; LIMIT=95000000
if [ "$COPY" = 1 ]; then
  ffmpeg -v error -y -i "$IN" -c copy -movflags +faststart "$OUT"
  size=$(stat -c %s "$OUT")
  if [ "$size" -le "$LIMIT" ]; then echo "OK (remux): $OUT ($size bytes)"; exit 0; fi
  echo "remux is $size bytes, over 95 MB: re-encoding" >&2
fi
for CRF in 15 17 19 21; do
  ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slow -crf "$CRF" -maxrate 20M -bufsize 40M \
    -profile:v high -level 4.2 -pix_fmt yuv420p -r 30 -movflags +faststart -c:a aac -b:a 192k -ar 48000 "$OUT"
  size=$(stat -c %s "$OUT")
  echo "crf=$CRF size=$size"
  if [ "$size" -le "$LIMIT" ]; then echo "OK: $OUT ($size bytes, crf $CRF)"; exit 0; fi
done
echo "FAILED: still over 95 MB at CRF 21" >&2; exit 1
