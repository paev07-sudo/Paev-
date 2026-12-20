#!/usr/bin/env python3
"""Musique originale par registre, synthétisée avec les instruments du moteur (engine/audio/instruments.py).

    larmes   : nappe chaude + boîte à musique en arpèges lents (la mineur -> do majeur), 72 bpm
    frissons : bourdon grave + vibraphone épars, cluster dissonant, 60 bpm
    rires    : pizzicati sautillants + glockenspiel, ré majeur, 112 bpm

La musique se coupe 0,5 s avant chaque « silence » (le retournement) et repart à la mesure suivante.
Dernière phrase : accord final majeur (larmes, rires) ou suspendu (frissons).
"""
import numpy as np
from dsp import SR, ns, rng, pan, fades, make_ir, convolve_st, lp
import instruments as I

STYLES = {
    'larmes': dict(bpm=72, prog=[(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])],
                   arp=[0, 1, 2, 1, 2, 1, 0, 2], end=(48, [60, 64, 67, 72])),
    'frissons': dict(bpm=60, prog=[(40, [52, 55, 59]), (40, [52, 55, 60]), (41, [53, 56, 60]), (40, [51, 55, 59])],
                     arp=[0, None, 2, None, None, 1, None, None], end=(40, [52, 58, 59])),
    'rires': dict(bpm=112, prog=[(50, [62, 66, 69]), (55, [62, 67, 71]), (45, [61, 64, 69]), (50, [62, 66, 69])],
                  arp=[0, 2, 1, 2, 0, 2, 1, None], end=(50, [62, 66, 69, 74])),
}


def _add(buf, x, t, g=1.0, p=0.0):
    x = pan(x, p) if np.ndim(x) == 1 else x
    i = ns(t)
    a, b = max(0, i), min(buf.shape[1], i + x.shape[1])
    if b > a:
        buf[:, a:b] += g * x[:, a - i:b - i]


def score_registre(dur, registre='larmes', stops=(), tag=None, seed=7):
    S = STYLES.get(registre, STYLES['larmes'])
    r = rng(seed)
    beat = 60.0 / S['bpm']; bar = 4 * beat
    out = np.zeros((2, ns(dur + 4)))
    end = tag if tag is not None else dur
    silent = [(s - 0.5, np.ceil((s + 0.05) / bar) * bar) for s in stops]
    muted = lambda t: any(a <= t < b for a, b in silent) or t >= end - 0.05
    k = 0
    while k * bar < end:
        t0 = k * bar
        root, chord = S['prog'][k % 4]
        intro = k == 0
        if not muted(t0):
            if registre == 'frissons':
                _add(out, I.pad([I.m2f(root), I.m2f(root + 7)], bar, 0.55, r, att=1.2, rel=1.5, warm=500), t0)
            else:
                _add(out, I.pad([I.m2f(n) for n in chord], bar, 0.42 if registre == 'larmes' else 0.25, r, att=0.9, rel=1.2), t0)
            if registre == 'rires':
                for j in range(4):
                    if not muted(t0 + j * beat):
                        _add(out, I.pluck(I.m2f(root + (0, 7, 12, 7)[j]), 0.8, r, dur=0.4, bright=0.4), t0 + j * beat, 0.8)
            elif not intro:
                _add(out, I.pluck(I.m2f(root), 0.5, r, dur=2.0, bright=0.2), t0, 0.6)
        if not intro or registre == 'rires':
            step = beat / 2
            for j, a in enumerate(S['arp']):
                tj = t0 + j * step
                if a is None or muted(tj): continue
                f = I.m2f(chord[a] + 12)
                if registre == 'larmes': x = I.musicbox(f, 0.55 + 0.1 * r.random(), r, dur=1.8)
                elif registre == 'frissons': x = I.vibes(f, 0.45, r, dur=2.4, trem_depth=0.4)
                else: x = I.glock(f, 0.5, r, dur=0.9) if j % 2 == 0 else I.pluck(f, 0.6, r, dur=0.35, bright=0.7)
                _add(out, x, tj, 0.5, p=0.35 * np.sin(j * 1.7))
        k += 1
    # accord final sur la dernière phrase
    t_end = end
    root, chord = S['end']
    _add(out, I.pad([I.m2f(n) for n in chord] + [I.m2f(root)], 2.6, 0.5, r, att=0.4, rel=2.2), t_end)
    if registre != 'frissons':
        for j, n in enumerate(chord):
            _add(out, I.musicbox(I.m2f(n + 12), 0.6, r, dur=2.5), t_end + j * 0.14, 0.5)
    else:
        _add(out, I.vibes(I.m2f(chord[-1] + 12), 0.5, r, dur=3.5), t_end + 0.3, 0.5)
    ir = make_ir(2.2 if registre != 'rires' else 1.2, seed)
    wet = convolve_st(out, ir)[:, :out.shape[1]]
    return lp(out * 0.75 + wet * 0.45, 9000)
