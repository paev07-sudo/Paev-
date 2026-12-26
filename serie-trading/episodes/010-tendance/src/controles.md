# Contrôles du fichier livré (26/12/2026)

- `qa ok` : 17 plans, 12 sons, 47,0 s, −14 LUFS, aucune image figée, aucun bras devant un visage (`hands.mjs`). Un « À VOIR » de son vu image
  par image (le carillon sur le regard de Nino, 38,8 s) ; deux silences voulus (l'escalator repart ; Nino regarde son sweat).
- `hear`, sur le son livré : 14 répliques sur 16 comprises à 100 % sans le texte. Les deux autres se prononcent pareil autrement écrites :
  « il redescend » / « ils redescendent », « Et ton stop » / « est-on stop ». Les sous-titres lèvent le doute.
- Vidéo entière regardée image par image sur le rendu final : la scène à 10 images/s, le panneau à 5 images/s.
- Corrigé grâce à ces contrôles, et revu sur le rendu final :
  - « Il souffle » s'entendait « il souffre », et la chute « je suis à tendance » : reprises (cinq et six prises), comprises à 100 % ;
  - la règle disait « trade dans son sens », toujours entendu « traite » : devenue « va dans son sens » ;
  - le bras de Bertrand passait devant le visage de Sacha à 10,1 s ; les coudes de Sacha trop hauts à 14, 20 et 32 s ;
  - l'étiquette « −50 % » dont le texte touchait les bords, et que la main de Bertrand cachait.
- `media-judge` sur le fichier livré : 23 mesures sur 35 sans alerte, aucun bloquant. Alertes restantes, preuves ouvertes, écartées :
  - `spelling` : mots collés ou accents perdus par la lecture automatique ; les 73 extraits relus, sans faute.
  - `text_load` 45 s : la carte de fin, verrouillée.
  - `text_contrast` 18,6 s : deux ou trois images de fondu de la pastille ; 36,6 s : l'enseigne de la boutique, éteinte exprès, s'allume sur « tendance ».
  - `text_size_floor` 22,1 s : une étiquette en train de s'agrandir.
  - `safe_zone` : le juge réserve les 34 % du bas (publicité avec bouton) ; ici rien d'utile sous y = 1480, légende de deux lignes.
  - `counter_jiggle` : le prix redescend quand le Bitcoin souffle ; les chiffres ne tremblent pas (0,2 % au plus).
  - `label_drift` : la plaque « vendu ici » et la boutique défilent avec l'escalator.
  - `outfit_change`, `face_drift`, `face_light_change` : il compare deux personnages différents ; les quatorze paires regardées.
  - `leads_the_eye`, `object_scale` : scène en haut, panneau en bas, voulu ; carte de chaleur regardée.
- Pas fait : personne n'a écouté la voix à l'oreille ; compression de TikTok non simulée.
