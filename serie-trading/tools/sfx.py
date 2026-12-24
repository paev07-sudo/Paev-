"""Synthesised SFX on visible events + room tone, mixed under the voice.
Usage: python3 tools/sfx.py video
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

OUTRO = 1.9
dur = tl['duration'] + OUTRO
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

def rise():  # a price that shoots up: quick upward glide, airy so the voice stays on top
    n = int(0.75 * SR); t = np.arange(n) / SR
    f = 620 * (2.6 ** (t / 0.75))
    ph = 2 * np.pi * np.cumsum(f) / SR
    a = np.minimum(1, t / 0.05) * np.minimum(1, (0.75 - t) / 0.18)
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * a * 0.7

def rewind():  # tape going backwards: fast chirps, higher and higher, then the stop click
    n = int(0.95 * SR); t = np.arange(n) / SR
    chirp = (t * 17) % 1.0
    f = (900 + 700 * t) * (1.5 - 0.7 * chirp)
    a = np.minimum(1, t / 0.04) * np.minimum(1, (0.95 - t) / 0.05) * (0.35 + 0.65 * np.sin(np.pi * chirp))
    y = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.7 + 0.18 * rng.standard_normal(n)) * a
    k = click(); y[-len(k):] += k * 0.9
    return y

def buzz():  # phone vibrating on a desk: two short bursts
    n = int(0.52 * SR); t = np.arange(n) / SR
    gate = ((t < 0.2) | ((t > 0.27) & (t < 0.5))).astype(float)
    gate = np.convolve(gate, np.ones(240) / 240, 'same')
    body = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.4 + np.sin(2 * np.pi * 330 * t) * 0.35
    rattle = rng.standard_normal(n) * (np.sin(2 * np.pi * 165 * t) > 0.6) * 0.25
    return (body + rattle) * gate

def band(n, bumps):  # noise shaped in frequency: [(centre Hz, width Hz, level), ...]
    f = np.fft.rfftfreq(n, 1 / SR)
    shape = sum(g * np.exp(-0.5 * ((f - c) / w) ** 2) for c, w, g in bumps)
    y = np.fft.irfft(np.fft.rfft(rng.standard_normal(n)) * shape, n)
    return y / (np.abs(y).max() + 1e-9)

def sniff():  # a nose at work: two short breaths in, the second one sharper
    y = np.zeros(int(0.44 * SR))
    for at, d, c in ((0.0, 0.17, 1750), (0.21, 0.2, 2250)):
        n = int(d * SR); u = np.arange(n) / n
        air = band(n, [(c, 520, 1), (c * 1.9, 900, 0.5), (640, 160, 0.35)])
        y[int(at * SR):int(at * SR) + n] += air * np.sin(np.pi * u ** 0.75) ** 1.4 * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * u))
    return y * 0.9

def fire():  # flames that catch: a soft rush, then dry crackles
    n = int(1.7 * SR); t = np.arange(n) / SR
    y = band(n, [(180, 130, 1), (620, 380, 0.35)]) * np.minimum(1, t / 0.12) * np.exp(-t / 0.9) * 0.55
    for _ in range(26):
        i = int(rng.uniform(0.02, 1.45) * SR); m = int(0.018 * SR)
        y[i:i + m] += rng.standard_normal(m) * env(m, 0.0004, rng.uniform(0.001, 0.005)) * rng.uniform(0.25, 0.9) * np.exp(-i / SR / 1.1)
    return y * np.minimum(1, (1.7 - t) / 0.3)

def bonk():  # something heavy on a head: a wooden knock that drops in pitch, then a small ring
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 300 + 260 * np.exp(-t / 0.022)
    knock = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.0006, 0.055)
    body = np.sin(2 * np.pi * np.cumsum(88 + 70 * np.exp(-t / 0.03)) / SR) * env(n, 0.001, 0.08)
    ring = (np.sin(2 * np.pi * 1240 * t) + 0.5 * np.sin(2 * np.pi * 2130 * t)) * env(n, 0.001, 0.11) * 0.16
    return knock + 0.7 * body + ring

def jingle():  # sleigh bells: four shakes of a handful of small bells
    n = int(1.15 * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for k, at in enumerate((0.0, 0.19, 0.38, 0.62)):
        for _ in range(9):
            i = int((at + rng.uniform(0, 0.035)) * SR); m = n - i
            f = rng.uniform(4300, 7600); d = rng.uniform(0.05, 0.13)
            y[i:] += np.sin(2 * np.pi * f * t[:m] + rng.uniform(0, 6)) * np.minimum(1, t[:m] / 0.001) * np.exp(-t[:m] / d) * rng.uniform(0.5, 1) * (1 if k % 2 == 0 else 0.7)
    return y / np.abs(y).max() * 0.8

def photo():  # a camera: mirror up, curtain, then the small motor
    n = int(0.34 * SR); y = np.zeros(n)
    for at, f, g in ((0.0, 1900, 1.0), (0.085, 1250, 0.8)):
        m = int(0.05 * SR); i = int(at * SR); u = np.arange(m) / SR
        y[i:i + m] += (0.45 * np.sin(2 * np.pi * f * u) + 0.75 * rng.standard_normal(m)) * env(m, 0.0004, 0.009) * g
    m = int(0.2 * SR); i = int(0.13 * SR); u = np.arange(m) / SR
    y[i:i + m] += band(m, [(2600, 500, 1), (900, 200, 0.4)]) * np.sin(np.pi * u / 0.2) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 58 * u))) * 0.22
    return y

def switch():  # a lamp switch: two dry clacks very close, with a little body
    n = int(0.16 * SR); y = np.zeros(n)
    for at, f, g in ((0.0, 980, 1.0), (0.045, 720, 0.55)):
        m = int(0.07 * SR); i = int(at * SR); u = np.arange(m) / SR
        y[i:i + m] += (0.7 * np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * 190 * u) + 0.5 * rng.standard_normal(m)) * env(m, 0.0004, 0.011) * g
    return y

def suspense():  # the investigation: three low notes, the last one held (dun, dun, duun)
    y = np.zeros(int(0.95 * SR))
    for at, f, d in ((0.0, 146.8, 0.12), (0.17, 146.8, 0.12), (0.34, 116.5, 0.6)):
        m = int(d * SR); i = int(at * SR); u = np.arange(m) / SR
        v = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * u)
        tone_ = sum(np.sin(2 * np.pi * f * k * v * u) / k ** 1.15 for k in range(1, 9))
        y[i:i + m] += tone_ * np.minimum(1, u / 0.012) * np.minimum(1, (d - u) / (0.05 if d < 0.2 else 0.35)) * np.exp(-u / 0.9)
    return y / np.abs(y).max() * 0.9

def tictac():  # the wall clock in a silence: tick, tock
    y = np.zeros(int(0.7 * SR))
    for at, f in ((0.0, 2100), (0.48, 1500)):
        m = int(0.06 * SR); i = int(at * SR); u = np.arange(m) / SR
        y[i:i + m] += (np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.4 * u) + 0.25 * rng.standard_normal(m)) * env(m, 0.0004, 0.012)
    return y

# Episode cues live in sound/sfx.json, written by video/cues.mjs from src/episode/beats.ts: [{"t": 12.4, "fx": "down", "gain": 0.28}, ...]
# (older episodes: {"line": "l04", "word": "800", "offset": 0} instead of "t")
# fx: click | pop | pop:<hz> | thud | ding | down | rise | rewind | buzz | sniff | fire | bonk | jingle | photo | switch | suspense | tictac. 3-8 accents per episode on visible events, plus the CTA tap (always).
FX = {'click': click, 'thud': thud, 'ding': ding, 'down': down, 'pop': pop, 'rise': rise, 'rewind': rewind, 'buzz': buzz, 'sniff': sniff, 'fire': fire, 'bonk': bonk, 'jingle': jingle, 'photo': photo, 'switch': switch, 'suspense': suspense, 'tictac': tictac}
cues = json.load(open(f'{vd}/../sound/sfx.json'))
cues.append({'line': 'cta', 'word': 'bio', 'fx': 'click', 'gain': 0.35})
events = []
for c in cues:
    t0 = c['t'] if 't' in c else (W(c['line'], c['word']) if c.get('word') else L[c['line']]['start']) + c.get('offset', 0)
    name, _, arg = c['fx'].partition(':')
    fn = (lambda f=float(arg): pop(f)) if name == 'pop' and arg else FX[name]
    events.append((t0, fn, c.get('gain', 0.3)))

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

# a sound that lasts while someone speaks must stay well under the voice (8 dB at least)
level = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-7)
for t0, fn, g in events:
    s = fn() * g; a = int(t0 * SR); v = voice[a:a + len(s)]
    gap = level(v) - level(s)
    if len(s) > 0.4 * SR and level(v) > -35 and gap < 8:
        print(f'À BAISSER  {fn.__name__} à {t0:.2f} s : seulement {gap:.0f} dB sous la voix (8 au moins)')

mix = voice + fx + tone
mix /= max(1, np.abs(mix).max() / 0.9)
out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(f'{vd}/public/audio/mix_raw.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('events', [round(e[0], 2) for e in events], 'dur', round(dur, 2))
