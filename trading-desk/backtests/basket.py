# backtests/basket.py: one daily rule on an equal-weight basket. Usage: python backtests/basket.py
import csv
import numpy as np
import pandas as pd
from run import MIN_EXAM_DAYS, MIN_ROUND_TRIPS, ROOT, luck_bar, max_drawdown, t_stat
from rules import channel_state

START, WARMUP = "2020-01-01", 20


def weights(closes, rule):
    """Equal share per coin that is listed and warmed up; the share stays in cash when the rule is out."""
    end, w = closes.index[-1], {}
    for c in closes:
        s = closes[c].dropna()
        want = rule(s).where(np.arange(1, len(s) + 1) >= WARMUP).copy()
        want = want.reindex(closes.index).ffill()            # no price that day: no decision
        want[want.index >= s.index[-1]] = want[s.index[-1]] if s.index[-1] == end else float("nan")
        w[c] = want                                          # delisted: sold at the last close
    w = pd.DataFrame(w)
    return w.div(w.notna().sum(axis=1).clip(lower=1), axis=0).fillna(0), w


def simulate(closes, target, fee_bps=10):
    """Decide at a close, hold the next day, pay for every rebalancing including daily drift."""
    ret = closes.ffill().pct_change(fill_method=None).fillna(0)
    held = target.shift(1).fillna(0)
    gross = (held * ret).sum(axis=1)
    drifted = (held * (1 + ret)).div(1 + gross, axis=0).shift(1).fillna(0)
    return gross - (held - drifted).abs().sum(axis=1) * fee_bps / 1e4, held


def line(name, p, held):
    yr = len(p) / 365
    print(f"  {name:<14} per year={(1 + p).prod() ** (1 / yr) - 1:+7.1%}  Sharpe={t_stat(p) / yr ** .5:5.2f}  t={t_stat(p):5.2f}"
          f"  worst drawdown={max_drawdown(p):.0%}  invested={held.sum(axis=1).mean():.0%}")


if __name__ == "__main__":
    exam = pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())
    with open(ROOT / "reports" / "trials.csv") as f:
        trials = len(list(csv.DictReader(f)))
    closes = pd.read_csv(ROOT / "data" / "basket-1d.csv", index_col=0, parse_dates=True)
    exam_days = (closes.index[-1] - exam).days
    closes = closes[closes.index < exam]
    target, state = weights(closes, channel_state)
    everything, _ = weights(closes, lambda s: pd.Series(1.0, s.index))
    cut = lambda r: (r[0][START:], r[1][START:])
    rule, hold = cut(simulate(closes, target)), cut(simulate(closes, everything))
    on = state.fillna(0)[START:]
    n = int(((on > 0) & (on.shift(1).fillna(0) == 0)).sum().sum())
    timing = rule[0] - rule[1].sum(axis=1).mean() * hold[0]
    t, tt, bar = t_stat(rule[0]), t_stat(timing), max(3.0, luck_bar(trials))
    ok = t > bar and tt > bar and n >= MIN_ROUND_TRIPS
    print(f"basket donchian: {rule[0].index[0].date()} -> {rule[0].index[-1].date()}, {closes.shape[1]} coins, 0.1% per side")
    print(f"PRACTICE: round trips={n}  t={t:.2f}  timing t={tt:.2f}  bar={bar:.2f} ({trials} trials)  -> {'PASS' if ok else 'REJECT'}")
    line("rule", *rule)
    line("without costs", *cut(simulate(closes, target, 0)))
    line("hold basket", *hold)
    print(pd.DataFrame({"rule": rule[0], "hold": hold[0]}).groupby(rule[0].index.year)
          .apply(lambda x: (1 + x).prod() - 1).map(lambda v: f"{v:+.0%}").to_string())
    print(f"EXAM: {'NOT ENOUGH DATA' if exam_days < MIN_EXAM_DAYS else 'long enough'}, {exam_days} days of {MIN_EXAM_DAYS}. Not opened.")
