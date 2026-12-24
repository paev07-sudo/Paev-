#!/usr/bin/env python3
"""Prépare le script de production d'un épisode à partir de l'arbre : répliques, plans, choix, sons des portes.

  python outils/nouvel_episode.py compte-moi E2A        → histoires/compte-moi/episodes/E2A.yaml

C'est une ébauche à découper, pas un épisode fini : une scène de l'arbre donne un plan, le pilote en compte douze pour sept scènes.
Le nom du choix précédent, l'heure et l'état de la maison ne sont pas recopiés ici, montage.py les lit dans l'arbre.
"""
import json, pathlib, sys
import arbre as A

R = pathlib.Path(__file__).resolve().parent.parent
q = lambda s: json.dumps(s, ensure_ascii=False)  # une chaîne JSON est une chaîne YAML


def ebauche(bible, noeud, etat):
    lignes, plans, sons, k = [], [], [], 0
    for i, s in enumerate(noeud["scenes"], 1):
        suite = ["{pause: 0.40}"]
        for qui, texte, *off in s.get("dialogue") or []:
            k += 1; suite += [f"{{dit: L{k:02}}}", "{pause: 0.30}"]; lignes.append(f"  L{k:02}: {{qui: {qui + ',':9} texte: {q(texte)}{', voix_off: true' if off else ''}}}")
        suite.append("{repere: temps_fort}"); suite.append("{pause: 1.60}")
        plans += [f"  P{i:02}:", f"    titre: {q('Plan ' + str(i))}", f"    lieu: {s['lieu']}", "    valeur: à choisir", f"    image: {q(s['image'])}", f"    camera: {q(s['camera'])}", "    lumiere: à choisir", f"    suite: [{', '.join(suite)}]", f"    # son écrit dans l'arbre : {s.get('son', 'rien de prévu')}"]
    n = len(noeud["scenes"])
    if "choix" in noeud:
        c, k, n = noeud["choix"], k + 1, n + 1; lignes.append(f"  L{k:02}: {{qui: toi,      texte: {q(c['voix'])}}}")
        a, b = (o["texte"].capitalize() for o in c["options"]); w = [i for i, m in enumerate(c["voix"].split(), 1) if m.lower().startswith("ou")][:1] or [1]
        plans += [f"  P{n:02}:", "    titre: Le choix", f"    lieu: {noeud['scenes'][-1]['lieu']}", "    valeur: vue subjective", f"    image: {q(f'Deux portes se dessinent à la craie. {a} à gauche, {b} à droite. Chacune s’allume quand tu la nommes.')}", "    camera: Immobile. Ton souffle seulement.", "    lumiere: Portes bleu lune et ambre.", f"    suite: [{{repere: portes}}, {{pause: 0.70}}, {{dit: L{k:02}}}, {{pause: 0.35}}, {{repere: extinction}}, {{pause: 1.80}}]"]
        sons = [f'  P{n:02}: [{{son: craie_portes, a: portes}}, {{son: porte_deux, a: "L{k:02}#1", pan: -0.35, gain: -4}}, {{son: porte_trois, a: "L{k:02}#{w[0] + 1}", pan: 0.35, gain: -4}}, {{son: craie_appel, a: extinction+0.10}}, {{son: coup_final, a: extinction+0.62}}]']
    else:
        f, n = noeud["fin"], n + 1
        plans += [f"  P{n:02}:", "    titre: La fin", f"    lieu: {noeud['scenes'][-1]['lieu']}", "    valeur: écran de fin", f"    image: {q(f'{f['code']} s’écrit à la craie, puis le dernier compte de la maison.')}", "    camera: Le dernier cadre, qui continue de vivre.", "    lumiere: Celle du plan précédent, qui baisse.", "    suite: [{pause: 0.40}, {repere: carton}, {pause: 2.60}]"]
        sons = [f"  P{n:02}: [{{son: craie_titre, a: carton, gain: -3}}, {{son: coup_final, a: carton+1.40}}]"]
    amb = [f"  P{i:02}: [{'noir_souffle' if etat.get('lumiere') == 'coupee' else 'maison_nuit'}]" for i in range(1, n + 1)]
    return "\n".join([f"# {noeud['id']} « {noeud['titre']} » : ébauche tirée de l'arbre par outils/nouvel_episode.py. À découper en plans plus courts, puis à mettre en son.", "# La syntaxe est expliquée dans E1.yaml.", "", f"id: {noeud['id']}", f"titre: {q(noeud['titre'])}", "images_par_seconde: 30", "", "lignes:", *lignes, "", "plans:", *plans, "", "ambiances:", *amb, "sons:" if sons else "sons: {}", *sons, "musique: {}", ""])


def main():
    nom, epi = sys.argv[1:3]; dossier, bible, arbre = A.charger(nom); err, _, c = A.valider(bible, arbre)
    if err: sys.exit("l'arbre contient des erreurs :\n  " + "\n  ".join(err))
    if epi not in c["N"]: sys.exit(f"{epi} n'est pas dans l'arbre. Épisodes : {' '.join(c['N'])}")
    sortie = dossier / "episodes" / f"{epi}.yaml"
    if sortie.exists(): sys.exit(f"{sortie.relative_to(R)} existe déjà, je n'y touche pas")
    sortie.write_text(ebauche(bible, c["N"][epi], c["debut"][epi]), "utf8"); t = A.duree(c["N"][epi], nom)[0]
    print(f"écrit : {sortie.relative_to(R)}, environ {t:.0f} s avant découpage")
    print("au départ :", ", ".join(f"{A.nom_fr(k).lower()} {A.val_fr(k, v)}" for k, v in c["debut"][epi].items() if k in ("heure", "compteur", "lumiere", "porte", "mains")))


if __name__ == "__main__":
    main()
