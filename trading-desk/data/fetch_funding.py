# data/fetch_funding.py: public hourly ETH funding from Hyperliquid. Read-only: no key, no account, no orders.
import json, time, urllib.request
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
URL = "https://api.hyperliquid.xyz/info"


def page(coin, start_ms):
    body = json.dumps({"type": "fundingHistory", "coin": coin, "startTime": start_ms}).encode()
    for i in range(6):
        try:
            req = urllib.request.Request(URL, body, {"Content-Type": "application/json", "User-Agent": "trading-desk-research"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.load(r)
        except OSError as e:
            if getattr(e, "code", 429) not in (429, 500, 502, 503, 504):
                raise
            time.sleep(2 ** i)
    raise RuntimeError("Hyperliquid did not answer")


def main(coin="ETH", start="2023-05-01"):
    rows, at = [], int(pd.Timestamp(start, tz="UTC").timestamp() * 1000)
    while new := page(coin, at):
        rows += new
        at = new[-1]["time"] + 1
        time.sleep(0.4)                                     # polite to the public limit
    s = pd.Series([float(r["fundingRate"]) for r in rows], pd.to_datetime([r["time"] for r in rows], unit="ms").floor("h"))
    s = s[~s.index.duplicated()].sort_index().rename("funding").rename_axis("time")
    s.to_csv(ROOT / "data" / f"{coin}-funding.csv")
    exam = pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())
    full = pd.date_range(s.index[0], s.index[-1], freq="h")
    print(f"{coin} funding: {len(s)} hours, {s.index[0]} -> {s.index[-1]} UTC, missing {len(full) - len(s)}")
    print(f"practice {(s.index < exam).sum()} | exam {(s.index >= exam).sum()}")
    p = s[s.index < exam]
    print(f"practice only: negative hours {(p < 0).mean():.1%}, first gaps {[str(x) for x in full.difference(s.index)[:5]]}")


if __name__ == "__main__":
    main()
