// The camera of the top scene. The office is one drawing and a shot is a crop of it: characters, seats and looks
// never change, only the framing does. Shots are listed per episode in episode/camera.ts.
//   wide    everyone, the base shot (use it when the panel carries the information)
//   medium  the speaker, hands visible, with one neighbour when they fit whole (the mentor is then alone)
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
	hit?: boolean | number; // impact (zoomed in 12 %, settles in 0.5 s), on the cut or at a time inside the shot: one per episode at most
};
export type View = {x: number; y: number; w: number; h: number; push: Record<'nino' | 'bertrand', number>};

const W0 = 1080;
const H0 = 820;
const ZOOM = {wide: 1, medium: 1.3, close: 2.05} as const;
const CLOSE_SIDE = 2.2; // close on a side seat: a little tighter, and the frame leans outwards by OUT,
const OUT = 61; // so the mentor's hair does not show at the edge
const CREEP = 0.01; // slow push-in while a shot holds, per second
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// The closing line is always filmed the same way: wide, still.
export const END = L('cta').start - 0.1;

type Cam = {cx: number; cy: number; z: number; nino: number; bertrand: number};
// A pupil whose head would be cut by the edge of the frame waits just outside it (as on a film set).
// The mentor never moves.
const HEAD = {nino: [85, 340], bertrand: [745, 1000]} as const;
const BODY = {nino: 425, bertrand: 648} as const; // inner edge, with the widest gesture
const framed = (c: {cx: number; cy: number; z: number}): Cam => {
	const a = c.cx - W0 / c.z / 2;
	const b = c.cx + W0 / c.z / 2;
	const cut = (id: 'nino' | 'bertrand') => HEAD[id][0] < a || HEAD[id][1] > b;
	return {...c, nino: cut('nino') ? Math.min(0, a - BODY.nino - 4) : 0, bertrand: cut('bertrand') ? Math.max(0, b - BODY.bertrand + 4) : 0};
};
const target = (s: Shot): Cam => {
	if (s.size === 'wide' || !s.on) return framed({cx: W0 / 2, cy: H0 / 2, z: 1});
	const seat = SEATS[s.on];
	const z = s.size === 'close' && seat.x !== W0 / 2 ? CLOSE_SIDE : ZOOM[s.size];
	const w = W0 / z;
	const h = H0 / z;
	const chin = seat.y + 110 * seat.s;
	if (s.size === 'close') {
		// side characters shift outwards so the neighbour does not show as half a face
		const out = Math.sign(seat.x - W0 / 2) * OUT;
		return framed({cx: seat.x + out, cy: chin - 612 / z + h / 2, z});
	}
	return framed({cx: clamp(seat.x, w / 2 - 50, W0 + 50 - w / 2), cy: chin - 440 / z + h / 2, z});
};

const at = (shots: Shot[], i: number, t: number): Cam => {
	const s = shots[i];
	const a = target(s);
	const dt = Math.max(0, t - s.t);
	const blow = typeof s.hit === 'number' ? s.hit : s.t;
	const hit = s.hit !== undefined && s.hit !== false && t >= blow ? Math.pow(1.12, 1 - theme.ease.out(clamp((t - blow) / 0.5, 0, 1))) : 1;
	const z = a.z * (1 + CREEP * Math.min(dt, 4)) * hit;
	if (!s.move || i === 0) return {...a, z};
	const from = at(shots, i - 1, s.t);
	const p = theme.ease.inOut(clamp(dt / s.move, 0, 1));
	const mix = (k: 'cx' | 'cy' | 'nino' | 'bertrand') => from[k] + (a[k] - from[k]) * p;
	return {cx: mix('cx'), cy: mix('cy'), nino: mix('nino'), bertrand: mix('bertrand'), z: from.z * Math.pow(z / from.z, p)}; // zoom in log space
};

export const viewAt = (shots: Shot[], t: number): View => {
	const list = [...shots].filter((s) => s.t < END).sort((a, b) => a.t - b.t);
	let i = -1;
	list.forEach((s, k) => {
		if (t >= s.t - 1e-6) i = k;
	});
	if (i < 0 || t >= END) return {x: 0, y: 0, w: W0, h: H0, push: {nino: 0, bertrand: 0}};
	const c = at(list, i, t);
	const w = W0 / c.z;
	const h = H0 / c.z;
	return {x: c.cx - w / 2, y: clamp(c.cy - h / 2, 0, H0 - h), w, h, push: {nino: c.nino, bertrand: c.bertrand}};
};
