# Site de vente « La Méthode Complète » (59 €)

Site statique (HTML, CSS, JavaScript, Three.js en local), publié gratuitement par GitHub Pages depuis ce dossier.

## À faire avant de vendre
1. Ouvre `js/main.js` et remplis le bloc `CONFIG` tout en haut :
   - `CHECKOUT_URL` : l'adresse de ton bon de commande systeme.io à 59 €.
   - `CAPTURE_URL` : l'adresse de ta page de capture « Les 5 règles du débutant ».
   - `CONTACT_EMAIL` : ton email de contact.
   Tant que ces liens sont vides, les boutons affichent un message au lieu de partir sur une page.
2. Complète les crochets `[...]` des mentions légales et des CGV (même fichier, bloc `LEGAL`), avec
   `formation/07-juridique.md`.
3. Le prix est écrit en dur dans `index.html` (59 €). Il doit rester le même que sur systeme.io.

## Ce qu'il y a dedans
- Scène 3D (Three.js) : bougies qui montent, zone de stop en rouge, objectif à 2× le risque en vert.
- Calculateur de taille de position et simulateur « taux de réussite contre ratio ».
- Les 7 modules avec leurs leçons, en fenêtres pop-up.
- Pop-up de l'aimant gratuit (une fois par visite, après 25 s ou quand la souris quitte la page).
- Barre d'achat collante sur téléphone, FAQ, avertissement sur les risques.
- Animations coupées pour les personnes qui ont demandé moins de mouvement dans leur système.

Les images de Sacha viennent de la composition `SitePortrait` de `serie-trading/video` (le look verrouillé n'est pas modifié).
