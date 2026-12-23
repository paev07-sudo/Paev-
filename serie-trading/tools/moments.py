"""Sheets of the fast moments, which the 2 images/s sheets miss: around every cut and every sound, the frame before,
the frame itself, then 3 and 8 frames later. Look for a cut hand or face at the edge, a flash, two things on top of
each other during a change.

Usage: python3 tools/moments.py <video.mp4> <out_dir> [more times in seconds...]   (needs sound/plan.json)
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, out = sys.argv[1], sys.argv[2]
plan = json.load(open(os.path.join(ROOT, 'sound', 'plan.json')))
FPS, W, H, CROP = 30, 236, 420, 350  # the bottom of the screen is TikTok's text: left out
OFFSETS = (-1, 0, 3, 8)
times = [(s.get('at', s.get('t')), 'plan') for s in plan['shots'][1:]] + [(c['at'], c['fx']) for c in plan['sfx']] + [(float(t), 'demandé') for t in sys.argv[3:]]
moments = []
for t, name in sorted(times):
    f = round(t * FPS)
    if moments and f - moments[-1][0] <= 2:  # a sound on a cut: one moment
        moments[-1][1].add(name)
    else:
        moments.append((f, {name}))

want = {max(0, f + o) for f, _ in moments for o in OFFSETS}
ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
frames, n = {}, 0
while True:
    buf = ff.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    if n in want:
        frames[n] = np.frombuffer(buf, np.uint8).reshape(H, W, 3)[:CROP]
    n += 1
ff.wait()

font = ImageFont.load_default(size=16)
per, k = 6, 0
for page in range(0, len(moments), per):
    sheet = Image.new('RGB', (W * 8 + 12, (CROP + 24) * 3), 'white')
    draw = ImageDraw.Draw(sheet)
    for j, (f, names) in enumerate(moments[page:page + per]):
        x0, y0 = (j % 2) * (W * 4 + 12), (j // 2) * (CROP + 24)
        draw.text((x0 + 4, y0 + 2), f"{f / FPS:.2f} s   {' + '.join(sorted(names))}   (avant, pile, +3, +8 images)", 'black', font)
        for i, o in enumerate(OFFSETS):
            if max(0, f + o) in frames:
                sheet.paste(Image.fromarray(frames[max(0, f + o)]), (x0 + i * W, y0 + 22))
    k += 1
    sheet.save(os.path.join(out, f'moments_{k}.png'))
print(f'{len(moments)} moments rapides -> {k} planches moments_*.png')
