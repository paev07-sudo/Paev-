# Studio Horreur

Système de production d'histoires d'horreur interactives pour TikTok. Le spectateur est le personnage principal, chaque vidéo se termine sur un choix, et chaque choix mène à une autre vidéo.

Première histoire : **COMPTE-MOI**. *Tu gardes Lou, 7 ans, dans une maison isolée sous la neige. Vous êtes deux. Le panneau de la maison en compte trois.* 15 épisodes, 8 fins. Le pilote est produit.

| Pour | Ouvrir |
|---|---|
| Regarder le pilote | `out/compte-moi-E1.mp4` |
| Jouer l'histoire et voir l'arbre | `histoires/compte-moi/arbre.html` |
| Lire tout le scénario | `histoires/compte-moi/scenario.md` |
| Comprendre l'analyse des vidéos de référence | `docs/01-analyse-references.md` |
| Comprendre la mécanique des choix | `docs/02-mecanique-interactive.md` |
| Comprendre le style | `docs/03-direction-artistique.md` |
| Produire l'épisode suivant | `docs/04-architecture.md` |

```sh
npm install
npm run verifier           # continuité de l'histoire et code
npm run studio             # aperçu dans Remotion
npm run rendre -- E1       # rendu, plan par plan
```
