// What this episode adds to the scene (see serie/modele/Extra.tsx for the hooks): the sea behind Nino is a shower curtain, Bertrand takes his bath
// behind his desk, and at the end an enormous eye looks through the window.
import React from 'react';
import {L, VOICE_END} from '../data/time';
import {Pose, hash} from '../rig/anim';
import {Spec} from '../rig/Character';
import {BERTRAND, CastId} from '../rig/cast';
import {Hand} from '../rig/parts';
import {wristOf} from '../rig/reach';
import {DESK_Y, SEATS} from '../scene/Office';
import {viewAt} from '../scene/camera';
import {C, E, ci} from '../ui/kit';
import {handFrame} from './Bath';
import {B} from './beats';
import {SHOTS} from './camera';
import {BLINK, GiantEye} from './Soup';
import {BATHER, Brush, Cap, Duck, Plug, SURFER} from './Swim';

const INK = C.ink;
const ink = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
// the eye at the window: Bertrand, then Sacha who talks (like everybody), then us
const CTA = L('cta').start;
const eyeLook = (t: number) => {
	if (t < B.stare + 0.25) return {lookX: -0.75, lookY: 0};
	const down = 0.3 + 0.55 * ci(t, B.stare + 0.5, B.stare + 1.05, 0, 1, E.inOut);
	const him = ci(t, CTA + 0.3, CTA + 0.5, 0, 1, E.inOut), us = ci(t, VOICE_END + 0.3, VOICE_END + 0.5, 0, 1, E.inOut);
	const mix = (a: number, b: number, c: number) => (a + (b - a) * him) * (1 - us) + c * us;
	return {lookX: mix(-0.1, -0.92, 0), lookY: mix(down, 0.4, 0.05)};
};
const after = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015; // the first image of a shot
const push = (t: number) => viewAt(SHOTS, t).push; // a neighbour who leaves the frame takes his things with him

// ---- how full Bertrand's bath is: 1 = foam over the edge, 0 = nothing to see
const foam = (t: number) => 1 - ci(t, B.drain, B.oops + 0.1, 0, 1, E.inOut) + ci(t, B.big, B.press, 0, 1, E.inOut);
// he slides down into it when he sees the eye
const sink = (t: number) => (t < after(B.stare) ? 0 : 24 * ci(t, B.stare + 0.3, B.stare + 0.5, 0, 1, E.inOut) + 84 * ci(t, B.stare + 0.5, B.stare + 1.05, 0, 1, E.inOut));

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	const n = (k: string) => pose[k] as number;
	const jolt = t > B.lift ? 26 * Math.exp(-(t - B.lift) * 4.5) * Math.abs(Math.cos((t - B.lift) * 12)) : 0; // the office leaves the soup
	if (id === 'nino') {
		// on a wave: up, down, and never straight
		const ride = t < B.out + 0.5 ? 1 - ci(t, B.out, B.out + 0.5, 0, 1) : t > B.stand && t < after(B.rule) ? 1 : 0;
		if (ride > 0) return {...pose, bodyY: n('bodyY') + ride * (16 * Math.sin(t * 3.4) - 8), lean: n('lean') + ride * 7 * Math.sin(t * 2.5 + 0.6), tilt: n('tilt') - ride * 6 * Math.sin(t * 2.5 + 0.3), ...(t < after(B.zoom) ? {lWr: n('lWr') + 9 * Math.sin(t * 13)} : {})};
		// the water leaves: he goes down behind his desk
		if (t >= after(B.empties) && t < after(B.oops)) return {...pose, bodyY: 150 * ci(t, B.drain, B.empty, 0, 1, E.inOut), lean: 5 * Math.sin(t * 11) * ci(t, B.drain, B.drain + 0.3, 0, 1), tilt: 6 * Math.sin(t * 11 + 0.8)};
		if (t > B.lift) return {...pose, bodyY: n('bodyY') - jolt};
	}
	if (id === 'bertrand') {
		// in a bath the hands stay in the water, unless they hold something
		const wet = (side: 'l' | 'r'): Pose => {
			const deep = Math.max(0, Math.min(1, (wristOf(side, pose).y - 290) / 60));
			return deep > 0 ? {[side + 'El']: n(side + 'El') + 46 * deep} : {};
		};
		const drop = 34 * (1 - Math.min(1, foam(t))) * (t < after(B.big) ? 1 : 0.4);
		return {...pose, ...wet('l'), ...wet('r'), armK: 1 - (0.75 * sink(t)) / 108, bodyY: n('bodyY') + drop * (t < after(B.oops) ? 1 : 0.5) + sink(t) - jolt};
	}
	return pose;
};

export const outfit = (id: CastId): Spec | undefined => (id === 'nino' ? SURFER : id === 'bertrand' ? BATHER : undefined);
export const Hat: React.FC<{id: CastId; t: number}> = ({id}) => (id === 'bertrand' ? <Cap /> : null);
export const things = (t: number): {hop?: number; mug?: boolean} => ({mug: false, hop: t > B.lift ? 34 * Math.exp(-(t - B.lift) * 5) * Math.abs(Math.cos((t - B.lift) * 13)) : 0});

// ---- the curtain: a printed sea on a rail
const RAIL = 116, X0 = -52, X1 = 392;
const Curtain: React.FC<{t: number}> = ({t}) => {
	const known = ci(t, B.out + 0.1, B.out + 0.7, 0.16, 1); // from near, it is a sea; from far, one sees the folds
	const swell = 1 - ci(t, B.out - 0.1, B.out + 0.3, 0, 1);
	const y = 11 * Math.sin(t * 3.4 + 2.6) * swell, r = 3.4 * Math.sin(t * 2.5) * swell;
	const air = 5 * Math.sin(t * 1.3) + (t > B.what && t < B.minute ? 9 * Math.exp(-(t - B.what - 0.25) * 2.4) * Math.sin((t - B.what) * 13) * (t > B.what + 0.2 ? 1 : 0) : 0);
	const edge = `C${X1 + 12 + air},${RAIL + 160} ${X1 - 14 + air},${RAIL + 330} ${X1 + 6 + air * 1.4},${DESK_Y + 40}`;
	const rings = Array.from({length: 11}, (_, i) => X0 + 12 + i * 42);
	const topEdge = rings.map((x, i) => (i ? `Q${x - 21},${RAIL + 30} ${x},${RAIL + 14}` : `M${x},${RAIL + 14}`)).join(' ');
	const cloth = `${topEdge} L${X1},${RAIL + 16} ${edge} L${X0},${DESK_Y + 40} Z`;
	return (
		<g>
			<clipPath id="cloth">
				<path d={cloth} />
			</clipPath>
			<linearGradient id="print-sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#7CCDF2" />
				<stop offset="1" stopColor="#D8F3FC" />
			</linearGradient>
			<path d={cloth} fill="#fff" />
			<g clipPath="url(#cloth)">
				<g transform={`translate(0,${y}) rotate(${r} 205 420)`}>
					<rect x={X0 - 200} y={RAIL - 60} width={900} height={400} fill="url(#print-sky)" />
					{([[20, 236, 1.1], [300, 200, 1.3], [160, 176, 0.8], [378, 330, 0.9], [-30, 330, 1]] as const).map(([x, cy, s], i) => (
						<path key={i} d="M0,0 h74 a18,18 0 0 0 -4,-34 a24,24 0 0 0 -44,-5 a19,19 0 0 0 -28,18 a11,11 0 0 0 2,21 Z" transform={`translate(${x},${cy}) scale(${s})`} fill="#fff" />
					))}
					{([[92, 214, 1], [128, 238, 0.7], [336, 250, 0.9]] as const).map(([x, gy, s], i) => (
						<path key={i} d="M-24,-6 Q-12,-18 0,0 Q12,-18 24,-6" transform={`translate(${x},${gy}) scale(${s})`} fill="none" stroke="#33506B" strokeWidth={6} strokeLinecap="round" />
					))}
					<path d={`M${X0 - 200},402 Q-100,390 0,400 T200,400 T400,402 T700,398 V800 H${X0 - 200} Z`} fill="#2E9AD8" />
					<path d={`M${X0 - 200},470 Q-60,440 40,468 T240,464 T440,470 T700,466 V800 H${X0 - 200} Z`} fill="#1F82C4" />
					{[418, 446, 500, 548, 604, 650].map((wy, i) => (
						<path key={wy} d={`M${-40 + (i % 2) * 60},${wy} q20,-14 40,0 t40,0 M${200 + (i % 3) * 40},${wy + 8} q20,-14 40,0 t40,0`} fill="none" stroke="#9FE0F8" strokeWidth={6} strokeLinecap="round" />
					))}
				</g>
				{/* the folds */}
				{Array.from({length: 11}, (_, i) => {
					const x = X0 + 12 + i * 42 + air * (i / 11);
					return (
						<g key={i} opacity={known}>
							<path d={`M${x},${RAIL} C${x + 7},${RAIL + 200} ${x - 7},${RAIL + 380} ${x + 3},${DESK_Y + 40}`} fill="none" stroke="#0E3A5C" strokeWidth={13} opacity={0.17} />
							<path d={`M${x + 17},${RAIL} C${x + 23},${RAIL + 200} ${x + 11},${RAIL + 380} ${x + 20},${DESK_Y + 40}`} fill="none" stroke="#fff" strokeWidth={12} opacity={0.3} />
						</g>
					);
				})}
			</g>
			<path d={cloth} fill="none" {...ink} />
			<path d={`M${X0 - 40},${RAIL - 14} H${X1 + 26}`} stroke={INK} strokeWidth={19} strokeLinecap="round" />
			<path d={`M${X0 - 40},${RAIL - 14} H${X1 + 26}`} stroke="#D3DAE3" strokeWidth={10} strokeLinecap="round" />
			<circle cx={X1 + 32} cy={RAIL - 14} r={13} fill="#D3DAE3" {...ink} />
			{rings.map((x) => (
				<g key={x}>
					<circle cx={x} cy={RAIL + 1} r={15} fill="none" stroke={INK} strokeWidth={9} />
					<circle cx={x} cy={RAIL + 1} r={15} fill="none" stroke="#fff" strokeWidth={4} />
				</g>
			))}
		</g>
	);
};

export const Back: React.FC<{t: number}> = ({t}) => {
	const eye = t >= after(B.lift + 0.55);
	return (
		<g>
			<g transform={`translate(${push(t).nino},0)`}>
				<Curtain t={t} />
			</g>
			{/* spray, behind him: it crosses the picture from the right */}
			{t < B.zoom || (t > B.stand && t < B.rule)
				? Array.from({length: 11}, (_, i) => {
						const d = 0.95 + 0.4 * hash(i * 3.1), u = (t / d + hash(i * 7.7)) % 1;
						return <Drop key={i} x={440 - 580 * u} y={210 + 230 * hash(i * 2.3) - 150 * u * (1 - u) * 2 + 120 * u * u} s={1 + 0.8 * hash(i)} r={-70 - 40 * u} />;
					})
				: null}
			{eye ? (
				<GiantEye
					dx={-150 * ci(t, B.lift + 0.55, B.lift + 0.95, 1, 0, E.out)}
					{...eyeLook(t)}
					open={[BLINK, CTA + 2.9].some((b) => t > b && t < b + 0.15) ? 0.05 : t < B.stare ? 1 : 0.92}
				/>
			) : null}
		</g>
	);
};

// ---- the bath of the office (frame of Bertrand's seat): it stays still while he breathes
const RIM = 244;
const breathOf = (t: number) => Math.sin((t / 3.1) * Math.PI * 2 + 23) * 0.5 + 0.5;
const BUBBLES: [number, number, number][] = [[-150, 0, 21], [-120, -12, 27], [-86, -4, 24], [-54, -18, 29], [-18, -8, 26], [16, -20, 28], [50, -8, 25], [82, -20, 27], [114, -8, 24], [146, -14, 25], [172, 0, 19], [-102, -32, 18], [-34, -42, 17], [34, -44, 18], [98, -40, 17], [-68, -44, 13]];
const Tub: React.FC<{t: number}> = ({t}) => {
	const f = Math.min(1, foam(t)) + 0.9 * ci(t, B.stare + 0.3, B.stare + 1.05, 0, 1, E.inOut);
	const y0 = RIM + 12 + 52 * (1 - Math.min(1, f)) - 34 * Math.max(0, f - 1);
	const wob = (i: number) => 2.4 * Math.sin(t * 2.2 + i * 1.7);
	const squash = t > B.stare + 0.58 ? 0.34 * Math.exp(-(t - B.stare - 0.62) * 5) * Math.cos((t - B.stare - 0.62) * 17) : 0;
	return (
		<g>
			<clipPath id="tub-cut">
				<rect x={-400} y={-300} width={800} height={(DESK_Y - 14 - SEATS.bertrand.y) / SEATS.bertrand.s + 300} />
			</clipPath>
			<clipPath id="tub-foam">
				<rect x={-400} y={-300} width={800} height={RIM + 304} />
			</clipPath>
			<g clipPath="url(#tub-cut)">
				<g clipPath="url(#tub-foam)">
					{BUBBLES.map(([x, y, r], i) => (
						<circle key={i} cx={x} cy={y0 + y + wob(i)} r={r} fill="#fff" {...ink} />
					))}
					{BUBBLES.map(([x, y, r], i) => (
						<circle key={i} cx={x} cy={y0 + y + wob(i)} r={r - 1.5} fill="#fff" />
					))}
					<rect x={-170} y={y0} width={350} height={200} fill="#fff" />
					{BUBBLES.filter((_, i) => i % 2 === 0).map(([x, y, r], i) => (
						<path key={i} d={`M${x - r * 0.5},${y0 + y + wob(i * 2) - r * 0.2} a${r * 0.55},${r * 0.55} 0 0 1 ${r * 0.6},${-r * 0.4}`} stroke="#A8DCF2" strokeWidth={5} fill="none" strokeLinecap="round" />
					))}
				</g>
				<g transform={`translate(120,${Math.min(RIM - 8, y0 - 26) + 2 * Math.sin(t * 2.4)}) rotate(${-4 + 3 * Math.sin(t * 1.8)}) scale(${0.62 * (1 + squash * 0.5)},${0.62 * (1 - squash)})`}>
					<Duck x={0} y={0} lookX={t > B.stare ? 0.2 : -0.6} blink={t > B.stare + 0.58 && t < B.stare + 0.84 ? 1 : 0} />
				</g>
				<path d={`M-172,${RIM + 8} C-170,${RIM + 60} -160,${RIM + 110} -140,${RIM + 150} H160 C182,${RIM + 110} 190,${RIM + 60} 192,${RIM + 8} Z`} fill="#F7FAFB" {...ink} />
				<path d={`M120,${RIM + 12} C120,${RIM + 60} 112,${RIM + 110} 96,${RIM + 150} H160 C182,${RIM + 110} 190,${RIM + 60} 192,${RIM + 8} Z`} fill="#C7D8E2" opacity={0.75} />
				<path d={`M-140,${RIM + 36} C-136,${RIM + 66} -130,${RIM + 84} -122,${RIM + 98}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
				<rect x={-190} y={RIM - 12} width={400} height={29} rx={14.5} fill="#fff" {...ink} />
				<path d={`M-172,${RIM - 2} H60`} stroke="#DCE8EE" strokeWidth={6} strokeLinecap="round" />
			</g>
		</g>
	);
};

export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = ({id, t, pose, layer}) => {
	if (id !== 'bertrand' || layer !== 'arms') return null;
	const f = handFrame('r', pose);
	const plug = t >= after(B.oops) && t < after(B.pipe);
	const brush = !plug && f.y < 190; // the brush only when his hand is out of the water
	const swing = t < B.plug + 0.1 ? 3 * Math.sin(t * 5) : 17 * Math.sin((t - B.plug) * 7.5) * Math.exp(-(t - B.plug) * 1.1);
	return (
		<g>
			{brush ? (
				<g transform={`translate(${f.x},${f.y}) rotate(${f.r}) translate(0,30) rotate(180) scale(-1,1)`}>
					<Brush />
				</g>
			) : null}
			{plug ? (
				<g transform={`translate(${f.x},${f.y - 24})`}>
					<Plug swing={swing} />
				</g>
			) : null}
			{brush || plug ? (
				<g transform={`translate(${f.x},${f.y}) rotate(${f.r})`}>
					<Hand shape="fist" skin={BERTRAND.skin} side={1} />
				</g>
			) : null}
			<g transform={`rotate(${-(pose.lean as number)} 0 360) translate(0,${-((pose.bodyY as number) + breathOf(t) * 3)})`}>
				<Tub t={t} />
			</g>
		</g>
	);
};

const Drop: React.FC<{x: number; y: number; s: number; r?: number; o?: number}> = ({x, y, s, r = 0, o = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}>
		<path d="M0,-15 C4,-6 8.5,-2 8.5,4 A8.5,8.5 0 0 1 -8.5,4 C-8.5,-2 -4,-6 0,-15 Z" fill="#6FCBF2" {...ink} strokeWidth={3.6} />
		<path d="M-3.8,5 a4,4 0 0 0 3,3" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
	</g>
);

export const Air: React.FC<{t: number}> = ({t}) => {
	const s = SEATS.bertrand;
	return (
		<g>
			{/* bubbles over the bath */}
			{t > B.out - 0.1
				? [0, 1, 2, 3, 4].map((i) => {
						const u = (t * 0.33 + i * 0.21) % 1;
						const k = Math.min(1, foam(t)) * Math.sin(Math.PI * u);
						return <circle key={i} cx={s.x + push(t).bertrand + [-176, -146, 0, 142, 178][i] + 9 * Math.sin(t * 1.7 + i * 2)} cy={s.y + (i > 2 ? 130 : 230) - 300 * u} r={(9 + 5 * hash(i)) * (0.6 + 0.4 * u)} fill="#E8F8FE" fillOpacity={0.55} stroke="#6FB9D8" strokeWidth={4} opacity={k * (i === 2 ? 0 : 1)} />;
					})
				: null}
			{/* the plug leaves the water */}
			{t > B.plug - 0.02 && t < B.plug + 0.75
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const u = (t - B.plug - [0.05, 0, 0.09, 0.02, 0.13, 0.07][i]) / 0.6;
						if (u < 0.04 || u > 1) return null;
						return <Drop key={i} x={s.x + 182 + (i - 2.5) * (16 + 62 * u)} y={s.y + 118 - (110 + 30 * (i % 3)) * u + 330 * u * u} s={1.1 - 0.4 * u} r={(i - 2.5) * 22 * u} o={1 - u * u} />;
					})
				: null}
		</g>
	);
};
