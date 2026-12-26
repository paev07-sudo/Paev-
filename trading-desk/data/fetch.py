# data/fetch.py: public hourly prices from Coinbase. No key. Missing hours are listed, never filled.
import hashlib, json, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
URL = "https://api.exchange.coinbase.com/products/{}/candles?granularity={}&start={}&end={}"
HOUR = pd.Timedelta(hours=1)
COLS = ["time", "low", "high", "open", "close", "volume"]   # Coinbase's order

# Bars checked by hand and proven wrong. They become missing hours. Add one only with its proof.
KNOWN_BAD = {"ETH-USD": ["2017-03-01 00:00"]}   # looks like all of March 2017 in one bar: 15.75 -> 50.18, 9.2M ETH


def get(product, start, end, tries=6, seconds=3600):
    url = URL.format(product, seconds, start.strftime("%Y-%m-%dT%H:%M:%SZ"), end.strftime("%Y-%m-%dT%H:%M:%SZ"))
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "trading-desk-research"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500:
                raise
        except (urllib.error.URLError, TimeoutError):
            pass
        time.sleep(2 ** i / 2)
    raise RuntimeError(f"no answer after {tries} tries: {url}")   # never turn a failure into a gap


def clean(rows, now):
    """Sorted, unique, closed bars only. Times are UTC and mark the START of each hour."""
    df = pd.DataFrame(rows, columns=COLS).drop_duplicates("time").sort_values("time")
    df.index = pd.to_datetime(df.pop("time"), unit="s")
    df = df[df.index + HOUR <= now][["open", "high", "low", "close", "volume"]].astype(float)
    df = df[df.volume > 0]                                  # exchange halted: a copied price nobody could trade
    bad = (df <= 0).any(axis=1) | (df.high < df[["open", "close", "low"]].max(axis=1)) | (df.low > df[["open", "close"]].min(axis=1))
    if bad.any():
        raise ValueError(f"{int(bad.sum())} impossible bars, first at {df.index[bad][0]}")
    return df


def gaps(df):
    """Every run of missing hours: first missing hour, last missing hour, count."""
    step = df.index.to_series().diff()
    holes = step[step > HOUR]
    return pd.DataFrame({"first_missing": holes.index - holes + HOUR, "last_missing": holes.index - HOUR,
                         "hours": (holes / HOUR).astype(int) - 1}).reset_index(drop=True)


def main(product="ETH-USD", start="2016-05-18"):
    now = pd.Timestamp.now(tz="UTC").tz_localize(None)
    starts = pd.date_range(start, now, freq=300 * HOUR)
    with ThreadPoolExecutor(4) as pool:                      # stays under the public rate limit
        parts = pool.map(lambda s: get(product, s, min(s + 299 * HOUR, now)), starts)
        df = clean([row for part in parts for row in part], now)
    df = df.drop(pd.to_datetime(KNOWN_BAD.get(product, [])), errors="ignore")
    name = product.split("-")[0]
    out = ROOT / "data" / f"{name}-1h.csv"
    df.to_csv(out)
    holes = gaps(df)
    (ROOT / "reports").mkdir(exist_ok=True)
    holes.to_csv(ROOT / "reports" / f"gaps_{name}.csv", index=False)
    exam = pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())
    print(f"{product}: {len(df)} bars, {df.index[0]} -> {df.index[-1]} UTC")
    print(f"missing: {int(holes.hours.sum())} hours in {len(holes)} gaps")
    print(holes.to_string())
    print(f"PRACTICE before {exam.date()}: {(df.index < exam).sum()} bars | EXAM: {(df.index >= exam).sum()} bars")
    print("sha256", hashlib.sha256(out.read_bytes()).hexdigest())


if __name__ == "__main__":
    main(*sys.argv[1:])
