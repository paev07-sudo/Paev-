"""Listens to the finished mix (voice + effects) line by line, WITHOUT being given the script, and says how much of it
is understood. A hinted transcription (tools/voice.py) repairs mumbled words by itself, so it cannot find them.
A line with a lost word is heard a second time knowing only the subject (TOPIC, jargon the model does not know in French:
it writes « traites » for « trades »). Understood that way: the take is good, but a person should still listen to it.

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
TOPIC = 'Une vidéo sur le trading en bourse. Trader, un trade, je trade, tu trades, un stop, le levier, le spread, des pips, des lots.'  # never the script
quiet = np.zeros(int(0.3 * SR), np.float32)
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'video/public/audio/mix.wav')
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True)
audio = np.frombuffer(raw.stdout, np.float32)
timeline = json.load(open(os.path.join(ROOT, 'video/src/data/timeline.json')))
wanted = {l['id']: (l['say'], l['text']) for l in json.load(open(os.path.join(ROOT, 'sound/lines.json')))['lines']}
model = WhisperModel(WM, device='cpu', compute_type='int8')



def listen(line, **hint):
    part = audio[int(max(0, line['start'] - 0.03) * SR):int((line['end'] + 0.1) * SR)]  # not the end of the line before
    segs, _ = model.transcribe(np.concatenate([quiet, part, quiet]), language='fr', **hint)
    text = ' '.join(s.text.strip() for s in segs)
    # `say` is spelled for the voice (« trèdeur »): the line is also right when the model writes the real word (« trader »)
    return text, *max((match(w, text) for w in wanted[line['id']]), key=lambda m: m[0])


weak, jargon = [], []
for line in timeline['lines']:
    text, score, lost = listen(line)
    note = ''
    if lost:
        again, _, still = listen(line, initial_prompt=TOPIC)
        (weak if still else jargon).append(line['id'])
        note = f"   <- PERDU : {', '.join(still)}" if still else f"   <- à froid : {', '.join(lost)} ; en sachant que ça parle de trading : « {again} »"
    print(f"{line['id']:4} {score:.2f} | {text}{note}", flush=True)
print(f"mots perdus dans : {','.join(weak)}" if weak else 'voix ok : chaque réplique est comprise sans le texte')
if jargon:
    print(f"à faire écouter à la personne (jargon) : {','.join(jargon)}")
