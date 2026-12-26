// node tests/test_scalp.js
const {run, RULE} = require('../live/scalp.js'), assert = require('assert');
const bar = (t, o, h, l, c, live) => ({t, o, h, l, c, live});
const up = [bar(0, 100, 100, 100, 100), bar(1, 100, 110, 100, 110)];         // the averages cross up: long at 110, time 2
const near = (a, b) => assert(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
let r = run(2, {A: up}, 1);
near(r.open[0].entry, 110); near(r.cash, 999); near(r.open[0].margin, 100); near(r.open[0].liq, 110 * .905);
r = run(2, {A: [...up, bar(2, 110, 113, 108, 112)]}, 1);                     // touches both: the stop wins
assert.equal(r.closed[0].why, 'stop'); near(r.closed[0].exit, 108.9); near(r.cash, 1000 - 1 - 10 - .99); near(r.closed[0].net, r.cash - 1000);
r = run(2, {A: [...up, bar(2, 105, 106, 104, 105)]}, 1);                     // opens below the stop: filled at the open
near(r.closed[0].exit, 105);
r = run(2, {A: [...up, bar(2, 110, 113, 110, 112)]}, 1);
assert.equal(r.closed[0].why, 'objectif'); near(r.closed[0].exit, 112.2);
r = run(2, {A: [...up, bar(2, 110, 110, 50, 60, true)]}, 1);                 // live bar: may stop out, may not open a short
assert.equal(r.closed.length, 1); assert.equal(r.open.length, 0);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
const walk = () => { let p = 100; return Array.from({length: 1500}, (_, t) => { const o = p; p *= 1 + rnd() * .01; return bar(t, o, Math.max(o, p) * 1.001, Math.min(o, p) * .999, p); }); };
const all = {A: walk(), B: walk()}, full = run(300, all, 1);
for (let k = 400; k < 1500; k += 97) {                                        // later bars never change earlier trades
  const cut = run(300, {A: all.A.slice(0, k), B: all.B.slice(0, k)}, 1);
  assert.deepEqual(cut.log, full.log.filter((e) => e.t <= k));
}
const net = full.closed.reduce((s, x) => s + x.net, 0) - full.open.reduce((s, p) => s + p.fee, 0);
assert(Math.abs(full.cash - RULE.cash - net) < 1e-6);                         // the account equals the sum of its trades
assert(full.closed.length > 50);
console.log('scalp engine: all checks OK,', full.closed.length, 'random trades, account', full.cash.toFixed(2));
