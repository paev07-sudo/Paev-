# Production quotidienne — « Dans ma ville », nouveau style (à partir de l'épisode 005)

Une histoire improbable par jour, en 3D façon blocs, avec de belles scènes : gros plans, lumières qui changent avec
l'émotion, objets lisibles à l'image. Moteur : `tiktok-univers/moteur/blocs/` (lire `LISEZMOI.md`). Modèles : `tiktok-univers/blocs/009-photo/` (le plus récent : rires puis tendresse), `008-portes/` (rires puis larmes),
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
- [x] **Cadeaux** → épisode 007, livré pour le 24 décembre.
- [x] **Portes** → épisode 008, livré pour le 25 décembre.
- [x] **Taille** → épisode 009, livré pour le 26 décembre.
- [ ] **Poignet (pour le 27 décembre, épisode 010, voix 04, rires puis larmes)** → **tout est prêt dans `blocs/010-poignet/`** : texte, voix, les 45 plans (vus un par un sur planche) et les bruitages.
  Il reste : relire une planche avec les durées définitives, `constance`, `produire.sh`, les contrôles, l'envoi, la ligne du JOURNAL. Objets et décors du même épisode : `src/poignets.js`.
  L'histoire : on naît avec ses derniers mots sur le poignet. Le narrateur a un dessin que personne ne lit (un pouce sur une joue) ; Malo, qui n'entend pas, a un cornet de frites et en a peur.
  Double retournement : le dessin est le geste que Malo fait chaque soir, « à demain » ; et le nom que Malo lui a donné en langue des signes, c'est « Frites ».
  Le geste est le vrai en LSF : le pouce touche la joue, puis part vers l'avant (décrit ainsi par plusieurs sites de vocabulaire LSF trouvés en recherche) ; ne pas en inventer d'autres.
  Ligne du JOURNAL : personnages = le narrateur aux boucles noires (t-shirt jaune), Malo, sa mère, l'électricien, la voisine et son chihuahua, l'oncle au guidon, le marié « Carrément », le maire, la prof à queue de cheval, les parents de la baraque à frites.
- [ ] **Pause (pour le 28 décembre, épisode 011, voix 02, rires puis tendresse)** → **texte déjà écrit : `blocs/011-pause/texte.txt`** (« La pendule de la cuisine » ; relancer `voix.py --brouillon` avant de caler les images).
  Chacun peut mettre le monde en pause une seule fois, une heure ; tout s'arrête sauf lui et ce qu'il touche. Papa a déjà utilisé la sienne et refuse de dire quand. La pendule de la cuisine a une heure d'avance :
  il la tenait dans ses mains à ce moment-là. Au dos, une date. Un mardi. On mangeait des pâtes. « Je me suis assis. Et je vous ai regardés. »
  **Le truc de la pause** : un gros « ⏸ » blanc et un compte à rebours (59:58…) en haut de l'image, comme sur une vidéo ; les figés ont `vie: 0`, une pose fixe et pas de clignement ; ce qui vole reste en l'air
  (pigeon, goutte de café, ballon, spaghettis) ; seul celui qui a appuyé bouge et garde une petite lumière chaude. Première image : une rue entière figée en plein mouvement (un café renversé suspendu, un chien en l'air), un seul enfant qui marche au milieu.
  Images à trouver : le nuage de farine de l'éternuement arrêté ; le boulanger qui s'excuse devant la file immobile ; la tante devant une montagne de coupes vides, puis le chien au coin, seul avec une cuillère ;
  le gardien qui mesure, tire des ficelles, s'installe, puis plonge du mauvais côté ; papa qui fait non de la tête sur trois fonds ; les deux aiguilles, l'horloge du téléphone à côté ; la pendule décrochée, la date au dos ;
  la cuisine figée vue par papa : la passoire en l'air, la sauce sur le nez, le rire, lui assis sur une chaise, la pendule sur les genoux qui fait tic-tac (seul bruit) ; « Les mardis, personne » : l'album photo, mariage, naissance, puis une page vide où il pose la date ;
  dernière image : le chien devant la vitrine des desserts, bras croisés. Personnages neufs : narrateur aux cheveux très courts et pull rayé vert d'eau, petite sœur à deux nattes, maman au tablier, papa barbu en chemise à carreaux.
- [ ] **Ombres (pour le 29 décembre, voix 04, rires puis tendresse)** : les ombres répètent tout. À midi, elles sont courtes, elles disent la vérité ; le soir, elles sont longues, elles exagèrent.
  Drôle : le poisson de l'oncle (sardine à midi, requin le soir). Chaque soir, mamie dit « J'ai déjà mangé ». À midi, son ombre a dit non. Fin : l'enfant pousse son assiette, « J'ai plus faim », et son ombre se tait.
- [ ] **Sommeil (pour le 30 décembre, voix 02)** : le sommeil se prête et se vend. Le plus riche de la ville est un chat. Un étudiant achète trois nuits avant l'examen. Maman, elle, prête toutes les siennes depuis neuf ans ;
  l'enfant l'apprend en trouvant les reçus. Une nuit, il lui rend tout. Le chat a fait un prix.
- [ ] **Promesses (pour le 31 décembre, voix 04)** : une promesse non tenue devient un caillou dans ta chaussure ; le maire ne marche plus. Bonnes résolutions de l'an dernier. À écrire.
- [ ] **Bonjour (pour le 1er janvier, voix 02)** : on n'a que mille « bonjour » par vie ; les « au revoir » sont gratuits. Le gardien de l'immeuble ne salue personne, on le croit méchant ; il a tout donné au même enfant,
  un par matin. Quand l'enfant revient, il ne lui en reste plus. « Alors il a dit au revoir. Et il est resté. »
- [ ] **Nuage (voix 04)** : chacun a sa météo au-dessus de la tête. La présentatrice sourit, il pleut sur elle. Tout le monde envie le garçon au grand soleil ; en vrai, à chaque câlin, il prend le nuage de l'autre et le vide seul le soir.
