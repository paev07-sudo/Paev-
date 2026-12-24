"""L'entrée des Vasseur. x = largeur, y = profondeur (porte d'entrée en 0, cuisine en 9,2), z = hauteur.

Vu depuis la porte : escalier à gauche, couloir à droite, papier peint à roseaux sous les marches,
et dans ce papier peint, une couture qui dessine une petite porte."""
import math, random, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import bpy
from mathutils import Matrix, Vector
from outils3d import *

L, P, H = 3.4, 9.2, 2.7                       # largeur, profondeur, hauteur
EX, EY0, PAS, N = 1.1, 2.4, 0.27, 15          # escalier : largeur, départ, giron, nombre de marches
ETAGE = 2.9; HM = ETAGE / N; EY1 = EY0 + (N - 1) * PAS
PORTE = (1.2, 2.3, 2.45)                      # x0, x1, haut
CACHE = (4.72, 5.40, 1.50)                    # la petite porte sous l'escalier : y0, y1, haut


def construire():
    random.seed(7)
    s = Lot("entree")
    Q = s.quad
    # ─── murs (papier peint), sol, plafond
    x0, x1, zt = PORTE
    def mur_y(y, a, b, z0, z1, mat, sens):      # plan y = cste
        q = ((a, y, z0), (b, y, z0), (b, y, z1), (a, y, z1)); Q(*(q if sens < 0 else q[::-1]), mat)
    def mur_x(x, a, b, z0, z1, mat, sens):
        q = ((x, a, z0), (x, b, z0), (x, b, z1), (x, a, z1)); Q(*(q if sens > 0 else q[::-1]), mat)
    mur_y(0, 0, x0, 0, H, "papier", 1); mur_y(0, x1, L, 0, H, "papier", 1); mur_y(0, x0, x1, zt, H, "papier", 1)
    mur_x(0, 0, P, 0, H, "papier", 1); mur_x(L, 0, P, 0, H, "papier", -1)
    kx0, kx1, kz = 1.75, 2.75, 2.1              # ouverture de la cuisine
    mur_y(P, 0, kx0, 0, H, "papier", -1); mur_y(P, kx1, L, 0, H, "papier", -1); mur_y(P, kx0, kx1, kz, H, "papier", -1)
    Q((0, 0, 0), (L, 0, 0), (L, P, 0), (0, P, 0), "parquet")
    for a, b, c, d in ((0, 0, L, EY0), (EX, EY0, L, EY1 + .02), (0, EY1 + .02, L, P)):
        Q((a, d, H), (c, d, H), (c, b, H), (a, b, H), "platre")
    # cage d'escalier au-dessus du plafond
    mur_x(0, EY0, 7.7, H, 5.3, "papier", 1); mur_y(EY0, 0, 1.5, ETAGE, 5.3, "papier", 1); mur_x(1.5, EY0, 7.7, ETAGE, 5.3, "papier", -1)
    fx0, fx1, fz0, fz1 = 0.22, 0.98, 3.75, 4.95  # fenêtre du palier
    mur_y(7.7, 0, fx0, ETAGE, 5.3, "papier", -1); mur_y(7.7, fx1, 1.5, ETAGE, 5.3, "papier", -1); mur_y(7.7, fx0, fx1, ETAGE, fz0, "papier", -1); mur_y(7.7, fx0, fx1, fz1, 5.3, "papier", -1)
    Q((0, 7.7, 5.3), (1.5, 7.7, 5.3), (1.5, EY0, 5.3), (0, EY0, 5.3), "platre")
    s.boite((0, EY1, H - .02), (1.5, 7.7, ETAGE), "bois", .008)
    s.boite((EX, EY0 - .1, H - .02), (1.5, EY1 + .1, ETAGE), "boiserie", .01); s.boite((0, EY0 - .1, H - .02), (EX + .02, EY0, ETAGE), "boiserie", .01)
    # cuisine, au bout : une boîte sombre et une fenêtre bleue
    for q, m in ((((0.6, P, 0), (3.4, P, 0), (3.4, P + 2.6, 0), (0.6, P + 2.6, 0)), "carrelage"), (((0.6, P + 2.6, 0), (3.4, P + 2.6, 0), (3.4, P + 2.6, 2.5), (0.6, P + 2.6, 2.5)), "platre"),
                 (((0.6, P, 0), (0.6, P + 2.6, 0), (0.6, P + 2.6, 2.5), (0.6, P, 2.5)), "platre"), (((3.4, P + 2.6, 0), (3.4, P, 0), (3.4, P, 2.5), (3.4, P + 2.6, 2.5)), "platre"),
                 (((0.6, P + 2.6, 2.5), (3.4, P + 2.6, 2.5), (3.4, P, 2.5), (0.6, P, 2.5)), "platre")):
        Q(*q, m)
    s.boite((0.7, P + 1.9, 0), (3.3, P + 2.55, 0.9), "boiserie", .01); s.boite((0.66, P + 1.86, 0.9), (3.34, P + 2.6, 0.95), "bois", .008)
    for k in range(3): s.boite((2.0 + k * .16, P + 1.5, .45), (2.03 + k * .16, P + 1.53, 1.05), "bois", .004)

    # ─── boiseries basses, plinthes, cimaises, corniches
    HB = 0.95
    def lambris(axe, c, a, b, sens):
        """Panneaux moulurés le long d'un mur. axe 'x' : mur x=c, longueur selon y."""
        e = 0.016 * sens
        def bx(u0, z0, u1, z1, ep, mat="boiserie", bi=.004):
            if axe == "x": s.boite((min(c, c + ep), u0, z0), (max(c, c + ep), u1, z1), mat, bi)
            else: s.boite((u0, min(c, c + ep), z0), (u1, max(c, c + ep), z1), mat, bi)
        bx(a, 0, b, HB, e, bi=0); bx(a, 0, b, .15, e * 2.1, bi=.006); bx(a, .15, b, .175, e * 1.6, bi=.004); bx(a, HB - .02, b, HB + .03, e * 2.6, bi=.008); bx(a, HB - .055, b, HB - .02, e * 1.7, bi=.005)
        n = max(1, round((b - a) / .62)); w = (b - a) / n
        for i in range(n):
            u0, u1 = a + i * w + .07, a + (i + 1) * w - .07
            if u1 - u0 < .12: continue
            for (p, q, r, t) in ((u0, .26, u1, .285), (u0, .815, u1, .84), (u0, .285, u0 + .025, .815), (u1 - .025, .285, u1, .815)): bx(p, q, r, t, e * 1.9, bi=.005)
    lambris("y", 0, .03, x0 - .1, 1); lambris("y", 0, x1 + .1, L - .03, 1)
    lambris("x", 0, .03, EY0 - .02, 1); lambris("x", L, .03, 4.72, -1); lambris("x", L, 5.88, P - .02, -1)
    lambris("y", P, EX + .02, kx0 - .09, -1); lambris("y", P, kx1 + .09, L - .02, -1)
    def corniche(axe, c, a, b, sens, z=H):
        for ep, h0, h1 in ((.035, .09, 0), (.06, .055, 0), (.085, .025, 0)):
            if axe == "x": s.boite((min(c, c + ep * sens), a, z - h0), (max(c, c + ep * sens), b, z - h1), "boiserie", .006)
            else: s.boite((a, min(c, c + ep * sens), z - h0), (b, max(c, c + ep * sens), z - h1), "boiserie", .006)
    corniche("y", 0, 0, L, 1); corniche("x", 0, 0, EY0 - .1, 1); corniche("x", L, 0, P, -1); corniche("y", P, 0, L, -1)

    # ─── porte d'entrée vitrée
    def cadre(a, b, haut, y, mat="porte", ep=.1, sail=.05, sens=1):
        for u in (a - ep, b):
            s.boite((u, y - .02 * sens, .17), (u + ep, y + sail * sens, haut), mat, .01); s.boite((u - .006, y - .02 * sens, 0), (u + ep + .006, y + (sail + .012) * sens, .17), mat, .008); s.boite((u - .006, y - .02 * sens, haut), (u + ep + .006, y + (sail + .012) * sens, haut + ep + .006), mat, .01)
            s.tour([(0, 0), (.034, 0), (.034, .008), (.02, .003), (.014, .009), (0, .01)], (u + ep / 2, y + (sail + .012) * sens, haut + ep / 2), mat, 20, "y")
        s.boite((a, y - .02 * sens, haut), (b, y + sail * sens, haut + ep), mat, .01)
    cadre(x0, x1, zt, 0, "boiserie")
    hp = 2.08
    s.boite((x0, -.06, hp), (x1, .02, hp + .06), "porte", .008)
    xm = (x0 + x1) / 2
    for k in range(1, 3): s.boite((x0 + k * (x1 - x0) / 3 - .012, -.05, hp + .06), (x0 + k * (x1 - x0) / 3 + .012, 0, zt), "porte", .004)
    a, b = x0 + .01, x1 - .01                     # vantail
    s.boite((a, -.05, .01), (a + .13, 0, hp), "porte", .006); s.boite((b - .13, -.05, .01), (b, 0, hp), "porte", .006)
    for u, v in ((.01, .22), (.78, .92), (hp - .13, hp)): s.boite((a + .13, -.05, u), (b - .13, 0, v), "porte", .006)
    s.boite((a + .12, -.045, .2), (b - .12, -.015, .8), "porte", .003); s.boite((a + .19, -.05, .28), (b - .19, -.004, .72), "porte", .012)
    s.boite((xm - .014, -.045, .92), (xm + .014, -.008, hp - .13), "porte", .004)
    for z in (1.27, 1.61): s.boite((a + .12, -.045, z - .014), (b - .12, -.008, z + .014), "porte", .004)
    # poignée, serrure, boîte aux lettres (à gauche quand on regarde la porte = x1)
    s.tour([(.0, 0), (.032, 0), (.032, .008), (.012, .014), (.012, .05), (.026, .056), (.03, .07), (.024, .085), (0, .09)], (b - .065, 0, 1.03), "laiton", 18, "y")
    s.boite((b - .085, -.002, .84), (b - .045, .006, 1.12), "laiton", .004); s.boite((xm - .13, -.002, .5), (xm + .13, .01, .56), "laiton", .004)

    # ─── escalier
    for i in range(N - 1):
        y, z = EY0 + i * PAS, (i + 1) * HM
        s.boite((0, y, z - HM), (EX - .03, y + .02, z - .03), "boiserie", .002)
        s.boite((0, y - .025, z - .035), (EX - .02, y + PAS + .02, z), "bois", .01)
        s.boite((.2, y - .031, z - .036), (.86, y + PAS + .01, z + .006), "tapis_marche", .006); s.boite((.2, y + .012, z - HM), (.86, y + .026, z - .03), "tapis_marche", .003)
        s.tube([(.14, y + .03, z - HM + .012), (.92, y + .03, z - HM + .012)], .006, "laiton", 8)
    s.boite((0, EY1, ETAGE - HM), (EX - .03, EY1 + .02, ETAGE - .03), "boiserie", .002); s.boite((0, EY1 - .025, ETAGE - .035), (1.5, EY1 + .2, ETAGE + .001), "bois", .01)
    # limon et mur sous l'escalier
    pente = HM / PAS
    zl = lambda y: (y - EY0) * pente
    s.prisme([(EX - .03, EY0 - .03, .0), (EX - .03, EY0 - .03, zl(EY0) + .26), (EX - .03, EY1 + .02, zl(EY1) + .30), (EX - .03, EY1 + .02, zl(EY1) - .06), (EX - .03, EY0 + .30, 0)], (.05, 0, 0), "boiserie", .006)
    yb = EY0 + .30
    def ym(y): return max(0, zl(y) - .10)
    c0, c1, ch = CACHE; X = EX - .005
    def tri(poly): 
        bm = bmesh.new(); V = [bm.verts.new((X, y, z)) for y, z in poly]; bm.faces.new(V); s.bm(bm, "papier_cache")
    import bmesh
    tri([(yb, 0), (c0, 0), (c0, ym(c0)), (yb, 0.001)]); tri([(c1, 0), (EY1, 0), (EY1, ym(EY1)), (c1, ym(c1))]); tri([(c0, ch), (c1, ch), (c1, ym(c1)), (c0, ym(c0))])
    # la petite porte : 6 mm en retrait, un jour de 5 mm autour, invisible de face, visible en lumière rasante
    j = .005
    s.boite((X - .03, c0 + j, 0), (X - .003, c1 - j, ch - j), "papier_cache", .003)
    s.boite((X - .06, c0 - .02, -.0), (X - .04, c1 + .02, ch + .02), "noir", 0)
    s.boite((X, yb + .2, 0), (X + .022, c0, .13), "boiserie", .005); s.boite((X, c1, 0), (X + .022, EY1 + .02, .13), "boiserie", .005); s.boite((X - .004, c0 + j, 0), (X + .018, c1 - j, .125), "boiserie", .005)
    Q((X, EY1, 0), (X, P, 0), (X, P, H), (X, EY1, H), "papier")
    s.boite((X, EY1 + .02, 0), (X + .022, P, .13), "boiserie", .005)
    # rampe : poteaux, balustres tournés, main courante
    def poteau(y, z, h=1.12):
        s.boite((EX - .055, y - .045, z), (EX + .035, y + .045, z + h * .33), "bois", .008); s.tour([(.036, 0), (.044, .02), (.03, .05), (.034, .2), (.026, .36), (.04, .38), (.044, .41)], (EX - .01, y, z + h * .33), "bois", 16)
        s.boite((EX - .055, y - .045, z + h * .33 + .41), (EX + .035, y + .045, z + h), "bois", .008); s.tour([(.03, 0), (.05, .012), (.03, .03), (.048, .055), (.056, .085), (.045, .118), (.02, .134), (0, .138)], (EX - .01, y, z + h), "bois", 20)
    poteau(EY0 - .08, 0); poteau(EY1 + .06, ETAGE)
    for i in range(N - 1):
        for k in (0.25, 0.75):
            y = EY0 + (i + k) * PAS; z = (i + 1) * HM; h = zl(y) + HM + .84 - z
            s.tour([(.014, 0), (.014, .08), (.02, .1), (.012, .13), (.019, h * .45), (.012, h * .7), (.018, h * .74), (.012, h * .78), (.012, h)], (EX - .01, y, z), "boiserie", 10)
    s.tube([(EX - .01, EY0 - .08, HM + .82), (EX - .01, EY0 + .06, zl(EY0) + HM + .89), (EX - .01, EY1 - .02, zl(EY1) + HM + .84), (EX - .01, EY1 + .06, ETAGE + 1.02)], [.03, .031, .031, .03], "bois", 14)
    s.boite((EX - .04, EY1 + .06, ETAGE + .98), (1.5, EY1 + .1, ETAGE + 1.04), "bois", .01)
    for k in range(3): s.tour([(.014, 0), (.014, .08), (.02, .1), (.012, .13), (.019, .45), (.012, .7), (.012, 1.0)], (EX + .1 + k * .11, EY1 + .08, ETAGE), "boiserie", 10)
    # fenêtre du palier
    for (p, q) in (((fx0 - .06, 7.64, fz0 - .06), (fx0, 7.72, fz1 + .06)), ((fx1, 7.64, fz0 - .06), (fx1 + .06, 7.72, fz1 + .06)), ((fx0 - .06, 7.64, fz1), (fx1 + .06, 7.72, fz1 + .06)), ((fx0 - .1, 7.58, fz0 - .06), (fx1 + .1, 7.72, fz0)),
                   ((.588, 7.68, fz0), (.612, 7.72, fz1)), ((fx0, 7.68, 4.34), (fx1, 7.72, 4.366))): s.boite(p, q, "boiserie", .006)

    # ─── tapis de couloir
    s.boite((1.72, 1.15, 0), (2.68, 7.9, .012), "tapis", .005, uv=lambda c, n: ((c.x - 1.72) / .96, (c.y - 1.15) / 6.75))
    # ─── porte du salon (mur de droite) et chambranle de la cuisine
    y0, y1 = 4.85, 5.75
    for p, q in (((L - .05, y0 - .1, 0), (L + .01, y0, 2.1)), ((L - .05, y1, 0), (L + .01, y1 + .1, 2.1)), ((L - .058, y0 - .11, 2.1), (L + .01, y1 + .11, 2.21))): s.boite(p, q, "boiserie", .01)
    s.boite((L - .03, y0, .01), (L, y1, 2.1), "porte", .003)
    for z0_, z1_ in ((.18, .78), (.95, 1.45), (1.56, 1.96)):
        for ya, yb_ in ((y0 + .12, (y0 + y1) / 2 - .05), ((y0 + y1) / 2 + .05, y1 - .12)): s.boite((L - .043, ya, z0_), (L - .02, yb_, z1_), "porte", .012)
    s.tube([(L - .03, y0 + .07, 1.02), (L - .075, y0 + .07, 1.02)], .011, "laiton", 10); s.tour([(0, -.03), (.018, -.025), (.028, 0), (.018, .025), (0, .03)], (L - .085, y0 + .07, 1.02), "laiton", 16)
    s.boite((kx0 - .09, P - .04, 0), (kx0, P + .02, kz), "boiserie", .008); s.boite((kx1, P - .04, 0), (kx1 + .09, P + .02, kz), "boiserie", .008); s.boite((kx0 - .1, P - .048, kz), (kx1 + .1, P + .02, kz + .1), "boiserie", .008)

    # ─── meubles et objets
    # console (mur de droite)
    cx0, cx1, cy0, cy1 = L - .37, L - .03, 1.0, 2.05
    s.boite((cx0 - .015, cy0 - .02, .80), (cx1, cy1 + .02, .835), "bois", .01); s.boite((cx0 + .02, cy0 + .03, .66), (cx1, cy1 - .03, .80), "bois", .005)
    for y in (cy0 + .05, cy1 - .05):
        for x in (cx0 + .04, cx1 - .04): s.tour([(.012, 0), (.016, .1), (.022, .45), (.026, .62), (.03, .66)], (x, y, 0), "bois", 12)
    s.boite((cx0 + .012, cy0 + .36, .69), (cx0 + .024, cy1 - .36, .77), "bois", .004); s.tour([(0, 0), (.012, .004), (.014, .014), (0, .02)], (cx0 + .012, (cy0 + cy1) / 2, .73), "laiton", 12, "x")
    s.tour([(.04, 0), (.05, .006), (.075, .03), (.1, .06), (.095, .062), (.07, .034), (0, .02)], (L - .2, 1.25, .835), "ceramique", 24)
    s.boite((L - .21, 1.24, .87), (L - .15, 1.262, .876), "laiton", .002, M=None)
    # le cadre retourné face contre la console : la photo qu'on ne veut plus voir
    M = Matrix.Translation((L - .2, 1.72, .847)) @ Matrix.Rotation(math.radians(12), 4, "Z")
    s.boite((-.1, -.13, -.01), (.1, .13, .01), "bois", .004, M=M); s.boite((-.085, -.115, .009), (.085, .115, .012), "carton", .002, M=M)
    # petit bateau en bois
    M = Matrix.Translation((L - .2, 1.5, .875)) @ Matrix.Rotation(math.radians(-25), 4, "Z")
    s.prisme([M @ Vector(p) for p in ((-.09, -.028, -.03), (.06, -.028, -.03), (.1, 0, -.03), (.06, .028, -.03), (-.09, .028, -.03))], (0, 0, .035), "bois", .004)
    s.tube([M @ Vector((0, 0, 0)), M @ Vector((0, 0, .16))], .004, "bois", 8); s.prisme([M @ Vector(p) for p in ((-.055, -.001, .03), (.0, -.001, .155), (.002, -.001, .03))], (0, .003, 0), "toile"); s.prisme([M @ Vector(p) for p in ((.012, -.001, .03), (.01, -.001, .13), (.075, -.001, .03))], (0, .003, 0), "toile")
    # cadres : le mur garde la trace de ceux qu'on a retirés
    def cad(axe, c, u, z, w, h, img, sens, inc=0.0):
        R = Matrix.Rotation(math.radians(inc), 4, "X" if axe == "x" else "Y"); T = Matrix.Translation((c, u, z) if axe == "x" else (u, c, z)) @ R
        def bx(u0, z0, u1, z1, e0, e1, m, bi=.004):
            if axe == "x": s.boite((min(e0 * sens, e1 * sens), u0, z0), (max(e0 * sens, e1 * sens), u1, z1), m, bi, M=T)
            else: s.boite((u0, min(e0 * sens, e1 * sens), z0), (u1, max(e0 * sens, e1 * sens), z1), m, bi, M=T)
        b = .028
        for (p, q, r, t) in ((-w / 2, -h / 2, w / 2, -h / 2 + b), (-w / 2, h / 2 - b, w / 2, h / 2), (-w / 2, -h / 2, -w / 2 + b, h / 2), (w / 2 - b, -h / 2, w / 2, h / 2)): bx(p, q, r, t, 0, .024, "cadre", .006)
        e = .009 * sens; k, l = img; f = lambda co, n: None
        pts = [(-w / 2 + b, -h / 2 + b), (w / 2 - b, -h / 2 + b), (w / 2 - b, h / 2 - b), (-w / 2 + b, h / 2 - b)]; uvs = [(k / 4, l / 2), ((k + 1) / 4, l / 2), ((k + 1) / 4, (l + 1) / 2), (k / 4, (l + 1) / 2)]
        flip = (axe == "x" and sens > 0) or (axe == "y" and sens < 0)
        P3 = [T @ (Vector((e, u_, z_)) if axe == "x" else Vector((u_, e, z_))) for u_, z_ in pts]
        if not flip: uvs = [uvs[1], uvs[0], uvs[3], uvs[2]]
        bm = bmesh.new(); V = [bm.verts.new(p) for p in P3]; fa = bm.faces.new(V if flip else V[::-1]); co = {tuple(round(x, 5) for x in p): t for p, t in zip(P3, uvs)}
        s.bm(bm, "images", lambda c_, n: co[tuple(round(x, 5) for x in c_)])
    cad("x", L, 1.16, 1.62, .30, .40, (0, 1), -1, 1.2); cad("x", L, 1.9, 1.62, .30, .40, (1, 1), -1)
    cad("x", L, 3.0, 1.68, .44, .56, (2, 1), -1); cad("x", L, 3.75, 1.6, .26, .34, (3, 1), -1, -2.5); cad("x", L, 6.6, 1.65, .5, .4, (0, 0), -1); cad("x", L, 7.5, 1.6, .28, .36, (1, 0), -1, 3)
    cad("x", 0, 3.3, 2.2, .3, .38, (2, 0), 1); cad("x", 0, 4.3, 3.0, .3, .38, (3, 0), 1, 2)
    s.boite((L - .0015, 1.40, 1.42), (L, 1.66, 1.80), "papier_clair", 0); s.tube([(L, 1.53, 1.80), (L - .018, 1.53, 1.803)], .0022, "laiton", 6)
    # patère, manteaux, banc, bottes
    s.boite((0, .55, 1.64), (.022, 1.95, 1.76), "bois", .006); s.boite((0, .5, 1.78), (.2, 2.0, 1.805), "bois", .006)
    for y in (.7, .98, 1.26, 1.54, 1.80): s.tube([(.02, y, 1.7), (.07, y, 1.69), (.085, y, 1.71), (.085, y, 1.735)], .007, "laiton", 8)
    def manteau(y, l, h, mat, ep=.1, g=0):
        """Tombé de tissu : plis verticaux qui s'ouvrent vers le bas, deux manches, un col, des boutons."""
        bm = bmesh.new(); an = []; n = 44
        for i in range(19):
            t = i / 18; z = 1.70 - t * h; w = l * (.30 + .52 * min(1, t * 3.4) ** .55 + .22 * t); e = ep * (.5 + .8 * min(1, t * 2.6)); an_ = []
            for k in range(n):
                a = 2 * math.pi * k / n; pli = 1 + (.11 * math.sin(a * 6 + g * 3 + t) + .05 * math.sin(a * 11 + g)) * min(1, t * 2)
                an_.append(bm.verts.new((.03 + e * (.5 + .5 * math.cos(a) * pli), y + w / 2 * math.sin(a) * (1 + .04 * math.sin(3 * a + t * 4)), z + .014 * math.sin(a * 5 + g) * t)))
            an.append(an_)
        for A, B in zip(an, an[1:]):
            for k in range(n): bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]))
        bm.faces.new(an[0]); bm.faces.new(an[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); s.bm(bm, mat)
        for c in (-1, 1): s.tube([(.09, y + c * l * .33, 1.60), (.12, y + c * l * .47, 1.44), (.115, y + c * l * .52, 1.60 - h * .46), (.13, y + c * l * .50, 1.60 - h * .66)], [l * .10, l * .135, l * .125, l * .12], mat, 14)
        s.tube([(.05, y - l * .17, 1.665), (.115, y - l * .12, 1.655), (.135, y, 1.60), (.115, y + l * .12, 1.655), (.05, y + l * .17, 1.665)], [.02, .028, .022, .028, .02], mat, 10)
        for k in range(4): s.tour([(0, 0), (.011, .001), (.011, .005), (0, .006)], (.03 + ep * 1.3 + .002, y + .012, 1.50 - k * h * .16), "noir", 12, "x")
    manteau(.72, .40, 1.02, "manteau_a"); manteau(1.0, .36, .92, "manteau_b", .09, 1); manteau(1.55, .25, .52, "manteau_c", .08, 2)
    s.boite((.02, .5, .42), (.36, 2.0, .46), "bois", .01)
    for y in (.56, 1.94):
        s.boite((.04, y - .02, 0), (.34, y + .02, .42), "bois", .008)
    s.boite((.05, .56, .12), (.33, 1.94, .14), "bois", .005)
    def botte(x, y, k, mat, rot=0):
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, "Z") @ Matrix.Scale(k, 4)
        for dy in (-.055, .055):
            s.boite((-.05, dy - .042, 0), (.17, dy + .042, .025), "noir", .01, M=M); s.boite((-.045, dy - .038, .02), (.16, dy + .038, .10), mat, .03, 3, M=M); s.boite((-.045, dy - .04, .06), (.05, dy + .04, .27), mat, .025, 3, M=M)
    botte(.16, .74, 1.0, "manteau_b"); botte(.15, 1.05, .92, "manteau_a", .1); botte(.15, 1.36, .62, "manteau_c", -.08); botte(.15, 1.68, .60, "poussiere", .05)
    # porte-parapluies
    s.tour([(.1, 0), (.105, .02), (.095, .05), (.11, .5), (.118, .52), (.105, .525), (.09, .06), (0, .05)], (L - .22, .3, 0), "ceramique", 24)
    for dx, dy, h in ((.03, .02, .92), (-.035, -.02, .86)): s.tube([(L - .22 + dx, .3 + dy, .08), (L - .22 + dx * 2, .3 + dy * 2, h - .1), (L - .22 + dx * 2.1, .3 + dy * 2.1, h), (L - .22 + dx * 2.1 + .03, .3 + dy * 2.1, h + .04), (L - .22 + dx * 2.1 + .055, .3 + dy * 2.1, h)], [.02, .024, .009, .009, .009], "noir", 10)
    # rosace, chaîne de la suspension
    s.tour([(.0, 0), (.24, 0), (.23, -.012), (.17, -.02), (.16, -.034), (.07, -.045), (.03, -.07), (0, -.07)][::-1], (2.2, 1.6, H), "platre", 32)
    s.tube([(2.2, 1.6, H - .06), (2.2, 1.6, 2.33)], .006, "laiton", 8); s.tour([(0, .06), (.03, .055), (.06, .02), (.07, 0), (0, 0)][::-1], (2.2, 1.6, 2.27), "laiton", 20)
    o = s.objet()

    # ─── pièces lumineuses ou animées, séparées du décor fixe
    def seul(nom, f):
        k = Lot(nom); f(k); return k.objet()
    seul("globe", lambda k: k.tour([(.05, .1), (.1, .075), (.13, .02), (.135, -.03), (.115, -.09), (.07, -.13), (0, -.145)][::-1], (2.2, 1.6, 2.19), "globe", 32))
    def vitres(k):
        f = lambda c, n: ((c.x - x0) / (x1 - x0), c.z / zt)
        k.quad((b - .12, -.03, .9), (a + .12, -.03, .9), (a + .12, -.03, hp - .1), (b - .12, -.03, hp - .1), "vitre", f); k.quad((x1, -.03, hp), (x0, -.03, hp), (x0, -.03, zt), (x1, -.03, zt), "vitre", f)
    seul("vitres", vitres)
    seul("fenetre_palier", lambda k: k.quad((fx0, 7.71, fz0), (fx1, 7.71, fz0), (fx1, 7.71, fz1), (fx0, 7.71, fz1), "vitre_lune", lambda c, n: ((c.x - fx0) / (fx1 - fx0), (c.z - fz0) / (fz1 - fz0))))
    seul("fenetre_cuisine", lambda k: k.quad((1.2, P + 2.59, 1.15), (2.6, P + 2.59, 1.15), (2.6, P + 2.59, 1.95), (1.2, P + 2.59, 1.95), "vitre_lune", lambda c, n: ((c.x - 1.2) / 1.4, (c.z - 1.15) / .8)))
    px, pz = .76, 1.40                             # le panneau
    seul("panneau_boitier", lambda k: k.boite((px - .125, 0, pz - .165), (px + .125, .022, pz + .165), "plastique", .016, 4))
    seul("panneau_ecran", lambda k: k.quad((px + .105, .0232, pz - .145), (px - .105, .0232, pz - .145), (px - .105, .0232, pz + .145), (px + .105, .0232, pz + .145), "ecran", "plein"))
    return o


COULEURS = dict(papier="#3b5a5c", papier_cache="#3b5a5c", papier_clair="#6d8a86", parquet="#6b4128", platre="#b9b3a4", boiserie="#c9bea4", bois="#5d3522", porte="#24463f", laiton="#b88a3c", tapis="#7c2430", tapis_marche="#7c2430",
                carrelage="#8d8f8a", noir="#0b0c10", ceramique="#d9d3c4", carton="#9a7a52", toile="#e8dfc8", cadre="#3a2417", images="#7d7768", manteau_a="#3a3f4e", manteau_b="#6a4a32", manteau_c="#b0383a", poussiere="#6f6b66", plastique="#e6e8ea",
                globe="#ffd9a0", vitre="#9fc0ea", vitre_lune="#8fb4e8", ecran="#7fe3e0")


def eclairer(lampe=1.0, lune=1.0, panneau=1.0):
    for n, c in COULEURS.items(): materiau_cycles(n, srgb(c), emission={"globe": 0, "vitre": 0, "vitre_lune": 0, "ecran": 0}.get(n, 0))
    def lum(nom, typ, pos, w, coul, **k):
        d = bpy.data.lights.new(nom, typ); d.energy = w; d.color = coul; o = bpy.data.objects.new(nom, d); bpy.context.collection.objects.link(o); o.location = pos
        for a, b in k.items(): setattr(d, a, b) if hasattr(d, a) else setattr(o, a, b)
        return o
    G = {"lampe": [], "lune": [], "panneau": []}
    for n in ("globe", "vitres", "fenetre_palier", "fenetre_cuisine", "panneau_ecran", "panneau_boitier"):    # ne doivent pas masquer leur propre lumière
        for v in ("visible_shadow", "visible_diffuse"): setattr(bpy.data.objects[n], v, False)
    if lampe: G["lampe"].append(lum("lampe", "POINT", (2.2, 1.6, 2.17), 55 * lampe, (1, .72, .42), shadow_soft_size=.12))
    if lune:
        a = lum("lune_porte", "AREA", (1.75, .03, 1.66), 26 * lune, (.55, .74, 1), shape="RECTANGLE", size=.86, size_y=1.5); a.rotation_euler = (math.radians(90), 0, 0)
        b = lum("lune_palier", "AREA", (.6, 7.62, 4.35), 34 * lune, (.55, .74, 1), shape="RECTANGLE", size=.74, size_y=1.18); b.rotation_euler = (math.radians(-90), 0, 0)
        c = lum("lune_cuisine", "AREA", (1.9, P + 2.5, 1.55), 20 * lune, (.55, .74, 1), shape="RECTANGLE", size=1.3, size_y=.75); c.rotation_euler = (math.radians(-90), 0, 0)
        G["lune"] += [a, b, c]
    if panneau:
        d = lum("lum_panneau", "AREA", (.76, .05, 1.40), 3.2 * panneau, (.6, .95, 1), shape="RECTANGLE", size=.2, size_y=.28); d.rotation_euler = (math.radians(90), 0, 0); G["panneau"].append(d)
    return G


if __name__ == "__main__":
    vider(); o = construire(); print("sommets", len(o.data.vertices), "faces", len(o.data.polygons), "matériaux", len(o.data.materials))
    eclairer(); sortie = sys.argv[-1]
    apercu(sortie + "/ap_a.png", camera((1.55, .55, 1.5), (1.05, 6.3, 1.75), 66)); apercu(sortie + "/ap_b.png", camera((2.2, 1.2, 1.55), (2.15, 9, 1.2), 62)); apercu(sortie + "/ap_c.png", camera((1.2, 1.9, 1.45), (1.15, 0, 1.4), 66)); apercu(sortie + "/ap_d.png", camera((2.5, 2.6, 1.5), (1.1, 5.0, .9), 66))
