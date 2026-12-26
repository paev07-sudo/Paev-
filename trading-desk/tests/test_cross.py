import sys, unittest
from pathlib import Path
import numpy as np
import pandas as pd
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backtests"))
from cross import long_short, simulate
from run import t_stat

D = lambda n: pd.date_range("2020-01-01", periods=n)


def coins(n=1500, k=8, edge=0.0, seed=1):
    """Random coins sharing one market. With edge > 0, half of them really are better."""
    r = np.random.default_rng(seed)
    x = r.normal(0, .04, (n, 1)) + r.normal(0, .03, (n, k)) + edge * np.where(np.arange(k) < k // 2, 1, -1)
    return pd.DataFrame(np.exp(np.cumsum(x, axis=0)), D(n), list("ABCDEFGH")[:k])

past = lambda c: c / c.shift(28) - 1


class Cross(unittest.TestCase):
    def test_profit_fee_carry_and_drift_by_hand(self):
        c = pd.DataFrame({"A": [1, 1, 1.0], "B": [1, .9, .9]}, index=D(3))
        o = pd.DataFrame(np.nan, c.index, c.columns)
        o.iloc[0] = [.5, -.5]
        p, h = simulate(c, o)
        day = .5 * .1 / 365
        self.assertAlmostEqual(p.iloc[0], -.001)             # 100% traded at 0.1%
        self.assertAlmostEqual(p.iloc[1], .05 - day)         # short earns 10% on half, pays carry
        self.assertAlmostEqual(h.B.iloc[2], -.45 / (1 + .05 - day))   # drifts, no reset
        self.assertAlmostEqual(p.iloc[2], h.B.iloc[2] * .1 / 365)     # no fee without a trade

    def test_equal_sides_one_day_delay_and_no_future(self):
        c = coins(400)
        mon = lambda s: s.index.day_of_week == 0
        full = long_short(past(c), c, mon(c))
        row = full.dropna(how="all").iloc[-1]
        self.assertEqual((row > 0).sum(), 2)                  # floor(8 / 3)
        self.assertAlmostEqual(row.sum(), 0)
        d = full.dropna(how="all").index[-1]
        self.assertEqual(set(row[row > 0].index), set(past(c).loc[d - pd.Timedelta(days=1)].nlargest(2).index))
        for k in range(60, 400, 17):
            s = c.iloc[:k]
            pd.testing.assert_frame_equal(long_short(past(s), s, mon(s)), full.iloc[:k])

    def test_says_no_to_luck_and_yes_to_a_real_edge(self):
        for edge, good in ((0, False), (.003, True)):
            c = coins(edge=edge)
            p, _ = simulate(c, long_short(past(c), c, c.index.day_of_week == 0))
            self.assertEqual(t_stat(p) > 3, good)

    def test_dead_coin_is_closed_at_its_last_price(self):
        c = coins(100)
        c.loc[c.index[50]:, "A"] = np.nan
        o = pd.DataFrame(np.nan, c.index, c.columns)
        o.iloc[0] = .1
        p, h = simulate(c, o)
        self.assertEqual(h.A.iloc[50:].abs().sum(), 0)
        self.assertGreater(h.A.iloc[49], 0)
        self.assertTrue(p.notna().all())


if __name__ == "__main__":
    unittest.main()
