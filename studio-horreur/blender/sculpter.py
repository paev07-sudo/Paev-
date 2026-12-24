"""Sculpture par champs de distance : on décrit un corps avec des volumes qui fusionnent, le code en tire
un maillage lisse, ses couleurs, son occlusion et ses poids de squelette.
Repère : x = gauche du personnage, y = haut, z = devant (celui de three.js)."""
import json, math, pathlib, struct
import numpy as np
from skimage.measure import marching_cubes

R = pathlib.Path(__file__).resolve().parent.parent
A = lambda *p: np.array(p, np.float32)


# ─── volumes
def boule(c, r):
    c, r = A(*c), A(*(r if hasattr(r, "__len__") else (r, r, r)))
    def f(P):
        q = (P - c) / r; k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / r, axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    return f


def fuseau(a, b, ra, rb):
    """Capsule à deux rayons."""
    a, b = A(*a), A(*b); d = b - a; L2 = float(d @ d)
    def f(P):
        t = np.clip((P - a) @ d / L2, 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1) - (ra + (rb - ra) * t)
    return f


def corde(pts, rs, k=.0):
    F = [fuseau(p, q, r, s) for p, q, r, s in zip(pts, pts[1:], rs, rs[1:])]
    return union(F, k) if k else (lambda P: np.min([f(P) for f in F], 0))


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25


def union(F, k):
    def f(P):
        d = F[0](P)
        for g in F[1:]: d = smin(d, g(P), k)
        return d
    return f


def moins(f, g, k):
    return lambda P: -smin(-f(P), g(P), k)


def aplati(f, c, axe, e):
    """Écrase un volume autour du plan passant par c, normale axe, facteur e."""
    c, n = A(*c), A(*axe); n = n / np.linalg.norm(n)
    return lambda P: f(P + ((P - c) @ n)[:, None] * n * (1 / e - 1)) * min(1, e * 1.4)


# ─── maillage
def mailler(f, bas, haut, pas, cible=None):
    bas, haut = A(*bas), A(*haut); n = np.ceil((haut - bas) / pas).astype(int) + 1
    ax = [bas[i] + np.arange(n[i], dtype=np.float32) * pas for i in range(3)]; V = np.empty(n, np.float32)
    for i, x in enumerate(ax[0]):
        Y, Z = np.meshgrid(ax[1], ax[2], indexing="ij"); V[i] = f(np.stack([np.full(Y.size, x, np.float32), Y.ravel(), Z.ravel()], 1)).reshape(n[1], n[2])
    v, t, _, _ = marching_cubes(V, 0.0); v = v.astype(np.float32) * pas + bas
    for _ in range(3): v -= f(v)[:, None] * normales(f, v) * .9
    if cible and len(t) > cible: v, t = decimer(v, t, cible); v -= f(v)[:, None] * normales(f, v) * .8
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; g = normales(f, (a + b + c) / 3)
    s = np.einsum("ij,ij->i", np.cross(b - a, c - a), g) < 0; t[s] = t[s][:, ::-1]
    return v, t.astype(np.uint32)


def normales(f, v, e=.0012):
    g = np.stack([f(v + d) - f(v - d) for d in np.eye(3, dtype=np.float32) * e], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def decimer(v, t, cible):
    import bpy
    me = bpy.data.meshes.new("d"); me.from_pydata(v.tolist(), [], t.tolist()); o = bpy.data.objects.new("d", me); bpy.context.collection.objects.link(o)
    m = o.modifiers.new("d", "DECIMATE"); m.ratio = cible / len(t); m.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    V = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get("co", V); T = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get("vertices", T)
    bpy.data.objects.remove(o); return V.reshape(-1, 3), T.reshape(-1, 3)


def occlusion(f, v, n, portees=(.01, .025, .05, .09)):
    a = np.ones(len(v), np.float32)
    for h in portees: a *= 1 - .42 * np.clip((h - f(v + n * h)) / h, 0, 1)
    return np.clip(a, .12, 1)


# ─── squelette et poids
def poids(v, os_, candidats, rayon, dur=5.0):
    """Chaque sommet suit les os les plus proches. candidats : noms autorisés. rayon : portée de fusion."""
    N = [o["nom"] for o in os_]; D = np.full((len(v), len(os_)), 1e3, np.float32)
    for i, o in enumerate(os_):
        if o["nom"] in candidats:
            a, b = A(*o["tete"]), A(*o["queue"]); d = b - a; t = np.clip((v - a) @ d / max(1e-9, float(d @ d)), 0, 1); D[:, i] = np.linalg.norm(v - (a + t[:, None] * d), axis=1) / o.get("r", 1)
    m = D.min(1, keepdims=True); W = np.exp(-dur * (D - m) / rayon); W[W < .02] = 0
    k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); return k.astype(np.uint16), w.astype(np.float32)


def lisser(W, t, n=6):
    """Lisse les poids le long du maillage : plus de déchirure à l'épaule ou à l'aine."""
    from scipy.sparse import coo_matrix, diags
    i = np.concatenate([t[:, 0], t[:, 1], t[:, 2]]).astype(int); j = np.concatenate([t[:, 1], t[:, 2], t[:, 0]]).astype(int); A_ = coo_matrix((np.ones(len(i) * 2), (np.r_[i, j], np.r_[j, i])), shape=(len(W), len(W))).tocsr(); A_.data[:] = 1; A_ = diags(1 / np.maximum(np.asarray(A_.sum(1)).ravel(), 1)) @ A_
    for _ in range(n): W = .45 * W + .55 * (A_ @ W)
    return W


def quatre(W):
    k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); return k, (w / np.maximum(w.sum(1, keepdims=True), 1e-9)).astype(np.float32)


def seuil(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def lin(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(np.float32)


def melange(c, coul, k): return c * (1 - k[:, None]) + lin(coul) * k[:, None]


def ecrire(nom, os_, mailles):
    """Un seul fichier binaire : en-tête JSON, puis les tableaux."""
    blocs, tete, off = [], dict(os=os_, mailles=[]), 0
    for m in mailles:
        e = dict(nom=m["nom"], n=len(m["v"]), t=int(m["t"].size), attributs={})
        for k, x in (("position", m["v"].astype(np.float32)), ("normal", (np.clip(m["n"], -1, 1) * 127).round().astype(np.int8)), ("teinte", (np.clip(np.sqrt(np.concatenate([m["c"], m["ao"][:, None] ** 2], 1)), 0, 1) * 255).round().astype(np.uint8)), ("skinIndex", m["wi"].astype(np.uint8)), ("skinWeight", (m["w"] * 255).round().astype(np.uint8)), ("index", m["t"].astype(np.uint32).ravel())):
            if k == "normal": x = np.concatenate([x, np.zeros((len(x), 1), np.int8)], 1)
            b = x.tobytes(); b += b"\0" * (-len(b) % 4); e["attributs"][k] = [off, len(x)]; blocs.append(b); off += len(b)
        tete["mailles"].append(e)
    h = json.dumps(tete, ensure_ascii=False).encode(); h += b" " * (-len(h) % 4); p = R / "public" / "modeles" / f"{nom}.perso"; p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(struct.pack("<I", len(h)) + h + b"".join(blocs)); print(nom, [(m["nom"], len(m["v"]), len(m["t"])) for m in mailles], p.stat().st_size // 1024, "Ko", flush=True)
