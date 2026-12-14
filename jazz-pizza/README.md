# Jazz Pizza Sàrl, site 3D

Site vitrine réaliste sur fond blanc : la photo de la margherita devient une vraie pizza 3D en 8 parts qui se découpe au scroll, les photos détourées (kebab, tacos, boissons) défilent à l'horizontale et s'inclinent en 3D, et la carte change de photo à chaque onglet.

Photos : `media/src/` (originaux), `media/cut/` (détourées), `media/web/` (versions optimisées intégrées au site).

- `dist/index.html` : le site complet en un seul fichier (three.js et GSAP inclus). Il s'ouvre directement dans un navigateur, sans serveur.
- `src/` : sources (`scene.js` pour la 3D, `main.js` pour le scroll et la carte, `data.js` pour la carte et les prix, `style.css`, `index.html` avec le logo SVG).

```sh
npm install
node build.mjs   # régénère dist/index.html
```

À compléter : prix et descriptions réels (`src/data.js`), téléphone et horaires (`src/index.html`), et le vrai logo s'il est retrouvé.
