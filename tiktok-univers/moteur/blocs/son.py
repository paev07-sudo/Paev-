#!/usr/bin/env python3
"""Bande-son d'un épisode : voix + bruitages + ambiances (sans musique), réglée à -14 LUFS.

    python3 son.py <episode>       lit voix.wav, timings.json et la liste « sons » de episode.js ; écrit rendu/son.wav
"""
import json, os, re, subprocess, sys
import numpy as np
import bruits as B

SR = B.SR; ICI = os.path.dirname(os.path.abspath(__file__)); ep = os.path.abspath(sys.argv[1]); R = os.path.join(ep, 'rendu'); os.makedirs(R, exist_ok=True)
subprocess.run(['node', os.path.join(ICI, 'sons.mjs'), ep], check=True)
J = json.load(open(os.path.join(R, 'sons.json'))); D = J['duree']; N = int(D * SR)


def ff(args, x=None): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *args], input=x, capture_output=True, check=True)


# voix : nettoyée, un peu compressée, présence
v = np.frombuffer(ff(['-v', 'error', '-i', os.path.join(ep, 'voix.wav'), '-af', 'highpass=f=75,equalizer=f=240:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=130:makeup=1.6,deesser=i=.25', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']).stdout, np.float32).astype(float)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; actif = np.abs(v) > .02; v *= .12 / np.sqrt((v[actif] ** 2).mean())
k = int(.05 * SR); env = np.sqrt(np.convolve(v ** 2, np.ones(k) / k, 'same')); env = np.clip(env / .09, 0, 1); a = np.exp(-1 / (.12 * SR / 64)); e = env[::64].copy()
for i in range(1, len(e)): e[i] = max(e[i], e[i - 1] * a)  # la voix fait baisser les bruits, qui remontent en douceur
duck = np.interp(np.arange(N), np.arange(len(e)) * 64, e)

# bruitages
fx = np.zeros((2, N + SR * 5)); pas = {}
for s in J['sons']:
    i = pas[s['n']] = pas.get(s['n'], -1) + 1; o = dict(s['o']); pan = o.pop('pan', 0); x = B.son(s['n'], i, **o) * .35 * s['v']; t = max(0, int(s['t'] * SR)); g, d = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    m = min(len(x), fx.shape[1] - t); fx[0, t:t + m] += x[:m] * g; fx[1, t:t + m] += x[:m] * d
fx = fx[:, :N]

# ambiances : une nappe par décor, fondue entre deux plans
am = np.zeros((2, N)); i = 0; P = J['plans']
while i < len(P):
    j = i
    while j + 1 < len(P) and P[j + 1]['amb'] == P[i]['amb']: j += 1
    if P[i]['amb']:
        f, db = B.AMBIANCES[P[i]['amb']]; f0, f1 = max(0, P[i]['debut'] - .12), min(D, P[j]['fin'] + .12); L = int((f1 - f0) * SR); x = f(L / SR + .05); x = x[:L + 700]; x = x / np.sqrt((x ** 2).mean()) * 10 ** (db / 20); h = np.ones(L); q = min(int(.2 * SR), L // 2); h[:q] = np.linspace(0, 1, q); h[-q:] = np.linspace(1, 0, q); A = int(f0 * SR); L = min(L, N - A)
        am[0, A:A + L] += (x[:L] * h[:L]); am[1, A:A + L] += (np.roll(x, 530)[:L] * h[:L])
    i = j + 1

mix = v[None] + fx * (1 - .42 * duck) + am * (1 - .3 * duck); n = int(.25 * SR); mix[:, -n:] *= np.linspace(1, 0, n) ** 1.5
brut = os.path.join(R, 'son-brut.wav'); ff(['-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_f32le', brut], mix.T.astype(np.float32).tobytes())
lim = 'acompressor=threshold=-14dB:ratio=2:attack=15:release=160,alimiter=limit=.8:level=0:attack=4:release=60'; cible = 'I=-14:TP=-1.5:LRA=11'
m = json.loads(re.search(r'\{[^{}]*\}', ff(['-i', brut, '-af', f'{lim},loudnorm={cible}:print_format=json', '-f', 'null', '-']).stderr.decode()[-2500:])[0])
ff(['-v', 'error', '-i', brut, '-af', f"{lim},loudnorm={cible}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true", '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(R, 'son.wav')])
r = ff(['-i', os.path.join(R, 'son.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.decode(); I = re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]; TP = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1]
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); q = duck > .5; f = (fx * (1 - .42 * duck) + am * (1 - .3 * duck)).mean(0)
print(f"son.wav {D:.1f} s · {I} LUFS · crête {TP} dBTP · voix {db(v[q]):.0f} dB, bruits sous la voix {db(f[q]):.0f} dB, bruits seuls {db(f[~q]):.0f} dB"); os.remove(brut)
