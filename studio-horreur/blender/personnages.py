"""Lou et Personne. Le même pyjama, le même patron, à deux tailles : c'est tout le secret de l'histoire.
Lou a l'oreille GAUCHE pliée (x > 0). Personne a l'oreille DROITE pliée (x < 0)."""
import sys, math, pathlib, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from sculpter import *


def os_(L): return [dict(nom=n, parent=p, tete=list(map(float, a)), queue=list(map(float, b)), r=r) for n, p, a, b, r in L]


def main_sdf(poignet, d, n, L, r, cote, os_out, parent, pref, ecart=1.0, longs=(.92, 1, .94, .8)):
    """Main : paume, quatre doigts à deux phalanges articulées, pouce. d = direction des doigts, n = dos de la main."""
    d, n = A(*d) / np.linalg.norm(d), A(*n) / np.linalg.norm(n); s = np.cross(d, n) * cote; w = A(*poignet); F = []
    paume = L * .46; F.append(aplati(union([fuseau(w + d * paume * .15, w + d * paume * .95 + s * r * k * 1.05, r * 1.5, r * 1.35) for k in (-1.6, -.5, .6, 1.7)], r * 1.4), w, n, .72))
    G = []
    for i, k in enumerate((1.9, .65, -.6, -1.8)):         # index vers le pouce
        a = w + d * paume * .92 + s * r * k * 1.12; dd = d + s * k * .055 * ecart; dd /= np.linalg.norm(dd); l = L * .56 * longs[i]
        b, c, e = a + dd * l * .42, a + dd * l * .74, a + dd * l; F.append(corde([a - dd * r, b, c, e], [r * 1.08, r * 1.0, r * .92, r * .72])); G.append((a, b, c, e))
    p0 = w + d * paume * .22 + s * r * 2.1; p1 = p0 + d * paume * .42 + s * r * 1.7 - n * r * .5; p2 = p1 + d * L * .17 + s * r * .5; F.append(corde([p0, p1, p2], [r * 1.35, r * 1.1, r * .82]))
    L_ = [(pref + "main", parent, w, w + d * paume, 1.5)]
    for i, (a, b, c, e) in enumerate(G): L_ += [(f"{pref}f{i}a", pref + "main", a, b, 1), (f"{pref}f{i}b", f"{pref}f{i}a", b, e, 1)]
    os_out += os_(L_ + [(pref + "pouce", pref + "main", p0, p2, 1)]); G.append((p0, p1, p2, p2))
    fin = lambda P: np.max([seuil(0, L * .55, (P - (w + d * paume)) @ d)], 0)
    return union(F, r * .38), fin, G


def poids_main(v, t, O, pref, G, r):
    """Le doigt le plus proche décide, le glissement vers la paume est progressif."""
    I = {o["nom"]: i for i, o in enumerate(O)}; W = np.zeros((len(v), len(O)), np.float32); D = np.stack([np.min([fuseau(p, q, 0, 0)(v) for p, q in zip(g_, g_[1:]) if np.linalg.norm(A(*p) - A(*q)) > 1e-6], 0) for g_ in G], 1); quel = D.argmin(1); W[:, I[pref + "main"]] = 1
    for i, g_ in enumerate(G):
        a, b, e = A(*g_[0]), A(*g_[1]), A(*g_[-1]); sel = quel == i; u = (e - a) / np.linalg.norm(e - a); x = (v[sel] - a) @ u; f = seuil(-r * .5, r * 1.1, x)
        if i == 4: W[sel, I[pref + "pouce"]] = seuil(-r * .3, r * 1.6, x)
        else:
            m = float((b - a) @ u); h = seuil(m - r * .8, m + r * .8, x); W[sel, I[f"{pref}f{i}a"]] = f * (1 - h); W[sel, I[f"{pref}f{i}b"]] = f * h
        W[sel, I[pref + "main"]] = 1 - W[sel][:, [j for j in range(len(O)) if j != I[pref + "main"]]].sum(1)
    return quatre(lisser(W, t, 2))


def lou():
    t0 = time.time(); g = {}
    for c, S in ((1, "G"), (-1, "D")):
        g[S] = dict(ep=(c * .118, .742, 0), co=(c * .228, .600, 0), po=(c * .312, .478, .018), ha=(c * .066, .44, 0), ge=(c * .080, .255, .012), ch=(c * .086, .078, -.004), pi=(c * .096, .036, .105))
    O = os_([("bassin", None, (0, .46, 0), (0, .54, 0), 1.6), ("dos", "bassin", (0, .54, 0), (0, .66, 0), 1.6), ("buste", "dos", (0, .66, 0), (0, .77, 0), 1.5), ("cou", "buste", (0, .79, -.005), (0, .85, 0), 1.3), ("tete", "cou", (0, .85, 0), (0, 1.12, 0), 2.6)])
    for S in "GD":
        c = 1 if S == "G" else -1; q = g[S]
        O += os_([("bras" + S, "buste", q["ep"], q["co"], 1), ("avant" + S, "bras" + S, q["co"], q["po"], 1), ("cuisse" + S, "bassin", q["ha"], q["ge"], 1.15), ("jambe" + S, "cuisse" + S, q["ge"], q["ch"], 1), ("pied" + S, "jambe" + S, q["ch"], q["pi"], 1),
                  ("oreille" + S + "1", "tete", (c * .098, 1.115, -.012), (c * .122, 1.205, -.016), .9), ("oreille" + S + "2", "oreille" + S + "1", (c * .122, 1.205, -.016), (c * .146, 1.292, -.02), .9)])
    O += os_([("queue1", "bassin", (0, .45, -.10), (.01, .36, -.21), 1), ("queue2", "queue1", (.01, .36, -.21), (.04, .33, -.33), 1)])
    # ── le pyjama loup
    F = [corde([(0, .47, 0), (0, .60, .004), (0, .72, 0)], [.132, .122, .104], .05), boule((0, .535, .022), (.134, .125, .122)), corde([(0, .72, -.005), (0, .84, -.012)], [.098, .108])]
    for S in "GD":
        c = 1 if S == "G" else -1; q = g[S]
        F += [corde([(c * .06, .75, -.004), q["ep"], q["co"], tuple(A(*q["po"]) * .96 + A(*q["co"]) * .04)], [.066, .060, .049, .046], .03), corde([q["ha"], q["ge"], q["ch"]], [.086, .066, .058], .04), corde([(c * .087, .052, -.018), q["pi"]], [.052, .046], .02)]
    corps = union(F, .045)
    capuche = boule((0, .985, -.014), (.180, .190, .172)); ouv = boule((0, .967, .168), (.128, .148, .150)); capuche = moins(capuche, ouv, .02)
    an = []
    for i in range(33):
        a = i / 32 * 2 * math.pi; x, y = .128 * math.cos(a) * .985, .967 + .147 * math.sin(a) * .985; z = -.014 + .172 * math.sqrt(max(.02, 1 - (x / .18) ** 2 - ((y - .985) / .19) ** 2)); bas_ = max(0., min(1., (.905 - y) / .07)); an.append((x, y, max(z, z * (1 - bas_) + .124 * bas_)))
    bord = corde(an, [.0195] * 33)
    def oreille(c):
        b0, b1, b2 = (c * .098, 1.105, -.012), (c * .122, 1.205, -.016), (c * .148, 1.300, -.022); return aplati(corde([b0, b1, b2], [.056, .044, .009], .02), b1, (c * .10, .0, 1), .46)
    queue = corde([(0, .455, -.085), (.004, .40, -.17), (.012, .355, -.23), (.04, .335, -.335)], [.036, .046, .050, .012], .03)
    griffes = [corde([(c * .096 + e * .026, .036, .138), (c * .098 + e * .032, .022, .168)], [.011, .003]) for c in (1, -1) for e in (-1, 0, 1)]
    poignets = [corde([tuple(A(*g[S]["po"]) * .90 + A(*g[S]["co"]) * .10), tuple(A(*g[S]["po"]) * 1.0)], [.050, .049]) for S in "GD"]
    tout = union([union([union([corps, capuche], .05), oreille(1), oreille(-1), queue], .03), bord] + poignets, .008); tout = union([tout] + griffes, .004)
    v, t = mailler(tout, (-.42, -.02, -.40), (.42, 1.36, .24), .0062, 46000); n = normales(tout, v); ao = occlusion(tout, v, n)
    c = np.tile(lin("#7486a3"), (len(v), 1)); x, y, z = v.T
    c = melange(c, "#5f7090", seuil(.25, .95, np.sin(y * 9 + x * 4) * .5 + .5) * .35)
    ventre = seuil(1.05, .92, np.sqrt((x / .088) ** 2 + ((y - .565) / .135) ** 2)) * seuil(.02, .05, z) * seuil(-.0, .02, n[:, 2]); c = melange(c, "#efe4cc", ventre)
    c = melange(c, "#efe4cc", seuil(.007, .002, bord(v))); c = melange(c, "#54647f", np.max([seuil(.006, .001, p(v)) for p in poignets], 0))
    for k in (1, -1):
        h = np.clip((y - 1.150) / .125, 0, 1); axe_ = k * (.108 + .034 * h); inte = seuil(1.12, .85, np.abs(x - axe_) / np.maximum(.026 * (1 - h) ** .8, 1e-3)) * seuil(1.146, 1.156, y) * seuil(1.278, 1.262, y) * seuil(.30, .60, n[:, 2]); c = melange(c, "#c98f86", inte)
    c = melange(c, "#efe4cc", seuil(-.27, -.29, z)); c = melange(c, "#f2ead6", np.max([seuil(.004, .0, q(v)) for q in griffes], 0)); c = melange(c, "#3f4a60", seuil(.018, .010, y) * .8)
    # l'intérieur des manches et le creux de la capuche restent dans l'ombre
    for S in "GD": d_ = A(*g[S]["po"]) - A(*g[S]["co"]); d_ /= np.linalg.norm(d_); f = seuil(.55, .80, n @ d_) * seuil(.060, .052, np.linalg.norm(v - A(*g[S]["po"]), axis=1)); c = melange(c, "#1a2130", f); ao = ao * (1 - .8 * f)
    f = seuil(.112, .098, np.abs(x)) * seuil(.79, .81, y) * seuil(.875, .86, y) * seuil(.0, .02, z) * seuil(.135, .118, z) * seuil(.10, .35, n[:, 1]); c = melange(c, "#1f2736", f); ao = ao * (1 - .75 * f)
    noms = ["bassin", "dos", "buste", "cou", "tete"]; W = np.zeros((len(v), len(O)), np.float32); I = {o["nom"]: i for i, o in enumerate(O)}
    def pose(sel, cand, ray, dur=5):
        k, w = poids(v[sel], O, cand, ray, dur); z_ = np.zeros((sel.sum(), len(O)), np.float32); np.put_along_axis(z_, k.astype(int), w, 1); W[sel] = z_
    tetier = y > .86; pose(~tetier, noms, .10); pose(tetier, ["tete"], .1); m = (y > .80) & (y <= .86); f = seuil(.80, .86, y[m])[:, None]; W[m] = W[m] * (1 - f); W[m, I["tete"]] += f[:, 0]
    for S in "GD":
        k = 1 if S == "G" else -1; a = np.stack([fuseau(g[S]["ep"], g[S]["co"], .06, .05)(v), fuseau(g[S]["co"], g[S]["po"], .05, .046)(v)]).min(0); sel = (a < .02) & (x * k > .085) & (y < .81)
        k_, w_ = poids(v[sel], O, ["bras" + S, "avant" + S, "main" + S] if False else ["bras" + S, "avant" + S], .055); z_ = np.zeros((sel.sum(), len(O)), np.float32); np.put_along_axis(z_, k_.astype(int), w_, 1); f = seuil(.085, .150, x[sel] * k)[:, None]; W[sel] = W[sel] * (1 - f) + z_ * f
        sel = (y < .46) & (x * k > -.004) & (z > -.13); k_, w_ = poids(v[sel], O, ["cuisse" + S, "jambe" + S, "pied" + S], .05); z_ = np.zeros((sel.sum(), len(O)), np.float32); np.put_along_axis(z_, k_.astype(int), w_, 1); f = (seuil(.46, .36, y[sel]) * seuil(-.004, .03, x[sel] * k))[:, None]; W[sel] = W[sel] * (1 - f) + z_ * f
        sel = (y > 1.10) & (x * k > .045) & (oreille(k)(v) < .012); k_, w_ = poids(v[sel], O, ["oreille" + S + "1", "oreille" + S + "2"], .03); z_ = np.zeros((sel.sum(), len(O)), np.float32); np.put_along_axis(z_, k_.astype(int), w_, 1); f = seuil(1.125, 1.165, y[sel])[:, None]; W[sel] = W[sel] * (1 - f) + z_ * f
    sel = (queue(v) < .01) & (z < -.09); k_, w_ = poids(v[sel], O, ["queue1", "queue2"], .05); z_ = np.zeros((sel.sum(), len(O)), np.float32); np.put_along_axis(z_, k_.astype(int), w_, 1); f = seuil(-.09, -.14, z[sel])[:, None]; W[sel] = W[sel] * (1 - f) + z_ * f
    ki, w = quatre(lisser(W, t, 7)); M = [dict(nom="pyjama", v=v, n=n, t=t, c=c, ao=ao, wi=ki, w=w)]
    # ── la tête
    tete = union([boule((0, .985, .004), (.141, .152, .138)), boule((.056, .918, .066), (.068, .062, .062)), boule((-.056, .918, .066), (.068, .062, .062)), boule((0, .872, .070), (.050, .040, .048)), fuseau((0, .78, -.005), (0, .88, .0), .046, .05)], .045)
    tete = union([tete, boule((0, .938, .1455), (.0115, .009, .0105))], .014)
    v, t = mailler(tete, (-.17, .76, -.16), (.17, 1.16, .19), .0055, 16000); n = normales(tete, v); ens = lambda P: np.minimum(tete(P), capuche(P)); ao = occlusion(ens, v, n, (.012, .03, .06)); c = np.tile(lin("#f2c6a6"), (len(v), 1)); i = np.zeros((len(v), 4), int); i[:, 0] = I["tete"]; w = np.zeros((len(v), 4), np.float32); w[:, 0] = 1
    M.append(dict(nom="tete", v=v, n=n, t=t, c=c, ao=ao, wi=i, w=w))
    # ── les cheveux : une frange en mèches, deux mèches sur les joues
    def sur(x, y, d=.006): z = .004 + .138 * math.sqrt(max(.01, 1 - (x / .141) ** 2 - ((y - .985) / .152) ** 2)); return (x, y, z + d)
    C = []
    for x0, x1, y1, r in ((-.105, -.112, 1.000, .020), (-.078, -.090, 1.018, .023), (-.048, -.056, 1.026, .024), (-.016, -.022, 1.022, .025), (.016, .016, 1.028, .025), (.048, .055, 1.020, .024), (.078, .090, 1.012, .023), (.105, .113, .996, .020)):
        P = [sur(x0 * .78, 1.104, .002), sur(x0 * .92, 1.078, .006), sur((x0 + x1) / 2, (1.078 + y1) / 2, .006), sur(x1, y1, .002)]; C.append(aplati(corde(P, [r * .8, r * 1.0, r * .84, .0032], .012), P[1], (P[1][0], .02, P[1][2]), .5))
    for k in (1, -1): P = [(k * .108, 1.06, .078), (k * .124, .99, .078), (k * .122, .92, .082), (k * .100, .872, .092)]; C.append(corde(P, [.022, .020, .015, .003], .012))
    plein = boule((0, .985, -.014), (.180, .190, .172)); meches = union(C, .0025); chev = lambda P: np.maximum(meches(P), plein(P) + .007); v, t = mailler(chev, (-.17, .85, -.02), (.17, 1.17, .20), .0035, 15000); n = normales(chev, v); ens2 = lambda P: np.minimum(np.minimum(chev(P), tete(P)), capuche(P)); ao = occlusion(ens2, v, n, (.008, .02, .045)); c = np.tile(lin("#3b2317"), (len(v), 1)); c = melange(c, "#6b4229", seuil(.55, 1.0, np.sin(v[:, 0] * 610 + np.sin(v[:, 1] * 60) * 2) * .5 + .5) * .30); i = np.zeros((len(v), 4), int); i[:, 0] = I["tete"]; w = np.zeros((len(v), 4), np.float32); w[:, 0] = 1
    M.append(dict(nom="cheveux", v=v, n=n, t=t, c=c, ao=ao, wi=i, w=w))
    # ── boutons sur le ventre, yeux endormis et truffe brodés sur la capuche
    def pose_sur(f, x, y, z0=.35):
        z_ = z0
        for _ in range(60): z_ -= float(f(A(x, y, z_)[None])[0]) * .9
        return (x, y, z_)
    B_ = []
    for by in (.705, .652): q = pose_sur(tout, 0, by); m_ = normales(tout, A(*q)[None])[0]; B_.append(aplati(boule(q, .0115), q, m_, .42))
    for k in (1, -1): B_.append(corde([tuple(np.array(pose_sur(tout, k * .050 + .019 * math.cos(a), 1.160 + .014 * math.sin(a))) + (0, 0, .0005)) for a in np.linspace(math.pi, 2 * math.pi, 9)], [.0016] + [.0030] * 7 + [.0016]))
    q = pose_sur(tout, 0, 1.140); m_ = normales(tout, A(*q)[None])[0]; B_.append(aplati(boule(q, (.0135, .0095, .0095)), q, m_, .5)); brod = union(B_, .001)
    V_, T_ = [], []
    for lo, hi in (((-.02, .63, .08), (.02, .725, .16)), ((-.085, 1.12, .05), (.085, 1.175, .16))): a_, b_ = mailler(brod, lo, hi, .0018, 2600); T_.append(b_ + sum(len(q_) for q_ in V_)); V_.append(a_)
    v, t = np.concatenate(V_), np.concatenate(T_).astype(np.uint32); n = normales(brod, v, .0006); w = np.zeros((len(v), 4), np.float32); w[:, 0] = 1; i = np.zeros((len(v), 4), int); i[:, 0] = np.where(v[:, 1] > .9, I["tete"], I["buste"]); M.append(dict(nom="broderies", v=v, n=n, t=t, c=np.tile(lin("#2b3448"), (len(v), 1)), ao=np.full(len(v), .9, np.float32), wi=i, w=w))
    # ── les mains
    for S in "GD":
        k = 1 if S == "G" else -1; q = g[S]; d = A(*q["po"]) - A(*q["co"]); d /= np.linalg.norm(d); nn = A(k * .8, .55, 0); nn -= d * (nn @ d); po = A(*q["po"]) - d * .004
        f, fin, G = main_sdf(po, d, nn, .112, .0098, k, O, "avant" + S, S + "_")
        f2 = union([f, fuseau(po - d * .012, po + d * .02, .0215, .0215)], .012); lo = np.minimum(po - d * .05, po + d * .13) - .055; hi = np.maximum(po - d * .05, po + d * .13) + .055
        v, t = mailler(f2, lo, hi, .0026, 9000); n = normales(f2, v, .0008); ao = occlusion(f2, v, n, (.004, .010, .02)); c = np.tile(lin("#f0c2a2"), (len(v), 1)); c = melange(c, "#e39a82", fin(v) * .55); ki, w = poids_main(v, t, O, S + "_", G, .0098); M.append(dict(nom="main" + S, v=v, n=n, t=t, c=c, ao=ao, wi=ki, w=w))
    ecrire("lou", O, M); print(f"Lou {time.time() - t0:.0f} s")


def personne():
    t0 = time.time(); g = {}
    for c, S in ((1, "G"), (-1, "D")):
        g[S] = dict(ep=(c * .150, 1.775, -.01), co=(c * .300, 1.190, -.01), po=(c * .420, .640, .03), ha=(c * .072, 1.150, 0), ge=(c * .098, .610, .020), ch=(c * .108, .075, -.01), pi=(c * .125, .028, .20))
    O = os_([("bassin", None, (0, 1.17, 0), (0, 1.30, 0), 1.6), ("dos", "bassin", (0, 1.30, 0), (0, 1.54, 0), 1.5), ("buste", "dos", (0, 1.54, 0), (0, 1.80, -.01), 1.5), ("cou", "buste", (0, 1.82, -.012), (0, 1.95, 0), 1.1), ("tete", "cou", (0, 1.95, 0), (0, 2.26, 0), 2.6)])
    for S in "GD":
        c = 1 if S == "G" else -1; q = g[S]
        O += os_([("bras" + S, "buste", q["ep"], q["co"], 1), ("avant" + S, "bras" + S, q["co"], q["po"], 1), ("cuisse" + S, "bassin", q["ha"], q["ge"], 1.15), ("jambe" + S, "cuisse" + S, q["ge"], q["ch"], 1), ("pied" + S, "jambe" + S, q["ch"], q["pi"], 1),
                  ("oreille" + S + "1", "tete", (c * .102, 2.255, -.012), (c * .128, 2.355, -.018), .9), ("oreille" + S + "2", "oreille" + S + "1", (c * .128, 2.355, -.018), (c * .156, 2.460, -.024), .9)])
    F = [corde([(0, 1.16, 0), (0, 1.36, .0), (0, 1.58, -.005), (0, 1.74, -.01)], [.134, .126, .120, .102], .05), corde([(0, 1.18, 0), (0, 1.04, .004), (0, .93, .008)], [.132, .122, .096], .04), corde([(0, 1.76, -.012), (0, 1.94, -.02)], [.074, .092], .03)]
    peau, tissu = [], []
    for S in "GD":
        c = 1 if S == "G" else -1; q = g[S]; mi = lambda a, b, t: tuple(A(*a) * (1 - t) + A(*b) * t)
        F += [corde([(c * .06, 1.785, -.012), q["ep"], q["co"], mi(q["co"], q["po"], .34)], [.058, .052, .038, .040], .02), corde([q["ha"], q["ge"], mi(q["ge"], q["ch"], .34)], [.092, .062, .057], .03)]
        peau += [corde([q["co"], q["po"]], [.029, .021], .01), fuseau(q["co"], mi(q["co"], q["po"], .05), .034, .03), corde([q["ge"], q["ch"]], [.036, .024], .01), corde([q["ch"], (c * .114, .036, .06), q["pi"]], [.027, .026, .016], .015), boule((c * .104, .045, -.03), .026)]
        peau += [corde([(c * .125 + e * .016, .024, .19), (c * .127 + e * .021, .018, .245 - abs(e) * .010)], [.010, .006]) for e in (-1.4, -.5, .5, 1.4)]
        for a, b, t, r in ((q["co"], q["po"], .34, .043), (q["ge"], q["ch"], .34, .054)): tissu.append((a, b, t, r))
    capuche = boule((0, 2.110, -.014), (.186, .205, .178)); ouv = boule((0, 2.092, .172), (.126, .158, .150)); capuche = moins(capuche, ouv, .02); an = []
    for i in range(33):
        a = i / 32 * 2 * math.pi; x, y = .126 * math.cos(a) * .985, 2.092 + .157 * math.sin(a) * .985; z = -.014 + .178 * math.sqrt(max(.02, 1 - (x / .186) ** 2 - ((y - 2.110) / .205) ** 2)); an.append((x, y, z))
    bord = corde(an, [.0165] * 33)
    def oreille(c):
        b0, b1, b2 = (c * .102, 2.245, -.012), (c * .128, 2.355, -.018), (c * .160, 2.470, -.026); return aplati(corde([b0, b1, b2], [.058, .043, .007], .02), b1, (c * .10, 0, 1), .42)
    etoffe = union([union([union(F, .035), capuche], .045), oreille(1), oreille(-1)], .025); etoffe = union([etoffe, bord], .008)
    # ourlets déchirés
    def dents(f):
        def h(P):
            d = f(P)
            for a, b, t, r in tissu:
                a_, b_ = A(*a), A(*b); u = b_ - a_; l = np.linalg.norm(u); u /= l; s = (P - a_) @ u; q = P - a_ - s[:, None] * u; pr = np.linalg.norm(q, axis=1) < r * 1.7; an_ = np.arctan2(q[:, 2], q[:, 0]); bordure = l * t + .016 * np.sin(an_ * 5 + a[0] * 20) + .010 * np.sin(an_ * 11 + 1); d = np.where(pr & (s > l * t * .6) & (s < l * t + .09), np.maximum(d, s - bordure), d)
            return d
        return h
    et = dents(etoffe); bas = union(peau, .012); tout = lambda P: np.minimum(et(P), bas(P))
    v, t = mailler(tout, (-.50, -.02, -.24), (.50, 2.52, .28), .0085, 60000); n = normales(tout, v, .002); ao = occlusion(tout, v, n)
    x, y, z = v.T; estp = seuil(.0, .004, et(v) - bas(v)); c = np.tile(lin("#39435a"), (len(v), 1)); c = melange(c, "#2c3447", seuil(.2, .9, np.sin(y * 14 + x * 9) * .5 + .5) * .6)
    ventre = seuil(1.05, .92, np.sqrt((x / .088) ** 2 + ((y - 1.43) / .19) ** 2)) * seuil(.01, .04, z) * seuil(0, .02, n[:, 2]); c = melange(c, "#6d6a66", ventre); c = melange(c, "#77736d", seuil(.007, .002, bord(v))); c = melange(c, "#171a22", estp)
    I = {o["nom"]: i for i, o in enumerate(O)}; W = np.zeros((len(v), len(O)), np.float32)
    def pose(sel, cand, ray, f=None, dur=5):
        k, w = poids(v[sel], O, cand, ray, dur); z_ = np.zeros((sel.sum(), len(O)), np.float32); np.put_along_axis(z_, k.astype(int), w, 1); W[sel] = z_ if f is None else W[sel] * (1 - f[:, None]) + z_ * f[:, None]
    pose(np.ones(len(v), bool), ["bassin", "dos", "buste", "cou"], .10); pose(y > 1.88, ["tete"], .1, seuil(1.88, 1.97, y[y > 1.88]))
    for S in "GD":
        k = 1 if S == "G" else -1; q = g[S]; a = np.minimum(fuseau(q["ep"], q["co"], .055, .04)(v), fuseau(q["co"], q["po"], .045, .03)(v)); sel = (a < .03) & (x * k > .09) & (y < 1.86); pose(sel, ["bras" + S, "avant" + S], .05, seuil(.09, .15, x[sel] * k))
        a = np.minimum(fuseau(q["ha"], q["ge"], .08, .05)(v), np.minimum(fuseau(q["ge"], q["ch"], .055, .03)(v), fuseau(q["ch"], q["pi"], .04, .03)(v))); sel = (a < .07) & (y < 1.18) & (x * k > -.002); pose(sel, ["cuisse" + S, "jambe" + S, "pied" + S], .05, seuil(1.18, .92, y[sel]) * np.maximum(seuil(-.002, .05, x[sel] * k), seuil(.90, .84, y[sel])))
        sel = (y > 2.24) & (x * k > .045) & (oreille(k)(v) < .014); pose(sel, ["oreille" + S + "1", "oreille" + S + "2"], .03, seuil(2.265, 2.31, y[sel]))
    ki, w = quatre(lisser(W, t, 10)); M = [dict(nom="corps", v=v, n=n, t=t, c=c, ao=ao, wi=ki, w=w)]
    # pas de visage : une ardoise ovale, au fond de la capuche
    masque = boule((0, 2.095, .018), (.138, .168, .118)); v, t = mailler(masque, (-.15, 1.91, -.02), (.15, 2.28, .15), .006, 9000); n = normales(masque, v); ao = occlusion(lambda P: np.minimum(masque(P), capuche(P)), v, n, (.012, .03, .06)); ao = np.clip(ao * 1.3, 0, 1); c = np.tile(lin("#1b1f27"), (len(v), 1)); i = np.zeros((len(v), 4), int); i[:, 0] = I["tete"]; w = np.zeros((len(v), 4), np.float32); w[:, 0] = 1; M.append(dict(nom="ardoise", v=v, n=n, t=t, c=c, ao=ao, wi=i, w=w))
    for S in "GD":
        k = 1 if S == "G" else -1; q = g[S]; d = A(*q["po"]) - A(*q["co"]); d /= np.linalg.norm(d); nn = A(k, .25, 0); nn -= d * (nn @ d); po = A(*q["po"])
        f, fin, G = main_sdf(po, d, nn, .335, .0112, k, O, "avant" + S, S + "_", 1.6, (.94, 1.04, .98, .86)); f2 = union([f, fuseau(po - d * .08, po + d * .03, .0205, .019)], .012); lo = np.minimum(po - d * .07, po + d * .36) - .09; hi = np.maximum(po - d * .07, po + d * .36) + .09
        v, t = mailler(f2, lo, hi, .0042, 14000); n = normales(f2, v, .001); ao = occlusion(f2, v, n, (.006, .015, .03)); c = np.tile(lin("#181b23"), (len(v), 1)); c = melange(c, "#d5dbe6", fin(v) * .92); ki, w = poids_main(v, t, O, S + "_", G, .0112); M.append(dict(nom="main" + S, v=v, n=n, t=t, c=c, ao=ao, wi=ki, w=w))
    ecrire("personne", O, M); print(f"Personne {time.time() - t0:.0f} s")


def toi():
    """Les seules choses qu'on voit de toi : deux avant-bras en marinière et deux mains. Paume vers -z au repos, doigts vers +y."""
    O, M = [], []
    for S in "GD":
        k = 1 if S == "G" else -1; co, po = A(k * .20, -.30, 0), A(k * .16, 0, 0); d = po - co; d /= np.linalg.norm(d); nn = A(0, 0, 1.); nn -= d * (nn @ d)
        O += os_([("avant" + S, None, co, po, 1)]); f, fin, G = main_sdf(po, d, nn, .176, .0088, k, O, "avant" + S, S + "_", 1.15); f2 = union([f, fuseau(po - d * .05, po + d * .02, .0235, .0245)], .02); lo = np.minimum(po - d * .06, po + d * .20) - .075; hi = np.maximum(po - d * .06, po + d * .20) + .075
        # ongles : une légère cuvette au dos des dernières phalanges
        on = [boule(tuple(A(*g_[3]) + nn * .0088 - (A(*g_[3]) - A(*g_[2])) * .12), (.0052, .0062, .0032)) for g_ in G[:4]]; f3 = moins(f2, union(on, .001), .002)
        v, t = mailler(f3, lo, hi, .0026, 16000); n = normales(f3, v, .0007); ao = occlusion(f3, v, n, (.004, .010, .02)); c = np.tile(lin("#eabb98"), (len(v), 1)); c = melange(c, "#d98f76", fin(v) * .5); c = melange(c, "#f7ddd0", np.max([seuil(.0016, .0, q(v)) for q in on], 0)); ki, w = poids_main(v, t, O, S + "_", G, .0088); M.append(dict(nom="main" + S, v=v, n=n, t=t, c=c, ao=ao, wi=ki, w=w))
        a, b = co - d * .12, po - d * .012; axe_ = lambda P: (P - a) @ d; plis = lambda P: .0030 * np.sin(axe_(P) * 95 + 2 * np.sin(P[:, 0] * 40)) * seuil(.42, .20, np.linalg.norm(b - a) - axe_(P))
        ma = corde([a, co, a + (b - a) * .7, b], [.062, .056, .041, .036], .02); e1 = np.cross(d, A(0, 0, 1.)); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); ourlet = corde([tuple(b - d * .004 + (e1 * math.cos(q_) + e2 * math.sin(q_)) * .0335) for q_ in np.linspace(0, 2 * math.pi, 29)], [.0062] * 29); creux = fuseau(b - d * .02, b + d * .08, .0275, .0275); m_ = union([moins(lambda P: ma(P) + plis(P), creux, .004), ourlet], .004); lo, hi = np.minimum(a, b) - .08, np.maximum(a, b) + .08
        v, t = mailler(m_, lo, hi, .0030, 26000); n = normales(m_, v, .001); ao = occlusion(m_, v, n, (.006, .015, .03)); s_ = np.linalg.norm(b - a) - axe_(v); ph = (s_ - .020) / .030; r_ = np.abs(ph - np.floor(ph) - .5) * 2; c = np.tile(lin("#d8ccb4"), (len(v), 1)); c = melange(c, "#1d2c50", seuil(.40, .50, r_) * seuil(.018, .023, s_)); c = melange(c, "#1d2c50", seuil(.0115, .0095, s_))
        i = np.zeros((len(v), 4), int); i[:, 0] = [o["nom"] for o in O].index("avant" + S); w = np.zeros((len(v), 4), np.float32); w[:, 0] = 1; M.append(dict(nom="manche" + S, v=v, n=n, t=t, c=c, ao=ao, wi=i, w=w))
    ecrire("toi", O, M)


if __name__ == "__main__":
    for q in sys.argv[1:] or ["lou", "personne", "toi"]: dict(lou=lou, personne=personne, toi=toi)[q]()
