# data/fetch_basket.py: daily closes for every non-stable coin traded in dollars on Coinbase at the end of 2019.
# The list was fixed from December 2019 listings, not from later performance. EOS and REP were delisted since.
from concurrent.futures import ThreadPoolExecutor
import pandas as pd
from fetch import COLS, ROOT, get

COINS = "ALGO BCH BTC DASH EOS ETC ETH LINK LTC OXT REP XLM XRP XTZ ZRX".split()
DAY = pd.Timedelta(days=1)


def main():
    now = pd.Timestamp.now(tz="UTC").tz_localize(None)
    jobs = [(c, s) for c in COINS for s in pd.date_range("2016-01-01", now, freq=300 * DAY)]
    fetch = lambda j: get(f"{j[0]}-USD", j[1], min(j[1] + 299 * DAY, now), seconds=86400)
    with ThreadPoolExecutor(5) as pool:
        parts = list(pool.map(fetch, jobs))
    out = {}
    for c in COINS:
        d = pd.DataFrame([r for (k, _), part in zip(jobs, parts) if k == c for r in part], columns=COLS)
        d = d.drop_duplicates("time").sort_values("time")
        d.index = pd.to_datetime(d.pop("time"), unit="s")
        d = d[(d.index + DAY <= now) & (d.volume > 0)]       # closed days with real trades only
        if ((d <= 0).any(axis=1) | (d.high < d.close) | (d.low > d.close)).any():
            raise ValueError(f"{c}: impossible bar")
        out[c] = d.close
    closes = pd.DataFrame(out)
    closes = closes.reindex(pd.date_range(closes.index[0], closes.index[-1])).rename_axis("day")
    closes.to_csv(ROOT / "data" / "basket-1d.csv")
    for c in COINS:
        s = closes[c]
        life = s[s.first_valid_index():s.last_valid_index()]
        print(f"{c:5} {life.index[0].date()} -> {life.index[-1].date()}  missing days {int(life.isna().sum())}")


if __name__ == "__main__":
    main()
