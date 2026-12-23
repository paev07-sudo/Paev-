# Bible de la série : « Le trading, avec Sacha »

Format : vidéo verticale 9:16, 35 à 55 s, une leçon de trading par jour, pour débutants.
Ton : pédagogique, drôle, jamais moralisateur. Une idée par épisode, une règle claire à retenir.
Public : débutants (forex, CFD, actions, crypto) qui veulent apprendre sans se ruiner.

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
