"""Puts the real times of video/src/data/timeline.json into the table of script.md (first column of times, and `length`).
Usage, after `produce.sh timeline`: python3 tools/script_times.py"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lines = json.load(open(os.path.join(ROOT, 'video/src/data/timeline.json')))['lines']
path = os.path.join(ROOT, 'script.md')
rows = open(path).read().split('\n')
clock = lambda t: '%d:%04.1f' % (t // 60, t % 60)
done = 0
for i, row in enumerate(rows):
    m = re.match(r'\| (\d+) \| [\d:.]+-[\d:.]+ \| (\w+): "([^"]*)"(.*)$', row)
    if not m:
        continue
    k = int(m[1]) - 1
    a = 0 if k == 0 else lines[k]['start']
    b = lines[k + 1]['start'] if k + 1 < len(lines) else lines[k]['end']
    rows[i] = f'| {k + 1} | {clock(a)}-{clock(b)} | {m[2]}: "{m[3]}"{m[4]}'
    done += 1
text = re.sub(r'^length: .*$', 'length: %ds' % round(lines[-1]['end']), '\n'.join(rows), flags=re.M)
open(path, 'w').write(text)
print(done, 'lignes mises à l’heure')
