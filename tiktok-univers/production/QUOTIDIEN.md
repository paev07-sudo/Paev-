# Production quotidienne — « Dans ma ville »

Chaque jour : **une nouvelle histoire, de nouveaux personnages, une vidéo 9:16 prête à poster.**
Ce document est le mode d'emploi suivi par la session automatique de chaque jour (et par un humain s'il veut le faire à la main).

## 0. Règles qui ne bougent jamais

1. La première phrase commence **exactement** par « Dans ma ville, » suivie de la règle surnaturelle du jour.
2. **Nouveaux personnages à chaque épisode** : noms, âges, couleurs, coiffures jamais repris d'un épisode précédent (voir `production/JOURNAL.md`).
3. **Nouvelle règle** à chaque épisode, jamais une variante proche d'une règle déjà utilisée.
4. Structure (mesurée sur les références) :
   - règle (1 à 3 phrases) → 2 à 4 vignettes absurdes ou drôles qui montrent la règle dans la ville
   - « Moi, c'est X. » + âge ou métier
   - le problème personnel de X, lié à la règle
   - une tentative qui échoue
   - le retournement : un détail qui **relit la règle autrement**
   - une phrase d'écho courte, qui reprend la règle
5. Durée : **adaptée à l'histoire**, entre 45 et 120 s (≈ 180 mots/min, donc 140 à 350 mots). Une blague courte peut faire 45 s ; une histoire « larmes » peut aller à 2 min.
6. Phrases courtes (8 à 18 mots), langage parlé, pas de mots rares. Pas de chiffres écrits en chiffres (« dix ans », pas « 10 ans »).
7. Contenu tout public : pas de violence graphique, pas de marques, pas de personnes réelles, pas de sujet d'actualité.
8. Ne jamais promettre ni annoncer de nombre de vues.

## 1. Alternances

- **Voix** : jour impair → `"02"` (Chatterbox, timbre Pierre, plus naturelle), jour pair → `"04"` (Piper Pierre). Le numéro de jour est celui de l'épisode (`NNN` du dossier).
- **Registre** : faire tourner `larmes` → `rires` → `frissons` → `rires` (deux fois plus de rires : c'est le registre le plus facile à finir en beauté). `frissons` = étrange et inquiétant mais jamais gore.
- **Décors** : varier jour/nuit/crépuscule (`ambiance` : `day`, `dusk`, `night`) et intérieur/extérieur.

## 2. Fichiers d'un épisode

```
tiktok-univers/episodes/NNN-titre-court/
  story.json        ← la seule chose à écrire
  audio/            ← généré (voix, mots, mixage) — ignoré par git
  rendu/NNN-titre-court.mp4   ← la vidéo finale — ignorée par git
```

Production complète : `tiktok-univers/moteur/produire.sh tiktok-univers/episodes/NNN-titre-court`
(voix → rendu 3D en morceaux parallèles → bruitages + musique + mixage −14 LUFS → assemblage).

## 3. story.json — référence

```jsonc
{
  "titre": "La lampe du perron",
  "registre": "larmes",            // larmes | rires | frissons (choisit la musique)
  "voix": "02",                    // 02 Chatterbox | 04 Piper
  "emotion": 0.55,                 // Chatterbox : 0.4 calme … 0.8 très expressif
  "motsCles": ["lampe", "mamie"],  // mots surlignés en jaune dans les sous-titres (minuscules)
  "phrases": ["Dans ma ville, …", "…"],   // une entrée = une prise de voix
  "silences": [16, 21],            // indices de phrases précédées d'un silence long (la musique se coupe : retournements)
  "carton": ["Ligne 1", "ligne 2"],// optionnel : carton de fin (ajoute ~2 s)
  "personnages": { "id": { … } },
  "decors": { "id": { … } },
  "plans": [ { … } ]
}
```

### Personnages

| champ | valeurs |
|---|---|
| `age` | `enfant` ou `adulte` |
| `haut` / `haut2` / `bas` | couleurs `#rrggbb` (vêtement principal / dessous / pantalon) |
| `cheveux` / `cheveux2` | couleurs |
| `coiffure` | `mess bowl side spiky curly afro bun ponytail long flattop buzz bald` |
| `tenue` | `plain tee polo shirt suit uniform hoodie jacket vest stripes plaid overalls apron sweater cardigan hivis tracksuit labcoat dress` |
| `silhouette` | `average slim tall short stout big` (les enfants sont automatiquement `kid`) |
| `lunettes` | `true` |
| `accessoires` | liste parmi `sunglasses shadesUp cap ranger beanie headset mustache beard bandage blush neckbrace` ; couleur : `"cap:#4a5a3a"` |

Donner à chaque personnage une silhouette, une tenue et une couleur de haut **différentes**.

### Décors

- Extérieur : `{"type": "rue", "seed": 11, "ambiance": "night", "etages": 2, "facade": "#e8dcc0", "porte": "#2f5a8a"}`
  — une maison de rue avec pelouse, trottoir, perron. Lieux : `centre` (trottoir), `porte`, `pelouse`, `rue`, `boite`.
- Intérieur : `{"type": "interieur", "piece": "living", "ambiance": "night", "mur": "#cfe3f2", "sol": "wood", "panneau": "BOULANGERIE", "tele": ["FLASH", "INFO"]}`
  — `piece` : `living` (canapé), `kitchen` (table + chaises), `office` (bureau : école, mairie, cabinet…), `shop` (comptoir + panneau rouge).
  `sol` : `wood tile carpet`. Lieux : `centre` (devant les meubles), `fond`, `avant`, `canape`, `bureau`. Un personnage `assis` va tout seul sur le canapé / la chaise.
- Objets (`"objets": {"id": {...}}`) : `lampe` (animable), `lettre` (`lignes`), `colis` (`texte`), `panneau` (`texte`, `l`, `h`), `lit`, `table`, `chaise`, `plante`, `boite`, `lampadaire`, `canard`, `tele` (`lignes`), `telephone`, `cadre`.
  Position `x y z` (`rot`, `echelle`), ou relative à un lieu du décor avec `"ancre": "door"` (maison : `door porch lawn sidewalk mailbox`).
  `lampe` : `etat` = `allumee tremble faible eteinte eblouit` ; sur une maison : `{"type":"lampe","ancre":"door","x":0.6,"y":1.75,"z":-0.15}`.

Une même scène 3D sert à tous les plans du même décor : créer 4 à 8 décors par épisode, pas plus (temps de chargement).

### Plans

Un plan = une ou plusieurs phrases consécutives (`"phrases": [3]` ou `[3, 4]`). **Tous les indices de phrases doivent être couverts, dans l'ordre.** Viser un plan par phrase (≈ 2 à 4 s), regrouper seulement les phrases très courtes.

| champ | valeurs |
|---|---|
| `decor` | id d'un décor |
| `lieu` | lieu du décor (défaut `centre`) |
| `cadre` | `decor` (plan d'ensemble sans personnage), `large`, `duo`, `plan`, `gros`, `tresgros`, `objet` (avec `"objet": "id"`) |
| `camera` | `avance` (zoom lent), `recule`, `glisse_d`, `glisse_g` |
| `angle` / `plongee` | radians, optionnels (variations automatiques sinon) |
| `transition` | `fondu` ou `coupe` (un changement de décor fait un fondu court) |
| `parle` | id du personnage dont la bouche bouge (dialogue) |
| `etats` | `{"lampe": "eteinte"}` ou évolution dans le plan `{"lampe": [["allumee",0],["tremble",0.3],["eteinte",0.7]]}` |
| `sons` | `[{"t": 0.5, "nom": "<son du moteur>", "gain": 0}]` |
| `persos` | liste de `{id, pos, dx, dz, pose, bras, expr, regarde, marche, penche, saute}` |

- `pos` : `gauche centre droite loin_gauche loin_droite`
- `pose` : `assis`
- `bras` : `down hips wave up point neck phone cross shrug`
- `expr` : `smug grit grin jolt calm shock dazed flat pain innocent stern worried`, ou évolution `[["calm",0],["shock",0.6]]`
- `regarde` : `autre` (vers l'autre personnage), `gauche`, `droite`, `dos`
- `marche` : distance en mètres parcourue pendant le plan (signe = sens) ; `saute` : `true`

Conseils de mise en scène (vérifiés sur le premier épisode) :
- un `gros` ou `tresgros` pour chaque émotion forte, un `decor` pour ouvrir et fermer ;
- les plans `objet` sur une lampe montrent le perron entier : c'est voulu ;
- les `duo` sont plus lisibles quand les deux sont assis côte à côte (canapé) ;
- ne pas enchaîner deux plans identiques (même décor + même cadre).

## 4. Déroulé de la session quotidienne

1. Lire `production/JOURNAL.md` (règles, prénoms, registres déjà utilisés).
2. Choisir le numéro `NNN` suivant, le registre et la voix (alternances ci-dessus).
3. Écrire l'histoire, puis `story.json` complet. Relire : première phrase « Dans ma ville, … », tous les indices couverts, ids existants.
4. Contrôle visuel avant le rendu long : voix (`python3 moteur/voix.py <ep>`), copier `moteur/projet/video.js` et `index.html` dans l'épisode, puis
   `node film.mjs stills <ep> <dossier> t1 t2 …` (une image par plan) depuis `engine/`, regarder les images, corriger les cadres qui ne marchent pas.
5. `moteur/produire.sh <ep>` (≈ 1 h de rendu sur CPU pour 2 min).
6. Vérifier la vidéo (durée, son présent, quelques images), ajouter la ligne de l'épisode au JOURNAL, commit + push de `story.json` et du JOURNAL.
7. Envoyer le mp4 avec sa description TikTok (titre accrocheur + 3 à 5 hashtags, sans promesse de vues).
