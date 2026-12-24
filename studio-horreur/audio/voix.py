#!/usr/bin/env python3
"""Enregistre les répliques d'un épisode avec les passeports vocaux de l'histoire.

  python audio/voix.py compte-moi E1 [--prises 4] [--qui lou toi] [--refaire L03]

Chaque réplique est jouée plusieurs fois. On garde la prise la plus fidèle au texte (transcription automatique)
et à la voix du personnage (empreinte vocale). Les prises déjà faites ne sont pas refaites.
Modèle : Qwen3-TTS 1.7B Base (Apache-2.0). QWEN_TTS_BASE peut pointer vers une copie locale.
"""
import argparse, difflib, json, os, pathlib, re, sys, time
import numpy as np, soundfile as sf, yaml

R = pathlib.Path(__file__).resolve().parent.parent
norme = lambda s: " ".join(re.findall(r"[a-zà-ÿ0-9]+", s.lower().replace("’", "'")))
# homophones et graphies que la transcription choisit au hasard
SYN = [("il n y a", "y a"), ("loup", "lou"), ("l eau", "lou"), ("il faut", "faut"), ("tu as", "t as"), ("ce n est", "c est"),
       ("3", "trois"), ("2", "deux"), ("conte", "compte"), ("il ne faut", "faut"), ("n y a", "y a")]


def simplifie(s):
    s = " " + norme(s) + " "
    for a, b in SYN:
        s = s.replace(f" {a} ", f" {b} ")
    return s.strip()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("histoire"); p.add_argument("episode"); p.add_argument("--prises", type=int, default=4)
    p.add_argument("--qui", nargs="*"); p.add_argument("--refaire", nargs="*", default=[]); p.add_argument("--fils", type=int, default=2)
    a = p.parse_args()
    H = R / "histoires" / a.histoire
    ep = yaml.safe_load((H / "episodes" / f"{a.episode}.yaml").read_text("utf8"))
    passeports = yaml.safe_load((H / "voix" / "passeports.yaml").read_text("utf8"))
    sortie = R / "travail" / a.histoire / a.episode / "prises"; sortie.mkdir(parents=True, exist_ok=True)

    import torch
    torch.set_num_threads(a.fils)
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained(os.environ.get("QWEN_TTS_BASE", "Qwen/Qwen3-TTS-12Hz-1.7B-Base"),
                                      device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
    empreinte = lambda y, sr: m.create_voice_clone_prompt(ref_audio=(y, sr), x_vector_only_mode=True)[0].ref_spk_embedding.float().flatten()
    for qui, pas in passeports.items():
        if a.qui and qui not in a.qui: continue
        lignes = {k: l for k, l in ep["lignes"].items() if l["qui"] == qui}
        if not lignes: continue
        y, sr = sf.read(H / "voix" / pas["fichier"]); y = y.astype("float32")
        ref = m.create_voice_clone_prompt(ref_audio=(y, sr), ref_text=pas["texte"]); eref = empreinte(y, sr)
        for k, l in lignes.items():
            if k not in a.refaire if a.refaire else (sortie / f"{k}_{a.prises - 1}.wav").exists(): continue      # --refaire : seulement ces répliques
            t = time.time(); torch.manual_seed(int(k[1:]) * 7 + (1000 if k in a.refaire else 0))
            texte = l.get("dire", l["texte"]); n = max(3, len(norme(texte).split()))
            w, sr2 = m.generate_voice_clone(text=[texte] * a.prises, language=["French"] * a.prises, voice_clone_prompt=ref * a.prises,
                                            max_new_tokens=int(12.5 * (n * 0.75 + 4)))
            infos = []
            for i, x in enumerate(w):
                sf.write(sortie / f"{k}_{i}.wav", x, sr2)
                sim = float(torch.nn.functional.cosine_similarity(empreinte(x.astype("float32"), sr2), eref, dim=0))
                infos.append(dict(prise=i, duree=round(len(x) / sr2, 2), voix=round(sim, 3)))
            (sortie / f"{k}.json").write_text(json.dumps(dict(qui=qui, texte=texte, prises=infos), ensure_ascii=False))
            print(k, qui, [(f["duree"], f["voix"]) for f in infos], f"{time.time() - t:.0f} s", flush=True)


if __name__ == "__main__":
    main()
