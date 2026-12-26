# Moteur « blocs » — « Dans ma ville » en 3D façon jeu de construction

Moteur maison (three.js, sans carte graphique). Personnages en blocs arrondis, visages dessinés, décors, caméra de cinéma
(gros plans, flou d'arrière-plan, lumière qui change avec l'émotion), sous-titres un mot à la fois, voix à plusieurs, bruitages.
Tout est original : aucun avatar, logo ou fichier d'un jeu existant.

```
bash tiktok-univers/moteur/blocs/installer.sh                      # une fois par machine
bash tiktok-univers/moteur/blocs/produire.sh tiktok-univers/blocs/NNN-titre   # tout, relançable (≈ 30 min quand la voix est prête)
```

## Fichiers d'un épisode (`tiktok-univers/blocs/NNN-titre/`)

| fichier | rôle |
|---|---|
| `texte.txt` | le récit, découpé en plans : **à écrire en premier** |
| `episode.js` | personnages, un plan d'image par repère du texte, bruitages |
| `timings.json`, `voix.wav` | fabriqués par `voix.py` |
| `prises/`, `rendu/` | fabriqués (ignorés par git) |

### `texte.txt`

`{plan}` ouvre un plan (placé juste avant le mot où l'image change) · `{+repere}` note un instant · `[0.5]` = silence ·
`nom:` en début de ligne = un personnage parle. En-tête : `@nom voix vitesse=1.1 hauteur=-2 emotion=0.6 volume=1 pause=0.1 echo=0.5 silence=0.2`
(`echo` = haut-parleur, `mur=1100` = voix entendue à travers un mur, `silence` = longueur maximale des silences entre deux phrases d'une même ligne : débit plus vif).
Voix : `02` (narrateur Chatterbox, timbre Pierre), `04` (Pierre en Piper, rapide), `02-siwis` (dame), `02-jessica` (femme),
`02-gilles` (homme) ; `hauteur` (demi-tons) vieillit ou rajeunit. Enfant : `02-jessica hauteur=4`.

```
python3 voix.py <episode> --brouillon   # instantané, pour caler les images
python3 voix.py <episode>               # vraie voix (≈ 30 s par phrase), les prises ratées sont refaites toutes seules
python3 voix.py <episode> --verifie     # réécoute aussi les prises déjà faites et refait celles qu'on comprend mal
```

`voix.py` réécoute chaque phrase (Whisper), compare la prononciation au texte, refait jusqu'à 3 fois ce qui est mal dit et coupe
ce que le modèle ajoute parfois après la phrase. Il affiche les phrases douteuses : si l'une reste mauvaise, la reformuler.
Mots mal lus par les voix : ajouter leur orthographe parlée dans `PRONONCE` (huss → housse, brr → brrr, seven → sévène, CM1 → « cé aime un » : sinon « centimètre un »).
`python3 ecoute.py <episode>` réécoute la voix sans indice et note chaque plan : tout ce qui est sous .75 est à corriger (`ecoute.py <episode> son` après le mixage).
Relire aussi les confusions qui changent le sens : « il s'est tu » s'entend « il s'est tué » → « il n'a rien dit ». Avec la voix 04, une phrase de deux mots
toute seule (« Moins vingt. ») se comprend mal : écrire « On est à moins vingt ».
Un cri seul (« Huss ! ») : le laisser sur sa propre ligne, `voix.py` ne garde alors que le cri et enlève le souffle qui suit.

### `episode.js`

```js
export default {
  persos: { lea: { taille: .74, tete: 1.24, peau: '#c98956', cheveux: { type: 'boucles', couleur: '#3a2218' }, haut: { type: 'pull', couleur: '#ffb52e' }, bas: '#3d6cc0', access: ['noeud'] } },
  plans: { nom_du_plan: s => ({ decor: 'rue', amb: 'jour', cam: {...}, jeu: {...}, objets: {...}, lampes: [...], etal: {...}, st: .8 }) },
  sons: { nom_du_plan: s => [['magie', s.e('repere'), .8]] },
};
```
`s.d` = durée du plan, `s.e('repere')` = instant d'un `{+repere}` dans le plan, `s.voix('nom')` = bouche qui suit la voix.

- **cam** : `{ sur: 'lea', plan: 'gros', a: 12, e: 2, x: .6, c: .4 }` — plans `tres_gros gros poitrine moyen plein large tres_large` ;
  `a` angle autour du personnage, `e` plongée (+) ou contre-plongée (−), `x`/`c` place de la tête dans l'image (0 à 1), `p` taille de la tête.
  Ou caméra libre : `{ de: [x,y,z], vers: [x,y,z], de2, vers2, fov, ouv, foyer: 'lea' }` (`ouv` = force du flou : 3 à 5 pour garder deux sujets nets, 8 à 16 pour détacher un visage).
  Communs : `coup: .12` (petit zoom d'arrivée), `mouv: { av: .08, orb: 6 }`, `secousse: [[instant, force]]`, `roulis`.
- **jeu** : `{ lea: { pos, rot, poses: [[0,'repos'],[.4,'saute']], mimes: [[0,'neutre'],[.4,'joie']], vers: 'autre'|'objet'|'camera', versF: .6, voix: s.voix('lea') } }`.
  `mouv: t => ({ pos, rot })` pour se déplacer. Mains guidées : `{ base: 'repos', md: [x,y,z], cd: [coude] }`.
- **objets** : `{ v: ['velo', { noeud: true }, { pos, rot: [degrés], ech, mouv: t => ({...}) }] }` ou tenu : `{ tenu: 'lea.d' }` (`.g`, `.d`, `.deux`).
- **dessus** : `(x, W, H, t) => …` dessine à plat par-dessus l'image (compteur, givre au bord, « +50° » qui saute). Outils prêts dans `src/hiver.js` :
  `compteur`, `givre`, `impact` (traits de choc), `saute` (texte qui bondit). Tout doit dépendre de `t` seulement, jamais du hasard ni de l'image d'avant.
- **etal** : `{ sat: .8, vign: .5 }` pour refroidir une image triste. **st** : hauteur du sous-titre (.635 par défaut, .8 si un texte est à l'image, **jamais plus bas que .8** : la description TikTok le cacherait).

**Tremblements** : si le personnage suivi tremble (`tremble`, `tchiki`), `sur` fait trembler toute l'image avec lui. Poser la caméra avec `fixe: [x, y, z]`
(hauteur de la tête au repos = pieds + (1.375 + .28 × tete) × taille) : seul le personnage bouge. `controle.py` signale l'oubli (« FLASH d'une image »).
**Le soir par défaut** : `salon` et `chambre` sont en lumière du soir, les peaux y paraissent bien plus foncées qu'en ville. Pour garder le même teint d'un plan
à l'autre : `['salon', { nuit: false }]`, ou une lampe devant le personnage (`lampes: [{ pos: [-.5, 2.3, 1.9], c: '#fff0dc', i: 4.5, d: 6 }]`).

**Ambiances** : jour matin dore crepuscule nuit orage interieur interieur_froid interieur_soir souvenir (flash-back rêveur) neige (jour froid et clair) gel (bleu glacé, au plus bas).
**Décors** : rue({nuit, neige, graine, boutiques}) ecole({nuit, neige}) boulangerie boutique({nom, panneau}) cuisine({nuit, fete, boite, table, lampe}) salon chambre docteur chateau plage studio classe hopital piscine({glace})
place({nuit, sapin}) sous_sol({n: 'cave'|'parking'|'metro'}) cabine({nuit}) (camion vu de l'intérieur) bureau route_annee({duree}) (les quatre saisons défilent) espace.
**Mimiques** : neutre content joie rire doux surpris choc triste pleure emu colere cri inquiet peur malin blase dort gene confus perdu concentre parle.
**Poses** : repos droit hanches bras_croises fier pointe pointe_g pointe_haut tend tend_g tend_deux porte porte_haut lit coeur joues tete_mains pense bouche sursaut recule hausse bras_ouverts victoire poing triste penche caresse vieux canne accroupi genoux assis assis_droit assis_lit assis_table assis_raconte assis_triste couche couche_bras lit_malade marche marche_vite court traine marche_porte petits_pas salue parle saute tremble danse rit sanglote tape non_doigt tempe tempe_sort tient_orbe donne lance lance2 guidon assis_sol sol_raconte calin calin_haut enlace.
**Cheveux** : court ras frange epis boucles afro carre long couettes queue chignon chauve tresses pointe houppe.
**Têtes** : toque hautdeforme casquette bonnet beret couronne kepi paille fete serretete lunettes soleil moustache barbe (cache la bouche) barbe_courte (la bouche reste visible) bouc boucles_oreilles noeud_cheveux casque rennes.
**Corps** : echarpe noeud tablier echarpe_maire sac stethoscope collier badge cape ventre. **Froid et maladie** : scotch glacons({nez}) cache_nez({couleur, second}) thermo. **Hauts** : tshirt pull chemise salopette veste manteau blouse costume gilet robe. Rayures : `haut: { type: 'pull', motif: 'rayures', couleur, second, n }`.
**Objets** : souvenir baguette miche croissant donut gateau tasse assiette boite_biscuits biscuit ticket papier paquet velo telescope chien ballon voiture pancarte terminal caisse tableau_cadre table chaise fauteuil lit lampe lampadaire arbre sapin buisson banc nuage bulle etincelles confettis guirlande canne main billet boule_neige flocons dedans cles poele crepe carte reveil telephone fiche prise sonnette_mur calendrier_mur pizza boite_pizza scooter moniteur landau demi_gateau photo cadre_photo.
**Objets d'hiver** (`src/hiver.js`) : thermometre({v, neige, fissure}) mot_gele({txt, h, fond}) tas_mots({mots, vus, fond}) pingouin({valise, bonnet, lunettes, marche, salue}) frigo({ouvert}) micro haut_parleur({onde}) pelle lait_gele puree_gelee buee brume onde glacon stalactites. `bulle` accepte aussi `dessin: (x, w) => …`.
**Objets de Noël et de chantier** (`src/noel.js`) : camion({nom, phares, plat, penche, roule, vibre, guirlande}) grue({h, l, x, cable: t =>, porte: [objet, options, hauteur, échelle]}) balance({txt, taille, ecrase, penche, drapeau}) sapin_noel carte_cadeau cadeau_ballon cadeaux_plafond
bonnet_laine tricot pelote escargot trou({r, u: t => 0..1}) gravats({t0, n, v}) fissures poussiere bouee parasol siege({ceinture}) bulle_casque balai tas_neige dessin_enfant pot casquette_main corde potence boule_roule lueur fumee coeurs horloge_rue({h}) faux_papa allumettes.
**Portes et maisons** (`src/portes.js`) : porte_magique({couleur, numero, plaque, couronne, ouvre: t => degrés, la: t => 0..1}) (claque, disparaît, revient) bouchon({couleur, soub, sh, se}) (le mur à la place) poignee couronne pouf({t0, d, n, r, couleur}) buche({gout: 'CAFÉ'|'CHOCOLAT'}) echelle
canape({jambes}) couvert({couleur, verre, seule, sans}) tuyaux({toc: [instants]}) frigo_lisse({mot, t0, pas, y}) cle_molette boite_outils cuvette rouleau journal({titre}) portemanteau horloge_mur({h, m, r}) parapluie pluie feuilles notes creux bouquet_fleurs.
Décors du même fichier : couloir({mur, panneau, trou, fond, wc, tableaux}) toilettes({batons}) entree({nuit, trou, craie, noel}) facade({saison, nuit, trou, echelle, porte, couleur, numero}) **coupe**({jour, gauche, droite, noel}) (la maison coupée en deux : mur en x = 0) salle_noel({table}).
Une porte entière en une ligne : `claque(instant, disparition, options, position, mur)` dans `blocs/008-portes/episode.js`.
**Très grand, très petit** (`src/tailles.js`) : crayon({l, r, couleur}) gomme taille_crayon trousse mouchoir({w, d}) regle({n, rouge}) (1 cm = .141) pois({r, moitie, quart}) couteau_geant cuillere_geante flan barquette livre_geant({titre, surligne})
copie({nom, q: [[question, réponse]], ecrit: [instants], faux, note, t0, npos}) bulletin({notes}) jean basket({couleur}) main_geante({peau, manche}) oreiller loupe({r, oeil}) trombone maisonnette sac_ecole appareil_photo({h}).
Décors du même fichier : pupitre({nuit, lampe}) toit({macro, soir}) escalier_geant cantine chausseur photo_classe lit_geant. `ecole` accepte `nom: 'COLLÈGE'`.
**Écrit sur la peau, frites, mariage** (`src/poignets.js`) : avant_bras({cote: 1|-1, peau, manche, txt: [lignes] | dessin: 'demain'|'frites', t0, encre}) (tendu devant l'objectif, à ≈ 1,1 m) cornet frite flacon pouce({peau}) (à ajouter à une main fermée)
enseigne({txt, t0, pas}) (les lettres s'allument une par une, `t0: 99` = éteinte) tableau_electrique({coupe}) ampoule chihuahua({tremble, bond, crie, museliere}) feu({c}) berceau({nom}) livre_signes. Sur un personnage : `['poignet', {dessin | txt, main: 'g'|'d'}]` (manches courtes),
casque_velo calot voile barbe_longue({l}). Décors : friterie({nuit, t0, pas}) mairie. `ecole` accepte `arbres` et `herbe` (couleurs de saison), `feuilles` accepte `couleurs` (pétales).
**Bruitages** (`bruits.py`) : magie pling descend harpe caisse ding clochette klaxon sonnette aboie ouaf splat boing pop bisou souffle montee impact chute coeur tictac papier imprime grince boite_ouvre cles neige confettis frotte mouette eclair cloche_ecole dents craque gele glacon goutte fonte splotch coin ronfle larsen frigo_ouvre telephone foule moteur({d, v}) fuite pierre({d}) applaudit({d}) bip({f, d}) clocher crayonne({d}) photo tonnerre({d, pres}) clic_lampe gargouillis({d}) roulette({d}) corne({d}) arret reprise tictac({d}) verre pieces({d}) casse_tirelire glouglou({d}) baille({d, f0, chat}) couine miaou miaou_appel miaou_faim ronron({d, deb}) pas_rue pas_bois pas_carrelage porte porte_ouvre tissu metal metal_lourd toc assiette choc ; ambiances `@rue @nuit @piece @soir @mer @neige @vent @espace`.
(`miaou…` et `ronron` : vrais chats de Mixkit, licence « Sound Effects Free » : permis dans les vidéos, interdits de redistribution. Ils se téléchargent au premier usage dans `sons-video/`, ignoré par git : ne jamais les mettre dans le dépôt ni dans le kit.)
**Monde en pause** (`src/pause.js`, épisode 011) : option de plan `pause: { de, a, instant, vifs: { nom: instant }, gris }` ; `chrono` et `grosSigne` pour l'écran ; bouton_pause pendule portable coupe pile_coupes pates pates_vol passoire casserole meches tondeuse fauteuil_barbier pigeon eclabousse cornet_glace planche_roulettes ballon_foot cage ficelle croix_sol tableau_enquete page_mai bras_filme plateau ecriteau. Décors : salon_coiffure restaurant stade enquete.
**Ombres qui jouent** (`src/ombres.js`, épisode 012) : option `ombres: { id: { pos, rot, ech, poses } | null }` = un double invisible dont on ne voit que l'ombre ; `fantome: true` sur un objet = son ombre seulement ; `tenu: '~id.g'` = tenu par le double ; `projete()` règle la lumière. Le double se place à 0,15-0,3 m du mur, un peu surélevé, agrandi 1,2 à 1,4, avec l'accessoire `profil`. Objets : poisson suspension interrupteur montagne casserole_vide yeux barque phare. Décors : mur_rue salon_nu cabane police dentiste mur_parc cuisine_mamie noir mer_nuit.
**Chat, nuits et rêves** (`src/nuits.js`, épisode 013) : chat({pose: 'assis'|'debout'|'roule'|'saut', humeur: 'x'|[[0,'a'],[1,'b']], hdf, noires, noeud, collier, cernes, tete: t => [°,°,°], bouche: t => 0..1, marche, queue}) bouteille_nuit({nuit: 'bleu|violet|aurore|vert|rose|or', niveau, sigle: 'patte|lune|ballerine|os', poils, bouchon, halo}) reve({perso | dessin, r, poses, mimes, fil, ciel}) (nuage avec un vrai personnage dedans) tirelire({casse: t => s}) prix affiche palissade panier gamelle souris_jouet magot({k}) pluie_billets coussin_royal portrait_chat porte_double({ouvre}) entonnoir filet carton_chat couette lit_coupe marteau zzz balle bras_chat devanture_nuits. Têtes : cernes({fort}) bonnet_nuit masque_nuit bandeau casque_chantier oreiller_colle ; corps : tutu gants_boxe insigne sac_main. Motif de haut `etoiles`.
Décors du même fichier : boutique_nuits({fond, pots}) rayon_nuits chambre_toit({nuit, jouets}) palais_chat({vide}) hall_palais ring banque parc coin_ruelle immeuble_reves (six chambres, `CASES`). Par-dessus l'image : `bordReve(x, W, H, t, k)` (bord cotonneux du rêve) et `blanc(x, W, H, k)` (fondu au blanc).
**La météo de chacun** (`src/meteo.js`, épisode 014) : nuee({t: 'blanc|gris|pluie|orage|bleu|rose|vert|violet|ocre', pluie: 0..1 | t =>, h: hauteur de chute, n, eclairs: [instants], zx}) (nuage personnel ; centre à ≈ 0,4 m au-dessus de la tête : 1,95 pour un enfant, 2,35 pour un adulte) astre({k: t => 0..1, halo}) arc_ciel({k: t => 0..1}) brume_boule tete_brume({r}) (à poser sur la tête : le visage disparaît, le chapeau dépasse) averse hamster({humeur, regard, tete, mouille, court}) terrarium({sansRoue}) autobus({txt, roule: t => tours}) (avance vers +z, volant à x = 0,42) abribus({toiles}) arrosoir jet plant({k: t => 0 fané → 1 en fleurs, tomates}) transat serviette creme seau flaque foudre({t0, h}) fumees camera_tv bateau_papier porte_sacha({ouvre: t =>, lueur: t => [couleur, force]}) faux_soleil chapeau_papi tache_ombre({w, d}). Têtes : charlotte gouttes paille_arriere.
Décors du même fichier : plateau_meteo cour({mx}) (cour de récréation, marelle à x = mx) palier chambre_tempete({calme, zmax, n}) (`zmax` négatif : la pluie reste derrière les visages) pelouse({zen}) (vue de dessus) rond_point. Pour un véhicule qui tourne : `bus(angle, point)` et `BUS` dans `blocs/014-meteo/episode.js` (le chauffeur, le brouillard et la caméra suivent le même angle).
**Le bureau des objets perdus** (`src/perdus.js`, épisode 015) : chose({t: 'chapeau|bottes|ours|ballon|valise|livres|reveil|globe|theiere|guitare|parapluies|casque|auto|bonnet|moufles|chaussettes|sac|trompette', couleur, graine}) botte moufle chaussette ourson bocal({dedans, txt}) etiquette({lignes, w, vieux, n: t => lignes visibles}) (origine = l'œillet) heure_ailee dix_kilos (exemple de vrai visage `Visage` posé sur un objet) chocolat({n: t => sucres empilés}) sucrier sonnette_comptoir({sonne}) lampe_banquier bac tuyau_perdus afficheur({n}) ticket_file formulaire({lignes: [[question, réponse, instant]]}) stylo ecriteau_porte({k: t => 0 ouvert → 1 fermé}) porte_bureau({ouvre: t =>, nuit}) revers (macro du revers de veste) cuillere_bois valise_enfant train_vapeur({x: t =>}) gratin bouton coussin_rouge marchepied. Têtes : visiere cache_oreilles moustache_guidon moustache_choco ; corps : etiquette({lignes, w, x, y, z}) bedaine.
Décors du même fichier : bureau_perdus({nuit, noel, comptoir: false, tuyau: false, lampe: false}) (comptoir à y = 1,02, guichetier en z ≈ -0,56) coin_attente entree_bureau({nuit, comptoir: false}) rayon_perdus({haut}) case12 (assise à y = 0,5) quai_gare facade_perdus({eteint}) repas_famille({jour}).
**Personnages** : `seul: 'tete' | 'corps'` ne garde qu'une moitié (le maire qui a perdu la tête) ; `chaussures: [gauche, droite]`, `bottes: 'g' | 'd' | 'gd'`, `gants: [gauche, droite]` pour les choses dépareillées.
**Les lettres jamais écrites** (`src/lettres.js`, épisode 016) : boite_lettres({nom, ouvre, pleine, neige, drapeau}) boite_dedans({ouvre, etat: 0|1|2}) (la boîte vue de l'intérieur) enveloppe({w, ailes, nom, sceau, dos}) feuille({lignes, qui: 'papa'|'moi', dessin}) boulette nuee_lettres({n, r, sort}) pluie_lettres avalanche_lettres({t0}) tas_lettres({r, h, n}) lettre_chat bocal_poisson({humeur, regard, avance}) poisson_rouge araignee rideau_fer({ouvre: t =>, tremble}) velo_poste piquet({txt}) pneus sandwich caisse_bois cuillere crayon_papa cle soupe gueridon pouf_rond({c, r, h}) (le siège ; `pouf` est un nuage de fumée). Corps : besace poche_papa({lettre}). Décors : jardins_voisins garage_papa({nuit}) centre_courrier montagne_lettres porte_papa({mode: 'salon'|'chambre'}). `bordLettre(x, W, H, t, {date})`, à utiliser dans `dessus`, donne le bord d'enveloppe « par avion » et le tampon de date des souvenirs.
**Se donner la main** : `node rendu.mjs <épisode> mains --plans x --u .1,.9` affiche la position des mains et des têtes ; adulte (taille 1,08) en [-.62, 0, .4] avec `bg: [12, 12, 0, 8]`, enfant (taille .82) en [.6, 0, .42] avec `md: [-.6, .16, .16], cd: [-.4, -1, -.2]`.
Un épisode peut ajouter les siens : `objets: { nom: o => groupe }`, `decors: { nom: (g, o) => ({ amb }) }` (importer `/src/outils.js`).

**Neige** : les flocons qui passent devant l'objectif deviennent de grosses boules floues sur les visages. Placer la zone de neige derrière les personnages
(`neigeF` dans `blocs/007-cadeaux/episode.js`) dès qu'un visage est au centre.
**Manteaux** : une jambe pliée de plus de ≈ 8° traverse le manteau ; garder les jambes presque droites sur les personnages en manteau vus de face.
**Pastille chiffrée** : `pastille(valeur, couleur, …)` dans le même fichier (poids, vitesse) ; elle tient le regard quand un nombre change.
**Étiquette, panneau, gâteau tenu** : toujours plus bas que le menton (objet au ventre, caméra un peu au-dessus), sinon il cache le visage.
**Contre un mur** : le personnage garde `rot` ≈ 60, l'épaule gauche au mur (`ECOUTE` = l'oreille, `AU_MUR` = le front, `TOQUE` = la main qui frappe, dans l'épisode 008) : on voit son visage. À 80° ou plus, on ne voit que des cheveux.
**Même cadre, plusieurs moments** (`COTE` + `ICI`, épisode 008) : trois ou quatre plans d'une seconde, caméra identique, seuls le décor et le costume changent. C'est le moyen le plus court de dire « tous les soirs depuis un an ».
**Câlin à trois** : adultes à ± .41, l'enfant devant au centre, caméra haute (y ≥ 2,3) : les trois visages restent visibles.
**Lampe** : à plus d'un mètre des têtes, sinon une tache blanche apparaît sur les cheveux. **Compter** : `nombre('1', x, y, instant)` (épisode 008) fait sauter un numéro au-dessus des choses à compter.

**Géant et minuscule** (épisode 009) : ne jamais rétrécir un personnage (ombres et flou sont calculés en mètres), agrandir ce qui l'entoure. Le même élève fait « 12 cm » sur le décor `pupitre` et « 3 m 80 » avec `ech: 2.28` dans un décor normal ;
vu par le minuscule, l'autre est un visage immense au fond (`DERRIERE`, `ech: 6.8`, à z −5,4), un peu flou. Le minuscule reste devant, à gauche ou à droite, jamais devant la bouche du géant.
**Couché** : en 9:16, caméra au pied du lit et en hauteur (`trousse`) : le corps s'allonge dans la hauteur de l'image. De côté, on ne voit que des jambes.
**Photo imprimée** (`tirage`, épisode 009) : l'image 3D devient une photo punaisée sur du liège ; `feutre` l'annote (rond rouge, nom, flèche), `verre` passe une loupe dessus. Cadre `FACE` : le groupe doit tenir dans la bande centrale de l'image.
**Papier tenu devant soi** (bulletin, copie) : au ventre ou à bout de bras sur le côté, sinon il cache la bouche. Texte à lire : la feuille entière dans l'image, réponses qui s'écrivent une par une (`ecrit`).

**Phrase sur l'avant-bras** (`devant` + `bras`, épisode 010) : la personne en gros plan, son bras entre par le côté, l'encre s'allume, la netteté passe du visage au bras (`foyer`, `foyer2`, `foyerT`). Écrit en moins de 0,5 s, sinon le mot brille encore quand le plan finit.
**Raccord par la forme** (`geste`, épisode 010) : le dessin de l'objet se pose sur le personnage dans la même pose (`CAL` = place et taille mesurées sur l'image), puis plan suivant sur l'objet. On comprend sans un mot.
**Saisons** (`SAISON` + `ICI`, épisode 010) : même cadre, même arbre dans le coin, seuls sa couleur, ce qui tombe et les habits changent. Ce qui tombe reste derrière le visage.
**Tête en arrière** : sur une peau foncée, le front reflète la lumière du plafond (visage blanchi) ; ramener la tête vers l'avant avec `tete`.
**Première image** : elle doit déjà montrer l'accroche. Ce qui « arrive » dans le premier plan (bras, panneau, pastille) est en place dès l'instant 0 (retard négatif, `d: -1`) ; vérifier avec `planche --u 0`.
**Bruits sur une phrase clé** : pas de souffle ni de tintement pendant la phrase qui donne la règle, ni sur le dernier mot d'une phrase courte ; `['@']` coupe l'ambiance du plan. Changer seulement `sons` ne refait pas les images :
`son.py`, puis recoller la bande-son (`ffmpeg … -map 0:v -map 1:a -c:v copy`). Refaire un seul plan : effacer ses images, puis `GARDER=1 bash produire.sh …`.
**Prénom ou mot tout seul** (« Malo. ») : mal compris à l'oreille ; le mettre dans une phrase (« Il s'appelle Malo. »). « On naît » s'entend « on est » : écrire « chaque bébé naît ».
**Signes** : aucune main n'a de doigts ; un geste de langue des signes se montre avec le poing et l'objet `pouce`, et seulement si le vrai signe est vérifié.

**Un animal pour héros** (épisode 013) : même visage dessiné que les personnages, un signe qui le rend reconnaissable même déguisé (une oreille pliée), montré dès les premières secondes. Vu de ses yeux : caméra à 0,3 m du sol, `bras_chat` au premier plan, la main du maître (`main`) qui entre par le haut de l'image.
**Vue de dessus d'un lit** : corps `couche`, caméra à moins de 2,9 m (toit), `fov` 46 à 58 ; un chat roulé en boule se penche de ≈ 48° vers l'objectif, sinon on ne voit que son dos.
**Boire à la bouteille** : pose `BOIT` ; assis au lit, `base: 'lit_malade'` et la `couette` posée devant, sinon les jambes traversent.
**Deux plans muets de suite** : écrire chaque repère sur sa propre ligne avec son silence (`{a} [0.9]` puis `{b} [1.0]`) ; un plan qui doit commencer par un silence s'écrit pareil, ses mots à la ligne suivante.
**Essayer plusieurs variantes d'un plan** : dans une copie de l'épisode, donner à chaque variante son propre intervalle dans `timings.json` ; avec le même intervalle, c'est toujours le premier plan qui s'affiche.

## Vérifier avant le rendu complet

```
node rendu.mjs <episode> planche --u .1,.5,.95 --cols 9 --vw 222      # toutes les images clés -> rendu/planche-N.jpg
node rendu.mjs <episode> planche --plans a,b --u 0,.12,.25,.37,.5,.62,.75,.87,1 --nom mouv   # le mouvement d'un plan
node rendu.mjs <episode> image --plan nom --u .5 --f essai.jpg        # une image en 1080x1920
```
À corriger : visage coupé ou caché par les cheveux d'un autre, objet important derrière le sous-titre, texte illisible, personnage de dos sans raison.
`node rendu.mjs <episode> constance` : chaque image doit être la même quel que soit l'ordre de calcul (sinon : images qui sautent). À lancer **toujours** avant le rendu.
Angles utiles : personnages tournés de 15 à 35° vers la caméra ; à deux, ≥ 0,7 m entre les têtes.

## Le rendu

≈ 0,45 à 0,55 s par image (4 cœurs, 3 en parallèle, rien d'autre en cours), 30 images/s : ≈ 20 à 25 min pour 90 s. Le rendu **reprend** où il s'est arrêté.
Ne pas toucher à `src/*.js` ni aux plans d'`episode.js` pendant un rendu : les pages sont rechargées en route. La liste `sons`, elle, peut changer.
`GARDER=1 bash produire.sh …` garde les images déjà faites (après avoir effacé à la main celles d'un plan corrigé).
Toujours le lancer en tâche de fond suivie (la machine s'endort quand la conversation est inactive).
Ensuite `python3 controle.py <episode>` : images manquantes, noires, figées, flashs d'une image, sauts, et une planche avec une image par plan (`rendu/controle-N.jpg`).

## Droits

Code et modèles 3D : maison. Police Poppins (OFL). Bruitages : calculés, sauf `sons/` (Kenney, CC0).
Voix de synthèse : Chatterbox (MIT) et Piper (MIT). Données d'entraînement des timbres : « gilles » CC0 ;
« pierre » et « jessica » (upmc-pierre-data / upmc-jessica-data, MaryTTS) **CC BY-SA 4.0** ; « siwis » (corpus SIWIS, Université d'Édimbourg)
**CC BY 4.0**. Créditer ces trois sources partout où les voix ou les modèles sont redistribués (kit, page « crédits »).
Pas de musique dans le fichier : le son de TikTok s'ajoute dans l'application.
