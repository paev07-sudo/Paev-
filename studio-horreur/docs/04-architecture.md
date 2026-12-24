# 4. Architecture technique

## Le principe

**Un épisode est un fichier de texte.** Les voix, la durée des plans, les sous-titres, les lèvres, les gestes, les bruitages et la musique en découlent. On change une réplique, on relance, tout se recale.

```
bible.yaml + arbre.yaml ──► vérification ──► état du monde de chaque épisode
                                                       │
episodes/E1.yaml ──► voix ──► choix des prises ──► montage.json ◄─┘
                                                       │
              ┌────────────────────┬───────────────────┤
              ▼                    ▼                   ▼
       mise en scène 3D      habillage 2D         bande-son
       src/episodes/E1.ts    sous-titres,         bruitages, ambiances,
       (three.js)            compteur, portes     musique, mixage
              └──────────┬─────────┘                   │
                         ▼                             │
                Remotion, plan par plan ───────────────┴──► MP4 1080×1920
```

`montage.json` est la pièce centrale. L'image et le son le lisent tous les deux, donc ils ne peuvent pas se décaler.

## Les dossiers

| Dossier | Contenu |
|---|---|
| `histoires/<histoire>/` | `bible.yaml` (univers, personnages, lois), `arbre.yaml` (15 épisodes, choix, conséquences), `episodes/` (scripts de production), `voix/` (voix de référence) |
| `histoires/<histoire>/` généré | `arbre.html` (arbre jouable), `scenario.md` (tout à lire d'une traite), `publication/` (légendes et commentaires à épingler) |
| `blender/` | Décors, personnages, cuisson de la lumière |
| `src/moteur/` | Rendu encre et craie, personnages articulés, alphabet de craie, accessoires, habillage |
| `src/episodes/` | Mise en scène de chaque épisode |
| `audio/` | Voix, bruitages, synthèse, mixeur, écoute de contrôle |
| `outils/` | Arbre, montage, rendu, banc d'essai |
| `out/` | Vidéos finies |

## Les briques

| Rôle | Outil | Pourquoi |
|---|---|---|
| Assemblage et rendu vidéo | Remotion 4.0.551 | L'image est une fonction de son numéro : même numéro, même image. On peut refaire un seul plan |
| 3D | three.js r188 | Contours à l'encre, trois tons, brume, flou de mouvement, écrits pour ce projet |
| Décors et personnages | Blender 5.3 en Python | Tout est du code : une fois sculpté, un personnage ne change plus |
| Voix | Qwen3-TTS, en local | Voix créées pour l'histoire, aucune voix de personne réelle |
| Alignement et écoute | Whisper large-v3-turbo | Donne l'instant de chaque mot, puis vérifie que le mixage se comprend |
| Bruitages | Mixkit + synthèse | Vrais enregistrements de craie, de bois, de vent. La musique est entièrement synthétisée |

## Fabriquer l'épisode suivant (E2A)

1. **Script** : `npm run episode -- E2A` écrit `episodes/E2A.yaml` depuis l'arbre, avec les répliques, les scènes, le choix final et ses sons. Il reste à découper les scènes en plans courts.
2. **Voix** : `python audio/voix.py compte-moi E2A` (environnement `.venv-voix`), puis `python audio/choisir.py compte-moi E2A`. Plusieurs prises par réplique, la meilleure est retenue sur la justesse du texte et du débit.
3. **Montage** : `npm run montage -- E2A`. Refuse un épisode hors de 35 à 60 s, ou une erreur dans l'arbre.
4. **Décor nouveau** s'il y en a un (la chambre de Lou) : un fichier dans `blender/`, puis `cuire.py`.
5. **Mise en scène** : `src/episodes/E2A.ts`, puis une ligne dans `src/episodes/index.ts`.
6. **Aperçus** : `node outils/banc.mjs outils/banc.ts '[{"nom":"P03","t":9.5}]' out/apercus 540 960 image` donne n'importe quel instant en quelques secondes.
7. **Son** : `npm run mixer -- E2A`, puis `npm run controle -- E2A`.
8. **Rendu** : `npm run rendre -- E2A --echelle .5` pour un brouillon, puis sans l'option pour le final.

### Ce qui est automatique, et ce qui ne l'est pas

- **Automatique** : ébauche du script, étiquette « TU AS CHOISI », durées, sous-titres mot à mot, lèvres, instants des bruitages, équilibre des voix, niveau sonore, heure et portes affichées, vérification de continuité, page de l'arbre, textes de publication.
- **À faire à chaque épisode** : le découpage, la mise en scène des plans, les nouveaux décors. C'est là que se joue la qualité, et je ne l'ai pas caché derrière un modèle tout fait.
- **Déjà construit avec le pilote** : le moteur, les trois personnages, l'entrée, le couloir, l'extérieur, 5 voix, une cinquantaine de sons, la musique, l'habillage.
- **Reste à construire pour l'histoire complète** : la chambre de Lou (dès 2A), le salon (dès 2B), le placard et la voiture (fins), les deux parents, qu'on voit à partir du niveau 3, et la voix du père.

## Les garde-fous

| Règle | Comment elle est tenue |
|---|---|
| Ne jamais oublier un choix | L'état de départ d'un épisode est calculé depuis ses parents |
| Ne jamais contredire ce qui précède | Heure, compteur, places, savoirs vérifiés à chaque commande. L'écran lit l'état calculé |
| Deux choix, deux conséquences | Le validateur refuse deux options qui laissent le même monde |
| Personnages constants | Un seul modèle par personnage pour toute la série |
| De 35 à 60 secondes | Durée estimée depuis le texte (2,7 mots par seconde, mesurés sur le pilote), refus en dehors. Le montage vérifie ensuite la durée réelle |
| Jamais d'images fixes maquillées en animation | Tout est en 3D animée, image par image. Rien n'est une photo qu'on agrandit |
| Son compréhensible sur un téléphone | `controle.py` transcrit le mixage au casque, puis à travers un haut-parleur simulé, et échoue sous 85 % |

`npm run verifier` relance les contrôles de l'arbre et du code.

## Installation

```sh
npm install
python3 -m venv .venv && source .venv/bin/activate
pip install -r requis/son.txt                                        # montage, mixage, arbre
python3 audio/recuperer.py                                            # télécharge les bruitages
# seulement pour refaire des décors ou des voix :
python3 -m venv .venv-3d && .venv-3d/bin/pip install -r requis/blender.txt
python3 -m venv .venv-voix && .venv-voix/bin/pip install -r requis/voix.txt
```

## Temps mesurés

Sur 4 cœurs, sans carte graphique :

| Étape | Durée |
|---|---|
| Montage | 1 s |
| Mixage complet | 40 s |
| Brouillon à demi-taille | 9 min |
| Rendu final 1080×1920, les 12 plans | 25 min |
| Assemblage et encodage pour TikTok | 2 min 40, ou 2 s si seul le son a changé |

Avec une carte graphique, le rendu serait bien plus rapide : 90 % du temps passe dans le dessin.

## Licences

- **Remotion** : gratuit pour une personne seule ou une structure de 3 personnes au plus. Au-delà, licence payante.
- **Mixkit** : usage commercial admis dans une vidéo, mais pas de redistribution des sons isolés. Ils ne sont donc pas dans le dépôt, `recuperer.py` les télécharge.
- **Qwen3-TTS** : licence Apache 2.0, usage commercial admis.
- **Bricolage Grotesque** : licence libre OFL, jointe.
