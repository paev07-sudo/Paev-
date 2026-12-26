# Contrôles du fichier livré (26/12/2026)

- `qa ok` : 17 plans, 12 sons, 52,6 s, −14 LUFS, aucune image figée, aucun bras devant un visage (`hands.mjs`). « À VOIR » vus un par un :
  cinq silences voulus (le dézoom ; Nino coule ; il surfe ; la mamie arrive ; l'œil à la fenêtre), et deux sons posés sur un geste du
  bureau : le bouchon que Bertrand sort de l'eau, le canard quand il disparaît dans la mousse.
- `hear`, sur le son livré : les 14 répliques et la phrase de fin sont comprises sans le texte.
- Vidéo entière regardée image par image (la scène à 10 images/s, le panneau à 5 images/s) sur le brouillon, puis sur le premier rendu
  complet. Ensuite, `samepix.py` montre que seules deux zones de l'image ont changé (la cuillère, l'œil de la fenêtre) : revues dans le fichier livré.
- Corrigé grâce à ces contrôles, et revu sur le rendu :
  - la cuillère passait devant les yeux de la mamie pendant quatre images : elle passe à côté de son visage ;
  - la main de Sacha montait contre son oreille sur « une vague » : elle part du bas et monte à côté ;
  - Nino devenait un trait vertical en tournant dans le bain qui se vide ;
  - « 1 BOUGIE = 1 HEURE » touchait presque le robinet, « LE MOMENT » les bords de sa fenêtre ;
  - pendant la phrase de fin, l'œil géant regarde Sacha au lieu de Bertrand ;
  - le « couic » du canard s'arrêtait net (vu par `media-judge`) : il s'éteint maintenant en douceur ; l'eau qui se vide est plus basse que la voix.
- `media-judge`, sur le fichier livré : 23 mesures sur 35 sans alerte, aucun bloquant. Alertes restantes, preuves ouvertes, écartées :
  - `spelling` : mots collés ou accents perdus par la lecture automatique ; extraits relus un par un, sans faute.
  - `text_load` 48,6 s : la carte de fin fixe de la série, avec le sous-titre et la mention légale.
  - `text_contrast` 11,1 s : l'étiquette « ACHAT 28 000 » mesurée pendant qu'elle apparaît (0,2 s plus tard : blanc sur bleu foncé).
  - `safe_zone` : le juge réserve les 34 % du bas (publicité avec bouton) ; ici rien d'utile sous y = 1480, légende de deux lignes.
  - `counter_jiggle` : « −80 $ » bouge de moins d'un pixel.
  - `label_drift` : les étiquettes sont fixes, c'est le dessin derrière qui avance.
  - `motion_cause` et `camera_shake` 38 à 40 s : le deuxième dézoom, lancé par les doigts de Nino.
  - `outfit_change` : personnages différents, ou même personnage cadré autrement ; les six preuves regardées.
  - `leads_the_eye`, `object_scale` : scène en haut, panneau en bas, voulu ; carte de chaleur regardée.
  - `audio_dropouts` : 0,04 s avant « Oups » et 0,4 s avant la mamie, deux silences voulus après un bruitage qui s'éteint.
- Pas fait : personne n'a écouté les voix à l'oreille, surtout celle de la mamie, toute neuve ; la parole et la compression de TikTok n'ont pas été testées par `media-judge` (la parole l'est par `hear`).
