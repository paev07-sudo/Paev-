"""Temporary timeline with estimated times, so the pictures can be built and checked while the voices are still being
recorded (`produce.sh guess`). Lines already recorded in sound/cb/ keep their real length. `produce.sh timeline` replaces
it with the real word times: never render an episode on this one."""
import json, os, re, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def glue(text):  # same rule as tools/voice.py
    out = []
    for tok in text.split():
        number = out and re.search(r'\d$', out[-1])
        if out and not re.search(r'[\wÀ-ÿ%$€]', tok) or number and re.match(r'[%$€]', tok):
            out[-1] += '\u00a0' + tok
        else:
            out.append(tok)
    return out


def length(line):
    for f in (line.get('fixed'), f"sound/cb/{line['id']}.wav"):
        if f and os.path.exists(os.path.join(ROOT, f)):
            with wave.open(os.path.join(ROOT, f)) as w:
                return w.getnframes() / w.getframerate()
    return max(0.7, len(line['say']) * 0.055 + 0.15)


t, lines = 0.12, []
for l in json.load(open(os.path.join(ROOT, 'sound', 'lines.json')))['lines']:
    words, dur = glue(l['text']), length(l)
    weight = [max(2, len(w)) for w in words]
    s, ws = t, []
    for w, k in zip(words, weight):
        e = s + dur * k / sum(weight)
        ws.append({'w': w, 's': round(s, 3), 'e': round(e - 0.02, 3)})
        s = e
    mouth = [{'s': round(t + i * 0.12, 3), 'e': round(t + i * 0.12 + 0.12, 3), 'v': 'CDBEHAFG'[i % 8]} for i in range(int(dur / 0.12))]
    lines.append({'id': l['id'], 'who': l['who'], 'text': l['text'], 'start': round(t, 3), 'end': round(t + dur, 3), 'words': ws, 'mouth': mouth})
    t += dur + (l.get('pause', 0.3) if l['id'] != 'cta' else 0)
json.dump({'duration': round(t, 3), 'lines': lines}, open(os.path.join(ROOT, 'video/src/data/timeline.json'), 'w'), ensure_ascii=False, indent=1)
print(f'timeline PROVISOIRE : {t + 1.9:.1f} s')
for l in lines:
    print(f"{l['id']:4} {l['start']:6.2f} {l['end']:6.2f}  {l['text']}")
