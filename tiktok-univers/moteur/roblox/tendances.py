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
    """Le geste « six seven » : deux mains paumes vers le haut devant soi, qui montent et descendent en alternance."""
    a.face(s, face)
    a.move(s, 3 * F, {"larm.swing": 75, "rarm.swing": 75, "larm.twist": -70, "rarm.twist": 70,
                      "larm.raise": 12, "rarm.raise": 12, "head.tilt": 8})
    t, k = s + 3 * F, 0
    per = 7 * F
    while t < e - per:
        g = 1 if k % 2 == 0 else -1
        a.move(t, per * 0.8, {"larm.swing": 75 + 22 * g, "rarm.swing": 75 - 22 * g, "head.tilt": 8 * g,
                              "torso.roll": 3 * g})
        t += per
        k += 1
    _end(a, t)


def huss(a, s, e, face="angry"):
    """« Huss ! » : bras armé puis coup de poing vers le bas avec un petit saut, à répéter (un par « huss »)."""
    a.face(s, face)
    a.move(s, 3 * F, {"rarm.swing": 150, "rarm.raise": -10, "torso.pitch": -6, "head.nod": -8})
    a.move(s + 3 * F, 3 * F, {"rarm.swing": 20, "rarm.raise": 4, "torso.pitch": 14, "head.nod": 12}, ease="out")

    @a.layer
    def hop(actor, tt):
        if tt < s or tt > s + 8 * F:
            return {}
        u = (tt - s) / (8 * F)
        return {"root.z": 0.6 * 4 * u * (1 - u)}
    _end(a, max(e, s + 9 * F))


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
