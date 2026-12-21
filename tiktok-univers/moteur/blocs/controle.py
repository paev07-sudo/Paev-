#!/usr/bin/env python3
"""Contrôle d'un épisode rendu : images manquantes, noires, figées, flashs d'une image, et planche finale (une image par plan).

    python3 controle.py <episode> [dossier d'images]      -> texte + rendu/controle-1.jpg…
"""
import json, os, re, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont

ep = os.path.abspath(sys.argv[1]); D = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ep, 'rendu', 'images'); T = json.load(open(os.path.join(ep, 'timings.json'))); FPS = 30
fs = sorted(f for f in os.listdir(D) if f.endswith('.jpg')); N = round(T['duree'] * FPS); print(f'{len(fs)} images sur {N}')


def lire(f, c=8):
    im = Image.open(os.path.join(D, f)); im.draft('RGB', (im.width // c, im.height // c)); return np.asarray(im.convert('RGB').resize((68, 120), Image.BILINEAR), np.float32)


with ThreadPoolExecutor(3) as ex: V = np.stack(list(ex.map(lire, fs)))
ix = [int(f[:5]) for f in fs]; d = np.abs(V[1:] - V[:-1]).mean((1, 2, 3)); lum = V.mean((1, 2, 3)); alertes, vifs = [], []
SECOUSSES = set(re.findall(r'^ +(\w+): (?:s => )?\(?\{[^\n]*\bsecousse: \[\[', open(os.path.join(ep, 'episode.js')).read(), re.M))
for i, l in zip(ix, lum):
    if l < 12 or l > 243: alertes.append(f'{i / FPS:6.2f} s : image presque {"noire" if l < 12 else "blanche"} ({l:.0f})')
for p in T['plans']:
    a, b = p['debut'] * FPS, p['fin'] * FPS; q = [k for k in range(len(d)) if ix[k] + .5 >= a and ix[k + 1] + .5 < b and ix[k + 1] == ix[k] + 1]
    if len(q) < 5: continue
    m = np.median(d[q])
    if m < .05: alertes.append(f"{p['debut']:6.2f} s : plan {p['id']} presque figé")
    if p['id'] in SECOUSSES: continue  # tremblement de caméra voulu
    # flash : une image très différente de ses deux voisines, qui se ressemblent entre elles = défaut certain
    for k in q[1:]:
        if min(d[k - 1], d[k]) > 7 and np.abs(V[k + 1] - V[k - 1]).mean() < .35 * min(d[k - 1], d[k]): alertes.append(f"{ix[k] / FPS:6.2f} s : FLASH d'une image dans {p['id']}")
    v = [k for k in q if d[k] > 9 and d[k] > 4 * m + 3]
    if v: vifs.append(f"{p['id']} {'/'.join(f'{(ix[k + 1] - a) / FPS:.2f}' for k in v[:1] + v[-1:])} s")
print('\n'.join(alertes) or 'aucune anomalie'); print('mouvements vifs (zoom, secousse, geste : à vérifier seulement si ce n\'est pas voulu) :', ', '.join(vifs) or 'aucun'); print(f'mouvement moyen {np.median(d):.1f}')
try: ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except OSError: ft = ImageFont.load_default()
vw, vh, cols, par = 182, 324, 11, 33
for g in range(0, len(T['plans']), par):
    L = T['plans'][g:g + par]; im = Image.new('RGB', (cols * (vw + 4), -(-len(L) // cols) * (vh + 22)), '#101014'); w = ImageDraw.Draw(im)
    for k, p in enumerate(L):
        f = os.path.join(D, f"{int((p['debut'] + (p['fin'] - p['debut']) * .6) * FPS):05d}.jpg"); x, y = (k % cols) * (vw + 4), k // cols * (vh + 22); w.text((x + 3, y + 2), f"{p['id']} {p['debut']:.1f}s", fill='#ffe08a', font=ft)
        if os.path.exists(f): im.paste(Image.open(f).convert('RGB').resize((vw, vh), Image.LANCZOS), (x, y + 18))
    n = os.path.join(ep, 'rendu', f'controle-{g // par + 1}.jpg'); im.save(n, quality=88); print(n)
