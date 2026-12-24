#!/bin/sh
# Start-of-run check, about 10 s: sh pipeline/preflight.sh   Prints OK / MISSING per item. MISSING never ends the run: use the backup named in RUNBOOK_CREATE "IF SOMETHING BREAKS".
cd "$(dirname "$0")/.." || exit 1; bad=0
say() { if [ "$1" = 0 ]; then echo "OK      $2"; else echo "MISSING $2"; bad=$((bad + 1)); fi; }
for f in engine/partA.js engine/partI.js engine/partE.js engine/partL.js engine/cues_words.mjs engine/mix_gen.py engine/glyphs.json engine/fonts/kalam700.woff2 engine/fonts/caveat600.woff2 engine/fonts/patrickhand.woff2 looks/example_oneline/film.js looks/README.md looks/midcentury/README.md looks/midcentury/engine/toon.js voice/setup.sh voice/say.py voice/check_sync.py voice/steady.py voice/hear.py voice/voices.json motion/motion.mjs cover/make_cover.mjs finish_hq.sh finish_film.sh check_run.mjs script/IG_REEL.md example/meta.json seo/KEYWORDS.md seo/PLATFORMS.md seo/WHAT_WORKS.md seo/srt.mjs seo/check_meta.mjs seo/suggest.mjs seo/build_posts.mjs styles/get_library.sh styles/STYLE_MENU.md; do [ -s "pipeline/$f" ] || say 1 "file pipeline/$f"; done
for c in node python3 git curl; do command -v $c >/dev/null; say $? "tool $c"; done
node -e "require('playwright')" 2>/dev/null; say $? "tool playwright"
for u in https://itsmynotebook.com/blog/rss.xml https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/resolve/main/config.json "https://fonts.googleapis.com/css2?family=Kalam:wght@700" https://pypi.org/simple/qwen-tts/ https://registry.npmjs.org/remotion https://raw.githubusercontent.com/pmyashsagar/TempFiles/main/README.md; do curl -sfL -m 20 -o /dev/null "$u"; say $? "site $(echo "$u" | cut -d/ -f3)"; done
git ls-remote -q https://github.com/lemomo-ai/lemo-opuscar.git HEAD >/dev/null 2>&1; say $? "style library (backup: the READY styles are in pipeline/looks and pipeline/engine)"
python3 -c "import json; d=json.load(open('state/posted.json')); assert d['_last_run']" 2>/dev/null; say $? "state/posted.json"
free=$(df -Pk / | awk 'NR==2 {print int($4 / 1048576)}'); [ "$free" -ge 30 ]; say $? "disk: $free GB free (30 needed; less: install the voices without clone)"
[ $bad = 0 ] && echo "PREFLIGHT OK" || echo "PREFLIGHT: $bad missing"
