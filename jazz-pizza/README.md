# Jazz Pizza Sàrl, site 3D

Site vitrine en une page : pizza 3D sur une platine vinyle, carte interactive (pizzas, kebabs, tacos, boissons et desserts), animations au scroll.

- `dist/index.html` : le site complet en un seul fichier (three.js et GSAP inclus). Il s'ouvre directement dans un navigateur, sans serveur.
- `src/` : sources (`scene.js` pour la 3D, `main.js` pour le scroll et la carte, `data.js` pour la carte et les prix, `style.css`, `index.html` avec le logo SVG).

```sh
npm install
node build.mjs   # régénère dist/index.html
```

À compléter : prix et descriptions réels (`src/data.js`), téléphone et horaires (`src/index.html`), et le vrai logo s'il est retrouvé.
