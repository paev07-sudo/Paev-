# Skeptic audit, 2026-12-26: idea 1, donchian, ETH-USD: [REJECTED]

Reproduced with independent code: x2842, t=5.02, 164 entries+exits. No look-ahead, no missing cost found.

Why rejected (partly a judgement call, said so by the Skeptic):
1. 164 entries+exits are 82 round trips, under 100. Per round trip t=2.31. `backtests/run.py:39`
2. Best 3 trades make 54% of log growth, best 5 make 71%. Without the best 5, timing t=0.36.
3. From 2021: t=1.96, timing t=1.33. From 2022: t=0.63 over 42 trades.

In its favour: full-sample timing t=4.12 (3.48 corrected for autocorrelation), survives 0.3% costs (t=4.78),
and 10/30/40-day versions give similar results (t=4.38 / 5.15 / 4.88), so 20 days is not an isolated peak.

Defects in the tester:
- FIXED 2026-12-26: the 100-trade minimum counted entries and exits separately.
- FIXED 2026-12-26: the verdict compared with zero, not with holding ETH (buy and hold alone has t=3.22 and would pass).
- FIXED 2026-12-26: the trial count was typed by hand.
- Medium: the t-stat ignores autocorrelation.
- Low: stop order not stated in the rule; no test for missing hours or for the verdict itself.

Not checked: the cited paper, real 2016-17 fees and slippage, other coins, the exam (closed).
