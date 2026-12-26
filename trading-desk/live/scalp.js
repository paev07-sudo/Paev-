// live/scalp.js: the demo rule of the video-style desk, on paper money. NOT a tested strategy.
// Rule: 5-minute bars. EMA 12 crossing EMA 48 opens a long (up) or a short (down); an opposite cross flips it.
// Stop 1% away, target 2% away. Each trade is worth the whole account, held with 10x margin. 0.1% cost per side.
const RULE = {cash: 1000, lev: 10, fast: 12, slow: 48, stop: 0.01, target: 0.02, fee: 0.001, keep: 0.005};

// bars: {COIN: [{t, o, h, l, c}]} sorted, t = opening time. The last bar may be marked live: it can hit a stop, never open a trade.
function run(start, bars, step, R = RULE) {
  const coins = Object.keys(bars), S = {}, at = {}, log = [], closed = [], curve = [{t: start, v: R.cash}];
  let cash = R.cash, fees = 0;
  const times = new Set();
  for (const c of coins) {
    S[c] = {f: null, s: null, pos: null, last: null}; at[c] = new Map(bars[c].map((b) => [b.t, b]));
    for (const b of bars[c]) times.add(b.t);
  }
  const pnl = (p, px) => p.side * p.units * (px - p.entry);
  const equity = () => coins.reduce((v, c) => v + (S[c].pos ? pnl(S[c].pos, S[c].last) : 0), cash);
  function exit(c, px, t, why) {
    const p = S[c].pos, fee = p.units * px * R.fee, net = pnl(p, px) - fee - p.fee;
    cash += pnl(p, px) - fee; fees += fee; S[c].pos = null;
    closed.push({c, side: p.side, t0: p.t, t, entry: p.entry, exit: px, net, roe: net / p.margin, why});
    log.push({t, c, type: why, net, roe: net / p.margin});
  }
  function enter(c, side, px, t) {
    const size = Math.max(equity(), 0), fee = size * R.fee;
    if (size < 1) return;
    cash -= fee; fees += fee;
    S[c].pos = {c, side, t, entry: px, units: size / px, size, margin: size / R.lev, fee, sl: px * (1 - side * R.stop), tp: px * (1 + side * R.target),
      liq: px * (1 - side * (1 / R.lev - R.keep))};
    log.push({t, c, type: side > 0 ? 'long' : 'short', px, size});
  }
  for (const t of [...times].sort((a, b) => a - b)) {
    const end = t + step;
    for (const c of coins) {
      const b = at[c].get(t), s = S[c];
      if (!b) continue;
      const p = s.pos;
      if (p) {                                             // stop first: the worst order inside a bar is assumed
        const bad = p.side > 0 ? b.l <= p.sl : b.h >= p.sl, good = p.side > 0 ? b.h >= p.tp : b.l <= p.tp;
        if (bad) exit(c, p.side > 0 ? Math.min(p.sl, b.o) : Math.max(p.sl, b.o), b.live ? t : end, 'stop');
        else if (good) exit(c, p.tp, b.live ? t : end, 'objectif');
      }
      s.last = b.c;
      if (b.live) continue;
      const was = s.f == null ? 0 : Math.sign(s.f - s.s);
      s.f = s.f == null ? b.c : s.f + (b.c - s.f) * 2 / (R.fast + 1);
      s.s = s.s == null ? b.c : s.s + (b.c - s.s) * 2 / (R.slow + 1);
      const now = Math.sign(s.f - s.s);
      if (end < start || !now) continue;
      const first = end - step < start;                    // the session opens in the direction of the averages
      if (now !== was || first) {
        if (s.pos && s.pos.side !== now) exit(c, b.c, end, 'retournement');
        if (!s.pos) enter(c, now, b.c, end);
      }
    }
    if (end > start && !coins.some((c) => at[c].get(t)?.live)) curve.push({t: end, v: equity()});
  }
  return {cash, fees, log, closed, curve, open: coins.map((c) => S[c].pos).filter(Boolean), value: (px) => coins.reduce((v, c) => v + (S[c].pos ? pnl(S[c].pos, px[c]) : 0), cash), pnl};
}
if (typeof module !== 'undefined') module.exports = {run, RULE};
