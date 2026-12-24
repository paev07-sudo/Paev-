"""La maison Vasseur, seule dans la neige. x = largeur, y = profondeur (on regarde vers +y), z = hauteur. Façade en y = 0."""
import math, random, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import bpy
import bmesh
from mathutils import Matrix, Vector, noise
from outils3d import *

LM, HE, HF, PR = 7.6, 5.3, 8.9, 7.0         # largeur, égout, faîtage, profondeur


def sol(x, y):
    """Relief de la neige : congères, talus au pied des murs, allée creusée."""
    h = .55 * noise.noise(Vector((x * .09, y * .09, 0))) + .16 * noise.noise(Vector((x * .33, y * .33, 5)))
    al = math.exp(-((x - .55 * math.sin(y * .22) - 1.15) / .85) ** 2) * (1 if y < 0 else 0); h -= .20 * al
    d = max(abs(x) - LM / 2, -y, y - PR); h = h * min(1, max(0, d / 3)) if d > 0 else 0
    return h + (.38 * math.exp(-max(0, d) / .55) * (1 - al) if d > -.5 else 0)


def construire():
    random.seed(4); s = Lot("dehors"); B_ = s.boite
    # ─── neige au sol, maillage plus fin près de la maison
    def axe(a, b, fin0, fin1, p, g):
        v, x = [a], a
        while x < b: x += p if fin0 < x < fin1 else g; v.append(x)
        return v
    X, Y = axe(-22, 22, -6.5, 6.5, .22, .9), axe(-17, 34, -13, 1, .22, .9); bm = bmesh.new(); V = [[bm.verts.new((x, y, sol(x, y))) for y in Y] for x in X]
    for i in range(len(X) - 1):
        for j in range(len(Y) - 1): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
    s.bm(bm, "neige")
    # une seule ligne de pas : les tiens
    y, k = -13.5, 0
    while y < -1.6:
        x = 1.15 + .55 * math.sin(y * .22) + (.13 if k % 2 else -.13); z = sol(x, y); M = Matrix.Translation((x, y, z + .004)) @ Matrix.Rotation(random.uniform(-.15, .15), 4, "Z"); bm = bmesh.new(); P = [bm.verts.new((.058 * math.cos(a) * (1 if math.sin(a) > 0 else .82), .145 * math.sin(a), 0)) for a in [i / 14 * 2 * math.pi for i in range(14)]]; bm.faces.new(P); s.bm(bm, "trace", M=M); y += .56 + random.uniform(-.05, .05); k += 1
    # ─── corps de la maison
    l = LM / 2; fen = [(-2.45, 3.45, 1.0, 1.25, "sombre"), (1.75, 3.45, 1.15, 1.30, "allumee"), (-2.35, .95, 1.35, 1.45, "sombre")]; porte = (.62, 1.68, 2.3)
    def facade(trous):
        """Découpe la façade autour des ouvertures (bandes verticales)."""
        xs = sorted({-l, l, *[t[0] for t in trous], *[t[0] + t[2] for t in trous]})
        for a, b in zip(xs, xs[1:]):
            m = (a + b) / 2; z = 0
            for t in sorted([t for t in trous if t[0] <= m <= t[0] + t[2]], key=lambda t: t[1]): s.quad((a, 0, z), (b, 0, z), (b, 0, t[1]), (a, 0, t[1]), "bardage"); z = t[1] + t[3]
            s.quad((a, 0, z), (b, 0, z), (b, 0, HE), (a, 0, HE), "bardage")
    facade([(x, z, w, h) for x, z, w, h, _ in fen] + [(porte[0], 0, porte[1] - porte[0], porte[2])])
    bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in ((-l, 0, HE), (l, 0, HE), (0, 0, HF))]); s.bm(bm, "bardage")
    s.quad((-l, PR, 0), (-l, 0, 0), (-l, 0, HE), (-l, PR, HE), "bardage"); s.quad((l, 0, 0), (l, PR, 0), (l, PR, HE), (l, 0, HE), "bardage"); s.quad((l, PR, 0), (-l, PR, 0), (-l, PR, HE), (l, PR, HE), "bardage"); bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in ((l, PR, HE), (-l, PR, HE), (0, PR, HF))]); s.bm(bm, "bardage")
    for x in (-l, l): B_((x - .09, -.04, 0), (x + .09, .1, HE), "boiserie", .01)
    B_((-l, -.05, 2.72), (l, .02, 2.88), "boiserie", .01); B_((-l, -.05, 0), (l, .03, .34), "pierre", .015)
    for x, z, w, h, _ in fen:
        for p, q in (((x - .1, -.07, z - .1), (x, .05, z + h + .1)), ((x + w, -.07, z - .1), (x + w + .1, .05, z + h + .1)), ((x, -.07, z + h), (x + w, .05, z + h + .12)), ((x - .16, -.13, z - .1), (x + w + .16, .05, z))): B_(p, q, "boiserie", .008)
        B_((x + w / 2 - .02, .0, z), (x + w / 2 + .02, .04, z + h), "boiserie", .003); B_((x, .0, z + h * .55), (x + w, .04, z + h * .55 + .035), "boiserie", .003)
        for c in (-1, 1): xs = x - .13 - .42 if c < 0 else x + w + .13; B_((xs, -.06, z - .04), (xs + .42, -.02, z + h + .04), "volet", .008); [B_((xs + .05, -.075, z + .06 + k * .11), (xs + .37, -.055, z + .11 + k * .11), "volet", .004) for k in range(int((h - .08) / .11))]
        bourrelet(s, (x - .18, -.15, z - .005), (x + w + .18, .0, z + .11))
    # œil-de-bœuf du grenier
    for k in range(20):
        a, b = k / 20 * 2 * math.pi, (k + 1) / 20 * 2 * math.pi; s.prisme([(.38 * math.cos(a), -.06, 6.75 + .38 * math.sin(a)), (.38 * math.cos(b), -.06, 6.75 + .38 * math.sin(b)), (.27 * math.cos(b), -.06, 6.75 + .27 * math.sin(b)), (.27 * math.cos(a), -.06, 6.75 + .27 * math.sin(a))], (0, .07, 0), "boiserie")
    bm = bmesh.new(); bm.faces.new([bm.verts.new((.28 * math.cos(a), -.004, 6.75 + .28 * math.sin(a))) for a in [i / 24 * 2 * math.pi for i in range(24)]][::-1]); s.bm(bm, "nuit"); B_((-.27, -.03, 6.735), (.27, 0, 6.765), "boiserie", .002); B_((-.015, -.03, 6.48), (.015, 0, 7.02), "boiserie", .002)
    # ─── toit : bardeaux sombres, épaisse couche de neige qui déborde
    n_ = Vector((HF - HE, 0, l)).normalized()
    for c in (-1, 1):
        def t(u, e, y): p = Vector((c * (l + .42) * (1 - u), y, HF + .06 - (HF - HE) * (1 - u) * (l + .42) / l)); return p + Vector((c * n_.x, 0, n_.z)) * e
        P = [t(0, 0, -.55), t(1, 0, -.55), t(1, .10, -.55), t(0, .10, -.55)]; s.prisme([tuple(p) for p in P], (0, PR + 1.1, 0), "bardeau", .012)
        bm = bmesh.new(); nu, nv = 26, 30; G = []
        for i in range(nu + 1):
            u = i / nu; L_ = []
            for j in range(nv + 1):
                v = j / nv; yy = -.63 + v * (PR + 1.26); ep = .12 + .23 * min(1, u * 6, (1 - u) * 30 + .6, v * 14 + .25, (1 - v) * 14 + .25) ** .6 + .05 * noise.noise(Vector((u * 6, yy * .8, c))); L_.append(bm.verts.new(t(u * 1.0 - .012 + .012 * u, ep if 0 < i else .09, yy) + (Vector((0, 0, -.05 - .07 * abs(noise.noise(Vector((yy * 1.7, 2, c)))))) if i == 0 else Vector())))
            G.append(L_)
        for i in range(nu):
            for j in range(nv): q = (G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]); bm.faces.new(q if c > 0 else q[::-1])
        bas = [bm.verts.new(t(-.004, .085, -.6 + j / nv * (PR + 1.2))) for j in range(nv + 1)]
        for j in range(nv): q = (bas[j], G[0][j], G[0][j + 1], bas[j + 1]); bm.faces.new(q if c > 0 else q[::-1])
        for j, sg in ((0, 1), (nv, -1)):
            f = [bm.verts.new(t(i / nu, .085, -.6 if j == 0 else PR + .6)) for i in range(nu + 1)]
            for i in range(nu): q = (f[i], f[i + 1], G[i + 1][j], G[i][j]); bm.faces.new(q if (c * sg > 0) else q[::-1])
        s.bm(bm, "neige")
        B0, B1 = t(0, .0, -.58), t(1, .0, -.58); s.prisme([tuple(B0), tuple(B1), tuple(B1 + Vector((0, 0, -.24))), tuple(B0 + Vector((0, 0, -.24)))], (0, .06, 0), "boiserie")
        for k in range(26):
            yy = random.uniform(-.5, PR * .5); p = t(0, .05, yy); h = random.uniform(.07, .30); s.tour([(0, -h), (.004, -h * .7), (.012, -h * .25), (.019, 0)], p, "glace", 6)
    # cheminée
    B_((-2.35, 3.0, 5.8), (-1.65, 3.6, 9.2), "pierre", .02); B_((-2.42, 2.93, 9.12), (-1.58, 3.67, 9.28), "pierre", .02); bourrelet(s, (-2.42, 2.93, 9.27), (-1.58, 3.67, 9.45))
    # ─── porche
    px0, px1, py = .05, 2.25, -1.45
    B_((px0, py, 0), (px1, 0, .30), "bois", .012); B_((px0 + .25, py - .34, 0), (px1 - .25, py, .15), "bois", .012); bourrelet(s, (px0 + .25, py - .34, .145), (px1 - .25, py - .12, .21))
    for x in (px0 + .1, px1 - .1): B_((x - .055, py + .06, .3), (x + .055, py + .17, 2.62), "boiserie", .008); B_((x - .085, py + .03, .3), (x + .085, py + .2, .46), "boiserie", .008)
    B_((px0 - .06, py - .02, 2.60), (px1 + .06, py + .2, 2.76), "boiserie", .01); s.prisme([(px0 - .22, py - .20, 2.78), (px0 - .22, .02, 3.18), (px0 - .22, .02, 3.09), (px0 - .22, py - .20, 2.69)], (px1 - px0 + .44, 0, 0), "bardeau", .01)
    bm = bmesh.new(); G = [[None] * 13 for _ in range(19)]
    for i in range(19):
        for j in range(13):
            u, v = i / 18, j / 12; x = px0 - .27 + u * (px1 - px0 + .54); y = py - .27 + v * (0.27 - py); e = .06 + .20 * min(1, u * 12 + .1, (1 - u) * 12 + .1, v * 9 + .1) ** .6 + .035 * noise.noise(Vector((x * 2, y * 2, 9))); G[i][j] = bm.verts.new((x, y, 2.76 + (y - py + .2) / (.22 - py) * .40 + e))
    for i in range(18):
        for j in range(12): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    b = [bm.verts.new((G[i][0].co.x, py - .22, 2.72)) for i in range(19)]
    for i in range(18): bm.faces.new((b[i], b[i + 1], G[i + 1][0], G[i][0]))
    s.bm(bm, "neige")
    a, c, h = porte; B_((a - .11, -.06, .3), (a, .05, h + .11), "boiserie", .008); B_((c, -.06, .3), (c + .11, .05, h + .11), "boiserie", .008); B_((a, -.06, h), (c, .05, h + .11), "boiserie", .008); B_((a, .02, .3), (c, .06, 1.18), "porte", .006); B_((a, .02, 1.18), (a + .14, .06, h), "porte", .006); B_((c - .14, .02, 1.18), (c, .06, h), "porte", .006); B_((a + .14, .02, h - .13), (c - .14, .06, h), "porte", .006); B_(((a + c) / 2 - .014, .02, 1.18), ((a + c) / 2 + .014, .055, h - .13), "porte", .003)
    for z in (1.5, 1.83): B_((a + .14, .02, z - .012), (c - .14, .055, z + .012), "porte", .003)
    # ─── sapins, arbre nu, clôture, boîte aux lettres
    def sapin(x, y, h, g):
        r = random.Random(g); z0 = sol(x, y) - .1; s.tube([(x, y, z0), (x, y, z0 + h * .3)], h * .028, "ecorce", 8); n = 7
        for k in range(n):
            t = k / n; zb = z0 + h * (.12 + .80 * t); R_ = h * .25 * (1 - t) ** .82 + .05; H_ = h * .27 * (1 - t * .45); m = 26; bm = bmesh.new(); ap = bm.verts.new((x, y, zb + H_)); ex, mi = [], []
            for i in range(m):
                an = i / m * 2 * math.pi + k; q = (1.0 if i % 2 else .74) * r.uniform(.9, 1.08); ex.append(bm.verts.new((x + R_ * q * math.cos(an), y + R_ * q * math.sin(an), zb - R_ * .20 * (1 if i % 2 else .3)))); mi.append(bm.verts.new((x + R_ * .5 * math.cos(an), y + R_ * .5 * math.sin(an), zb + H_ * .42)))
            for i in range(m): j = (i + 1) % m; bm.faces.new((ex[i], ex[j], mi[j], mi[i])); bm.faces.new((mi[i], mi[j], ap))
            s.bm(bm, "sapin"); bm = bmesh.new(); ap = bm.verts.new((x, y, zb + H_ + .03)); a1, a2 = [], []
            for i in range(m):
                an = i / m * 2 * math.pi + k; q = r.uniform(.60, .93) if i % 2 else r.uniform(.42, .60); f = q; a2.append(bm.verts.new((x + R_ * f * math.cos(an), y + R_ * f * math.sin(an), zb + H_ * (1 - f) * .72 + .035 + R_ * .02))); a1.append(bm.verts.new((x + R_ * .36 * math.cos(an), y + R_ * .36 * math.sin(an), zb + H_ * .60 + .06)))
            for i in range(m): j = (i + 1) % m; bm.faces.new((a2[i], a2[j], a1[j], a1[i])); bm.faces.new((a1[i], a1[j], ap))
            s.bm(bm, "neige")
    for i, (x, y, h) in enumerate(((-7.2, 1.5, 7.2), (-9.6, 5, 9.4), (-6.2, 9.5, 8.6), (6.9, 3.2, 8.2), (9.4, 1.0, 6.4), (8.3, 8.5, 10), (-11.8, -.5, 6.6), (12.6, 4.5, 8.6), (-14.5, 8, 10), (15.5, 10, 11), (4.6, 12, 9.4), (-1.5, 13.5, 10.5), (-6.4, -8.6, 4.6), (7.4, -7.0, 5.2))): sapin(x, y, h, i)
    def branche(p, d, l_, r_, n, g):
        r = random.Random(g); P, q = [Vector(p)], Vector(d).normalized()
        for i in range(5): q = (q + Vector((r.uniform(-.24, .24), r.uniform(-.24, .24), r.uniform(-.06, .16)))).normalized(); P.append(P[-1] + q * l_ / 5)
        s.tube(P, [r_ * (1 - i / 5 * .55) for i in range(6)], "ecorce", 8 if r_ > .05 else 5)
        if n: [branche(P[2 + k % 4], q + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(.0, .7))), l_ * r.uniform(.5, .74), r_ * .5, n - 1, g * 7 + k) for k in range(4)]
    ax, ay = -3.75, -4.6; branche((ax, ay, sol(ax, ay) - .1), (.06, 0, 1), 3.4, .19, 3, 3); s.tube([(ax + .02, ay, 2.75), (ax + .75, ay - .05, 2.98), (ax + 1.55, ay - .08, 3.02), (ax + 2.2, ay - .02, 3.16)], [.10, .08, .065, .03], "ecorce", 8)
    for x in [-19 + k * 1.9 for k in range(21)]:
        if .0 < x < 2.6: continue
        y = -10.4; z = sol(x, y); B_((x - .05, y - .05, z - .1), (x + .05, y + .05, z + .95), "ecorce", .01); bourrelet(s, (x - .07, y - .07, z + .94), (x + .07, y + .07, z + 1.06))
        if not (-1.5 < x < 2.6): [B_((x, y - .02, z + h), (x + 1.9, y + .02, z + h + .07), "ecorce", .006) for h in (.38, .72)]
    x, y = 2.75, -10.2; z = sol(x, y); B_((x - .04, y - .04, z - .1), (x + .04, y + .04, z + 1.05), "ecorce", .006); B_((x - .12, y - .22, z + 1.05), (x + .12, y + .22, z + 1.30), "volet", .02); bourrelet(s, (x - .14, y - .24, z + 1.29), (x + .14, y + .24, z + 1.42))
    o = s.objet(32)
    def seul(nom, f): k = Lot(nom); f(k); return k.objet()
    for i, (x, z, w, h, q) in enumerate(fen): seul(f"fenetre_{i}", lambda k: k.quad((x, .03, z), (x + w, .03, z), (x + w, .03, z + h), (x, .03, z + h), "carreau_" + q, "plein"))
    seul("vitre_porte", lambda k: k.quad((a + .14, .045, 1.18), (c - .14, .045, 1.18), (c - .14, .045, h - .13), (a + .14, .045, h - .13), "carreau_porte", "plein"))
    def balancoire(k):
        for dx in (-.19, .19): k.tube([(dx, 0, 0), (dx, 0, -2.18)], .009, "corde", 6)
        k.boite((-.25, -.10, -2.22), (.25, .10, -2.18), "bois", .008); bourrelet(k, (-.24, -.09, -2.185), (.24, .09, -2.11))
    seul("balancoire", balancoire); bpy.data.objects["balancoire"].location = (ax + 1.5, ay - .08, 2.98)
    return o


def bourrelet(s, p, q):
    """Petit coussin de neige posé sur un rebord."""
    bm = bmesh.new(); p, q = Vector(p), Vector(q); n, m = max(4, int((q.x - p.x) / .09)), max(4, int((q.y - p.y) / .05)); G = []
    for i in range(n + 1):
        L_ = []
        for j in range(m + 1): u, v = i / n, j / m; e = (max(0, 1 - (2 * u - 1) ** 6) * max(0, 1 - (2 * v - 1) ** 4)) ** .5; L_.append(bm.verts.new((p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * v, p.z + (q.z - p.z) * e * (.86 + .22 * noise.noise(Vector((p.x * 3 + u * 5, p.y + v * 3, 1)))))))
        G.append(L_)
    for i in range(n):
        for j in range(m): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    s.bm(bm, "neige")


COULEURS = dict(neige="#dfe8f2", trace="#a9bbd2", bardage="#4a4d5c", boiserie="#b9b2a0", pierre="#5d5a5c", volet="#26443f", bardeau="#2f2c36", nuit="#0b0f1a", glace="#c8dcf0", bois="#5d3522", porte="#24463f", sapin="#1d3a38", ecorce="#3a2d2a", ciel="#16213a", carreau_sombre="#121a2c", carreau_allumee="#ffb45a", carreau_porte="#ffc98a", corde="#8d7a5c")


def eclairer():
    for n, c in COULEURS.items(): materiau_cycles(n, srgb(c))
    for n in [o.name for o in bpy.data.objects if o.name in ("vitre_porte", "balancoire") or o.name.startswith("fenetre")]:
        for v in ("visible_shadow", "visible_diffuse"): setattr(bpy.data.objects[n], v, False)
    def lum(nom, typ, pos, w, coul, rot=(0, 0, 0), **k):
        d = bpy.data.lights.new(nom, typ); d.energy = w; d.color = coul; o = bpy.data.objects.new(nom, d); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = rot
        for a, b in k.items(): setattr(d, a, b)
        return o
    av = (math.radians(90), 0, 0)
    chaud = [lum("f1", "AREA", (2.33, -.02, 4.1), 60, (1, .66, .32), av, shape="RECTANGLE", size=1.1, size_y=1.2), lum("p", "AREA", (1.15, -.01, 1.68), 26, (1, .72, .42), av, shape="RECTANGLE", size=.75, size_y=.95)]
    lune = [lum("lune", "SUN", (0, 0, 20), 1.15, (.62, .78, 1), (math.radians(52), math.radians(-34), 0), angle=.02), lum("nuit", "AREA", (0, 0, 30), 2600, (.45, .62, 1), (0, 0, 0), shape="DISK", size=40)]
    return dict(lampe=chaud, lune=lune, panneau=[])


if __name__ == "__main__":
    vider(); o = construire(); print("faces", len(o.data.polygons), "matériaux", [m.name for m in o.data.materials]); eclairer();
    apercu(sys.argv[-1] + "/ext.png", camera((-.35, -21, 1.35), (.05, 0, 5.0), 48), 360, 640, 24)
