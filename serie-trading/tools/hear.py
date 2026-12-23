"""Listens to the finished mix (voice + effects) line by line, WITHOUT being given the script, and says how much of it
is understood. A hinted transcription (tools/voice.py) repairs mumbled words by itself, so it cannot find them.

Usage: /opt/serie/venv/bin/python tools/hear.py [audio or video file]   (default: the mix of the current episode)
"""
import json
import os
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

from words import match

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WM = os.path.join(os.environ.get('SERIE_TOOLS', '/opt/serie'), 'fw-small')
SR = 16000
quiet = np.zeros(int(0.3 * SR), np.float32)
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'video/public/audio/mix.wav')
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True)
audio = np.frombuffer(raw.stdout, np.float32)
timeline = json.load(open(os.path.join(ROOT, 'video/src/data/timeline.json')))
say = {l['id']: l['say'] for l in json.load(open(os.path.join(ROOT, 'sound/lines.json')))['lines']}
model = WhisperModel(WM, device='cpu', compute_type='int8')

weak = []
for line in timeline['lines']:
    part = audio[int(max(0, line['start'] - 0.03) * SR):int((line['end'] + 0.1) * SR)]  # not the end of the line before
    segs, _ = model.transcribe(np.concatenate([quiet, part, quiet]), language='fr')
    text = ' '.join(s.text.strip() for s in segs)
    score, lost = match(say[line['id']], text)
    if lost:
        weak.append(line['id'])
    print(f"{line['id']:4} {score:.2f} | {text}" + (f"   <- PERDU : {', '.join(lost)}" if lost else ''), flush=True)
print('voix ok : chaque réplique est comprise sans le texte' if not weak else f"mots perdus dans : {','.join(weak)}")
