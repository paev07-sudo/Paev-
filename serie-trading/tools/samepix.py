"""Compares two renders of the same episode image by image: which moments and which areas changed.
After a last correction, proves that nothing else moved. One value = a 10 x 10 px square.
Usage: python3 tools/samepix.py before.mp4 after.mp4"""
import subprocess
import sys

import numpy as np

W, H = 108, 192


def frames(path):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while len(d := p.stdout.read(W * H)) == W * H:
        yield np.frombuffer(d, np.uint8).reshape(H, W).astype(np.int16)


limit = float(sys.argv[3]) if len(sys.argv) > 3 else 24
groups, n, changed = [], 0, 0
for i, (a, b) in enumerate(zip(frames(sys.argv[1]), frames(sys.argv[2]))):
    n = i + 1
    diff = np.abs(a - b)
    if not (diff > limit).any():
        continue
    changed += 1
    r, c = np.where(diff > limit)
    box = [c.min() * 10, r.min() * 10, (c.max() + 1) * 10, (r.max() + 1) * 10]
    if groups and i - groups[-1][1] <= 2:
        g = groups[-1]
        g[1], g[3] = i, max(g[3], int(diff.max()))
        g[2] = [min(g[2][0], box[0]), min(g[2][1], box[1]), max(g[2][2], box[2]), max(g[2][3], box[3])]
    else:
        groups.append([i, i, box, int(diff.max())])
print(f'{n} images comparées, {changed} différentes')
for a, b, (x0, y0, x1, y1), top in groups:
    print(f'{a / 30:6.2f}-{b / 30:6.2f} s  x {x0}-{x1}  y {y0}-{y1}  écart {top}')
