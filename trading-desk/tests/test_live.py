import json, subprocess, sys, unittest
from pathlib import Path
import numpy as np
import pandas as pd
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backtests"))
from basket import simulate, weights
from rules import channel_state


class Live(unittest.TestCase):
    def test_page_engine_matches_the_backtest(self):
        r = np.random.default_rng(3)
        c = pd.DataFrame(100 * np.exp(np.cumsum(r.normal(0, .04, (500, 6)), axis=0)),
                         pd.date_range("2024-01-01", periods=500), list("ABCDEF"))
        k = 100                                              # the page starts at the close of day 100
        w = weights(c, channel_state)[0]
        w.iloc[:k] = 0
        pnl = simulate(c, w)[0]
        start = {"t": k, "cash": 1000, "coins": {}}
        for a in c:
            s, past = channel_state(c[a]), c[a]
            mid = (past.rolling(20).max() + past.rolling(20).min()) / 2
            i = k
            while i > 0 and s.iloc[i]:
                i -= 1
            start["coins"][a] = {"px": past.iloc[k], "in": bool(s.iloc[k]), "stop": float(mid.iloc[i + 1:k + 1].max()) if s.iloc[k] else 0}
        days = [{"t": i, "px": c.iloc[i].to_dict()} for i in range(len(c))]
        js = "const {play}=require(process.argv[1]);const q=JSON.parse(require('fs').readFileSync(0));" \
             "const b=play(q.start,q.days);console.log(JSON.stringify({v:b.value(q.days.at(-1).px),state:b.state}))"
        out = json.loads(subprocess.run(["node", "-e", js, str(ROOT / "live" / "engine.js")], input=json.dumps({"start": start, "days": days}),
                                        text=True, capture_output=True, check=True).stdout)
        self.assertAlmostEqual(out["v"] / (1000 * (1 + pnl).prod()), 1, places=3)
        self.assertEqual(out["state"], {a: bool(channel_state(c[a]).iloc[-1]) for a in c})


if __name__ == "__main__":
    unittest.main()
