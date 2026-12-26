// live/engine.js: the 20-day trend on paper money. Same rule as backtests/rules.py channel_state.
// days: closed days in order [{t, px: {COIN: close}}]. Days before start.t only feed the 20-day window.
function play(start, days, fee = 0.001, look = 20) {
  const coins = Object.keys(start.coins), n = coins.length;
  const st = {}, stop = {}, units = {}, avg = {}, seen = {}, last = {};
  const journal = [], books = [];
  let cash = start.cash, fees = 0;
  for (const c of coins) {
    units[c] = 0; avg[c] = 0; seen[c] = [];
    last[c] = start.coins[c].px; st[c] = start.coins[c].in; stop[c] = start.coins[c].stop;
  }
  const value = (px) => coins.reduce((s, c) => s + units[c] * px[c], cash);
  function trade(t, px, first) {
    const before = value(px), want = {};
    let turn = 0;
    for (const c of coins) turn += Math.abs((st[c] ? before / n : 0) - units[c] * px[c]);
    const eq = before - turn * fee;
    fees += turn * fee;
    let spent = 0;
    for (const c of coins) {
      const u = st[c] ? eq / n / px[c] : 0, old = units[c];
      if (!old && u) { avg[c] = px[c]; journal.push({t, c, side: 'achat', px: px[c], first}); }
      else if (old && !u) journal.push({t, c, side: 'vente', px: px[c], gain: px[c] / avg[c] - 1});
      else if (u > old) avg[c] = (avg[c] * old + px[c] * (u - old)) / u;
      units[c] = u; spent += u * px[c];
    }
    cash = eq - spent;
    books.push({t, cash, units: {...units}});
  }
  let open = false;
  const begin = () => { trade(start.t, {...last}, true); open = true; };
  for (const d of days) {
    if (!open && d.t > start.t) begin();
    for (const c of coins) if (d.px[c] > 0) seen[c].push(d.px[c]);
    if (d.t <= start.t) continue;
    for (const c of coins) {
      if (!(d.px[c] > 0)) continue;                       // no price that day: no decision
      last[c] = d.px[c];
      const w = seen[c].slice(-look), hi = Math.max(...w), mid = (hi + Math.min(...w)) / 2;
      if (st[c]) { stop[c] = Math.max(stop[c], mid); st[c] = last[c] >= stop[c]; }
      else if (w.length === look && last[c] === hi) { st[c] = true; stop[c] = mid; }
    }
    trade(d.t, {...last});
  }
  if (!open) begin();
  const entry = {};
  for (const c of coins) entry[c] = Math.max(...seen[c].slice(-(look - 1)));   // tonight's close must reach this to buy
  return {cash, units, avg, stop, state: st, entry, fees, journal, books, value};
}
if (typeof module !== 'undefined') module.exports = {play};
