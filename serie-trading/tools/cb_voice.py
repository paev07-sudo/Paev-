"""Expressive voices with Chatterbox Multilingual (MIT, local CPU): every line is cloned from a
per-character reference clip, rendered in several takes, transcribed with faster-whisper and the
best take is kept (fewest wrong words, then natural pace). Trailing babble (a known failure of
the model) is cut after the last scripted word.

Usage: HF_HUB_DISABLE_XET=1 /opt/serie/venv/bin/python tools/cb_voice.py [takes=3] [ids,...]
Voice refs: sound/refs/ref_<who>.wav (LOCKED for sacha). Lines with "fixed" are never generated.
Reads sound/lines.json (voices.<who>.ref, .ex, .cfg ; lines[].ex overrides), writes sound/cb/<id>.wav
and sound/cb/report.json. tools/voice.py then uses these files instead of Piper.
"""
import difflib, json, os, re, sys, unicodedata, zlib
import numpy as np
import torch

_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, 'map_location': 'cpu'})
import torchaudio as ta  # noqa: E402
from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REFS = os.path.join(ROOT, 'sound', 'refs')
WM = os.path.join(os.environ.get('SERIE_TOOLS', '/opt/serie'), 'fw-small')
TAKES = int(sys.argv[1]) if len(sys.argv) > 1 else 3
ONLY = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
cfg = json.load(open(os.path.join(ROOT, 'sound', 'lines.json')))
out = os.path.join(ROOT, 'sound', 'cb')
os.makedirs(out, exist_ok=True)
rep_path = os.path.join(out, 'report.json')
report = json.load(open(rep_path)) if os.path.exists(rep_path) else {}

SAME = {'trèd': 'trade', 'trède': 'trade', 'trèdes': 'trade', 'trade': 'trade', 'trades': 'trade'}


def toks(s):
    s = unicodedata.normalize('NFC', s.lower().replace('’', "'"))
    return [SAME.get(w, w) for w in re.findall(r"[a-zà-ÿœ0-9]+", s)]


model = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
wm = WhisperModel(WM, device='cpu', compute_type='int8')

for line in cfg['lines']:
    if (ONLY and line['id'] not in ONLY) or line.get('fixed'):
        continue
    v = cfg['voices'][line['who']]
    ref = os.path.join(REFS, v['ref'])
    ex = line.get('ex', v.get('ex', 0.6))
    cw = line.get('cfg', v.get('cfg', 0.5))
    want = toks(line['say'])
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
                heard.append((t, s, e))
        sm = difflib.SequenceMatcher(None, want, [h[0] for h in heard], autojunk=False)
        hit = sum(b.size for b in sm.get_matching_blocks())
        # end of the last scripted word that was heard; everything after it is babble
        last = max((b.b + b.size - 1 for b in sm.get_matching_blocks() if b.size), default=len(heard) - 1)
        end = heard[last][2] + 0.15 if heard else len(y) / model.sr
        extra = len(heard) - 1 - last if heard else 0
        miss = len(want) - hit
        dur = min(end, len(y) / model.sr)
        wps = len(want) / max(dur, 0.3)
        score = miss * 3 + max(0, extra) * 0.5 + abs(wps - 3.4) * 0.4
        text = ' '.join(h[0] for h in heard)
        print(f"{line['id']} take{k} miss={miss} extra={extra} dur={dur:.2f} wps={wps:.2f} score={score:.2f} | {text}", flush=True)
        if best is None or score < best[0]:
            best = (score, y[: int(dur * model.sr)], dict(take=k, miss=miss, extra=extra, dur=round(dur, 2), heard=text))
        if miss == 0 and extra == 0 and 2.6 < wps < 4.4:
            break
    ta.save(os.path.join(out, line['id'] + '.wav'), torch.from_numpy(best[1]).unsqueeze(0), model.sr)
    report[line['id']] = best[2]
    json.dump(report, open(rep_path, 'w'), ensure_ascii=False, indent=1)
print('done')
