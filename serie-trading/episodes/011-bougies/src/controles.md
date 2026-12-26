# Contrôles du fichier livré (26/12/2026)

- `qa ok` : 16 plans, 11 sons, 47,7 s, −14 LUFS, aucune image figée, aucun bras devant un visage par accident (`hands.mjs` ne signale que les
  mains sur la tête de Nino, voulues). « À VOIR » vus un par un : cinq silences voulus (la barre tombe ; Nino comprend ; tout le monde retient
  son souffle ; le crâne brille ; les deux regards) et le couinement du chiffon, posé sur le geste de Bertrand dans la scène.
- `hear`, sur le son livré : les 14 répliques et la phrase de fin sont comprises sans le texte.
- Vidéo entière regardée image par image (la scène à 10 images/s, le panneau à 5 images/s), deux fois, puis le rendu final comparé au brouillon.
- Corrigé grâce à ces contrôles, et revu sur le rendu final :
  - « Ma belle bougie » s'entendait « Ma belle bouche » après la compression : autre prise, comprise à 100 % ;
  - le « 0:01 » du deuxième minuteur touchait le cadre ;
  - le coude de Bertrand entrait dans le plan de Nino quand il commence à lire la bougie ;
  - « LE CORPS » et « LA MÈCHE » arrivaient avant leur mot ; la perte affichait un instant « +0 $ ».
- `media-judge` sur le fichier livré : 23 mesures sur 34 sans alerte, aucun bloquant. Alertes restantes, preuves ouvertes, écartées :
  - `spelling` : mots collés ou accents perdus par la lecture automatique ; les 52 extraits relus, sans faute.
  - `text_load` 0,6 s, `text_size_floor` : il compte chaque « GOLD » gravé sur les lingots ; à lire, il y a le titre, le prix et le minuteur.
  - `safe_zone` : le juge réserve les 34 % du bas (publicité avec bouton) ; ici rien d'utile sous y = 1480, légende de deux lignes.
  - `counter_jiggle` : les minuteurs battent à chaque seconde, exprès (moins d'un pixel d'écart entre les battements).
  - `label_drift` 2,6 s : le bouton ne bouge pas, c'est le doigt qui passe devant.
  - `level_jumps` 39 s : le silence des deux regards, voulu.
  - `outfit_change`, `face_drift` : personnages différents, ou Bertrand qui rougit sous l'effort et enlève son bandeau ; les neuf images de preuves regardées.
  - `leads_the_eye`, `object_scale` : scène en haut, panneau en bas, voulu ; carte de chaleur regardée.
- Pas fait : personne n'a écouté la voix à l'oreille ; compression de TikTok non simulée.
