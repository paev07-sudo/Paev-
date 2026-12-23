"""The mentor is locked: same drawing, same voice, same closing line in every episode.
`python3 tools/check_lock.py` fails (exit 1) if any locked piece changed; `--update` re-seals
(only when the person who owns the series asked for a change to Sacha)."""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCK = os.path.join(ROOT, 'serie', 'lock.json')


def h(b):
    return hashlib.sha256(b).hexdigest()[:16]


def block(path, start, end):
    s = open(os.path.join(ROOT, path), encoding='utf-8').read()
    a = s.index(start)
    b = s.index(end, a)
    return s[a:b].encode()


def pieces():
    lines = json.load(open(os.path.join(ROOT, 'sound', 'lines.json')))
    cta = [l for l in lines['lines'] if l['id'] == 'cta']
    return {
        'look: SACHA in video/src/rig/cast.tsx': h(block('video/src/rig/cast.tsx', '// ======================= SACHA', '\n// =======================')),
        'voice reference sound/refs/ref_sacha.wav': h(open(os.path.join(ROOT, 'sound/refs/ref_sacha.wav'), 'rb').read()),
        'voice settings voices.sacha in sound/lines.json': h(json.dumps(lines['voices'].get('sacha'), sort_keys=True).encode()),
        'closing audio sound/fixed/cta_sacha_2.wav': h(open(os.path.join(ROOT, 'sound/fixed/cta_sacha_2.wav'), 'rb').read()),
        'closing line is last and fixed': h(json.dumps(cta and [cta[0]['text'], cta[0]['fixed'], lines['lines'][-1]['id']]).encode()),
        'end card video/src/ui/cta.tsx': h(open(os.path.join(ROOT, 'video/src/ui/cta.tsx'), 'rb').read()),
        'mentor moves video/src/rig/keys.ts': h(open(os.path.join(ROOT, 'video/src/rig/keys.ts'), 'rb').read()),
        'seat: sacha in the middle (Office.tsx)': h(re.search(rb'sacha: \{[^}]*\}', open(os.path.join(ROOT, 'video/src/scene/Office.tsx'), 'rb').read()).group(0)),
    }


now = pieces()
if '--update' in sys.argv:
    json.dump(now, open(LOCK, 'w'), indent=1, ensure_ascii=False)
    print('sealed', LOCK)
    sys.exit(0)
ref = json.load(open(LOCK))
bad = [k for k in ref if ref[k] != now.get(k)]
for k in ref:
    print(('OK     ' if k not in bad else 'CHANGED'), k)
if bad:
    print('\nLOCK BROKEN: restore these from git (git checkout <base> -- <file>) before rendering.')
    sys.exit(1)
print('mentor lock ok')
