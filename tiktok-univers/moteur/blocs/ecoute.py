#!/usr/bin/env python3
"""Réécoute un épisode sans indice et signale ce qu'un spectateur risque de mal comprendre.

    python3 ecoute.py <episode> [voix|son]     voix.wav (par défaut) ou rendu/son.wav (voix + bruitages)

Pour chaque plan : ce qui est écrit, ce que Whisper a entendu, et une note de ressemblance des sons (1 = pareil).
Un passage noté sous .75 est à relire à voix haute : le reformuler, l'allonger, ou corriger la prononciation dans voix.py (PRONONCE).
Attention surtout aux confusions qui changent le sens (« il s'est tu » entendu « il s'est tué »).
"""
import contextlib, difflib, io, json, os, subprocess, sys, warnings
import numpy as np

warnings.filterwarnings('ignore'); ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from voix import phon, prononce  # noqa: E402

ep = sys.argv[1]; f = os.path.join(ep, 'rendu/son.wav' if sys.argv[2:3] == ['son'] else 'voix.wav'); T = json.load(open(os.path.join(ep, 'timings.json')))
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout, np.float32)
ph = [(p['debut'], p['fin'], ' '.join(m['txt'] for m in T['mots'] if p['debut'] - .05 <= m['d'] < p['fin'] - .05)) for p in T['plans']]
from faster_whisper import WhisperModel  # noqa: E402
w = [k for s in WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('OMP_NUM_THREADS', 4))).transcribe(x, language='fr', beam_size=2, word_timestamps=True, condition_on_previous_text=False)[0] for k in s.words]
son = lambda t: phon(prononce(t)); faibles = 0
for a, b, t in ph:
    if not t.strip(): continue
    h = ''.join(k.word for k in w if a - .12 <= (k.start + k.end) / 2 < b + .12).strip()
    with contextlib.redirect_stderr(io.StringIO()): n = difflib.SequenceMatcher(None, son(t), son(h), False).ratio() if h else 0
    faibles += n < .75; print(f"{'!!' if n < .75 else '  '} {a:6.2f} {n:.2f}  {t}" + (f'   →   {h}' if n < .9 else ''))
print(f'{faibles} passage(s) à vérifier sur {len(ph)}')
