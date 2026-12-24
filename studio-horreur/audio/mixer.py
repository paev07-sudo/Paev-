#!/usr/bin/env python3
"""Mixe un épisode à partir de montage.json : voix, bruitages, ambiances, musique → public/<histoire>/<id>/mixage.flac

  python audio/mixer.py compte-moi E1          (FILS=4 par défaut ; les pistes séparées vont dans travail/<histoire>/<id>/pistes)
"""
import concurrent.futures as cf, json, os, pathlib, sys
import numpy as np, soundfile as sf
from scipy import ndimage as nd, signal as sg
import bruitages as B
from synthese import *

R = pathlib.Path(__file__).resolve().parent.parent
CIBLE, PLAFOND = -14.0, -1.2                                      # LUFS intégrés, dB vrais crêtes
db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); lin = lambda d: 10 ** (d / 20)
K1 = ([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]); K2 = ([1, -2, 1], [1, -1.99004745483398, .99007225036621])


def energie(x, fen, pas):
    """Énergie pondérée comme l'oreille (BS.1770), par fenêtres glissantes."""
    x = x if x.ndim == 2 else np.stack([x, x], 1) / np.sqrt(2) * np.sqrt(2); y = sg.lfilter(*K2, sg.lfilter(*K1, x, axis=0), axis=0); c = np.r_[0, np.cumsum((y ** 2).sum(1))]; f, p = N(fen), N(pas)
    if len(x) <= f: return np.array([c[-1] / max(1, f)])
    i = np.arange(0, len(x) - f + 1, p); return (c[i + f] - c[i]) / f


lk = lambda e: -.691 + 10 * np.log10(np.maximum(e, 1e-12))
def lufs(x):
    e = energie(x, .4, .1); g = e[lk(e) > -70]
    if not len(g): return -99.0
    g = g[lk(g) > lk(g.mean()) - 10]; return float(lk(g.mean()))
crete = lambda x: float(lk(energie(x, .2, .05).max()))


def enveloppe(x, att, rel, cad=1000):
    """Suit le niveau, 1000 fois par seconde, puis revient à la fréquence audio."""
    a = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); p = SR // cad; a = a[:len(a) // p * p].reshape(-1, p).max(1); e = np.zeros(len(a)); v = 0.0; ka, kr = np.exp(-1 / (att * cad)), np.exp(-1 / (rel * cad))
    for i, s in enumerate(a): v = s + (v - s) * (ka if s > v else kr); e[i] = v
    return np.interp(np.arange(len(x)) / p, np.arange(len(e)), e)


def compresse(x, seuil=-22, ratio=3.0, att=.005, rel=.11):
    g = -np.maximum(0, db(enveloppe(x, att, rel)) - seuil) * (1 - 1 / ratio); return x * (lin(g) if x.ndim == 1 else lin(g)[:, None])


def limite(x, plafond=PLAFOND, avance=.003):
    """Limiteur à anticipation, réglé sur les crêtes réelles (quatre fois plus de points que le signal)."""
    q = np.abs(sg.resample_poly(x, 4, 1, axis=0)).max(1); q = q[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, lin(plafond) / np.maximum(q, 1e-9)); w = N(avance); g = nd.minimum_filter1d(g, 2 * w + 1); r = np.ones(len(g)); k = np.exp(-1 / (.060 * SR)); g = sg.lfilter([1 - k], [1, -k], g[::-1] * 0 + 1, axis=0) * 0 + g
    g = np.minimum(g, nd.uniform_filter1d(g, w)); return x * nd.uniform_filter1d(g, w)[:, None], float(db(g.min()))


# ───────────────────────────────────────────── voix
def murmure(x, g=0):
    """La même phrase, chuchotée : on garde les formants et on remplace la note par du souffle."""
    f, t, Z = sg.stft(x, SR, nperseg=1536, noverlap=1152); A = nd.gaussian_filter(np.abs(Z), (3, .6)); ph = alea(("murmure", g)).uniform(0, 2 * np.pi, Z.shape); return filtre(sg.istft(A * np.exp(1j * ph), SR, nperseg=1536, noverlap=1152)[1][:len(x)], 700, 9000)


def grave(x, demi):
    import librosa; return librosa.effects.pitch_shift(x, sr=SR, n_steps=demi, n_fft=2048)


def voix(a):
    """Chaque personnage a son grain et son espace. Rend (instant, piste stéréo)."""
    l, chemin, nuit = a; x, sr = sf.read(chemin, dtype="float64"); x = x if x.ndim == 1 else x.mean(1); x = sg.resample_poly(x, SR, sr) if sr != SR else x; x = np.r_[x, np.zeros(N(.05))]; q, i = l["qui"], l["id"]
    x = x * lin(-20 - lufs(x)); lieu, hum = ("couloir", .085) if nuit else ("entree", .10); cible, p = {"toi": (-17.0, 0), "lou": (-17.0, 0), "panneau": (-18.5, 0), "mere": (-17.5, 0), "personne": (-16.0, 0)}[q]
    if q == "panneau": x = compresse(filtre(x, 300, 5200, 3), -26, 4); y = filtre(sature(x * 3, 1.5), 260, 6200); y = dans(y, "poche", .16, 1, .2) + .0
    elif q == "mere":
        x = compresse(filtre(x, 330, 3300, 4), -28, 5); y = filtre(sature(x * 4, 2.2), 320, 3500, 3); t = np.arange(len(y)) / SR
        for k in (1, 4, 5): b = l["mots"][k][2] - l["debut"]; y *= 1 - .92 * ((t > b - .045) & (t < b - .004))                                    # le réseau lâche en fin de mot, jamais sur « jamais trois »
        y = np.stack([y, y], 1)
    elif q == "personne":
        x = compresse(x, -24, 3); x = x + .35 * filtre(x, 80, 240); off = dans(x, "poche", .05, 1, .1); off[:len(x)] += (murmure(x) * lin(-9))[:, None]; y = off
        if not l["voix_off"]:                                                                                    # il est là : la voix quitte ta tête et entre dans la maison
            e = enveloppe(x, .008, .05); cr = filtre(alea(i).standard_normal(len(x)), 1900, 7500) * np.clip(filtre(alea(i + "a").standard_normal(len(x)), 30, 220) * 5, 0, 2) * e; s = .92 * x + lin(-7) * filtre(grave(x, -5), 60, 2600) + lin(-13) * filtre(grave(x, -12), 45, 900) + lin(-8) * murmure(x, 1) + lin(-15) * cr
            pr = dans(s, "couloir", .20, 1, 1.4); pr = pr + dans(s, "neant", .11, 0, 1.4)[:len(pr)]; n = max(len(pr), len(off)); u = np.ones(n)
            if i == "L16": b = l["mots"][3][1] - l["debut"]; u = np.clip((np.arange(n) / SR - b + .10) / .45, 0, 1)
            y = np.zeros((n, 2)); y[:len(off)] += off * (1 - u[:len(off), None]); y[:len(pr)] += pr * u[:len(pr), None]
    else:
        x = compresse(filtre(x, 140 if q == "lou" else 85), -24, 2.6); p = {"L14": .34, "L15": .30}.get(i, 0) if q == "lou" else 0; hum = .05 if i in ("L14",) else hum; y = dans(x, lieu, hum, 1, .7); y = pan(y, np.full(len(y), p)) if p else y
    return l["debut"], y * lin(cible - lufs(y)), i


# ───────────────────────────────────────────── bruitages, musique, ambiances
def bruite(a):
    s, c = a; d = B.SONS[s["son"]]; y = d["f"](c); y = np.nan_to_num(y); y = y if y.ndim == 2 else np.stack([y, y], 1)
    if s.get("pan"): y = pan(y, np.full(len(y), s["pan"]))
    return s["t"], y * lin(d["cible"] + s["gain"] - crete(y)), d["bus"], s["son"]


def ambie(a):
    n, t0, t1 = a; y = np.nan_to_num(B.AMBIANCES[n]["f"](t1 - t0 + .12)); y = y if y.ndim == 2 else np.stack([y, y], 1); return t0 - .02, bord(y * lin(B.AMBIANCES[n]["cible"] - lufs(y)), .07, .10), n


def main():
    hist, epi = sys.argv[1:3]; D = R / "public" / hist / epi; M = json.loads((D / "montage.json").read_text("utf8")); d = M["images"] / M["ips"]; fils = int(os.environ.get("FILS", 4)); piste = lambda: np.zeros((N(d), 2)); noir = next((p["reperes"]["noir"] for p in M["plans"] if "noir" in p["reperes"]), 1e9)
    V, S, U, A = piste(), piste(), piste(), piste(); rang, travaux = {}, []
    for s in M["sons"]: k = rang[s["son"]] = rang.get(s["son"], -1) + 1; travaux.append((s, dict(M=M, t=s["t"], d=max(.1, s.get("jusqu", s["t"] + 3) - s["t"]), rang=k, plan=s["plan"])))
    nappes = []
    for p in M["plans"]:
        for n in p["ambiances"]:
            f = p["fin"] if not (n in ("maison_nuit", "neige_vitre") and p["fin"] > noir > p["debut"]) else noir + .02; q = next((x for x in nappes if x[0] == n and abs(x[2] - p["debut"]) < 1e-3), None)
            if q: q[2] = f
            else: nappes.append([n, p["debut"], f])
    with cf.ProcessPoolExecutor(fils) as ex:
        fv = [ex.submit(voix, (l, D / "voix" / f"{l['id']}.wav", l["debut"] > noir)) for l in M["lignes"]]; fs = [ex.submit(bruite, a) for a in travaux]; fa = [ex.submit(ambie, tuple(n)) for n in nappes]
        LV = [f.result() for f in fv]; LS = [f.result() for f in fs]; LA = [f.result() for f in fa]
    for t, y, _ in LV: ajoute(V, y, t)
    for t, y, bus, _ in LS: ajoute(U if bus == "musique" else S, y, t)
    for t, y, _ in LA: ajoute(A, y, t)
    # silences voulus : le son qui fait taire la maison
    g = np.ones(N(d)); t = np.arange(N(d)) / SR
    for s in M["sons"]:
        if (k := B.SONS[s["son"]]["tait"]): g = np.minimum(g, np.clip(1 - (t - s["t"]) / .03, 0, 1) + np.clip((t - s["t"] - k) / .45, 0, 1))
    A, U = A * g[:, None], U * g[:, None]
    # la parole passe devant
    e = enveloppe(V, .03, .28); act = np.clip((db(e) + 42) / 18, 0, 1); A, U, S = A * lin(-3.0 * act)[:, None], U * lin(-4.5 * act)[:, None], S * lin(-2.0 * act)[:, None]
    mix = filtre(V + S + U + A, 27); mix = bord(mix, .002, .03); mix, gr = limite(mix * lin(CIBLE - lufs(mix)))
    for _ in range(3): mix, gr2 = limite(mix * lin(CIBLE - lufs(mix))); gr = min(gr, gr2)
    sf.write(D / "mixage.flac", mix, SR, subtype="PCM_16"); P = R / "travail" / hist / epi / "pistes"; P.mkdir(parents=True, exist_ok=True)
    for n, x in (("voix", V), ("sons", S), ("musique", U), ("ambiances", A)): sf.write(P / f"{n}.wav", np.clip(x, -1, 1), SR, subtype="PCM_24")
    vc = float(db(np.abs(sg.resample_poly(mix, 4, 1, axis=0)).max())); print(f"{epi} : {d:.1f} s, {lufs(mix):.1f} LUFS, crête vraie {vc:.1f} dB, limiteur au plus {gr:.1f} dB, {len(LS)} sons, {len(LA)} ambiances")
    reste = S + U + A
    for l in M["lignes"]:
        a, b = N(l["debut"]), N(l["fin"]); print(f"  {l['id']} {l['qui']:8} voix au-dessus du reste : {lk(energie(V[a:b], .4, .1).mean()) - lk(energie(reste[a:b], .4, .1).mean()):5.1f} dB", end="\n" if int(l["id"][1:]) % 2 == 0 else "")
    for p in M["plans"]: a, b = N(p["debut"]), N(p["fin"]); print(f"  {p['id']} " + "  ".join(f"{n} {lk(energie(x[a:b], .4, .1).mean()):5.1f}" for n, x in (("tout", mix), ("voix", V), ("sons", S), ("musique", U), ("ambiances", A))))


if __name__ == "__main__":
    main()
