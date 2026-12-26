# RUNBOOK — produire le prochain épisode

Pour l'agent qui produit les épisodes : deux par jour, un par déclenchement (5 h 43 et 11 h 43, Paris). Suivre les étapes dans l'ordre, sans en sauter.
Le résultat : une vidéo MP4 9:16 prête à poster, sa légende, ses sous-titres.
**La qualité passe avant la vitesse** : refaire une réplique, un plan ou une section autant de fois qu'il le faut.
Viser une livraison avant 9 h pour le premier, avant 15 h pour le second (Paris).

Lis d'abord `serie/BIBLE.md` (règles de la série, mentor verrouillé), puis `serie/modele/` (le code de
référence : caméra, moments, panneau) et `episodes/006-plan/src/` (un marché, un plan : le modèle à suivre pour le gold, le
Bitcoin et le Nasdaq ; graphique d'appli avec stop et objectif, accessoires dans le bureau). `episodes/005-fomo/src/` : un seul graphique vivant.
Les épisodes 001 à 004 ont été faits avant la caméra et la zone sûre : s'en inspirer pour les idées, pas pour la mise en page. **Ne jamais refaire ni modifier un ancien épisode.**

**Trading seulement, sur le gold, le Bitcoin ou le Nasdaq** (demande de la personne du 23/12/2026) : aucun exemple avec des
actions, une entreprise ou une paire de devises, ni dans les répliques, ni à l'écran, ni dans la légende. Tailles, prix et
horaires : BIBLE § 4. Un épisode qui parle d'« actions » est à refaire.

Lire le `SKILL.md` de chaque skill cité ci-dessous AVANT son étape, à chaque épisode. À la livraison, ne citer
que les skills réellement relus.

## 0. Préparer la machine (10-15 min, une fois par session)

```bash
cd <repo>/serie-trading
bash tools/setup.sh                    # idempotent : npm, venv Chatterbox + faster-whisper, Rhubarb, modèles
bash tools/produce.sh lock             # doit dire "mentor lock ok" ; sinon restaurer depuis git, ne PAS re-sceller
```

Le rendu utilise Chromium déjà installé (`video/remotion.config.ts`). Les polices sont locales (`video/public/fonts`).

## 1. Choisir le thème

Numéro : le plus petit sans dossier `episodes/NNN-*` sur la branche, à jour avec le dépôt distant :
`git fetch -q origin <branche> && for n in $(seq -w 1 999); do ls -d episodes/$n-* >/dev/null 2>&1 || { echo $n; break; }; done`.
Prendre la ligne de ce numéro dans `serie/themes.md` (thème, erreur jouée, règle). Dossier de sortie :
`episodes/NNN-<slug-court>/` (NNN sur 3 chiffres).

## 2. Écrire (skills : `video-script`, `character-passport` si nouvel élève)

Lire `.claude/skills/video-script/SKILL.md` et l'appliquer. Écrire :

- `facts.md` : les faits du thème, avec source pour tout chiffre réel. Montants d'exemple : fictifs et ronds, sur le gold, le
  Bitcoin ou le Nasdaq (prix du moment cherché en ligne, calcul écrit en toutes lettres : BIBLE § 4).
- `script.md` : format du skill (en-tête `format/length/ratio/wpm/…`, tableau des beats, Hooks, Sources).
  Structure de la BIBLE § 3. 12 à 16 répliques courtes (une respiration chacune, 12 mots au plus), 35 à 45 s
  de voix avant la fin fixe. Sacha a la bonne méthode, les élèves font l'erreur avec aplomb, une chute drôle.
  Écrire 3 accroches complètes et 3 chutes, garder la meilleure de chaque et noter pourquoi.
  Pour chaque réplique, écrire dans la colonne `visual` ce qu'on voit de NOUVEAU : dans le panneau ET chez
  les personnages (qui réagit, comment). Une réplique sans rien de nouveau à voir se coupe ou se réécrit.
  Un débutant doit comprendre chaque mot : tout terme technique est expliqué en images quand il est dit.
  `python3 ../.claude/skills/video-script/scripts/check_script.py script.md` → 0 FAIL.
- `sound/lines.json` : garder le bloc `voices` tel quel (Sacha verrouillé). Une entrée par réplique :
  `id` (l01, l02…), `who`, `text` (affiché, sous-titres), `say` (pour la voix : chiffres en toutes lettres,
  « trade » s'écrit « trède », « trader » « trèdeur », « gold » en milieu de phrase « golde », « % » s'écrit « pour cent », « $ » « dollars »), `pause` (0.1 à 0.45 s,
  le silence APRÈS la réplique ; plus long si un gag se joue sans voix).
  Ne pas mettre « trade » dans la règle du jour : l'écoute sans le texte l'entend « traite ».
  La **dernière** entrée est toujours la ligne `cta` copiée telle quelle de l'épisode précédent
  (`"fixed": "sound/fixed/cta_sacha_2.wav"`, la phrase demandée par la personne à partir de l’épisode 006). Ne jamais la régénérer.
- Pour un nouvel élève ou un invité (exemple : `serie/cast/mamie.md`) : fiche `serie/cast/<id>.md` (skill `character-passport`), dessin dans
  `video/src/rig/cast.tsx` (ne pas toucher au bloc SACHA), entrée dans `CAST`, `SEATS`, `ORDER`/`SEED` de
  `Scene.tsx`, voix de référence `sound/refs/ref_<id>.wav` + `voices.<id>` (`ref`, `ex` 0.6, `cfg` 0.5).

## 3. Voix (skill : `video-sound`)

```bash
rm -rf sound/cb                        # les prises de l’épisode précédent
bash tools/produce.sh voices 3          # 3 prises max par réplique, la meilleure gardée (transcription)
bash tools/produce.sh timeline          # fichiers de ligne, timings mot à mot, lip-sync -> timeline.json
bash tools/produce.sh hear              # après `mix` : réécoute sans donner le texte, chaque réplique doit être comprise
```

Une réplique de deux mots (« Ça baisse ! », « Je gère ! ») sort presque toujours mal, même répétée : en écrire quatre ou plus
(« Attends, ça baisse ! », « Pas de panique, je gère ! »).
Pas de « -en » ni de « -y » collé au verbe dans une réplique clé : « choisis-en un » s'entend « choisissant un » → « Choisis un seul marché. »
`ALL=1 bash tools/produce.sh voices 5 l14` enregistre toutes les prises au lieu de s'arrêter à la première bonne (pour choisir sur le son fini) ; le journal reste vide jusqu'à la fin.
Les voix prennent 15 à 20 minutes : les lancer en tâche de fond, à deux processus de 2 threads au plus
(`OMP_NUM_THREADS=2 MKL_NUM_THREADS=2`, une liste de répliques chacun), et travailler l'image pendant ce temps avec
`bash tools/produce.sh guess` (temps estimés). Toujours refaire `timeline` avec les vraies voix avant le brouillon.

`timeline` connaît le script : il « entend » même un mot mal articulé. Seuls `hear` et la note `clear` de `voices`
(0 à 1, écoute sans le texte) disent si un inconnu comprend. « PERDU » : `bash tools/produce.sh voices 8 l07`, puis
`timeline`, `mix`, `hear` (toutes les prises restent dans `sound/cb/takes/`). Si 8 prises ne suffisent pas, changer la phrase (mots plus simples, moins de syllabes collées).
La voix de Bertrand est baissée après la prise : un mot limite (« péages ») peut se perdre à ce moment-là. Départager les prises avec
`/opt/serie/venv/bin/python tools/takes.py l15` (toutes les prises de la réplique, comme dans le fichier livré), pas sur la note de `voices`.
Après chaque `timeline` : `python3 tools/script_times.py` remet les vraies secondes dans `script.md`.

Chaque ligne affichée par `timeline` doit être entendue mot pour mot (colonne `heard` ; de petites variantes
d'orthographe comme « trèdes »/« trades » ou « 4 »/« quatre » sont normales, un mot manquant ou ajouté ne l'est pas). Si une réplique
est fausse ou contient des mots en trop : `bash tools/produce.sh voices 4 l07` puis relancer `timeline`.
Ne jamais modifier `sound/refs/ref_sacha.wav` ni les réglages `voices.sacha`.
Épisode trop long de 1 à 3 s : `"tight": 0.3` sur une réplique de `lines.json` ramène ses silences intérieurs à 0,3 s au plus (la voix
elle-même n'est jamais accélérée), puis baisser les `pause`. Garder les silences qui servent un gag.
À l'inverse, `"breath": {"1": 0.5}` allonge le premier silence intérieur à 0,5 s : obligatoire quand deux phrases collées diraient le
contraire (« Surtout pas ! Moins de trades. » s'entendait « Surtout pas moins de trades » : lire la transcription de `hear` sans sa ponctuation).
« fin adoucie » dans `voices` : la prise s'arrêtait net sur un son encore fort, l'outil l'éteint en 0,11 s. La même phrase répétée
(« Mardi, je m'ennuyais. Mercredi, je m'ennuyais. ») s'entend bien mieux que des mots empilés (« Mardi, mercredi… je m'ennuyais. »).

## 4. Image (skills : `remotion-motion-graphics`, `stickman-video` § 4 pour le jeu, `caption-styles`, `title-design`, `maps-and-data-motion`, `social-overlays`, `transition-craft`)

Partir de `serie/modele/` et réécrire les fichiers de `video/src/episode/` pour le thème du jour. Supprimer d'abord de
`video/src/episode/` ce qui n'appartient qu'à l'épisode précédent (`Flat.tsx`, `Guy.tsx`, `Money.tsx`, `motion.ts`… : une copie est dans son dossier `src/`).
Les fichiers à écrire :

- `beats.ts` : `B`, les moments de l'épisode ancrés sur les mots (`W('l04', 'mot')` ; `W('l04', 'mot', 's', 1)` = la deuxième fois que ce mot est dit), et `SFX`, 4 à 8 sons
  posés sur ces moments (`{at: B.stamp, fx: 'thud', gain: 0.5}`). Le panneau lit les mêmes `B` : un son ne peut
  plus être décalé de son image. Le tap de la fin est ajouté tout seul. Sons : `click`, `pop:<Hz>`, `thud`, `ding`,
  `down` (perte), `rise` (hausse), `rewind` (retour en arrière), `buzz` (notification), `bonk` (objet qui tombe sur une tête),
  `jingle` (grelots), `photo` (flash), `switch` (interrupteur), `suspense` (note grave), `tictac` (attente), `gate` (barrière), `coins3`
  (trois pièces), `flaps` (cases qui se retournent), `stack` (piles posées), `shutter` (rideau de fer), `vroom`, `skid` (freinage),
  `tolls:<durée>` (péages en accéléré), `boom` (coup sourd sous le plancher), `boing` (rebond), `pops3` (trois petits pops), `crack`
  (planches qui cassent), `slow` (un moteur qui ralentit et s'arrête), `clonk` (il repart d'un coup), `bounce:<Hz>` (une pièce qui rebondit ;
  520, 620, 720 = trois notes qui montent), `snap` (une barre de métal qui casse), `shutup` (un rideau de boutique qui se lève),
  `clank` (une barre chargée qui se verrouille), `crash` (elle tombe au sol), `bell` (deux coups de cloche), `ticks2` (tic, tac),
  `squeak:<durée>` (un chiffon qui frotte), `wave` (une vague qui casse), `slide` (un sifflet qui descend, pour un dézoom), `duck` (un canard en
  plastique), `drain` (l'eau qui s'en va), `plug` (un bouchon qui saute), `tap:<durée>` (un robinet), `splash` (un bond dans l'eau),
  `spoon` (une cuillère sur une assiette). Un son fait par un objet du décor, pas du panneau : `scene: true`
  (le contrôle regarde alors la scène). Un bruitage ne s'arrête jamais net : il s'éteint
  en 0,05 s au moins (`media-judge` le mesure : `audio_dropouts`). `mix` affiche « À BAISSER » si un
  son long couvre la voix : baisser son `gain`, ou lui donner son propre silence (`pause` de la réplique d'avant) s'il doit être fort.
- `camera.ts` : `SHOTS`, les plans. La caméra recadre le même décor, les personnages ne changent pas.
  - `wide` : tout le monde. Quand le panneau porte l'information (calcul, graphique).
  - `medium` (sur quelqu'un) : celui qui parle et ses gestes. `close` : une chute, un choc, une réaction muette.
  - Couper sur le premier mot d'une réplique ou sur un mot fort. `move: 0.6` = mouvement doux ; `hit: true` =
    impact sur la coupe, `hit: B.bonk` = impact à un moment du plan ; une seule fois par épisode.
  - 10 à 16 plans, chacun de 1 à 7 s, jamais deux fois de suite le même cadrage sur la même personne.
    Au moins 3 gros plans, dont une réaction de quelqu'un qui ne parle pas.
  - La fin (`cta`) est toujours en plan large fixe : le code l'impose.
  - En `medium` ou `close`, un voisin qui serait coupé par le bord est écarté tout seul du cadre (`scene/camera.ts`).
    Regarder quand même la première et la dernière image de chaque plan : une main levée peut dépasser.
- `acting.ts` : `BASES` (Sacha = `MENTOR_BASE`, ne pas changer) et `buildKeys()`. Une action par beat
  (anticiper, agir vite, tenir), rien d'immobile plus de 2,5 s, celui qui écoute réagit aussi.
  Sacha finit TOUJOURS par `...mentorCTA()`, chaque élève par `...sideCTA()`.
  Helpers : `emo`, `arms`, `both`, `set`, `gaze` (`rig/keys.ts`), poses `ARMS`/`EMO` (`rig/Character.tsx`).
  En plan large, grands gestes avec le bras côté Sacha (Nino `r`, Bertrand `l`) : l'autre sort du cadre, il reste sur le bureau (`desk`).
  Une pose qui change sur une coupe doit être complète dès la première image du nouveau plan : `on(coupe)` et `hands(coupe, pose)`
  dans `episodes/008-frais/src/acting.ts` (`both` décale le bras droit de 0,07 s, ça se voit). Mains qui s'écartent pour montrer
  un écart : `palms`, même fichier (les avant-bras tournent par l'extérieur, +360, au lieu de croiser la poitrine).
  Bras (`reach(côté, x, y, sens)`) : poings en l'air ou main montrée sur le côté = sens -1, le coude reste bas et dehors (`up` et `low` dans
  `episodes/010-tendance/src/acting.ts`) ; avec +1 le coude monte plus haut que l'épaule et l'avant-bras balaie le visage. Menton posé
  sur le poing = +1, coude sur le bureau. Perdre l'équilibre : `wobble` (`Extra.tsx` du 010). Vérifier avec `node hands.mjs` dans `video/`
  (quelques secondes, sans rendu).
  Avant le gros plan d'un voisin, reposer les mains de l'autre SUR la coupe : une main restée levée entre dans le cadre du voisin.
  Mains levées qui doivent redescendre en plan large : coude à 190 au lieu de -170 (même dessin), elles passent devant la
  poitrine au lieu de balayer le voisin.
- `Extra.tsx` : ce que l'épisode ajoute dans le bureau, par les crochets que `Scene.tsx` appelle : `live` (un bras qui suit
  un objet), `Held` (un objet tenu), `Hat` (sur une tête), `Back` (sur le mur, derrière tout le monde : une autre pièce, la lumière
  éteinte), `Air` (par-dessus tout, par exemple de la neige), `things` (facultatif : les objets du bureau sautent, la tasse disparaît),
  `outfit(id, t)` (facultatif : un élève change de tenue ; ignoré pour Sacha). Les deux facultatifs sont cherchés par leur nom dans `Scene.tsx` :
  un fichier qui ne les a pas marche aussi. Le fichier doit exister : `serie/modele/Extra.tsx` est la version
  vide. Exemples complets : `episodes/006-plan/src/` (objets jonglés), `episodes/007-journal/src/` (lampe qui tourne, souvenirs
  chez Nino, lingot avec des yeux : `GoldGuy`), `episodes/008-frais/src/` (tout le décor change : route, voiture, guérite de péage),
  `episodes/009-support/src/` (le bureau et le panneau sont un seul immeuble : un lingot saute en bas, puis traverse le bureau),
  `episodes/010-tendance/src/` (de petits élèves en pied sur un escalator qui défile, `People.tsx` ; une tenue et un chapeau achetés dans la boutique du panneau).
  `episodes/011-bougies/src/` (le même objet au même moment dans la scène et dans le panneau : une barre, `Lifter.tsx` ; un corps entier en pied, assis ou sur le dos).
  `episodes/012-dezoome/src/` (un seul monde dessiné une fois et regardé de plus ou moins loin : `world.ts` donne la caméra du panneau, avec un
  zoom en échelle logarithmique ; le décor du bureau révèle la même chose au même moment ; un invité à table dans le panneau, `Soup.tsx`).
  Mains en plus des poses : `pinch` et `pinchOpen` (deux doigts qui zooment), `shaka` (`rig/parts.tsx`) ; `armK` dans une pose allonge (plus de 1) ou raccourcit (moins de 1) les bras.
  Jamais sur Sacha. En gros plan, rien ne passe devant un visage (pièce, coupe, sangle), et une casquette cache le haut du front :
  regarder les cheveux en grand (`SCALE=1`). Une main tenue près de son épaule (carnet, loupe) :
  `reach(côté, x, y, -1)`, sinon le bras passe devant la bouche.
  Dans `acting.ts`, `mouth: 'X'` ferme la bouche d'un élève pendant qu'on entend sa voix (souvenir), `'D'` = bâillement ; remettre `''` après.
- `Panel.tsx` : le panneau du bas, par sections calées sur les répliques. Blocs prêts dans `ui/blocks.tsx`
  (`Headline`, `Bar`, `Row`, `Recap`, `Stamp`, `Rule`, `Notice`) et `ui/kit.tsx` (`Card`, `Chart`, `Pill`, `show`,
  `ci`, `fmt`, `money`, `reveal`, `priceAt`). Tout reste dans `SAFE` (x 120 à 960, y 892 à 1480).
  Si le prix raconte l'histoire : `ui/live.tsx` (un seul graphique vivant : `Candles`, `Level`, `Rider` = la tête d'un
  élève posée sur le prix, `Say` = bulle, `Tag`, `BigButton` + `Finger` (le doigt vient d'en bas : de côté, il passe sous les boutons TikTok), `Rewind`, `Big`), exemple dans l'épisode 005.
  Les trois marchés dessinés : `Piece` dans `ui/markets.tsx`. Un trade dans une appli (entrée, stop, objectif, bouton) : `Plan` dans
  `episodes/006-plan/src/Panel.tsx`.
  Pas d'effet d'une seule image (ampoule qui scintille, éclair) : ça se voit comme un accroc de la vidéo. La lumière s'éteint ou s'allume d'un coup.
  Quand un personnage du panneau passe à un prix, ce qui est posé là (la tête d'un élève, son clic) se dessine derrière lui, jamais sur
  ses yeux (009 : `Flat`, `Click`, `Front`, `Money`, dans cet ordre).
  Changer de visuel sans trou : l'ancien reste jusqu'à l'image où le nouveau arrive (pas de fondu de sortie avant une coupe) ; si le
  nouveau se remplit mot par mot, montrer d'abord ses cases vides (cartes « en chargement » : `Rows` dans l'épisode 006).
  L'échelle ne change jamais pendant que des bougies bougent ; un chiffre important reste au moins 1,5 s.
  Garder `<FormationCTA …/>` (section finale qui commence à `END`, la coupe vers le plan large : la chute garde l'écran jusqu'au bout), la dernière pastille
  `CTA_PILL` et `<Notice />` (la mention légale, lisible et au-dessus du texte TikTok ; elle remplace `<Disclaimer />`).
  **Un visuel nouveau par épisode** (graphique qui se construit, jauge, calculatrice, calendrier, avant/après…) :
  pas une pile de cartes du début à la fin. Une section ne commence jamais avec la carte du haut toute seule.
- `series.ts` : les bougies fictives (`makeSeries`, voir `episodes/001-*/src/series.ts`) si l'épisode a un graphique.

Contrôle obligatoire (boucle « rendre puis regarder ») :

```bash
bash tools/produce.sh mix
bash tools/produce.sh draft /tmp/brouillon      # 1 min : vidéo demi-taille, planches à 2 images/s, contrôles automatiques
```

`tools/qa.py` échoue si : panneau vide entre deux visuels (même une seule image : ça se voit comme un flash), contenu sous les boutons ou le texte TikTok, son sans rien
qui bouge, plan trop court ou trop long, nombre séparé de son unité dans un sous-titre. Corriger jusqu'à `qa ok`.
Puis ouvrir TOUTES les planches `sheet_*.png`, et `moments_*.png` (les images autour de chaque coupe et de chaque son :
main ou visage coupé, deux éléments superposés pendant un changement). En grand : `produce.sh stills <dir> <secondes…>`.
Les gestes rapides ne se voient sur aucune planche : le brouillon affiche `mains : …` (`video/hands.mjs` lit le jeu et liste les bras qui
passent devant un visage ou un cou). Regarder chaque passage image par image, `stills <dir> 45.1..45.4` (une plage = toutes ses images),
et faire pareil pour tout objet tenu ou tiré : dans le 008, Nino avait deux mains droites pendant cinq images quand le rideau tombait
(celle du personnage et celle dessinée par-dessus la barre). Une main redessinée devant un objet se pose exactement sur l'autre. Un objet qui pivote près d'un visage (la cuillère du 012) : le raccourcir pendant qu'il tourne,
comme vu de face, pour qu'il passe à côté des yeux.
Sur le rendu final, une fois : `produce.sh strip <mp4> <dir>` (la scène à 10 images/s, le panneau à 5) et ouvrir toutes les bandes. C'est là
qu'on voit ce qui ne dure qu'un quart de seconde, comme la petite barrière du 008 qui cachait le « 3 » de « 3 $ » avant de tomber : un
chiffre se dessine toujours devant ce qui bouge, avec un contour couleur panneau (`paintOrder: 'stroke fill'`).
Vérifier ce qu'un script ne voit pas :

1. sans le son, on comprend l'erreur puis la règle rien qu'avec les images et les sous-titres ;
2. à chaque instant, l'image montre ce que la voix dit (le mot « pip » arrive avec un pip à l'écran) ;
3. aucun texte coupé, à la ligne tout seul, ni recouvert par un tampon ou une main ; rien qui dépasse derrière une carte
   (un graphique caché doit disparaître complètement, pas rester estompé) ; dans une petite étiquette, lire le texte en grand (`SCALE=1`) : il ne
   touche aucun bord, et les milliers se séparent (« 49 000 » avec une vraie espace insécable, l'espace fine se referme) ;
4. pas de main ni de visage coupé de façon gênante par le bord du cadre ;
5. les personnages regardent la bonne personne et leur émotion colle à la réplique ;
6. la chute fait sourire : gros plan sur la réaction, tenu au moins 1 s ; encore mieux si la dernière image répond à la première
   (007 : le lingot accusé au début tient la lampe à la fin) ;
7. un seul élément attire l'œil à la fois ; les chiffres importants sont les plus gros ;
8. l'épisode ne ressemble pas au précédent (accroche, visuel principal, chute différents).

Noter chaque défaut avec sa seconde, corriger, refaire le brouillon. Au moins deux passages complets.

## 5. Rendu et contrôles

```bash
bash tools/produce.sh lock                          # doit passer
bash tools/produce.sh render episodes/NNN-slug      # MP4, .srt, contact.png, checks.json, src/
```

Lancer le rendu en tâche de fond (3 min) et regarder le reste pendant ce temps. `REUSE=1 bash tools/produce.sh render …` refait
seulement l'export et les contrôles, sans recalculer les images. Après une dernière correction :
`python3 tools/samepix.py avant.mp4 après.mp4` liste les moments et les zones qui ont changé (rien d'autre ne doit avoir bougé).

`checks.json` : durée 35-55 s, `lufs` entre -15 et -13, `freezes_over_2_5s` = 0, `qa.ok` = true. Regarder `contact.png`.
Réécouter le fichier livré sans le texte : `bash tools/produce.sh hear episodes/NNN-slug/NNN-slug.mp4` (la compression fait
ressortir un mot faible que `hear` seul avait laissé passer). « PERDU » : essayer d'abord une autre prise de `sound/cb/takes/` (la copier dans
`sound/cb/lNN.wav`, corriger `take` et `dur` dans `sound/cb/report.json`, puis `timeline`, `mix`), sinon refaire la réplique ; puis le rendu.
« À froid : … » : du jargon que le modèle ne connaît pas (« trades »), compris dès qu'il sait que ça parle de trading ; garder
la meilleure prise et demander à la personne d'écouter ce mot.
Juger la vidéo avec le skill `media-judge` (lire son SKILL.md, `--platform tiktok --size 1080x1920`) : **ouvrir la preuve
de chaque alerte**, puis la corriger ou l'écarter avec une raison écrite. Jamais « comme l'épisode d'avant ».
Une alerte non vérifiée se dit telle quelle à la livraison. Corriger ce qui est faible, puis refaire le rendu.
Il met 6 à 8 minutes : le lancer en tâche de fond dès le premier rendu complet, faire le passage à l'œil pendant ce temps,
puis regrouper toutes les corrections dans un seul dernier rendu.

## 6. Livrer

- `episodes/NNN-slug/post.md` : légende TikTok (2 lignes max, question ou promesse), 4-6 hashtags
  (#trading #gold #xauusd #bitcoin #nasdaq #tradingdebutant ; pas de #bourse ni #actions), la mention « Exemple fictif, pas un conseil en
  investissement. » et le rappel « Ma formation : lien en bio ». Finir par le bloc « Avant de publier » : la seconde
  de l'image de couverture, ce qui ne vaut que pour cet épisode (date, heure), et la ligne « Ta marque » avec son lien, à recopier de
  `episodes/006-plan/post.md` : la personne vend sa formation, TikTok demande de le déclarer.
- Mettre à jour la ligne du thème dans `serie/themes.md` (ajouter « (FAIT, NNN) »).
- `git add` du dossier `episodes/NNN-slug` (MP4 compris, ~10 Mo), des fichiers d'épisode et de tout
  nouveau personnage ; commit `Épisode NNN : <thème>` ; push sur la branche de la session.
- Envoyer à la personne, avec l'outil d'envoi de fichiers : le MP4 et `post.md`. Message court : le thème,
  la règle du jour, la durée, ce qui a été vérifié, les défauts qui restent s'il y en a, et ce qu'elle doit
  écouter elle-même (la voix générée n'est pas écoutée par l'agent, seulement transcrite).
- Un épisode en retard : chercher la vraie cause avant de l'expliquer. Le 25/12/2026, la conversation n'était pas « en veille » : l'abonnement avait
  atteint sa limite d'utilisation (« You've hit your weekly limit » dans la conversation), et aucun déclenchement ne pouvait travailler.

## Interdits

- Parler d'actions, d'entreprises cotées ou d'une paire de devises : seulement le gold, le Bitcoin et le Nasdaq.
- Refaire ou modifier un épisode déjà livré, sauf si la personne le demande.
- Toucher au mentor (look, voix, place, réplique et carte de fin) ou re-sceller `serie/lock.json`.
- Promettre des gains, donner un vrai signal, citer un vrai broker, une vraie personne ou une vraie marque.
- Copier les personnages ou la marque d'une autre chaîne.
- Publier quoi que ce soit en ligne : la personne poste elle-même.
