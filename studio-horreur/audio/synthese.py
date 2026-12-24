"""Lutherie : tout ce que la bande-son fabrique elle-même (boîte à musique, cordes, craie, corps, machines, espaces).

Chaque fonction rend un signal à 48 kHz, mono (N,) ou stéréo (N, 2). Aucune ne fixe le volume : c'est le mixeur qui pèse les sons.
Le hasard est toujours graine : le même épisode redonne la même bande-son.
"""
import zlib

import numpy as np
from scipy import signal as sg

SR = 48000
N = lambda s: max(1, int(round(s * SR)))
tps = lambda s: np.arange(N(s)) / SR
alea = lambda g: np.random.default_rng(g if isinstance(g, int) else zlib.crc32(repr(g).encode()))                    # pas hash() : Python le change à chaque lancement, le mixage ne serait jamais deux fois le même
sature = lambda x, k=2.0: np.tanh(x * k) / np.tanh(k)
norme = lambda x: x / (np.abs(x).max() + 1e-9)


def filtre(x, grave=None, aigu=None, ordre=2):
    """Coupe sous `grave` et au-dessus de `aigu` (Hz)."""
    if grave: x = sg.sosfilt(sg.butter(ordre, grave, "high", fs=SR, output="sos"), x, axis=0)
    if aigu: x = sg.sosfilt(sg.butter(ordre, min(aigu, SR * .49), "low", fs=SR, output="sos"), x, axis=0)
    return x


def bosse(x, f, q=2.0, k=1.0):
    """Ajoute une résonance."""
    b, a = sg.iirpeak(f, q, fs=SR); return x + k * sg.lfilter(b, a, x, axis=0)


def ajoute(y, x, t):
    """Pose x dans y à l'instant t (secondes). Ce qui dépasse est coupé."""
    i = int(round(t * SR)); a = max(0, -i); i = max(0, i); n = min(len(x) - a, len(y) - i)
    if n > 0: y[i:i + n] += x[a:a + n] if x.ndim == y.ndim else x[a:a + n, None]
    return y


def pan(x, p):
    """p de -1 (gauche) à 1 (droite), à puissance constante ; p peut varier dans le temps."""
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2) if x.ndim == 1 else x * np.stack([np.cos(a) * np.ones(len(x)), np.sin(a) * np.ones(len(x))], 1) * np.sqrt(2)


def bord(x, a=.004, b=.01):
    """Entrée et sortie sans clic."""
    x = x.copy(); i, j = min(N(a), len(x)), min(N(b), len(x)); r = np.ones(len(x)); r[:i] *= np.linspace(0, 1, i); r[-j:] *= np.linspace(1, 0, j); return x * (r if x.ndim == 1 else r[:, None])


# ───────────────────────────────────────────── espaces
def espace(nom):
    """Réponse impulsionnelle stéréo d'un lieu, fabriquée bande par bande : le grave et l'aigu ne meurent pas à la même vitesse."""
    L = dict(entree=(.62, 5200, .010, .55, 11), couloir=(1.35, 3300, .016, .75, 12), neant=(3.6, 2600, .030, 1.0, 13), dehors=(.9, 3000, .055, .9, 14), poche=(.22, 7000, .004, .4, 15))[nom]; d, clair, avance, larg, g = L; r = alea(g); n = N(d * 1.5); h = np.zeros((n, 2))
    for lo, hi, k, a in ((60, 250, 1.25, .8), (250, 1000, 1.0, 1), (1000, 3000, .72, .85), (3000, 9000, .42, .5)):
        for c in (0, 1): h[:, c] += filtre(r.standard_normal(n), lo, min(hi, clair * 1.6)) * np.exp(-6.9 * np.arange(n) / SR / (d * k)) * a
    m = h.mean(1, keepdims=True); h = m + (h - m) * larg; i = N(avance); h[:i] *= np.linspace(0, .25, i)[:, None] ** 2
    for k in range(9): ajoute(h, pan(np.array([.9 * .8 ** k * (1 if k % 2 else -1)]) * h.std() * 14, r.uniform(-.8, .8)), avance * (.35 + k * .42) + r.uniform(0, .004))
    return h / np.sqrt((h ** 2).sum(0).mean())


_IR = {}
def dans(x, lieu, humide=.25, sec=1.0, queue=None):
    """Place un son dans un lieu."""
    if lieu not in _IR: _IR[lieu] = espace(lieu)
    h = _IR[lieu]; s = x if x.ndim == 2 else np.stack([x, x], 1); e = np.zeros((len(s) + (N(queue) if queue is not None else len(h)), 2)); w = sg.fftconvolve(s, h, axes=0)[:len(e)]; e[:len(w)] += w * humide; e[:len(s)] += s * sec; return e


# ───────────────────────────────────────────── musique
def lame(f, d=2.4, g=0, force=1.0, use=.6):
    """Une lame de boîte à musique. `use` : usure, elle chante un peu faux et bat contre elle-même."""
    t = tps(d); r = alea(g); v = 2 ** ((use * 7 * np.sin(2 * np.pi * .8 * t + r.uniform(0, 6)) + r.uniform(-1, 1) * use * 9) / 1200); y = np.zeros(len(t))
    for k, a, tau in ((1, 1, 1.25), (1.0035, .35 * use, 1.0), (2.002, .16, .5), (3.01, .07, .30), (6.27, .20 * force, .13), (9.1, .05 * force, .07), (17.5, .06 * force, .025)):
        if f * k < 20000: y += a * np.sin(2 * np.pi * np.cumsum(f * k * v) / SR + r.uniform(0, 6)) * np.exp(-t / tau)
    c = filtre(r.standard_normal(N(.02)), 1800, 9000) * np.exp(-tps(.02) / .003) * .22 * force; y[:len(c)] += c; return bord(y, .0008, .15)


def cordes(voix, d, g=0, grain=.25, harm=9, noir=1800):
    """Groupe de cordes frottées. `voix` : liste de fréquences (Hz), fixes ou (depart, arrivée) pour un glissé."""
    r = alea(g); t = tps(d); y = np.zeros((len(t), 2)); u = t / d
    for v in voix:
        a, b = v if isinstance(v, (tuple, list)) else (v, v); lent = np.interp(t, np.linspace(0, d, 12), r.uniform(-9, 9, 12)); f = a * (b / a) ** (u * u * (3 - 2 * u)) * 2 ** ((lent + 6 * np.sin(2 * np.pi * r.uniform(4.2, 6) * t + r.uniform(0, 6)) * u) / 1200); ph = 2 * np.pi * np.cumsum(f) / SR + r.uniform(0, 6); s = sum(np.sin(k * ph) / k ** 1.15 * (f * k < noir * 3) for k in range(1, harm + 1)); s *= 1 + grain * filtre(r.standard_normal(len(t)), 3, 40) * 6; y += pan(s, r.uniform(-.85, .85))
    z = filtre(y, 60, noir); return norme(z + .35 * bosse(y, 420, 1.6, .8) * .3 + .10 * filtre(r.standard_normal(y.shape), 1500, 5000) * np.abs(z))


def bourdon(d, f=55.0, g=0, mouv=.10, clair=420):
    """Note très grave et vivante. Des harmoniques saturées la font exister sur un haut-parleur de téléphone."""
    r = alea(g); t = tps(d); y = np.zeros((len(t), 2))
    for k, a in ((1, 1), (1.498, .5), (2.003, .45), (2.98, .22), (4.02, .14), (5.95, .07)):
        for c in (0, 1): y[:, c] += a * np.sin(2 * np.pi * f * k * t * (1 + r.uniform(-.0016, .0016)) + r.uniform(0, 6)) * (1 + .5 * np.sin(2 * np.pi * mouv * r.uniform(.6, 1.5) * t + r.uniform(0, 6)))
    return norme(filtre(sature(y / 2.2, 2.4), 32, clair * 3) + .06 * filtre(r.standard_normal(y.shape), 120, clair))


def montee(d, g=0, haut=2600, f=(180, 740)):
    """La tension qui grimpe : un essaim de cordes qui se resserre, un souffle qui s'ouvre. Finit net."""
    r = alea(g); t = tps(d); u = t / d; c = cordes([(f[0] * 2 ** r.uniform(-.5, .5), f[1] * 2 ** r.uniform(-.10, .10)) for _ in range(12)], d, g + 1, .5, 7, haut); b = r.standard_normal((len(t), 2)); s = filtre(b, 400, 1200) * (1 - u[:, None]) + filtre(b, 1500, 6500) * u[:, None]; return norme(c * u[:, None] ** 1.7 + .45 * norme(s) * u[:, None] ** 2.6)


# ───────────────────────────────────────────── corps et chocs
def impact(d=3.0, haut=120, bas=38, g=0, corps=1.0, claque=.5):
    """Coup grave : une peau qui tombe, une claque, une pièce qui répond."""
    r = alea(g); t = tps(d); f = bas + (haut - bas) * np.exp(-t / .055); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (.55 * corps)); y = sature(y, 2.6) + .35 * sature(filtre(y, 70, 400), 5) * np.exp(-t / .22); c = filtre(r.standard_normal(len(t)), 120, 2600) * np.exp(-t / .035) * claque * 2.2 + filtre(r.standard_normal(len(t)), 60, 500) * np.exp(-t / .30) * 1.2; return bord(dans(norme(y + c), "neant", .34, 1, .01), .001, .4)[:N(d)]


def coeur(d, bpm=64, g=0, debut=0.0, acc=0.0):
    """Battement de cœur, avec du corps entre 80 et 250 Hz pour les petits haut-parleurs."""
    y = np.zeros(N(d)); t = debut; b = lambda f, k, q: sature(np.sin(2 * np.pi * np.cumsum(f + f * 1.4 * np.exp(-tps(.32) / .018)) / SR) * np.exp(-tps(.32) / q), 3) * k
    while t < d: ajoute(y, bord(b(46, 1, .075), .003), t); ajoute(y, bord(b(58, .66, .055), .003), t + 60 / bpm * .32); bpm *= 1 + acc; t += 60 / bpm
    return norme(y + .8 * filtre(sature(y, 5), 90, 420))


def modes(M, d, g=0, frappe=.002):
    """Objet frappé, décrit par ses modes (Hz, poids, extinction en s)."""
    r = alea(g); t = tps(d); y = sum(a * np.sin(2 * np.pi * f * r.uniform(.985, 1.015) * t + r.uniform(0, 6)) * np.exp(-t / tau) for f, a, tau in M); b = filtre(r.standard_normal(N(.03)), 300, 6000) * np.exp(-tps(.03) / frappe) * .7; y[:len(b)] += b[:len(y)]; return bord(y, .0006, min(.05, d / 4))


def pas_plafond(instants, d, g=0):
    """Des pas qui courent à l'étage, entendus d'en bas : le talon, la latte, la poutre. Petits pieds, trop lourds."""
    r = alea(g); y = np.zeros((N(d), 2)); L = max(1, len(instants) - 1)
    for i, t in enumerate(instants):
        k = i / L; f = r.uniform(.92, 1.08) * (1.06 if i % 2 else .96); s = modes([(74 * f, 1.0, .10), (118 * f, .8, .07), (196 * f, .55, .05), (342 * f, .34, .035), (610 * f, .16, .02), (980 * f, .07, .012)], .42, g + i, .003); s = sature(norme(s), 1.8); s2 = np.zeros(N(.5)); ajoute(s2, s, 0); ajoute(s2, s * .38, .062 + r.uniform(0, .012)); ajoute(y, pan(filtre(s2, 45, 1900), -.65 + 1.15 * k) * (.72 + .28 * np.sin(np.pi * min(1, k * 1.15))) * r.uniform(.85, 1.1), t)
    return norme(y)


def grains(instants, d, g=0, n=60, chute=.35, f=(2600, 9000)):
    """Poussière et plâtre qui tombent en pluie fine."""
    r = alea(g); y = np.zeros((N(d), 2))
    for t0 in instants:
        for _ in range(n): a = r.exponential(chute); c = N(r.uniform(.0008, .004)); ajoute(y, pan(filtre(np.r_[r.standard_normal(c), np.zeros(N(.003))], f[0], f[1]) * r.uniform(.1, 1) ** 2 * np.exp(-a / chute), r.uniform(-.7, .7)), t0 + a)
    return norme(y)


# ───────────────────────────────────────────── craie
def craie(traits, d, g=0, matiere=None, hauteur=1.0):
    """Un trait de craie par (instant, durée, force) : l'attaque sur l'ardoise, puis le frottement qui accroche et relâche.

    `matiere` : enregistrement réel de craie, découpé en grains et posé sous chaque trait."""
    r = alea(g); y = np.zeros(N(d))
    for i, (t, l, k) in enumerate(traits):
        n = N(max(.02, l)); u = np.arange(n) / n; v = np.sin(np.pi * np.clip(u, .02, .98)) ** .45                       # vitesse de la main
        b = r.standard_normal(n + 400); accroche = np.clip(filtre(r.standard_normal(n), 25, 240) * 5.5, -.8, 2.2)       # adhérence et glissement
        s = (filtre(b, 1700 * hauteur, 4200 * hauteur)[400:] * 1.0 + filtre(b, 4200, 9500)[400:] * .55 + filtre(b, 420, 1100)[400:] * .30) * v * (1 + accroche)
        if matiere is not None and len(matiere) > n: j = r.integers(0, len(matiere) - n); m = matiere[j:j + n]; s = .45 * s / (s.std() + 1e-9) + 1.0 * m / (m.std() + 1e-9) * v
        else: s = s / (s.std() + 1e-9)
        ajoute(y, bord(s * .22 * k, .003, .012), t); ajoute(y, modes([(870 * r.uniform(.9, 1.1), .6, .010), (2350 * r.uniform(.9, 1.1), .5, .007), (4300, .3, .004), (240, .5, .018)], .06, g + i, .0012) * .5 * k * r.uniform(.7, 1.1), t)
    return norme(filtre(y, 160, 12000))


# ───────────────────────────────────────────── machines
def bip(notes, g=0, d=.16, doux=.5):
    """Signal d'interface : (instant, Hz, force)."""
    y = np.zeros(N(max(t for t, *_ in notes) + d * 3)); t = tps(d * 3)
    for a, f, k in notes: ajoute(y, bord((np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t) + .10 * np.sin(6 * np.pi * f * t)) * np.exp(-t / (d * doux)) * k, .002, .03), a)
    return norme(y)


def ronron(d, f=50.0, g=0, harm=(2, 4, 6, 8, 12, 16, 22), instable=.0):
    """Bourdonnement électrique."""
    r = alea(g); t = tps(d); w = 1 + instable * np.interp(t, np.linspace(0, d, max(3, int(d * 14))), r.uniform(-1, 1, max(3, int(d * 14)))); y = sum(np.sin(2 * np.pi * f * k * t + r.uniform(0, 6)) / (1 + i * .55) for i, k in enumerate(harm)); return norme(sature(y / 2, 1.6) * w)


def friture(d, g=0, densite=34, monte=1.0):
    """Ligne téléphonique qui se dégrade : crépitements, souffle haché."""
    r = alea(g); t = tps(d); u = (t / d) ** monte; y = filtre(r.standard_normal(len(t)), 500, 3200) * .22 * (.25 + .75 * u) * (np.interp(t, np.linspace(0, d, int(d * 30) + 2), r.uniform(0, 1, int(d * 30) + 2)) > .35 - .1 * u)
    for a in np.sort(r.uniform(0, d, int(d * densite))):
        if r.uniform() < .2 + .8 * (a / d) ** monte: c = r.standard_normal(N(r.uniform(.0006, .006))); ajoute(y, bord(filtre(np.r_[c, np.zeros(60)], 700, 3400), .0002, .0008) * r.uniform(.3, 2.2), a)
    return norme(np.clip(y, -1.4, 1.4))


def panne(d=.7, f=100.0, g=0):
    """Le courant tombe : la fréquence du secteur s'effondre."""
    t = tps(d); w = f * np.exp(-t / (d * .34)) + 14; p = 2 * np.pi * np.cumsum(w) / SR; return bord(sature(sum(np.sin(p * k) / k for k in (1, 2, 3, 4, 6, 8)), 1.6) * np.exp(-t / (d * .5)), .002, .1)


def souffle(d, g=0, inspire=True, f=(520, 1500, 3100), monstre=False):
    """Respiration : du bruit qui passe dans une bouche."""
    r = alea(g); t = tps(d); u = t / d; e = (np.sin(np.pi * u ** (1.5 if inspire else .55))) ** 1.4; b = r.standard_normal(len(t)); y = sum(bosse(filtre(b, 250, 7000) * 0, 500) + sg.lfilter(*sg.iirpeak(q * (1 + (.12 if inspire else -.10)), 2.2, fs=SR), b) * a for q, a in zip(f, (1, .8, .55))) + .10 * filtre(b, 3000, 9000)
    if monstre: y = y * (1 + .8 * np.sign(np.sin(2 * np.pi * np.cumsum(34 + 8 * np.sin(5 * t)) / SR)))
    return norme(y * e)


def vent(d, g=0, f=(240, 900), rafale=.16, siffle=.0):
    """Vent en stéréo : deux masses d'air qui ne soufflent pas ensemble."""
    r = alea(g); t = tps(d); y = np.zeros((len(t), 2)); k = max(4, int(d * rafale * 4) + 3)
    for c in (0, 1):
        q = np.interp(t, np.linspace(0, d, k), r.uniform(.25, 1, k)); q = filtre(np.r_[np.full(SR, q[0]), q], None, 1.2, 1)[SR:]; b = r.standard_normal(len(t)); y[:, c] = (filtre(b, 60, f[0]) * 1.8 + filtre(b, f[0], f[1]) * q) * (.35 + q)
        if siffle: b2 = r.standard_normal(len(t)); y[:, c] += siffle * 14 * sg.lfilter(*sg.iirpeak(1150 + 90 * c, 26, fs=SR), b2) * q ** 3
    return norme(y)
