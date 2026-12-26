// Episode 010: the characters in full, small, for the escalator. Head, chest and arms are the rig of the series; the legs are two bones each.
import React from 'react';
import {Pose} from '../rig/anim';
import {BASE_POSE, Character, EMO, Emo, Spec} from '../rig/Character';
import {Viseme} from '../rig/parts';
import {BERTRAND, NINO} from '../rig/cast';
import {C} from '../ui/kit';
import {SX, SY} from './motion';

export type Foot = {x: number; y: number; r: number}; // the sole, in px from the middle of the step he is on; r: toes up (degrees)
type Look = {leg: string; shade: string; shoe: string; sole: string; waist: number};
export const LOOKS: Record<'nino' | 'bertrand', Look> = {
	bertrand: {leg: '#454C5E', shade: '#343A49', shoe: '#6B3F1D', sole: '#2E1B0D', waist: 150},
	nino: {leg: '#3E6FA8', shade: '#2F5684', shoe: '#FFFFFF', sole: '#D5DAE1', waist: 138},
};
const SPECS: Record<'nino' | 'bertrand', Spec> = {nino: {...NINO, id: 'nino2'}, bertrand: {...BERTRAND, id: 'bertrand2'}};

const THIGH = 78, SHIN = 78, ANKLE = 15;
const Leg: React.FC<{hx: number; hy: number; foot: Foot; face: 1 | -1; look: Look; far?: boolean}> = ({hx, hy, foot, face, look, far}) => {
	const dx = foot.x - hx, dy = foot.y - ANKLE - hy;
	const d = Math.min(THIGH + SHIN - 1, Math.max(24, Math.hypot(dx, dy)));
	const a = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
	const base = Math.atan2(dy, dx);
	const k = base - face * a; // the knee bends the way he faces
	const kx = hx + Math.cos(k) * THIGH, ky = hy + Math.sin(k) * THIGH;
	const ax = hx + Math.cos(base) * d, ay = hy + Math.sin(base) * d;
	const line = `M${hx},${hy} L${kx},${ky} L${ax},${ay}`;
	return (
		<g>
			<g transform={`translate(${ax},${ay}) scale(${face},1) rotate(${-foot.r})`}>
				<path d="M-14,-8 L9,-8 C14,1 34,0 37,10 L37,16 L-15,16 Z" fill={look.shoe} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
				<path d="M-15,16 L37,16" stroke={look.sole} strokeWidth={5} strokeLinecap="round" />
			</g>
			<path d={line} fill="none" stroke={C.ink} strokeWidth={33} strokeLinecap="round" strokeLinejoin="round" />
			<path d={line} fill="none" stroke={far ? look.shade : look.leg} strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" />
		</g>
	);
};

export type MiniProps = {
	id: 'nino' | 'bertrand';
	x: number;
	y: number; // the step he is on
	hip: number; // height of his hips above it
	face: 1 | -1;
	feet: [Foot, Foot]; // far, near
	emo?: Emo;
	pose?: Pose;
	viseme?: Viseme;
	blink?: number;
	r?: number; // turns the whole body round the hips
	s?: number;
	spec?: Spec;
};
const S = 0.47;
export const Mini: React.FC<MiniProps> = ({id, x, y, hip, face, feet, emo = 'neutral', pose = {}, viseme = 'X', blink = 0, r = 0, s = 1, spec = SPECS[id]}) => {
	const look = LOOKS[id];
	const p: Pose = {...BASE_POSE, ...EMO[emo], ...pose};
	const w = look.waist;
	return (
		<g transform={`translate(${x},${y}) scale(${s}) rotate(${r} 0 ${-hip})`} filter="url(#edge)">
			<Leg hx={-13 * face} hy={-hip} foot={feet[0]} face={face} look={look} far />
			<Leg hx={13 * face} hy={-hip} foot={feet[1]} face={face} look={look} />
			<g transform={`translate(0,${-hip}) scale(${S}) translate(0,-404)`}>
				<path d={`M${-w + 6},350 L${w - 6},350 L${w - 34},436 Q0,462 ${-w + 34},436 Z`} fill={look.leg} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
				<clipPath id={`waist-${id}`}>
					<rect x={-400} y={-500} width={800} height={884} />
				</clipPath>
				<g clipPath={`url(#waist-${id})`}>
					<Character spec={spec} pose={p} viseme={viseme} blink={blink} breath={0} layer="body" />
				</g>
				<Character spec={spec} pose={p} viseme={viseme} blink={blink} breath={0} layer="arms" />
			</g>
		</g>
	);
};

// ---- how he runs down: a foot is planted on a step of the belt, he passes over it, then it swings two steps lower.
// `s` = where he is on the belt (it goes down while he runs), `q` = the parity of the steps of this foot
const smooth = (x: number) => x * x * (3 - 2 * x);
export const stride = (q: 0 | 1, s: number): Foot => {
	const k = q + 2 * Math.round((s - q) / 2);
	const d = s - k; // 1 .. -1
	if (Math.abs(d) <= 0.5) return {x: (k - s) * SX, y: -(k - s) * SY, r: d > 0 ? 16 * (d * 2) ** 4 : -30 * (-d * 2) ** 3};
	const w = d < 0 ? -d - 0.5 : 1.5 - d; // 0 .. 1 in the air
	const from = d < 0 ? k : k + 2;
	const f = from - 2 * smooth(w);
	const lift = 62 * Math.sin(Math.PI * w ** 0.8);
	return {x: (f - s) * SX, y: -(f - s) * SY - lift, r: w < 0.35 ? -30 - 34 * (w / 0.35) : w < 0.8 ? -64 + 70 * ((w - 0.35) / 0.45) : 6 + 10 * ((w - 0.8) / 0.2)};
};
export const blend = (a: Foot, b: Foot, k: number): Foot => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: a.r + (b.r - a.r) * k});

// ---- the granny behind her newspaper: she stands still, and overtakes him
export const Granny: React.FC<{t: number; x: number; y: number; s?: number; flip?: boolean}> = ({t, x, y, s = 1, flip}) => {
	const sway = Math.sin(t * 2.1) * 1.2;
	const ink = {stroke: C.ink, strokeWidth: 4.5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} filter="url(#edge)">
			<path d="M-20,-14 L-20,-78 M16,-14 L16,-78" stroke={C.ink} strokeWidth={21} />
			<path d="M-20,-14 L-20,-78 M16,-14 L16,-78" stroke="#D9B79A" strokeWidth={14} />
			<path d="M-32,-14 h20 q16,2 17,14 h-37 Z M4,-14 h20 q16,2 17,14 h-37 Z" fill="#3A2A20" {...ink} />
			<path d="M-46,-178 L46,-178 L58,-62 Q0,-50 -58,-62 Z" fill="#7C5AA6" {...ink} />
			<path d="M-52,-262 Q0,-284 52,-262 L56,-150 L-56,-150 Z" fill="#8F6CBB" {...ink} />
			{/* the bun, above the paper */}
			<g transform={`translate(0,${sway * 0.4})`}>
				<circle cx={0} cy={-300} r={44} fill="#EFC6A8" {...ink} />
				<path d="M-47,-296 C-52,-352 52,-352 47,-296 C30,-318 -30,-318 -47,-296 Z" fill="#D9DCE2" {...ink} />
				<circle cx={0} cy={-352} r={21} fill="#D9DCE2" {...ink} />
				<path d="M-10,-358 q10,-9 20,0" fill="none" stroke="#A9AEB8" strokeWidth={3.5} />
			</g>
			{/* the newspaper hides everything else */}
			<g transform={`translate(0,-226) rotate(${sway})`}>
				<path d="M0,-66 L-78,-74 L-78,52 L0,60 L78,52 L78,-74 Z" fill="#FBF8F0" {...ink} />
				<path d="M0,-66 V60" {...ink} strokeWidth={3} opacity={0.55} />
				<path d="M-66,-52 L-12,-47 M12,-47 L66,-52" stroke={C.ink} strokeWidth={9} />
				<path d="M-66,-30 L-12,-26 M-66,-16 L-12,-12 M-66,30 L-12,35 M12,30 L66,25 M12,42 L52,38" stroke="#B9B2A4" strokeWidth={5} strokeLinecap="round" />
				<path d="M16,14 L30,-2 L40,4 L62,-24" fill="none" stroke="#F7931A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M48,-26 L64,-28 L63,-11" fill="none" stroke="#F7931A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M-62,18 L-50,2 L-36,10 L-18,-2" fill="none" stroke="#B9B2A4" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
				{[-1, 1].map((k) => (
					<g key={k} transform={`translate(${k * 78},14)`}>
						<rect x={-11} y={-16} width={22} height={34} rx={10} fill="#EFC6A8" {...ink} strokeWidth={4} />
						<path d="M-11,-5 h20 M-11,5 h20" stroke={C.ink} strokeWidth={2.5} />
					</g>
				))}
			</g>
		</g>
	);
};

// ---- the snail. Origin: the middle of its foot. 130 px long.
export const SHADES = '#B8F23C';
export const Snail: React.FC<{t: number; x: number; y: number; s?: number; look?: number; lookY?: number; wink?: number; smile?: number; shades?: boolean; flip?: boolean}> = ({t, x, y, s = 1, look = 0.4, lookY = 0, wink = 0, smile = 0, shades, flip}) => {
	const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
	const w = Math.sin(t * 2.6) * 2.5;
	const eyes: [number, number][] = [[36 + w * 0.7, -92 - w * 0.3], [66 + w, -88 + w * 0.3]];
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} filter="url(#edge)">
			{/* stalks */}
			<path d={`M44,-40 Q38,-66 ${eyes[0][0]},${eyes[0][1] + 8} M54,-40 Q62,-62 ${eyes[1][0]},${eyes[1][1] + 8}`} fill="none" stroke={C.ink} strokeWidth={15} strokeLinecap="round" />
			<path d={`M44,-40 Q38,-66 ${eyes[0][0]},${eyes[0][1] + 8} M54,-40 Q62,-62 ${eyes[1][0]},${eyes[1][1] + 8}`} fill="none" stroke="#EBCB92" strokeWidth={8} strokeLinecap="round" />
			{/* body */}
			<path d="M-74,0 C-70,-12 -46,-18 -26,-20 L22,-22 C28,-52 72,-60 76,-30 C78,-8 62,0 44,0 Z" fill="#EBCB92" {...ink} />
			{/* shell */}
			<circle cx={-14} cy={-46} r={41} fill="#D9743A" {...ink} />
			<path d="M-14,-46 m0,0 c8,-8 18,2 10,12 c-10,12 -30,2 -26,-16 c4,-20 34,-24 44,-4 c8,18 -4,36 -22,38" fill="none" stroke="#8E3F18" strokeWidth={6} strokeLinecap="round" />
			<path d="M-42,-66 q8,-12 22,-14" fill="none" stroke="#FFC79C" strokeWidth={6} strokeLinecap="round" />
			{/* mouth, cheek */}
			<path d={`M52,${-20 - smile * 3} Q62,${-14 + smile * 7} 71,${-23 - smile * 4}`} fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
			<ellipse cx={46} cy={-20} rx={7} ry={4.5} fill="#E5786B" opacity={0.5} />
			{eyes.map(([ex, ey], i) => {
				const shut = i === 1 ? wink : 0;
				return (
					<g key={i} transform={`translate(${ex},${ey})`}>
						<circle r={14} fill={shut > 0.6 ? '#EBCB92' : '#fff'} stroke={C.ink} strokeWidth={4} />
						{shut > 0.6 ? <path d="M-9,2 q9,-9 18,0" fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" /> : <circle cx={look * 5.5} cy={lookY * 5.5} r={6} fill="#120C08" />}
					</g>
				);
			})}
			{shades ? (
				<g>
					<path d={`M${eyes[0][0]},${eyes[0][1]} L${eyes[1][0]},${eyes[1][1]}`} stroke={C.ink} strokeWidth={10} />
					<path d={`M${eyes[0][0]},${eyes[0][1]} L${eyes[1][0]},${eyes[1][1]}`} stroke={SHADES} strokeWidth={5} />
					{eyes.map(([ex, ey], i) => (
						<g key={i}>
							<rect x={ex - 17} y={ey - 14} width={34} height={28} rx={8} fill="none" stroke={C.ink} strokeWidth={11} />
							<rect x={ex - 17} y={ey - 14} width={34} height={28} rx={8} fill="none" stroke={SHADES} strokeWidth={6} />
						</g>
					))}
				</g>
			) : null}
		</g>
	);
};
