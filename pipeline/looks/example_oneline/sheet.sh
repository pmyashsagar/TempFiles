P=$(cd "$(dirname "$0")" && pwd); O=$P/st_$1; shift; mkdir -p $O; cd /home/user/tempfiles/lib; node core/render/still.mjs $P "$@" --out $O --size 1080x1920 2>&1 | grep -v "\[note\|jpg"; cd $O; python3 - <<'PY'
from PIL import Image; import glob
fs=sorted(glob.glob('t_*.jpg'),key=lambda f:float(f[2:-4])); n=7; r=(len(fs)+n-1)//n
s=Image.new('RGB',(n*300,r*535),'white')
for i,f in enumerate(fs): s.paste(Image.open(f).resize((296,526)),((i%n)*300,(i//n)*535))
s.save('sheet.png')
PY
