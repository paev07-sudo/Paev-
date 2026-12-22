# Production quotidienne — « Dans ma ville », nouveau style (à partir de l'épisode 005)

Une histoire improbable par jour, en 3D façon blocs, avec de belles scènes : gros plans, lumières qui changent avec
l'émotion, objets lisibles à l'image. Moteur : `tiktok-univers/moteur/blocs/` (lire `LISEZMOI.md`). Modèles : `tiktok-univers/blocs/005-souvenirs/` (émotion) et
`tiktok-univers/blocs/004-tchiki-brr/` (rires, tendance).
Références du style (à ne jamais copier : ni personnages, ni histoires, ni phrases) : @novembreville et @cityofmoussa.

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

- 230 à 310 mots, 75 à 105 s, phrases de 3 à 12 mots, langage parlé, au présent. 170 à 210 mots/min.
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
- [ ] **Cadeaux (pour le 24 décembre)** → **texte déjà écrit : `blocs/007-cadeaux/texte.txt`** (épisode 007, voix 02). Plus tu penses à quelqu'un, plus ton
  cadeau est lourd ; acheté la veille, il s'envole. Nour attend son papa routier, toujours en retard, dont le camion roule à dix à l'heure. Il apporte un cadeau
  minuscule ; la balance affiche zéro… puis craque : le paquet traverse la place, la cave, le parking et le métro. Le camion n'était pas lent, il portait ça.
  Dernière image : la carte cadeau qui dépasse la lune. À créer : camion (penché côté passager, plaque « NOUR » derrière le pare-brise), grue, balance, escargot,
  carte cadeau, sous-sols (cave, parking, métro), cabine du camion, espace avec la lune.
- [ ] **Taille** : ta taille dépend de ta moyenne à l'école.
- [ ] **Poignet** : tout le monde naît avec ses derniers mots écrits sur le poignet.
- [ ] **Ombre** : chacun peut prêter son ombre, et l'ombre prêtée raconte tout ce qu'elle a vu.
- [ ] **Promesses** : une promesse non tenue devient un caillou dans ta chaussure ; le maire ne marche plus.
- [ ] **Portes** : chaque porte claquée par colère disparaît ; il reste une seule porte chez les voisins du 12.
- [ ] **Bonjour** : on n'a droit qu'à cent « bonjour » par vie ; le gardien d'immeuble en est à quatre-vingt-dix-neuf.
