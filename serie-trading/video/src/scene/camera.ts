// The camera of the top scene. The office is one drawing and a shot is a crop of it: characters, seats and looks
// never change, only the framing does. Shots are listed per episode in episode/camera.ts.
//   wide    everyone, the base shot (use it when the panel carries the information)
//   medium  the speaker and a neighbour, hands visible
//   close   head and shoulders: a punchline, a shock, a silent reaction
import {CastId} from '../rig/cast';
import {SEATS} from './Office';
import {L} from '../data/time';
import {theme} from '../theme';

export type Shot = {
	t: number; // start in seconds: L('l04').start or W('l04', 'mot')
	size: 'wide' | 'medium' | 'close';
	on?: CastId; // who the shot is on (not for wide)
	move?: number; // seconds of a smooth move; leave out for a hard cut
	hit?: boolean; // impact landing (zoomed in 12 %, settles in 0.5 s): one per episode at most
};
export type View = {x: number; y: number; w: number; h: number};

const W0 = 1080;
const H0 = 820;
const ZOOM = {wide: 1, medium: 1.3, close: 2.05} as const;
const MEDIUM_CENTRE = 1.24; // in the middle seat both neighbours stay whole in the frame
const CREEP = 0.01; // slow push-in while a shot holds, per second
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// The closing line is always filmed the same way: wide, still.
export const END = L('cta').start - 0.1;

type Cam = {cx: number; cy: number; z: number};
const target = (s: Shot): Cam => {
	if (s.size === 'wide' || !s.on) return {cx: W0 / 2, cy: H0 / 2, z: 1};
	const seat = SEATS[s.on];
	const z = s.size === 'medium' && seat.x === W0 / 2 ? MEDIUM_CENTRE : ZOOM[s.size];
	const w = W0 / z;
	const h = H0 / z;
	const chin = seat.y + 110 * seat.s;
	if (s.size === 'close') {
		// side characters shift outwards so the neighbour does not show as half a face
		const out = Math.sign(seat.x - W0 / 2) * 46;
		return {cx: seat.x + out, cy: chin - 612 / z + h / 2, z};
	}
	return {cx: clamp(seat.x, w / 2 - 50, W0 + 50 - w / 2), cy: chin - 440 / z + h / 2, z};
};

const at = (shots: Shot[], i: number, t: number): Cam => {
	const s = shots[i];
	const a = target(s);
	const dt = Math.max(0, t - s.t);
	const hit = s.hit ? Math.pow(1.12, 1 - theme.ease.out(clamp(dt / 0.5, 0, 1))) : 1;
	const z = a.z * (1 + CREEP * Math.min(dt, 4)) * hit;
	if (!s.move || i === 0) return {...a, z};
	const from = at(shots, i - 1, s.t);
	const p = theme.ease.inOut(clamp(dt / s.move, 0, 1));
	return {cx: from.cx + (a.cx - from.cx) * p, cy: from.cy + (a.cy - from.cy) * p, z: from.z * Math.pow(z / from.z, p)}; // zoom in log space
};

export const viewAt = (shots: Shot[], t: number): View => {
	const list = [...shots].filter((s) => s.t < END).sort((a, b) => a.t - b.t);
	let i = -1;
	list.forEach((s, k) => {
		if (t >= s.t - 1e-6) i = k;
	});
	if (i < 0 || t >= END) return {x: 0, y: 0, w: W0, h: H0};
	const c = at(list, i, t);
	const w = W0 / c.z;
	const h = H0 / c.z;
	return {x: c.cx - w / 2, y: clamp(c.cy - h / 2, 0, H0 - h), w, h};
};
