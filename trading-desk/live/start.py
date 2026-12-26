# live/start.py: writes live/start.js once: opening prices and which coins the rule already holds. Shows no past result.
import json, time, urllib.request
from pathlib import Path
import pandas as pd
import sys
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backtests"))
from rules import channel_state
COINS = "BTC ETH XRP LINK LTC BCH XLM ALGO ETC DASH".split()

target = ROOT / "live" / "start.js"
if target.exists():
    sys.exit("start.js exists: the paper account already started, not restarting it")
for wait in range(20):
    try:
        q = urllib.request.Request("https://api.hyperliquid.xyz/info", b'{"type":"allMids"}', {"Content-Type": "application/json"})
        mids = json.load(urllib.request.urlopen(q, timeout=15))
        break
    except urllib.error.HTTPError as e:
        if e.code != 429 or wait == 19:
            raise
        time.sleep(2)
c = pd.read_csv(ROOT / "data" / "basket-1d.csv", index_col=0, parse_dates=True)
out = {"t": int(time.time() * 1000), "cash": 1000, "coins": {}}
for a in COINS:
    s = c[a].dropna()
    assert s.index[-1] == pd.Timestamp.now(tz="UTC").tz_localize(None).normalize() - pd.Timedelta(days=1), f"{a}: stale prices"
    on, mid = channel_state(s), (s.rolling(20).max() + s.rolling(20).min()) / 2
    since = on[on == 0].index[-1]
    held = bool(on.iloc[-1])
    out["coins"][a] = {"px": float(mids[a]), "in": held, "stop": float(mid[since:].iloc[1:].max()) if held else 0}
target.write_text("const START = " + json.dumps(out) + ";\n")
print(target.read_text())
