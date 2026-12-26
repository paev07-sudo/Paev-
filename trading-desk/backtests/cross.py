# backtests/cross.py: long/short rules that rank coins against each other.
# Usage: python backtests/cross.py <rule>   (log the idea in reports/trials.csv first)
import csv, sys
import numpy as np
import pandas as pd
from run import MIN_EXAM_DAYS, MIN_ROUND_TRIPS, ROOT, luck_bar, max_drawdown, t_stat

SHORT_COST = 0.10            # a year, on the short side: borrowing or funding, assumed


def simulate(closes, orders, fee_bps=10, short_cost=SHORT_COST):
    """orders: weights to trade to at that day's close; an all-NaN row means no trade, positions drift.
    A held coin with no price the next day is closed at its last price."""
    px, od = closes.to_numpy(float), orders.to_numpy(float)
    u, pnl, held = np.zeros(px.shape[1]), np.zeros(len(px)), np.zeros(px.shape)
    for i in range(len(px)):
        r = 0.0
        if i:
            held[i] = u
            move = np.where(u != 0, px[i] / px[i - 1] - 1, 0.0)
            r = u @ move - np.abs(u[u < 0]).sum() * short_cost / 365
            u = u * (1 + move) / (1 + r)
        want = np.where(np.isnan(od[i]), 0, od[i]) if not np.isnan(od[i]).all() else u.copy()
        if i + 1 < len(px):
            want[np.isnan(px[i + 1])] = 0
        pnl[i] = (1 + r) * (1 - np.abs(want - u).sum() * fee_bps / 1e4) - 1
        u = want
    return pd.Series(pnl, closes.index), pd.DataFrame(held, closes.index, closes.columns)


def long_short(score, closes, days):
    """score[d] uses data up to the close of day d. Traded one close later, on the dates in `days`."""
    out = pd.DataFrame(np.nan, closes.index, closes.columns)
    seen = score.shift(1).where(closes.notna())
    for d in closes.index[days]:
        s = seen.loc[d].dropna().sort_index().sort_values(kind="stable")
        out.loc[d] = 0.0
        k = len(s) // 3
        if len(s) >= 6:
            out.loc[d, s.index[-k:]], out.loc[d, s.index[:k]] = 0.5 / k, -0.5 / k
    return out


def report(name, closes, orders, start, trials):
    def run(**kw):
        p, h = simulate(closes[start:], orders[start:], **kw)
        return p, h
    p, h = run()
    side = np.sign(h)
    n = int(((side != 0) & (side != side.shift(1).fillna(0))).sum().sum())
    market = closes.pct_change(fill_method=None).mean(axis=1)[start:].fillna(0)
    beta = p.cov(market) / market.var()
    t, ta, bar = t_stat(p), t_stat(p - beta * market), max(3.0, luck_bar(trials))
    ok = t > bar and ta > bar and n >= MIN_ROUND_TRIPS
    yr = len(p) / 365
    print(f"{name}: {p.index[0].date()} -> {p.index[-1].date()}, 0.1% per side, shorts pay {SHORT_COST:.0%} a year")
    print(f"PRACTICE: round trips={n}  t={t:.2f}  t without the market={ta:.2f}  bar={bar:.2f} ({trials} trials)  -> {'PASS' if ok else 'REJECT'}")
    for label, x in {"rule": p, "without costs": run(fee_bps=0, short_cost=0)[0]}.items():
        print(f"  {label:<14} per year={(1 + x).prod() ** (1 / yr) - 1:+7.1%}  Sharpe={t_stat(x) / yr ** .5:5.2f}  t={t_stat(x):5.2f}  worst drawdown={max_drawdown(x):.0%}")
    print(f"  market beta={beta:+.2f}  coins held per day={(h != 0).sum(axis=1).mean():.1f}  days invested={(h != 0).any(axis=1).mean():.0%}")
    print("  " + "  ".join(f"{y}: {(1 + g).prod() - 1:+.0%}" for y, g in p.groupby(p.index.year)))
    return ok


if __name__ == "__main__":
    from cross_rules import RULES
    exam = pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())
    with open(ROOT / "reports" / "trials.csv") as f:
        trials = len(list(csv.DictReader(f)))
    load = lambda n: pd.read_csv(ROOT / "data" / n, index_col=0, parse_dates=True)
    closes = load("basket-1d.csv")
    exam_days = (closes.index[-1] - exam).days
    closes = closes[closes.index < exam]                    # exam rows are dropped before any rule runs
    extra = {k: d[d.index < exam] for k, f in {"funding": "basket-funding-1d.csv"}.items()
             if (ROOT / "data" / f).exists() for d in [load(f)]}
    rule, start = RULES[sys.argv[1]]
    report(sys.argv[1], closes, rule(closes, extra), start, trials)
    print(f"EXAM: {'NOT ENOUGH DATA' if exam_days < MIN_EXAM_DAYS else 'long enough'}, {exam_days} days of {MIN_EXAM_DAYS}. Not opened.")
