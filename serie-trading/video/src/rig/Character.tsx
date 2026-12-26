import React from 'react';
import {theme} from '../theme';
import {Arm, Brow, Eye, HandShape, Mouth, Rest, Viseme} from './parts';
import {Pose} from './anim';

const INK = theme.color.ink;

// ---------- Emotions as numeric face fields (so they blend) ----------
export const EMO = {
	neutral: {bIn: 0, bOut: 0, bFur: 0, bAsym: 0, eOpen: 1, eLow: 0.12, smile: 0, rest: 'neutral'},
	listen: {bIn: 0.1, bOut: 0.05, bFur: 0, bAsym: 0, eOpen: 0.92, eLow: 0.18, smile: 0.15, rest: 'neutral'},
	happy: {bIn: 0.3, bOut: 0.45, bFur: 0, bAsym: 0, eOpen: 0.88, eLow: 0.5, smile: 0.8, rest: 'smile'},
	proud: {bIn: 0.1, bOut: 0.55, bFur: 0, bAsym: 0, eOpen: 0.8, eLow: 0.4, smile: 0.6, rest: 'grin'},
	smug: {bIn: -0.2, bOut: 0.2, bFur: 0.2, bAsym: 0.9, eOpen: 0.72, eLow: 0.35, smile: 0.4, rest: 'smirk'},
	stern: {bIn: -0.5, bOut: 0.25, bFur: 0.9, bAsym: 0, eOpen: 0.95, eLow: 0.3, smile: -0.2, rest: 'flat'},
	sceptic: {bIn: -0.1, bOut: 0.1, bFur: 0.3, bAsym: 1, eOpen: 0.78, eLow: 0.3, smile: -0.1, rest: 'flat'},
	worried: {bIn: 1, bOut: -0.3, bFur: 0.45, bAsym: 0, eOpen: 1, eLow: 0, smile: -0.5, rest: 'frown'},
	tense: {bIn: 0.7, bOut: 0.1, bFur: 0.3, bAsym: 0, eOpen: 1.05, eLow: 0.15, smile: 0, rest: 'grimace'},
	shock: {bIn: 1.1, bOut: 1.1, bFur: 0, bAsym: 0, eOpen: 1.3, eLow: 0, smile: -0.2, rest: 'o'},
	sad: {bIn: 0.9, bOut: -0.4, bFur: 0.2, bAsym: 0, eOpen: 0.7, eLow: 0.05, smile: -0.7, rest: 'frown'},
	deadpan: {bIn: 0, bOut: -0.1, bFur: 0, bAsym: 0, eOpen: 0.6, eLow: 0.2, smile: 0, rest: 'flat'},
} as const;
export type Emo = keyof typeof EMO;

// Arm poses (shoulder angle, elbow bend, wrist, hand). L = screen-left arm.
export const ARMS = {
	desk: {sh: 6, el: 64, wrist: -10, hand: 'rest'},
	deskFlat: {sh: 14, el: 78, wrist: 10, hand: 'flat'},
	cross: {sh: 4, el: 112, wrist: -20, hand: 'fist'},
	point: {sh: 40, el: -140, wrist: 0, hand: 'point'},
	open: {sh: 40, el: 175, wrist: 150, hand: 'open'},
	stop: {sh: 40, el: -140, wrist: 0, hand: 'open'},
	shrug: {sh: 10, el: -125, wrist: 20, hand: 'open'},
	phone: {sh: 10, el: 118, wrist: 160, hand: 'phone'},
	phoneUp: {sh: 22, el: 148, wrist: 170, hand: 'phone'},
	tap: {sh: 12, el: 128, wrist: 180, hand: 'point'},
	count1: {sh: 40, el: -140, wrist: 0, hand: 'one'},
	count2: {sh: 40, el: -140, wrist: 0, hand: 'two'},
	count3: {sh: 40, el: -140, wrist: 0, hand: 'three'},
	head: {sh: 40, el: -150, wrist: 0, hand: 'open'},
	chin: {sh: 22, el: 158, wrist: 20, hand: 'fist'},
	thumb: {sh: 30, el: 140, wrist: 180, hand: 'thumb'},
} as const;
export type ArmPose = keyof typeof ARMS;

export const arm = (side: 'l' | 'r', p: ArmPose) => {
	const a = ARMS[p];
	return {[side + 'Sh']: a.sh, [side + 'El']: a.el, [side + 'Wr']: a.wrist, [side + 'Hand']: a.hand} as Pose;
};

export const BASE_POSE: Pose = {
	...EMO.neutral,
	lookX: 0,
	lookY: 0,
	turn: 0,
	tilt: 0,
	headY: 0,
	bodyY: 0,
	lean: 0,
	sweat: 0,
	...arm('l', 'desk'),
	...arm('r', 'desk'),
};

export type Spec = {
	id: string;
	skin: string;
	skinShade: string;
	lip: string;
	iris: string;
	brow: string;
	browThick: number;
	sleeve: string;
	sleeveShade: string;
	cuff?: string;
	armWidth?: number;
	eyeGap?: number;
	backHair?: () => React.ReactNode;
	headShape: () => React.ReactNode;
	frontHair?: (turn: number) => React.ReactNode;
	ears: () => React.ReactNode;
	torso: () => React.ReactNode;
	face?: (turn: number) => React.ReactNode; // moustache, glasses... drawn above the mouth
	faceTop?: (turn: number) => React.ReactNode; // drawn above brows (glasses on forehead)
	noseY?: number;
	mouthY?: number;
};

type Props = {spec: Spec; pose: Pose; viseme: Viseme; blink: number; breath: number; layer: 'body' | 'arms'; hat?: React.ReactNode}; // hat: drawn on the head, follows it

// The frame of the body (chest and arms), for anything a character holds.
export const bodyFrame = (pose: Pose, breath: number) => `translate(0,${(pose.bodyY as number) + breath * 3}) rotate(${pose.lean} 0 360)`;

export const Character: React.FC<Props> = ({spec, pose, viseme, blink, breath, layer, hat}) => {
	const n = (k: string) => pose[k] as number;
	const turn = n('turn');
	const lean = n('lean');
	const bodyY = n('bodyY') + breath * 3;
	const fx = turn * 16; // face features slide toward the turn

	if (layer === 'arms') {
		const k = (pose.armK as number | undefined) ?? 1; // arms that stretch, for a load held above the head (episode 011)
		const common = {upper: 118 * k, fore: 108 * k, sleeve: spec.sleeve, sleeveShade: spec.sleeveShade, skin: spec.skin, cuff: spec.cuff, width: spec.armWidth ?? 46};
		return (
			<g transform={`translate(0,${bodyY}) rotate(${lean} 0 360)`}>
				<Arm side={-1} sx={-112} sy={178} sh={n('lSh')} el={n('lEl')} wrist={n('lWr')} hand={pose.lHand as HandShape} {...common} />
				<Arm side={1} sx={112} sy={178} sh={n('rSh')} el={n('rEl')} wrist={n('rWr')} hand={pose.rHand as HandShape} {...common} />
			</g>
		);
	}

	const open = Math.max(0, n('eOpen') * (1 - blink));
	const gap = spec.eyeGap ?? 44;
	const asym = n('bAsym');
	return (
		<g transform={`translate(0,${bodyY}) rotate(${lean} 0 360)`}>
			{spec.backHair ? <g transform={`translate(0,${n('headY')}) rotate(${n('tilt')} 0 110)`}>{spec.backHair()}</g> : null}
			{spec.torso()}
			<g transform={`translate(0,${n('headY')}) rotate(${n('tilt')} 0 110)`}>
				<g transform={`translate(${-turn * 6},0)`}>{spec.ears()}</g>
				{spec.headShape()}
				{/* cheek shade on the far side */}
				<g transform={`translate(${fx},0)`}>
					<g transform={`translate(${-gap},2)`}>
						<Eye side={-1} open={open} lower={n('eLow')} lookX={n('lookX')} lookY={n('lookY')} iris={spec.iris} skin={spec.skin} id={`${spec.id}-l`} seal={spec.id !== 'sacha'} />
					</g>
					<g transform={`translate(${gap},2)`}>
						<Eye side={1} open={open} lower={n('eLow')} lookX={n('lookX')} lookY={n('lookY')} iris={spec.iris} skin={spec.skin} id={`${spec.id}-r`} seal={spec.id !== 'sacha'} />
					</g>
					<g transform={`translate(${-gap},-40)`}>
						<Brow side={-1} inner={n('bIn')} outer={n('bOut')} furrow={n('bFur')} color={spec.brow} thick={spec.browThick} />
					</g>
					<g transform={`translate(${gap},-40)`}>
						<Brow side={1} inner={n('bIn') + asym * 0.6} outer={n('bOut') + asym * 0.9} furrow={n('bFur') * (1 - asym * 0.7)} color={spec.brow} thick={spec.browThick} />
					</g>
					{/* nose */}
					<path d={`M${-4 + turn * 6},${(spec.noseY ?? 34) - 12} q${10 + turn * 4},14 ${-2},${18} q-6,3 -12,0`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
					<g transform={`translate(${turn * 4},${spec.mouthY ?? 72})`}>
						<Mouth v={viseme} rest={pose.rest as Rest} smile={n('smile')} id={spec.id} lip={spec.skinShade} />
					</g>
					{spec.face ? spec.face(turn) : null}
					{/* cheeks blush when smiling */}
					<ellipse cx={-gap - 14} cy={48} rx={16} ry={9} fill="#E5786B" opacity={Math.max(0, n('smile')) * 0.35} />
					<ellipse cx={gap + 14} cy={48} rx={16} ry={9} fill="#E5786B" opacity={Math.max(0, n('smile')) * 0.35} />
				</g>
				{spec.frontHair ? spec.frontHair(turn) : null}
				{spec.faceTop ? <g transform={`translate(${fx},0)`}>{spec.faceTop(turn)}</g> : null}
				{hat}
				{n('sweat') > 0.01 ? (
					<path
						d="M96,-58 q10,18 0,26 q-10,-8 0,-26 Z"
						fill="#9FD3F5"
						stroke={INK}
						strokeWidth={3.5}
						opacity={n('sweat')}
						transform={`translate(0,${(1 - n('sweat')) * -10})`}
					/>
				) : null}
			</g>
		</g>
	);
};
