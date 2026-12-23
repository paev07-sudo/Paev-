// Three pieces going round: thrown by the right hand, over the head, caught by the left hand, passed along the bottom.
// Everything is a function of the phase of the gold bar; the coin and the chip follow a third of a turn behind.
import {L, W} from '../data/time';
import {Market} from '../ui/markets';
import {B} from './beats';

const FLY = 0.72; // part of a turn spent in the air
export const TOP = FLY / 2; // phase of the highest point
const LAG: Record<Market, number> = {gold: 0, btc: 1 / 3, nas: 2 / 3};
const wrap = (v: number) => v - Math.floor(v);

export type Ring = {cx: number; low: number; rx: number; h: number}; // middle, height of the hands, half width, height of the throws

export const pieceAt = (g: Ring, m: Market, phase: number) => {
	const u = wrap(phase - LAG[m]);
	if (u < FLY) {
		const s = u / FLY;
		const k = 4 * s * (1 - s); // height of a throw: slow at the top
		const a = s < 0.5 ? Math.asin(k) : Math.PI - Math.asin(k);
		return {x: g.cx + g.rx * Math.cos(a), y: g.low - g.h * k, r: (0.5 - s) * 34, top: k};
	}
	const v = (u - FLY) / (1 - FLY);
	return {x: g.cx - g.rx + 2 * g.rx * v, y: g.low + Math.sin(Math.PI * 2 * v - 0.6) * 10 + 8, r: -17 + 34 * v, top: 0};
};

// Hands work three times faster than a turn: the left one takes and passes, the right one receives and throws.
export const handAt = (g: Ring, side: 'l' | 'r', phase: number) => {
	const u = wrap((phase - FLY) * 3) / 3; // 0 = a piece lands in the left hand
	const half = (1 - FLY) / 2;
	const q = side === 'l' ? u / half : wrap((u - half) * 3) / 3 / half; // 0..1 with a piece, then on the way back
	const back = 1 / 3 / half;
	const k = q < 1 ? q : 1 - (1 - Math.cos((Math.PI * (q - 1)) / (back - 1))) / 2;
	const far = g.rx;
	const near = g.rx * 0.2;
	const x = side === 'l' ? -far + (far - near) * k : near + (far - near) * k;
	const lift = side === 'r' ? Math.max(0, Math.sin(Math.PI * Math.min(1, q * 0.9))) * -16 : Math.max(0, Math.sin(Math.PI * Math.min(1, q))) * 14;
	return {x: g.cx + x, y: g.low + lift};
};

// The turns follow the voice: each piece is at the top when it is named, then the rhythm goes up with the panic. When the
// gold bar is thrown too high (B.up) it is just leaving the right hand: the last turns are stretched a little for that.
const KEYS: [number, number][] = (() => {
	const k: [number, number][] = [
		[B.gold, TOP],
		[W('l01', 'bitcoin') + 0.12, TOP + 1 / 3],
		[W('l01', 'nasdaq') + 0.12, TOP + 2 / 3],
	];
	const go = (t: number, turn: number) => k.push([t, k[k.length - 1][1] + (t - k[k.length - 1][0]) / turn]);
	go(L('l03').start, 1.5);
	go(L('l05').start, 1.3);
	go(B.up, 1.12);
	k[k.length - 1][1] = Math.round(k[k.length - 1][1]);
	k.push([B.bonk, k[k.length - 1][1] + 1.5]); // when the bar lands, the two others are out of the way of the head
	return k;
})();
export const phaseAt = (t: number) => {
	let i = 1;
	while (i < KEYS.length - 1 && t > KEYS[i][0]) i++;
	const [ta, a] = KEYS[i - 1];
	const [tb, b] = KEYS[i];
	return t > tb ? b + (t - tb) / 1.12 : a + ((t - ta) / (tb - ta)) * (b - a);
};
