# dashboard/export.py: turns the desk's own files into the rows the live page shows.
# Usage: python dashboard/export.py "<what is happening>" "<detail>" <done> <total>
import csv, json, sys
from pathlib import Path
import pandas as pd
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backtests"))
import basket, cross
from cross_rules import RULES
from rules import channel_state

NAMES = {  # trial number: French name, one plain sentence
    1: ("Tendance 20 jours sur l'ETH", "Bon score, mais 5 trades sur 82 font 71 % des gains. Rejetée par le Skeptic."),
    2: ("Rebond après un krach", "L'avantage est trop petit pour écarter la chance."),
    3: ("Rebond après l'expiration mensuelle", "Le résultat est négatif."),
    5: ("Acheter quand le funding est négatif", "16 trades seulement, et aucun avantage."),
    10: ("Tendance 20 jours sur 15 cryptos", "Chute deux fois moins que le panier, mais la chance reste possible."),
    11: ("Acheter les plus fortes, vendre les plus faibles", "Aurait presque ruiné le compte : -90 % au pire moment."),
    12: ("Acheter les plus calmes, vendre les plus agitées", "La meilleure piste pour l'instant, mais sous la barre."),
    13: ("Classer les cryptos selon leur funding", "Un petit gain, que les frais mangent presque entièrement."),
}


def main(title, detail, done, total):
    out = ROOT / "dashboard" / "out"
    with open(ROOT / "reports" / "trials.csv") as f:
        log = {int(r["trial"]): r for r in csv.DictReader(f)}
    trials = []
    for n, (name, why) in NAMES.items():
        r = log[n]
        t = float(r["practice_t"]) if r["practice_t"] else None
        state = "attente" if t is None else "rejet" if r["verdict"].startswith("REJECT") else "valide"
        trials.append(dict(essai=n, idee=name, score=t, barre=float(r["bar"] or 3), trades=int(r["round_trips"] or 0), etat=state, pourquoi=why))
    c = pd.read_csv(ROOT / "data" / "basket-1d.csv", index_col=0, parse_dates=True)
    c = c[c.index < pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())]
    s = basket.START
    pnl = {
        "tendance": basket.simulate(c, basket.weights(c, channel_state)[0])[0][s:],
        "fortes": cross.simulate(c[s:], RULES["momentum"][0](c, {})[s:])[0],
        "calmes": cross.simulate(c[s:], RULES["low_volatility"][0](c, {})[s:])[0],
        "garder": basket.simulate(c, basket.weights(c, lambda x: pd.Series(1.0, x.index))[0])[0][s:],
    }
    curve = (100 * (1 + pd.DataFrame(pnl)).cumprod()).round(1)
    curve = curve[(curve.index.day_of_week == 6) | (curve.index == curve.index[-1])]
    curve.insert(0, "jour", curve.index.strftime("%Y-%m-%d"))
    status = [dict(titre=title, detail=detail, fait=int(done), total=int(total), maj=pd.Timestamp.now(tz="UTC").isoformat(timespec="seconds"))]
    for name, rows in {"status": status, "trials": trials, "curves": curve.to_dict("records")}.items():
        (out / f"{name}.json").write_text(json.dumps(rows, ensure_ascii=False))
    print(status, len(trials), "trials;", len(curve), "points;", curve.iloc[-1].to_dict())


if __name__ == "__main__":
    main(*sys.argv[1:])
