"""Checks an episode against the rules of serie/RUNBOOK.md that a number can settle. Reads every frame.
Usage: python3 tools/qa.py <video.mp4> [out.json]      (needs sound/plan.json, written by video/cues.mjs)
Exit 1 if a rule is broken. It proves something is wrong, never that the video is good: look at the sheets too."""
import json, os, re, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video = sys.argv[1]
plan = json.load(open(os.path.join(ROOT, 'sound', 'plan.json')))
W, H, FPS = 270, 480, 30           # a quarter of 1080x1920
BG = np.array([243, 241, 236])     # panel background (theme.color.ui)
END = plan['end'] - 0.3            # the closing card is fixed for the series: not judged here
fails, warns = [], []


def box(x0, x1, y0, y1):
    return slice(y0 // 4, y1 // 4), slice(x0 // 4, x1 // 4)


FULL = box(120, 960, 892, 1480)       # the whole panel, inside the safe area
CONTENT = box(120, 960, 1044, 1480)   # under the top card, inside the safe area
RAIL = box(972, 1080, 868, 1490)      # TikTok buttons
LOW = box(0, 1080, 1576, 1920)        # TikTok post text
PANEL = box(0, 1080, 840, 1490)
SCENE = box(0, 1080, 0, 780)

ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
full, content, rail, low, change, scene = [], [], [], [], [], []
prev = seen = None
while True:
    buf = ff.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    f = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.int16)
    ink = np.abs(f - BG).max(2)
    full.append((ink[FULL] > 13).mean())
    content.append((ink[CONTENT] > 13).mean())
    rail.append((ink[RAIL] > 30).mean())
    low.append((ink[LOW] > 30).mean())
    p = f[PANEL]
    change.append(0 if prev is None else np.abs(p - prev).mean())
    prev = p
    s = f[SCENE]
    # the share of the scene that changes a lot from one frame to the next: a moving object, not a breathing body
    scene.append(0 if seen is None else (np.abs(s - seen).max(2) > 60).mean())
    seen = s
ff.wait()
n = len(content)
t = np.arange(n) / FPS
full, content, rail, low, change, scene = map(np.array, (full, content, rail, low, change, scene))


def runs(mask, least):
    """Stretches of True lasting at least `least` seconds, as (start, end)."""
    out, a = [], None
    for i, m in enumerate(list(mask) + [False]):
        if m and a is None:
            a = i
        elif not m and a is not None:
            if (i - a) / FPS >= least:
                out.append((round(a / FPS, 2), round(i / FPS, 2)))
            a = None
    return out


span = lambda r: ', '.join(f'{a:.1f}-{b:.1f} s' for a, b in r)
body = t < END

r = runs((full < 0.04) & body, 0)
if r: fails.append('panneau vide entre deux visuels (même une image se voit : garder l\'ancien jusqu\'au nouveau) : ' + ', '.join(f'{a:.2f}-{b:.2f} s' for a, b in r))
r = runs((content < 0.03) & body, 1.5)
if r: fails.append(f'panneau vide sous la carte du haut plus de 1,5 s : {span(r)}')
r = runs((rail > 0.004) & body, 0.3)
if r: fails.append(f'contenu sous les boutons TikTok (x > 972) : {span(r)}')
r = runs((low > 0.004) & body, 0.3)
if r: fails.append(f'contenu sous le texte du post (y > 1576) : {span(r)}')
r = runs((change < 0.05) & body, 5.0)
if r: warns.append(f'rien de nouveau dans le panneau pendant plus de 5 s : {span(r)}')

# sounds: something must change in the panel (or in the scene, for a cue marked `scene`), or the camera must cut, when a sound plays
cuts = [s['t'] for s in plan['shots']]
for c in plan['sfx']:
    a, b = int((c['at'] - 0.10) * FPS), int((c['at'] + 0.20) * FPS) + 1
    moved = change[max(0, a):b].max() if b > 0 and a < n else 0
    if c.get('scene'):  # an object that jumps changes 5 % of the scene in one frame, a talking body rarely does; cuts are left out
        calm = [scene[i] for i in range(max(0, a), min(b, n)) if not any(-2 < i - x * FPS < 3 for x in cuts)]
        if calm and max(calm) > 0.05:
            warns.append(f"son « {c['fx']} » à {c['at']:.2f} s posé sur un mouvement du décor : le vérifier sur moments_*.png")
            continue
    if moved < 0.12 and not any(abs(x - c['at']) < 0.1 for x in cuts):
        fails.append(f"son « {c['fx']} » à {c['at']:.2f} s sans rien qui bouge à l'image")

# shots
shots = sorted((s for s in plan['shots'] if s['t'] < plan['end']), key=lambda s: s['t'])
ends = [s['t'] for s in shots[1:]] + [plan['end']]
for s, e in zip(shots, ends):
    d = e - s['t']
    name = f"{s['size']}{' ' + s['on'] if s.get('on') else ''} à {s['t']:.1f} s"
    if d < 1.0: fails.append(f'plan trop court ({d:.1f} s) : {name}')
    if d > 7.0: fails.append(f'plan trop long ({d:.1f} s, 7 s au plus) : {name}')
if len(shots) < 7: fails.append(f'{len(shots)} plans avant la fin fixe (7 au moins)')
if shots and not any(s['size'] == 'close' for s in shots): warns.append('aucun gros plan')

# captions
UNIT = re.compile(r'^([%$€]|pips?\b|lots?\b|euros?\b|dollars?\b|points?\b|fois\b)', re.I)
pages = plan['pages']
for p, q in zip(pages, pages[1:] + [None]):
    ws = [w['w'] for w in p['words']]
    text = ' '.join(ws)
    if re.match(r'^[%$€]', ws[0]) or re.match(r'^\d{3}\b', ws[0]) and q is not None and pages.index(p) and re.search(r'\d$', pages[pages.index(p) - 1]['words'][-1]['w']):
        fails.append(f"sous-titre coupé dans un nombre à {p['s']:.1f} s : « {text} »")
    if q and re.search(r'\d$', ws[-1]) and UNIT.match(q['words'][0]['w']):
        fails.append(f"nombre séparé de son unité à {p['s']:.1f} s : « {text} | {q['words'][0]['w']} »")
    if len(text) > 20: warns.append(f"sous-titre long à {p['s']:.1f} s : « {text} »")
if pages[0]['s'] > 0.6: fails.append(f"premier mot à {pages[0]['s']:.1f} s (0,6 s au plus)")

# rhythm
for a, b in zip(plan['lines'], plan['lines'][1:]):
    if b['start'] - a['end'] > 0.7: warns.append(f"blanc de {b['start'] - a['end']:.1f} s entre {a['id']} et {b['id']}")

out = {'ok': not fails, 'fails': fails, 'warnings': warns, 'shots': len(shots), 'sounds': len(plan['sfx']), 'panel_fill_median': round(float(np.median(content[body])), 3)}
if len(sys.argv) > 2:
    json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
for x in fails: print('ÉCHEC   ', x)
for x in warns: print('À VOIR  ', x)
print('qa ok' if not fails else f'qa : {len(fails)} échec(s)', f"· {len(shots)} plans · {len(plan['sfx'])} sons · panneau rempli à {out['panel_fill_median'] * 100:.0f} % (médiane)")
sys.exit(1 if fails else 0)
