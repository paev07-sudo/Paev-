# Voix gratuites : essais

*20 décembre 2026. Tous les échantillons lisent le même texte d'essai, écrit pour l'occasion :*
> « Chez nous, quand quelqu'un ment, il pleut au-dessus de sa tête. Juste au-dessus. Rien qu'à lui. Mon grand-père, lui, avait toujours un parapluie. Et moi, j'ai mis dix ans à comprendre pourquoi. »

Tous ont été générés **dans cet environnement, sans clé d'API et sans abonnement**. Je ne peux pas les écouter. Je les ai donc évalués par des mesures :
- **taux d'erreur** : on retranscrit l'échantillon avec Whisper et on compte les mots mal compris ; 0,00 signifie que tout a été compris ;
- **hauteur de la voix** : environ 100 Hz pour une voix d'homme grave, autour de 200 Hz pour une voix aiguë ou féminine ;
- **débit**, en mots par minute.

**Le naturel et l'émotion restent à juger à l'oreille : c'est ton rôle.**

| Fichier | Moteur | Voix | Hauteur | Erreurs | Débit | Licence |
|---|---|---|---|---|---|---|
| `01-chatterbox-grave.mp3` | Chatterbox Multilingual | Grave, timbre copié de « gilles » | 92 Hz | 0,09 (« parapluie » mal dit) | 170 | Moteur MIT ; voix source CC0 |
| `02-chatterbox-medium.mp3` | Chatterbox Multilingual | Médium, timbre copié de « pierre » | 132 Hz | **0,00** | 177 | Moteur MIT ; voix source CC-BY-SA 4.0 |
| `03-chatterbox-voix-par-defaut.mp3` | Chatterbox Multilingual | Voix intégrée | 166 Hz | 0,03 | 236 (trop rapide) | MIT |
| `04-piper-pierre.mp3` | Piper | Pierre (UPMC) | 133 Hz | **0,00** | 157 | CC-BY-SA 4.0 |
| `05-piper-tom.mp3` | Piper | Tom | 135 Hz | 0,03 | 160 | AGPLv3 (à éviter pour un usage commercial) |
| `06-piper-gilles.mp3` | Piper | Gilles (grave) | 96 Hz | 0,14 | 129 | CC0 |
| `07-piper-siwis-feminine.mp3` | Piper | Siwis (féminine) | 202 Hz | **0,00** | 189 | CC-BY 4.0 |

## Ce qu'il faut savoir

- **Piper** : très rapide (moins d'une seconde par phrase), stable, mais d'une **diction assez robotique**, avec peu d'émotion. Bien pour des maquettes, sans doute insuffisant pour des histoires émouvantes.
- **Chatterbox Multilingual** (Resemble AI, licence MIT, usage commercial autorisé) :
  - plus naturel et réglable en émotion (paramètre `exaggeration`) ;
  - **il imite le timbre d'un enregistrement de 10 secondes environ** ;
  - environ 50 s de calcul pour 12 s de voix ici, soit à peu près 12 minutes pour une histoire de 3 minutes ;
  - il ajoute un **filigrane audio inaudible** (Perth) qui signale une voix de synthèse.
- **Meilleure option, à mon avis : Chatterbox avec TA voix comme référence.** Tu enregistres 15 à 20 secondes au téléphone dans une pièce calme. Chatterbox génère ensuite toute la narration avec ton timbre : la voix devient unique et à toi, et personne d'autre ne peut avoir la même. Alternative : tu enregistres toute la narration toi-même.
- Les voix de Coqui XTTS et de Meta MMS ont été écartées : leur licence interdit l'usage commercial, donc la monétisation.

## À faire ensuite
Choisir à l'oreille une voix, ou décider d'enregistrer un échantillon de ta voix. On fixera la voix définitive en phase 3, avec la bible des personnages.
