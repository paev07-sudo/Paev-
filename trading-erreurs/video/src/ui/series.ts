import {hash} from '../rig/anim';

export type Candle = {o: number; h: number; l: number; c: number};

// Closes follow straight segments between checkpoints plus seeded noise that is zero at
// each checkpoint, so the price lands exactly where the story needs it.
export const makeSeries = (seed: number, start: number, legs: {n: number; to: number; vol: number}[]): Candle[] => {
	const out: Candle[] = [];
	let prev = start;
	let k = 0;
	for (const leg of legs) {
		const from = prev;
		for (let i = 1; i <= leg.n; i++) {
			const p = i / leg.n;
			const env = Math.sin(Math.PI * p);
			const noise = (hash(seed * 31 + k * 7.3) - 0.5) * 2 * leg.vol * env;
			const c = from + (leg.to - from) * p + noise;
			const o = prev + (hash(seed * 17 + k * 3.1) - 0.5) * leg.vol * 0.3;
			const wick = leg.vol * (0.25 + hash(seed * 5 + k * 1.7) * 0.6);
			out.push({o, c, h: Math.max(o, c) + wick * hash(seed + k * 9.1), l: Math.min(o, c) - wick * hash(seed * 3 + k * 4.4)});
			prev = c;
			k++;
		}
	}
	return out;
};

// Section 1 (Bertrand, no stop): up into the entry at 100, then -8, then -6.
export const S1 = makeSeries(1, 97.2, [
	{n: 16, to: 100, vol: 0.55},
	{n: 10, to: 92, vol: 0.7},
	{n: 6, to: 86, vol: 0.6},
]);
export const S1_ENTRY = 15; // index of the entry candle (close = 100)

// Section 2 (Nino, double lot): sideways into 100, then down to 90.
export const S2 = makeSeries(7, 101.4, [
	{n: 14, to: 100, vol: 0.6},
	{n: 12, to: 90, vol: 0.65},
]);
export const S2_ENTRY = 13;
