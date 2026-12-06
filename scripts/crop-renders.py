# Auto-crops each render to its content and re-centres it on a 5:4 transparent canvas.
from PIL import Image
import glob
for f in glob.glob('public/renders/*.png'):
    im = Image.open(f).convert('RGBA')
    a = im.split()[3].point(lambda v: 255 if v > 12 else 0)
    bb = a.getbbox()
    if not bb: continue
    x0, y0, x1, y1 = bb
    w, h = x1 - x0, y1 - y0
    m = 0.07
    cw, ch = w * (1 + 2 * m), h * (1 + 2 * m)
    if cw / ch > 1.25: ch = cw / 1.25
    else: cw = ch * 1.25
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box = (int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))
    out = im.crop(box).resize((1000, 800), Image.LANCZOS)
    out.save(f, optimize=True)
    print('cropped', f)
