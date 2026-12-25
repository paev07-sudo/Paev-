"""Bruitages originaux fabriqués par calcul (aucun enregistrement). Chaque fonction rend un signal mono à 48 kHz.
Les bruits de pas, portes et tissus viennent de sons/ (Kenney, CC0)."""
import os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ICI = os.path.dirname(os.path.abspath(__file__))
_g = np.random.default_rng(5)


def T(d): return np.arange(int(d * SR)) / SR
def bruit(d, g=None): return (g or _g).standard_normal(int(d * SR))
def filtre(x, genre, f, o=2): return sosfilt(butter(o, f, genre, fs=SR, output='sos'), x)
def bas(x, f, o=2): return filtre(x, 'low', f, o)
def haut(x, f, o=2): return filtre(x, 'high', f, o)
def bande(x, a, b, o=2): return filtre(x, 'band', (a, b), o)
def dec(d, tau, att=.002): t = T(d); return np.minimum(t / att, 1) * np.exp(-t / tau)
def bosse(d, a=.3, p=1.): u = T(d) / d; return (np.where(u < a, u / a, (1 - u) / (1 - a))) ** p
def sinus(f, ph=0.): return np.sin(2 * np.pi * np.cumsum(f) / SR + ph)
def pose(*l):
    """assemble des (instant, son, volume)"""
    n = max(int(t * SR) + len(x) for t, x, _ in l); r = np.zeros(n)
    for t, x, v in l: i = int(t * SR); r[i:i + len(x)] += x * v
    return r
def salle(x, d=.5, mouille=.25, ton=5200, graine=2):
    g = np.random.default_rng(graine); r = bas(g.standard_normal(int(d * SR)) * np.exp(-T(d) / (d / 5)), ton); r /= np.sqrt((r ** 2).sum()); y = fftconvolve(x, r); y[:len(x)] = y[:len(x)] * mouille + x; y[len(x):] *= mouille; return y
def norme(x, c=.9): return x * c / max(1e-9, np.abs(x).max())


def cloche(f, d=1.2, tau=.35, part=((1, 1), (2.01, .5), (2.99, .28), (4.2, .16), (5.43, .1))):
    t = T(d); return sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t / (tau / k ** .8)) for k, a in part) * np.minimum(t / .001, 1)
def corde(f, d=1., brillant=.5):  # corde pincée (Karplus-Strong)
    n = int(SR / f); b = _g.uniform(-1, 1, n); b = bas(b, 1500 + 7000 * brillant, 1); m = int(d * SR); y = np.zeros(m); y[:n] = b
    k = n
    while k < m: s = y[k - n:k]; p = np.concatenate([[y[k - n - 1] if k > n else 0], s[:-1]]); q = min(n, m - k); y[k:k + q] = (.5 * (s + p) * .996)[:q]; k += n
    return y * np.minimum(1, (m - np.arange(m)) / 2000)


def magie():
    r = pose(*[(i * .055, cloche(f, 1.4, .42), v) for i, (f, v) in enumerate([(1318.5, .7), (1661.2, .75), (1975.5, .8), (2637, .9)])], (.02, haut(bruit(1.1), 7000) * bosse(1.1, .15, 2) * .05, 1)); return norme(salle(r, .9, .5))
def pling(f=2093): return norme(salle(cloche(f, .9, .26), .6, .35))
def descend(): return norme(salle(pose(*[(i * .075, cloche(f, .8, .22), 1 - i * .12) for i, f in enumerate([2637, 2093, 1568, 1174.7, 880])]), .7, .4))
def harpe(): return norme(salle(pose(*[(i * .042, corde(f, 1.3, .7), .5 + i * .04) for i, f in enumerate([261.6, 329.6, 392, 440, 523.3, 659.3, 784, 880, 1046.5, 1318.5, 1568, 1760])]), 1., .5))
def caisse():
    k = pose((0, bande(bruit(.03), 1500, 6000) * dec(.03, .006), .8), (.07, sum(cloche(f, .9, .3, ((1, 1), (1.5, .6), (2.76, .45), (4.1, .3))) for f in (2350, 3136)), .55), (.13, sum(cloche(f, 1., .34, ((1, 1), (1.5, .6), (2.76, .45))) for f in (2637, 3520)), .6), (.2, bande(bruit(.16), 180, 900) * bosse(.16, .2), 1.1), (.33, bas(bruit(.05), 500) * dec(.05, .012), 2.2)); return norme(salle(k, .4, .2))
def ding(): return norme(salle(cloche(2093, 1.5, .55, ((1, 1), (2.0, .35), (3.01, .3), (4.22, .2), (6.1, .1))), .8, .3))
def clochette(): return norme(salle(pose((0, cloche(2489, .8, .2), .8), (.09, cloche(3136, .8, .2), .7), (.2, cloche(2489, .8, .2), .4)), .5, .3))
def klaxon():
    t = T(.15); b = lambda f: sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9)); n = bas((b(392) + b(494)) * np.minimum(t / .008, 1) * np.minimum((.15 - t) / .02, 1), 2600); return norme(salle(pose((0, n, 1), (.21, n, 1)), .35, .18))
def sonnette():
    t = T(.62); m = .5 + .5 * np.sign(np.sin(2 * np.pi * 21 * t)) * np.exp(-((t * 21) % 1) * 2.2); r = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((2410, 1), (3180, .7), (4870, .45), (6350, .2))) * m * np.exp(-t / .42); return norme(salle(r, .4, .2))
def aboie(f0=520, d=.15):
    t = T(d); f = f0 * (1 + .55 * np.exp(-t / .02)) * (1 - .45 * t / d); s = sum(sinus(f * k) / k ** .9 for k in range(1, 14)) + bruit(d) * .5; e = np.minimum(t / .006, 1) * np.exp(-t / .055); return norme(salle(bande(s * e, 380, 2600, 1) + bande(s * e, 900, 1500) * 1.2, .25, .15))
def ouaf(): return norme(pose((0, aboie(540), 1), (.23, aboie(610, .13), .85)))
def splat():
    a = bas(bruit(.22), 1400) * dec(.22, .04) * 1.6 + sinus(150 * np.exp(-T(.22) / .05) + 55) * dec(.22, .06); g = [(.03 + _g.uniform(0, .13), bande(bruit(.03), 600, 3200) * dec(.03, .007), _g.uniform(.2, .6)) for _ in range(7)]; return norme(salle(pose((0, a, 1), *g), .25, .15))
def boing(f=210):
    t = T(.6); return norme(sinus(f * (1 + .9 * np.exp(-t / .06)) * (1 + .13 * np.sin(2 * np.pi * 15 * t) * np.exp(-t / .22))) * np.exp(-t / .16) * np.minimum(t / .003, 1))
def pop(f=420): t = T(.09); return norme(sinus(f + 900 * (t / .09) ** 1.6) * np.minimum(t / .003, 1) * np.exp(-t / .028))
def bisou(): t = T(.12); return norme(salle(pose((0, bande(bruit(.07), 1500, 4500) * bosse(.07, .7, 2), .35), (.065, sinus(700 + 1700 * (t / .12)) * np.exp(-t / .02), 1)), .2, .15))
def souffle(d=.34, a=350, b=3600):
    n, k = bruit(d), 24; u = T(d) / d; r = np.zeros(len(n)); L = len(n) // k + 1
    for i in range(6): fa = a * (b / a) ** (i / 5); r += bande(n, fa * .8, fa * 1.25, 1) * np.exp(-((u - .15 - i * .14) / .16) ** 2)
    return norme(r * bosse(d, .55, 1.4))
def montee(d=.8):
    u = T(d) / d; n = haut(bruit(d), 900) * u ** 2.6 * .5 + sinus(180 * 4.2 ** u) * u ** 2 * .35 + sinus(271 * 4.2 ** u) * u ** 2 * .2; e = int(.02 * SR); n[-e:] *= np.linspace(1, 0, e); return norme(n)
def impact(): return norme(salle(pose((0, sinus(38 + 70 * np.exp(-T(1.1) / .05)) * dec(1.1, .32), 1.), (0, bas(bruit(.3), 900) * dec(.3, .05), .5)), 1.1, .35, 1800))
def chute(): return norme(salle(pose((0, sinus(48 + 120 * np.exp(-T(.5) / .03)) * dec(.5, .1), 1.), (0, bas(bruit(.16), 1500) * dec(.16, .025), .9), (.09, bas(bruit(.1), 900) * dec(.1, .02), .3)), .35, .2, 2500))
def coeur(): b = lambda f: sinus(f + 45 * np.exp(-T(.22) / .02)) * dec(.22, .055); return norme(bas(pose((0, b(48), 1), (.19, b(42), .7)), 260))
def tictac(d): return pose(*[(i * .5, bande(bruit(.03), 1800 if i % 2 else 2500, 5200) * dec(.03, .004), .9 if i % 2 else 1) for i in range(int(d * 2) + 1)])[:int(d * SR)]
def arret(d=.62):  # le temps s'arrête : tout ralentit et descend, puis un déclic
    t = T(d); u = t / d; f = 520 * (1 - u) ** 2.2 + 34; x = (sinus(f) + .5 * sinus(f * 1.5) + .3 * sinus(f * 2.02)) * (1 - u) ** .7 * np.minimum(1, t / .004); n = bruit(d); k = 6; L = len(n) // k + 1
    r = np.concatenate([bas(n[i * L:(i + 1) * L], 5200 * (1 - (i + .5) / k) ** 1.8 + 160) for i in range(k)])[:len(n)] * (1 - u) ** 1.2 * .5
    return norme(salle(pose((0, bas(x, 3200) + r, 1), (d * .86, impact()[:int(.5 * SR)] * np.linspace(1, 0, int(.5 * SR)), .55), (d * .86, bande(bruit(.03), 1500, 5000) * dec(.03, .005), .35)), .9, .35, 2600))
def reprise(d=.42):  # le temps repart
    t = T(d); u = t / d; f = 60 + 560 * u ** 1.8; x = (sinus(f) + .4 * sinus(f * 1.5)) * u ** .8 * np.minimum(1, (d - t) / .03); return norme(salle(pose((0, bas(x, 3600) * .8 + bande(bruit(d), 700, 5200) * u ** 2.4 * np.minimum(1, (d - t) / .03) * .4, 1), (d - .03, cloche(1568, .5, .14), .35)), .4, .25))
def eternue():  # inspiration, puis atchoum
    h = bande(bruit(.3), 900, 3800) * (T(.3) / .3) ** 1.6; tch = bande(bruit(.17), 1400, 7600) * dec(.17, .055, .004); f = 330 * np.exp(-T(.24) / .3); v = sum(sinus(f * k) / k ** .8 for k in range(1, 9)); v = (bande(v, 380, 900) + .5 * bande(v, 900, 1500)) * dec(.24, .09, .012)
    return norme(salle(pose((0, h, .16), (.34, tch, .75), (.4, v, .8), (.34, bas(bruit(.12), 500) * dec(.12, .03), .5)), .35, .22, 4200))
def tonnerre(d=2.6, pres=1.):  # craquement sec, puis grondement qui roule ; pres=0 : au loin
    g = np.random.default_rng(41); t = T(d); e = sum(a * np.exp(-np.maximum(t - t0, 0) / tau) * (1 - np.exp(-np.maximum(t - t0, 0) / .03)) for t0, a, tau in ((0., 1., .42), (.3, .85, .36), (.7, .6, .5), (1.2, .4, .5)))
    r = bas(bruit(d, g), 130) * 3.4 + bande(bruit(d, g), 130, 520) * .8 * pres; cr = pose(*[(x, haut(bruit(.12, g), 700) * dec(.12, .018), v) for x, v in ((0, 1.), (.045, .7), (.1, .8), (.17, .4))]) * 1.1 * pres
    return norme(salle(pose((0, cr, 1.), (.02, r * e * np.minimum(1, (d - t) / .4), 1.)), 1.5, .28, 2400))
def clic_lampe(): return norme(salle(pose((0, bande(bruit(.018), 1800, 7000) * dec(.018, .003), .6), (.06, bande(bruit(.03), 900, 5200) * dec(.03, .006), 1.), (.06, cloche(1650, .14, .02, ((1, 1), (1.6, .6), (2.7, .4))), .4)), .25, .18))  # cordon d'une lampe
def gargouillis(d=.9):  # un ventre vide
    t = T(d); g = np.random.default_rng(43); f = 118 + 46 * np.sin(2 * np.pi * 2.3 * t) + 30 * np.sin(2 * np.pi * 5.1 * t + 1) + 160 * bas(bruit(d, g), 7); f = np.clip(f, 55, 320)
    x = sum(sinus(f * k) / k for k in (1, 2, 3, 4, 5)) * (.5 + .5 * np.sin(2 * np.pi * 13 * t + 3 * np.sin(2 * np.pi * 1.7 * t))) ** 1.4; return norme(salle(bas(x * bosse(d, .3, 1.1), 1100), .3, .15))
def roulette(d=1.):  # fraise du dentiste
    t = T(d); f = 2900 * (1 - .5 * np.exp(-t / .12)) * (1 + .012 * np.sin(2 * np.pi * 21 * t)); x = sum(a * sinus(f * k) for k, a in ((.5, .4), (1, 1), (1.5, .3), (2, .3))) * .5 + bande(bruit(d), 2500, 7000) * .12; return norme(salle(x * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .12), .3, .15))
def corne(d=1.7, f=98.):  # corne de brume
    t = T(d); x = sum(a * sinus(f * k * (1 + .003 * np.sin(2 * np.pi * 5 * t))) for k, a in ((1, 1), (2, .8), (3, .55), (4, .3), (5, .22), (6, .12))); return norme(salle(bas(x, 700) * np.minimum(1, t / .14) * np.minimum(1, (d - t) / .4), 1.8, .4, 2200))
def papier(d=.26): g = [(_g.uniform(0, d), haut(bruit(.02), 2600) * dec(.02, .004), _g.uniform(.25, 1)) for _ in range(int(d * 75))]; return norme(pose(*g, (0, haut(bruit(d), 3200) * bosse(d, .4) * .22, 1)))
def imprime(d=.34): t = T(d); return norme(bande(bruit(d) * (.4 + .6 * (np.sin(2 * np.pi * 62 * t) > 0)), 900, 5200) * np.minimum(1, (d - t) / .02) + .25 * np.sin(2 * np.pi * 124 * t) * (np.sin(2 * np.pi * 15.5 * t) > -.3))
def grince(d=.42): t = T(d); f = 640 + 210 * np.sin(2 * np.pi * 1.4 * t + .4) + 60 * bas(bruit(d), 12) * 20; return norme(salle(bande(sum(sinus(f * k) / k for k in range(1, 7)) * (.5 + .5 * np.sin(2 * np.pi * 46 * t)) * bosse(d, .5), 700, 4200), .3, .2))
def boite_ouvre(): return norme(pose((0, grince(.38), .34), (.36, cloche(720, .5, .09, ((1, 1), (1.72, .8), (2.65, .6), (3.9, .5))), .8), (.36, bas(bruit(.05), 1800) * dec(.05, .01), .8)))
def cles(): return norme(salle(pose(*[(_g.uniform(0, .36), cloche(_g.uniform(3100, 6200), .3, .06, ((1, 1), (1.47, .7), (2.3, .4))), _g.uniform(.4, 1)) for _ in range(11)]), .3, .15))
def neige(): return norme(pose(*[(_g.uniform(0, .14), bande(bruit(.03), 1200, 6500) * dec(.03, .006), _g.uniform(.4, 1)) for _ in range(16)], (0, bas(bruit(.12), 700) * dec(.12, .025), 1.6)))
def confettis(): return norme(salle(pose((0, bas(bruit(.09), 2600) * dec(.09, .014), 2.4), (0, sinus(120 + 500 * np.exp(-T(.12) / .012)) * dec(.12, .03), .8), *[(.05 + _g.uniform(0, .8) ** 1.5, haut(bruit(.012), 4200) * dec(.012, .003), _g.uniform(.05, .3)) for _ in range(70)]), .4, .25))
def frotte(d=.3): t = T(d); return norme(bande(sum(sinus((900 + 260 * np.sin(2 * np.pi * 3.2 * t) + 90 * np.sin(2 * np.pi * 31 * t)) * k) / k for k in range(1, 6)), 700, 5200) * bosse(d, .4))
def mouette(): c = lambda d: (lambda t: bande(sum(sinus((1250 + 750 * np.sin(np.pi * np.minimum(t / d, 1)) ** .8) * k) / k for k in (1, 2, 3)), 900, 5200) * bosse(d, .25))(T(d)); return norme(salle(pose((0, c(.32), 1), (.4, c(.22), .7), (.68, c(.2), .5)), 1., .4))
def eclair(): return norme(souffle(.2, 900, 6500))
# --- froid
def dents(d=.6):  # dents qui claquent
    g = np.random.default_rng(31); l = []; t = 0.
    while t < d: l.append((t, bande(bruit(.03, g), 1700, 5200) * dec(.03, .0035) + .7 * cloche(g.uniform(1500, 1900), .03, .006, ((1, 1), (2.3, .5))), g.uniform(.55, 1))); t += g.uniform(.055, .085)
    return norme(pose(*l))
def craque(d=.5):  # glace qui se fend
    g = np.random.default_rng(32); l = [(0, haut(bruit(.05, g), 1500) * dec(.05, .008), 1.), (0, sinus(90 + 200 * np.exp(-T(.2) / .015)) * dec(.2, .04), .7)]
    for _ in range(26): l.append((g.uniform(0, 1) ** 1.7 * d, bande(bruit(.02, g), 1800, 9000) * dec(.02, g.uniform(.0015, .005)), g.uniform(.1, .55)))
    for _ in range(5): l.append((g.uniform(0, d * .6), cloche(g.uniform(2600, 5200), .3, .05, ((1, 1), (1.53, .6), (2.41, .4))), g.uniform(.05, .16)))
    return norme(salle(pose(*l), .5, .28))
def gele(d=.55):  # givre qui se forme : pluie de petits cristaux qui monte
    g = np.random.default_rng(33); l = [(u * d, cloche(2300 + 4200 * u + g.uniform(-300, 300), .28, .05, ((1, 1), (2.76, .35))), .25 + .5 * u) for u in np.sort(g.uniform(0, 1, 22))] + [(g.uniform(0, d), haut(bruit(.012, g), 4500) * dec(.012, .002), g.uniform(.1, .35)) for _ in range(30)]
    return norme(salle(pose(*l), .7, .3))
def glacon(f=880, lourd=1.):  # bloc de glace qui tombe par terre
    g = np.random.default_rng(34); c = lambda k: cloche(f * k, .4, .05, ((1, 1), (1.61, .7), (2.43, .5), (3.9, .3)))
    return norme(salle(pose((0, sinus(62 + 170 * np.exp(-T(.35) / .02)) * dec(.35, .07), 1.1 * lourd), (0, bas(bruit(.1, g), 2600) * dec(.1, .014), .8), (0, c(1), .5), (.13, c(1.12), .22), (.13, bas(bruit(.05, g), 1800) * dec(.05, .01), .25), (.21, c(1.21), .1)), .35, .2, 6000))
def goutte(f=620): t = T(.16); return norme(salle(sinus(f * (1 + 1.5 * (t / .16) ** 1.8)) * np.exp(-t / .035) * np.minimum(t / .002, 1), .5, .35))
def fonte(d=1.1):  # la glace fond : gouttes et petit ruissellement
    g = np.random.default_rng(35); return norme(pose(*[(g.uniform(0, 1) ** .8 * d, goutte(g.uniform(420, 980)), g.uniform(.2, .8)) for _ in range(int(d * 15))], (0, bande(bruit(d, g), 900, 3600) * bosse(d, .6) * _onde(d, 9.) * .1, 1)))
def splotch(): return norme(salle(pose((0, bas(bruit(.16), 1900) * dec(.16, .03), 1.2), (.02, goutte(380), .6), (.08, goutte(560), .5), (.15, goutte(820), .3)), .3, .2))
def coin(f=430):  # cri de pingouin
    def c(d, k): t = T(d); return bande(sum(sinus(f * k * (1 + .22 * np.sin(np.pi * t / d)) * (1 + .03 * np.sin(2 * np.pi * 42 * t)) * n) / n ** .7 for n in range(1, 14)), 650, 3600) * bosse(d, .3, .7)
    return norme(salle(pose((0, c(.17, 1.), 1), (.21, c(.12, 1.12), .8)), .3, .18))
def ronfle(d=1.5):
    t = T(d); u = np.mod(t, .95) / .95; e = np.where(u < .52, np.maximum(0, np.sin(np.pi * u / .52)) ** 1.3, .35 * np.clip(np.sin(np.pi * (u - .52) / .48), 0, 1)); r = .5 + .5 * np.sign(np.sin(2 * np.pi * (31 + 5 * np.sin(2 * np.pi * .9 * t)) * t)); return norme(bande(bruit(d, np.random.default_rng(36)), 160, 900) * e * (.3 + .7 * np.where(u < .52, r, .6)))
def larsen(d=.5): t = T(d); return norme(salle(sinus(1750 + 240 * (t / d) + 18 * np.sin(2 * np.pi * 7 * t)) * bosse(d, .55, 1.6) + .3 * sinus(3500 + 480 * (t / d)) * bosse(d, .6, 2), .5, .3))
def frigo_ouvre(): return norme(pose((0, bas(bruit(.07), 1200) * dec(.07, .014), 1.), (.03, souffle(.42, 500, 5200), .4), (.02, sinus(74 + 0 * T(.7)) * bosse(.7, .25) * .25, 1)))
def telephone(d=.9):
    t = T(d); m = .5 + .5 * np.sign(np.sin(2 * np.pi * 20 * t)); return norme(salle(sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1180, 1), (1490, .8), (2360, .45), (2980, .4), (4400, .15))) * (.35 + .65 * m) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .02), .35, .2))
def foule(d=.9): g = np.random.default_rng(37); t = T(d); return norme(salle(sum(bande(sum(sinus(f * (1 + .02 * np.sin(2 * np.pi * g.uniform(3, 6) * t + g.uniform(0, 6)) + .1 * np.sin(np.pi * t / d)) * k) / k for k in range(1, 12)), 380, 1500, 1) * bosse(d, g.uniform(.25, .5)) for f in g.uniform(125, 330, 9)), .5, .3))  # « ooooh »
def cloche_ecole(): return norme(salle(pose(*[(i * .62, cloche(659.3, 1.6, .6, ((.5, .4), (1, 1), (1.19, .5), (1.5, .35), (2, .5), (2.74, .3))), 1 - i * .25) for i in range(2)]), 1.6, .5, 3000))

# --- la nuit en bouteille : verre, pièces, bâillements, balle qui couine
def verre(f=2350): return norme(salle(pose((0, cloche(f, .5, .09, ((1, 1), (2.32, .6), (4.25, .35), (6.63, .15))), .8), (0, bande(bruit(.01), 2500, 9000) * dec(.01, .002), .3)), .3, .2))
def pieces(d=.7, n=13):
    g = np.random.default_rng(41); return norme(salle(pose(*[(g.uniform(0, 1) ** 1.3 * d, cloche(g.uniform(3000, 6200), .28, g.uniform(.03, .07), ((1, 1), (1.53, .6), (2.41, .35))), g.uniform(.3, 1) * (1 - .5 * i / n)) for i in range(n)]), .3, .15))
def casse_tirelire():
    g = np.random.default_rng(42); return norme(salle(pose((0, sinus(90 + 260 * np.exp(-T(.2) / .012)) * dec(.2, .035), 1.1), (0, bande(bruit(.12, g), 900, 7500) * dec(.12, .018), .9), *[(g.uniform(.004, .3) ** 1.2, cloche(g.uniform(1300, 4600), .16, g.uniform(.01, .035), ((1, 1), (1.71, .7), (2.63, .5), (3.9, .3))), g.uniform(.15, .55)) for _ in range(22)]), .3, .2))
def glouglou(d=.8):  # on boit à la bouteille
    g = np.random.default_rng(43)
    def c(k): t = T(.12); return sinus((175 + 40 * k) * (1 + 1.5 * (t / .12) ** 1.6)) * bosse(.12, .25, .8) + .35 * bande(bruit(.12, g), 300, 1300) * bosse(.12, .3)
    n = max(2, int(d / .2)); return norme(salle(pose(*[(i * d / n + g.uniform(0, .02), c(g.uniform(0, 1)), g.uniform(.7, 1)) for i in range(n)]), .25, .2))
def _voix(f, d, F, e):  # voyelles : harmoniques passées dans des formants qui bougent
    r = np.zeros(len(f)); ph = 2 * np.pi * np.cumsum(f) / SR
    for k in range(1, 26):
        a = sum(g * np.exp(-((k * f - c) / b) ** 2) for c, b, g in F); r += np.sin(k * ph) * (a + .012) / k ** .35 * (k * f < 9000)
    return r * e
def baille(d=.9, f0=240., chat=False):  # inspiration, puis « aaaoh » qui retombe
    n = int(d * SR); u = np.arange(n) / n; f = f0 * np.interp(u, [0, .3, .5, 1], [1.05, 1.3, 1.2, .62]) * (1 + .012 * np.sin(2 * np.pi * 5.5 * u * d)); k = 1.35 if chat else 1.
    F1, F2 = np.interp(u, [0, .3, .65, 1], [480, 820, 760, 420]) * k, np.interp(u, [0, .3, .65, 1], [1500, 1350, 1150, 800]) * k
    e = np.interp(u, [0, .16, .3, .7, 1], [0, .25, 1, .7, 0]) ** 1.2; x = _voix(f, d, ((F1, 190, 1), (F2, 230, .55), (2700 * k, 380, .16)), e); x /= np.abs(x).max(); h = bande(bruit(d, np.random.default_rng(44))[:n], 500, 3200); return norme(salle(x + h / np.abs(h).max() * np.interp(u, [0, .12, .3, .8, 1], [0, .5, .22, .3, 0]) * .5, .3, .2))
def couine(f=1250):  # jouet qui couine : on appuie, on relâche
    def c(d, a, b, v): t = T(d); y = f * np.interp(t / d, [0, .35, 1], [a, b, b * .93]) * (1 + .03 * np.sin(2 * np.pi * 38 * t)); return v * sum(sinus(y * k) / k ** 1.1 for k in (1, 2, 3, 4)) * bosse(d, .2, .5)
    return norme(salle(pose((0, c(.13, .8, 1.35, 1.), 1), (.17, c(.1, 1.15, .82, .55), 1)), .2, .12))

# --- vrais chats : Mixkit, « Sound Effects Free License » (https://mixkit.co/license/#sfxFree) : autorisés dans les vidéos,
# même commerciales, mais interdits de redistribution seuls, dans un outil ou avec des fichiers sources.
# Ils ne sont donc PAS dans le dépôt : téléchargés au premier usage dans sons-video/ (ignoré par git).
MIXKIT = dict(miaou=93, miaou_appel=86, miaou_faim=45, ronron=3091)
def mixkit(n):
    import subprocess; d = os.path.join(ICI, 'sons-video'); f = os.path.join(d, n + '.wav')
    if not os.path.exists(f):
        os.makedirs(d, exist_ok=True); subprocess.run(['curl', '-fsS', '-m', '60', '--retry', '3', '-o', f + '.mp3', f'https://assets.mixkit.co/active_storage/sfx/{MIXKIT[n]}/{MIXKIT[n]}-preview.mp3'], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.mp3', '-ac', '1', '-ar', str(SR), f], check=True); os.remove(f + '.mp3')
    w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; e = np.abs(x) > np.abs(x).max() * .04; i = np.flatnonzero(e); return x[max(0, i[0] - 240):i[-1] + 2400]
def _fondu(x, a=.004, b=.06): x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def miaou(): return norme(salle(_fondu(mixkit('miaou')), .4, .2))
def miaou_appel(): return norme(salle(_fondu(mixkit('miaou_appel')), .4, .2))
def miaou_faim(): return norme(salle(_fondu(mixkit('miaou_faim')), .4, .2))
def ronron(d=1.5, deb=.25):  # éclairci pour s'entendre sur un téléphone
    x = mixkit('ronron'); i = int(deb * SR); x = x[i:i + int(d * SR)]; x = x + 2.2 * bande(x, 250, 900) + 3.2 * bande(x, 900, 3200); e = np.sqrt(bas(x ** 2, 6).clip(1e-9)); x = x / (e + .25 * e.max()); return norme(_fondu(np.tanh(x * 1.1), min(.12, d / 5), min(.25, d / 3)))

# --- camion, pierre, foule, balance
def moteur(d=1., v=10.5):  # vieux moteur qui peine : coups réguliers, grondement, tôle qui vibre
    g = np.random.default_rng(38); t = T(d); u = np.mod(t * v * (1 + .02 * np.sin(2 * np.pi * .7 * t)), 1); e = np.exp(-u / .26); x = bas(bruit(d, g), 240, 2) * e * 2.2 + sum(sinus(f0 + 0 * t) * a for f0, a in ((46, .5), (92, .32), (138, .16))) * (.35 + .65 * e) + bande(bruit(d, g), 900, 2400) * e ** 4 * .12
    return norme(x * np.minimum(1, t / .06) * np.minimum(1, (d - t) / .12))
def fuite(d=.9): t = T(d); return norme(haut(bruit(d, np.random.default_rng(39)), 2600) * np.minimum(1, t / .015) * np.exp(-t / (d * .36)) + bande(bruit(d, np.random.default_rng(40)), 900, 2200) * np.exp(-t / (d * .22)) * .3)  # pneu qui se dégonfle
def pierre(d=.8):  # dalles qui cassent et morceaux qui retombent
    g = np.random.default_rng(41); l = [(0, bas(bruit(.18, g), 1500) * dec(.18, .03), 1.2), (0, sinus(70 + 150 * np.exp(-T(.3) / .02)) * dec(.3, .06), .8)]
    for _ in range(int(34 * d)): q = g.uniform(0, 1) ** 1.4; f = g.uniform(260, 1500); l.append((q * d, bande(bruit(.05, g), f, f * 2.6) * dec(.05, g.uniform(.006, .016)), g.uniform(.15, .7) * (1 - .6 * q)))
    return norme(salle(pose(*l), .5, .22, 5000))
def applaudit(d=1.2):
    g = np.random.default_rng(42); l = [(g.uniform(0, d), bande(bruit(.03, g), g.uniform(700, 1200), g.uniform(2200, 4200)) * dec(.03, g.uniform(.004, .009)), g.uniform(.2, .8)) for _ in range(int(d * 60))]; x = pose(*l); t = np.arange(len(x)) / SR; return norme(salle(x * np.minimum(1, t / .15) * np.clip((d + .1 - t) / .4, 0, 1), .4, .22))
def bip(f=1180, d=.09): t = T(d); return norme((np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t) + .18 * np.sin(2 * np.pi * 3 * f * t)) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .012))
def clocher(f=196.): return norme(salle(cloche(f * 2, 3.2, 1.1, ((.5, .5), (1, 1), (1.2, .55), (1.5, .4), (2, .5), (2.52, .25), (3.01, .2))), 2.2, .45, 2600))

# --- crayon, appareil photo
def crayonne(d=.9):  # mine ou feutre qui gratte le papier, par petits traits
    g = np.random.default_rng(43); l, t = [], 0.
    while t < d - .03: q = g.uniform(.05, .13); f = g.uniform(1300, 2100); l.append((t, bande(bruit(q, g), f, f * 3.2, 1) * bosse(q, .4, .8), g.uniform(.45, 1))); t += q + g.uniform(.015, .06)
    return norme(salle(pose(*l), .15, .12))
def photo():  # déclencheur : miroir qui claque deux fois, puis le petit sifflement du flash
    g = np.random.default_rng(44); c = lambda f, q: bande(bruit(.03, g), f, f * 3) * dec(.03, q) + .35 * cloche(f * 1.2, .03, .005, ((1, 1), (1.7, .6)))
    t = T(.7); return norme(salle(pose((0, c(1500, .004), 1), (.03, c(900, .006), .8), (.115, c(2100, .004), .8), (.12, sinus(5200 + 2600 * (t / .7) ** .5) * bosse(.7, .1, 1.6) * .05, 1)), .25, .18))


# ------------------------------------------------------------ ambiances (durée libre)
def _onde(d, f, ph=0.): return .5 + .5 * np.sin(2 * np.pi * f * T(d) + ph)
def amb_rue(d):
    g = np.random.default_rng(11); x = bas(haut(bruit(d, g), 120), 700) * (.7 + .3 * _onde(d, .13)) * .5; n = int(d / 1.15) + 1
    for i in range(n):
        t0 = g.uniform(0, max(d - .4, .01)); f0 = g.uniform(2700, 4300)
        for j in range(int(g.integers(2, 5))):
            q = T(.075); c = sinus(f0 * (1 + g.uniform(-.12, .16) * np.sin(np.pi * q / .075))) * np.sin(np.pi * q / .075) ** 1.5; a = int((t0 + j * .105) * SR); m = min(len(c), len(x) - a)
            if m > 0: x[a:a + m] += c[:m] * g.uniform(.1, .3)
    return x
def amb_nuit(d): t = T(d); g = np.random.default_rng(12); x = bas(bruit(d, g), 420) * .35; gr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .1) * (((t % 1.15) < .55)) * .05; return x + bande(gr, 3500, 5200) + vent(d) * .35
def amb_piece(d): g = np.random.default_rng(13); return bas(bruit(d, g), 260) * .6 + bande(bruit(d, g), 300, 900) * .06
def amb_soir(d):  # pièce calme, petit feu qui crépite
    g = np.random.default_rng(14); x = bas(bruit(d, g), 240) * .5; k = haut(bruit(.01, g), 1500) * dec(.01, .002)
    for a in g.integers(0, max(1, len(x) - 600), int(d * 5)): x[a:a + len(k)] += k * g.uniform(.1, .5)
    return x
def amb_mer(d): g = np.random.default_rng(15); t = T(d); e = (.5 + .5 * np.sin(2 * np.pi * t / 3.4 - .6)) ** 2; return bas(bruit(d, g), 900) * (.25 + e) * .9 + haut(bruit(d, g), 2500) * e ** 2 * .22
def vent(d, graine=16): g = np.random.default_rng(graine); n = bruit(d, g); a = bande(n, 260, 520) * _onde(d, .21); b = bande(n, 480, 980) * _onde(d, .17, 2.1); return (a + b * .7) * 1.4
def amb_neige(d): return vent(d, 18) * .6
def amb_pluie(d):  # pluie contre la vitre
    g = np.random.default_rng(19); x = bande(bruit(d, g), 700, 6000) * .3 * (.8 + .2 * _onde(d, .31)) + bas(bruit(d, g), 380) * .5
    for _ in range(int(d * 16)):
        n = int(.022 * SR); i = int(g.integers(0, max(1, len(x) - n - 1))); x[i:i + n] += (sinus(np.linspace(g.uniform(900, 1700), g.uniform(1700, 3000), n)) * np.exp(-np.arange(n) / (.004 * SR)) * g.uniform(.1, .6))[:len(x) - i]
    return x


def amb_espace(d):  # nappe grave et lente
    t = T(d); return sum(a * np.sin(2 * np.pi * f * t + p) * (.6 + .4 * np.sin(2 * np.pi * v * t + p)) for f, a, v, p in ((65.4, 1, .11, 0), (98.1, .7, .17, 1.3), (130.9, .4, .13, 2.2), (196.4, .2, .23, .7), (294, .09, .19, 3)))


AMBIANCES = dict(espace=(amb_espace, -29), rue=(amb_rue, -30), nuit=(amb_nuit, -31), piece=(amb_piece, -38), soir=(amb_soir, -36), mer=(amb_mer, -24), neige=(amb_neige, -32), vent=(vent, -30), pluie=(amb_pluie, -30))
_c = {}


def fichier(n):
    w = wave.open(os.path.join(ICI, 'sons', n + '.wav')); return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768


FICHIERS = {'pas_rue': ['step_concrete_0', 'step_concrete_1', 'step_concrete_2', 'step_concrete_3'], 'pas_bois': ['step_wood_0', 'step_wood_1', 'step_wood_2'], 'pas_carrelage': ['step_tile_0', 'step_tile_1', 'step_tile_2'], 'porte': ['door_close_1'], 'porte_ouvre': ['door_open_0'], 'tissu': ['cloth_0', 'cloth_1', 'cloth_2'], 'metal': ['metal_1'], 'metal_lourd': ['metal_heavy_0'], 'toc': ['wood_knock_1'], 'assiette': ['plate_2'], 'choc': ['hit_soft_1']}


def son(nom, i=0, **o):
    """rend un bruitage par son nom ; i fait varier les pas"""
    if nom in FICHIERS: l = FICHIERS[nom]; return norme(fichier(l[i % len(l)]))
    k = nom + repr(sorted(o.items()))
    if k not in _c:
        f = globals().get(nom)
        if f is None: raise KeyError('bruitage inconnu : ' + nom)
        _c[k] = f(**o)
    return _c[k]


if __name__ == '__main__':  # python3 bruits.py : essaie tous les sons
    import inspect
    for n in 'magie pling descend harpe caisse ding clochette klaxon sonnette aboie ouaf splat boing pop bisou souffle montee impact chute coeur papier arret reprise eternue imprime grince boite_ouvre cles neige confettis frotte mouette eclair cloche_ecole dents craque gele glacon goutte fonte splotch coin ronfle larsen frigo_ouvre telephone foule moteur fuite pierre applaudit bip clocher crayonne photo tonnerre clic_lampe gargouillis roulette corne verre pieces casse_tirelire glouglou baille couine miaou miaou_appel miaou_faim ronron'.split():
        x = son(n); assert np.isfinite(x).all() and .5 < np.abs(x).max() <= 1, n; print(f'{n:13s} {len(x) / SR:.2f} s')
    for n, (f, v) in AMBIANCES.items(): x = f(6.); assert np.isfinite(x).all(), n; print(f'ambiance {n:7s} rms {20 * np.log10(np.sqrt((x ** 2).mean())):.1f} dB')
    for n in FICHIERS: son(n)
