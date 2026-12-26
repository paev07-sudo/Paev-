// Arms that follow an object: the angles that bring a wrist to a point, and where the wrist is for a pose.
// Points are in the body frame of the character (shoulders at x = ±112, y = 178), like the Arm in parts.tsx.
import {Pose} from './anim';

const U = 118;
const F = 108;
const SX = 112;
const SY = 178;
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

// `bend` -1 puts the elbow low and away from the body: for a hand held near its own shoulder (a book, a magnifying glass).
// `k` stretches the arm (pose field `armK`, episode 011).
export const reach = (side: 'l' | 'r', x: number, y: number, bend: 1 | -1 = 1, k = 1) => {
	const dx = ((side === 'r' ? x : -x) - SX) / k;
	const dy = (y - SY) / k;
	const d = Math.min(U + F - 1, Math.max(14, Math.hypot(dx, dy)));
	const a = Math.acos(Math.min(1, Math.max(-1, (U * U + d * d - F * F) / (2 * U * d))));
	const sh = Math.atan2(dx, dy) + a * bend; // elbow on the outside
	const fa = Math.atan2(dx - U * Math.sin(sh), dy - U * Math.cos(sh));
	return {sh: deg(sh), el: deg(sh - fa), up: -deg(fa) - 180}; // `up` = wrist value that points the hand to the ceiling
};

export const wristOf = (side: 'l' | 'r', p: Pose) => {
	const k = side === 'r' ? 1 : -1;
	const m = (p.armK as number | undefined) ?? 1;
	const sh = p[side + 'Sh'] as number;
	const fa = sh - (p[side + 'El'] as number);
	return {x: k * (SX + Math.sin(rad(sh)) * U * m + Math.sin(rad(fa)) * F * m), y: SY + Math.cos(rad(sh)) * U * m + Math.cos(rad(fa)) * F * m};
};
