// How the car moves, once: the road, the counter, the coins, the barrier and the jolts all read the same speed.
import {L} from '../data/time';
import {theme} from '../theme';
import {B} from './beats';

const E = theme.ease;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);

// Gates that go by, per second. Above about 9 the eye (30 images a second) would see them go backwards.
const TOP = 8.5;
export const speedAt = (t: number) => {
	if (t < B.run) return 0;
	if (t < B.forty) return TOP * (0.16 + 0.84 * E.inOut(ramp(t, B.run, B.run + 0.95)));
	if (t < B.goggles) return TOP + (1.3 - TOP) * E.inOut(ramp(t, B.forty, B.forty + 0.6)); // forty: they slow down
	if (t < B.brake) return 1.3 + (TOP - 1.3) * ramp(t, B.goggles + 0.15, B.goggles + 0.8) ** 2;
	return TOP * (1 - ramp(t, B.brake, B.brake + 0.4)) ** 2;
};

// distance = the sum of the speed, in a table read by every frame
const HZ = 240;
const END_T = L('cta').start + 1;
const TABLE = (() => {
	const out = new Float64Array(Math.ceil(END_T * HZ) + 2);
	for (let i = 1; i < out.length; i++) out[i] = out[i - 1] + speedAt((i - 0.5) / HZ) / HZ;
	// they must stop under a toll: the missing piece of road is added while they go fast
	const rest = Math.ceil(out[out.length - 1]) - out[out.length - 1];
	for (let i = 1; i < out.length; i++) out[i] += rest * E.inOut(ramp(i / HZ, B.goggles + 0.3, B.brake));
	return out;
})();
export const distAt = (t: number) => {
	const x = clamp(t * HZ, 0, TABLE.length - 2);
	const i = Math.floor(x);
	return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (x - i);
};

// Tolls paid: 1 while he explains, 40 at the end of the race, 80 after « j'en fais 80 ».
export const passes = (t: number) => {
	if (t < B.run) return 1;
	const u = ramp(t, B.run, B.forty);
	const a = 1 + 39 * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);
	return a + 40 * E.inOut(ramp(t, B.more, B.eighty));
};

// The road is not smooth: a tremble that grows with the speed.
export const joltAt = (t: number, seed = 0) => {
	const k = speedAt(t) / TOP;
	return k * (Math.sin(t * 41 + seed) * 2.6 + Math.sin(t * 27.3 + seed * 2.1) * 2.2);
};

// What is on: the toll road (true) or the office.
export const onRoad = (t: number) => (t >= B.cut && t < B.app) || (t >= B.road && t < L('cta').start - 0.1);
