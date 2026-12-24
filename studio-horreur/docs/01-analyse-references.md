# 1. Analyse des 5 vidéos de référence

Méthode : planches à 1 image/s et plans clés en pleine résolution, détection automatique des coupes, transcription mot à mot
(Whisper large-v3-turbo), mesures de niveau et de spectre sur la bande-son.
Je ne peux pas écouter les fichiers : ce qui concerne le son vient de la transcription et des mesures.

Les 5 vidéos viennent du même compte et forment **deux arbres distincts**, pas cinq histoires.

| # | Fichier | Histoire | Place dans l'arbre | S'ouvre sur | Se termine sur |
|---|---|---|---|---|---|
| V1 | `8856c644` | A. « S'envole » (tout ce qui pèse moins de X kg s'envole) | Épisode 1 | l'alerte sur le téléphone | ON REDESCEND AU MÉTRO / ON SE LÂCHE VERS LA GRUE |
| V2 | `c7ab69cb` | A | Suite du choix « métro » | TU AS CHOISI : LE MÉTRO | JE LÂCHE GÉGÉ / JE TIENS BON |
| V3 | `6d449015` | B. « Disparus » (deux enfants montent dans un van) | Épisode 1 | l'arrêt de bus sous la pluie | TU LUI FAIS CONFIANCE / TU COURS DANS LA BOUTIQUE |
| V4 | `f7edc232` | B | Suite du choix « confiance » | TU AS CHOISI : TU LUI FAIS CONFIANCE | TU TIRES LE FREIN / TU LA LAISSES ROULER |
| V5 | `6a6d52a4` | B | Suite du choix « frein » | TU AS CHOISI : TU TIRES LE FREIN | TU FAIS CONFIANCE À PAPA / TU COURS AVEC ROSE |

## Mesures

| | V1 | V2 | V3 | V4 | V5 |
|---|---|---|---|---|---|
| Durée du récit (hors carte de fin TikTok, ~4 s) | 77,6 s | 78,6 s | 72,9 s | 68,5 s | 69,2 s |
| Plans | 19 | 32 | 18 | 16 | 27 |
| Durée moyenne d'un plan | 4,1 s | 2,5 s | 4,1 s | 4,3 s | 2,6 s |
| Plan le plus long | **22,3 s** | 4,8 s | 12,9 s | 15,6 s | 5,4 s |
| Répliques / mots | 34 / 225 | 36 / 204 | 45 / 236 | 42 / 259 | 40 / 222 |
| Part du temps parlé | 86 % | 80 % | 79 % | 85 % | 83 % |
| Plus long silence parlé | 1,6 s | 1,1 s | 1,1 s | 0,8 s | 1,4 s |
| Niveau intégré | −19 LUFS | −19 LUFS | −14 LUFS | −14 LUFS | −14 LUFS |

Format des fichiers : 576×1024, 30 i/s, H.264, AAC 44,1 kHz (copie TikTok recompressée).

## La mécanique interactive

C'est le cœur du système. Elle tient en sept règles, identiques dans les 5 vidéos.

1. **Le choix arrive dans les 3 dernières secondes, jamais avant.** Dans V1, il est posé à 74,5 s pour une fin à 77,6 s. L'action ne s'arrête pas : le danger est encore à l'image quand les boutons apparaissent.
2. **Le héros le dit à voix haute, et chaque bouton s'allume quand il est prononcé.** « On redescend jusqu'au métro… » allume le premier ; le second reste éteint jusqu'à « … ou on se lâche vers la grue ? ». L'œil et l'oreille font le même trajet.
3. **Deux verbes d'action, 2 à 4 mots chacun.** Pas de « A » ni de « B » à l'écran, pas de « commente ton choix ».
4. **L'épisode suivant commence dans l'acte choisi, à la première image.** V5 s'ouvre sur « Lâche ce frein ! », main déjà sur le levier. Pas de titre, pas de logo, pas de résumé.
5. **Une étiquette « TU AS CHOISI : … » reste environ 2 s** pendant que l'action a déjà repris. C'est le seul raccord. Elle suffit aussi à celui qui découvre la série par le milieu.
6. **Un compteur visible assure la continuité.** V1 finit à 51 kg, V2 démarre à 52. Le van affiche 21:46 à la fin de V3, 21:47 au début de V4, 21:53 puis 21:54 entre V4 et V5. Le spectateur vérifie sans y penser que c'est la même histoire.
7. **Le dilemme porte sur « qui croire » ou « qui sacrifier »**, jamais sur « gauche ou droite ». Les deux options se défendent, donc les commentaires se disputent.

Les vidéos ne contiennent aucun lien vers l'épisode suivant : le renvoi se fait par le nom exact du choix, à retrouver sur le profil.

### Comment un choix devient une conséquence

| Choix | Conséquence immédiate (< 5 s) | Vérité révélée plus loin |
|---|---|---|
| Le métro | la gravité est inversée aussi sous terre : le ciel est sous le verre | le sauveur (110 kg) devient plus léger que le groupe qu'il retient |
| Lui faire confiance | l'homme a une clé, fuite en van | la femme est une ancienne enfant enlevée ; c'est le père qui a envoyé les enfants à l'arrêt |
| Tirer le frein | le van finit au bord de la rivière | le père avait organisé l'enlèvement, et ce n'était pas la première fois |

Chaque épisode donne **une** révélation qui change le sens du précédent.

## Narration et rythme

- **Une règle comprise en 2 secondes** : « Tout ce qui pèse moins de 30 kilos va s'envoler ? » — « Moi, je pèse 21 kilos. » À 3,9 s, on connaît la règle, l'enjeu et la victime.
- **Premier mot à 0,00 s** dans les cinq vidéos.
- **Aucun narrateur.** Tout passe par des répliques de 2 à 8 mots. Le héros commente ce qu'il voit, ce qui remplace la voix off.
- **Une nouvelle information toutes les 5 à 8 secondes** : solution trouvée → la solution cède → pire.
- **Des objets plantés puis récoltés** : boîte de bonbons, affiche datée du lendemain, téléphone à plat, enveloppe « THÉO ».
- **Un enfant à protéger**, qui ne mesure pas le danger. Son humour rend la peur supportable.

## Image

- **3D temps réel en cel-shading** : aplats en 2 ou 3 tons, contours à l'encre, ombres portées nettes, grain de papier.
- **V1 et V2 sont nettement plus travaillées** : textures peintes, plis dessinés à l'encre sur les vêtements, iris détaillés, larmes, foules, ombres teintées de bleu. V3 à V5 sont plus simples : yeux ronds, doigts en boudins, grands murs vides surexposés.
- **Personnages reconnaissables à une couleur** : cape rouge et pull jaune, bonnet rouge, sweat vert. On les identifie de dos et de loin.
- **Vue subjective majoritaire**, avec les mains, les manches et les pieds du héros. Des plans extérieurs viennent rappeler la situation dans l'espace.

## Caméra et transitions

- Grand-angle avec distorsion de lentille, caméra portée.
- **Coupes franches et panoramiques filés** ; pas de fondu. Le flou des filés est obtenu en superposant plusieurs instants (copies fantômes visibles dans V3 à 30,4 s).
- V1 ouvre sur un plan-séquence de 22 s : l'immersion d'abord, le découpage ensuite.

## Texte à l'écran

- Sous-titres d'une ligne, 1 à 5 mots, gras avec contour noir épais, vers 70 % de la hauteur.
- **Une couleur par personnage** : blanc pour le héros, jaune pour l'enfant, bleu, orange ou rose pour les autres. On sait qui parle sans le voir.
- Compteur et choix en haut, entre 12 et 25 % de la hauteur, hors des boutons de l'application.

## Son

- La parole occupe 80 à 86 % du temps. Entre les répliques, le spectre est proche d'un bruit (platitude 0,2 à 0,6) à −27/−40 dB : de l'ambiance (rue, pluie, moteur), **sans nappe musicale continue détectable**.
- Les silences sont rares et courts, placés juste avant une révélation (V1 à 63,6 s, V5 à 52 s).

## Ce que nous reprenons, ce que nous changeons

| Repris (structure) | Changé (identité) |
|---|---|
| Choix dit à voix haute dans les 3 dernières secondes, options allumées une à une | Le choix est une réponse à une question posée **par la créature** |
| Reprise dans l'acte, étiquette « TU AS CHOISI » | Étiquette à la craie, code d'épisode discret pour retrouver la branche |
| Compteur visible et continu | Compteur en bâtons de craie, qui fait partie du récit |
| Vue subjective, une couleur par voix | Univers nocturne, brume, lumière cuite en lancer de rayons, hachures |
| Une révélation par épisode | Un secret réparti entre les branches : il faut en voir plusieurs pour gagner |
| Pas de narrateur | **Une voix off**, comme demandé, mais elle appartient à quelqu'un |

## Point de vigilance : la durée

Tu demandes 35 à 60 s. Les cinq références durent 68 à 79 s. Le programme de rémunération de TikTok (Creator Rewards) exige des vidéos
de plus d'une minute ; c'est une explication probable. Le pilote respecte ta consigne, et le système accepte n'importe quelle durée.
