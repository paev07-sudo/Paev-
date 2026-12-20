# RUNBOOK — produire l'épisode du jour

Pour l'agent qui produit l'épisode quotidien. Suivre les étapes dans l'ordre, sans en sauter.
Durée visée : 60 à 90 min. Le résultat : une vidéo MP4 9:16 prête à poster, sa légende, ses sous-titres.

Lis d'abord `serie/BIBLE.md` (règles de la série, mentor verrouillé). Le projet de référence est
l'épisode 1 (`episodes/001-trois-erreurs/`) : la structure du code d'un épisode est la sienne.

## 0. Préparer la machine (10-15 min, une fois par session)

```bash
cd <repo>/serie-trading
bash tools/setup.sh                    # idempotent : npm, venv Chatterbox + faster-whisper, Rhubarb, modèles
bash tools/produce.sh lock             # doit dire "mentor lock ok" ; sinon restaurer depuis git, ne PAS re-sceller
```

Le rendu utilise Chromium déjà installé (`video/remotion.config.ts`). Les polices sont locales (`video/public/fonts`).

## 1. Choisir le thème

Numéro du jour : `python3 -c "import datetime;print((datetime.date.today()-datetime.date(2026,12,21)).days+3)"`.
Prendre la ligne de ce numéro dans `serie/themes.md` (thème, erreur jouée, règle). Dossier de sortie :
`episodes/NNN-<slug-court>/` (NNN sur 3 chiffres).

## 2. Écrire (skills : `video-script`, `character-passport` si nouvel élève)

Lire `.claude/skills/video-script/SKILL.md` et l'appliquer. Écrire :

- `facts.md` : les faits du thème, avec source pour tout chiffre réel. Montants d'exemple : fictifs et ronds.
- `script.md` : format du skill (en-tête `format/length/ratio/wpm/…`, tableau des beats, Hooks, Sources).
  Structure de la BIBLE § 3. 12 à 16 répliques courtes (une respiration chacune), 35 à 45 s de voix
  avant la fin fixe. Sacha a la bonne méthode, les élèves font l'erreur avec aplomb, une chute drôle.
  `python3 ../.claude/skills/video-script/scripts/check_script.py script.md` → 0 FAIL.
- `sound/lines.json` : garder le bloc `voices` tel quel (Sacha verrouillé). Une entrée par réplique :
  `id` (l01, l02…), `who`, `text` (affiché, sous-titres), `say` (pour la voix : chiffres en toutes lettres,
  « trade » s'écrit « trède », « % » s'écrit « pour cent », « $ » « dollars »), `pause` (0.1 à 0.45 s).
  La **dernière** entrée est toujours la ligne `cta` copiée telle quelle de l'épisode précédent
  (`"fixed": "sound/fixed/cta_sacha.wav"`). Ne jamais la régénérer.
- Pour un nouvel élève : fiche `serie/cast/<id>.md` (skill `character-passport`), dessin dans
  `video/src/rig/cast.tsx` (ne pas toucher au bloc SACHA), entrée dans `CAST`, `SEATS`, `ORDER`/`SEED` de
  `Scene.tsx`, voix de référence `sound/refs/ref_<id>.wav` + `voices.<id>` (`ref`, `ex` 0.6, `cfg` 0.5).

## 3. Voix (skill : `video-sound`)

```bash
rm -f sound/cb/*.wav sound/cb/report.json
bash tools/produce.sh voices 3          # 3 prises max par réplique, la meilleure gardée (transcription)
bash tools/produce.sh timeline          # fichiers de ligne, timings mot à mot, lip-sync -> timeline.json
```

Chaque ligne affichée par `timeline` doit être entendue mot pour mot (colonne `heard` ; de petites variantes
d'orthographe comme « trèdes »/« trades » ou « 4 »/« quatre » sont normales, un mot manquant ou ajouté ne l'est pas). Si une réplique
est fausse ou contient des mots en trop : `bash tools/produce.sh voices 4 l07` puis relancer `timeline`.
Ne jamais modifier `sound/refs/ref_sacha.wav` ni les réglages `voices.sacha`.

## 4. Image (skills : `remotion-motion-graphics`, `caption-styles`, `title-design`, `maps-and-data-motion`, `social-overlays`)

Réécrire les fichiers d'épisode en partant d'un épisode existant (`episodes/*/src/`) : 001 = graphique en
bougies, cartes P&L, jauge, checklist ; 002 = outil de position (zones risque/objectif), pastilles de trades,
lignes de calcul, cartes récap. Copier, puis adapter :

- `video/src/episode/acting.ts` : `BASES` (Sacha = `MENTOR_BASE`, ne pas changer) et `buildKeys()`.
  Clés ancrées sur les mots (`W('l04', 'mot')`). Une action par beat, rien d'immobile plus de 2,5 s.
  Sacha finit TOUJOURS par `...mentorCTA()`, chaque élève par `...sideCTA()`.
  Helpers : `emo`, `arms`, `both`, `set`, `gaze` (`rig/keys.ts`), poses `ARMS`/`EMO` (`rig/Character.tsx`).
- `video/src/episode/Panel.tsx` : le panneau du bas, par sections calées sur les répliques (`sections()`).
  Utiliser le kit `video/src/ui/kit.tsx` (`Card`, `Chart`, `Pill`, `Avatar`, `show`, `ci`, `fmt`, `money`,
  `reveal`, `priceAt`) ; garder `<FormationCTA …/>` (section finale qui commence à `L('cta').start - 0.3`),
  la dernière pastille `CTA_PILL` et `<Disclaimer />`. Un visuel nouveau par épisode est bienvenu
  (jauge, checklist, calculatrice, calendrier, comparatif avant/après) ; chiffres qui comptent (count-up),
  entrées sur 3 propriétés, jamais d'easing linéaire.
- `video/src/episode/series.ts` : les bougies fictives (`makeSeries`, voir `episodes/001-*/src/series.ts`) si l'épisode a un graphique.
- `sound/sfx.json` : 3 à 8 accents sur des événements visibles (le tap de la fin est ajouté tout seul).

Contrôle obligatoire (boucle « rendre puis regarder ») :

```bash
cd video && npx tsc --noEmit && cd ..
bash tools/produce.sh mix
bash tools/produce.sh stills /tmp/stills 1 4 8 12 16 20 24 28 32 36 40 43
```

Ouvrir `sheet.png` puis les images utiles en grand, et corriger : textes coupés ou qui débordent,
sous-titres sur une seule ligne, pastille lisible, rien d'important à droite de x=888 ni sous y=1500
(interface TikTok), personnages qui regardent la bonne personne, panneau jamais vide plus de 2 s.
Recommencer jusqu'à ce que tout soit propre.

## 5. Rendu et contrôles

```bash
bash tools/produce.sh lock                          # doit passer
bash tools/produce.sh render episodes/NNN-slug      # MP4, .srt, contact.png, checks.json, src/
```

`checks.json` : durée 35-55 s, `lufs` entre -15 et -13, `freezes_over_2_5s` = 0. Regarder `contact.png`.
Juger la vidéo avec la grille du skill `media-judge` (lire son SKILL.md) et corriger ce qui est faible.

## 6. Livrer

- `episodes/NNN-slug/post.md` : légende TikTok (2 lignes max, question ou promesse), 4-6 hashtags
  (#trading #tradingdebutant #bourse #forex …), la mention « Exemple fictif, pas un conseil en
  investissement. » et le rappel « Ma formation : lien en bio ».
- Mettre à jour la ligne du thème dans `serie/themes.md` (ajouter « (FAIT, NNN) »).
- `git add` du dossier `episodes/NNN-slug` (MP4 compris, ~10 Mo), des fichiers d'épisode et de tout
  nouveau personnage ; commit `Épisode NNN : <thème>` ; push sur la branche de la session.
- Envoyer à la personne, avec l'outil d'envoi de fichiers : le MP4 et `post.md`. Message court : le thème,
  la règle du jour, la durée, ce qui a été vérifié, et ce qu'elle doit écouter elle-même (la voix générée
  n'est pas écoutée par l'agent, seulement transcrite).

## Interdits

- Toucher au mentor (look, voix, place, réplique et carte de fin) ou re-sceller `serie/lock.json`.
- Promettre des gains, donner un vrai signal, citer un vrai broker, une vraie personne ou une vraie marque.
- Copier les personnages ou la marque d'une autre chaîne.
- Publier quoi que ce soit en ligne : la personne poste elle-même.
