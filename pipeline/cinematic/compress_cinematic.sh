#!/usr/bin/env bash
# Compress a cinematic (history) master for staging. Owner decision 2026-12-09: history films may be up to 25 MB
# (GitHub warns only above 50 MB) but keep the SSIM >= 0.985 bar; journaling videos keep pipeline/compress.sh (9.5 MB).
# Usage: pipeline/cinematic/compress_cinematic.sh master.mp4 video.mp4
# Two-pass H.264 (film tune, High profile, yuv420p, faststart, 128k AAC), trying target sizes 9.3, 13, 17, 21, 24.5 MB
# and keeping the SMALLEST file whose SSIM against the master is >= 0.985. Exits 1 if none qualifies (then do NOT stage).
# Why: the camera glides over photos and maps, so nearly every pixel changes every frame; the hardest map stretch of
# the 1914 reference film needed ~1.8 Mbit/s to reach 0.983, which no 9.5 MB file of 60-80 s can hold.
set -euo pipefail
IN="$1"; OUT="$2"
DUR=$( (ffmpeg -i "$IN" 2>&1 || true) | sed -n 's/.*Duration: \([0-9:.]*\).*/\1/p' | awk -F: '{print $1*3600+$2*60+$3}')
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
for MB in 9.3 13 17 21 24.5; do
  VB=$(awk -v d="$DUR" -v mb="$MB" 'BEGIN{printf "%d", (mb*1000000*8/d - 128000)/1000}')
  tmp="$WORK/try_$MB.mp4"
  ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slower -tune film -b:v "${VB}k" -pass 1 -passlogfile "$WORK/p" -an -f null /dev/null
  ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slower -tune film -b:v "${VB}k" -maxrate "$((VB * 2))k" -bufsize "$((VB * 4))k" \
    -pass 2 -passlogfile "$WORK/p" -profile:v high -level 4.1 -pix_fmt yuv420p -movflags +faststart \
    -c:a aac -b:a 128k -ar 48000 "$tmp"
  size=$(stat -c %s "$tmp")
  ssim=$(ffmpeg -v info -i "$tmp" -i "$IN" -lavfi ssim -f null - 2>&1 | sed -n 's/.*SSIM.* All:\([0-9.]*\).*/\1/p' | tail -1)
  echo "target=${MB}MB video=${VB}k size=$size ssim=$ssim"
  if [ "$size" -le 25000000 ] && awk "BEGIN{exit !($ssim >= 0.985)}"; then
    mv "$tmp" "$OUT"; echo "OK: $OUT ($size bytes, ssim $ssim)"; exit 0
  fi
done
echo "FAILED: no target up to 24.5 MB reached ssim>=0.985" >&2; exit 1
