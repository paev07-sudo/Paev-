// The price of the gold, as a small character who jumps in a flat: ceiling 3 660 $, floor 3 600 $. World x grows with time; the camera of the
// flat follows him (screen x = world − cam). The curve is the trace he leaves: his feet when he is on the floor, his head on the ceiling.
import {lerp} from '../rig/anim';
import {E, ci} from '../ui/kit';
import {B} from './beats';

export const CEIL = 3660;
export const FLOOR = 3600;
export const TOP = 972; // y of the underside of the ceiling
export const BOT = 1400; // y of the floor
export const yOf = (p: number) => BOT - ((p - FLOOR) * (BOT - TOP)) / (CEIL - FLOOR);
export const HOLE = 706; // screen x of the hole, under the gap between the mentor and Bertrand
const TIP = 560; // where he stands on the screen
const REST = 1000; // world x of the long stop

// [time, world x, price, shape]: up = fast then slow, fall = slow then fast, flat = he stands there
type Key = [number, number, number, 'up' | 'fall' | 'flat'];
const KEYS: Key[] = [
	[-0.12, 684, FLOOR, 'flat'],
	[B.buy, 752, 3650, 'up'],
	[B.boom1, 770, CEIL, 'up'],
	[B.floor1, 850, FLOOR, 'fall'],
	[B.jump2, 866, FLOOR, 'flat'],
	[B.boom2, 940, CEIL, 'up'],
	[B.floor2, REST, FLOOR, 'fall'],
	[B.crash - 0.13, REST, FLOOR, 'flat'],
	[B.crash, REST + HOLE - TIP, CEIL, 'up'],
	[B.crash + 0.08, REST + HOLE - TIP + 6, CEIL + 24, 'up'],
];
export const ENTRY = {w: 752, p: 3650}; // Nino's click on the curve
export const PEAKS = [600, 770, 940]; // the three hits on the ceiling
export const VALLEYS = [684, 850, REST]; // the three bounces on the floor
// before the first image: he climbs to the ceiling for the first time
const PAST: [number, number][] = [
	[200, 3618], [246, 3634], [288, 3609], [342, 3642], [392, 3616], [438, 3637], [486, 3604], [516, 3611], [556, 3648], [600, CEIL], [632, 3631], [684, FLOOR],
];

const shape = (k: Key[3], u: number) => (k === 'up' ? 1 - Math.pow(1 - u, 1.55) : k === 'fall' ? u * u : u);
export const spot = (t: number) => {
	if (t <= KEYS[0][0]) return {w: KEYS[0][1], p: KEYS[0][2]};
	for (let i = 1; i < KEYS.length; i++) {
		const [t1, w1, p1, k] = KEYS[i];
		const [t0, w0, p0] = KEYS[i - 1];
		if (t < t1) {
			const u = (t - t0) / (t1 - t0);
			// a small second bounce when he has just landed
			const again = k === 'flat' && u > 0 ? 9 * Math.max(0, Math.sin(((t - t0) / 0.26) * Math.PI)) * (t - t0 < 0.26 ? 1 : 0) : 0;
			return {w: lerp(w0, w1, u), p: lerp(p0, p1, shape(k, u)) + again};
		}
	}
	const z = KEYS[KEYS.length - 1];
	return {w: z[1], p: z[2]};
};
export const camAt = (t: number) => (t >= B.floor2 ? REST : spot(t).w) - TIP;

// a real price never draws a clean line: a small noise that disappears on the ceiling and on the floor
const rough = (w: number, p: number) => {
	const free = Math.min(1, Math.max(0, Math.min(CEIL - p, p - FLOOR) / 9));
	return (Math.sin(w * 0.37) * 1.7 + Math.sin(w * 0.83 + 1) * 1.1) * free;
};
export const trail = (t: number): [number, number][] => {
	const out: [number, number][] = [];
	for (let i = 1; i < PAST.length; i++) {
		const [w0, p0] = PAST[i - 1];
		const [w1, p1] = PAST[i];
		const n = Math.ceil((w1 - w0) / 5);
		for (let j = 0; j < n; j++) {
			const w = lerp(w0, w1, j / n);
			const p = lerp(p0, p1, j / n);
			out.push([w, p + rough(w, p)]);
		}
	}
	const end = Math.min(t, B.crash + 0.08);
	let last = -1e9;
	for (let u = KEYS[0][0]; u < end; u += 1 / 90) {
		const s = spot(u);
		if (s.w - last < 2.5) continue;
		last = s.w;
		out.push([s.w, s.p + rough(s.w, s.p) * Math.min(1, (spot(end).w - s.w) / 16)]);
	}
	const s = spot(end);
	out.push([s.w, s.p]);
	return out;
};

// Blows under the office floor: how far the things on the desk jump (px).
export const jolt = (t: number) => {
	let v = 0;
	for (const [at, a] of [[B.boom1, 1], [B.boom2, 1], [B.crash, 1.7]] as const) {
		const u = t - at;
		if (u > 0 && u < 0.62) v += a * 24 * Math.abs(Math.sin((u / 0.2) * Math.PI)) * Math.exp(-5.5 * u);
	}
	return v;
};
export const squeezeTop = (t: number) => Math.max(...[B.boom1, B.boom2].map((b) => (t < b - 0.02 || t > b + 0.13 ? 0 : 1 - Math.abs(t - b - 0.03) / 0.11)), 0);
export const squeezeFeet = (t: number) => {
	const landed = Math.max(...[B.floor1, B.floor2].map((b) => (t < b || t > b + 0.2 ? 0 : 1 - (t - b) / 0.2)));
	const ready = ci(t, B.jump2 - 0.3, B.jump2 - 0.04, 0, 0.75, E.inOut) * (t < B.jump2 ? 1 : 0);
	const push = ci(t, B.helmet + 0.42, B.crash - 0.2, 0, 1.25, E.inOut) * (t < B.crash - 0.13 ? 1 : 0);
	return Math.max(landed, ready, push);
};
// The crash: he goes through the slab and the desk, up between the two heads, then lands on the broken boards. y = middle of his body, on the
// whole frame (the top scene is `wide` at that moment, so its coordinates are the coordinates of the frame).
export const LAND = 606;
const PEAK = 468; // under the chins: he never hides the mentor's face
export const flight = (t: number) => {
	const u = t - B.crash;
	const d = B.land - B.crash;
	if (u < 0.36) return PEAK + (1055 - PEAK) * Math.pow(1 - Math.max(0, u) / 0.36, 2);
	return u < d ? PEAK + (LAND - PEAK) * Math.pow((u - 0.36) / (d - 0.36), 2) : LAND;
};
