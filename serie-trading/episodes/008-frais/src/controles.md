# Contrôles du fichier livré (24/12/2026)

- `qa ok` : 18 plans, 11 sons, 53,8 s, −14 LUFS, aucune image figée. Un « À VOIR » de son vu sur les images (la barrière tombe à 34,3 s) ;
  deux silences voulus (les quarante péages défilent sans parole, le rideau qui tombe).
- `hear`, sur le son livré : 14 répliques sur 16 comprises à 100 % sans le texte. « spread » entendu « sprède » : c'est la bonne prononciation.
  À faire écouter : « Moins de trades », vers 0:35 (« trades » entendu « traite » à froid, compris quand on dit que ça parle de trading).
- Vidéo entière regardée sur le premier rendu complet (2 images/s), puis de nouveau sur les deux derniers : la scène à 10 images/s, le
  panneau à 5 images/s, les images autour des coupes et des sons. Entre ces deux-là, seules les images de 18,4 à 18,7 s changent (mesuré).
- Corrigé grâce à ces contrôles, et revu sur le rendu final :
  - deux fins de mots coupées net dans la voix (« rouge », « plus ») ;
  - « Surtout pas ! Moins de trades » s'entendait « surtout pas moins de trades » : pause allongée ;
  - le doigt qui passait sur la mention légale à 21 s ; le compteur qui restait à 40 pendant que les tuiles tombaient ;
  - deux mains droites à Nino pendant cinq images quand il baisse le rideau (45,2 s) ;
  - la petite barrière qui cachait le « 3 » de « 3 $ » (18,5 s) ; le texte trop pâle des boutons en retrait.
- `media-judge`, trois passages sur des rendus complets, le dernier sur le fichier livré : aucun bloquant. Alertes restantes, preuves ouvertes, écartées :
  - `flicker` 27-30 s et 32-34 s : les portiques qui défilent de plus en plus vite derrière la voiture ; `flash_safety` est au vert.
  - `spelling` : mots collés par la lecture automatique (« FOISRAISON ») ; les 91 extraits relus, sans faute.
  - `text_load` : les deux prix, leur légende, la pastille et le sous-titre ; une seule chose bouge à la fois.
  - `text_contrast` : « VENDRE » pendant qu'on parle du bouton d'à côté, voulu ; lisible avant et après.
  - `text_size_floor` : les broches de la puce Nasdaq et la mention légale.
  - `safe_zone` : le juge réserve les 34 % du bas (publicité avec bouton) ; ici rien d'utile sous y = 1480, légende de deux lignes.
  - `counter_jiggle` : la pulsation de « +1 $ », « +2 $ » ; pour les autres, il prend des sous-titres pour un compteur.
  - `audio_dropouts` 5,7 et 15,9 s : la pause entre deux phrases.
  - `face_drift`, `outfit_change` : il compare deux personnages différents, ou Bertrand et sa photo d'identité.
  - `leads_the_eye`, `object_scale`, `frame_load` : scène en haut, panneau en bas, voulu ; carte de chaleur regardée.
- Pas fait : personne n'a écouté la voix à l'oreille ; compression de TikTok non simulée.
