# Bible de la série : « Le trading, avec Sacha »

Format : vidéo verticale 9:16, 35 à 55 s, une leçon de trading par jour, pour débutants.
Ton : pédagogique, drôle, jamais moralisateur. Une idée par épisode, une règle claire à retenir.
Public : débutants qui tradent le gold, le Bitcoin ou le Nasdaq et veulent apprendre sans se ruiner.

**Marchés : gold (XAU/USD), Bitcoin (BTC), Nasdaq. Rien d'autre.** Règle demandée par la personne le 23/12/2026, valable
pour tous les épisodes à partir du 006 : on parle de **trading**, jamais d'actions (« acheter 10 actions », le cours d'une
entreprise, un portefeuille), ni de paires de devises comme sujet. Voir § 4 pour les chiffres d'exemple.

## 1. Le mentor, Sacha — VERROUILLÉ

Sacha est dans **chaque épisode**, assis **au centre**. C'est lui qui explique la bonne méthode.
Rien de ce qui suit ne change d'un épisode à l'autre. `bash tools/produce.sh lock` le vérifie
(empreintes dans `serie/lock.json`) et **un épisode ne se rend pas si le verrou casse**.

| | verrouillé dans |
|---|---|
| Dessin : 27 ans, peau mate dorée `#D9A27A`, boucles châtain foncé volumineuses avec une mèche sur le front, barbe de trois jours, yeux noisette, créole argent (oreille gauche) + clou (droite), chaîne argent, t-shirt blanc, lunettes de soleil accrochées au col, surchemise anthracite ouverte | `video/src/rig/cast.tsx` (bloc `SACHA`) |
| Place : au centre du bureau | `video/src/scene/Office.tsx` (`SEATS.sacha`) |
| Voix : Chatterbox Multilingual, référence `sound/refs/ref_sacha.wav`, `exaggeration 0.6`, `cfg 0.5` | `sound/refs/`, `voices.sacha` dans `sound/lines.json` |
| Pose de base (à l'écoute, regard caméra) et gestes de fin | `video/src/rig/keys.ts` (`MENTOR_BASE`, `mentorCTA`) |
| Dernière réplique, toujours la même, même fichier audio (depuis l'épisode 006, demandée par la personne le 23/12/2026) : « Tu veux rejoindre ma formation ? T'as le lien en bio, avec tous les détails et comment gérer ton argent ! » | ligne `cta` de `sound/lines.json` → `sound/fixed/cta_sacha_2.wav` (`cta_sacha.wav` = l'ancienne phrase, épisodes 001 à 005) |
| Carte de fin « La méthode complète · Rejoins ma formation · Tous les détails ✓ Gérer ton argent ✓ · Lien en bio » | `video/src/ui/cta.tsx` |

Caractère (pour écrire ses répliques) : calme, sûr de lui, un peu taquin, jamais méprisant.
Il parle court, au présent, tutoie ou dit « vous deux ». Il corrige par un exemple chiffré, jamais par un sermon.
Tics : lève un doigt par règle, pose les mains à plat sur le bureau quand c'est « non négociable »,
hausse un sourcil quand un élève dit une bêtise. Il ne promet jamais de gains.

Interdits pour Sacha : changer sa tenue, ses cheveux, sa voix, sa place, sa phrase de fin ; lui faire
promettre un rendement, donner un signal d'achat réel, citer un vrai broker ou une vraie personne.

## 2. Les élèves (récurrents, modifiables)

Ils font les erreurs, Sacha les corrige. Deux élèves par épisode (à gauche et à droite de Sacha).

- **Nino**, 22 ans : impulsif, sweat moutarde, boucles noires courtes, écouteur blanc, toujours son téléphone.
  Voix : `ref_nino.wav` (plus aiguë, nerveuse). Erreurs typiques : FOMO, revanche, tout miser, crypto « to the moon ».
- **Bertrand**, 52 ans : têtu et sûr de lui, chauve, moustache grise, lunettes sur le front, chemise bleu clair,
  cravate bordeaux desserrée. Voix : `ref_bertrand.wav` (grave). Erreurs typiques : pas de stop, « il va remonter », moyenne à la baisse.

- **La mamie** (invitée, 012) : chignon, grosses lunettes rondes, journal. Elle ne trade pas ; une réplique de chute, de temps en temps.
  Fiche `serie/cast/mamie.md`, voix `ref_mamie.wav`.

Un nouvel élève peut remplacer Nino ou Bertrand pour un épisode (ex. une étudiante, un retraité, une
mère de famille qui trade sur sa pause) : fiche `character-passport` (skill) dans `serie/cast/<id>.md`,
dessin dans `cast.tsx` avec les mêmes pièces (`Head`, `Ear`, `Neck`, `Curls`), voix = une nouvelle référence
dans `sound/refs/` (Piper `fr_FR-siwis-medium` ou `fr_FR-upmc-medium` speaker 0 pour une voix féminine,
re-synthétisée avec `cb_voice.py`). Il doit se distinguer de Sacha au premier coup d'œil (silhouette, couleur, coiffure).

## 3. Structure d'un épisode (40-50 s)

1. **Accroche (0-3 s)** : Sacha pose le problème en une phrase choc, le panneau du bas montre le dégât (chiffre rouge).
2. **L'erreur jouée** : un élève la fait, fier de lui ; le panneau la montre (graphique, carte P&L, jauge, tampon).
3. **La correction** : Sacha donne la règle avec un chiffre simple ; le panneau montre le « avec la règle ».
4. (optionnel) 2e erreur / exemple chiffré.
5. **Récap** : la règle en une ligne ou une checklist de 2-3 points qui se cochent.
6. **Chute** : un élève fait une blague (auto-dérision).
7. **Fin fixe** : ligne `cta` + carte formation (≈ 7 s).

Écran : bureau des personnages en haut (y 0-820), panneau d'appli en bas (UI claire), pastille titre
sur la jointure, sous-titres mot à mot jaunes (Montserrat 800), mention « Exemple fictif, pas un conseil
en investissement » toujours affichée sous le panneau. Caméra : plans larges, moyens et gros plans sur le même
décor (à partir de l'épisode 005) ; la fin fixe toujours en plan large. Chiffres fictifs et ronds. Tout fait juridique cité a une source dans `facts.md`.

## 4. Les trois marchés de la série (à partir de l'épisode 006)

Un épisode = **un seul** marché, sauf si le thème est de les comparer. Le premier rôle va au gold, puis au Bitcoin, puis au
Nasdaq, en changeant d'un épisode à l'autre. Dire « gold », « Bitcoin », « Nasdaq » (jamais « or », « US100 », « XAU »
dans une réplique ; « XAU/USD » et « BTC/USD » à l'écran, comme dans une vraie appli).

| | couleur | taille d'exemple | ce que vaut un mouvement | rythme |
|---|---|---|---|---|
| Gold (XAU/USD) | `#F4B820` | 1 lot = 100 onces ; 0,05 lot = 5 onces | 0,05 lot : 1 $ de mouvement = 5 $ | du dimanche soir au vendredi soir |
| Bitcoin (BTC/USD) | `#F7931A` | 1 lot = 1 BTC ; 0,1 BTC | 0,1 BTC : 100 $ de mouvement = 10 $ | jour et nuit, 7 jours sur 7 |
| Nasdaq 100 | `#2F62EE` | 1 $ par point (varie selon le courtier) | 10 points = 10 $ | séance principale 15 h 30 à 22 h (Paris) |

- Prix d'exemple : ronds et proches du marché du moment (22/12/2026 : gold environ 3 600 $, Bitcoin environ 47 000 $,
  Nasdaq environ 27 500 points). Vérifier par une recherche avant d'écrire un épisode, noter la source dans `facts.md`.
- Vérifier chaque calcul : (sortie − entrée) × taille. Compte d'exemple 5 000 $, risque 1 % = 50 $.
- Pas de logo, pas de courtier, pas d'avis sur la direction du marché (« le gold va monter ») : c'est toujours l'exemple d'une
  règle, jamais un signal.
- Dessins prêts, communs à toute la série : `<Piece m="gold|btc|nas" x y s />` (lingot, pièce, puce) dans `video/src/ui/markets.tsx`.
