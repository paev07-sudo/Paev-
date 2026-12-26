// Episode 012: one single picture, looked at from near and from far. World units: the rim of the bath is y = 0, 3 units = 1 point of the
// Nasdaq, and the surface of the water is the price. The camera only goes nearer or further.
import {E, ci} from '../ui/kit';
import {B} from './beats';

export const FRAME = {x: 120, y: 880, w: 840, h: 600, r: 38} as const;
export type View = {cx: number; cy: number; k: number}; // the point in the middle of the frame, and px per unit
export const Y = (p: number) => 20 + (28000 - p) * 3;

export const V = {
	min: {cx: 155, cy: 29.4, k: 5.4}, // 1 minute: a giant wave
	peek: {cx: 163, cy: 26, k: 3.9},
	hour: {cx: 0, cy: 46, k: 0.72}, // 1 hour: a bath
	pipe: {cx: 302, cy: 300, k: 1.12},
	five: {cx: 160, cy: 53, k: 2.1}, // 5 minutes: small waves
	day: {cx: 0, cy: -800, k: 0.17}, // 1 day: a soup
} as const;

// from one view to another without any slide: the scale changes at a constant rate around the one point that does not move
export const mix = (a: View, b: View, p: number): View => {
	if (p <= 0) return a;
	if (p >= 1) return b;
	const k = a.k * Math.pow(b.k / a.k, p);
	const f = (u: number, w: number) => (u * a.k - w * b.k) / (a.k - b.k);
	const go = (u: number, w: number) => f(u, w) - ((f(u, w) - u) * a.k) / k;
	return {k, cx: go(a.cx, b.cx), cy: go(a.cy, b.cy)};
};

// `u`: which unit is lit (0 = 1 min, 1 = 5 min, 2 = 1 h, 3 = 1 day)
const MOVES: {at: number; d: number; to: View; u: number}[] = [
	{at: B.peek, d: 0.4, to: V.peek, u: 0},
	{at: B.out, d: 1.15, to: V.hour, u: 2},
	{at: B.minute, d: 0.75, to: V.min, u: 0},
	{at: B.hour, d: 0.85, to: V.hour, u: 2},
	{at: B.pipe, d: 0.55, to: V.pipe, u: 2},
	{at: B.big, d: 0.55, to: V.hour, u: 2},
	{at: B.small, d: 0.8, to: V.five, u: 1},
	{at: B.once - 0.1, d: 0.5, to: V.hour, u: 2},
	{at: B.again, d: 1.2, to: V.day, u: 3},
];
export const cam = (t: number): View => {
	let v: View = V.min;
	for (const m of MOVES) if (t > m.at) v = mix(v, m.to, ci(t, m.at, m.at + m.d, 0, 1, E.inOut));
	return v;
};
export const unit = (t: number) => {
	let u = 0;
	for (const m of MOVES) if (t > m.at) u += (m.u - u) * ci(t, m.at, m.at + m.d, 0, 1, E.inOut);
	return u;
};

// ---- the price: the level of the bath, and the wave that runs on it (points)
export const BUY1 = 28000, BUY2 = 27955;
export const base = (t: number): number => {
	if (t < B.tap) return 27980 - 60 * ci(t, B.drain, B.empty, 0, 1, E.inOut);
	if (t < B.dip) return 27920 + 50 * ci(t, B.tap + 0.25, B.dip, 0, 1, E.inOut);
	if (t < B.turn) return 27970 - 20 * ci(t, B.dip, B.turn - 0.05, 0, 1, E.inOut);
	return 27950 + 5 * ci(t, B.turn, B.press, 0, 1, (x) => x * x) + 20 * ci(t, B.press, B.top, 0, 1, E.inOut);
};
export const amp = (t: number): number =>
	t < B.tap
		? 20 * (0.7 + 0.3 * ci(t, 0, B.surf, 0, 1, E.inOut)) * (1 - ci(t, B.drain, B.drain + (B.empty - B.drain) * 0.7, 0, 1, E.inOut))
		: 20 * ci(t, B.press, B.top, 0, 1, E.inOut);
export const price = (t: number) => base(t) + amp(t);
export const gain = (t: number) => (t < B.tap ? price(t) - BUY1 : price(t) - BUY2);
export const XW = 165; // where he surfs, and where the plug is

// small moves of the surface (units); quiet where the wave stands
export const chop = (x: number, t: number) => 0.8 * Math.sin(x / 2.6 + t * 3.1) + 1.9 * Math.sin(x / 8.4 - t * 2.3) + 3.6 * Math.sin(x / 31 + t * 1.6);

// ---- the candles: [open, close, high, low] in points
type K = [number, number, number, number];
// one minute: from 27 980 to 28 000, they carry the back of the wave
export const MIN: K[] = [[0, 3, 3.6, -0.6], [3, 2, 3.8, 1.2], [2, 5, 5.6, 1.6], [5, 9, 9.6, 4.6], [9, 7.4, 9.8, 6.8], [7.4, 11, 11.6, 7], [11, 14.4, 15, 10.4], [14.4, 13.2, 15.2, 12.4], [13.2, 17, 17.6, 12.8], [17, 20, 20.4, 16.4]];
export const minX = (i: number) => XW - 90 + i * 9.7;
export const minShown = (t: number) => (t < B.surf ? 7 + 3 * ci(t, 0, B.surf, 0, 1, (x) => x) : 10);
// one hour: from 28 080, eight hours down; the ninth follows the water, the tenth is the bath that fills again
export const HOUR: K[] = [[80, 70, 83, 67], [70, 74, 78, 68], [74, 57, 76, 54], [57, 45, 60, 42], [45, 49, 53, 43], [49, 32, 51, 29], [32, 18, 35, 16], [18, 4, 21, 1]];
// he rides next to the red one, then on top of the green one
export const hourX = (i: number) => XW + (i - 9) * 45;
// five minutes: up, a pause, and up again
export const FIVE: K[] = [[-80, -72, -70, -80], [-72, -75, -69, -77], [-75, -62, -60, -76], [-62, -54, -51, -63], [-54, -57, -52, -59], [-57, -42, -40, -58], [-42, -30, -28, -43]];
export const fiveX = (i: number) => XW + (i - 8.6) * 18.5;

// ---- where things are
export const duckX = (t: number) => 224 + 24 * ci(t, B.out, B.land, 0, 1, E.inOut) - 24 * ci(t, B.minute, B.minute + 0.7, 0, 1, E.inOut) + 24 * ci(t, B.hour, B.hour + 0.8, 0, 1, E.inOut) + 68 * ci(t, B.tap + 1.1, B.small + 0.4, 0, 1, E.inOut);
export const feetX = (t: number) => -112 * ci(t, B.drain + 0.2, B.empty, 0, 1, E.inOut); // he pulls his feet back
// his size on the screen: he never gets smaller than a toy
const SIZE: [number, number][] = [[5.4, 0.188], [3.9, 0.185], [2.1, 0.2], [1.12, 0.155], [0.72, 0.118], [0.17, 0.05]];
export const size = (k: number) => {
	if (k >= SIZE[0][0]) return (SIZE[0][1] * k) / SIZE[0][0];
	for (let i = 1; i < SIZE.length; i++) {
		const [ka, a] = SIZE[i - 1], [kb, b] = SIZE[i];
		if (k >= kb) return a + ((b - a) * Math.log(k / ka)) / Math.log(kb / ka);
	}
	return SIZE[SIZE.length - 1][1];
};
