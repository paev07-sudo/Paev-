// Seek-safe pose tracks: every value is a pure function of time.
// A track is a base pose plus keys; each key moves some fields to a new target
// over `d` seconds with an ease. Numeric fields are the sum of one eased step per
// change of target (continuous even when keys overlap); string fields switch at
// the key time (plus `at`, a fraction of d).

export type Ease = (x: number) => number;
export type PoseValue = number | string | boolean;
export type Pose = Record<string, PoseValue>;
export type Key = {t: number; d?: number; ease?: Ease; at?: number; set: Pose};

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

export const sampleTrack = (base: Pose, keys: Key[], t: number, defaultEase: Ease): Pose => {
	const out: Pose = {...base};
	const lastTarget: Pose = {...base};
	const sorted = [...keys].sort((a, b) => a.t - b.t);
	for (const k of sorted) {
		const d = k.d ?? 0.25;
		const ease = k.ease ?? defaultEase;
		const p = clamp01((t - k.t) / Math.max(d, 1e-6));
		for (const [f, v] of Object.entries(k.set)) {
			const prev = lastTarget[f];
			if (typeof v === 'number' && typeof prev === 'number') {
				if (t > k.t) out[f] = (out[f] as number) + (v - prev) * ease(p);
			} else if (t >= k.t + (k.at ?? 0) * d) {
				out[f] = v;
			}
			lastTarget[f] = v;
		}
	}
	return out;
};

// Deterministic pseudo-random (seeded), for blinks and micro-motion.
export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

// Blink amount 0..1 at time t: blinks every 2.4-5.2 s, 0.14 s long, sometimes double.
export const blinkAt = (t: number, seed: number, forced: number[] = []) => {
	let acc = 0.6 + hash(seed) * 1.5;
	let i = 0;
	const times: number[] = [...forced];
	while (acc < t + 1) {
		times.push(acc);
		if (hash(seed * 7 + i) > 0.82) times.push(acc + 0.28);
		acc += 2.4 + hash(seed * 13 + i * 3.1) * 2.8;
		i++;
	}
	let b = 0;
	for (const s of times) {
		const x = (t - s) / 0.14;
		if (x >= 0 && x <= 1) b = Math.max(b, Math.sin(Math.PI * x));
	}
	return b;
};

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
