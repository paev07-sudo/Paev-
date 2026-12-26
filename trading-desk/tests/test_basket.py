import sys, unittest
from pathlib import Path
import numpy as np
import pandas as pd
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backtests"))
from basket import simulate, weights
from rules import channel_state, donchian
from run import backtest

D = lambda n: pd.date_range("2020-01-01", periods=n)
ALWAYS = lambda s: pd.Series(1.0, s.index)


class Basket(unittest.TestCase):
    def test_one_coin_matches_the_hourly_engine(self):
        r = np.random.default_rng(5)
        i = pd.date_range("2020-01-01", periods=24 * 900, freq="h")
        h = pd.DataFrame({"close": 100 * np.exp(np.cumsum(r.normal(0, .008, len(i))))}, index=i)
        hourly = (1 + backtest(h, donchian(h))[0]).prod()
        d = h.close.resample("D").last().to_frame("X")
        daily = (1 + simulate(d, weights(d, channel_state)[0])[0]).prod()
        self.assertAlmostEqual(hourly / daily, 1, places=3)

    def test_shares_costs_and_drift_by_hand(self):
        c = pd.DataFrame({"A": [1, 1.1, 1.1], "B": [1, 1, 1.0]}, index=D(3))
        p, held = simulate(c, pd.DataFrame(0.5, c.index, c.columns))
        np.testing.assert_allclose(p, [0, 0.05 - 0.001, -2 * abs(.5 - .55 / 1.05) * 0.001], atol=1e-12)

    def test_delisted_coin_is_sold_and_leaves_the_basket(self):
        c = pd.DataFrame({"A": np.linspace(1, 2, 60), "B": np.linspace(1, 2, 60)}, index=D(60))
        c.loc[c.index[40]:, "B"] = np.nan
        w, _ = weights(c, ALWAYS)
        self.assertEqual(w.B.iloc[39:].sum(), 0)
        self.assertEqual(list(w.iloc[30]), [.5, .5])
        self.assertEqual(w.A.iloc[45], 1)

    def test_no_look_ahead(self):
        r = np.random.default_rng(8)
        c = pd.DataFrame(np.exp(np.cumsum(r.normal(0, .04, (400, 3)), axis=0)), D(400), list("ABC"))
        full = weights(c, channel_state)[0]
        for k in range(50, 400, 13):
            np.testing.assert_allclose(weights(c.iloc[:k], channel_state)[0].iloc[-1], full.iloc[k - 1])


if __name__ == "__main__":
    unittest.main()
