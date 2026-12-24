#!/usr/bin/env bash
# Step 7 in one command: bash pipeline/finish_film.sh <film folder>    Needs: timeline.json, film.js or index.html, retime.py, meta.json; LIB and ffmpeg 7 on PATH.
# Each part is skipped when its result is newer than what it is made from, so after a restart or a fix run it again. Ends with FILM OK, or stops at the part that failed.
set -euo pipefail
F=$(cd "$1" && pwd); P=$(cd "$(dirname "$0")" && pwd); export LIB=${LIB:-$P/../lib}; cd "$F"; mkdir -p out; say() { echo "[$(date +%T)] $*"; }
old() { local o=$1; shift; [ -s "$o" ] || return 0; for i in "$@"; do [ "$i" -nt "$o" ] && return 0; done; return 1; }
[ -s timeline.json ] || { echo "no timeline.json: record the voice first (step 5)"; exit 1; }
for f in fonts/kalam700.woff2 fonts/caveat600.woff2 fonts/patrickhand.woff2; do [ -s "$f" ] || { mkdir -p fonts; cp "$P/engine/$f" fonts/; }; done
[ -s glyphs.json ] || cp "$P/engine/glyphs.json" .
if [ -f retime.py ]; then python3 retime.py; fi; [ -s plan.json ] || { echo "no plan.json (Remotion cards)"; exit 1; }
if [ -f build.sh ]; then sh build.sh; elif [ -f film.js ] && ! grep -q toon.js index.html 2>/dev/null; then cat $P/engine/partA.js $P/engine/partI.js $P/engine/partS.js $P/engine/partL.js film.js $P/engine/partE.js > index.html; fi
if [ -d engine ]; then :; else cp "$P/engine/cues_words.mjs" .; node cues_words.mjs; fi
node "$P/seo/srt.mjs" timeline.json captions.srt || { rm -f captions.srt; echo "no word times (backup voice): set meta.no_subtitles"; }
if old out/video.mp4 film.js timeline.json; then say "render"; (cd "$LIB" && node core/render/events.mjs "$F" && node core/render/video.mjs "$F" --fps 30 --workers 3 --size 1080x1920 --out "$F/out/video.mp4") > render.log 2>&1 || { tail -5 render.log; exit 1; }; fi
if old out/mix.wav out/video.mp4 timeline.json; then say "sound"; if [ -f mix.py ]; then "$LIB/.venv/bin/python" mix.py > mix.log 2>&1 || { tail -5 mix.log; exit 1; }; else cp "$P/engine/mix_gen.py" .; "$LIB/.venv/bin/python" mix_gen.py > mix.log 2>&1 || { tail -5 mix.log; exit 1; }; fi; fi
if old master.mp4 out/video.mp4 out/mix.wav; then say "mux"; sed 's/-crf 19 /-crf 15 /' "$LIB/core/render/mux.sh" > mux15.sh; LEMO_COLOR=bt709 sh mux15.sh out/video.mp4 out/mix.wav master.mp4 30 0 > mux.log 2>&1 || { tail -5 mux.log; exit 1; }; fi
if old .cards_done master.mp4 plan.json; then say "Remotion"; node "$P/motion/motion.mjs" plan.json master.mp4 master_mg.mp4 > motion.log 2>&1 || { tail -5 motion.log; exit 1; }; echo ok > .cards_done; fi
if old video.mp4 .cards_done; then say "full-quality file"; bash "$P/finish_hq.sh" master_mg.mp4 video.new.mp4; mv video.new.mp4 video.mp4; fi
say "checks"; if [ ! -s captions.srt ]; then echo "PASS skipped: backup voice" > sync.txt; else /root/voices/venv/bin/python "$P/voice/check_sync.py" "$F" video.mp4 2>/dev/null | tail -1 | tee sync.txt; fi; grep -q PASS sync.txt
ffmpeg -hide_banner -nostats -i video.mp4 -af loudnorm=print_format=summary -vn -f null - 2>&1 | grep -E "Input (Int|True)" | tee loud.txt
say "FILM OK"
