#!/bin/sh
# Fetch the full Lemo-Opuscar library (99 styles: guides + demo code) for reading. Free, ~5 s, ~260 MB, outside this repository.
# usage: sh pipeline/styles/get_library.sh   -> prints STYLES=<path>. Pinned to the version the menu was checked against.
set -e; D=${LEMO_DIR:-/root/lemo-styles}; V=439b98af08b0
if [ ! -d "$D/styles" ]; then git clone -q --filter=blob:limit=400k https://github.com/lemomo-ai/lemo-opuscar.git "$D"; fi
git -C "$D" checkout -q $V 2>/dev/null || echo "note: pinned version not available, using the newest" >&2
[ "$(ls "$D"/styles/*/STYLE.md | wc -l)" -ge 90 ] || { echo "library incomplete" >&2; exit 1; }
echo "STYLES=$D/styles"
