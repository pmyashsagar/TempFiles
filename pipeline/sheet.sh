#!/usr/bin/env bash
# Contact sheet of stills: bash pipeline/sheet.sh work/<slug> <name> 0 2.5 6 ...   -> work/<slug>/st_<name>/sheet.png (assembles index.html from film.js first)
set -euo pipefail
. "$(dirname "$0")/env.sh"; P=$REPO/pipeline; F=$(cd "$1" && pwd); O=$F/st_$2; shift 2; mkdir -p "$O"; bash "$P/assemble.sh" "$F"
cd "$LIB"; node core/render/still.mjs "$F" "$@" --out "$O" --size 1080x1920 2>&1 | grep -v "\[note\|jpg" || true
cd "$O"; "$LIB/.venv/bin/python" - "$@" <<'PY'
import glob, sys
from PIL import Image
want=[float(x) for x in sys.argv[1:]]; fs=[f for f in sorted(glob.glob('t_*.jpg'),key=lambda f:float(f[2:-4])) if any(abs(float(f[2:-4])-w)<.02 for w in want)]
assert fs, 'no stills'; n=min(7,len(fs)); s=Image.new('RGB',(n*300,-(-len(fs)//n)*535),'white')
for i,f in enumerate(fs): s.paste(Image.open(f).resize((296,526)),((i%n)*300,(i//n)*535))
s.save('sheet.png'); print(len(fs),'stills ->','sheet.png')
PY
