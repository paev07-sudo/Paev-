"""Assemble les vignettes d'une planche-contact. planche.py <vignettes> <sortie sans extension> <colonnes> <largeur> <lignes par page>"""
import sys, json, glob, os
from PIL import Image, ImageDraw, ImageFont
src, out, cols, vw, lig = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
liste = json.load(open(os.path.join(src, 'liste.json'))); vh = vw * 16 // 9
try: ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError: ft = ImageFont.load_default()
for f in glob.glob(out + '-*.jpg'): os.remove(f)
par = cols * lig
for pg in range(0, len(liste), par):
    lot = liste[pg:pg + par]; r = (len(lot) + cols - 1) // cols; im = Image.new('RGB', (cols * (vw + 4), r * (vh + 24)), '#101014'); d = ImageDraw.Draw(im)
    for k, (i, u, dur) in enumerate(lot):
        p = os.path.join(src, f'{pg + k:04d}.jpg'); x, y = (k % cols) * (vw + 4), (k // cols) * (vh + 24)
        if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((vw, vh), Image.LANCZOS), (x, y + 20))
        d.text((x + 3, y + 2), f'{i} {u:g} ({dur}s)', fill='#ffe08a', font=ft)
    n = f'{out}-{pg // par + 1}.jpg'; im.save(n, quality=88); print(n)
