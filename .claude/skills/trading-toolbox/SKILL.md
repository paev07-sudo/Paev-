---
name: trading-toolbox
description: Backtest, optimize and report on trading strategies, screen stocks with Finviz, and simulate an order book, using finvizfinance, cinar/indicator, fast-trade, HyperView, qis, OptionStratLib and HFT-Orderbook. Use for backtests, stop-loss/take-profit optimization, stock screeners, performance reports or factsheets, order book simulation, or option strategy code in Rust.
---

# Trading toolbox

Run from the repository root. If the environment is missing: `bash .claude/trading/setup.sh`.
Python: `.claude/trading/py`. Binaries: `~/.venvs/trading/bin/`.

| Need | Engine | Entry point |
|---|---|---|
| Stock screener | finvizfinance | `from finvizfinance.screener.overview import Overview` (needs finviz.com) |
| Compare built-in indicator strategies on daily CSVs | cinar/indicator | `indicator-backtest` |
| Declarative backtest | fast-trade | `from fast_trade import run_backtest` |
| Optimize stop loss / take profit | HyperView | `~/.venvs/hyperview/bin/hyperview` |
| Portfolio performance, factsheets | qis | `import qis` |
| Order book simulation | HFT-Orderbook | `from lob import LimitOrderBook, Order` |
| Option strategies in Rust | OptionStratLib | crate `optionstratlib` 0.24; for a quick payoff prefer `options-payoff` or `spread-analysis` |

## indicator-backtest
CSV files named `<asset>.csv`, header `Date,Open,High,Low,Close,Adj Close,Volume`. Create the report directory first.
`indicator-backtest -repository-config DATA_DIR -strategies macd,rsi,buy-and-hold -report-config REPORT_DIR ASSET`
List names with `-list-strategies`. `-last` limits the window (365 days by default, counted from today).

## fast-trade
Pass a Polars DataFrame with `date,open,high,low,close,volume`: `run_backtest(strategy, df=df)`, then read `["summary"]`.
Strategy keys: `base_balance`, `freq`, `comission` (spelled this way), `datapoints`, `enter`, `exit`, `trailing_stop_loss`, `exit_on_end`.

## HyperView
CSV columns `time,open,high,low,close,volume`, UTC. It writes `data/` and `results/` in the current directory: run it in a scratch directory.
`hyperview import-csv f.csv --symbol DEMO:X --timeframe 1h --session regular`, then `backtest ... --strategy macd_rsi --sl 3 --tp 6 --mode long` or `hyperopt ... --n-trials 50`.

## qis
`qis.generate_static_weights_schedule`, `qis.backtest_model_portfolio`, `qis.compute_ra_perf_table`. State return frequency, risk-free rate and costs with every result.

## Rules
- Report costs, period, number of trades and a buy-and-hold comparison with every backtest.
- After optimizing, validate on data the optimizer did not see. An optimized result on noise can still look profitable.
- Never present synthetic or stale data as market data; say when a source is unreachable.
- These engines simulate only. Real orders go through `ib-stop-loss` / `ib-trailing-stop`, which only the user can invoke; dry run first, explicit confirmation before `--execute`.
- fast-trade and cinar/indicator are AGPL-3.0: check obligations before shipping a product built on them.
