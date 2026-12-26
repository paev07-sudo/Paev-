import sys, unittest
from pathlib import Path
import numpy as np
import pandas as pd
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backtests"))
from run import backtest, luck_bar, t_stat, max_drawdown, round_trips, verdict
from rules import RULES


def market(n=20_000, trend=0.0, seed=7):
    """Random prices. With trend > 0 the drift flips sign slowly: a real, tradable trend."""
    r = np.random.default_rng(seed)
    drift = trend * np.repeat(r.choice([-1, 1], n // 500 + 1), 500)[:n]
    close = 100 * np.exp(np.cumsum(r.normal(0, 0.006, n) + drift))
    return pd.DataFrame({"close": close, "volume": r.lognormal(0, 1, n), "funding": r.normal(0, 1e-5, n)},
                        index=pd.date_range("2020-01-01", periods=n, freq="h"))

ma50 = lambda d: (d.close > d.close.rolling(50).mean()).astype(float)


class Tester(unittest.TestCase):
    def test_says_no_to_luck_and_yes_to_a_real_trend(self):
        self.assertLess(t_stat(backtest(market(), ma50(market()))[0]), 3)
        real = market(trend=0.0015)
        self.assertGreater(t_stat(backtest(real, ma50(real))[0]), 3)

    def test_next_bar_and_exact_costs(self):
        df = pd.DataFrame({"close": [100, 110, 121, 121.0]})
        pnl, _ = backtest(df, pd.Series([1, 0, 0, 0.0]))    # decided at bar 0: earns bar 1 only
        np.testing.assert_allclose(pnl, [0, 0.10 - 0.001, -0.001, 0], atol=1e-12)

    def test_luck_bar_matches_the_article(self):
        self.assertAlmostEqual(luck_bar(10_000), 3.86, places=2)

    def test_a_buy_and_its_sale_are_one_trade(self):
        self.assertEqual(round_trips(pd.Series([0, 1, 1, 0, 1, 0.0])), 2)

    def test_verdict_rejects_plain_holding_and_accepts_real_timing(self):
        rng = np.random.default_rng(3)
        up = pd.DataFrame({"close": 100 * np.exp(np.cumsum(rng.normal(0.0004, 0.006, 20_000)))})
        hold, always = backtest(up, pd.Series(1.0, index=up.index))
        self.assertGreater(t_stat(hold), 3)                  # holding looks great...
        often = pd.Series(np.arange(20_000) % 50 > 0, index=up.index).astype(float)
        self.assertFalse(verdict(*backtest(up, often, fee_bps=0), hold, "  holding in disguise", 1))
        real = market(trend=0.0015)
        h, _ = backtest(real, pd.Series(1.0, index=real.index))
        self.assertTrue(verdict(*backtest(real, ma50(real)), h, "  real trend", 1))

    def test_drawdown_counts_a_loss_from_the_first_bar(self):
        self.assertAlmostEqual(max_drawdown(pd.Series([-0.5, 0.1])), 0.5)

    def test_no_rule_sees_the_future(self):
        df = market(6000)
        for name, (rule, _) in RULES.items():
            full = rule(df)
            for cut in range(2000, 6000, 171):              # every hour of the day gets hit
                self.assertEqual(rule(df.iloc[:cut]).iloc[-1], full.iloc[cut - 1], f"{name} at {cut}")

    def test_expiry_holds_exactly_two_bars_on_the_last_friday(self):
        df = market(24 * 31)                                 # January 2020
        _, pos = backtest(df, RULES["expiry_rebound"][0](df))
        self.assertEqual(list(pos.index[pos > 0]), [pd.Timestamp("2020-01-31 08:00"), pd.Timestamp("2020-01-31 09:00")])


if __name__ == "__main__":
    unittest.main()
