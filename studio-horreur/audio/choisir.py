#!/usr/bin/env python3
"""Écoute toutes les prises à la place d'un humain, garde la meilleure, la détoure et minute chaque mot.

  python audio/choisir.py compte-moi E1            toutes les répliques
  python audio/choisir.py compte-moi E1 L04 L13    seulement celles-ci, les autres gardent leur prise
Écrit public/<histoire>/<épisode>/voix/*.wav et voix.json (durées et mots). Transcription : faster-whisper large-v3-turbo.
"""
import difflib, json, pathlib, re, sys
import numpy as np, soundfile as sf, yaml
from scipy.signal import resample_poly
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from voix import R, simplifie


def detourer(y, sr, avant=.03, apres=.14):
    n = int(sr * .01); e = np.sqrt(np.convolve(y ** 2, np.ones(n) / n, "same")); a = np.where(e > e.max() * .018)[0]
    i, j = max(0, a[0] - int(avant * sr)), min(len(y), a[-1] + int(apres * sr)); z = y[i:j].copy(); f = int(.012 * sr); z[:f] *= np.linspace(0, 1, f); z[-f:] *= np.linspace(1, 0, f)
    return z


def aligner(texte, mots, duree):
    """Associe les mots écrits aux mots entendus. Un mot mal entendu est placé entre ses voisins."""
    T = texte.split(); P = [simplifie(w) for w in T]; E = [simplifie(m[0]) for m in mots]; t = [None] * len(T)
    for op, a, b, c, d in difflib.SequenceMatcher(None, P, E, autojunk=False).get_opcodes():
        if op == "equal":
            for k in range(b - a): t[a + k] = [mots[c + k][1], mots[c + k][2]]
    k = 0
    while k < len(T):
        if t[k] is None:
            j = k
            while j < len(T) and t[j] is None: j += 1
            g = t[k - 1][1] if k else 0.0; h = t[j][0] if j < len(T) else duree - .12; h = max(h, g + .05 * (j - k)); L = [max(1, len(P[i])) for i in range(k, j)]; s = g
            for i, l in zip(range(k, j), L): e = s + (h - g) * l / sum(L); t[i] = [s, e]; s = e
            k = j
        else: k += 1
    return [[w, round(max(0, a), 3), round(min(duree, b), 3)] for w, (a, b) in zip(T, t)]


def main():
    hist, epi = sys.argv[1:3]; H = R / "histoires" / hist; ep = yaml.safe_load((H / "episodes" / f"{epi}.yaml").read_text("utf8")); P = R / "travail" / hist / epi / "prises"; S = R / "public" / hist / epi / "voix"; S.mkdir(parents=True, exist_ok=True)
    from faster_whisper import WhisperModel
    m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=int(__import__("os").environ.get("FILS", 4))); seules = sys.argv[3:]; res = json.loads((S.parent / "voix.json").read_text()) if seules else {}
    for k, l in ep["lignes"].items():
        if seules and k not in seules: continue
        inf = json.loads((P / f"{k}.json").read_text()); ref = simplifie(l.get("dire", l["texte"])); C = []
        for x in inf["prises"]:
            y, sr = sf.read(P / f"{k}_{x['prise']}.wav"); y = detourer(y.astype("float32"), sr); d = len(y) / sr
            seg, _ = m.transcribe(resample_poly(y, 2, 3).astype("float32"), language="fr", beam_size=2, word_timestamps=True, vad_filter=False, condition_on_previous_text=False); mots = [(w.word.strip(), w.start, w.end) for s in seg for w in s.words]
            txt = " ".join(w[0] for w in mots); r = difflib.SequenceMatcher(None, ref, simplifie(txt)).ratio(); C.append(dict(prise=x["prise"], ratio=r, voix=x["voix"], d=d, txt=txt, mots=mots, y=y, debit=len(ref.split()) / d))
        med = np.median([c["d"] for c in C if c["ratio"] > .8] or [c["d"] for c in C])
        for c in C: c["note"] = 3 * c["ratio"] + 4 * (c["voix"] - .95) - .5 * abs(c["d"] - med) / med
        force = (ep.get("prises") or {}).get(k); b = next(c for c in C if c["prise"] == force) if force is not None else max(C, key=lambda c: c["note"])
        sf.write(S / f"{k}.wav", b["y"] / max(1e-6, np.abs(b["y"]).max()) * .7, sr, subtype="PCM_16"); res[k] = dict(qui=l["qui"], duree=round(b["d"], 3), prise=b["prise"], fidelite=round(b["ratio"], 2), mots=aligner(l["texte"], b["mots"], b["d"]))
        print(k, l["qui"], "|", " / ".join(f"{c['prise']}:{c['ratio']:.2f} {c['d']:.1f}s" for c in C), "→", b["prise"], "|", b["txt"], flush=True)
    (S.parent / "voix.json").write_text(json.dumps(res, ensure_ascii=False, indent=1)); print("total parole", round(sum(x["duree"] for x in res.values()), 1), "s ; douteuses :", [k for k, x in res.items() if x["fidelite"] < .9])


if __name__ == "__main__":
    main()
