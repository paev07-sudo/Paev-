# backtests/rules.py: the Scout's rules, written down before their first test.
# A rule returns the position wanted at the CLOSE of each bar, using only bars up to that one.
import numpy as np
import pandas as pd


def channel_state(close, days=20):
    """Daily closes in, 1.0/0.0 out: in at a 20-day high, out below a trailing channel midpoint.
    The stop is raised with today's close first, then tested against it."""
    hi, lo = close.rolling(days).max(), close.rolling(days).min()
    state, long, stop = [], False, -np.inf
    for c, h, l in zip(close, hi, lo):
        if long:
            stop = max(stop, (h + l) / 2)
            long = c >= stop
        elif c == h:
            long, stop = True, (h + l) / 2
        state.append(float(long))
    return pd.Series(state, index=close.index)


def donchian(df, days=20):
    """Idea 1: 20-day channel on one market, hourly bars."""
    day = df.index.normalize()
    state = channel_state(df["close"].groupby(day).last(), days)
    # A day's close is known at its 23:00 bar. Before that, follow the previous day's decision.
    before = state.shift(1).fillna(0)
    return pd.Series(np.where(df.index.hour == 23, state.reindex(day), before.reindex(day)), index=df.index)


def crash_rebound(df, look=720, k=3, hold="24h"):
    """Idea 2: after a -3 sigma hour on 3x volume, hold for 24 hours."""
    ret, vol = df["close"].pct_change(), df["volume"]
    hit = (ret < -k * ret.rolling(look).std().shift(1)) & (vol > k * vol.rolling(look).mean().shift(1))
    out, until = np.zeros(len(df)), pd.Timestamp.min
    for i, (t, h) in enumerate(zip(df.index, hit)):
        if t >= until and h:
            until = t + pd.Timedelta(hold)
        out[i] = t < until
    return pd.Series(out, index=df.index)


def expiry_rebound(df):
    """Idea 3: last Friday of the month, hold 08:00 -> 10:00 UTC."""
    i = df.index
    last_friday = (i.day_of_week == 4) & (i.day + 7 > i.days_in_month)
    return pd.Series((last_friday & np.isin(i.hour, [7, 8])).astype(float), index=i)


def negative_funding(df, hours=168):
    """Idea 5: at 00:00 UTC, long while the 7-day average of hourly funding is below zero."""
    avg = df["funding"].rolling(hours, min_periods=160).mean()
    at_midnight = avg.where(df.index.hour == 23)           # known when the 23:00 bar closes
    return (at_midnight.ffill() < 0).astype(float)


# name: (rule, first day tested). Expiry starts with the study period it comes from.
RULES = {
    "donchian": (donchian, "2016-05-18"),
    "crash_rebound": (crash_rebound, "2016-05-18"),
    "expiry_rebound": (expiry_rebound, "2021-01-01"),
    "negative_funding": (negative_funding, "2023-06-01"),   # Hyperliquid funding history starts in May 2023
}
