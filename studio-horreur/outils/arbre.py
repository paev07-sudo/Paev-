#!/usr/bin/env python3
"""Arbre narratif : vérifie la continuité d'une histoire, puis la dessine.

  python outils/arbre.py compte-moi            vérifie, puis génère arbre.html, arbre.md et publication/
  python outils/arbre.py compte-moi --verifier  vérifie seulement (code retour 1 s'il y a une erreur)

Rien n'est deviné : l'état de départ de chaque épisode est CALCULÉ
  état de départ = état de fin du parent + effets de l'option choisie.
"""
import copy, html, json, pathlib, re, sys
import yaml

RACINE = pathlib.Path(__file__).resolve().parent.parent
MOTS_PAR_SECONDE = 2.7          # débit mesuré sur le pilote (vidéos de référence : 2,6 à 3,8)
JEU, CHOIX, CARTON = 3.0, 2.9, 3.0   # secondes sans parole : par scène, pendant le choix, pour l'écran d'une fin. Le pilote donne 52,4 s pour 52,3 réelles
PART_PAROLE_MAX = 0.72          # au-delà, plus de place pour les silences
DUREE = (35, 60)


def charger(nom):
    d = RACINE / "histoires" / nom
    return d, yaml.safe_load((d / "bible.yaml").read_text("utf8")), yaml.safe_load((d / "arbre.yaml").read_text("utf8"))


def appliquer(etat, delta):
    e = copy.deepcopy(etat)
    for k, v in (delta or {}).items():
        if k == "savoir":
            e["savoir"] = e.get("savoir", []) + [x for x in v if x not in e.get("savoir", [])]
        else:
            e[k] = copy.deepcopy(v)
    return e


def minutes(h):
    a, b = h.split(":")
    m = int(a) * 60 + int(b)
    return m + 1440 if m < 12 * 60 else m      # après minuit = le lendemain


def nb_mots(noeud):
    textes = [d[1] for s in noeud.get("scenes", []) for d in s.get("dialogue") or []] + [noeud.get("choix", {}).get("voix", "")]
    return sum(len(re.findall(r"[\wà-ÿÀ-Ÿ']+", t)) for t in textes)


def duree(noeud, histoire):
    """(secondes, vraie ?) : la durée du montage s'il existe, sinon une estimation depuis le texte. None si l'épisode n'est pas encore monté."""
    m = RACINE / "public" / histoire / noeud["id"] / "montage.json"
    if m.exists(): return json.loads(m.read_text("utf8"))["duree"], True
    if noeud.get("production"): return None, True
    return nb_mots(noeud) / MOTS_PAR_SECONDE + JEU * len(noeud.get("scenes", [])) + (CHOIX if "choix" in noeud else CARTON), False


def valider(bible, arbre):
    err, avert = [], []
    N = {}
    for n in arbre["noeuds"]:
        if n["id"] in N:
            err.append(f"{n['id']} : identifiant en double")
        N[n["id"]] = n

    racines = [n["id"] for n in arbre["noeuds"] if n.get("parent") is None]
    if len(racines) != 1:
        err.append(f"il faut exactement une racine, trouvé {racines}")

    # 1. liens dans les deux sens
    for n in N.values():
        i = n["id"]
        if n.get("parent") is not None:
            p = N.get(n["parent"])
            if not p:
                err.append(f"{i} : parent {n['parent']} introuvable")
            else:
                k = [o["vers"] for o in p.get("choix", {}).get("options", [])].count(i)
                if k != 1:
                    err.append(f"{i} : son parent {p['id']} le cite {k} fois au lieu d'une")
        if ("choix" in n) == ("fin" in n):
            err.append(f"{i} : un épisode finit soit par un choix, soit par une fin, jamais les deux ni aucun")
        for o in n.get("choix", {}).get("options", []):
            c = N.get(o["vers"])
            if not c:
                err.append(f"{i}/{o['cle']} : cible {o['vers']} introuvable")
            elif c.get("parent") != i:
                err.append(f"{i}/{o['cle']} : {o['vers']} ne reconnaît pas {i} comme parent")

    # 2. états calculés de proche en proche
    debut, fin, chemin = {}, {}, {}
    file = [(r, arbre["etat_initial"], []) for r in racines]
    while file:
        i, e, ch = file.pop(0)
        if i in debut or i not in N:
            continue
        debut[i], chemin[i] = e, ch
        fin[i] = appliquer(e, N[i].get("etat_fin"))
        for o in N[i].get("choix", {}).get("options", []):
            file.append((o["vers"], appliquer(fin[i], o.get("effets")), ch + [[i, o["cle"], o["texte"]]]))
    for i in N:
        if i not in debut:
            err.append(f"{i} : aucun chemin n'y mène")

    persos, lieux = set(bible["personnages"]), set(bible["lieux"])
    for i, e in fin.items():
        n = N[i]
        # l'horloge n'avance que vers l'avant, sauf ellipse déclarée
        if minutes(e["heure"]) <= minutes(debut[i]["heure"]) and not e.get("ellipse"):
            err.append(f"{i} : l'horloge recule ou stagne ({debut[i]['heure']} puis {e['heure']})")
        for moment, x in (("au début", debut[i]), ("à la fin", e)):
            if isinstance(x["compteur"], int) and x["compteur"] != len(x["occupants"]):
                err.append(f"{i} {moment} : le panneau dit {x['compteur']} mais {len(x['occupants'])} ont une place ({', '.join(x['occupants']) or 'personne'})")
            for q in ("toi", "lou"):
                if (x[f"place_{q}"] is False) and q in x["occupants"] and not x.get("ellipse"):
                    err.append(f"{i} {moment} : {q} n'a plus sa place mais le panneau compte encore cette personne")
        manque = [k for k in n.get("exige", []) if k not in debut[i]["savoir"]]
        if manque:
            err.append(f"{i} : suppose connu {manque}, que cette branche n'a jamais montré")
        for s in n.get("scenes", []):
            if s["lieu"] not in lieux:
                err.append(f"{i} : lieu inconnu « {s['lieu']} »")
            for q, _, *off in s.get("dialogue") or []:
                if q not in persos:
                    err.append(f"{i} : personnage inconnu « {q} »")
                if off not in ([], ["voix_off"]):
                    err.append(f"{i} : mention inconnue {off}, seule « voix_off » existe")
        d, vraie = duree(n, bible["id"])
        if d and not DUREE[0] <= d <= DUREE[1]:
            (avert if vraie else err).append(f"{i} : {'' if vraie else 'environ '}{d:.1f} s, hors de la fourchette {DUREE[0]} à {DUREE[1]} s")   # un montage hors norme ne doit pas empêcher de le refaire
        parole = nb_mots(n) / MOTS_PAR_SECONDE
        if d and not vraie and parole > d * PART_PAROLE_MAX:
            avert.append(f"{i} : dialogue trop dense, {parole:.0f} s de parole pour {d:.0f} s")
        if not {"legende", "commentaire_epingle"} <= set(n.get("publication") or {}):
            err.append(f"{i} : légende ou commentaire à épingler manquant")

        # 3. deux choix n'ont jamais la même conséquence
        ops = n.get("choix", {}).get("options", [])
        if ops:
            if len(ops) != 2:
                err.append(f"{i} : {len(ops)} options, il en faut deux")
            for champ in ("texte", "consequence", "vers"):
                if len({str(o[champ]).strip().lower() for o in ops}) < len(ops):
                    err.append(f"{i} : deux options ont le même champ « {champ} »")
            suites = [appliquer(e, o.get("effets")) for o in ops]
            if all(s == suites[0] for s in suites):
                err.append(f"{i} : les deux options mènent au même état du monde, le choix est décoratif")
            for o in ops:
                if not o.get("effets"):
                    err.append(f"{i}/{o['cle']} : l'option ne change rien au monde")
                if len(o["texte"]) > 26:
                    avert.append(f"{i}/{o['cle']} : « {o['texte']} » est long pour une porte à l'écran")
        for q in (n.get("titre"), n.get("synopsis")):
            if not q:
                err.append(f"{i} : titre ou synopsis manquant")

    for k in {k for e in fin.values() for k in e["savoir"]}:
        if k not in arbre.get("savoirs", {}):
            err.append(f"« {k} » n'a pas de phrase dans savoirs")

    # 4. chaque fin a son propre compte
    finaux = [str(n["fin"]["compte_final"]) for n in N.values() if "fin" in n]
    if len(set(finaux)) != len(finaux):
        err.append(f"deux fins affichent le même compte : {sorted(finaux)}")
    for i, n in N.items():
        if "fin" in n and isinstance(n["fin"]["compte_final"], int) and fin.get(i, {}).get("compteur") != n["fin"]["compte_final"]:
            err.append(f"{i} : la fin annonce {n['fin']['compte_final']} mais l'état calculé donne {fin[i]['compteur']}")
    return err, avert, dict(N=N, debut=debut, fin=fin, chemin=chemin, racine=racines[0] if racines else None)


# ───────────────────────────── dessins
def mermaid(c):
    L = ["flowchart TD"]
    for i, n in c["N"].items():
        t = n["titre"].replace('"', "'")
        L.append(f'  {i}(["<b>{n["fin"]["code"]}</b><br/>{t}"])' if "fin" in n else f'  {i}["<b>{i}</b> · {t}"]')
    for i, n in c["N"].items():
        for o in n.get("choix", {}).get("options", []):
            L.append(f'  {i} -- "{o["cle"]} · {o["texte"]}" --> {o["vers"]}')
    return "\n".join(L)


def nom_fr(k):
    return {"heure": "Heure", "occupants": "Occupants", "compteur": "Le panneau dit", "nombre_dit": "Dernier nombre dit",
            "taille_personne": "Taille de Personne", "lien": "Lien avec lui", "lumiere": "Lumière", "reseau": "Réseau",
            "porte": "Porte d'entrée", "place_toi": "Tu as ta place", "place_lou": "Lou a sa place", "mains": "Tes mains",
            "toi_ou": "Où tu es", "lou_ou": "Où est Lou", "savoir": "Ce qu'on sait"}.get(k, k)


VALEURS = {"allumee": "allumée", "coupee": "coupée", "fermee": "fermée", "verrouillee": "verrouillée", "effacees": "effacées", "entree": "l'entrée", "chambre_lou": "la chambre de Lou",
           "salon": "le salon", "allee": "l'allée", "voiture": "la voiture", "placard": "le placard sous l'escalier", "panneau": "dans le panneau", "introuvable": "introuvable", "craie": "en craie",
           "lou": "Lou", "personne": "Personne", "mere": "sa mère", "pere": "son père", "nouvel_invite": "quelqu'un de nouveau", "gendarme_1": "un gendarme", "gendarme_2": "un autre gendarme",
           "nie": "tu l'as nié", "compte": "tu l'as compté", "frere": "il te traite comme un des siens", "confiance": "il te fait confiance", "trahi": "il se sent trahi", "remplace": "tu as pris sa place", "joueur": "vous jouez encore"}


def val_fr(k, v, savoir=()):
    if isinstance(v, list) and "son_prenom" in savoir: v = ["Ulysse" if x == "personne" else x for x in v]   # une fois nommé, il n'est plus Personne
    if isinstance(v, bool): return "oui" if v else "non"
    if k == "taille_personne": return f"{v:.2f} m".replace(".", ",")
    if isinstance(v, list): return ", ".join(VALEURS.get(str(x), str(x).replace("_", " ")) for x in v) or "personne"
    return VALEURS.get(str(v), str(v).replace("_", " "))


def plans_de(dossier, chemin):
    """Un épisode déjà découpé montre ses vrais plans, ceux que la vidéo utilise."""
    ep = yaml.safe_load((dossier / chemin).read_text("utf8")); return [dict(titre=p["titre"], lieu=p["lieu"], image=p["image"], camera=p["camera"], lumiere=p["lumiere"], dialogue=[[l["qui"], l["texte"]] + ["voix_off"] * bool(l.get("voix_off")) for x in p["suite"] if "dit" in x for l in [ep["lignes"][x["dit"]]]]) for p in ep["plans"].values()]


def donnees(dossier, bible, arbre, c):
    out = []
    for i, n in c["N"].items():
        d, f = c["debut"][i], c["fin"][i]
        chg = [[nom_fr(k), val_fr(k, d.get(k)) if k in d else "", val_fr(k, f[k], f["savoir"])] for k in f
               if k not in ("savoir", "ellipse") and f.get(k) != d.get(k)]
        out.append(dict(id=i, parent=n.get("parent"), titre=n["titre"], synopsis=n["synopsis"].strip(), duree=round(duree(n, bible["id"])[0] or 0),
                        revelation=n.get("revelation"), scenes=plans_de(dossier, n["production"]) if n.get("production") else n.get("scenes", []), choix=n.get("choix"), fin=n.get("fin"),
                        chemin=c["chemin"][i], publication=n.get("publication"), changements=chg,
                        appris=[arbre["savoirs"][x] for x in f["savoir"] if x not in d["savoir"]],
                        debut=[[nom_fr(k), val_fr(k, v)] for k, v in d.items() if k != "savoir"],
                        compteur=str(n["fin"]["compte_final"]) if "fin" in n else str(f["compteur"]), detail=bool(n.get("production"))))
    noms = {k: dict(nom=v["nom"], couleur=v["couleur_sous_titre"]) for k, v in bible["personnages"].items()}
    return dict(titre=bible["titre"], accroche=bible["accroche"].strip(), noeuds=out, noms=noms, nomsLieux={"entree": "L'entrée", "couloir": "Le couloir", "chambre_lou": "La chambre de Lou", "salon": "Le salon", "placard": "Le placard sous l'escalier", "dehors": "Dehors", "allee": "L'allée", "voiture": "La voiture"}, alphabet={k: v for k, v in json.loads((pathlib.Path(__file__).parent / "alphabet.json").read_text("utf8")).items() if k in bible["titre"].upper()})


def scenario(dossier, bible, arbre, c):
    """Tout ce qu'il faut pour lire l'histoire d'une traite, dans l'ordre des choix."""
    L = [f"# {bible['titre']}", "", f"*{bible['sous_titre']}*", "", "> Fichier généré par `outils/arbre.py` depuis `bible.yaml`, `arbre.yaml` et `episodes/`. Ne pas modifier à la main.", "", bible["accroche"].strip(), "", "## Univers", ""]
    L += [f"- {x}" for x in bible["univers"].values()] + ["", "## Ce qui s'est vraiment passé", ""] + [f"- {x}" for x in bible["verite"]] + ["", "## Les lois de la maison", ""] + [f"{i}. {x}" for i, x in enumerate(bible["lois"].values(), 1)]
    L += ["", "## Personnages", ""] + [f"- **{p['nom']}** : {p['role']} {p['apparence']} Voix {p['voix']}." for p in bible["personnages"].values()] + ["", "## Lieux", ""]
    D = donnees(dossier, bible, arbre, c); lieu = lambda k: D["nomsLieux"].get(k, k.replace("_", " ")); L += [f"- **{lieu(k)}** : {v}" for k, v in bible["lieux"].items()]; N = {n["id"]: n for n in D["noeuds"]}; file = [c["racine"]]
    while file:
        n = N[file.pop(0)]; L += ["", f"## {n['id']} · {n['titre']}", "", ("Vient de : " + " → ".join(f"{t} ({a})" for a, _, t in n["chemin"]) + ". ") * bool(n["chemin"]) + f"{'' if n['detail'] else 'Environ '}{n['duree']} s.", "", n["synopsis"], ""]
        if n["revelation"]: L += [f"**Révélation.** {n['revelation']}", ""]
        for i, s in enumerate(n["scenes"], 1):
            L += [f"### {i}. {s.get('titre') or lieu(s['lieu'])}", "", s["image"], "", f"- Lieu : {lieu(s['lieu'])}", f"- Caméra : {s['camera']}"] + [f"- {k} : {s[q]}" for k, q in (("Son", "son"), ("Lumière", "lumiere")) if s.get(q)] + [""] + [f"> **{D['noms'][q]['nom']}**{' (voix off)' if off else ''} : {t}  " for q, t, *off in s.get("dialogue") or []] + [""]
        if n["choix"]:
            L += [f"### Le choix : {n['choix']['question']}", ""] + [f"- **{o['cle']}. {o['texte']}** → {o['vers']} « {N[o['vers']]['titre']} ». {o['consequence']}" for o in n["choix"]["options"]]; file += [o["vers"] for o in n["choix"]["options"]]
        if n["fin"]: L += [f"### {n['fin']['code']} ({n['fin']['ton']})", "", f"Le panneau termine sur {n['fin']['compte_final']}."]
    return "\n".join(L) + "\n"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    nom = args[0] if args else "compte-moi"
    dossier, bible, arbre = charger(nom)
    err, avert, c = valider(bible, arbre)
    fins = sum("fin" in n for n in c["N"].values())
    print(f"{bible['titre']} : {len(c['N'])} nœuds, {len(c['N']) - fins} épisodes à choix, {fins} fins")
    for a in avert: print("  attention ·", a)
    for e in err: print("  ERREUR ·", e)
    if err:
        return 1
    print("  continuité vérifiée, aucun écart")
    if "--verifier" in sys.argv:
        return 0
    modele = (pathlib.Path(__file__).parent / "arbre_modele.html").read_text("utf8")
    data = json.dumps(donnees(dossier, bible, arbre, c), ensure_ascii=False).replace("</", "<\\/")
    (dossier / "arbre.html").write_text(modele.replace("__TITRE__", html.escape(bible["titre"])).replace("__DONNEES__", data), "utf8")
    (dossier / "arbre.md").write_text(f"# {bible['titre']} : arbre des choix\n\nFichier généré par `outils/arbre.py`. Ne pas modifier à la main.\n\n```mermaid\n{mermaid(c)}\n```\n", "utf8")
    (dossier / "scenario.md").write_text(scenario(dossier, bible, arbre, c), "utf8")
    pub = dossier / "publication"; pub.mkdir(exist_ok=True)
    for i, n in c["N"].items():
        L = [f"# {i} · {n['titre']}", ""]
        if n.get("publication"):
            L += ["**Légende**", "", n["publication"]["legende"], "", "**Commentaire à épingler**", "", n["publication"]["commentaire_epingle"], ""]
        if "choix" in n:
            L += ["**À publier ensemble**", ""] + [f"- {o['cle']} · {o['texte']} → `{o['vers']}` « {c['N'][o['vers']]['titre']} »" for o in n["choix"]["options"]] + [""]
        if n.get("parent"):
            L += ["**Vient de**", "", " → ".join(f"{a} ({t})" for a, _, t in c["chemin"][i]), ""]
        if "fin" in n:
            L += [f"**{n['fin']['code']}** sur {fins}. Le panneau termine sur {n['fin']['compte_final']}.", ""]
        (pub / f"{i}.md").write_text("\n".join(L), "utf8")
    print(f"  écrit : {dossier.name}/arbre.html, scenario.md, arbre.md, publication/ ({len(c['N'])} fiches)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
