# Mettre tout en place sur systeme.io, pas à pas

Compte gratuit suffisant pour démarrer. D'après les tests publiés en 2026, le plan gratuit comprend
1 formation, 3 tunnels, 2 000 contacts et les emails illimités, sans commission sur les ventes (seuls les
frais Stripe/PayPal s'appliquent). Vérifie sur systeme.io/fr/pricing : les offres peuvent changer.
Menu actuel (décembre 2026) : Tableau de bord, CRM, Sites, Emails, SMS, Automatisations, Ressources, Ventes ;
les réglages sont sous la roue dentée à côté du nom du compte. Si un nom diffère, l'« Assistant IA » en haut
de systeme.io ou la recherche de aide.systeme.io donnent le chemin exact.
Conseil : monte les pages sur ordinateur, l'éditeur de pages est pénible sur téléphone.

Durée totale : 1 journée pour tout monter, sans les vidéos. Compte 3 à 5 jours pour tourner les 31 vidéos.

---

## Étape 0 — Le compte (15 min)
1. Crée ton compte sur systeme.io (gratuit, sans carte bancaire).
2. **Paramètres (roue dentée à côté du nom du compte) → Profil** : ton nom, ton adresse (obligatoire légalement dans le pied des emails).
3. **Paramètres → Emails** : nom et adresse d'expéditeur. Idéalement une adresse sur ton propre domaine,
   authentifiée (systeme.io guide la configuration DNS) : tes emails arrivent moins souvent dans les spams.
4. **Paramètres → Paiements** (ou « Intégrations de paiement ») : connecte **Stripe** (carte bancaire) et, si tu veux, **PayPal**.

## Étape 1 — La formation (2 h + tournage)
1. **Ventes → Formations** (ou « Mes formations ») **→ Créer** : nom « La Méthode Complète », une image de couverture.
2. Crée les **7 modules** (un par fichier dans `02-programme/`), puis les **31 leçons** dans chaque module.
3. Dans chaque leçon :
   - la **vidéo** : tu peux la téléverser ou coller un lien Vimeo/YouTube **non répertorié** ;
   - le texte **« À retenir »** de la leçon sous la vidéo ;
   - les **fichiers** : le tableur `bonus/Calculateur-et-journal.xlsx` dans les leçons 3.3 et 7.2, le plan
     (leçon 5.2) et la checklist (leçon 7.4) en PDF.
4. Option : active la **diffusion progressive** (un module débloqué tous les 4-5 jours) si tu veux forcer
   le rythme ; sinon laisse tout ouvert, la leçon 1.1 demande de suivre l'ordre.
5. Les scripts de chaque vidéo sont dans `02-programme/`. Tu peux les lire face caméra, en voix off sur
   ton écran de trading, ou me demander de les produire en vidéos animées avec Sacha.

## Étape 2 — Les tags (5 min)
**CRM → Tags** : crée `aimant-5-regles` (a téléchargé le guide) et `client-methode` (a acheté).

## Étape 3 — Le tunnel de vente (2 h)
**Sites → Tunnels de vente → Créer** un tunnel « La Méthode Complète » avec ces étapes, dans cet ordre :

| # | type d'étape | contenu | après validation, aller à |
|---|---|---|---|
| 1 | Page de capture | `03-page-de-capture.md` | étape 2 |
| 2 | Page de remerciement | fin de `03-page-de-capture.md` | (bouton vers étape 3) |
| 3 | Page de vente | `04-page-de-vente.md` | (boutons vers étape 4) |
| 4 | Bon de commande | formulaire de paiement | étape 5 |
| 5 | Page de remerciement | « Bienvenue ! Ton accès est dans ta boîte mail. » + lien vers l'espace élève | — |

- Pour chaque page, choisis un modèle simple et remplace les textes. Vérifie toujours l'aperçu **mobile**.
- Sur le **bon de commande** : crée l'**offre de prix** (67 € paiement unique, et si tu veux 3 × 25 €),
  puis **associe la formation à l'offre** : l'élève reçoit son accès automatiquement après paiement.
  Ajoute la **case à cocher** de renonciation au droit de rétractation pour accès immédiat (voir `07-juridique.md`)
  et les liens CGV / confidentialité.
- Bump (option) : une offre à 17 € cochable sur le bon de commande, plus tard (ex. un pack de 10 vidéos
  d'analyses de trades commentés). Pas indispensable au lancement.
- Récupère l'**URL de l'étape 1** : c'est le lien à mettre dans ta bio TikTok.

## Étape 4 — Le guide gratuit (5 min)
Sur l'étape 1, règle le formulaire pour **ajouter le tag** `aimant-5-regles` et **inscrire le contact à
la campagne** de l'étape 5. Le PDF `bonus/Les-5-regles-du-debutant.pdf` se téléverse dans systeme.io
(ou sur un lien de téléchargement) et son lien va dans l'email 1.

## Étape 5 — Les emails (1 h)
**Emails → Campagnes → Créer** « Bienvenue 5 règles », puis les 5 emails de `05-emails.md` avec leurs délais :
0, +1 j, +2 j, +4 j, +6 j. Liens des emails 2 à 5 → la page de vente (étape 3 du tunnel).

## Étape 6 — Les automatisations (15 min)
**Automatisations → Règles** :
1. Déclencheur « Formulaire de la page de capture soumis » → actions : ajouter le tag `aimant-5-regles`,
   s'inscrire à la campagne « Bienvenue 5 règles ».
2. Déclencheur « Nouvelle vente » sur l'offre La Méthode Complète → actions : ajouter le tag
   `client-methode`, **désinscrire de la campagne** « Bienvenue 5 règles » (personne ne reçoit
   « dernier jour à 67 € » après avoir acheté), donner accès à la formation si ce n'est pas déjà fait par l'offre.

## Étape 7 — Le prix de lancement honnête
Note la date de fin (J+7). Ce jour-là, change le prix de l'offre à 97 € et mets à jour les textes de la page
de vente. Si tu affiches un compte à rebours, il doit correspondre à cette vraie date.

## Étape 8 — Tester avant d'ouvrir (30 min)
1. Active le **mode test** de Stripe et achète avec la carte de test de Stripe.
2. Vérifie : email d'accès reçu, accès à la formation, tag `client-methode` ajouté, sortie de la campagne.
3. Inscris-toi toi-même avec une autre adresse sur la page de capture : PDF reçu, emails qui arrivent.
4. Passe tout sur téléphone. Puis repasse Stripe en mode réel.

## Étape 9 — Le lien en bio
Mets l'URL de la page de capture dans ta bio TikTok (un compte professionnel permet d'ajouter un lien
cliquable ; vérifie les conditions actuelles de TikTok pour ton compte). La phrase de fin de Sacha
(« Ma formation, c'est le lien en bio ») renvoie ici.
