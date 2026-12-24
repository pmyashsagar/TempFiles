#!/usr/bin/env bash
# Puts everything a film needs into its folder and builds index.html from film.js: bash pipeline/assemble.sh work/<slug>   (sheet.sh and finish_film.sh call it)
set -euo pipefail
P=$(cd "$(dirname "$0")" && pwd); cd "$1"
for f in fonts/kalam700.woff2 fonts/caveat600.woff2 fonts/patrickhand.woff2; do [ -s "$f" ] || { mkdir -p fonts; cp "$P/engine/$f" fonts/; }; done
[ -s glyphs.json ] || cp "$P/engine/glyphs.json" .
[ -f looks/base.js ] || { mkdir -p looks; cp -r "$P"/looks/*.js "$P/looks/fonts" looks/; }
if [ -f build.sh ]; then sh build.sh; elif [ -f film.js ] && ! grep -q toon.js index.html 2>/dev/null; then cat "$P"/engine/part{A,I,S,L}.js film.js "$P/engine/partE.js" > index.html; fi
if [ ! -d engine ] && [ -s timeline.json ]; then cp "$P/engine/cues_words.mjs" .; node cues_words.mjs; fi
