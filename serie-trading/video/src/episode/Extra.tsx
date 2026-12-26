// What this episode adds to the scene (see serie/modele/Extra.tsx for the hooks): Bertrand in his singlet lifts the same bar as the little one of
// the panel, at the same moment, falls behind his desk with it, and comes back to polish his head; the old lady holds the bar behind him.
import React from 'react';
import {Pose} from '../rig/anim';
import {Spec} from '../rig/Character';
import {CastId} from '../rig/cast';
import {Hand} from '../rig/parts';
import {reach} from '../rig/reach';
import {DESK_Y, SEATS} from '../scene/Office';
import {C, E, ci} from '../ui/kit';
import {Dust} from './Arena';
import {B} from './beats';
import {Barbell, Granny, GrannyFist, PANEL_BAR, SCENE_BAR, grip, lifter} from './Lifter';
import {S, barBody, hip, strain} from './motion';

const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
const after = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015; // the first image of a shot
const hand = (side: 'l' | 'r', x: number, y: number, h: string, wr = 0): Pose => {
	const p = reach(side, x, y, -1);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: h};
};

// the bar falls on him, then takes him down behind the desk
const fall = (t: number) => (t - B.drop) / 0.26;
const barAt = (t: number) => (t < B.drop ? barBody(t) : barBody(B.drop) + 330 * Math.min(1, fall(t)) ** 2);
const down = (t: number) => (t < B.drop ? 0 : 640 * Math.max(0, Math.min(1, (fall(t) - 0.52) / 0.48)) ** 1.6);
const tremble = (t: number) => (t > B.lock && t < B.drop ? Math.sin(t * 43) * (0.5 + 3 * strain(t)) : 0);

// the cloth goes left, right, left on his skull
const rub = (t: number) => Math.sin((t - B.japan) * 15);

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	if (id !== 'bertrand') return pose;
	const n = (k: string) => pose[k] as number;
	if (t < B.drop) {
		return {...pose, ...grip(barAt(t)), bodyY: n('bodyY') + (172 - hip(t)) * 0.9, lean: tremble(t) * 0.25, headY: n('headY') + tremble(t) * 0.6, sweat: ci(t, B.heavy - 0.1, B.heavy + 0.2, 0, 1)};
	}
	if (t < after(B.hush)) {
		const y = Math.min(1, fall(t));
		return {...pose, armK: 1, bodyY: down(t), headY: 0, tilt: 0, lean: 0, sweat: 1, ...hand('l', -205 + 40 * y, 90 + 60 * y, 'open'), ...hand('r', 205 - 40 * y, 90 + 60 * y, 'open')};
	}
	if (t < after(B.read)) {
		// his chin on the desk: he looks up at her
		return {...pose, bodyY: 214, lean: 0, sweat: 0.7, ...hand('l', -146, 166, 'fist'), ...hand('r', 146, 166, 'fist')};
	}
	if (t >= after(B.japan) && t < after(B.alone)) {
		const r = rub(t);
		return {...pose, bodyY: Math.abs(r) * 4, tilt: n('tilt') + r * 6, headY: n('headY') + 3 * Math.abs(r), ...hand('l', -152, 4 + 44 * r, 'fist'), ...hand('r', 152, 4 - 44 * r, 'fist')};
	}
	return pose;
};

// his sports clothes from the first image to the last one; the headband goes away before he polishes
const red = (t: number) => Math.round((t < B.drop + 0.3 ? strain(t) * 0.95 : t < B.read ? 0.35 : 0.08) * 20) / 20;
export const outfit = (id: CastId, t: number): Spec | undefined => (id === 'bertrand' ? lifter('bertrand', red(t), t < after(B.read)) : undefined);

export const Hat: React.FC<{id: CastId; t: number}> = () => null;

// a white towel: on his skull, then round his neck
const Towel: React.FC<{t: number; pose: Pose}> = ({t, pose}) => {
	const hy = pose.headY as number, tilt = pose.tilt as number;
	if (t >= after(B.japan) && t < after(B.alone)) {
		const r = rub(t), l = 4 + 44 * r - 31, k = 4 - 44 * r - 31;
		const top = -127 + hy;
		const d = `M-152,${l} C-146,${l - 62} -104,${top + 6 + tilt} ${r * 10},${top} C104,${top + 6 - tilt} 146,${k - 62} 152,${k}`;
		const ends = `M-152,${l} q${-10 + 12 * r},44 ${-4 + 16 * r},86 M152,${k} q${10 + 12 * r},44 ${4 + 16 * r},86`;
		return (
			<g fill="none" strokeLinecap="round" strokeLinejoin="round">
				<path d={ends} stroke={C.ink} strokeWidth={47} />
				<path d={ends} stroke="#fff" strokeWidth={37} />
				<path d={d} stroke={C.ink} strokeWidth={47} />
				<path d={d} stroke="#fff" strokeWidth={37} />
				<path d={d} stroke="#2F5FE3" strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={-r * 44} transform="translate(0,-9)" opacity={0.85} />
			</g>
		);
	}
	return (
		<g>
			{[-1, 1].map((k) => (
				<g key={k} transform={`scale(${k},1)`}>
					<path d="M42,142 C76,140 98,158 101,190 L104,322 L56,322 C60,266 58,214 34,172 Z" fill="#fff" {...ink} />
					<path d="M58,160 C74,172 78,196 79,226 L81,292" fill="none" stroke="#2F5FE3" strokeWidth={6} strokeDasharray="16 14" opacity={0.85} />
					<path d="M66,322 v12 M80,322 v12 M94,322 v12" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
				</g>
			))}
		</g>
	);
};

export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = ({id, t, pose, layer}) => {
	if (id !== 'bertrand' || layer !== 'body') return null;
	if (t < after(B.bang)) return <Barbell y={barAt(t)} {...SCENE_BAR} sag={3 + 4 * strain(t) + tremble(t) * 0.6 + (t > B.lock ? 6 * Math.exp(-(t - B.lock) * 4) * Math.cos((t - B.lock) * 26) : 0)} />;
	return t >= after(B.read) ? <Towel t={t} pose={pose} /> : null;
};

// the old lady behind him, while everybody holds their breath
const GS = 1.3;
export const Back: React.FC<{t: number}> = ({t}) => {
	if (t < after(B.hush) || t >= after(B.read)) return null;
	const x = 850, y = 694;
	const bar = 448; // px above her feet at scale 1, like in the panel
	return (
		<g>
			<Granny t={t} x={x} y={y} s={GS} hand={{x: 28, y: -bar}} behind />
			<g transform={`translate(${x + 14 * GS},${y}) scale(${GS * S})`}>
				<Barbell y={-bar / S} {...PANEL_BAR} sag={3} />
			</g>
			<GrannyFist x={x + 28 * GS} y={y - bar * GS} s={GS * 0.92} />
		</g>
	);
};

const Star: React.FC<{x: number; y: number; k: number; s: number}> = ({x, y, k, s}) =>
	k <= 0 || k >= 1 ? null : (
		<g transform={`translate(${x},${y}) rotate(${k * 70}) scale(${s * Math.sin(Math.PI * k)})`}>
			<path d="M0,-42 C4,-10 10,-4 42,0 C10,4 4,10 0,42 C-4,10 -10,4 -42,0 C-10,-4 -4,-10 0,-42 Z" fill="#fff" {...ink} />
		</g>
	);

export const Air: React.FC<{t: number}> = ({t}) => {
	const s = SEATS.bertrand;
	// his thumb, above the edge of the desk; then the wrist gives up, and the arm goes down
	const upK = ci(t, B.held - 0.02, B.held + 0.2, 0, 1, E.back) - ci(t, B.gone + 0.2, B.gone + 0.6, 0, 1, (x) => x * x);
	const limp = ci(t, B.gone, B.gone + 0.16, 0, 1, E.back);
	const shake = t > B.held + 0.2 && t < B.gone ? Math.sin(t * 34) * 2.4 : 0;
	const skin = lifter('x', 0.35).skin;
	return (
		<g>
			<clipPath id="overDesk">
				<rect x={600} y={0} width={600} height={DESK_Y - 12} />
			</clipPath>
			{upK > 0.001 ? (
				<g clipPath="url(#overDesk)">
					<g transform={`translate(${s.x + 76 + shake},${DESK_Y + 90 - 226 * upK}) rotate(${limp * 7} 0 200)`}>
						<path d="M0,0 V240" stroke={C.ink} strokeWidth={66} strokeLinecap="round" />
						<path d="M0,0 V240" stroke={skin} strokeWidth={56} strokeLinecap="round" />
						<path d="M17,40 V240" stroke={lifter('x', 0.35).skinShade} strokeWidth={14} opacity={0.5} />
						<rect x={-35} y={62} width={70} height={34} rx={11} fill="#fff" {...ink} />
						{t < B.gone ? (
							<g transform="translate(0,-2)">
								{/* outline first, then the skin: one single shape */}
								<g fill={C.ink} stroke={C.ink} strokeWidth={10} strokeLinejoin="round">
									<rect x={-37} y={-34} width={74} height={66} rx={25} />
									<rect x={-33} y={-88} width={31} height={78} rx={15.5} transform="rotate(-7 -18 -20)" />
								</g>
								<g fill={skin}>
									<rect x={-37} y={-34} width={74} height={66} rx={25} />
									<rect x={-33} y={-88} width={31} height={78} rx={15.5} transform="rotate(-7 -18 -20)" />
								</g>
								<path d="M4,-14 H33 M2,1 H35 M4,16 H32" stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
								<path d="M-30,-78 q6,-6 13,-2" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6} />
							</g>
						) : (
							<g transform={`translate(4,-6) rotate(${-28 - 26 * limp}) scale(1.5)`}>
								<Hand shape="rest" skin={skin} side={1} />
							</g>
						)}
					</g>
				</g>
			) : null}
			<Dust t={t} at={B.bang - 0.02} x={s.x} y={DESK_Y - 26} s={1.25} color="#F1E6D2" />
			<Star x={s.x - 34} y={s.y - 104 * s.s} k={(t - B.shine) / 0.7} s={0.95} />
		</g>
	);
};

// nothing on his side of the desk: he needs the room; the rest jumps when the bar lands
export const things = (t: number): {hop?: number; mug?: boolean} => {
	const u = t - B.bang;
	return {mug: false, hop: u < 0 ? 0 : 40 * Math.exp(-u * 5.5) * Math.abs(Math.cos(u * 13))};
};
