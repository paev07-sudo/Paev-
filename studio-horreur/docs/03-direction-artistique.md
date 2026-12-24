# 3. Direction artistique : Encre & Craie

## L'idée

Un livre illustré pour enfants qu'on aurait mis en scène en 3D, et dans lequel quelqu'un aurait dessiné après coup.

**Les vivants sont à l'encre. Les effacés sont à la craie.**

Tout le reste en découle. L'encre a un contour noir, une ombre peinte, un poids. La craie est un trait blanc qui tremble, redessiné huit fois par seconde, qui bouge sur douze images par seconde alors que le monde en a trente. On sent que quelque chose n'appartient pas à l'image avant même de le comprendre. Et quand tes doigts deviendront blancs (épisode 2A), le spectateur saura ce que cela veut dire sans qu'on le lui dise.

## Couleurs

| | Code | Rôle |
|---|---|---|
| Encre de nuit | `#0B1020` | Contours, ombres profondes |
| Nuits | `#16213A` · `#24365C` | Le décor quand la lumière tombe |
| Ambre | `#FFB45A` | La lampe, la chaleur, la porte B |
| Bleu lune | `#8DB8FF` | La neige, le froid, la porte A |
| Crème | `#F3E6CC` | Pyjama, papier, peau du livre |
| Craie | `#EDEFF2` | Lui, le compteur, le titre |

Une scène a une source chaude et une source froide, jamais deux chaudes. Quand la lampe s'éteint, la seule chaleur qui reste est la veilleuse de Lou.

## Personnages

| | Toujours | Jamais |
|---|---|---|
| **Toi** | Mains, manches de marinière écru et bleu nuit, voix basse | Un visage, un prénom, un accord masculin ou féminin |
| **Lou**, 7 ans | Pyjama loup gris-bleu, ventre crème, **oreille gauche pliée**, frange brune, dent qui manque, veilleuse en croissant de lune | Un cri. Elle chuchote, et c'est pire |
| **Personne** | Le même pyjama, trop petit, **oreille droite pliée**, une ardoise noire à la place du visage, deux yeux et une bouche qui se redessinent | Un vrai visage avant la fin 4, du sang, un mouvement fluide |
| **Le panneau** | Une voix trop polie | Un mensonge |

Les fiches complètes sont dans `histoires/compte-moi/bible.yaml`. Les personnages sont sculptés une fois pour toutes, puis animés. Leur apparence ne peut donc pas varier d'un épisode à l'autre.

## Image

- **Une 3D qui ne cache pas la main** : aplats en trois tons, hachures à l'encre dans les ombres, grain de papier, contours d'épaisseur variable.
- **Lumière cuite, puis jouée** : les rebonds et les ombres douces du décor sont calculés à l'avance avec un moteur de rendu physique. La lampe, la lune, la torche et la veilleuse s'allument et s'éteignent ensuite en direct.
- **Brume et poussière** dans chaque faisceau. Quand on court à l'étage, le plafond s'effrite au rythme des pas.
- **Peu d'images noires.** Un noir total dure moins d'une seconde et sert à écouter.

## Caméra

- Vue subjective : elle respire, tremble un peu, arrive avec un léger retard sur ce qu'elle regarde.
- **La peur vient du cadre.** Quelque chose est dans le champ avant qu'on ne le montre : la silhouette en haut de l'escalier, la forme au bout du couloir.
- Une coupe a une raison. Le filé sert une fois par épisode, pour le renversement.
- Le plan extérieur est le seul moment où l'on voit la maison de loin. Il porte le titre.

## Texte à l'écran

- **Compteur** en haut à gauche, à la craie.
- **Sous-titres** d'une ou deux lignes, une couleur par personnage. Chaque mot s'allume quand il est dit. Le « ? » ne passe jamais seul à la ligne.
- **Un effet typographique par épisode, au service du sens.** Dans le pilote, « c'est moi qui conte » est corrigé à la craie en « compte ».
- **Zones interdites** : 130 px en haut, 480 en bas, 140 à droite, 60 à gauche (les boutons de l'application). Les personnages peuvent y entrer, pas l'information.

## Son

- **La musique compte.** Le motif de la boîte à musique a autant de notes que la maison a d'occupants. Ré, la : deux notes justes. La troisième frotte. Les portes du choix les rejouent : « Deux » en sonne deux, « Trois » en sonne trois.
- **Chaque trait de craie visible s'entend**, au même instant, avec la même durée. C'est la signature de la série.
- **Une ambiance par plan.** L'horloge et le ronron de l'écran s'arrêtent avec le courant. Après la panne, il ne reste que ton souffle et le couloir.
- **Le silence est écrit.** Il tombe à la panne, puis tout se tait quand Lou dit « Je suis là. »
- **La voix off change de pièce.** Tant qu'on la prend pour un narrateur, elle est sèche, dans ta tête. Quand elle dit « c'est moi », elle prend l'écho du couloir.

## Transitions

Coupe franche par défaut. Deux autres, chacune avec un sens : le noir (la maison coupe) et le filé (tu te retournes). Pas de fondu décoratif. Une troisième est prévue mais pas encore réalisée : la craie qui recouvre l'image, pour les moments où il raconte.

## Limites que l'on s'impose

Des enfants sont dans l'histoire. Pas de sang, pas de blessure montrée, aucun danger réaliste à reproduire. La peur passe par l'attente, l'échelle et le son.
