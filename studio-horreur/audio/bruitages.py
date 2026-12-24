"""Le bruiteur : une recette par son. Chaque recette mêle de vrais enregistrements et la lutherie de synthese.py.

Un son reçoit son contexte `c` (durée disponible, montage, instant) : les pas, les traits de craie et la lampe suivent
donc exactement l'image, même si une voix est refaite et que tout le montage se décale.
`cible` est le poids du son : son niveau le plus fort, en dB pondérés comme l'oreille, sur 200 ms.
"""
import json, pathlib
import numpy as np, soundfile as sf
from scipy import signal as sg
from synthese import *

R = pathlib.Path(__file__).resolve().parent.parent
BRUTS = R / "travail" / "bruitages"
TRAITS = json.loads((R / "audio" / "traits.json").read_text("utf8"))
# Enregistrements réels, licence gratuite Mixkit (usage commercial admis, pas de redistribution isolée) : audio/recuperer.py les télécharge.
SOURCES = {176: "Short creaking floorboard", 178: "Slow creaking floorboard", 179: "Creaking old floorboard", 190: "Scary wooden door opening", 194: "Slamming a door", 336: "Haunted house creaking floorboards", 337: "Wooden floorboard creak",
           498: "Deep heartbeat impact", 561: "Cinematic horror trailer long sweep", 563: "Drum deep impact", 781: "Cinematic impact waves", 788: "Big cinematic impact", 1059: "Tick tock clock close up", 1172: "Wind cold interior", 1175: "Winter wind loop",
           1177: "Deep cinematic wind hum", 1461: "Short wind swoosh", 1495: "Horror swish", 1898: "Cloth slide out", 2182: "Wood hard hit", 2232: "Strong breathing of a person", 2234: "Terrifying Creature Breath", 2240: "Creepy demon heavy breathing",
           2366: "Writing on blackboard", 2500: "Creepy tomb ambience", 2585: "On or off light switch tap", 2604: "Deep air woosh", 2623: "Ghostly whoosh passing", 2856: "Gear lock sound", 2937: "Bone breaking with echo", 2943: "Tree branch brake", 2945: "Twig breaking", 3080: "Cinematic room tone", 3081: "Dark cinematic room tone"}
SONS, AMBIANCES, _cache = {}, {}, {}


def son(nom, cible, bus="sons", tait=0.0):
    """tait : secondes de silence imposées aux ambiances et à la musique à partir de ce son."""
    def d(f): SONS[nom] = dict(f=f, cible=cible, bus=bus, tait=tait); return f
    return d


def ambiance(nom, cible):
    def d(f): AMBIANCES[nom] = dict(f=f, cible=cible); return f
    return d


def brut(i, de=0.0, a=None, vitesse=1.0, envers=False, grave=None, aigu=None, mono=True):
    """Un enregistrement réel : coupé, ralenti (donc plus grave) ou accéléré, retourné, filtré."""
    if i not in _cache:
        p = next(BRUTS.glob(f"{i}.*")); x, sr = sf.read(p, always_2d=True, dtype="float64")
        if sr != SR: x = sg.resample_poly(x, SR, sr, axis=0)
        f = np.flatnonzero(np.abs(x).max(1) > .004); _cache[i] = np.repeat(x[f[0]:f[-1] + 1], 2, 1)[:, :2] if x.shape[1] == 1 else x[f[0]:f[-1] + 1, :2]
    x = _cache[i][N(de) if de else 0:N(a) if a else None]; x = x.mean(1) if mono else x
    if vitesse != 1: n = int(len(x) / vitesse); q = np.arange(n) * vitesse; x = np.interp(q, np.arange(len(x)), x) if x.ndim == 1 else np.stack([np.interp(q, np.arange(len(x)), x[:, k]) for k in (0, 1)], 1)
    x = x[::-1] if envers else x; return norme(bord(filtre(x, grave, aigu), .003, .02))


def boucle(x, d, fondu=.8):
    """Prolonge un enregistrement en fondant sa fin dans son début."""
    if len(x) >= N(d): return x[:N(d)]
    k = min(N(fondu), len(x) // 3); r = np.linspace(0, 1, k); r = r if x.ndim == 1 else r[:, None]; y = np.zeros((N(d) + len(x),) + x.shape[1:]); t = 0; pas = len(x) - k
    while t < N(d): s = x.copy(); s[:k] *= np.sqrt(r) if t else 1; s[-k:] *= np.sqrt(1 - r); y[t:t + len(s)] += s[:len(y) - t]; t += pas
    return y[:N(d)]


def pile(d, *couches):
    """Empile (instant, poids, signal)."""
    st = any(x.ndim == 2 for _, _, x in couches); y = np.zeros((N(d), 2) if st else N(d))
    for t, k, x in couches: ajoute(y, x * k, t)
    return y


ardoise = lambda: brut(2366, grave=350)
ecrit = lambda texte, d, g=0, k=1.0: craie([(a * d, l * d, k) for a, l in TRAITS[texte]], d + .1, g, ardoise())
D4, A4, D5, A5, BB5, EB5 = 293.66, 440.0, 587.33, 880.0, 932.33, 622.25

# ───────────────────────────────────────────── P01 à P03
son("impact_grave", -14)(lambda c: pile(3.2, (0, 1, impact(3.2, 130, 41, 3)), (0, .40, brut(781, a=3, grave=35, mono=False)), (0, .35, brut(563, a=1.5))))
son("bip_panneau", -23)(lambda c: dans(filtre(bip([(0, 1318.5, .8), (.085, 1396.9, 1)], 1, .14), 500, 6500), "entree", .14, queue=.5))
son("craie_batons", -21)(lambda c: dans(craie([(0, .10, 1), (.14, .10, .9), (.52, .14, 1.3)], .8, 5, ardoise(), .95), "poche", .12, queue=.2))
son("tissu", -31)(lambda c: brut(1898, .25, 1.25, .9, grave=250, aigu=6500))
son("chut_air", -33)(lambda c: bord(filtre(alea(8).standard_normal(N(.34)), 2600, 8200), .03, .22))
son("bois_craque", -22)(lambda c: dans(pile(1.4, (0, 1, brut((336, 178, 179)[c["rang"] % 3], vitesse=.82, grave=140)), (.05, .3, modes([(142, 1, .06), (233, .6, .04)], .3, 4))), "entree", .45, .8, .7))
son("nappe_montee", -23, "musique")(lambda c: bord(montee(c["d"], 21 + c["rang"], 2400, (150, 660) if c["d"] > 1.5 else (260, 830)), .05, .012))
son("craie_titre", -18)(lambda c: dans(ecrit("COMPTE-MOI", 1.5, 7, 1.2), "neant", .10, 1, 1.6))
son("craie_numero", -27)(lambda c: ecrit("ÉPISODE 1", .5, 9))
son("compte_trois", -20, "musique")(lambda c: dans(pile(3, (0, .85, lame(D5, 2, 1)), (.25, .85, lame(A5, 2, 2)), (.50, 1.05, lame(BB5, 2.4, 3, 1.2, 1.4)), (.50, .55, lame(BB5 / 2 * 1.006, 2.4, 4, .6, 1.6))), "neant", .22, 1, 1.5))
son("balancoire", -29)(lambda c: dans(pile(3.8, *[(t, k, pan(brut(i, vitesse=v, grave=220, aigu=5200), -.6)) for t, k, i, v in ((0, 1, 176, .74), (1.57, .8, 178, .86), (3.14, 1, 176, .70))]), "dehors", .3, .8, .6))
son("corde_grincante", -24)(lambda c: dans(brut(190, .3, 1.5, .62, grave=160, aigu=4200), "dehors", .35, .8, .8))


@son("berceuse", -22, "musique")
def berceuse(c):
    """Le motif au ralenti sous le titre : ré, la… ré, la… puis la note de trop, qui reste seule."""
    y = np.zeros((N(c["d"] + 1.5), 2))
    for i, (t, f, k) in enumerate(((0, D5, .9), (.46, A5, .8), (1.38, D5, .7), (1.84, A5, .7), (2.76, BB5, 1), (2.77, BB5 / 2, .5))): ajoute(y, pan(lame(f, 2.6, 30 + i, k, .9), (-.25, .25, -.2, .3, 0, 0)[i]) * k, t)
    return dans(y, "neant", .42, .75, .5)


# ───────────────────────────────────────────── P04 à P06
son("note_boite", -23, "musique")(lambda c: dans(lame(BB5, 2.2, 41, .9, 1.7), "neant", .4, .8, 1.5))
son("bip_liste", -25)(lambda c: dans(filtre(bip([(0, 1046.5, .8), (.08, 1046.5, .8), (.62, 783.99, 1), (.70, 739.99, 1)], 2, .10), 450, 6000), "entree", .12, queue=.4))
son("craie_rature", -16)(lambda c: dans(craie([(0, .155, 1.2), (.165, .155, 1.25), (.33, .17, 1.4)], .6, 11, ardoise(), .85), "poche", .15, queue=.2))
son("telephone_appel", -25)(lambda c: bord(filtre(sature(np.sin(2 * np.pi * 440 * tps(.95)) + .12 * np.sin(2 * np.pi * 1320 * tps(.95)), 1.4) + .02 * alea(3).standard_normal(N(.95)), 320, 3400), .006, .006))
son("clic_ligne", -27)(lambda c: filtre(pile(.2, (0, 1, brut(2585, a=.12)), (.045, .5, brut(2585, a=.08, vitesse=1.3))), 350, 3800))
son("friture", -27)(lambda c: bord(friture(c["d"], 5, 30, 1.7), .1, .004))
son("coupure_ligne", -22)(lambda c: filtre(pile(1.2, *[(i * .043, 1 - i * .12, bord(friture(.03, 50 + i, 400, .1), .001, .001)) for i in range(5)], *[(.30 + i * .26, .42, bord(np.sin(2 * np.pi * 440 * tps(.13)), .005, .005)) for i in range(3)]), 350, 3400))


@son("lampe_faiblit", -29)
def lampe_faiblit(c):
    """L'ampoule grésille et tinte à chaque mot de la mère."""
    L = next(l for l in c["M"]["lignes"] if l["id"] == "L10"); y = np.zeros(N(c["d"])); y += ronron(c["d"], 50, 7, (4, 6, 8, 10, 14, 18, 26, 34), .7)[:len(y)] * np.linspace(.12, .5, len(y))
    for i, (_, a, b) in enumerate(L["mots"]): ajoute(y, bord(ronron(.12, 50, 60 + i, (8, 14, 22, 34, 46), 1), .002, .06) * .9, a - c["t"]); ajoute(y, modes([(3130 + 90 * i, .5, .05), (5240, .3, .03), (7410, .2, .02)], .2, 70 + i, .0006) * .35, a - c["t"] + .01)
    return dans(filtre(y, 180, 9000), "entree", .2, queue=.1)


son("disjoncteur", -13, tait=.60)(lambda c: dans(pile(1.3, (0, 1, brut(2856, a=.35, vitesse=.62)), (0, .9, modes([(88, 1, .12), (171, .8, .08), (410, .5, .05), (1240, .22, .03), (2210, .12, .02)], .5, 12)), (.01, .5, brut(2182, vitesse=.6)), (.015, .62, panne(.75, 100, 1))), "couloir", .30, 1, 1.0))
son("battement", -27, "musique")(lambda c: battement(c))


def battement(c):
    """Un pouls étouffé qui n'accélère presque pas : c'est l'écart entre les coups qui inquiète."""
    d = c["d"]; y = np.zeros((N(d), 2)); t, i = 0.0, 0
    while t < d - .15: u = t / d; ajoute(y, pan(sature(modes([(55, 1, .16), (110, .7, .09), (165, .5, .06), (247, .22, .04)], .5, 80 + i, .001), 1.6), .0) * (.45 + .55 * u), t); t += .82 - .20 * u; i += 1
    return y


@son("essaim", -26, "musique")
def essaim(c):
    """Des cordes qui montent chacune à leur vitesse vers la même note de trop."""
    d = c["d"]; r = alea(90 + c["rang"]); y = cordes([(r.uniform(150, 420), BB5 * 2 ** (r.uniform(-.09, .09)) * r.choice([.5, 1, 1])) for _ in range(14)], d, 91 + c["rang"], .6, 7, 2600); return bord(y * (np.linspace(.02, 1, len(y)) ** 1.6)[:, None], .3, .012)


# ───────────────────────────────────────────── P07 à P09
son("torche_clic", -23)(lambda c: dans(pile(.3, (0, 1, brut(2585, a=.10)), (.05, .7, brut(2585, a=.10, vitesse=.8)), (.10, .35, brut(2585, a=.08, vitesse=1.2))), "couloir", .16, 1, .5))
son("pas_etage", -15)(lambda c: dans(pile(3, (0, 1, pas_plafond([i * .232 + (i % 2) * .018 for i in range(10)], 3, 14)), (.232 * 4, .10, pan(brut(337, vitesse=.7, aigu=2200), -.2)), (.232 * 8, .12, pan(brut(179, vitesse=.72, aigu=2200), .3))), "couloir", .20, 1, .8))
son("poussiere", -35)(lambda c: grains([i * .232 + .03 for i in range(10)], 3.2, 15, 46, .30))
son("coups_mur", -24)(lambda c: dans(filtre(pile(3.2, *[(t, k, modes([(128, 1, .06), (214, .8, .045), (372, .45, .03), (690, .16, .015)], .3, 18 + i, .0015)) for i, (t, k) in enumerate(((0, 1), (.31, .85), (2.62, 1.05)))]), None, 1500), "entree", .35, .8, .5))
son("craquement_cou", -19)(lambda c: dans(pile(.7, (0, 1, brut(2937, vitesse=.86)), (.07, .5, brut(2945, a=.08, vitesse=.8)), (.13, .7, brut(2943, a=.10, vitesse=.7))), "couloir", .30, 1, .7))
son("file_air", -17, tait=1.25)(lambda c: pile(.6, (0, 1, pan(brut(1461, a=.5, vitesse=1.15), np.linspace(-.6, .7, len(brut(1461, a=.5, vitesse=1.15))))), (.02, .4, pan(bord(filtre(alea(4).standard_normal(N(.22)), 500, 5200), .08, .12), .2))))

# ───────────────────────────────────────────── P10
os_ = lambda g, n, d, v: pile(d + .5, *[(t, k, brut(i, a=.5, vitesse=v * q)) for t, k, i, q in zip(np.sort(alea(g).uniform(0, d, n)), alea(g + 1).uniform(.45, 1, n), alea(g + 2).choice([2937, 2943, 2945, 337], n, p=[.4, .25, .15, .2]), alea(g + 3).uniform(.75, 1.2, n))])
son("os_depliage", -15)(lambda c: dans(pile(1.6, (0, 1, os_(31, 7, .34, .74)), (0, .55, brut(336, vitesse=.5, aigu=1800)), (.02, .6, sature(modes([(62, 1, .16), (124, .7, .1), (250, .4, .06)], .5, 32), 1.8))), "couloir", .34, 1, .9))
son("os_petit", -19)(lambda c: dans(pile(.8, (0, 1, os_(33 + 5 * c["rang"], 4, .15, .72)), (0, .4, brut(179, a=.4, vitesse=.5, aigu=1500))), "couloir", .32, 1, .8))
son("os_depliage_2", -14)(lambda c: dans(pile(2.0, (0, 1, os_(37, 13, .52, .62)), (0, .65, brut(178, vitesse=.42, aigu=1600)), (.04, .5, brut(2234, a=1.4, vitesse=.72, aigu=1500)), (.0, .5, sature(modes([(52, 1, .3), (104, .8, .2), (208, .4, .1)], .9, 38), 1.8))), "couloir", .36, 1, 1.1))
son("plafond", -15)(lambda c: dans(pile(2.2, (0, 1, impact(1.6, 105, 46, 40, .6, .8)), (0, .5, brut(2182, vitesse=.5)), (.05, .30, grains([0], 2, 41, 190, .42, (1800, 8000)))), "couloir", .22, 1, .7))
son("main_mur", -17)(lambda c: dans(pile(.6, (0, 1, modes([(150, 1, .05), (320, .8, .03), (980, .35, .012), (2100, .3, .008)], .2, 43, .004)), *[(.045 + i * .034, .55, modes([(1240 + 170 * i, .6, .008), (2900, .5, .005), (460, .5, .012)], .06, 44 + i, .001)) for i in range(4)], (0, .3, bord(filtre(alea(45).standard_normal(N(.14)), 1500, 7000), .001, .12))), "couloir", .25, 1, .6))


@son("craie_longue", -17)
def craie_longue(c):
    """Le trait lent : la craie finit par crier."""
    d = .75; t = tps(d); u = t / d; y = craie([(0, d, 1.2)], d + .1, 47, ardoise(), .8); q = np.sin(2 * np.pi * np.cumsum(1850 + 420 * u + 60 * np.sin(2 * np.pi * 31 * t)) / SR) * np.clip(filtre(alea(48).standard_normal(len(t)), 18, 90) * 5, 0, 1.4) * u ** 2 * (1 - u ** 9); ajoute(y, .30 * filtre(sature(q, 2), 900, 7000), 0); return dans(y, "couloir", .28, 1, .8)


@son("cuivres", -20, "musique")
def cuivres(c):
    """Des cuivres graves, comme une corne de brume dans la maison."""
    d = c["d"]; y = cordes([D4 / 4, D4 / 4 * 1.006, D4 / 2, EB5 / 8 * 2, A4 / 2, EB5 / 4], d + .4, 51, .15, 12, 900); t = np.arange(len(y)) / SR; e = np.minimum(1, t / .10) * np.exp(-t / 1.5); return dans(sature(bosse(y, 300, 1.5, .8) * e[:, None], 2.2), "couloir", .3, 1, .5)


# ───────────────────────────────────────────── P11 et P12
@son("craie_visage", -17)
def craie_visage(c):
    """Un œil, l'autre, la bouche, puis huit dents. Même ordre et mêmes instants que le dessin."""
    T = [(0, .158, 1), (.158, .182, 1), (.28, .158, 1), (.438, .182, 1), *[(.345 + i * .035, .03, .8) for i in range(3)], *[(.625 + i * .03, .025, .8) for i in range(3)], (.60, .40, 1.3), *[(1.0 + i * .034, .026, 1.1) for i in range(8)]]
    return dans(craie(T, 1.4, 53, ardoise(), .9), "poche", .18, 1.0, .25)


son("berceuse_envers", -27, "musique")(lambda c: envers(c))


def envers(c):
    y = berceuse(dict(c, d=2.2)); y = y[:N(c["d"] + .9)][::-1]; return bord(y[-N(c["d"]):], .15, .01)


son("souffle_proche", -27)(lambda c: pile(.9, (0, 1, souffle(.52, 55, True, (430, 1300, 2700))), (0, .35, brut(2234, .1, .8, .8, True, 200, 3000))))
son("coeur", -21, "musique")(lambda c: coeur(c["d"], 66, 57, .1, .035))
portes_ = [(((k * .11 + i * .25) / 1.25) * .62, .2 / 1.25 * .62, (1.1 if k < 4 else .7)) for i in (0, 1) for k in range(8)]
son("craie_portes", -18)(lambda c: dans(craie(portes_, .8, 59, ardoise(), .92), "poche", .16, 1, .25))
son("porte_deux", -18)(lambda c: dans(pile(2.4, (0, .9, lame(D5, 2.2, 61)), (.11, .9, lame(A5, 2.2, 62)), (0, .5, bord(cordes([D4 / 2, D4, A4], 1.7, 63, .1, 5, 1100).mean(1), .05, .9)), (0, .5, modes([(98, 1, .1), (196, .6, .07), (420, .2, .03)], .4, 64))), "neant", .26, .9, .8))
son("porte_trois", -17)(lambda c: dans(pile(2.4, (0, .8, lame(D5, 2.2, 65)), (.10, .8, lame(A5, 2.2, 66)), (.20, 1.1, lame(BB5, 2.4, 67, 1.2, 1.5)), (.20, .5, lame(BB5 / 2 * 1.005, 2.4, 68, .7, 1.6)), (0, .5, bord(cordes([D4 / 2, EB5 / 2, A4, BB5 / 2], 1.7, 69, .3, 6, 1400).mean(1), .05, .9)), (0, .6, modes([(82, 1, .12), (165, .6, .08), (390, .2, .03)], .4, 70))), "neant", .28, .9, .8))


@son("torche_meurt", -23)
def torche_meurt(c):
    """La torche clignote sur les mêmes instants que l'image, puis lâche."""
    y = np.zeros(N(.75)); r = alea(71)
    for i in range(9): t = i * .064 + r.uniform(0, .02); ajoute(y, bord(ronron(.035, 50, 72 + i, (14, 22, 34, 46, 58), 1), .001, .012) * (1 - .06 * i), t); ajoute(y, brut(2585, a=.04, vitesse=1.3) * .5, t)
    q = tps(.6); ajoute(y, .16 * np.sin(2 * np.pi * np.cumsum(5200 * np.exp(-q / .28) + 300) / SR) * np.exp(-q / .4), 0); return dans(filtre(y, 300, 11000), "couloir", .15, 1, .2)


son("craie_appel", -25)(lambda c: ecrit("CHOISIS UNE PORTE", .55, 73))
son("coup_final", -10, tait=9)(lambda c: pile(1.2, (0, 1, impact(1.2, 140, 36, 75, 1.4, .8)), (0, .7, brut(194, a=.8, vitesse=.62)), (0, .45, brut(498, a=1.1, mono=False)), (0, .4, brut(788, 1.95, 3.1, mono=False)), (.0, .25, lame(BB5 / 4, 1.2, 76, 1, 2))))


@son("pedale", -29, "musique")
def pedale(c):
    """La note tenue sous tout l'épisode : ré grave, quinte vide, et un mi bémol qui affleure."""
    d = c["d"]; y = bourdon(d, D4 / 4, 77 + c["rang"], .11, 380) + .30 * cordes([D4 / 2, A4 / 2, D4 / 2 * 1.004], d, 78 + c["rang"], .3, 6, 800) + .16 * cordes([EB5 / 4, EB5 / 2], d, 79 + c["rang"], .5, 5, 900) * np.linspace(0, 1, N(d))[:, None]; return bord(y, min(.8, d / 3), min(.35, d / 4))


# ───────────────────────────────────────────── ambiances (continues d'un plan à l'autre quand elles portent le même nom)
ambiance("maison_nuit", -39)(lambda d: .75 * boucle(brut(1172, mono=False, grave=70), d) + .25 * boucle(brut(3080, a=30, mono=False, grave=90), d) + .20 * dans(boucle(brut(1059, a=11, aigu=3200, grave=200, vitesse=.86), d), "entree", .8, .25)[:N(d)])
ambiance("neige_vitre", -46)(lambda d: norme(vent(d, 101, (300, 1400), .3)) * .8 + .35 * grains(np.arange(0, d, .22), d, 102, 9, .14, (3500, 11000)))
ambiance("neon_panneau", -45)(lambda d: pan(filtre(ronron(d, 50, 103, (2, 4, 6, 10, 18, 40), .1), 90, 9000), .15))
ambiance("vent_neige", -29)(lambda d: .7 * boucle(brut(1175, mono=False, grave=60), d) + .5 * vent(d, 104, (260, 1000), .22, .5))
ambiance("veilleuse", -44)(lambda d: pan(filtre(sum(np.sin(2 * np.pi * f * tps(d) + i) * (1 + .3 * np.sin(2 * np.pi * (.21 + .07 * i) * tps(d))) / (1 + i) for i, f in enumerate((A4, A4 * 1.5, A4 * 2.01))), 200, 2400), .2))
ambiance("noir_souffle", -36)(lambda d: .55 * respiration(d) + .55 * bourdon(d, 41.2, 105, .13, 260) + .20 * boucle(brut(1172, mono=False, grave=60, aigu=600), d))
ambiance("couloir_profond", -33)(lambda d: .7 * boucle(brut(2500, 2, 30, mono=False, grave=38), d) + .4 * boucle(brut(1177, 3, 30, mono=False, grave=45), d) + .22 * vent(d, 106, (180, 520), .2, .6))
ambiance("craie_vivante", -34)(lambda d: .6 * boucle(brut(3081, 5, 40, mono=False, grave=40), d) + .30 * np.stack([craie([(i / 8 + .125 * alea(107 + c).random(), .05 + .05 * alea(i).random(), .3 + .7 * alea(i * 7 + c).random()) for i in range(int(d * 8))], d, 108 + c, ardoise(), .9)[:N(d)] for c in (0, 1)], 1) + .25 * bourdon(d, 36.7, 109, .1, 240))


def respiration(d):
    """Ton souffle dans le noir : court, retenu, jamais régulier."""
    y = np.zeros((N(d), 2)); r = alea(110); t = .10
    while t < d: i = r.uniform(.55, .75); ajoute(y, pan(souffle(i, int(t * 100), True), .05) * .7, t); ajoute(y, pan(souffle(i * 1.25, int(t * 100) + 1, False, (460, 1250, 2700)), -.05), t + i + .10); t += i * 2.25 + .10 + r.uniform(.25, .55)
    return norme(y)
