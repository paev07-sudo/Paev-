"""Remplace la commande blender : exécute `blender -b [fichier.blend] --python script.py -- args` avec le module bpy (PyPI)."""
import sys, os, runpy
argv = sys.argv[1:]
blend = None; script = None; expr = None; i = 0
while i < len(argv):
    a = argv[i]
    if a == "--": break
    if a in ("-b", "--background", "--factory-startup", "-noaudio"): i += 1; continue
    if a in ("--python", "-P"): script = argv[i+1]; i += 2; continue
    if a == "--python-expr": expr = argv[i+1]; i += 2; continue
    if a.endswith(".blend"): blend = a; i += 1; continue
    i += 1
import bpy
if blend: bpy.ops.wm.open_mainfile(filepath=blend)
sys.argv = ["blender"] + argv
if expr: exec(compile(expr, "<expr>", "exec"), {"bpy": bpy, "__name__": "__main__"})
if script:
    sys.path.insert(0, os.path.dirname(os.path.abspath(script)))
    runpy.run_path(script, run_name="__main__")
