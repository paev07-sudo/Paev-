# Suivi bébé

Application web installable sur iPhone (PWA) pour noter biberons, couches, sommeil, pleurs, tirage, repas solides et croissance.

> Les durées, totaux et prévisions sont des repères, jamais des conseils médicaux.

## État actuel : phase 1 (version locale)

- Accueil : « il y a X » par catégorie, totaux du jour, sommeil d'un tap (endormi / réveillé)
- Saisie en 1 à 2 taps, avec « Annuler » pendant 5 secondes
- Journal par jour, filtres, modification et suppression
- Import de l'export Baby Tracker (.zip ou .csv) sans doublons
- Sauvegarde JSON, mode sombre, hors ligne
- Données **uniquement sur le téléphone** (pas encore de synchro)

Les exports de données (.csv, .zip) sont exclus du dépôt par `.gitignore`.

## Commandes

```sh
npm install
npm run dev      # serveur de développement
npm test         # tests
npm run build    # version de production dans dist/
```

Code : `src/lib` (données, calculs, import) et `src/components` (écrans).
