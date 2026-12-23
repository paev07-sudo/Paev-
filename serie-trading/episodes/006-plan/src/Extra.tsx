// What this episode adds to the scene. The scene calls four hooks: `live` (last word on a pose), `Hat` (drawn on a head),
// `Held` (in the hands, in the frame of the body) and `Air` (over everybody). An episode without props keeps the empty
// ones of serie/modele/Extra.tsx.
// Here: Bertrand juggles the three markets, the gold bar comes back on his head, then he finds another market.
import React from 'react';
import {L} from '../data/time';
import {Pose, lerp} from '../rig/anim';
import {CastId} from '../rig/cast';
import {reach, wristOf} from '../rig/reach';
import {END} from '../scene/camera';
import {C, E, ci} from '../ui/kit';
import {B} from './beats';
import {Ring, handAt, phaseAt, pieceAt} from './juggle';
import {MARKETS, Market, Piece} from '../ui/markets';
import {Cane, SantaHat, Snow} from './Noel';

const RING: Ring = {cx: -12, low: 200, rx: 176, h: 372}; // around the head, low enough for the medium shot
const PALM = 82; // the wrist is that far under a piece
const SIZE = 0.43;
const SKULL = -133; // height of a bar that touches the top of the head
const LAND = B.bonk - 0.03; // on the head for three frames, long enough to be seen
const LEAVE = B.bonk + 0.06;

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	if (id !== 'bertrand' || t >= B.bonk + 0.2) return pose;
	const k = ci(t, B.bonk, B.bonk + 0.2, 1, 0);
	const ph = phaseAt(t);
	const out: Pose = {...pose};
	for (const side of ['l', 'r'] as const) {
		const h = handAt(RING, side, ph);
		const a = reach(side, h.x, h.y + PALM);
		out[side + 'Sh'] = lerp(pose[side + 'Sh'] as number, a.sh, k);
		out[side + 'El'] = lerp(pose[side + 'El'] as number, a.el, k);
		out[side + 'Wr'] = lerp(pose[side + 'Wr'] as number, a.up, k);
		if (k > 0.5) out[side + 'Hand'] = 'open';
	}
	// `follow` (0..1, set in acting.ts): the eyes stay on the pieces, and go with the bar when it is thrown too high
	const f = pose.follow as number;
	const high = ci(t, B.up, B.up + 0.16, 0, 1);
	out.lookX = lerp(pose.lookX as number, lerp(Math.sin(ph * Math.PI * 6) * 0.55, 0.25, high), f);
	out.lookY = lerp(pose.lookY as number, -0.85, f);
	out.tilt = (pose.tilt as number) + Math.sin(ph * Math.PI * 2) * 3;
	out.lean = (pose.lean as number) + Math.sin(ph * Math.PI * 2 + 1) * 1.6;
	return out;
};

// The bar after B.up: straight out of the frame, then back on the head, one hop, and down behind the desk.
const lost = (t: number, head: number) => {
	if (t < B.up + 0.4) {
		const u = (t - B.up) / 0.4;
		return {x: RING.cx + RING.rx - 20 * u, y: RING.low - 640 * u, r: 17 + 60 * u, squash: 0};
	}
	if (t < LAND) {
		const u = Math.max(0, 1 - (LAND - t) / 0.24);
		return {x: 10 - 6 * (1 - u), y: SKULL - 460 * (1 - u * u), r: -24 + 24 * u, squash: 0};
	}
	if (t < LEAVE) return {x: 10, y: SKULL + Math.max(0, head), r: 0, squash: 1};
	const u = (t - LEAVE) / 0.58;
	return {x: 10 - 210 * u, y: SKULL + -300 * u * (1 - u) * 1.6 + 620 * u * u * u, r: -210 * u, squash: 0};
};

export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = ({id, t, pose, layer}) => {
	if (id !== 'bertrand' || layer !== 'arms') return null;
	if (t < B.bonk + 0.62) {
		return (
			<g>
				{MARKETS.map((m: Market) => {
					if (m === 'gold' && t >= B.up) {
						const p = lost(t, pose.headY as number);
						return <Piece key={m} m={m} x={p.x} y={p.y} r={p.r} s={SIZE * 1.12} squash={p.squash} />;
					}
					// nobody holds the two others any more: they fall from where they are
					const p = pieceAt(RING, m, phaseAt(Math.min(t, B.bonk)));
					const u = Math.max(0, t - B.bonk) / 0.45;
					return <Piece key={m} m={m} x={p.x * (1 + 0.12 * u)} y={p.y + 640 * u * u} r={p.r + 90 * u * (m === 'btc' ? 1 : -1)} s={SIZE} />;
				})}
			</g>
		);
	}
	if (t >= B.snow && t < END) {
		const w = wristOf('l', pose);
		return (
			<g transform={`translate(${w.x},${w.y - 30}) rotate(${-14 + Math.sin(t * 7) * 6})`}>
				<Cane />
			</g>
		);
	}
	return null;
};

const Star: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M0,-20 L6,-6 L20,-5 L9,5 L13,19 L0,11 L-13,19 L-9,5 L-20,-5 L-6,-6 Z" fill={C.capActive} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
);

export const Hat: React.FC<{id: CastId; t: number}> = ({id, t}) => {
	if (id !== 'bertrand') return null;
	if (t >= B.snow) return <SantaHat sway={Math.sin(t * 3.4) * 6} />;
	if (t < B.bonk) return null;
	// the bump, then two strips on it: he keeps them until the hat
	const k = ci(t, B.bonk + 0.06, B.bonk + 0.34, 0, 1, E.back);
	const cared = t > L('l07').start;
	const spin = (t - B.bonk) * 5.2;
	const stars = ci(t, B.bonk + 0.04, B.bonk + 0.18, 0, 1) * (cared ? 0 : 1);
	const dizzy = [0, 1, 2, 3].map((i) => {
		const a = spin + (i * Math.PI) / 2;
		return {x: Math.cos(a) * 122, y: -148 + Math.sin(a) * 26, s: (0.9 + Math.sin(a) * 0.25) * stars, front: Math.sin(a) > 0};
	});
	return (
		<g>
			{dizzy.filter((d) => !d.front && d.s > 0).map((d, i) => <Star key={'b' + i} {...d} />)}
			<g transform={`translate(8,-108) scale(${0.6 + 0.4 * k},${k})`}>
				<path d="M-36,4 C-34,-54 34,-54 36,4" fill="#EE8E78" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
				<path d="M-14,-28 q8,-10 20,-8" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
				{cared ? (
					<g transform="translate(0,-17)">
						<rect x={-28} y={-8} width={56} height={16} rx={7} fill="#F2D3A6" stroke={C.ink} strokeWidth={4} transform="rotate(32)" />
						<rect x={-28} y={-8} width={56} height={16} rx={7} fill="#F2D3A6" stroke={C.ink} strokeWidth={4} transform="rotate(-32)" />
					</g>
				) : null}
			</g>
			{dizzy.filter((d) => d.front && d.s > 0).map((d, i) => <Star key={'f' + i} {...d} />)}
		</g>
	);
};

export const Air: React.FC<{t: number}> = ({t}) => (t >= B.snow && t < END ? <Snow t={t} from={B.snow} x={-60} y={0} w={1240} h={820} n={58} size={0.9} /> : null);
