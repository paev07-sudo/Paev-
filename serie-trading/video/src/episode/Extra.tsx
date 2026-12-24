// What this episode adds to the scene (see serie/modele/Extra.tsx for the hooks): the desk becomes a toll road.
// Bertrand drives, the mentor sits next to him like a driving instructor (his drawing does not change), Nino keeps the toll.
import React from 'react';
import {L} from '../data/time';
import {Pose, lerp} from '../rig/anim';
import {CastId} from '../rig/cast';
import {reach, wristOf} from '../rig/reach';
import {SEATS} from '../scene/Office';
import {E, ci} from '../ui/kit';
import {B} from './beats';
import {Barrier, BoothBack, Flying, Gatehouse, HAND_UP, HAND_X, TollCap, barY, holds} from './Booth';
import {Car, CarBack, Cup, RacingCap, Scarf, WHEEL, Wheel, carY, diveAt} from './Car';
import {onRoad, speedAt} from './motion';
import {RoadBack, RoadFront} from './Road';

// A hand that grips something: the wrist sits `back` px behind the point, along the direction the hand points to (degrees, 90 = down).
const grip = (side: 'l' | 'r', x: number, y: number, a: number, back = 26, bend: 1 | -1 = 1): Pose => {
	const r = (a * Math.PI) / 180;
	const p = reach(side, x - Math.cos(r) * back, y - Math.sin(r) * back, bend);
	const fa = p.sh - p.el;
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: side === 'l' ? a - 90 - fa : 90 - a - fa};
};
const near = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180; // same angle, the short way round
const blend = (pose: Pose, to: Pose, k: number, hand: [string, string]): Pose => {
	const out: Pose = {...pose};
	for (const [f, v] of Object.entries(to)) out[f] = lerp(pose[f] as number, f.endsWith('Wr') ? near(pose[f] as number, v as number) : (v as number), k);
	if (k > 0.5) out[hand[0]] = hand[1];
	return out;
};

// He wants the job: the toll keeper's cap instead of his own.
const hired = (t: number) => t >= B.job;
export const steer = (t: number) => Math.sin(t * 5.3) * 9 * Math.min(1, speedAt(t) / 4) - diveAt(t) * 14;

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	if (!onRoad(t)) return pose;
	if (id === 'nino') {
		// he pulls the shutter down himself: his hand is already up there when we see him
		const k = ci(t, B.mute - 0.3, B.mute - 0.06, 0, 1, E.inOut) * (1 - ci(t, B.shut, B.shut + 0.1, 0, 1));
		if (k <= 0) return pose;
		const seat = SEATS.nino;
		const wrist = holds(t) ? barY(t) + 34 : lerp(480, HAND_UP + 34, k); // straight up beside his face, then with the bar
		const bend = !holds(t) || wrist > seat.y + 178 * seat.s ? -1 : 1; // on the way down the elbow folds on the inside: outside, it would go through the wall
		return blend(pose, grip('r', (HAND_X - seat.x) / seat.s, (wrist - seat.y) / seat.s, 270, 0, bend), k, ['rHand', 'fist']);
	}
	// the two in the car move with it
	const out: Pose = {...pose, bodyY: (pose.bodyY as number) + carY(t) * 0.8, headY: (pose.headY as number) + diveAt(t) * 15, tilt: (pose.tilt as number) + Math.sin(t * 23) * 0.8 * Math.min(1, speedAt(t) / 6)};
	if (id !== 'bertrand' || hired(t)) return out;
	// hands on the wheel, unless the acting takes one away (hand other than `rest`)
	const s = steer(t) * 0.017;
	let p = out;
	for (const side of ['l', 'r'] as const) {
		if (pose[side + 'Hand'] !== 'rest') continue;
		const a = side === 'l' ? Math.PI + 0.62 + s : -0.62 + s;
		const x = WHEEL.x + Math.cos(a) * WHEEL.rx;
		const y = WHEEL.y + Math.sin(a) * WHEEL.ry;
		p = blend(p, grip(side, x, y, side === 'l' ? 292 : 248, 28), 1, [side + 'Hand', 'fist']);
	}
	return p;
};

export const Hat: React.FC<{id: CastId; t: number}> = ({id, t}) => {
	if (!onRoad(t)) return null;
	if (id === 'nino')
		return (
			<g>
				{/* the short sides of his hair, full under the cap (they are see-through in his usual haircut) */}
				<path d="M-101,-80 C-104,-56 -101,-34 -96,-16 C-90,-22 -82,-26 -78,-30 L-75,-82 Z M101,-80 C104,-56 101,-34 96,-16 C90,-22 82,-26 78,-30 L75,-82 Z" fill="#1D130E" />
				<TollCap y={6} />
			</g>
		);
	if (id !== 'bertrand') return null;
	if (hired(t)) return <TollCap s={1.02} y={10} />;
	return <RacingCap down={ci(t, B.goggles, B.goggles + 0.22, 0, 1, E.back) * (1 - ci(t, B.brake + 0.05, B.brake + 0.3, 0, 1, E.back))} />;
};

export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = ({id, t, pose, layer}) => {
	if (id !== 'bertrand') return null;
	if (onRoad(t)) {
		if (layer !== 'body') return null;
		return (
			<g>
				{hired(t) ? null : <Scarf t={t} />}
				<Wheel turn={steer(t)} />
			</g>
		);
	}
	// the cup, in his right hand, until he puts it away
	if (layer !== 'arms' || t >= B.cut || pose.rHand !== 'fist') return null;
	const w = wristOf('r', pose);
	return (
		<g transform={`translate(${w.x},${w.y - 84}) rotate(${10 + Math.sin(t * 9) * 3})`}>
			<Cup />
		</g>
	);
};

export const Back: React.FC<{t: number}> = ({t}) =>
	onRoad(t) ? (
		<g>
			<RoadBack t={t} />
			<BoothBack />
			<Barrier t={t} layer="back" />
			<CarBack t={t} />
		</g>
	) : null;

export const Air: React.FC<{t: number}> = ({t}) =>
	onRoad(t) ? (
		<g>
			<RoadFront />
			<Car t={t} />
			<Gatehouse t={t} />
			{t >= B.run && t < L('l13').start + 0.4 ? <Flying t={t} /> : null}
		</g>
	) : null;
