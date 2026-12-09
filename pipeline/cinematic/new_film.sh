#!/usr/bin/env bash
# Start (or refresh) a history-film project for the daily pipeline.
# Usage: pipeline/cinematic/new_film.sh <project-folder>
# Copies the brand fonts into <project>/fonts with the role names engine.py / captions.py / extras.py look for,
# puts the local world map in <project>/data (no CDN needed), and creates the folders the skill scripts expect.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
P="${1:?project folder}"
mkdir -p "$P"/{fonts,data,assets/photos,audio,out,stills}
cp "$HERE/fonts/cond.ttf"        "$P/fonts/cond.ttf"       # Bebas Neue: big condensed titles (OFL)
cp "$HERE/fonts/hand.ttf"        "$P/fonts/hand.ttf"       # Homemade Apple: handwriting on recreated letters (Apache 2.0)
cp "$HERE/fonts/kalam700.ttf"    "$P/fonts/nbtitle.ttf"    # Kalam Bold: It's My Notebook brand title (OFL)
cp "$HERE/fonts/patrickhand.ttf" "$P/fonts/nbcap.ttf"      # Patrick Hand: notebook captions + end card (OFL)
cp "$HERE/fonts/LICENSES.txt"    "$P/fonts/LICENSES.txt"
cp "$HERE/data/countries-50m.json" "$P/data/countries-50m.json"
echo "ready: $P  (map source for map.json: \"data/countries-50m.json\", object \"countries\")"
