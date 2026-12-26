# La mamie (invitée, à partir de l'épisode 012)

- **Qui** : la cliente au journal des épisodes 010 et 011, qui n'avait encore rien dit. Elle ne trade pas ; elle tombe sur les élèves
  au milieu de sa journée et les trouve gênants.
- **Rôle** : la chute, jamais la leçon. Elle parle peu (une réplique, deux au plus) et ne donne aucune règle : c'est Sacha qui explique.
- **Ce qu'elle veut** : finir sa soupe et son journal en paix. **Ce qui l'en empêche** : un trader dans la soupe.
- **Le grand signe, lisible sur un téléphone** : d'énormes yeux bleus derrière de grosses lunettes rondes ambrées.
- **Silhouette** : un chignon rond sur une petite tête, des épaules étroites, un journal ouvert devant elle.
- **Un défaut visible** : elle regarde tout de trop près.

```passport
Mamie, 78 years old, French, retired. Small and thin, narrow shoulders, sits very straight. Long oval face, high forehead, thin grey eyebrows, very large round blue eyes behind thick round lenses in amber frames, short lashes, small nose, two smile lines from the nose to the mouth, two short lines on the chin, thin rose lips. Pale peach skin #EFC6A8, shadow #D79F80. Silver-white hair #E3E5EA parted in the middle, combed back into one round bun on top of the head, two grey strands drawn on each side. One round white pearl in each ear. Purple wool cardigan #8F6CBB open over a cream blouse #FFF7E8 with a round neck, lilac cuffs #C7B0E2 a little stretched, one row of seven white pearls. Small hands with short unpainted nails. 2D flat-colour character with dark outlines.
```

```voice
Pace: 190 wpm in the sentence, one pause of 0.35 s after the first word.
Pitch and texture: 185 Hz on average, dry and clear; it jumps on the first word and falls at the end.
Accent: standard French of France, no region.
Verbal habit: she starts by calling the waiter, loudly, as if nobody else mattered. Example: « Garçon ! Il y a un trader dans ma soupe ! »
Default emotion: offended and polite.
```

- **Voix mesurée** (prise gardée de l'épisode 012, `voice_check.py`) : 188 mots par minute pour 190 demandés, une pause de 0,36 s, hauteur moyenne
  186 Hz (de 154 à 218). Référence : `sound/refs/ref_mamie.wav` (Piper `fr_FR-siwis-medium`, re-synthétisée), `ex` 0.6, `cfg` 0.5.
  Mesurée, pas écoutée : c'est la personne qui juge si la voix lui plaît.
- **Dessin** : `episodes/012-dezoome/src/Soup.tsx` (`mamie`, `Lens`). Elle est dans le panneau, pas au bureau : le décor de Sacha ne change pas.
- **Ne change jamais** : le chignon, les lunettes rondes ambrées, les yeux bleus, les perles, le gilet violet, le journal.
- **À varier d'un épisode à l'autre** : le lieu, l'objet qu'elle tient. Pas plus d'une apparition parlée tous les cinq épisodes, sinon la surprise s'use.
