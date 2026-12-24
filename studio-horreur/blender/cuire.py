"""Précalcule la lumière d'un décor : une image RVBA = lampe | lune | panneau | occlusion.

Le moteur mélange ensuite ces couches en direct : éteindre la lampe, c'est baisser le canal rouge.
Chaque couche est calculée par lancer de rayons (Cycles), rebonds compris, puis débruitée (OIDN).
  python blender/cuire.py entree --taille 2048 --rayons 96"""
import argparse, ctypes, importlib, math, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import bpy
import numpy as np
from outils3d import *

R = pathlib.Path(__file__).resolve().parent.parent


def debruiter(img):
    """img : H x L x 3 float32, lumière linéaire."""
    lib = next(d / "lib" / "libOpenImageDenoise.so.2" for d in pathlib.Path(bpy.__file__).parents if (d / "lib" / "libOpenImageDenoise.so.2").exists()); L = ctypes.CDLL(str(lib))
    vp, cp, sz = ctypes.c_void_p, ctypes.c_char_p, ctypes.c_size_t
    L.oidnNewDevice.restype = vp; L.oidnNewDevice.argtypes = [ctypes.c_int]; L.oidnCommitDevice.argtypes = [vp]
    L.oidnNewFilter.restype = vp; L.oidnNewFilter.argtypes = [vp, cp]; L.oidnSetSharedFilterImage.argtypes = [vp, cp, vp, ctypes.c_int, sz, sz, sz, sz, sz]
    L.oidnCommitFilter.argtypes = [vp]; L.oidnExecuteFilter.argtypes = [vp]; L.oidnGetDeviceError.argtypes = [vp, ctypes.POINTER(cp)]; L.oidnGetDeviceError.restype = ctypes.c_int
    h, l = img.shape[:2]; a = np.ascontiguousarray(img, np.float32); b = np.zeros_like(a)
    dev = L.oidnNewDevice(1); L.oidnCommitDevice(dev); f = L.oidnNewFilter(dev, b"RT"); L.oidnSetFilterBool.argtypes = [vp, cp, ctypes.c_bool]; L.oidnSetFilterBool(f, b"hdr", True)
    for n, t in ((b"color", a), (b"output", b)): L.oidnSetSharedFilterImage(f, n, t.ctypes.data_as(vp), 3, l, h, 0, 0, 0)
    L.oidnCommitFilter(f); L.oidnExecuteFilter(f); e = cp()
    if L.oidnGetDeviceError(dev, ctypes.byref(e)): raise RuntimeError(e.value)
    return b


def deborder(img, masque, n=12):
    """Étale les bords des îlots UV pour que le filtrage de texture n'attrape pas de noir."""
    img, m = img.copy(), masque.copy()
    for _ in range(n):
        s, k = np.zeros_like(img), np.zeros(m.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            mm = np.roll(m, (dy, dx), (0, 1)); s += np.roll(img, (dy, dx), (0, 1)) * mm[..., None]; k += mm
        a = ~m & (k > 0); img[a] = s[a] / k[a][:, None]; m |= a
    return img


def emballer(decor):
    """Racine carrée + tramage sur 8 bits : pas d'escaliers visibles dans la pénombre. Le nuanceur remet au carré."""
    import json
    from PIL import Image
    T = R / "travail" / "lumiere"; S = R / "public" / "lumiere"; S.mkdir(parents=True, exist_ok=True); r = np.random.default_rng(1)
    C = [np.load(T / f"{decor}_{c}.npy") for c in ("lampe", "lune", "panneau")]; M = [max(1e-6, float(np.percentile(c, 99.95))) for c in C]
    im = np.stack([np.sqrt(np.clip(c / m, 0, 1)) * 255 for c, m in zip(C, M)], -1); im = np.clip(im + r.random(im.shape) - .5, 0, 255).round().astype(np.uint8)
    Image.fromarray(im).save(S / f"{decor}_lum.png", optimize=True); Image.fromarray((np.clip(np.load(T / f"{decor}_occlusion.npy"), 0, 1) * 255).round().astype(np.uint8)).save(S / f"{decor}_ao.png", optimize=True)
    (S / f"{decor}.json").write_text(json.dumps(dict(max=M))); print("emballé", M, [f.stat().st_size // 1024 for f in S.glob(decor + "*")], "Ko")


def main():
    p = argparse.ArgumentParser(); p.add_argument("decor"); p.add_argument("--taille", type=int, default=2048); p.add_argument("--rayons", type=int, default=96); p.add_argument("--couche"); p.add_argument("--fils", type=int, default=0); p.add_argument("--emballer", action="store_true")
    a = p.parse_args()
    if a.emballer: return emballer(a.decor)
    mod = importlib.import_module(a.decor); t0 = time.time()
    vider(); o = mod.construire(); lum = mod.eclairer()
    me = o.data; me.uv_layers.new(name="Lumiere"); me.uv_layers["Lumiere"].active = True
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=1.6 / a.taille, area_weight=.3, margin_method="ADD", rotate_method="AXIS_ALIGNED")
    bpy.ops.object.mode_set(mode="OBJECT"); print(f"dépliage {time.time() - t0:.0f} s", flush=True)
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.use_denoising = False; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 5; s.cycles.sample_clamp_indirect = 4
    if a.fils: s.render.threads_mode = "FIXED"; s.render.threads = a.fils
    s.render.bake.margin = 0; s.render.bake.use_clear = True; s.render.bake.use_pass_color = False
    im = bpy.data.images.new("cuisson", a.taille, a.taille, float_buffer=True, alpha=True); im.colorspace_settings.name = "Non-Color"
    for m in me.materials:
        n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = im; m.node_tree.nodes.active = n
    travail = R / "travail" / "lumiere"; travail.mkdir(parents=True, exist_ok=True)
    def lire():
        x = np.empty(a.taille * a.taille * 4, np.float32); im.pixels.foreach_get(x); return x.reshape(a.taille, a.taille, 4)[::-1]
    for c in list(lum) + ["occlusion"]:
        if a.couche and c not in a.couche.split(","): continue
        t = time.time()
        if c in lum and not lum[c]: np.save(travail / f"{a.decor}_{c}.npy", np.zeros((a.taille, a.taille), np.float32)); continue
        for k, L in lum.items():
            for l in L: l.hide_render = k != c
        if c == "occlusion":
            s.cycles.samples = max(24, a.rayons // 3); s.world = s.world or bpy.data.worlds.new("m"); s.world.light_settings.distance = .7; bpy.ops.object.bake(type="AO")
        else:
            s.cycles.samples = a.rayons; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"})
        x = lire(); masque = x[..., 3] > .5; y = x[..., :3] @ np.array([.3, .5, .2], np.float32) if c != "occlusion" else x[..., 0]
        y = deborder(np.repeat(y[..., None], 3, 2), masque, 6); y = debruiter(np.nan_to_num(y)); y = deborder(y, masque, 10)[..., 0]
        np.save(travail / f"{a.decor}_{c}.npy", y.astype(np.float32)); print(f"{c} {time.time() - t:.0f} s, max {y.max():.2f}, médiane {np.median(y[masque]):.3f}, utile {masque.mean():.0%}", flush=True)
    if not a.couche or "modele" in a.couche:
        for m in me.materials: m.node_tree.nodes.clear()
        for l in [x for L in lum.values() for x in L]: bpy.data.objects.remove(l)
        (R / "public" / "modeles").mkdir(parents=True, exist_ok=True)
        bpy.ops.export_scene.gltf(filepath=str(R / "public" / "modeles" / f"{a.decor}.glb"), export_format="GLB", export_yup=True, export_apply=True, export_materials="EXPORT", export_normals=True, export_tangents=False)
        print("exporté", (R / "public" / "modeles" / f"{a.decor}.glb").stat().st_size // 1024, "Ko", flush=True)
    if not a.couche: emballer(a.decor)


if __name__ == "__main__":
    main()
