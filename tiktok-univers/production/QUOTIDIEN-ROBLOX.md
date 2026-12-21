# Production quotidienne — « Dans ma ville », style Roblox (à partir de l'épisode 003)

Une histoire par jour, en personnages blocs façon Roblox, construite autour d'une **tendance du moment**
(phrase culte, geste, son). Moteur : town-story-engine (MIT) + nos ajouts dans `tiktok-univers/moteur/roblox/`.

## 0. Règles qui ne bougent jamais

1. La première phrase commence **exactement** par « Dans ma ville, » + la règle + sa conséquence visible (≤ 18 mots).
2. Une **tendance** porte l'histoire : la phrase culte est dite par la voix et montrée par un geste
   (`six_seven`, `huss`, `tchiki`, `danse`) et un panneau (`signs`). Tendances déjà utilisées : voir `JOURNAL.md`.
3. **Pas de musique ni de son protégé dans la vidéo** (« Allô doudou », extraits de chansons, voix d'influenceurs) :
   la voix les **dit**, et le vrai son s'ajoute dans l'application TikTok (bibliothèque de sons, sous licence).
   Les phrases cultes courtes (« six seven », « huss », « tchiki brr ») peuvent être dites par notre voix.
   **Musique de fond choisie : « Numbers » de TEMPOREX**, ajoutée dans l'app TikTok (volume du son ≈ 15-20 %,
   « son original » ≈ 100 %). La vidéo sort donc sans musique (voix + bruitages) pour laisser la place.
4. Pas de personnes réelles, pas de personnages de marques, pas de logo Roblox. Les avatars du moteur restent dans
   le moteur (jamais copiés dans ce dépôt, jamais vendus dans le kit).
5. Structure qui marche (observée sur les références de juillet-décembre 2026) :
   - règle + 3 vignettes rapides « Le boulanger ? … Le facteur ? … Même mamie. » (≈ 10 s)
   - « Moi, c'est X » : le seul à qui la règle pose problème
   - 3 échecs très courts (« À l'école ? Par terre. »)
   - un enjeu en ville (maire, défi, 1 000 000 €) + une astuce trouvée (le « loophole »)
   - climax d'action où l'astuce gagne, compteur ou répétition qui monte
   - dernière phrase : retour de la tendance, en chute comique. Jamais de morale.
6. Durée 45-75 s (≈ 180 mots/min avec la voix 04 : 140 à 220 mots). Phrases très courtes, langage parlé.
7. Tout public. Ne jamais annoncer de nombre de vues.

## 1. Alternances

- Voix : jour impair `"02"` (Chatterbox), jour pair `"04"` (Piper). Écrit dans `plan.src.json` → `"voix"`.
- Décors : varier parmi `school_front school_hall cafeteria driveway bedroom park playground dining_room doctor_office baseplate`.
- Personnages : `python make_video.py cast` (image `assets/cast_lineup.jpg` du moteur). Changer le héros chaque jour.

## 2. Fichiers d'un épisode

```
tiktok-univers/roblox/NNN-titre/
  plan.src.json     ← la seule chose à écrire (format du moteur, "at": "@mot" accepté)
  plan.json         ← généré (indices de mots)
  check.txt         ← rapport de contrôle du moteur
  rendu/NNN-titre.mp4  ← vidéo finale (ignorée par git)
```

Production : `bash tiktok-univers/moteur/roblox/produire-roblox.sh tiktok-univers/roblox/NNN-titre`
(installe le moteur si besoin → voix FR → contrôle → rendu 720p → agrandi 1080x1920). ≈ 1 h 30 pour 60 s.

## 3. plan.src.json — l'essentiel

- `cast` : rôle → avatar (`"noe": "kai"`). Une phrase = un `beat` : `text`, `set`, `place` (`[x, y, yaw]`,
  la caméra est du côté **+y**, yaw 0 = face caméra), `do` (actions), `signs`, `shots`, `life` (figurants).
- `"at": "@mot"` = début de ce mot dans la phrase (`"@seven#3"` = 3e « seven », `"@huss+0.1"` = décalage).
- Verbes du moteur : `walk run fall fall_back drop jump hop pose wave point shock face look hold sit lie sleep eat give`…
  (docstring de `bounce/tools/plan_story.py`). Nos verbes : `danse` (until/dur), `six_seven` (until/dur), `huss`,
  `tchiki` (until/dur).
- Pas de guillemets « » ni de didascalies dans `text` ; écrire `boulangère?` collé (la ponctuation seule ferait un sous-titre vide).
- Phrase 1 = accroche : un mouvement fort dès la première seconde (course + chute, foule, objet qui tombe).
- Corriger **tous** les problèmes de `check.txt` (BACK, BLOCK, overlap, CLIP) : personnages face caméra,
  plus écartés (≥ 4 unités), plans explicites `shots` avec `az` proche de 0, `life: [0, 0]` dans les plans serrés.
- Vérifier quelques images rendues (`segs/N/frames/*.png` du clip dans le moteur) avant de livrer.

## 4. Livraison

1. Copie légère : `ffmpeg -i rendu/NNN-titre.mp4 -c:v libx264 -crf 21 -c:a copy tiktok-univers/NNN-titre.mp4`.
2. Ligne dans `JOURNAL.md` (date, titre, style roblox, voix, règle, tendance, durée).
3. Commit + push de `plan.src.json`, `plan.json`, `JOURNAL.md` (jamais les vidéos ni les avatars).
4. Envoyer la vidéo dans la conversation avec titre + description TikTok + le son de tendance conseillé à ajouter
   dans l'app (et à quel moment).
