# Production quotidienne — « Dans ma ville », nouveau style (à partir de l'épisode 005)

> **EN PAUSE depuis le 26 décembre 2026.** L'utilisateur a demandé de ne plus faire de vidéos tant qu'il ne le redemande pas : ne rien fabriquer, ne rien envoyer, ne pas réactiver la tâche de nuit sans son accord.
> Travail mis de côté : épisode 017 « Le caillou dans la chaussure » (texte, voix, mise en scène et bruitages finis, il ne manque que le rendu avec `produire.sh`) ; épisode 018 « Mille bonjours » (texte et premier jet de mise en scène dans `blocs/018-bonjour/`, module `bonjour.js` à copier dans `moteur/blocs/src/` et `main.js.diff` à appliquer, pas de voix, plans jamais regardés).

Une histoire improbable par jour, en 3D façon blocs, avec de belles scènes : gros plans, lumières qui changent avec
l'émotion, objets lisibles à l'image. Moteur : `tiktok-univers/moteur/blocs/` (lire `LISEZMOI.md`). Modèles : `tiktok-univers/blocs/013-nuit/` (le plus récent : 50 plans, dix décors neufs, un animal pour héros, retournement par le rêve), `012-ombres/` (ombres qui jouent), `011-pause/` (monde figé), `010-poignet/`, `009-photo/` (géant et minuscule), `008-portes/`,
`005-souvenirs/` (émotion) et `004-tchiki-brr/` (rires, tendance).
Références du style (à ne jamais copier : ni personnages, ni histoires, ni phrases) : @novembreville et @cityofmoussa.

**Un jour d'avance** : la nuit, on fabrique l'épisode du **lendemain**. Le JOURNAL porte la date de publication prévue ; s'il a déjà une ligne pour demain,
il n'y a rien à fabriquer.

## 0. Règles qui ne bougent jamais

1. La première phrase commence **exactement** par « Dans ma ville, ».
2. Règle, prénoms et personnages **jamais** déjà utilisés (`JOURNAL.md`). Une histoire originale, tout public.
3. Pas de musique ni de son protégé dans le fichier : « Numbers » de TEMPOREX s'ajoute dans l'app TikTok
   (volume du son ≈ 15-20 %, « son original » ≈ 100 %).
4. Pas de personne réelle, de marque, de logo Roblox ni d'avatar d'un jeu.
5. Ne jamais annoncer de nombre de vues. Ne jamais dire qu'une chose a été vérifiée si elle ne l'a pas été.
6. Voix du narrateur : épisode impair `02`, épisode pair `04`.

## 1. La recette (observée sur les deux références)

| moment | ce qui se passe |
|---|---|
| 0-3 s | « Dans ma ville, » + une règle folle **et** sa conséquence. Première image : l'objet magique ou la situation, en gros |
| 3-6 s | une 2e phrase qui précise la règle (« mais seulement si… », « on paye avec… ») |
| 6-20 s | trois exemples très courts, de plus en plus drôles. Le troisième est inquiétant : il cache le vrai sujet |
| 20-25 s | la **règle cachée** ou l'interdit qui préparera la fin (« ni repris, ni échangé ») |
| 25-45 s | un héros ordinaire + **une** personne qu'il aime. Un **objet planté** l'air de rien (la boîte à biscuits) |
| 45-60 s | l'injustice, le compte à rebours, le faux « tout est perdu ». Un silence |
| 60-80 s | le **retournement** : on comprend autrement tout le début. La règle elle-même donne la solution |
| fin | une phrase courte qui **reprend une blague ou un objet du début**. Jamais de morale expliquée |

- 170 à 250 mots, 65 à 80 s (les trois derniers épisodes : 72, 68 et 76 s), phrases de 3 à 12 mots, langage parlé, au présent. 170 à 210 mots/min.
- Un nouveau plan toutes les 1,5 à 2 s (45 à 65 plans). Jamais deux plans de suite avec le même cadrage.
- 40 % de gros plans, 8 à 12 plans « objet » (ticket, écran, panneau, boîte) où **on lit** quelque chose.
- La lumière raconte : clair et coloré → doré → violet/froid au plus bas → chaud à la fin. Flash-back en ambiance `souvenir`.
- Les répliques des personnages sont rares (4 à 6) et très courtes ; elles tombent sur un gros plan.
- Une tendance TikTok (« tchiki brr », « huss ») ne s'ajoute pas en décoration : elle **devient la règle** de la ville.
- Un chiffre qui bouge à l'image (degrés, âge, argent) tient le spectateur : on veut voir où il s'arrête.
- Test avant d'écrire les images : si on retire la dernière phrase, l'histoire perd-elle son sens ? Sinon, changer la fin.

## 2. Fabriquer l'épisode NNN

1. `JOURNAL.md` : numéro suivant, idées déjà prises. Choisir dans la banque (§ 4) ou inventer mieux.
2. Écrire `tiktok-univers/blocs/NNN-titre/texte.txt` (récit + repères), puis `python3 …/voix.py <ep> --brouillon` :
   lit la durée, les mots/min et les plans trop courts. Ajuster `vitesse`, `pause`, le texte.
3. Lancer la vraie voix en tâche de fond pendant l'écriture des images : `python3 …/voix.py <ep>`
   (dans une copie du dossier si on continue à modifier le texte ; seules les phrases changées sont refaites).
   Puis `python3 …/ecoute.py <ep>` : « 0 passage à vérifier », et relire les phrases dont l'oreille peut changer le sens.
4. Écrire `episode.js` (copier les plans de l'épisode modèle qui conviennent et changer personnages, décors, angles).
   Ajouter au moins **un décor ou un objet nouveau** par épisode pour que la ville grandisse.
5. Planches : `node …/rendu.mjs <ep> planche --u .1,.5,.95 --cols 9 --vw 222 --lignes 4 --jobs 4`. **Regarder toutes les pages**, corriger, recommencer.
   Une seule commande `planche` à la fois par épisode (deux en parallèle s'effacent l'une l'autre). `ouv` = flou : 3 à 5 quand deux visages ou un objet lointain doivent rester nets, 8 à 14 pour isoler un visage.
   Sous-titres : jamais sur une bouche, et `st` au maximum .8 (plus bas, la description TikTok les cache) ; tête la plus haute sous y ≈ .17 s'il y a un compteur.
   Puis `node …/rendu.mjs <ep> constance --jobs 4` (« chaque image est indépendante ») et `node …/sons.mjs <ep>` (liste des sons sans erreur).
6. `bash tiktok-univers/moteur/blocs/produire.sh <ep>` en tâche de fond suivie (délai maximum 7200000 ms ; relancer si elle s'arrête, elle reprend).
7. Contrôler la vidéo : `python3 …/controle.py <ep>` (images manquantes, noires, figées, sauts + planche), durée, son (≈ -14 LUFS), la première et la dernière image en grand.
   `python3 …/ecoute.py <ep> son` : chaque phrase clé doit être comprise malgré les bruitages.

## 3. Livrer

1. Envoyer `rendu/NNN-titre.mp4` (ou `-leger.mp4` si > 45 Mo) dans la conversation, avec titre, description TikTok
   (accroche + 3 à 5 hashtags) et le rappel « Numbers » de TEMPOREX dans l'app.
2. Ligne dans `JOURNAL.md`, puis commit + push de `texte.txt`, `episode.js`, `timings.json`, `JOURNAL.md` (jamais les vidéos).

## 4. Banque d'idées (à cocher quand elles sont prises)

- [x] **Anniversaires** → épisode 006, livré.
- [x] **Cadeaux** → épisode 007, livré pour le 24 décembre.
- [x] **Portes** → épisode 008, livré pour le 25 décembre.
- [x] **Taille** → épisode 009, livré pour le 26 décembre.
- [x] **Poignet** → épisode 010, livré pour le 27 décembre.
- [x] **Pause** → épisode 011, livré le 25 décembre.
- [x] **Ombres** → épisode 012, livré pour le 26 décembre.
- [x] **Sommeil** → épisode 013, livré pour le 27 décembre (l'idée des nuits prêtées par maman reste libre).
- [x] **Objets perdus** → épisode 015, livré pour le 29 décembre.
- [x] **Lettres (voix 04)** → épisode 016 « Les lettres jamais écrites » : la factrice apporte les lettres qu'on n'a jamais osé écrire. Le papa qui ne dit jamais rien en a écrit une par jour ; elles n'ont jamais tenu dans la boîte.
- [ ] **Promesses (pour le 31 décembre, voix 02)** → épisode 017 « Le caillou dans la chaussure », en cours : une promesse non tenue devient un caillou dans ta chaussure. Le 1er janvier tout le monde promet, le 2 toute la ville boite ; le maire ne marche plus, on le pousse. Règle cachée : le seul moyen d'enlever le caillou est de tenir la promesse, même en retard. La canne de papi n'est pas l'âge : un caillou tout usé, porté soixante ans (il avait promis la mer à mamie). Ils roulent toute la nuit ; le caillou finit dans l'eau, sur une plage de galets : toutes les promesses enfin tenues. Dernière blague : le maire promet de toutes les tenir. « Aïe. »
- [ ] **Bonjour (pour le 1er janvier, voix 04)** : on n'a que mille « bonjour » par vie ; les « au revoir » sont gratuits. Le gardien de l'immeuble ne salue personne, on le croit méchant ; il a tout donné au même enfant,
  un par matin. Quand l'enfant revient, il ne lui en reste plus. « Alors il a dit au revoir. Et il est resté. »
- [ ] **Prénoms (vers le 2 janvier, voix 02)** : il n'y a que cent prénoms en ville, on se les prête (étiquettes au-dessus des têtes, comme dans les jeux ; le chien a gardé « Jean-Pierre » ; la police ne peut pas appeler un voleur sans prénom, alors toute la rue s'arrête). Indice : quand maman appelle l'enfant, le vieux monsieur sans prénom du banc tourne toujours la tête. Le registre dit qu'il a donné le sien à un bébé, un jour où il n'en restait plus. L'enfant ne peut pas le rendre, alors il lui en offre un que personne n'a jamais prêté : « Papi ».
- [x] **Nuage (voix 04)** → épisode 014 « Grand soleil » : chacun a sa météo au-dessus de la tête. La présentatrice sourit, il pleut sur elle. Tout le monde envie le garçon au grand soleil ; en vrai, à chaque câlin, il prend le nuage de l'autre et le vide seul le soir.
