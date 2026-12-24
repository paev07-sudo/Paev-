"""Petite boîte à outils de modélisation : tout est construit par code, donc reproductible et modifiable."""
import math, random
import bmesh, bpy
import numpy as np
from mathutils import Matrix, Vector


def vider():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"


class Lot:
    """Accumule des pièces dans un seul maillage : positions, matériaux, UV en mètres."""

    def __init__(s, nom):
        s.nom, s.v, s.f, s.m, s.uv, s.mats = nom, [], [], [], [], []

    def mat(s, nom):
        if nom not in s.mats: s.mats.append(nom)
        return s.mats.index(nom)

    def bm(s, bm, mat, uv=None, M=None, echelle=1.0):
        """uv=None : projection cubique en mètres. uv=fonction(co, normale) : personnalisée."""
        if M is not None: bm.transform(M)
        bm.normal_update()
        base, k = len(s.v), s.mat(mat)
        bm.verts.index_update()
        s.v += [tuple(v.co) for v in bm.verts]
        for f in bm.faces:
            n = f.normal
            s.f.append([base + v.index for v in f.verts]); s.m.append(k)
            for v in f.verts:
                c = v.co
                if uv: s.uv.append(uv(c, n)); continue
                a = max(range(3), key=lambda i: abs(n[i]))
                u = (c.y, c.z) if a == 0 else (c.x, c.z) if a == 1 else (c.x, c.y)
                s.uv.append((u[0] * echelle, u[1] * echelle))
        bm.free()

    def boite(s, p, q, mat, biseau=0.004, seg=2, M=None, uv=None, echelle=1.0):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        p, q = Vector(p), Vector(q); t = q - p
        bm.transform(Matrix.Translation((p + q) / 2) @ Matrix.Diagonal((abs(t.x), abs(t.y), abs(t.z), 1)))
        if biseau: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(biseau, 0.45 * min(abs(t.x), abs(t.y), abs(t.z))), segments=seg, profile=0.5, affect="EDGES")
        s.bm(bm, mat, uv, M, echelle)

    def quad(s, a, b, c, d, mat, uv=None):
        """a b c d dans le sens trigonométrique vu de l'intérieur de la pièce."""
        bm = bmesh.new(); V = [bm.verts.new(x) for x in (a, b, c, d)]; bm.faces.new(V)
        if uv == "plein":
            coin = {tuple(round(x, 5) for x in p): t for p, t in zip((a, b, c, d), ((0, 0), (1, 0), (1, 1), (0, 1)))}
            s.bm(bm, mat, lambda co, n: coin[tuple(round(x, 5) for x in co)])
        else: s.bm(bm, mat, uv)

    def tour(s, profil, centre, mat, n=20, axe="z", uv=None):
        """Pièce tournée : profil = [(rayon, hauteur), …]"""
        bm = bmesh.new(); an = []
        for r, h in profil:
            an.append([bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), h)) for i in range(n)] if r > 1e-5 else [bm.verts.new((0, 0, h))])
        for A, B in zip(an, an[1:]):
            for i in range(n):
                j = (i + 1) % n
                L = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]
                L = [v for k, v in enumerate(L) if v not in L[:k]]
                if len(L) > 2: bm.faces.new(L)
        for A, sens in ((an[0], -1), (an[-1], 1)):
            if len(A) > 1: bm.faces.new(A[::sens])
        R = {"z": Matrix.Identity(4), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "y": Matrix.Rotation(-math.pi / 2, 4, "X")}[axe]
        s.bm(bm, mat, uv, Matrix.Translation(centre) @ R)

    def tube(s, pts, r, mat, n=10, bouts=True):
        """Tube le long d'une ligne. r : nombre ou liste."""
        pts = [Vector(p) for p in pts]; R = r if isinstance(r, (list, tuple)) else [r] * len(pts)
        bm = bmesh.new(); an = []; ref = None
        for i, p in enumerate(pts):
            t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            if ref is None: ref = t.orthogonal().normalized()
            ref = (ref - t * ref.dot(t)).normalized(); b = t.cross(ref)
            an.append([bm.verts.new(p + (ref * math.cos(2 * math.pi * k / n) + b * math.sin(2 * math.pi * k / n)) * R[i]) for k in range(n)])
        for A, B in zip(an, an[1:]):
            for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
        if bouts: bm.faces.new(an[0][::-1]); bm.faces.new(an[-1])
        s.bm(bm, mat)

    def prisme(s, poly, d, mat, biseau=0.0, uv=None):
        """Polygone plan extrudé selon le vecteur d."""
        bm = bmesh.new(); A = [bm.verts.new(p) for p in poly]; f = bm.faces.new(A)
        r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)], vec=d)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        if biseau: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=biseau, segments=2, profile=0.5, affect="EDGES")
        s.bm(bm, mat, uv)

    def objet(s, angle=38):
        me = bpy.data.meshes.new(s.nom); me.from_pydata(s.v, [], s.f); me.update()
        for n in s.mats: me.materials.append(bpy.data.materials.get(n) or bpy.data.materials.new(n))
        me.polygons.foreach_set("material_index", s.m)
        u = me.uv_layers.new(name="UVMap"); u.data.foreach_set("uv", [c for p in s.uv for c in p])
        me.polygons.foreach_set("use_smooth", [True] * len(s.f)); me.set_sharp_from_angle(angle=math.radians(angle)); me.validate(); me.update()
        o = bpy.data.objects.new(s.nom, me); bpy.context.collection.objects.link(o)
        return o


def materiau_cycles(nom, couleur, rug=0.7, emission=0, texture=None, tuile=(1, 1)):
    """Matériau simple, seulement pour calculer la lumière et prévisualiser. Le rendu final a son propre shader."""
    m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if emission:
        e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*couleur, 1); e.inputs[1].default_value = emission; nt.links.new(e.outputs[0], out.inputs[0]); return m
    b = nt.nodes.new("ShaderNodeBsdfPrincipled"); b.inputs["Base Color"].default_value = (*couleur, 1); b.inputs["Roughness"].default_value = rug; nt.links.new(b.outputs[0], out.inputs[0])
    if texture:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(texture, check_existing=True)
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / tuile[0], 1 / tuile[1], 1); uv = nt.nodes.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"
        nt.links.new(uv.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], b.inputs["Base Color"])
    return m


def camera(pos, cible, fov_v=60, nom="cam"):
    c = bpy.data.objects.new(nom, bpy.data.cameras.new(nom)); bpy.context.collection.objects.link(c); c.location = pos
    c.rotation_euler = (Vector(cible) - Vector(pos)).to_track_quat("-Z", "Y").to_euler(); c.data.sensor_fit = "VERTICAL"; c.data.angle_y = math.radians(fov_v); c.data.clip_start = 0.02
    return c


def apercu(chemin, cam, l=360, h=640, spp=24):
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = spp; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = l, h, 100
    s.camera = cam; s.render.filepath = chemin; s.view_settings.view_transform = "AgX"; bpy.ops.render.render(write_still=True)


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
