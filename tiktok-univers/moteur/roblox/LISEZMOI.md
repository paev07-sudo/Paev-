# Moteur « style Roblox »

Nos ajouts au moteur [town-story-engine](https://github.com/CocajolaOffical/town-story-engine) (licence MIT,
code © ses auteurs). Le moteur lui-même n'est pas copié ici : `installer-roblox.sh` le clone à une version figée.

| fichier | rôle |
|---|---|
| `installer-roblox.sh` | installe le moteur, Blender 5 (module bpy), le rendu logiciel, et applique nos ajouts |
| `blender_shim.py` | fait passer le module bpy pour la commande `blender` attendue par le moteur |
| `tendances.py` + `plan_story.patch` | nouveaux gestes : `danse`, `six_seven`, `huss`, `tchiki` |
| `voix_town.py` | voix françaises 02 / 04 → `vo.wav` + `timings.json` du moteur (pas de voix Microsoft) |
| `plan_outils.py` | `"at": "@mot"` → indice de mot |
| `produire-roblox.sh` | un épisode de bout en bout |

Les avatars et objets 3D fournis avec le moteur appartiennent à Roblox et à leurs créateurs : ils restent dans le
moteur, ne sont jamais copiés dans ce dépôt ni inclus dans un produit vendu. Ce projet n'est pas affilié à Roblox.
