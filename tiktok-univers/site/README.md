# Site de vente — mise en ligne

Site statique (aucune compilation). Hébergement gratuit : Cloudflare Pages. Paiement et envoi du PDF : Payhip.

## 1. Payhip (paiement + envoi du PDF + TVA)
1. Crée un compte sur payhip.com (plan gratuit).
2. Ajoute trois produits : « Le guide » (35 €), « Le kit complet » (49 €) et « L'accompagnement » (99 €, mêmes fichiers que le kit + le lien de réservation de la première séance dans le message de confirmation).
3. Copie le lien de chaque produit (format `https://payhip.com/b/XXXX`).
4. Dans `index.html`, colle-les dans `window.PAYHIP = { guide: '...', kit: '...', coaching: '...' };`.
   Tant qu'un lien est vide, le bouton affiche « Le paiement ouvre très bientôt ».

## 2. Cloudflare (hébergement)

Projet Cloudflare : `3d` (adresse https://3d.dansmaville-formation.workers.dev) (Workers et Pages), configuré par `wrangler.jsonc` à la racine du dépôt.
Commande de déploiement : `npx wrangler deploy`. Branche de production : `claude/confident-edison-viunxw`.

Ancienne méthode (Pages) :
1. Crée un compte sur dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git.
2. Choisis le dépôt `Paev-`, branche `claude/confident-edison-viunxw` (ou la branche principale après fusion).
3. Framework preset : None. Build command : vide. Build output directory : `tiktok-univers/site`.
4. Le site est en ligne sur `<nom>.pages.dev`. Chaque push le met à jour.
5. Nom de domaine (optionnel) : Custom domains → ajouter le domaine acheté.

## 3. À compléter avant d'ouvrir les ventes
- `mentions-legales.html` et `cgv.html` : les zones surlignées en jaune (identité, adresse, e-mail, numéro IDE si inscrit au registre du commerce). Vendeur établi en Suisse : droit suisse, TVA suisse seulement au-delà de 100 000 CHF de chiffre d'affaires annuel.
- Prix et contenu des offres : tableau `OFFERS` dans `index.html`.
- Avis : tableau `window.REVIEWS` dans `index.html`, uniquement de vrais avis d'acheteurs.
