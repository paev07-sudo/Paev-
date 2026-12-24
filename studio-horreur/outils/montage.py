#!/usr/bin/env python3
"""Compile un épisode : script + voix réelles → montage.json (temps absolus, mots, bouches, sons).

  python outils/montage.py compte-moi E1
"""
import json, pathlib, re, sys
import numpy as np, soundfile as sf, yaml
import arbre as A

R = pathlib.Path(__file__).resolve().parent.parent
OUVERT = dict(a=1, à=1, â=1, e=.45, é=.55, è=.7, ê=.7, i=.38, y=.38, o=.72, ô=.6, u=.42)
ROND = dict(o=.8, ô=.9, u=1, q=.4)


def bouche(wav, mots, ips):
    """Ouverture et arrondi des lèvres, image par image : l'énergie donne l'ouverture, les lettres donnent la forme."""
    y, sr = sf.read(wav); n = int(np.ceil(len(y) / sr * ips)) + 1; y = np.concatenate([y, np.zeros(2 * sr // ips + 2)]); e = np.array([np.sqrt(np.mean(y[int(i / ips * sr):int((i + 1) / ips * sr) + 1] ** 2) + 1e-12) for i in range(n)]); e = np.clip((e / np.percentile(e, 93)) ** .75, 0, 1.15)
    o, r = np.zeros(n), np.zeros(n)
    for w, a, b in mots:
        L = [c for c in w.lower() if c.isalpha()] or ["a"]; s = "".join(L)
        for i in range(max(0, int(a * ips)), min(n, int(b * ips) + 2)):
            u = min(len(L) - 1, max(0, int((i / ips - a) / max(.04, b - a) * len(L)))); c = L[u]; v = OUVERT.get(c)
            if v is None: v = 0.06 if c in "mbp" else .16 if c in "fv" else .30
            q = ROND.get(c, 0); du = s[max(0, u - 1):u + 1]; q = 1 if "ou" in (du, s[u:u + 2]) else q; v = .42 if "ou" in (du, s[u:u + 2]) else v; o[i], r[i] = max(o[i], v), max(r[i], q)
    o *= e; k = np.array([.22, .56, .22]); return [round(float(x), 2) for x in np.clip(np.convolve(o, k, "same"), 0, 1)], [round(float(x), 2) for x in np.convolve(r, k, "same")]


def instant(expr, plan, plans, lignes=()):
    """« L07+0.95 », « L15#3 » (troisième mot de la réplique), « fin-0.1 », ou « P06.noir » pour viser un autre plan."""
    if (m := re.fullmatch(r"(L\d+)#(\d+)\s*([+-]\s*[\d.]+)?", str(expr))): return round(next(l for l in lignes if l["id"] == m[1])["mots"][int(m[2]) - 1][1] + float((m[3] or "0").replace(" ", "")), 3)
    m = re.fullmatch(r"(?:(P\d+)\.)?([A-Za-z_][\w]*)\s*([+-]\s*[\d.]+)?", str(expr)); p = plans[m[1]] if m[1] else plan; base = {"debut": p["debut"], "fin": p["fin"], **p["reperes"]}[m[2]]; return round(base + float((m[3] or "0").replace(" ", "")), 3)


def main():
    hist, epi = sys.argv[1:3]; H = R / "histoires" / hist; ep = yaml.safe_load((H / "episodes" / f"{epi}.yaml").read_text("utf8")); bible = yaml.safe_load((H / "bible.yaml").read_text("utf8")); arbre = {n["id"]: n for n in yaml.safe_load((H / "arbre.yaml").read_text("utf8"))["noeuds"]}; D = R / "public" / hist / epi; V = json.loads((D / "voix.json").read_text("utf8")); ips = ep["images_par_seconde"]
    t, plans, lignes, sons = 0.0, [], [], []
    for pid, p in ep["plans"].items():
        d0, rep = t, {}
        for x in p["suite"]:
            if "repere" in x: rep[x["repere"]] = t
            elif "pause" in x: t += x["pause"]
            else:
                k = x["dit"]; l, v = ep["lignes"][k], V[k]; rep[k] = t; o, r = bouche(D / "voix" / f"{k}.wav", v["mots"], ips); per = bible["personnages"][l["qui"]]
                lignes.append(dict(id=k, plan=pid, qui=l["qui"], nom=per["nom"], couleur=per["couleur_sous_titre"], texte=l["texte"], morphe=l.get("morphe"), voix_off=bool(l.get("voix_off")), effet=l.get("effet"), debut=round(t, 3), fin=round(t + v["duree"], 3), mots=[[w, round(t + a, 3), round(t + b, 3)] for w, a, b in v["mots"]], bouche=o, rond=r)); t += v["duree"]
        t = round(np.ceil(t * ips - 1e-6) / ips, 6)                # un plan dure un nombre entier d'images
        plans.append(dict(id=pid, titre=p["titre"], lieu=p["lieu"], debut=round(d0, 6), fin=t, reperes={k: round(v, 3) for k, v in rep.items()}, ambiances=ep["ambiances"].get(pid, [])))
    par = {p["id"]: p for p in plans}
    for bus in ("sons", "musique"):
        for pid, liste in (ep.get(bus) or {}).items():
            for s in liste: sons.append({"son": s["son"], "bus": bus, "t": instant(s["a"], par[pid], par, lignes), "gain": s.get("gain", 0), "plan": pid, **({"jusqu": instant(s["jusqu"], par[pid], par, lignes)} if "jusqu" in s else {}), **{k: v for k, v in s.items() if k not in ("son", "a", "gain", "jusqu")}})
    err, _, monde = A.valider(bible, yaml.safe_load((H / "arbre.yaml").read_text("utf8")))
    if err: sys.exit("l'arbre contient des erreurs, montage refusé :\n  " + "\n  ".join(err))
    n = arbre[epi]; parole = sum(l["fin"] - l["debut"] for l in lignes); images = round(t * ips)
    out = dict(histoire=hist, id=epi, titre=n["titre"], histoire_titre=bible["titre"], ips=ips, images=images, duree=round(t, 3), rappel=next((dict(cle=o["cle"], texte=o["texte"]) for o in arbre[n["parent"]]["choix"]["options"] if o["vers"] == epi), None) if n.get("parent") else None, choix=n.get("choix"), etat=dict(debut=monde["debut"][epi], fin=monde["fin"][epi]), plans=plans, lignes=lignes, sons=sorted(sons, key=lambda s: s["t"]))
    (D / "montage.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf8")
    print(f"{epi} : {t:.1f} s, {images} images, parole {parole:.1f} s ({parole / t:.0%})")
    for p in plans: print(f"  {p['id']} {p['debut']:5.1f} → {p['fin']:5.1f}  ({p['fin'] - p['debut']:.1f} s)  {p['titre']}")
    if not 35 <= t <= 60: sys.exit(f"durée hors de la fourchette 35 à 60 s : {t:.1f} s")


if __name__ == "__main__":
    main()
