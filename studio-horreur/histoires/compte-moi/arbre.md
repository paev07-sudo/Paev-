# COMPTE-MOI : arbre des choix

Fichier généré par `outils/arbre.py`. Ne pas modifier à la main.

```mermaid
flowchart TD
  E1["<b>E1</b> · Vous êtes combien ?"]
  E2A["<b>E2A</b> · Un de trop"]
  E2B["<b>E2B</b> · Personne ne sort"]
  E3AA["<b>E3AA</b> · Il prend toute la place"]
  E3AB["<b>E3AB</b> · De l'autre côté"]
  E3BA["<b>E3BA</b> · Tu brûles"]
  E3BB["<b>E3BB</b> · Trente secondes"]
  E4AAA(["<b>FIN 0</b><br/>Cinq passagers"])
  E4AAB(["<b>FIN 2</b><br/>Quelqu'un avec qui compter"])
  E4ABA(["<b>FIN 4</b><br/>Le compte est bon"])
  E4ABB(["<b>FIN 3</b><br/>Le conteur"])
  E4BAA(["<b>FIN 1</b><br/>Chacun son tour"])
  E4BAB(["<b>FIN 5</b><br/>Noms supprimés"])
  E4BBA(["<b>FIN 6</b><br/>Affaire classée"])
  E4BBB(["<b>FIN ∞</b><br/>Le compteur"])
  E1 -- "A · DEUX" --> E2A
  E1 -- "B · TROIS" --> E2B
  E2A -- "A · TU CRIES TON PRÉNOM" --> E3AA
  E2A -- "B · TU LUI OUVRES" --> E3AB
  E2B -- "A · TU COMPTES JUSQU'À 30" --> E3BA
  E2B -- "B · TU OUVRES LES YEUX" --> E3BB
  E3AA -- "A · TU MONTES EN VOITURE" --> E4AAA
  E3AA -- "B · TU RETOURNES LE CHERCHER" --> E4AAB
  E3AB -- "A · TU ENTRES AVEC LUI" --> E4ABA
  E3AB -- "B · TU RESTES PRÈS DE LOU" --> E4ABB
  E3BA -- "A · TU ARRACHES LE PAPIER" --> E4BAA
  E3BA -- "B · TU OBÉIS AU PÈRE" --> E4BAB
  E3BB -- "A · TU CASSES LE MUR" --> E4BBA
  E3BB -- "B · TU TE MONTRES" --> E4BBB
```
