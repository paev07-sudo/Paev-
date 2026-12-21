"""Gestes de tendances (ajout Dans ma ville) : danse, six seven, huss, tchiki brr.

Toutes les fonctions : (actor, t_debut, t_fin) en secondes locales au segment. Animation par clés sur les canaux R6
(bras.swing/raise/twist, torso, head, root.z), comme moves/act.py.
"""
F = 1 / 30.0


def _end(a, t, face=None):
    a.move(t, 4 * F, {"larm.swing": 0, "rarm.swing": 0, "larm.raise": 4, "rarm.raise": 4, "larm.twist": 0,
                      "rarm.twist": 0, "torso.roll": 0, "torso.twist": 0, "torso.pitch": 0, "head.tilt": 0,
                      "head.nod": 0, "head.turn": 0})


def danse(a, s, e, tempo=0.42, face="joy"):
    """Danse de fête : rebond sur chaque temps, bras qui montent en alternance, buste qui roule."""
    a.face(s, face)
    t, k = s, 0
    while t < e - tempo * 0.5:
        g = 1 if k % 2 == 0 else -1
        a.move(t, tempo * 0.45, {"rarm.swing": 150 if g > 0 else 40, "larm.swing": 40 if g > 0 else 150,
                                 "rarm.raise": -20 if g > 0 else 10, "larm.raise": 10 if g > 0 else -20,
                                 "torso.roll": 8 * g, "torso.twist": 10 * g, "head.tilt": -10 * g,
                                 "head.nod": -6}, ease="smooth")
        t += tempo
        k += 1

    @a.layer
    def bounce(actor, tt):
        if tt < s or tt > e:
            return {}
        import math
        return {"root.z": 0.35 * abs(math.sin(math.pi * (tt - s) / tempo))}
    _end(a, max(t, s + 0.1))


def six_seven(a, s, e, face="smug"):
    """Le geste « six seven » : les deux mains devant soi (paumes vers le haut), qui montent et descendent en
    alternance comme une balance. Bras R6 sans coude : bras tendus vers l'avant, légèrement écartés."""
    a.face(s, face)
    a.move(s, 3 * F, {"larm.swing": 70, "rarm.swing": 70, "larm.twist": 0, "rarm.twist": 0,
                      "larm.raise": 14, "rarm.raise": 14, "head.tilt": 8})
    t, k = s + 3 * F, 0
    per = 7 * F
    while t < e - per:
        g = 1 if k % 2 == 0 else -1
        a.move(t, per * 0.8, {"larm.swing": 70 + 28 * g, "rarm.swing": 70 - 28 * g, "head.tilt": 8 * g,
                              "torso.roll": 3 * g, "head.nod": -4})
        t += per
        k += 1
    _end(a, t)


def huss(a, s, e, face="angry"):
    """« Huss ! » : poing droit levé bien haut, puis frappé vers le bas avec un petit saut (lisible en 0,5 s)."""
    a.face(s, face)
    a.move(s, 4 * F, {"rarm.swing": 175, "rarm.raise": -8, "larm.swing": 20, "torso.pitch": -8, "head.nod": -10})
    a.hold(s + 7 * F, ["rarm.swing", "rarm.raise", "torso.pitch", "head.nod"])
    a.move(s + 7 * F, 3 * F, {"rarm.swing": 35, "rarm.raise": 4, "torso.pitch": 16, "head.nod": 14}, ease="out")

    @a.layer
    def hop(actor, tt):
        if tt < s + 5 * F or tt > s + 13 * F:
            return {}
        u = (tt - s - 5 * F) / (8 * F)
        return {"root.z": 0.7 * 4 * u * (1 - u)}
    _end(a, max(e, s + 16 * F))


def tchiki(a, s, e, face="joy"):
    """« Tchiki brr » : tremblement du buste et des bras (vibration) avec la tête qui secoue."""
    a.face(s, face)
    a.move(s, 2 * F, {"larm.swing": 60, "rarm.swing": 60, "larm.raise": 30, "rarm.raise": 30})
    t, k = s + 2 * F, 0
    while t < e - 2 * F:
        g = 1 if k % 2 == 0 else -1
        a.move(t, F, {"torso.roll": 5 * g, "head.turn": 12 * g, "larm.raise": 30 + 8 * g, "rarm.raise": 30 - 8 * g},
               ease="linear")
        t += 2 * F
        k += 1
    _end(a, t)
