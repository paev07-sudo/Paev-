// The market of episode 006 (fictional): one path, lived twice. u = 0..4, one unit per leg:
// 100 -> 97 -> 104 -> 99 -> 110. Bertrand only sees the first three legs, the plan lives through all four.
import {hash} from '../rig/anim';

export const TURNS = [100, 97, 104, 99, 110] as const;
const STEPS = 9; // small steps inside a leg, so the line looks like a price and not like a zigzag

const PATH: [number, number][] = [[0, TURNS[0]]];
for (let k = 0; k < TURNS.length - 1; k++) {
	const a = TURNS[k];
	const b = TURNS[k + 1];
	for (let j = 1; j <= STEPS; j++) {
		const v = j / STEPS;
		// never beyond the two ends of the leg: the lowest and highest prices are exactly the ones on screen
		const w = j === STEPS ? 1 : Math.min(0.93, Math.max(0.05, v + (hash(k * 31 + j * 7.7) - 0.5) * 0.3));
		PATH.push([k + v, a + (b - a) * w]);
	}
}

export const priceAt = (u: number) => {
	const i = Math.max(0, Math.min(PATH.length - 2, Math.floor(u * STEPS)));
	const [ua, pa] = PATH[i];
	const [ub, pb] = PATH[i + 1];
	return pa + (pb - pa) * Math.max(0, Math.min(1, (u - ua) / (ub - ua)));
};

// Points of the line between two moments, ends included.
export const between = (a: number, b: number): [number, number][] => (b <= a ? [] : [[a, priceAt(a)], ...PATH.filter(([u]) => u > a + 1e-6 && u < b - 1e-6), [b, priceAt(b)]]);
