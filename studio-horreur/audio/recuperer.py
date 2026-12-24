#!/usr/bin/env python3
"""Télécharge les bruitages réels utilisés par audio/bruitages.py (licence gratuite Mixkit) dans travail/bruitages/, hors du dépôt.

  python audio/recuperer.py
"""
import concurrent.futures as cf, sys, urllib.request
from bruitages import BRUTS, SOURCES

BRUTS.mkdir(parents=True, exist_ok=True)


def prend(i):
    if any(BRUTS.glob(f"{i}.*")): return i, "déjà là"
    for ext, fin in (("wav", f"{i}.wav"), ("mp3", f"{i}-preview.mp3")):
        try:
            d = urllib.request.urlopen(urllib.request.Request(f"https://assets.mixkit.co/active_storage/sfx/{i}/{fin}", headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
            if d[:4] == b"RIFF" or ext == "mp3" and len(d) > 2000: (BRUTS / f"{i}.{ext}").write_bytes(d); return i, ext
        except OSError as e: err = e
    return i, f"ÉCHEC {err}"


with cf.ThreadPoolExecutor(6) as ex: L = list(ex.map(prend, SOURCES))
rate = [(i, SOURCES[i], e) for i, e in L if "ÉCHEC" in e]; print(f"{len(L) - len(rate)}/{len(L)} bruitages prêts dans {BRUTS}")
for r in rate: print("  manque", *r)
sys.exit(bool(rate))
