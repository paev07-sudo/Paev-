// What this episode adds to the scene (see serie/modele/Extra.tsx for the hooks): the blows from downstairs make the things on the desk jump,
// then the gold comes through the desk and stands on the broken boards, between the mentor and Bertrand.
import React from 'react';
import {Pose, hash} from '../rig/anim';
import {CastId} from '../rig/cast';
import {wristOf} from '../rig/reach';
import {DESK_Y} from '../scene/Office';
import {END} from '../scene/camera';
import {C, E, ci} from '../ui/kit';
import {B} from './beats';
import {jag} from './Flat';
import {FEET, GLOVES, GoldGuy, blinkOf, mixGloves} from './Guy';
import {HOLE, flight, jolt} from './motion';

const S = 0.64;
const TOP = DESK_Y - 14; // top of the desk
export const GRAB = B.hello - 0.5; // Bertrand takes his mug

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	if (id === 'sacha') return pose;
	// the two others jump on their chairs at each blow; the third one lifts them
	const j = jolt(t);
	return j > 0.2 ? {...pose, bodyY: (pose.bodyY as number) - j * 0.55} : pose;
};
export const Hat: React.FC<{id: CastId; t: number}> = () => null;
export const Back: React.FC<{t: number}> = () => null;

// The things on the desk (scene/Office.tsx): how high they jump, and whether the mug is still there.
export const things = (t: number) => ({hop: jolt(t), mug: t < GRAB || t >= END});

// his mug (same drawing as on the desk), its handle in his fist
export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = ({id, t, pose, layer}) => {
	if (id !== 'bertrand' || layer !== 'arms' || t < GRAB || t >= END) return null;
	const w = wristOf('r', pose);
	const wave = (k: number) => Math.sin(t * 3 + k) * 3;
	return (
		<g transform={`translate(${w.x - 34},${w.y - 16}) rotate(${-3 + Math.sin(t * 4.2) * 1.5})`}>
			<path d="M22,-38 q18,0 18,14 q0,14 -18,14" fill="none" stroke={C.ink} strokeWidth={5} />
			<rect x={-24} y={-54} width={48} height={57} rx={7} fill="#FFFFFF" stroke={C.ink} strokeWidth={5} />
			<ellipse cx={0} cy={-51} rx={19} ry={4.5} fill="#6B3F1D" />
			<path d={`M-10,-66 q${6 + wave(0)},-9 0,-18 M7,-66 q${6 + wave(1)},-9 0,-18`} stroke={C.ink} strokeWidth={3.5} fill="none" opacity={0.45} strokeLinecap="round" />
		</g>
	);
};

const BOARD = {fill: '#DDB283', stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round'} as const;
const DARK = {fill: '#B98A58', stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round'} as const;

// the boards that fly away
const Flying: React.FC<{t: number}> = ({t}) => {
	const u = t - B.crash - 0.05;
	if (u < 0 || u > 1.5) return null;
	return (
		<g>
			{Array.from({length: 13}, (_, i) => {
				const a = (i - 6) / 6;
				const v = 0.6 + hash(i * 4.1);
				const x = HOLE + a * 40 + a * 560 * v * u;
				const y = TOP - (620 + 420 * hash(i * 9.7)) * u + 1500 * u * u;
				const w = 34 + 46 * hash(i * 2.3);
				return y > 860 ? null : <path key={i} transform={`translate(${x},${y}) rotate(${i * 41 + u * 640 * (a || 0.4)})`} d={`M${-w / 2},-8 L${w / 2 - 9},-9 L${w / 2},-1 L${w / 2 - 6},9 L${-w / 2 + 7},8 Z`} {...(i % 3 ? BOARD : DARK)} />;
			})}
			{Array.from({length: 9}, (_, i) => {
				const a = (i - 4) / 4;
				const r = (26 + 30 * hash(i * 3.3)) * (0.5 + E.out(Math.min(1, u / 0.7)));
				return <circle key={i} cx={HOLE + a * (70 + 190 * E.out(Math.min(1, u / 0.9)))} cy={TOP - 10 - 70 * (1 - a * a) * E.out(Math.min(1, u / 0.7))} r={r} fill="#EFE6D6" opacity={0.85 * ci(u, 0.15, 0.95, 1, 0)} />;
			})}
		</g>
	);
};

// dust that comes out of the desk when he only bumps into it
const Puffs: React.FC<{t: number; at: number}> = ({t, at}) => {
	const u = t - at;
	if (u < 0 || u > 0.5) return null;
	return (
		<g opacity={0.8 * ci(u, 0.1, 0.5, 1, 0)}>
			{[-250, -110, 40, 190, 330].map((dx, i) => (
				<circle key={dx} cx={540 + dx} cy={TOP - 4 - 30 * E.out(u / 0.5) * (0.7 + hash(i))} r={9 + 15 * E.out(u / 0.5)} fill="#EFE6D6" />
			))}
		</g>
	);
};

const Upstairs: React.FC<{t: number}> = ({t}) => {
	const y = flight(t);
	const u = t - B.crash;
	const landed = t >= B.land;
	const squash = landed ? 1.3 * Math.exp(-(t - B.land) * 7) * Math.cos((t - B.land) * 17) : u < 0.3 ? -0.7 : 0;
	const k = ci(t, B.cup + 0.1, B.cup + 0.36, 0, 1, E.back);
	const mind =
		t < B.land ? {lookX: 0, lookY: -0.5, mouth: 'o' as const}
		: t < B.land + 0.45 ? {lookX: 0, lookY: 0.1, mouth: 'none' as const}
		: t < B.turn ? {lookX: -0.85, lookY: -0.55, mouth: 'none' as const} // the mentor explains
		: t < B.hello ? {lookX: 0, lookY: 0.75, mouth: 'none' as const} // his new floor
		: t < B.cup ? {lookX: 0.9, lookY: -0.6, mouth: 'none' as const} // Bertrand
		: t < B.smile - 0.42 ? {lookX: 0.95, lookY: 0, mouth: 'none' as const} // the mug
		: {lookX: 0, lookY: 0, mouth: t >= B.smile ? ('smile' as const) : ('none' as const)}; // us
	const smile = ci(t, B.smile, B.smile + 0.18, 0, 1);
	return (
		<g>
			<defs>
				<clipPath id="out">
					<path d={`M-600,-400 H1680 V${TOP + 6} H-600 Z ` + jag(HOLE, TOP, 134, 50)} />
				</clipPath>
			</defs>
			{/* the hole through the desk */}
			<path d={jag(HOLE, TOP - 2, 140, 62)} fill="#5B4632" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
			<path d={jag(HOLE, TOP + 2, 134, 46)} fill="#FFF3CB" />
			<path d={`M${HOLE + 6},830 V${Math.min(TOP + 30, y + FEET * S)}`} stroke={C.ink} strokeWidth={17} />
			<path d={`M${HOLE + 6},830 V${Math.min(TOP + 30, y + FEET * S)}`} stroke="#F4B820" strokeWidth={9} />
			{/* boards that stand up around it: behind him */}
			<path d={`M${HOLE - 104},${TOP + 4} L${HOLE - 74},${TOP - 58} L${HOLE - 48},${TOP - 46} L${HOLE - 58},${TOP + 6} Z`} {...DARK} />
			<path d={`M${HOLE + 104},${TOP + 4} L${HOLE + 82},${TOP - 52} L${HOLE + 54},${TOP - 40} L${HOLE + 60},${TOP + 6} Z`} {...DARK} />
			<g clipPath={u < 0.3 ? 'url(#out)' : undefined}>
				<GoldGuy
					id="up"
					t={t}
					x={HOLE}
					y={y}
					s={S}
					r={landed ? Math.sin((t - B.land) * 9) * 5 * Math.exp(-(t - B.land) * 5) : ci(u, 0.03, 0.34, 0, 360, (v) => v)}
					squash={squash}
					open={landed ? blinkOf(t, 2) * (t < B.land + 0.2 ? 0.2 : 1) : 1}
					helmet={1}
					smile={Math.max(smile, t >= B.land + 0.45 && t < B.turn ? 0.35 : 0)}
					gloves={landed ? mixGloves(GLOVES.hips, GLOVES.greet, k) : GLOVES.up}
					{...mind}
				/>
			</g>
			{/* the heap of broken boards he stands on: in front of his feet */}
			<path d={`M${HOLE - 112},${TOP + 6} L${HOLE - 98},${TOP - 24} L${HOLE + 32},${TOP - 40} L${HOLE + 44},${TOP - 20} L${HOLE - 20},${TOP + 8} Z`} {...BOARD} />
			<path d={`M${HOLE + 110},${TOP + 6} L${HOLE + 96},${TOP - 30} L${HOLE - 28},${TOP - 22} L${HOLE - 38},${TOP - 4} L${HOLE + 16},${TOP + 8} Z`} {...BOARD} />
			<path d={`M${HOLE - 80},${TOP - 10} l34,-6 M${HOLE + 20},${TOP - 12} l46,-4 M${HOLE - 8},${TOP - 2} l28,2`} stroke={C.ink} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
		</g>
	);
};

export const Air: React.FC<{t: number}> = ({t}) => (
	<g>
		<Puffs t={t} at={B.boom1} />
		<Puffs t={t} at={B.boom2} />
		{t >= B.crash + 0.03 && t < END ? <Upstairs t={t} /> : null}
		<Flying t={t} />
	</g>
);
