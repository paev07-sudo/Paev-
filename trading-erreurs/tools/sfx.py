"""Synthesised SFX on visible events + room tone, mixed under the voice.
Usage: python3 -I tools/sfx.py <video_dir>
Writes <video_dir>/public/audio/mix_raw.wav (then loudnorm in ffmpeg)."""
import json, sys, wave
import numpy as np

SR = 48000
vd = sys.argv[1]
tl = json.load(open(f'{vd}/src/data/timeline.json'))
L = {l['id']: l for l in tl['lines']}
def W(i, n, which='s'):
    for w in L[i]['words']:
        if n.lower() in w['w'].lower():
            return w[which]
    raise SystemExit(f'no {n} in {i}')

OUTRO = 2.6
dur = tl['duration'] + OUTRO
s5 = tl['duration'] + 0.15
rng = np.random.default_rng(7)

def env(n, a=0.002, d=0.08):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def click():  # UI tap: short bright tick
    n = int(0.06 * SR); t = np.arange(n) / SR
    return (0.6 * np.sin(2 * np.pi * 2400 * t) + 0.4 * rng.standard_normal(n)) * env(n, 0.0005, 0.008)

def pop(f=880):  # check pop: pitch-bent sine blip
    n = int(0.14 * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t / 0.02))) / SR
    return np.sin(ph) * env(n, 0.002, 0.045)

def thud():  # rubber stamp: low body + paper slap
    n = int(0.35 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(90 + 80 * np.exp(-t / 0.03)) / SR) * env(n, 0.001, 0.09)
    slap = rng.standard_normal(n) * env(n, 0.0005, 0.012)
    return 0.9 * body + 0.35 * slap

def ding():  # soft confirmation
    n = int(0.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1320 * t) + 0.4 * np.sin(2 * np.pi * 1980 * t)) * env(n, 0.003, 0.18) * 0.5

def down():  # descending blip when the loss lands
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 520 * np.exp(-t / 0.18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.09) * 0.6

events = [
    (L['l03']['start'], click, 0.30),
    (W('l04', '800'), down, 0.28),
    (W('l06', 'stop'), click, 0.25),
    (W('l07', 'doublé'), click, 0.25),
    (W('l09', 'double') + 0.05, thud, 0.55),
    (W('l10', 'réduit'), pop, 0.22),
    (W('l12', '1'), ding, 0.25),
    *[(W('l13', k) + 0.05, (lambda f=f: pop(f)), 0.25) for k, f in (('stop', 784), ('1', 988), ('revanche', 1175))],
    (W('l15', 'cassé') + 0.05, thud, 0.5),
    (W('l16', 'bio'), click, 0.35),
]

n = int(dur * SR)
fx = np.zeros(n)
for t0, fn, g in events:
    s = fn() * g; i = int(t0 * SR)
    fx[i:i + len(s)] += s[: n - i]

# room tone: brown-ish noise, low-passed, about -60 dBFS
tone = np.cumsum(rng.standard_normal(n)); tone -= np.convolve(tone, np.ones(4800) / 4800, 'same')
tone = tone / np.abs(tone).max() * 0.004

with wave.open(f'{vd}/public/audio/voice.wav') as w:
    ch, sw, sr = w.getnchannels(), w.getsampwidth(), w.getframerate()
    v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
assert sr == SR and sw == 2, (sr, sw)
if ch > 1: v = v.reshape(-1, ch).mean(1)
voice = np.zeros(n); voice[: min(n, len(v))] = v[:n]

mix = voice + fx + tone
mix /= max(1, np.abs(mix).max() / 0.9)
out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(f'{vd}/public/audio/mix_raw.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('events', [round(e[0], 2) for e in events], 'dur', round(dur, 2))
