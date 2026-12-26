"""Expressive voices with Chatterbox Multilingual (MIT, local CPU): every line is cloned from a
per-character reference clip, rendered in several takes, transcribed with faster-whisper and the
best take is kept (fewest wrong words, clearest without knowing the script, then natural pace). Trailing babble (a known failure of
the model) is cut after the last scripted word.

Usage: HF_HUB_DISABLE_XET=1 /opt/serie/venv/bin/python tools/cb_voice.py [takes=3] [ids,...]
ALL=1 records every take instead of stopping at the first good one (to choose between them on the finished sound).
Voice refs: sound/refs/ref_<who>.wav (LOCKED for sacha). Lines with "fixed" are never generated.
Reads sound/lines.json (voices.<who>.ref, .ex, .cfg ; lines[].ex overrides), writes sound/cb/<id>.wav
and sound/cb/report.json. tools/voice.py then uses these files instead of Piper.
"""
import difflib, json, os, sys, zlib
import numpy as np
import torch

_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, 'map_location': 'cpu'})
import torchaudio as ta  # noqa: E402
from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

from words import match, sound, toks  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REFS = os.path.join(ROOT, 'sound', 'refs')
WM = os.path.join(os.environ.get('SERIE_TOOLS', '/opt/serie'), 'fw-small')
TAKES = int(sys.argv[1]) if len(sys.argv) > 1 else 3
ONLY = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
cfg = json.load(open(os.path.join(ROOT, 'sound', 'lines.json')))
out = os.path.join(ROOT, 'sound', 'cb')
os.makedirs(os.path.join(out, 'takes'), exist_ok=True)  # every take is kept there, to choose another one without recording again
rep_path = os.path.join(out, 'report.json')
report = json.load(open(rep_path)) if os.path.exists(rep_path) else {}


def cold_listen(y16, say):
    """The take heard by someone who has NOT read the script. With the script as a hint (below, for the timings), the
    transcription repairs mumbled words and calls every take perfect."""
    segs, _ = wm.transcribe(y16, language='fr')
    text = ' '.join(s.text.strip() for s in segs)
    return match(say, text)[0], text


def level(x):
    return float(np.sqrt(np.mean(x ** 2) + 1e-12))


def natural_end(y, sr, t, limit):
    """Where to cut after the last word: not in the middle of a long final « s », but once the sound has died away
    (0.5 s more at most, and never past `limit`, where the babble starts)."""
    h, i = int(sr * 0.01), int(t * sr)
    stop = min(len(y), int(min(t + 0.5, limit) * sr))
    while i + h <= stop and level(y[i: i + h]) > level(y) * 10 ** (-28 / 20):
        i += h
    return min(i, len(y)) / sr


def chopped(y, sr):
    """The model sometimes stops while the last sound is still loud: it is heard as a small glitch."""
    return level(y[-int(sr * 0.02):]) > level(y) * 10 ** (-20 / 20)


model = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))

# On very short lines the model sometimes never stops and babbles for 40 s (minutes of computing, cut afterwards).
# The budget below is about twice the length of the line: a normal take ends long before and is not changed.
budget = 1000
_inference = model.t3.inference
model.t3.inference = lambda *a, **k: _inference(*a, **{**k, 'max_new_tokens': min(k.get('max_new_tokens') or 1000, budget)})
wm = WhisperModel(WM, device='cpu', compute_type='int8')

for line in cfg['lines']:
    if (ONLY and line['id'] not in ONLY) or line.get('fixed'):
        continue
    v = cfg['voices'][line['who']]
    ref = os.path.join(REFS, v['ref'])
    ex = line.get('ex', v.get('ex', 0.6))
    cw = line.get('cfg', v.get('cfg', 0.5))
    want = [sound(w) for w in toks(line['say'])]
    budget = int(25 * (len(want) / 2 + 3))  # 25 speech tokens per second
    best = None
    for k in range(TAKES):
        torch.manual_seed(1000 + k * 17 + zlib.crc32(line['id'].encode()) % 997)
        wav = model.generate(line['say'], language_id='fr', audio_prompt_path=ref, exaggeration=ex, cfg_weight=cw, temperature=0.75)
        y = wav.squeeze(0).numpy().astype(np.float32)
        y16 = ta.functional.resample(torch.from_numpy(y), model.sr, 16000).numpy()
        segs, _ = wm.transcribe(y16, language='fr', word_timestamps=True, initial_prompt=line['say'])
        words = [(w.word, w.start, w.end) for s in segs for w in s.words]
        heard = []
        for w, s, e in words:
            for t in toks(w):
                heard.append((sound(t), s, e))
        sm = difflib.SequenceMatcher(None, want, [h[0] for h in heard], autojunk=False)
        hit = sum(b.size for b in sm.get_matching_blocks())
        # end of the last scripted word that was heard; everything after it is babble
        last = max((b.b + b.size - 1 for b in sm.get_matching_blocks() if b.size), default=len(heard) - 1)
        end = heard[last][2] + 0.15 if heard else len(y) / model.sr
        tail = len(heard) - 1 - last if heard else 0  # said after the script: cut off below
        extra = len(heard) - hit - tail  # said before or inside it: stays in the take, so it must not be there
        miss = len(want) - hit
        dur = natural_end(y, model.sr, min(end, len(y) / model.sr), heard[last + 1][1] if tail else 1e9)
        cut = chopped(y[: int(dur * model.sr)], model.sr)
        if cut:  # it never dies: cut after the word as heard, and let the last sound fade
            dur = min(end, len(y) / model.sr)
            n, f = int(dur * model.sr), int(0.11 * model.sr)
            y[n - f: n] *= np.cos(np.linspace(0, np.pi / 2, f, dtype=np.float32)) ** 2
        wps = len(want) / max(dur, 0.3)
        score = miss * 3 + extra * 1.5 + tail * 0.5 + abs(wps - 3.4) * 0.4
        clear, cold = cold_listen(y16[: int((dur + 0.05) * 16000)], line['say'])
        score += (1 - clear) * 8 + cut * 0.3
        print(f"{line['id']} take{k} miss={miss} extra={extra} tail={tail} dur={dur:.2f} wps={wps:.2f} clear={clear:.2f} score={score:.2f}{' fin adoucie' if cut else ''} | {cold}", flush=True)
        ta.save(os.path.join(out, 'takes', f"{line['id']}_{k}.wav"), torch.from_numpy(y[: int(dur * model.sr)]).unsqueeze(0), model.sr)
        if best is None or score < best[0]:
            best = (score, y[: int(dur * model.sr)], dict(take=k, miss=miss, extra=extra, tail=tail, dur=round(dur, 2), clear=round(clear, 2), heard=cold))
        if not os.environ.get('ALL') and miss == 0 and extra == 0 and tail == 0 and not cut and clear > 0.97 and 2.6 < wps < 4.4:
            break
    ta.save(os.path.join(out, line['id'] + '.wav'), torch.from_numpy(best[1]).unsqueeze(0), model.sr)
    if os.path.exists(rep_path): report = json.load(open(rep_path))  # another run may have finished other lines
    report[line['id']] = best[2]
    json.dump(report, open(rep_path, 'w'), ensure_ascii=False, indent=1)
print('done')
