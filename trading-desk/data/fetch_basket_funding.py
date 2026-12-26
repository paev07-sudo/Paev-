# data/fetch_basket_funding.py: weekly funding sums for the basket coins listed on Hyperliquid. Read-only, no key.
import time
import pandas as pd
from fetch_funding import ROOT, page

COINS = "ALGO BCH BTC DASH ETC ETH LINK LTC XLM XRP".split()     # EOS OXT REP XTZ ZRX are not listed there
RAW = ROOT / "data" / "funding_raw"


def hourly(coin, end_ms):
    file = RAW / f"{coin}.csv"
    if not file.exists():
        rows, at = [], int(pd.Timestamp("2023-05-15", tz="UTC").timestamp() * 1000)
        while at < end_ms and (new := page(coin, at)):
            rows += new
            at = new[-1]["time"] + 1
            time.sleep(2.4)                                 # the public limit is shared: stay under it
        s = pd.Series([float(r["fundingRate"]) for r in rows], pd.to_datetime([r["time"] for r in rows], unit="ms").floor("h"))
        s[~s.index.duplicated()].sort_index().rename(coin).rename_axis("time").to_csv(file)
    return pd.read_csv(file, index_col=0, parse_dates=True)[coin]


def main():
    RAW.mkdir(exist_ok=True)
    exam = pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())
    out = {}
    for c in COINS:
        s = hourly(c, int(exam.tz_localize("UTC").timestamp() * 1000)).loc[: exam - pd.Timedelta(hours=1)]
        week = s.reindex(pd.date_range(s.index[0], s.index[-1], freq="h")).rolling(168, min_periods=168).sum()
        week = week[week.index.hour == 0]
        week.index = week.index - pd.Timedelta(days=1)       # stamped 00:00 = the close of the day before
        out[c] = week
        print(c, len(s), "hours from", s.index[0], "| usable days", int(week.notna().sum()), flush=True)
    pd.DataFrame(out).rename_axis("day").to_csv(ROOT / "data" / "basket-funding-1d.csv")


if __name__ == "__main__":
    main()
