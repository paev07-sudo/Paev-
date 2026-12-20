# PHASE 1 : ANALYSE DES RÉFÉRENCES

*Date : 20 décembre 2026. Statut : en attente de validation.*

Légende utilisée dans tout le document :
- **[OBSERVÉ]** : vu ou mesuré directement dans les fichiers (images, transcription, mesures audio et vidéo).
- **[DÉDUIT]** : hypothèse raisonnable, non vérifiée.
- **[INCONNU]** : impossible à établir avec les éléments disponibles.

---

## 0. Ce qui a été analysé, et ce qui ne l'a pas été

| Source | Statut |
|---|---|
| Site `hypebrick.pages.dev` | **Analysé** (après ouverture de l'accès réseau) : pages `/novembre` et `/ville`, feuilles de style, scripts, 142 vignettes du kit, 15 aperçus de pages du guide, 10 extraits vidéo du kit. Voir la section 6. Je n'ai **pas** acheté le produit : le contenu réel du guide et du kit reste inconnu au-delà de ce que montre la page. |
| Vidéos fournies | **5 vidéos analysées** (tu en annonçais 3). |
| Skills | **18 skills trouvés dans cet environnement, pas 118.** Voir la section 7. |

Méthode appliquée aux vidéos :
- extraction d'une image toutes les 3 s (planches contact) et de l'accroche image par image (0 à 4 s) ;
- détection automatique des changements de plan (seuil de scène ffmpeg 0,25) ;
- transcription complète de la voix (Whisper « small », en français), dans `annexes/` ;
- mesure du volume, des silences, de la hauteur de voix par réplique et du débit de parole.

| # | Compte | Titre (déduit) | Durée | Plans | Durée moy. d'un plan | Débit |
|---|---|---|---|---|---|---|
| V1 | @novembreville | Les bleus | 3 min 44 | 104 | 2,2 s | ~207 mots/min |
| V2 | @novembreville | La cloche | 2 min 50 | 94 | 1,8 s | ~208 mots/min |
| V3 | @novembreville | La dernière chose tenue | 2 min 53 | 107 | 1,6 s | ~216 mots/min |
| V4 | @dans.maville | La porte (Partie 2) | 1 min 31 | 25 | 3,6 s | ~223 mots/min |
| V5 | @kimosthenic | Les deux clans | 1 min 16 | 35 | 2,2 s | ~159 mots/min |

Format technique des fichiers [OBSERVÉ] : 576×1024 (9:16), 30 i/s. C'est la qualité de l'export TikTok, pas forcément celle de la production d'origine. L'écran de fin avec le logo TikTok est ajouté par TikTok au téléchargement : il ne fait pas partie du montage des créateurs.

---

## 1. LA DÉCOUVERTE PRINCIPALE : un format commun, « Dans ma ville… »

**[OBSERVÉ]** Les 5 vidéos, issues de 3 comptes différents dans 3 styles graphiques différents, commencent par la même formule :

| Vidéo | Première phrase (0 à 4 s) |
|---|---|
| V1 | « Dans ma ville, quand tu fais du mal à quelqu'un, le bleu, c'est toi qui l'as. » |
| V2 | « Dans ma ville, quand tu fais quelque chose pour la dernière fois de ta vie, une cloche sonne. » |
| V3 | « Dans ma ville, quand tu meurs, tu deviens la dernière chose que tu as tenue dans ta main. » |
| V4 | « Dans ma ville, il y a une porte au milieu de la place. Chaque nuit, quelqu'un frappe trois coups de l'autre côté. » |
| V5 | « Dans ma ville, il y a deux clans. » |

**[DÉDUIT]** C'est une tendance (un « format ») partagée par plusieurs créateurs. Le nom de la page de référence (`/novembre`) et le compte @novembreville laissent penser que HypeBrick vend la méthode qui produit ce format, voire celle de ce compte. **Confirmé par le site (section 6) : @novembreville est le compte de l'auteur de HypeBrick.**

Le mécanisme : **une seule règle surnaturelle, énoncée en une phrase, qui gouverne une ville entière**. Elle crée immédiatement une question dans la tête du spectateur (« et si… ? ») : c'est l'accroche. Puis l'histoire explore les conséquences de cette règle jusqu'à un retournement qui la fait voir autrement.

C'est le principe d'une série d'anthologie à règle unique, comme *La Quatrième Dimension*. La force du format : **une règle = un épisode**. Le réservoir d'idées est presque infini.

---

## 2. ANATOMIE NARRATIVE (le cœur du concept)

### 2.1 Structure type des 3 vidéos @novembreville [OBSERVÉ]

Les trois longues vidéos suivent exactement la même charpente, avec un minutage très proche :

| Temps | Bloc | V1 « Les bleus » | V2 « La cloche » | V3 « La dernière chose » |
|---|---|---|---|---|
| 0 à 4 s | **La règle** | Le bleu va à celui qui fait du mal | Une cloche sonne pour chaque « dernière fois » | On devient le dernier objet tenu |
| 4 à 10 s | **Précision et exception** (la faille de la règle) | Sauf si quelqu'un dit « c'est ma faute » | « Tant que tu ne t'arrêtes pas, ce n'est pas fini » | Mains vides : tu disparais |
| 10 à 27 s | **« Alors ici… » : 3 ou 4 vignettes absurdes et drôles** | Le dentiste aux mains bleues, Hugo qui achète les bleus pour 3 billes, le maire en gants | M. Girard dans son bain depuis mardi, des amoureux nourris à la paille | L'oncle devenu télécommande qui met encore le foot, la grand-tante brosse à WC (« on n'en parle pas »), le chat qui fait les mots croisés |
| ~28 s | **« Moi, je m'appelle Félix. »** | identique | identique | identique |
| 28 s à 1 min 30 | **Le drame familial** : un parent, un malentendu | La mère semble coupable | La mère est « lente », honte de Félix | Le père refuse tout objet |
| ~1 min 30 | **Fausse piste, point bas** | Félix traite sa mère de monstre | La cloche sonne pour la mère | « T'as qu'à disparaître » |
| 1 min 30 à 2 min 20 | **Retournement** : la règle relue autrement | La mère *prenait* les bleus du père | La dernière fois, c'était celle de Félix | Le père est devenu la main de Félix |
| fin | **Rappel des indices** + phrase finale courte | « Qui t'a fait ça ? Moi. » | « Encore un peu. On est dimanche. » | « Et quand j'ai peur, elle prend l'autre. » |

### 2.2 Les techniques d'écriture qui retiennent l'attention [OBSERVÉ]

1. **Boucle ouverte immédiate** : la règle pose une question qu'on veut voir résolue.
2. **Humour d'abord, émotion ensuite** : les vignettes absurdes des 30 premières secondes font sourire et désarment le spectateur avant le drame. Le contraste rend la chute plus forte.
3. **Indices plantés, puis récoltés** (*setup/payoff*). V2 : la page relue 3 fois, la viande coupée minuscule, les 3 tours de ville semblent des détails. Ils sont tous expliqués dans le retournement (« la dernière histoire qu'elle me lisait… »). V3 : siffler avec deux doigts, tapoter la table, la mèche derrière l'oreille. **[DÉDUIT]** Ça donne envie de revoir la vidéo, ce qui est un signal fort pour l'algorithme.
4. **La règle se retourne contre le héros** : la fin n'introduit jamais de règle nouvelle. Elle relit la règle de départ autrement. Le retournement paraît donc juste, pas arbitraire.
5. **Phrases très courtes**, au rythme d'un conte, souvent sans verbe : « Trois jours. », « Vivante. », « Une seule. »
6. **Répétition, refrain** : « C'est ma faute » (V1), « Encore un peu » (V2, début et fin), « D'accord » (V3).
7. **Narration à la première personne, au passé** : un adulte raconte son enfance (V2 : « C'était il y a 40 ans »).
8. **Dernière phrase en écho**, qui ferme la boucle avec émotion. Elle donne envie de commenter.
9. **Thèmes universels** : deuil, parent qui vieillit, violences conjugales, grandir. **[DÉDUIT]** Ils déclenchent partages et commentaires (« j'ai pleuré »).
10. **V1 sort de la fiction** : « Toi aussi, tu viens d'ailleurs. Et chez toi, c'est l'inverse. » Suivent des chiffres réels et les numéros 3919 et 119 à l'écran. Le message de prévention est assumé et fait de la vidéo un contenu à partager.

### 2.3 Les deux autres comptes : variantes du format

- **V4 @dans.maville (« Partie 2 »)** : registre **mystère / horreur douce**. Pas de vignettes drôles. La règle de V4 est un *lieu* (une porte) et non une loi. Retournement : le héros est remplacé par son double et devient celui qui frappe. **Fin en boucle** (« pas encore », mais c'est sa propre voix). **[OBSERVÉ]** C'est une série à épisodes, avec « PARTIE 2 » affiché dès la première seconde.
- **V5 @kimosthenic** : registre **comique pur**. La règle porte sur deux clans aux tics de langage (« huss huss huss » / « tchikibre »). Gags de répétition, montée vers une « guerre », résolution par le héros qui « habite pile sur la ligne ». Plus court (1 min 16), débit plus lent (~159 mots/min) parce que les onomatopées font partie du rythme.

**Conclusion** : le format tient avec 3 registres (émotion, mystère, comédie). C'est exactement la variété que tu veux pour le calendrier.

---

## 3. L'UNIVERS @novembreville (bible observée)

### 3.1 Un casting récurrent dans une anthologie [OBSERVÉ]

Point clé pour notre bible : **les mêmes personnages reviennent dans chaque épisode, mais leur histoire change**. Félix a un père violent dans V1, un père parti dans V2, un père mourant dans V3. La continuité porte sur le *casting et le décor*, pas sur la chronologie. C'est ce qui permet des centaines d'épisodes sans contradiction.

| Personnage | Apparence (constante d'un épisode à l'autre) | Rôle |
|---|---|---|
| **Félix** (héros, narrateur) | Tête ronde très blanche, cheveux noirs bouclés en touffes, grands yeux noirs à reflets, joues roses, **écharpe rouge**, **manteau bleu roi à boutons jaunes** | Le « je » de chaque histoire |
| **Maman** | Cheveux châtains, frange, **manteau moutarde**, **écharpe verte épaisse** | Figure centrale de V1 et V2 |
| **Hugo** (le copain) | Cheveux roux, pull vert | Copain, lance des scènes (« il nous manque un joueur ») |
| **Mme Corbin** (la voisine) | Vieille dame, chignon gris, grosses lunettes rondes, gilet vert, jupe brune | **Présente dans les 3 vidéos.** Commère, comique, voix de la ville. |
| **Le maire** | Chauve, écharpe tricolore | Autorité, remet la médaille (V1) |
| La boulangère, la maîtresse, le docteur, Mme Lenoir et son chat | Secondaires | Peuplent les vignettes |

### 3.2 Style graphique [OBSERVÉ]

- **3D en ombrage « cartoon »** (*toon shading*), avec un **contour noir épais** autour des personnages : on dirait du dessin 2D posé sur des volumes 3D.
- Têtes énormes et rondes, corps en tube, mains à 4 doigts.
- Visage très simple : deux yeux ronds avec reflet blanc, petite bouche, joues roses. Larmes en goutte bleue. Les émotions passent presque uniquement par **les sourcils, les paupières et la forme de la bouche**.
- Décors **low-poly**, propres, peu texturés.
- **Palette d'automne désaturée** : gris-bleu, brique, ocre, avec des lumières chaudes aux fenêtres. Feuilles mortes au sol, arbres nus.
- Accessoires magiques **lumineux**, qui portent la règle à l'image : la cloche dorée avec halo (V2), le bleu qui brille (V1).

### 3.3 Lieux récurrents de Novembreville [OBSERVÉ]

École en brique (enseigne « ÉCOLE », marelle, but de foot), place de la mairie, rue de maisons à volets bleus, cuisine au carrelage en damier avec un calendrier « 30 novembre », salle de bain, chambre, salle des fêtes, hôpital, boulangerie, lampadaires, vue d'ensemble de la ville la nuit.

**[DÉDUIT]** Le nom « Novembreville » est l'identité : **il fait toujours novembre**. Une saison unique fixe l'ambiance, la palette et les costumes (écharpes, manteaux). Le choix est malin : il rend la continuité visuelle beaucoup plus facile à tenir.

### 3.4 Comparaison des trois styles

| | @novembreville | @dans.maville | @kimosthenic |
|---|---|---|---|
| Rendu | 3D cartoon contour noir, aspect 2D | 3D lisse « pâte à modeler », grosses têtes, sans contour | 3D en blocs (cubes), très saturé |
| Ton | Conte émouvant | Mystère, inquiétant | Comédie |
| Lumière | Dorée et bleue, automne | Nuit bleue, gris désaturé | Plein soleil, couleurs vives |
| Signature | Écharpe rouge de Félix | Bonnet orange du héros | Clans et leurs couleurs |

---

## 4. MISE EN SCÈNE, ANIMATION, MONTAGE

### 4.1 Caméra et découpage [OBSERVÉ]
- **Un plan par phrase, ou presque** : environ 100 plans en 3 minutes, soit un nouveau plan toutes les 1,6 à 2,2 s. L'œil reçoit sans arrêt une image neuve.
- Types de plans : gros plans visage (majorité), **inserts sur mains et objets** (bleu sur la main, voiture rouge, alliance, cloche), plans larges d'établissement en hauteur, **plans subjectifs** (mains de Félix, vue allongé dans le lit, clavier de téléphone), plans par-dessus l'épaule, contre-plongées sur les adultes.
- Mouvements : surtout **plans fixes et lents travellings avant** (*push-in*). Pas de caméra agitée.

### 4.2 Animation [OBSERVÉ + DÉDUIT]
- **Animation limitée** : clignements, changements d'expression, gestes simples (main levée, tête qui tourne), quelques marches. La force vient du *cadrage* et du *montage*, pas de l'animation.
- **Défauts visibles** : interpénétrations (des cheveux passent à travers le visage, V1 vers 1 min 18), proportions qui varient légèrement d'un plan à l'autre.
- ~~[DÉDUIT] Chaîne « image IA → animation IA »~~ **Cette hypothèse était fausse.** Le site HypeBrick l'affirme [OBSERVÉ sur le site] : « Il ne génère pas la vidéo. Il la construit. Claude écrit le programme qui dessine ta ville en 3D, puis la filme image par image sur ton ordinateur. » La 3D « tourne dans le navigateur ». C'est donc de la **3D procédurale pilotée par Claude Code**, et non de la génération d'images. Les « prompts » vendus sont des consignes de texte pour Claude ou ChatGPT, pas des prompts d'image. Les petits défauts (interpénétrations) viennent donc du moteur, pas d'une IA vidéo.

### 4.3 Sous-titres [OBSERVÉ]
- @novembreville : **1 à 3 mots à la fois**, police à empattements grasse (type Clarendon/Cooper), blanche avec ombre portée, centrée vers 60 % de la hauteur. Sobre, ton « livre de contes ».
- @dans.maville : capitales sans empattement grasses, **un mot-clé en jaune**, plus des **étiquettes à émoji** qui illustrent le texte (« 🦴 MAIGRE », « 🧔 BARBE », « ⏪ IL Y A 30 ANS »).
- @kimosthenic : sans empattement arrondie, blanc et jaune, **bulles de dialogue**, onomatopées géantes (« HUSS ! »), éléments d'interface (jauge « GUERRE », carton « 3 HEURES PLUS TARD »).

### 4.4 Voix et son [OBSERVÉ + DÉDUIT]
- @novembreville : **une seule voix d'homme adulte, grave** (fondamentale mesurée autour de 100 Hz sur presque toutes les répliques), pour la narration *et* pour la plupart des répliques des personnages, y compris la mère et l'enfant. Quelques répliques sont plus aiguës (150 à 235 Hz : « Non, pas toi », le cri « t'es un monstre ») : soit le même narrateur qui joue, soit une seconde voix. **[INCONNU]**
- **[DÉDUIT]** Un adulte qui raconte son enfance justifie la voix grave et donne un ton de souvenir. La même voix sur toutes les vidéos devient une **signature sonore**. Synthèse vocale (type ElevenLabs) ou comédien réel : **[INCONNU]**.
- **Débit rapide** : environ 210 mots/min, contre 150 à 170 pour une narration française habituelle. Aucun temps mort.
- Volume moyen constant autour de −18 dB, crêtes à 0 dB, presque pas de silences (≤ 6 coupures de plus de 0,4 s par vidéo). La voix domine le mix.
- **Musique et bruitages** : je ne peux pas écouter, seulement mesurer. Je ne peux donc pas décrire de façon fiable la musique (genre, instruments). **[INCONNU]** Je compte sur ton écoute, ou on l'analysera ensemble.

---

## 5. CE QUE CELA SIGNIFIE POUR NOTRE PROJET (pistes, pas encore la phase 2)

**À garder : la mécanique, pas l'habillage**
1. Une **règle surnaturelle par épisode**, qui gouverne un lieu : accroche en une phrase.
2. Une **anthologie avec casting fixe** : mêmes personnages et mêmes lieux, histoires indépendantes, et quelques arcs en plusieurs parties (comme « Partie 2 »).
3. La structure **règle → vignettes drôles → « je m'appelle… » → drame → retournement par la règle → phrase en écho**, en la variant (mystère, comédie) pour éviter la monotonie.
4. Une **contrainte visuelle forte** qui facilite la continuité (chez eux : toujours novembre).

**À faire différemment, pour ne pas être un clone**
- Ne pas reprendre « Dans ma ville » mot pour mot : c'est déjà une tendance saturée par plusieurs comptes. Il nous faut **notre propre formule d'ouverture** et notre propre lieu.
- Un style graphique distinct des trois références.
- **Monter la barre technique** : livrer en 1080×1920, sans interpénétrations, avec des proportions stables. Une vraie bible de personnages avec planches de référence servira à ça.

**Points de vigilance**
- Les sujets graves (violences, deuil) génèrent de l'engagement mais imposent de la responsabilité : V1 le fait bien, avec numéros d'aide et chiffres sourcés.
- Durée : les vidéos les plus abouties durent **de 2 min 50 à 3 min 45**. **[DÉDUIT]** Sans doute pour dépasser 1 minute, seuil du programme de rémunération de TikTok, et maximiser le temps de visionnage. C'est aussi plus de travail par vidéo : **à prendre en compte pour tenir une publication quotidienne**.

---

## 6. LE SITE HYPEBRICK

### 6.1 Qui est derrière, et le lien avec les vidéos
- **[OBSERVÉ]** HypeBrick vend deux méthodes : **Novembreville** (`/novembre` : histoires sombres, 2 à 3 min, ville grise, narrateur enfant) et **Dans cette ville** (`/ville` : histoires absurdes d'environ 1 min, ville colorée, héros « au bonnet grenouille », style en blocs).
- **[OBSERVÉ]** Les aperçus du guide Novembreville montrent **Félix** (écharpe rouge, « Moi. ») et des scènes identiques à V1 à V3. Une histoire citée, « Sans un bleu », correspond au sujet de V1. **[DÉDUIT, quasi certain]** @novembreville est le compte de l'auteur de HypeBrick.
- **[OBSERVÉ]** Le site dit n'avoir « pas de lien avec les autres créateurs d'histoires "Dans cette ville" ». **[INCONNU]** Le lien éventuel entre @dans.maville, @kimosthenic et HypeBrick. Le style en blocs de V5 ressemble au kit « Dans cette ville », mais sans preuve.
- Résultats annoncés (captures, non vérifiables par moi) : Novembreville lancé le 8 décembre 2026, 18,8 M de vues et 47 370 abonnés en 12 jours (TikTok et YouTube Shorts), 914 € de récompenses TikTok en 7 jours, 439 € pour une seule histoire. Les **mêmes vidéos sont publiées sur TikTok et YouTube Shorts** : à retenir pour nous.

### 6.2 La méthode : comment une vidéo est réellement fabriquée [OBSERVÉ sur le site]
1. **Trouver la règle** : « une phrase surnaturelle, simple, avec un prix » (ex. : « si tu ne tiens pas une promesse, la porte de ta maison s'efface »). On la teste avant d'écrire.
2. **Écrire l'histoire en 6 moments** (aperçu de la page 22 du guide) :
   1. *La règle, et son prix* : première phrase, sans introduction.
   2. *La ville qui vit avec* : 2 ou 3 détails concrets, comment les gens s'arrangent avec la règle.
   3. *Ceux qu'on aime* : le narrateur, sa famille, une habitude tendre.
   4. *Le petit détail* : un fait sans importance, raconté en passant, qui prépare la fin.
   5. *La peur* : la règle frappe, tout le monde croit savoir qui elle vise.
   6. *Le retournement, puis la fin* : la règle frappait quelqu'un d'autre ; une action pour réparer ; une dernière phrase très courte.

   Autres règles visibles : « trouver la fin en premier » ; « la dernière phrase montre un objet ou un geste, jamais de morale » ; un texte de **350 à 450 mots** ; un narrateur de 9 ou 10 ans qui « constate » sans commenter (« Maman a mis trois assiettes. Puis elle n'a pas mangé. » plutôt que « L'angoisse s'est emparée de la maison »).
3. **Claude Code construit la vidéo** : le kit dessine la ville, place les personnages, cale **au moins un plan par phrase** sur la voix, vérifie chaque image (visages, cadrage) ; l'utilisateur valide le texte, l'aperçu, puis la voix.
4. **La mise en scène** (chapitre 7) : moins de 2 s par plan en moyenne, même dans une histoire lente ; le visage cadré *au-dessus* du sous-titre ; remplir l'image (passants, fenêtres éclairées, objets de l'histoire). Une ambiance lumineuse par moment : « le présent est gris », « ce qu'on aime est chaud » (souvenirs, cuisine, lampe).
5. **Voix** : ElevenLabs (≈ 6 $/mois) ou sa propre voix, une seule prise. **Musique** : douce, bibliothèque gratuite. Publication avec les numéros d'aide quand le sujet est lourd.

Coûts annexes affichés : Claude Pro (20 $/mois, pour Claude Code), ElevenLabs facultatif. Rendu : « Promis » (2 min) « se filme en moins de trois minutes » sur un Mac.

### 6.3 Le kit (ressources) [OBSERVÉ]
- Novembreville : 10 ambiances (quartier gris, neige, nuit, pluie, soir, souvenir ; séjour jour, soir, nuit, souvenir), 63 lieux, 156 personnages, 80 expressions, 100 gestes, 114 objets, 23 animaux, 150 bruitages.
- Organisation en **familles** : ambiances, lieux, rôles (maire, mamie, facteur…), visages (choc, honte, larme, terreur…), gestes (accroupi, à genoux, supplie, tremble…), objets (caramel, réveil, sablier, valise…), animaux, voisins.
- Le kit vendu est **plus simple que la série de l'auteur** : traits plus fins, décors moins détaillés. Le héros, les décors, la voix et la musique de l'auteur **ne sont pas fournis**, « pour que tes histoires ne ressemblent pas aux miennes ».
- Cohérence des personnages : obtenue **par construction**. Un personnage est un modèle 3D réutilisé, il ne change donc pas de visage d'un plan à l'autre. Pas de « prompts de cohérence » : c'est la mémoire de série tenue par Claude.

### 6.4 L'offre commerciale [OBSERVÉ]
| Offre | Prix | Contenu |
|---|---|---|
| Novembreville | 39,99 € | Guide 13 chapitres (96 pages PDF), 18 prompts, kit 3D, histoire d'exemple « Promis » |
| Dans cette ville : guide | 19,99 € | 12 chapitres (124 p.), 24 prompts |
| Dans cette ville : kit seul | 24,99 € | Moteur 3D, 60 lieux, 177 personnages… |
| Dans cette ville : Complète | 29,99 € | Guide et kit |
| Ultra | 49,99 € | Les deux séries |

- Paiement par **Payhip**, livraison d'un ZIP, renonciation au droit de rétractation, vente aux majeurs. Ventes **« pas encore ouvertes »** au 20 décembre 2026.
- Structure de la page : bandeau de preuves défilant, captures TikTok Studio et YouTube Studio datées, schéma en 4 étapes, mur interactif du kit (bruitages à écouter), aperçus du guide, comparatif « ce que tu reçois / ce que je garde », coûts annexes transparents, FAQ, rappel « aucun revenu garanti ».
- Design : thème sombre bleu nuit (`#12161c`, texte `#efe9df`), titres à empattements **Newsreader** (italique en accent corail), texte **Geist**. Peu d'animation : un bandeau qui défile et des extraits vidéo de 4,3 s en boucle. Une détection du navigateur intégré de TikTok invite à ouvrir la page dans Safari ou Chrome, parce que les vidéos ne s'y lancent pas : bonne idée à reprendre.

### 6.5 Conséquences pour nous
- **Bonne nouvelle technique** : c'est exactement la chaîne de production déjà présente dans ce dépôt (projet Krisalis : animation HTML pilotée par `seek(t)`, rendu image par image avec Playwright, mixage audio en Python). Nous pouvons construire **notre propre moteur 3D** sur le même principe, avec une qualité supérieure (1080×1920, 60 i/s possibles, aucun défaut de clipping toléré).
- **Différenciation commerciale** : HypeBrick est sobre, presque sans 3D sur sa propre page. Ton idée d'une page de vente en vraie 3D animée est une vraie différence. Leurs forces sont la transparence (chiffres datés, limites assumées) et un extrait gratuit. Elles sont à égaler.
- **Ne pas copier** : leur règle d'écriture en 6 moments et leurs textes sont leur propriété. Nous concevrons notre propre structure et notre propre format d'ouverture en phase 2.

## 7. LES SKILLS

Dans cet environnement cloud, je trouve **18 fichiers SKILL.md**, et non 118 : android-widget-builder, artifact-emulator, built-in-browser, chrome-browser, computer-use, deep-research, docs, docx, google-workspace, import-memory, iphone-widget-builder, kmp-glassmorphism-ui, morning, pdf, pptx, session-start-hook, skill-creator, xlsx.

**Aucun ne concerne Remotion, l'animation 3D, le montage ou TikTok.** Tes 118 skills sont probablement installés sur ton ordinateur ou dans un autre environnement. Je n'ai prétendu utiliser aucun skill pour cette phase : l'analyse a été faite avec ffmpeg, Whisper et Python.

## Annexes
- `annexes/transcription-v1…v5-*.txt` : transcriptions horodatées complètes (Whisper, quelques erreurs de reconnaissance possibles).
