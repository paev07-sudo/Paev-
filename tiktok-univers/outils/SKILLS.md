# Inventaire des skills fournis

*20 décembre 2026. Trois dépôts clonés en lecture seule, 45 skills au total.*

Niveau de lecture, pour rester honnête :
- **Lu en entier** : j'ai lu tout le SKILL.md et une partie des fichiers qu'il référence.
- **Lu en partie** : j'ai lu le début du SKILL.md.
- **Description seulement** : je n'ai lu que la ligne de description.

Aucun skill n'a encore servi à produire quoi que ce soit : nous sommes avant la phase 2.

## 1. `codewithsiddique-04/3d-video-studio` : le moteur de production principal

**Lu en entier** (SKILL.md, README, `engine/API.md` en partie, `look/style-guide.md` en partie).

Ce que c'est : un **moteur 3D en three.js** piloté par Claude Code, qui fabrique des Shorts verticaux de 60 s environ. Le rendu se fait image par image dans Chromium (Playwright), avec sous-titres, bruitages et musique synthétisés, le tout calé sur la voix. **C'est le même principe que HypeBrick** (cf. phase 1, section 6), en open source.

Ce qui nous intéresse directement :
| Capacité | Utilité pour nous |
|---|---|
| Personnages « visage plat 2D dans un monde 3D », contour encré, yeux ovales, sourcils, bouches pleines, **clignements automatiques**, **synchronisation labiale** (`talkAt`), poses prêtes (`stand`, `walk`, `sit`, `sitOn`, `point`, `lean`) | Très proche de l'esthétique de nos références, avec des visages qui ne changent jamais (cohérence garantie par le code) |
| `cast.mjs` : fiches de personnages (`cast.json`) réutilisées d'un épisode à l'autre, registre des looks déjà utilisés | Notre **bible des personnages** en version exécutable |
| `sets.js` + `sets/room.js`, `house.js`, `scenery.js` : décors réutilisables, rues remplies automatiquement | Nos **lieux récurrents** |
| `film.mjs check` : contrôle automatique de chaque plan (visage caché, taille du visage, texte coupé, plan bouché, caméra trop lente, fondus trop longs) | Le contrôle qualité qui manque aux références (pas d'interpénétrations) |
| `lookcheck`, `compare_video.py`, `ref_profile.py` : **mesure une vidéo de référence** (rythme des plans, mouvement de caméra, couleur, netteté, débit, volume) et compare notre rendu chiffre par chiffre | Nous pouvons profiler nos 5 vidéos de référence et viser leurs chiffres |
| Méthode en 9 étapes avec **validations** (sujet, script, bible visuelle, planche de look, storyboard, aperçu de 5 s, actes, son, rendu) | Notre processus de production quotidien (phase 5) |
| Son synthétisé sans échantillons (`engine/audio`), mixage à −14 LUFS | Bruitages et musique libres de droits |

À adapter :
- Le format d'origine est « l'origine inventée d'une invention » (comédie de 60 s) : nous gardons le moteur, pas la formule.
- La voix prévue est **Cartesia (payante)** : nous la remplaçons par une voix gratuite (voir `../voix/`).
- Le style maison est « laqué, brillant, couleurs vives ». Notre univers aura sa propre direction artistique (phase 3).

## 2. `artemnovitckii/claude-animation-skills` : 16 styles d'animation

Socle commun : three.js ou GSAP, rendu HyperFrames ou Playwright, 1080×1920 à 30 i/s, planche contact avec zone de sécurité.

| Skill | Lecture | Intérêt |
|---|---|---|
| `zach-d-films` / `zach-3d-films` | **Lu en entier** | Personnages 3D posables (`makeHuman`, `setPose`, `setMouth`), IK des bras, profondeur de champ, bloom, sous-titres calés sur la voix. **Contient un outil de voix gratuite (Kokoro)** et un aligneur mot à mot. Bonne source de techniques de caméra et d'effets. |
| `stick-figure` | Description + outils | Moteur canvas, `tts_kokoro.py`, `align.py` : réutilisables pour la voix et le calage |
| `roblox` | Lu en partie | Kit de personnages en blocs, visages dessinés, poses : utile si on choisit un style « jouet » |
| `low-poly` | Lu en partie | Rendu PS1, ambiance mélancolique (chien qui attend en gare) : piste d'ambiance « souvenir » |
| `sims` | Description | Maison en coupe vue de dessus : plan d'ensemble intéressant pour montrer une maison |
| `minecraft`, `ps2`, `vox`, `kurzgesagt`, `anthropic`, `map-route`, `breakdown`, `graph`, `dan-koe`, `minimalistic-graphics` | Description | Peu utiles pour la série. `graph` et `map-route` peuvent servir à la **page de vente** (chiffres, parcours). |

## 3. `EL4CTEO/blender-skills` : 28 skills Blender

**Blender n'est pas installé dans cet environnement cloud.** Ces skills servent à produire des modèles plus riches (personnages sculptés, rig, expressions par shape keys), à exporter en glTF puis à charger dans three.js.

| Skill | Lecture | Intérêt |
|---|---|---|
| `blender-stylized-npr` | **Lu en entier** | Ombrage cartoon, contours en coque inversée (2 à 6 mm), Line Art : exactement la technique du rendu de @novembreville |
| `blender-character-rigging`, `blender-facial-shapekeys`, `blender-clothing` | Description | Personnages riggés avec expressions (visèmes de synchronisation labiale) |
| `blender-export-pipelines` | Description | Export glTF/GLB vers le web (three.js) avec vérification au réimport |
| `blender-environment-kits`, `blender-weather-fx`, `blender-lighting-lookdev` | Description | Kits de décors modulaires, pluie, neige, brouillard, ciels |
| `blender-camera-framing`, `blender-rendering`, `blender-compositing`, `blender-video-editing` | Description | Alternative à three.js pour le rendu (plus lent, plus beau) |
| Les 15 autres (sculpture, UV, baking, optimisation, splats…) | Description | Spécialisés, à n'utiliser que si besoin |

## Recommandation (à confirmer en phase 5)

1. **Moteur principal : `3d-video-studio` (three.js)**. Il tourne ici, rend vite, garantit la cohérence des personnages et contient le contrôle qualité. Nous l'enrichirons de techniques de `zach-d-films` (caméra, effets).
2. **Blender en option**, plus tard, pour fabriquer des modèles 3D plus aboutis (personnages principaux, décors phares). Il faudrait l'installer sur ton ordinateur ou dans l'environnement.
3. **Voix** : outils de `stick-figure` / `zach-d-films` (calage des mots) + voix gratuite choisie (voir `../voix/`).
