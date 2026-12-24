// What this episode adds to the scene (see serie/modele/Extra.tsx for the hooks): an investigation. Bertrand has a
// detective cap and a lamp; the suspect, a gold bar, sits on the desk; the room goes dark, then the light finds Nino.
import React from 'react';
import {L} from '../data/time';
import {Pose, lerp} from '../rig/anim';
import {CastId} from '../rig/cast';
import {reach, wristOf} from '../rig/reach';
import {DESK_Y, SEATS} from '../scene/Office';
import {END} from '../scene/camera';
import {C, E, ci} from '../ui/kit';
import {B} from './beats';
import {BAR, BarBeam, COP, Cord, DarkDesk, DarkRoom, Deerstalker, Lamp, Loupe, Stool, gripOf, lampAt} from './Props';
import {RoomBack, RoomFront, memory} from './Room';
import {GoldGuy, blinkOf} from './Suspect';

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

const lifted = (t: number) => ci(t, B.free - 0.5, B.free - 0.24, 0, 1, E.inOut) * (1 - ci(t, B.free + 0.34, B.free + 0.6, 0, 1, E.inOut));
const loupeK = (t: number) => (t >= B.loupe && t < L('l08').start ? ci(t, B.loupe, B.loupe + 0.2, 0, 1, E.back) : 0);

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	if (id === 'nino') {
		// the finger that accuses: folded arm, index to the right
		const k = ci(t, B.finger - 0.06, B.finger + 0.14, 0, 1, E.back) * (1 - ci(t, B.light, B.light + 0.2, 0, 1));
		if (k <= 0) return pose;
		const jab = ci(t, B.poke, B.poke + 0.08, 0, 1) * (1 - ci(t, B.poke + 0.08, B.poke + 0.3, 0, 1));
		return blend(pose, grip('r', 124 + jab * 14, 146, 0, 26), k, ['rHand', 'point']);
	}
	if (id !== 'bertrand') return pose;
	let out = pose;
	const l = lampAt(t);
	const seat = SEATS.bertrand;
	if (l.held) {
		const g = gripOf(l);
		out = blend(out, grip('l', (g.x - seat.x) / seat.s, (g.y - seat.y) / seat.s, l.a + 90, 30), 1, ['lHand', 'fist']);
	}
	// l02: a finger on the suspect, the fist goes up, and down on the desk
	const accuse = ci(t, B.him - 0.12, B.him + 0.04, 0, 1, E.back) * (1 - ci(t, B.fist - 0.02, B.fist + 0.1, 0, 1));
	if (accuse > 0) out = blend(out, grip('r', -70, 200, 180, 26), accuse, ['rHand', 'point']);
	const up = ci(t, B.fist, B.fist + 0.16, 0, 1, E.out) * (1 - ci(t, B.slam - 0.09, B.slam, 0, 1, E.exit));
	const down = t < B.light ? ci(t, B.slam - 0.09, B.slam, 0, 1, E.exit) : 0;
	if (down > 0) out = blend(out, grip('r', 64, 352, 180, 26), down, ['rHand', 'fist']);
	if (up > 0) out = blend(out, grip('r', 150, 120, 270, 26, -1), up, ['rHand', 'fist']);
	const lk = loupeK(t);
	if (lk > 0) out = blend(out, grip('r', 132, 104, 215, 30, -1), lk, ['rHand', 'fist']);
	const lift = lifted(t);
	if (lift > 0) out = blend(out, grip('r', 112, -52 - lift * 40, 270, 30), Math.min(1, lift * 1.6), ['rHand', 'fist']);
	return out;
};

export const Hat: React.FC<{id: CastId; t: number}> = ({id, t}) => {
	if (id !== 'bertrand' || t < B.dark) return null;
	const lk = loupeK(t);
	return (
		<g>
			<Deerstalker lift={lifted(t)} />
			{lk > 0 ? <Loupe k={lk} lookX={-0.6} blink={blinkOf(t, 0.4)} /> : null}
		</g>
	);
};

// Bertrand's own notebook, in his hand until the closing card.
export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = ({id, t, pose, layer}) => {
	if (id !== 'bertrand' || layer !== 'arms' || t < L('l16').start - 0.1 || t >= END) return null;
	const w = wristOf('r', pose);
	return (
		<g transform={`translate(${w.x + 2},${w.y - 58}) rotate(8)`}>
			<rect x={-40} y={-62} width={80} height={108} rx={8} fill="#8C5533" stroke={C.ink} strokeWidth={5} />
			<path d="M-26,-62 V46" stroke="#5E3620" strokeWidth={7} />
			<rect x={-12} y={-40} width={40} height={30} rx={4} fill="#F6EACB" stroke={C.ink} strokeWidth={3.5} />
			<path d="M40,-50 V34" stroke="#F6EACB" strokeWidth={4} />
		</g>
	);
};

// The gold bar on its stool. Once free it leaves in small hops, over the lamp and past Bertrand, on the side without captions.
const HOP = 0.25;
const barAt = (t: number) => {
	if (t >= B.slam && t < B.slam + 0.4) {
		const u = Math.min(1, (t - B.slam) / 0.24); // the desk shook
		return {x: BAR.x, y: -Math.sin(Math.PI * u) * 34, squash: u < 1 ? 0 : 0.6 * (1 - ci(t, B.slam + 0.24, B.slam + 0.4, 0, 1)), r: Math.sin(Math.PI * 2 * u) * 7};
	}
	if (t < B.go) return {x: BAR.x, y: 0, squash: 0, r: 0};
	const n = (t - B.go) / HOP;
	const u = n % 1;
	const down = Math.min(1, n / 2) * (DESK_Y - 42 - BAR.y);
	return {x: BAR.x + n * 122, y: down - Math.sin(Math.PI * u) * 66, // low enough to stay under his moustache
		 squash: u < 0.12 || u > 0.92 ? 0.8 : 0, r: 9 * Math.sin(Math.PI * u)};
};
const mindAt = (t: number) => {
	const l = lampAt(t);
	const blink = blinkOf(t, 1.3);
	if (l.target === 'bar') {
		const accused = t >= B.finger && t < B.light;
		return {lookX: accused ? -0.9 : 0.5, lookY: accused ? -0.1 : -0.8, worry: 1, sweat: 1, open: 1.1 * blink};
	}
	if (l.target === 'nino') return {lookX: -0.85, lookY: -0.2, worry: 0.3, open: blink}; // its turn to watch
	if (t < B.dark) return {lookX: t < B.ask ? 0 : -0.4, lookY: -0.3, worry: 0.8, open: blink};
	if (t < B.light2) return {lookX: -0.7, lookY: -0.5, smile: 0.7, open: blink};
	if (t < B.free) return {lookX: 0.6, lookY: -0.7, worry: 0.2, open: blink};
	return {lookX: 0.6, lookY: t < B.go ? -0.6 : -0.1, smile: 1, open: blink};
};

// The tables turn: the gold bar holds the lamp itself, stares at Nino, then at us.
const Cop: React.FC<{t: number}> = ({t}) => {
	const l = lampAt(t);
	const a = (l.a * Math.PI) / 180;
	const along = (d: number, off = 0) => ({x: l.x + Math.cos(a) * d - Math.sin(a) * off, y: l.y + Math.sin(a) * d + Math.cos(a) * off});
	const hands = [
		{from: {x: COP.x - 62, y: COP.y + 8}, to: along(54, -37), out: -36},
		{from: {x: COP.x + 60, y: COP.y + 8}, to: along(-24, -8), out: 22},
	];
	const lean = ci(t, B.twist + 0.12, B.twist + 0.4, 0, 1, E.back);
	const us = t >= B.twist + 0.68;
	return (
		<g>
			<Stool />
			<GoldGuy id="cop" x={COP.x} y={COP.y} s={COP.s} r={-4 * lean} worry={-0.95} browY={17} lookX={us ? -0.05 : -0.95} lookY={us ? 0 : -0.2} open={(us ? 0.78 : 0.95) * blinkOf(t, 0.2)} />
			{hands.map((h, i) => {
				const d = `M${h.from.x},${h.from.y} C${h.from.x + h.out},${h.from.y - 26} ${h.to.x + h.out},${h.to.y + 62} ${h.to.x},${h.to.y}`;
				return (
					<g key={i} fill="none" strokeLinecap="round">
						<path d={d} stroke={C.ink} strokeWidth={17} />
						<path d={d} stroke="#F4B820" strokeWidth={8} />
					</g>
				);
			})}
			<Cord t={t} layer="front" />
			<Lamp t={t} />
			{hands.map((h, i) => (
				<circle key={i} cx={h.to.x} cy={h.to.y} r={17} fill="#fff" stroke={C.ink} strokeWidth={5} />
			))}
		</g>
	);
};

export const Back: React.FC<{t: number}> = ({t}) => (
	<g>
		<DarkRoom t={t} />
		<Cord t={t} layer="back" />
		<RoomBack t={t} />
	</g>
);

export const Air: React.FC<{t: number}> = ({t}) => {
	if (memory(t)) return <RoomFront t={t} />;
	if (t >= END)
		return (
			<g>
				<Cord t={t} layer="front" />
				<Lamp t={t} />
			</g>
		);
	if (t >= B.twist)
		return (
			<g>
				<DarkDesk t={t} />
				<Cop t={t} />
			</g>
		);
	const b = barAt(t);
	const wake = t >= B.free && t < B.go ? Math.abs(Math.sin((t - B.free) * 11)) * 16 : 0;
	const bar = t < B.rule && b.x < 1240 ? <GoldGuy id="bar" x={b.x} y={BAR.y + b.y - wake} s={BAR.s} r={b.r} squash={b.squash} {...mindAt(t)} /> : null;
	return (
		<g>
			<DarkDesk t={t} />
			{t < B.rule ? <Stool /> : null}
			<BarBeam t={t} />
			{t < B.go ? bar : null}
			<Cord t={t} layer="front" />
			<Lamp t={t} />
			{t >= B.go ? bar : null}
		</g>
	);
};
