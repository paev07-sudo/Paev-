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

# ---- the toll road of episode 008 ----
def metal(n, partials, d, a=0.0006):  # a struck piece of metal: inharmonic partials, the high ones die first
    t = np.arange(n) / SR
    tail = np.minimum(1, (n - np.arange(n)) / (0.25 * n))  # no click where the sample stops
    return tail * sum(g * np.sin(2 * np.pi * f * t + i) * np.minimum(1, t / a) * np.exp(-t / (d * (1 - 0.55 * i / len(partials)))) for i, (f, g) in enumerate(partials))

def flaps():  # forty small tiles that turn over in a wave
    y = np.zeros(int(1.0 * SR))
    for i in range(26):
        at = 0.02 + 0.72 * (i / 25) ** 0.92 + rng.uniform(-0.008, 0.008)
        m = int(0.03 * SR); k = int(at * SR); u = np.arange(m) / SR
        f = rng.uniform(620, 980)
        y[k:k + m] += (0.6 * np.sin(2 * np.pi * f * u) + 0.7 * rng.standard_normal(m)) * env(m, 0.0005, rng.uniform(0.003, 0.006)) * rng.uniform(0.5, 1) * (0.55 + 0.45 * np.sin(np.pi * (i + 1) / 27))
    return y

def gate():  # a road barrier that lands: thunk, a metal ring, two small bounces
    y = np.zeros(int(0.75 * SR))
    for at, g in ((0.0, 1.0), (0.21, 0.32), (0.42, 0.12)):
        m = int(0.3 * SR); i = int(at * SR); u = np.arange(m) / SR
        body = np.sin(2 * np.pi * np.cumsum(96 + 120 * np.exp(-u / 0.02)) / SR) * env(m, 0.0008, 0.07)
        y[i:i + m] += g * (body + 0.42 * metal(m, [(412, 1), (1130, 0.8), (1874, 0.5), (2920, 0.35)], 0.09) + 0.4 * rng.standard_normal(m) * env(m, 0.0004, 0.006))
    return y * 0.8

def coin(f=3150, n=None):  # one coin: thin, bright, short
    n = n or int(0.3 * SR)
    return metal(n, [(f, 1), (f * 1.52, 0.8), (f * 2.31, 0.5), (f * 2.9, 0.25)], 0.085) * 0.5

def coins3():  # three coins in the slot of a machine, each one falls in the box
    y = np.zeros(int(0.95 * SR))
    for k, f in enumerate((2950, 3300, 3700)):
        i = int(k * 0.24 * SR); c = coin(f)
        y[i:i + len(c)] += c
        m = int(0.07 * SR); j = i + int(0.055 * SR); u = np.arange(m) / SR
        y[j:j + m] += (0.5 * np.sin(2 * np.pi * 780 * u) + 0.25 * rng.standard_normal(m)) * env(m, 0.0005, 0.014)
    return y

def tolls(d=1.9, soft=1.2):  # forty tolls in a row: coins faster and faster, the road that rushes, then everything stops on a barrier
    n = int((d + 0.6) * SR); y = np.zeros(n)
    for k in range(1, 40):
        p = k / 39
        u = (p / 2) ** 0.5 if p < 0.5 else 1 - ((1 - p) / 2) ** 0.5  # the same curve as the counter on the screen
        c = coin(rng.uniform(2600, 4300)); i = int(u * d * SR); m = min(len(c), n - i)
        y[i:i + m] += c[:m] * rng.uniform(0.45, 1) * (0.55 + 0.45 * min(1, u * 1.6))
    m = int(d * SR); u = np.arange(m) / m
    wind = band(m, [(420, 260, 1), (1300, 500, 0.35)])
    y[:m] += wind * 0.34 * np.sin(np.pi * u ** 1.4) ** 1.3 * (0.7 + 0.3 * np.sin(2 * np.pi * np.cumsum(3 + 9 * np.sin(np.pi * u)) / SR))
    y *= np.interp(np.arange(n) / SR, [0, soft, soft + 0.2], [0.2, 0.3, 1])  # someone is still speaking over the beginning
    g = gate(); i = int(d * SR); y[i:] += g[:n - i] * 0.95
    return y

def vroom():  # an engine that revs twice
    n = int(1.15 * SR); t = np.arange(n) / SR
    rev = np.interp(t, [0, 0.12, 0.34, 0.46, 0.78, 1.15], [62, 118, 84, 92, 188, 104])
    ph = 2 * np.pi * np.cumsum(rev) / SR
    y = sum(np.sin(ph * k + 0.7 * k) / k ** 0.8 for k in (1, 2, 3, 4, 6)) * (0.8 + 0.2 * np.sign(np.sin(ph / 2)))
    y = y / np.abs(y).max() + 0.22 * band(n, [(700, 380, 1)])
    return y * np.interp(t, [0, 0.03, 0.12, 0.36, 0.75, 1.15], [0, 0.6, 1, 0.55, 1, 0])

def skid():  # tyres that bite: a squeal that falls, then the car sits back
    n = int(0.62 * SR); t = np.arange(n) / SR
    f = 1420 - 420 * t / 0.45 + 26 * np.sin(2 * np.pi * 31 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.5 * np.sin(1.51 * ph) + 0.3 * np.sin(2.02 * ph)) * (0.7 + 0.3 * band(n, [(60, 30, 1)])) + 0.5 * band(n, [(1900, 600, 1)])
    y *= np.interp(t, [0, 0.02, 0.26, 0.42, 0.62], [0, 1, 0.8, 0, 0])
    m = int(0.2 * SR); i = int(0.4 * SR); u = np.arange(m) / SR
    y[i:i + m] += 0.8 * np.sin(2 * np.pi * np.cumsum(70 + 40 * np.exp(-u / 0.03)) / SR) * env(m, 0.002, 0.05)
    return y * 0.7

def stack():  # ten piles of coins put down one after the other, higher and higher
    y = np.zeros(int(1.1 * SR))
    for k in range(10):
        i = int(k * 0.075 * SR); m = int(0.16 * SR); u = np.arange(m) / SR
        note = 523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 24][k] / 12)
        y[i:i + m] += np.sin(2 * np.pi * note * u) * env(m, 0.002, 0.04) * 0.7 + coin(2400 + 170 * k, m) * 0.5
    return y

def shutter():  # a metal shutter: the slats rattle down for 0.2 s, then the bar hits the counter and jumps once
    y = np.zeros(int(0.95 * SR))
    for k in range(9):
        i = int(0.2 * (k / 9) ** 0.72 * SR); m = int(0.05 * SR)
        y[i:i + m] += (0.5 * metal(m, [(rng.uniform(700, 1100), 1), (rng.uniform(1700, 2500), 0.7)], 0.02) + 0.4 * rng.standard_normal(m) * env(m, 0.0004, 0.005)) * (0.35 + 0.05 * k)
    for at, g in ((0.2, 1.0), (0.385, 0.35)):
        m = int(0.5 * SR); i = int(at * SR); u = np.arange(m) / SR
        body = np.sin(2 * np.pi * np.cumsum(74 + 90 * np.exp(-u / 0.025)) / SR) * env(m, 0.0008, 0.11)
        y[i:i + m] += g * (body + 0.5 * metal(m, [(286, 1), (642, 0.9), (1187, 0.6), (2210, 0.4)], 0.14) + 0.45 * rng.standard_normal(m) * env(m, 0.0004, 0.012))
    return y * 0.75

# ---- the neighbour downstairs of episode 009 ----
def boom():  # a head that hits the ceiling below: a deep wooden blow, then the cups and the keyboard rattle on the desk
    n = int(0.75 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(58 + 95 * np.exp(-t / 0.028)) / SR) * env(n, 0.0012, 0.13)
    wood = band(n, [(190, 60, 1), (430, 120, 0.7), (980, 260, 0.35)]) * env(n, 0.0006, 0.035)
    y = 1.05 * body + 0.8 * wood
    for at, f, g in ((0.09, 2350, 0.2), (0.15, 1720, 0.15), (0.24, 2620, 0.13), (0.31, 1890, 0.09), (0.41, 2480, 0.05)):
        m = int(0.12 * SR); i = int(at * SR)
        y[i:i + m] += g * metal(m, [(f, 1), (f * 2.32, 0.5), (f * 3.7, 0.25)], 0.03)
    return y * 0.95

def boing():  # a small spring: the pitch wobbles, slower and slower
    n = int(0.55 * SR); t = np.arange(n) / SR
    f = 250 + 90 * np.exp(-t / 0.16) * np.sin(2 * np.pi * (15 * t - 6 * t ** 2)) + 60 * t
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * env(n, 0.002, 0.16) * np.minimum(1, (0.55 - t) / 0.08)

def crack():  # a slab and a desk that break: two dry cracks, the blow, then pieces of wood that fall
    n = int(1.7 * SR); t = np.arange(n) / SR
    y = 1.1 * np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t / 0.035)) / SR) * env(n, 0.001, 0.2)
    y += 0.75 * band(n, [(900, 500, 1), (2300, 900, 0.7), (260, 120, 0.8)]) * env(n, 0.0005, 0.09)
    for at, g in ((0.0, 1.0), (0.055, 0.8), (0.12, 0.55)):
        m = int(0.07 * SR); i = int(at * SR)
        y[i:i + m] += g * band(m, [(1500, 600, 1), (3600, 1100, 0.6)]) * env(m, 0.0003, 0.008)
    for _ in range(17):
        at = 0.22 + 1.15 * rng.uniform(0, 1) ** 1.25; m = int(0.09 * SR); i = int(at * SR); f = rng.uniform(320, 900); u = np.arange(m) / SR
        y[i:i + m] += (np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.71 * u) + 0.5 * rng.standard_normal(m)) * env(m, 0.0005, 0.013) * rng.uniform(0.12, 0.4) * np.exp(-at / 0.8)
    return y * 0.8

# ---- the escalator of episode 010 ----
def slow():  # a motor that loses its breath: the hum slides down, the steps click slower and slower, then a sigh
    n = int(0.75 * SR); t = np.arange(n) / SR
    f = np.interp(t, [0, 0.5, 0.75], [165, 52, 40])
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.35 * np.sin(3.01 * ph)) * np.interp(t, [0, 0.05, 0.42, 0.62, 0.75], [0, 1, 0.75, 0.15, 0])
    at, gap = 0.02, 0.055
    while at < 0.6:
        m = int(0.04 * SR); i = int(at * SR)
        y[i:i + m] += 0.7 * metal(m, [(1250, 1), (2140, 0.6)], 0.012)[:max(0, n - i)][:m]
        at += gap; gap *= 1.34
    i = int(0.42 * SR); m = n - i
    y[i:] += 0.5 * band(m, [(2600, 1200, 1)]) * np.sin(np.pi * np.arange(m) / m) ** 2
    return y * 0.8

def clonk():  # the belt starts again under his feet: a blow of metal, a chain that bites, the hum that climbs
    n = int(0.95 * SR); t = np.arange(n) / SR
    y = 1.1 * np.sin(2 * np.pi * np.cumsum(62 + 120 * np.exp(-t / 0.022)) / SR) * env(n, 0.001, 0.09)
    y += 0.55 * metal(n, [(318, 1), (742, 0.8), (1406, 0.6), (2630, 0.35)], 0.1)
    f = np.interp(t, [0, 0.5, 0.95], [48, 176, 184])
    ph = 2 * np.pi * np.cumsum(f) / SR
    y += 0.42 * (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3.01 * ph)) * np.interp(t, [0, 0.08, 0.5, 0.95], [0, 0.6, 1, 0])
    for k in range(9):
        i = int((0.09 + 0.075 * k ** 0.92) * SR); m = int(0.035 * SR)
        y[i:i + m] += 0.4 * metal(m, [(rng.uniform(1000, 1500), 1), (rng.uniform(2000, 2600), 0.6)], 0.01)
    return y * 0.85

def bounce(f=520):  # a coin that lands on a step: a round note with a little metal on top
    n = int(0.36 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-t / 0.012))) / SR) * env(n, 0.0015, 0.085)
    y += 0.3 * np.sin(2 * np.pi * 2 * f * t) * env(n, 0.001, 0.05) + 0.32 * coin(f * 5.2, n) + 0.5 * np.sin(2 * np.pi * 92 * t) * env(n, 0.001, 0.03)
    return y * np.minimum(1, (0.36 - t) / 0.05) * 0.6

def snap():  # the bar gives way: a dry crack, the metal rings, the coin rolls away below
    n = int(0.95 * SR); t = np.arange(n) / SR
    y = 0.9 * np.sin(2 * np.pi * np.cumsum(82 + 170 * np.exp(-t / 0.02)) / SR) * env(n, 0.0008, 0.06)
    y += 0.85 * band(n, [(1700, 700, 1), (3900, 1200, 0.6)]) * env(n, 0.0003, 0.014)
    y += 0.5 * metal(n, [(523, 1), (1187, 0.8), (2210, 0.5)], 0.05)  # short: the mentor speaks just after
    for k, f in enumerate((3000, 2720, 2480, 2300)):
        i = int((0.2 + 0.15 * k) * SR); c = coin(f, int(0.2 * SR)); m = min(len(c), n - i)
        y[i:i + m] += c[:m] * 0.16 * 0.7 ** k
    return y * 0.85

def shutup():  # a metal shutter that goes up: the slats rattle faster and faster, and it stops against its box
    n = int(0.85 * SR); y = np.zeros(n)
    for k in range(13):
        i = int(0.5 * (k / 13) ** 0.8 * SR); m = int(0.045 * SR)
        y[i:i + m] += (0.5 * metal(m, [(rng.uniform(800, 1250), 1), (rng.uniform(1900, 2700), 0.7)], 0.016) + 0.35 * rng.standard_normal(m) * env(m, 0.0004, 0.005)) * (0.55 + 0.03 * k)
    i = int(0.5 * SR); m = n - i; u = np.arange(m) / SR
    y[i:] += 0.8 * np.sin(2 * np.pi * np.cumsum(105 + 90 * np.exp(-u / 0.02)) / SR) * env(m, 0.0008, 0.05) + 0.4 * metal(m, [(655, 1), (1320, 0.7), (2440, 0.4)], 0.1)
    return y * 0.8

def pops3():  # one, two, three
    y = np.zeros(int(0.68 * SR))
    for k, f in enumerate((660, 784, 988)):
        s = pop(f); i = int(0.24 * k * SR)
        y[i:i + len(s)] += s
    return y

# ---- the barbell of episode 011 ----
def clank():  # a loaded bar locked above the head: the gold bars knock together, the steel shivers
    n = int(0.55 * SR); y = np.zeros(n)
    for at, g in ((0.0, 1.0), (0.075, 0.5), (0.13, 0.22)):
        m = n - int(at * SR); i = int(at * SR)
        y[i:] += g * (metal(m, [(386, 1), (911, 0.85), (1640, 0.6), (2875, 0.35), (4120, 0.2)], 0.085) + 0.35 * rng.standard_normal(m) * env(m, 0.0004, 0.005))
    t = np.arange(n) / SR
    return (y + 0.5 * np.sin(2 * np.pi * np.cumsum(110 + 60 * np.exp(-t / 0.02)) / SR) * env(n, 0.001, 0.05)) * 0.6

def crash():  # a hundred kilos of gold on a wooden floor: a deep blow, the metal rings, one bounce, the things on the desk rattle
    n = int(1.15 * SR); t = np.arange(n) / SR
    y = 1.25 * np.sin(2 * np.pi * np.cumsum(46 + 120 * np.exp(-t / 0.03)) / SR) * env(n, 0.001, 0.17)
    y += 0.7 * band(n, [(240, 90, 1), (760, 300, 0.6), (2100, 700, 0.35)]) * env(n, 0.0005, 0.045)
    for at, g in ((0.0, 0.75), (0.2, 0.3), (0.33, 0.12)):
        i = int(at * SR); m = n - i
        y[i:] += g * metal(m, [(298, 1), (704, 0.9), (1385, 0.65), (2460, 0.4), (3570, 0.2)], 0.2 if at == 0 else 0.1)
        if at:
            u = np.arange(m) / SR
            y[i:] += g * 0.9 * np.sin(2 * np.pi * np.cumsum(60 + 50 * np.exp(-u / 0.02)) / SR) * env(m, 0.001, 0.06)
    return y * np.minimum(1, (1.15 - t) / 0.2) * 0.75

def bell():  # the bell at the end of the hour: two strikes, ding ding
    n = int(1.0 * SR); y = np.zeros(n)
    for at, g in ((0.0, 1.0), (0.22, 0.8)):
        i = int(at * SR); m = n - i; u = np.arange(m) / SR
        strike = sum(a * np.sin(2 * np.pi * f * u) * np.exp(-u / d) for f, a, d in ((1046, 1, 0.24), (1051, 0.5, 0.24), (2093 * 1.19, 0.6, 0.15), (2093 * 1.51, 0.35, 0.11), (2093 * 2.05, 0.22, 0.07)))
        y[i:] += g * (strike * np.minimum(1, u / 0.0007) + 0.3 * rng.standard_normal(m) * env(m, 0.0003, 0.003))
    return y * np.minimum(1, (1.0 - np.arange(n) / SR) / 0.3) * 0.4

def ticks2():  # the last second that everybody counts: tic, tac (then the bell)
    y = np.zeros(int(0.6 * SR))
    for k, f in enumerate((2100, 1500)):
        m = int(0.06 * SR); i = int(k * 0.48 * SR); u = np.arange(m) / SR
        y[i:i + m] += (np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.4 * u) + 0.25 * rng.standard_normal(m)) * env(m, 0.0004, 0.012)
    return y

def squeak(d=0.9):  # a cloth that polishes something very smooth: there, back, there
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    k = max(2, int(round(d / 0.21)))
    for i in range(k):
        a = i * d / k; m = int(0.13 * SR); j = int(a * SR); u = np.arange(m) / SR
        f0 = 1180 if i % 2 == 0 else 1390
        f = f0 + (430 if i % 2 == 0 else -260) * u / 0.13 + 25 * np.sin(2 * np.pi * 70 * u)
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.sin(np.pi * u / 0.13) ** 0.8 * (0.75 + 0.25 * np.sign(np.sin(2 * np.pi * 95 * u)))
        y[j:j + m] += s[:max(0, n - j)][:m]
    return y * 0.45

# ---- the bath of episode 012 ----
def bubble(f=420, d=0.05, up=1.6):  # one drop or one bubble: a round note that climbs while it dies
    m = int(4 * d * SR); u = np.arange(m) / SR
    return np.sin(2 * np.pi * np.cumsum(f * (1 + (up - 1) * np.minimum(1, u / (2.2 * d)))) / SR) * env(m, 0.002, d)

def lay(y, s, at, g=1.0):  # puts a sample in another one, cut at the end if it is too long
    i = int(at * SR); m = min(len(s), len(y) - i)
    if m > 0: y[i:i + m] += g * s[:m]

def breaker(d=1.9):  # a wave that comes, breaks and draws back on the sand
    n = int(d * SR); t = np.arange(n) / SR; u = t / d
    low = band(n, [(260, 150, 1)]); mid = band(n, [(900, 420, 1)]); high = band(n, [(3600, 1500, 1)])
    swell = np.interp(u, [0, 0.12, 0.42, 0.6, 1], [0, 0.35, 1, 0.55, 0])
    y = 0.8 * low * swell + mid * swell ** 1.6 + 0.55 * high * np.interp(u, [0, 0.3, 0.46, 0.7, 1], [0, 0.05, 1, 0.4, 0]) ** 1.3
    return y / np.abs(y).max() * 0.8

def slide(d=1.15):  # a slide whistle that goes down: the picture backs away, and backs away again
    n = int((d + 0.05) * SR); t = np.arange(n) / SR; u = np.minimum(1, t / d); e = u * u * (3 - 2 * u)
    f = 1480 * (390 / 1480) ** e * (1 + 0.012 * np.sin(2 * np.pi * 6.2 * t) * np.minimum(1, t / 0.25))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.16 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph) + 0.05 * band(n, [(2400, 900, 1)])
    return y * np.interp(t, [0, 0.03, d * 0.75, d, d + 0.05], [0, 1, 0.85, 0.25, 0]) * 0.6

def duck():  # a rubber duck: pressed (coin), then it breathes in again
    y = np.zeros(int(0.52 * SR))
    for at, d, f0, f1, g in ((0.0, 0.17, 980, 1240, 1.0), (0.2, 0.17, 1180, 860, 0.5)):
        m = int(d * SR); u = np.arange(m) / SR; x = u / d
        f = f0 + (f1 - f0) * np.sin(np.pi * np.minimum(1, x * 1.1) / 1.6)
        ph = 2 * np.pi * np.cumsum(f) / SR
        reed = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.42 * np.sin(3 * ph) + 0.22 * np.sin(4 * ph) + 0.12 * np.sin(6 * ph)
        shape = np.interp(x, [0, 0.08, 0.55, 0.8, 1], [0, 1, 0.95, 0.4, 0]) ** 1.3  # the air runs out, it does not stop dead
        lay(y, (reed * (0.85 + 0.15 * np.sin(2 * np.pi * 78 * u)) + 0.1 * rng.standard_normal(m)) * shape, at, g)
    k = np.arange(int(0.16 * SR)) / SR  # the tiles of the bathroom answer, very softly
    echo = np.convolve(y, rng.standard_normal(len(k)) * np.exp(-k / 0.035))[:len(y)]
    y += echo / np.abs(echo).max() * 0.07 * np.abs(y).max()
    y[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    return y / np.abs(y).max() * 0.75

def drain(d=1.5):  # a bath that empties: bubbles closer and closer, then the long gulp of the hole
    n = int(d * SR); y = np.zeros(n); t = np.arange(n) / SR
    at = 0.02
    while at < d * 0.66:
        k = at / (d * 0.66)
        lay(y, bubble(rng.uniform(170, 300) + 190 * k, rng.uniform(0.022, 0.042), rng.uniform(1.5, 2.1)), at, rng.uniform(0.55, 1) * (0.55 + 0.45 * k))
        at += (0.13 - 0.085 * k) * rng.uniform(0.75, 1.25)
    a = d * 0.6; m = n - int(a * SR); u = np.arange(m) / SR; x = u / (d - a)
    f = 150 + 330 * x ** 1.7
    ph = 2 * np.pi * np.cumsum(f) / SR
    gulp = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * (0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(17 + 15 * x) / SR)) + 0.55 * band(m, [(720, 300, 1)])
    lay(y, gulp * np.interp(x, [0, 0.25, 0.86, 0.97, 1], [0, 0.8, 1, 0.15, 0]), a, 0.75)
    y += 0.12 * band(n, [(520, 260, 1)]) * np.interp(t, [0, 0.2, d * 0.7, d], [0, 1, 1, 0])
    return y / np.abs(y).max() * np.interp(t, [0, 0.46, 0.68], [0.28, 0.28, 0.85])  # it starts softly: somebody is finishing a sentence

def plug():  # a rubber plug out of the water: plop, then its little chain
    y = np.zeros(int(0.55 * SR)); m = int(0.16 * SR); u = np.arange(m) / SR
    lay(y, np.sin(2 * np.pi * np.cumsum(190 + 620 * (u / 0.16) ** 1.6) / SR) * env(m, 0.0015, 0.045) + 0.25 * rng.standard_normal(m) * env(m, 0.0005, 0.006), 0)
    for i in range(7):
        lay(y, metal(int(0.07 * SR), [(rng.uniform(4200, 6400), 1), (rng.uniform(6800, 8200), 0.5)], 0.016), 0.1 + 0.043 * i + rng.uniform(0, 0.012), 0.2 * (1 - i / 9))
    lay(y, bubble(620, 0.025, 1.7), 0.2, 0.35)
    return y * 0.85

def tap(d=2.6):  # water that runs from a tap into a bath: the handle, then the stream and its bubbles
    n = int(d * SR); t = np.arange(n) / SR
    y = (0.55 * band(n, [(1500, 520, 1)]) + 0.35 * band(n, [(3300, 1100, 1)]) + 0.5 * band(n, [(420, 170, 1)])) * (0.86 + 0.14 * band(n, [(7, 4, 1)]))
    at = 0.18
    while at < d - 0.25:
        lay(y, bubble(rng.uniform(380, 820), rng.uniform(0.012, 0.026), rng.uniform(1.4, 1.9)), at, rng.uniform(0.15, 0.42)); at += rng.uniform(0.045, 0.11)
    return y * np.interp(t, [0, 0.12, 0.3, d - 0.45, d], [0, 0.35, 1, 0.9, 0]) * 0.8

def splash():  # a wave that rises under the board: a rush upwards, then the drops that fall back
    n = int(0.95 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    y += band(n, [(700, 330, 1)]) * np.interp(t, [0, 0.16, 0.42, 0.7], [0, 0.8, 0.35, 0]) + 0.9 * band(n, [(2900, 1300, 1)]) * np.interp(t, [0, 0.09, 0.22, 0.4, 0.8], [0, 0.25, 1, 0.4, 0])
    for _ in range(11):
        lay(y, bubble(rng.uniform(700, 1500), rng.uniform(0.008, 0.018), 1.5), rng.uniform(0.34, 0.82), rng.uniform(0.12, 0.3))
    return y / np.abs(y).max() * 0.85

def spoon():  # a spoon against a bowl, out of the soup, and what drips from it
    y = np.zeros(int(0.95 * SR)); m = int(0.5 * SR)
    lay(y, metal(m, [(2140, 1), (3480, 0.7), (5230, 0.45), (7020, 0.25)], 0.12) + 0.5 * metal(m, [(1260, 1), (2710, 0.5)], 0.06), 0, 0.55)
    lay(y, band(int(0.3 * SR), [(620, 260, 1)]) * np.sin(np.pi * np.arange(int(0.3 * SR)) / (0.3 * SR)), 0.06, 0.4)
    for at, f, g in ((0.36, 760, 0.6), (0.54, 940, 0.5), (0.74, 830, 0.36)): lay(y, bubble(f, 0.022, 1.8), at, g)
    return y / np.abs(y).max() * 0.85

# Episode cues live in sound/sfx.json, written by video/cues.mjs from src/episode/beats.ts: [{"t": 12.4, "fx": "down", "gain": 0.28}, ...]
# (older episodes: {"line": "l04", "word": "800", "offset": 0} instead of "t")
# fx: click | pop | pop:<hz> | thud | ding | down | rise | rewind | buzz | sniff | fire | bonk | jingle | photo | switch | suspense | tictac | flaps | gate | coins3 | tolls:<s> | vroom | skid | stack | shutter | boom | boing | crack | slow | clonk | bounce:<hz> | snap | shutup | pops3 | clank | crash | bell | ticks2 | squeak:<s> | wave | slide | duck | drain | plug | tap:<s> | splash | spoon. 3-8 accents per episode on visible events, plus the CTA tap (always).
FX = {'click': click, 'thud': thud, 'ding': ding, 'down': down, 'pop': pop, 'rise': rise, 'rewind': rewind, 'buzz': buzz, 'sniff': sniff, 'fire': fire, 'bonk': bonk, 'jingle': jingle, 'photo': photo, 'switch': switch, 'suspense': suspense, 'tictac': tictac,
      'flaps': flaps, 'gate': gate, 'coins3': coins3, 'tolls': tolls, 'vroom': vroom, 'skid': skid, 'stack': stack, 'shutter': shutter,
      'boom': boom, 'boing': boing, 'crack': crack, 'slow': slow, 'clonk': clonk, 'bounce': bounce, 'snap': snap, 'shutup': shutup, 'pops3': pops3,
      'clank': clank, 'crash': crash, 'bell': bell, 'ticks2': ticks2, 'squeak': squeak,
      'wave': breaker, 'slide': slide, 'duck': duck, 'drain': drain, 'plug': plug, 'tap': tap, 'splash': splash, 'spoon': spoon}
cues = json.load(open(f'{vd}/../sound/sfx.json'))
cues.append({'line': 'cta', 'word': 'bio', 'fx': 'click', 'gain': 0.35})
events = []
name_at = {}
for c in cues:
    t0 = c['t'] if 't' in c else (W(c['line'], c['word']) if c.get('word') else L[c['line']]['start']) + c.get('offset', 0)
    name, _, arg = c['fx'].partition(':')
    fn = (lambda g=FX[name], v=float(arg): g(v)) if arg else FX[name]  # pop:<hz>, bounce:<hz>, tolls:<seconds>, squeak:<seconds>, tap:<seconds>
    events.append((t0, fn, c.get('gain', 0.3)))
    name_at[t0] = c['fx']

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

# a sound that lasts while someone speaks must stay well under the voice (8 dB at least). Only the moments when somebody
# speaks count: a loud hit placed in a silence is what we want.
level = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-7)
STEP = int(0.05 * SR)
for t0, fn, g in events:
    s = fn() * g; a = int(t0 * SR); v = voice[a:a + len(s)]
    said = [k for k in range(0, len(v) - STEP, STEP) if level(v[k:k + STEP]) > -32]
    if len(s) <= 0.4 * SR or len(said) < 3: continue
    at = np.concatenate([np.arange(k, k + STEP) for k in said])
    gap = level(v[at]) - level(s[at])
    if gap < 8:
        print(f'À BAISSER  {name_at.get(t0)} à {t0:.2f} s : seulement {gap:.0f} dB sous la voix pendant qu\'on parle (8 au moins)')

mix = voice + fx + tone
mix /= max(1, np.abs(mix).max() / 0.9)
out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(f'{vd}/public/audio/mix_raw.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('events', [round(e[0], 2) for e in events], 'dur', round(dur, 2))
