# 2. La mécanique interactive

## La promesse

Le spectateur n'est pas devant l'histoire, il est dedans. Le personnage principal s'appelle « toi » : on voit par ses yeux, on voit ses mains, on entend sa voix. Il n'a ni prénom, ni visage, ni genre. À la fin de chaque épisode, il hésite à voix haute, et c'est au public de répondre.

## La structure

```
E1 ─┬─ A ─ E2A ─┬─ A ─ E3AA ─┬─ FIN 0
    │           │            └─ FIN 2
    │           └─ B ─ E3AB ─┬─ FIN 4 (la vraie)
    │                        └─ FIN 3
    └─ B ─ E2B ─┬─ A ─ E3BA ─┬─ FIN 1
                │            └─ FIN 5
                └─ B ─ E3BB ─┬─ FIN 6
                             └─ FIN ∞
```

- **15 vidéos** par histoire : 7 qui posent un choix, 8 qui concluent. Un spectateur en voit 4 pour arriver au bout, soit environ 3 minutes d'histoire.
- **L'identifiant est le chemin.** `E3AB` veut dire : troisième épisode, après A puis B. Chaque épisode connaît donc son parent et ses enfants, et n'importe qui retrouve sa route depuis un commentaire.
- **Chaque fin porte un nombre**, le dernier annoncé par la maison. Le public peut dire « j'ai eu la 5 » sans rien dévoiler.

## Un épisode, seconde par seconde

Durée : 35 à 60 s. Le pilote en fait 52.

| Moment | Ce qui se passe | Dans le pilote |
|---|---|---|
| 0 à 1 s | Une image qui se comprend sans le son, et qui change | L'écran dit 2, puis 3 |
| 1 à 7 s | La règle du danger, en une réplique | « Faut jamais dire deux. » |
| 7 à 12 s | Où, qui, combien de temps. Le titre s'écrit dans le décor | La maison, la neige, minuit |
| 12 à 27 s | L'enquête : chaque réponse est pire que la question | « C'est Personne. » Puis la mère : « Ne dites jamais trois. » |
| 27 à 35 s | Silence. On écoute, on cherche, on croit trouver | Les pas à l'étage, la forme au bout du couloir |
| 35 à 42 s | Le renversement : ce qu'on croyait est faux | Lou est à côté de toi |
| 42 à 48 s | La révélation, une seule par épisode | La voix off sort de sa bouche |
| 48 à 52 s | Le choix | « Deux… ou trois ? » |

## Les règles d'un bon choix

1. **Deux portes, deux mots.** Les options tiennent sur une porte dessinée à la craie. A est à gauche, bleu lune. B est à droite, ambre. Toujours.
2. **Le héros les prononce.** Chaque porte s'allume au mot exact. L'œil et l'oreille font le même chemin.
3. **On sait assez pour se disputer, pas assez pour être sûr.** Dans le pilote, une enfant interdit de dire deux, sa mère interdit de dire trois. Il faut désobéir à quelqu'un.
4. **Les deux coûtent quelque chose.** Aucune option n'est la bonne élève.
5. **Aucune conséquence décorative.** L'état de la maison doit être différent selon la porte. Le validateur refuse l'épisode sinon.

### Exemple : ce que change le premier choix

| | A. Deux | B. Trois |
|---|---|---|
| Ce que la maison en fait | Il en faut un de moins : elle t'efface | Il est compté, donc apaisé, mais plus personne ne sort |
| Taille de la créature | 2,60 m | 1,20 m |
| Lumière | Coupée | Revenue |
| Porte d'entrée | Fermée | Verrouillée |
| Épisode suivant | E2A « Un de trop » | E2B « Personne ne sort » |

## La voix off est un piège

Dans le pilote, elle raconte ce que tu fais : « Alors tu appelles sa mère. » On la prend pour un narrateur. À la 45ᵉ seconde, on découvre qu'elle est dans la maison.

À partir de l'épisode 2, elle raconte ce que tu **vas** faire, une seconde avant toi : « Là, tu cherches la clé. Il n'y en a jamais eu. » Le spectateur guette donc chaque phrase. Et quand elle se tait, c'est que quelque chose lui échappe. Dans la vraie fin, elle s'arrête au milieu d'une phrase : « Je connais pas la suite. »

Chaque branche fait quelque chose de cette voix. Elle se tait dans la voiture (fin 0). Elle devient la tienne (fin 3). Elle attend qu'on l'appelle (fin 6).

## La continuité

- **La suite s'ouvre dans l'acte choisi**, à la première image, avec une étiquette de 2 s : « TU AS CHOISI : DEUX ». Pas de résumé.
- **Le compteur à la craie** (« DANS LA MAISON », un bâton par occupant) reste à l'écran d'un épisode à l'autre. C'est lui qui prouve que rien n'est oublié.
- **L'heure avance.** Le panneau indique 22:47 au début du pilote. L'histoire tient en une nuit.
- **Rien n'est noté à la main.** L'état de départ d'un épisode est calculé : état de fin du parent + effets de l'option. L'image lit cet état. Si l'arbre dit 22:47 et porte fermée, le panneau affiche 22:47 et « PORTES FERMÉES ».
- **On ne suppose jamais un savoir que la branche n'a pas donné.** Chaque épisode déclare ce que le spectateur doit déjà savoir, et le validateur vérifie que cette route-là le lui a appris.

## Sur TikTok

- **Publier les deux suites en même temps**, sinon la moitié du public attend et l'autre moitié est servie.
- **Commentaire épinglé** : la question, et le nom exact des deux suites. Les textes sont prêts dans `histoires/<histoire>/publication/`.
- **Le nom de la vidéo est l'identifiant** : « 2A · Un de trop ». Un spectateur doit pouvoir la retrouver sur le profil sans lien.
- **Le premier commentaire fait le travail.** « DEUX ou TROIS ? » se répond en un mot, avant la fin de la vidéo.
- **Laisser le public choisir l'ordre.** Produire d'abord la branche la plus demandée, puis l'autre. L'arbre est complet dès le départ, donc l'ordre de production ne change rien à l'histoire.

## Ce qui donne envie de revenir

- **Des indices visibles dès le pilote**, dont personne ne dira rien : la petite porte à la craie sous l'escalier, les deux bâtons sur le mur, la balançoire qui bouge sans vent, le cadre manquant, « Personne » avec une majuscule.
- **Un nombre jamais donné** : la famille compte quatre personnes. Aucun adulte ne le dit avant la vraie fin.
- **Une fin sur huit s'appelle « la vraie »**, et il faut avoir désobéi deux fois à Lou pour l'atteindre. Son commentaire épinglé demande de ne pas donner le prénom aux autres.
- **La fin ∞ renvoie au pilote** : « Relance l'épisode 1 juste après. » Les premières secondes n'ont plus le même sens.
