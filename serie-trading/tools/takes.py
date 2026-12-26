"""Hears every take of one line as it will be delivered (pitch, level, low-bitrate AAC), without being given the text.
To choose between the takes of sound/cb/takes/ when a word gets lost in the finished file.
Usage: /opt/serie/venv/bin/python tools/takes.py l15"""
import glob
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from faster_whisper import WhisperModel

from words import match

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 16000
cfg = json.load(open(os.path.join(ROOT, 'sound/lines.json')))
line = next(l for l in cfg['lines'] if l['id'] == sys.argv[1])
voice = cfg['voices'][line['who']]
pitch, tempo = 2 ** (voice.get('semitones', 0) / 12), voice.get('tempo', 1)
af = ['aresample=48000']
if abs(pitch - 1) > 1e-3 or abs(tempo - 1) > 1e-3:
    af.append(f'rubberband=pitch={pitch:.5f}:tempo={tempo}:formant=preserved')
af += ['loudnorm=I=-18:TP=-2:LRA=11', 'aresample=48000']
model = WhisperModel(os.path.join(os.environ.get('SERIE_TOOLS', '/opt/serie'), 'fw-small'), device='cpu', compute_type='int8')
quiet = np.zeros(int(0.3 * SR), np.float32)
with tempfile.TemporaryDirectory() as tmp:
    for f in sorted(glob.glob(os.path.join(ROOT, f'sound/cb/takes/{line["id"]}_*.wav'))):
        m4a = os.path.join(tmp, 'take.m4a')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f, '-af', ','.join(af), '-ac', '1', '-c:a', 'aac', '-b:a', '64k', m4a], check=True)
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', m4a, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        audio = np.frombuffer(raw, np.float32)
        segs, _ = model.transcribe(np.concatenate([quiet, audio, quiet]), language='fr')
        text = ' '.join(s.text.strip() for s in segs)
        score, lost = max((match(w, text) for w in (line['say'], line['text'])), key=lambda m: m[0])
        print(f'{os.path.basename(f)} {len(audio) / SR:.2f} s  {score:.2f} | {text}' + (f'   <- perdu : {", ".join(lost)}' if lost else ''), flush=True)
