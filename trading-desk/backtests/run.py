# backtests/run.py: one rule, real costs, an exam on data the model has never seen
# Usage: python backtests/run.py <rule>   (log the idea in reports/trials.csv first)
import csv, math, sys
from pathlib import Path
import pandas as pd
from scipy.stats import norm

ROOT = Path(__file__).resolve().parent.parent
HOURS_PER_YEAR = 24 * 365
MIN_ROUND_TRIPS = 100
MIN_EXAM_DAYS = 365          # below this the exam stays closed: looking at it early would spend it


def luck_bar(trials):
    """Best t-stat you'd expect from `trials` worthless ideas (Bailey & Lopez de Prado)."""
    if trials < 2:
        return 0.0
    g = 0.5772156649                                    # Euler-Mascheroni constant
    return (1 - g) * norm.ppf(1 - 1 / trials) + g * norm.ppf(1 - 1 / (trials * math.e))


def backtest(df, signal, fee_bps=10):
    pos = signal.shift(1).fillna(0)                     # trade on the NEXT bar, never this one
    ret = df["close"].pct_change().fillna(0)
    cost = pos.diff().abs().fillna(pos.abs()) * fee_bps / 1e4
    return pos * ret - cost, pos


def t_stat(x):
    sd = x.std()
    return x.mean() / sd * math.sqrt(len(x)) if sd > 0 else 0.0


def max_drawdown(pnl):
    eq = (1 + pnl).cumprod()
    return float((1 - eq / eq.cummax().clip(lower=1)).max())


def round_trips(pos):
    """A buy and its sale are ONE bet."""
    return int(((pos != 0) & (pos.shift(1).fillna(0) != pos)).sum())


def timing(pnl, pos, hold):
    """What is left after removing the same average amount simply held."""
    return pnl - pos.mean() * hold


def verdict(pnl, pos, hold, label, trials):
    t, tt, n, bar = t_stat(pnl), t_stat(timing(pnl, pos, hold)), round_trips(pos), max(3.0, luck_bar(trials))
    ok = t > bar and tt > bar and n >= MIN_ROUND_TRIPS
    print(f"{label}: round trips={n}  t={t:.2f}  timing t={tt:.2f}  bar={bar:.2f} ({trials} trials)  -> {'PASS' if ok else 'REJECT'}")
    return ok


def summary(name, pnl, pos):
    years = len(pnl) / HOURS_PER_YEAR
    growth = float((1 + pnl).prod())
    print(f"  {name:<13} per year={growth ** (1 / years) - 1:+7.1%}  Sharpe={t_stat(pnl) / math.sqrt(years):5.2f}"
          f"  t={t_stat(pnl):5.2f}  worst drawdown={max_drawdown(pnl):.0%}  time in market={pos.mean():.0%}")


if __name__ == "__main__":
    from rules import RULES
    name = sys.argv[1]
    exam = pd.Timestamp((ROOT / "data" / "EXAM_START").read_text().strip())
    with open(ROOT / "reports" / "trials.csv") as f:
        trials = len(list(csv.DictReader(f)))
    rule, start = RULES[name]
    df = pd.read_csv(ROOT / "data" / "ETH-1h.csv", index_col=0, parse_dates=True)
    funding = ROOT / "data" / "ETH-funding.csv"
    if funding.exists():
        df = df.join(pd.read_csv(funding, index_col=0, parse_dates=True))
    exam_days = (df.index[-1] - exam).days
    df = df[df.index < exam]                            # exam prices are dropped before any rule runs
    signal = rule(df)
    keep = df.index >= pd.Timestamp(start)
    pnl, pos = backtest(df[keep], signal[keep])
    print(f"{name}: {df.index[keep][0].date()} -> {df.index[-1].date()}, 0.1% per side")
    hp, hpos = backtest(df[keep], pd.Series(1.0, index=pnl.index))
    verdict(pnl, pos, hp, "PRACTICE (before cutoff)", trials)
    free, _ = backtest(df[keep], signal[keep], fee_bps=0)
    summary("rule", pnl, pos)
    summary("without costs", free, pos)
    summary("buy and hold", hp, hpos)
    if exam_days < MIN_EXAM_DAYS:
        print(f"EXAM (after cutoff): NOT ENOUGH DATA, {exam_days} days of {MIN_EXAM_DAYS}. Not opened.")
    else:
        print("EXAM: long enough. Open it once, with the Skeptic, for accepted rules only.")
