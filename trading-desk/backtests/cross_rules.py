# backtests/cross_rules.py: the frozen rules of ideas/2026-12-26_cross.md
import numpy as np
from cross import long_short


def momentum(closes, extra):
    full = closes.notna().rolling(15).sum() == 15
    return long_short((closes / closes.shift(14) - 1).where(full), closes, closes.index.day_of_week == 0)


def low_volatility(closes, extra):
    vol = np.log(closes).diff().rolling(180, min_periods=180).std()
    i = closes.index
    rank_day = (i.day_of_week == 6) & (i.day + 7 > i.days_in_month)      # last Sunday of the month
    return long_short(-vol, closes, np.r_[False, rank_day[:-1]])          # calm = high score


def funding_carry(closes, extra):
    # funding[d] = sum of the 168 hourly rates ending at 24:00 UTC of day d; blank unless all 168 exist
    f = extra["funding"].reindex(index=closes.index, columns=closes.columns)
    return long_short(-f, closes, closes.index.day_of_week == 0)


RULES = {"momentum": (momentum, "2020-01-01"), "low_volatility": (low_volatility, "2020-01-01"),
         "funding_carry": (funding_carry, "2023-06-01")}
