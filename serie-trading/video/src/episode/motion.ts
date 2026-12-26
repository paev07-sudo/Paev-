// Episode 010: where everything is. One step of the escalator = 50 $, and heights are prices.
// Steps are counted from 49 000 $ (step 0). The belt goes up; Bertrand runs down on it.
import {DURATION} from '../data/time';
import {E, ci} from '../ui/kit';
import {B} from './beats';

export const SX = 84; // one step, in px
export const SY = 54;
export const PRICE0 = 49000;
export const LAND = 16; // the floor of the shop, 49 800 $
export const X1 = 17 * SX; // the end of the first flight (the last steps flatten before the comb)
export const X2 = X1 + 340; // the start of the second one
export const price = (u: number) => PRICE0 + 50 * u;

// height, in steps, of the first flight at step position u, and of the second one p steps after its comb
export const rise1 = (u: number) => (u <= 15 ? u : u >= 17 ? LAND : LAND - (1 - (u - 15) / 2) ** 2);
export const rise2 = (p: number) => LAND + (p <= 0 ? 0 : p < 2 ? (p * p) / 4 : p - 1);

type Knot = {t: number; y: number; v: number}; // a place and a speed at a time
const track = (k: Knot[]) => (t: number) => {
	const last = k[k.length - 1];
	if (t <= k[0].t) return k[0].y + (t - k[0].t) * k[0].v;
	if (t >= last.t) return last.y + (t - last.t) * last.v;
	const i = k.findIndex((q) => q.t > t) - 1;
	const a = k[i], b = k[i + 1], d = b.t - a.t, x = (t - a.t) / d;
	return a.y * (1 + 2 * x) * (1 - x) ** 2 + a.v * d * x * (1 - x) ** 2 + b.y * x * x * (3 - 2 * x) + b.v * d * x * x * (x - 1);
};

// ---- the first belt: how many steps it has gone up. Whole numbers whenever somebody stands still on it.
const FAST = 4.6, RUN = 3.2, SLOW = 0.55;
const JOLT = 6 / (B.run2 - B.jolt - 0.08); // six steps: 49 200 -> 49 500 $
const after = 6 + (JOLT + RUN) * 0.15;
export const SAT = Math.round(after + RUN * (B.sit - B.run2 - 0.6) + (RUN + SLOW) * 0.15);
export const belt = track([
	{t: B.stop, y: -FAST * 0.21, v: FAST},
	{t: B.rest, y: 0, v: 0},
	{t: B.jolt, y: 0, v: 0},
	{t: B.jolt + 0.16, y: JOLT * 0.08, v: JOLT},
	{t: B.run2, y: 6, v: JOLT},
	{t: B.run2 + 0.3, y: after, v: RUN},
	{t: B.sit - 0.3, y: SAT - (RUN + SLOW) * 0.15, v: RUN},
	{t: B.sit, y: SAT, v: SLOW},
]);

// ---- Bertrand, in steps above the price where he sold
const down = track([
	{t: 0, y: 2, v: 5 / B.stop},
	{t: B.stop, y: 7, v: 5 / B.stop},
	{t: B.rest, y: 6.72, v: -2.6},
	{t: B.win, y: 4, v: 0},
]);
export const bert = (t: number) => (t < B.win ? down(t) : t < B.jolt ? 4 : t < B.run2 ? 4 + belt(t) : t < B.sit ? 10 : 10 + belt(t) - SAT);
// 1 = both feet still on one step, 0 = he runs
export const stands = (t: number) => (t < B.jolt ? ci(t, B.win - 0.16, B.win + 0.02, 0, 1) : ci(t, B.run2 - 0.12, B.run2 + 0.1, 1, 0));

// the snail and the granny do not move: they stay on their step
export const SNAIL = Math.round(10 - belt(B.pass));
export const snail = (t: number) => SNAIL + belt(t);
const GRANNY = Math.round(bert(1.75) - belt(1.75));
export const granny = (t: number) => GRANNY + belt(t);

// ---- the coin of the lesson: it bounces from low to low. Peaks at 49 350, 49 550, 49 750 and 49 950 $.
const HOPS = [
	{t: B.lesson, u: 1.6, y: 4}, // comes from the left, at the height of the first low
	{t: B.low1, u: 4, y: 4},
	{t: B.low2, u: 8, y: 8},
	{t: B.low3, u: 12, y: 12},
	{t: B.low3 + 0.62, u: 16, y: 16},
];
const PEAKS = [7, 11, 15, 19];
export const coinAt = (t: number) => {
	const i = Math.min(HOPS.length - 2, Math.max(0, HOPS.findIndex((h) => h.t > t) - 1));
	const j = t >= HOPS[HOPS.length - 1].t ? HOPS.length - 2 : i;
	const a = HOPS[j], b = HOPS[j + 1];
	const x = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
	return hop(a.u, a.y, b.u, b.y, PEAKS[j], x);
};
// a throw from (u0, y0) to (u1, y1) whose top is at `peak`: two half parabolas, so that the peak is exact
const hop = (u0: number, y0: number, u1: number, y1: number, peak: number, x: number) => {
	const k = Math.sqrt(peak - y0) / (Math.sqrt(peak - y0) + Math.sqrt(peak - y1)); // when it is at the top
	const y = x < k ? peak - (peak - y0) * (1 - x / k) ** 2 : peak - (peak - y1) * ((x - k) / (1 - k)) ** 2;
	return {u: u0 + (u1 - u0) * x, y};
};
// its path from the first landing on, for the trail
export const trail = (t: number) => {
	const out: {u: number; y: number}[] = [];
	for (let s = B.lesson; s < Math.min(t, B.low3 + 0.62); s += 1 / 60) out.push(coinAt(s));
	out.push(coinAt(Math.min(t, B.low3 + 0.62)));
	return out;
};
export const hits = [B.low1, B.low2, B.low3];

// ---- the coin on the floor of the shop, in px and in steps: at the top (49 950 $), back on the floor (49 800 $),
// at the edge, then under it
export const coin2 = (t: number): {x: number; y: number; r: number} => {
	const R = 37;
	const roll = (x: number) => ((x - X2) / R) * (180 / Math.PI);
	if (t < B.breathe) {
		const bob = Math.sin((t - B.when) * 5.2) * 0.12;
		return {x: X2 + 4 * SX - 34, y: 19 + bob, r: roll(X2 + 4 * SX)};
	}
	// three small hops back down the steps, then it rolls to the edge of the floor
	const a = B.breathe, d = 0.17;
	const pts = [{x: X2 + 4 * SX - 34, y: 19}, {x: X2 + 3 * SX, y: 18}, {x: X2 + 2 * SX, y: 17}, {x: X2 + 0.55 * SX, y: 16}];
	const i = Math.floor((t - a) / d);
	if (i < 3) {
		const x = (t - a) / d - i;
		const p = pts[i], q = pts[i + 1];
		const X = p.x + (q.x - p.x) * x;
		return {x: X, y: p.y + (q.y - p.y) * x * x + 0.9 * x * (1 - x), r: roll(X)};
	}
	const e = ci(t, a + 3 * d, a + 3 * d + 0.75, 0, 1, E.out);
	const EDGE = X1 + 34;
	const x0 = pts[3].x + (EDGE - pts[3].x) * e;
	if (t < B.tip) {
		// it trembles while he asks
		const s = ci(t, B.ask + 0.15, B.tip, 0, 1, (v) => v);
		const X = x0 + Math.sin(t * 34) * 3.2 * s - 10 * s;
		return {x: X, y: 16, r: roll(X)};
	}
	const u = (t - B.tip) / (B.snap - B.tip); // 1 when it reaches the bar, one step under the floor
	const X = EDGE - 10 - 62 * u;
	if (u < 0.35) return {x: X, y: 16, r: roll(X)};
	const f = (u - 0.35) / 0.65;
	return {x: X, y: 16 - f * f, r: roll(X)};
};

// ---- the second belt
const FAST2 = 3.4;
export const belt2 = track([
	{t: B.breathe, y: -FAST2 * (B.still - B.breathe) * 0.5, v: FAST2},
	{t: B.still, y: 0, v: 0},
]);

// ---- the view: the world point (x, y) is drawn at (ax, ay), z times bigger
export type Cam = {x: number; y: number; ax: number; ay: number; z: number};
const HZ = 120;
// the view follows him a little late: he is pushed first, the view catches up
const lag: number[] = [];
for (let i = 0, v = bert(0); i <= (DURATION + 2) * HZ; i++) {
	v += (bert(i / HZ) - v) * (1 - Math.exp(-1 / HZ / 0.1));
	lag.push(v);
}
const late = (t: number) => {
	const k = Math.max(0, t) * HZ, i = Math.min(lag.length - 2, Math.floor(k));
	return lag[i] + (lag[i + 1] - lag[i]) * (k - i);
};
const mix = (a: Cam, b: Cam, k: number): Cam => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ax: a.ax + (b.ax - a.ax) * k, ay: a.ay + (b.ay - a.ay) * k, z: a.z * (b.z / a.z) ** k});
const on = (u: number, z: number, ax = 552, ay = 1318): Cam => ({x: u * SX, y: -u * SY, ax, ay, z});

const LOWS: Cam = {x: 4 * SX, y: -4 * SY, ax: 240, ay: 1312, z: 0.74};
const FLOOR: Cam = {x: X1, y: -LAND * SY, ax: 276, ay: 1330, z: 0.82};
const EDGE: Cam = {...FLOOR, ax: 300, ay: 1334, z: 0.86};
const SHOP: Cam = {x: X1 + 170, y: -LAND * SY, ax: 540, ay: 1462, z: 1.15};

export const view = (t: number): Cam => {
	if (t < B.sit) return mix(on(late(t), 1), on(snail(t), 1.42, 520, 1322), ci(t, B.follow, B.follow + 0.7, 0, 1, E.inOut));
	if (t < B.lesson) return on(bert(t), ci(t, B.sit, B.lesson, 1.16, 1.24, (v) => v), 560, 1330);
	if (t < B.when) {
		const start = mix(on(bert(B.lesson), 1.24, 560, 1330), {x: 4 * SX, y: -4 * SY, ax: 372, ay: 1344, z: 0.92}, ci(t, B.lesson, B.lesson + 0.42, 0, 1, E.inOut));
		return mix(start, LOWS, ci(t, B.low1 - 0.05, B.low3 + 0.1, 0, 1, E.inOut));
	}
	if (t < B.shop) return mix(FLOOR, EDGE, ci(t, B.when, B.rule, 0, 1, (v) => v));
	return {...SHOP, z: ci(t, B.shop, B.look + 1.4, 1.12, 1.17, (v) => v)};
};
export const project = (c: Cam) => (x: number, y: number) => ({x: c.ax + (x - c.x) * c.z, y: c.ay + (y - c.y) * c.z});

// the price on the screen of the hall
export const shown = (t: number) => (t < B.lesson ? price(bert(t)) : price(Math.max(0, coinAt(t).y)));
