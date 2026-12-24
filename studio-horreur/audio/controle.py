#!/usr/bin/env python3
"""Écoute de contrôle d'un mixage : ce qu'on comprend au casque, puis sur un haut-parleur de téléphone, et le relevé des niveaux.

  python audio/controle.py compte-moi E1 [fichier.wav|.mp4]     → out/controle/<id>-son.png, code de sortie 1 si une réplique ne passe pas
"""
import difflib, json, os, pathlib, re, subprocess, sys, tempfile, unicodedata
import numpy as np, soundfile as sf
from scipy import signal as sg
from mixer import SR, N, energie, lk, lufs, db

R = pathlib.Path(__file__).resolve().parent.parent
plat = lambda s: re.sub(r"[^a-z0-9 ]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("’", "'").replace("'", " ").replace("œ", "oe")) if not unicodedata.combining(c))).split()
# mots que l'oreille ne distingue pas : le jeu de mots de l'histoire, les graphies du prénom, les pluriels muets
SOSIES = {"conte": "compte", "loup": "lou", "allo": "allo", "3": "trois", "2": "deux", "ya": "a", "noms": "nom", "supprimes": "supprime"}


def main():
    hist, epi = sys.argv[1:3]; D = R / "public" / hist / epi; M = json.loads((D / "montage.json").read_text("utf8")); src = sys.argv[3] if len(sys.argv) > 3 else D / "mixage.flac"; tmp = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vn", "-ar", str(SR), "-ac", "2", f"{tmp}/a.wav"], check=True); x, _ = sf.read(f"{tmp}/a.wav"); m = x.mean(1)
    tel = sg.sosfilt(sg.butter(4, [380, 9000], "band", fs=SR, output="sos"), np.tanh(m * 1.6)); seize = lambda y: sg.resample_poly(y / np.abs(y).max() * .7, 1, 3).astype(np.float32)
    from faster_whisper import WhisperModel
    W = WhisperModel(os.environ.get("ASR", "large-v3-turbo"), device="cpu", compute_type="int8", cpu_threads=int(os.environ.get("FILS", 4))); attendu = [SOSIES.get(w, w) for l in M["lignes"] for w in plat(l["texte"])]; bon = True
    for nom, f in (("casque", seize(m)), ("téléphone", seize(tel))):
        s, _ = W.transcribe(f, language="fr", beam_size=4, vad_filter=False, condition_on_previous_text=False, initial_prompt="Lou, Personne, occupants."); s = list(s); dit = [SOSIES.get(w, w) for q in s for w in plat(q.text)]; o = difflib.SequenceMatcher(None, attendu, dit, autojunk=False); r = sum(b.size for b in o.get_matching_blocks()) / len(attendu); manque = [" ".join(attendu[a:b]) + " → " + (" ".join(dit[c:d]) or "∅") for t, a, b, c, d in o.get_opcodes() if t != "equal"]; bon &= r >= .85
        print(f"{nom:9} : {r:.0%} des mots compris. Écarts : {' | '.join(manque) or 'aucun'}")
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    F, a = plt.subplots(2, 1, figsize=(17, 8), sharex=True, gridspec_kw=dict(height_ratios=[3, 1.3])); f, t, Z = sg.spectrogram(m, SR, nperseg=4096, noverlap=3072); k = f < 14000; a[0].pcolormesh(t, f[k] + 20, 10 * np.log10(Z[k] + 1e-13), vmin=-115, vmax=-35, cmap="magma", shading="auto", rasterized=True); a[0].set_yscale("log"); a[0].set_ylim(35, 14000); e = lk(energie(x, .4, .05)); a[1].plot(np.arange(len(e)) * .05 + .2, e, lw=1); a[1].set_ylim(-55, -4); a[1].axhline(-14, ls=":", c="gray"); a[1].set_ylabel("niveau (LUFS, 400 ms)")
    for p in M["plans"]:
        for q in a: q.axvline(p["debut"], c="c", lw=.8)
        a[0].text(p["debut"] + .05, 10500, p["id"], color="w", fontsize=8)
    for l in M["lignes"]: a[1].plot([l["debut"], l["fin"]], [-51, -51], lw=4, c=l["couleur"] if l["couleur"] != "#FFFFFF" else "#888"); a[1].text(l["debut"], -49.5, l["id"], fontsize=7)
    O = R / "out" / "controle"; O.mkdir(parents=True, exist_ok=True); F.tight_layout(); F.savefig(O / f"{epi}-son.png", dpi=95); print(f"intégré {lufs(x):.1f} LUFS, crête {db(np.abs(sg.resample_poly(x, 4, 1, axis=0)).max()):.1f} dB → {O / f'{epi}-son.png'}"); sys.exit(not bon)


if __name__ == "__main__":
    main()
