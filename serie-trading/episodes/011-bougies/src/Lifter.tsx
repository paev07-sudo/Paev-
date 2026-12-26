// Episode 011: Bertrand the weightlifter (the same clothes behind his desk and on the platform), his golden bar, and the old lady of
// episode 010, whose face nobody has ever seen.
import React from 'react';
import {Pose} from '../rig/anim';
import {BASE_POSE, Character, EMO, Emo, Spec} from '../rig/Character';
import {BERTRAND, Ear, Head, Neck} from '../rig/cast';
import {Hand, Viseme} from '../rig/parts';
import {reach} from '../rig/reach';
import {C} from '../ui/kit';
import {Piece} from '../ui/markets';
import {S} from './motion';

const INK = C.ink;
const BLUE = '#2F5FE3', BLUE_D = '#2247B4';
const HAIR = '#B8B2AA';
const hex = (a: string, b: string, k: number) =>
	'#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// `red`: the effort (0..1); `band`: the headband
export const lifter = (id: string, red = 0, band = true): Spec => {
	const skin = hex('#F0B096', '#E9604F', red), shade = hex('#D58B73', '#B83B32', red);
	return {
		...BERTRAND,
		id,
		skin,
		skinShade: shade,
		lip: shade,
		sleeve: skin,
		sleeveShade: shade,
		cuff: '#FFFFFF',
		armWidth: 48,
		ears: () => (
			<g>
				<Ear x={-104} y={12} skin={skin} flip={-1} />
				<Ear x={104} y={12} skin={skin} flip={1} />
			</g>
		),
		headShape: () => (
			<g>
				<Head w={106} top={-118} chin={118} j={58} skin={skin} shade={shade} />
				<path d="M-50,-97 q22,-13 47,-12" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8} />
			</g>
		),
		frontHair: () => (
			<g>
				{band ? (
					<g>
						<path d="M-84,-74 Q0,-90 84,-74 L95,-50 Q0,-68 -95,-50 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
						<path d="M-89,-62 Q0,-79 89,-62" fill="none" stroke="#E0433A" strokeWidth={6} />
					</g>
				) : null}
				<path d="M-108,-30 C-126,-50 -110,-80 -86,-78 C-96,-60 -92,-40 -100,10 C-110,0 -114,-14 -108,-30 Z" fill={HAIR} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
				<path d="M108,-30 C126,-50 110,-80 86,-78 C96,-60 92,-40 100,10 C110,0 114,-14 108,-30 Z" fill={HAIR} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			</g>
		),
		faceTop: undefined,
		torso: () => (
			<g>
				<Neck w={38} skin={skin} shade={shade} />
				<path d="M-164,420 C-174,240 -150,168 -60,150 L60,150 C150,168 174,240 164,420 Z" fill={skin} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				{/* a little grey hair on the chest */}
				<path d="M-22,214 q5,9 12,4 M-2,224 q6,8 13,1 M18,212 q3,9 10,6 M-10,204 q4,7 10,3 M8,238 q4,7 9,2" fill="none" stroke="#8F8981" strokeWidth={4} strokeLinecap="round" />
				<path d="M-166,420 C-171,334 -164,292 -132,262 C-106,238 -100,198 -97,158 L-62,150 C-61,208 -42,254 0,256 C42,254 61,208 62,150 L97,158 C100,198 106,238 132,262 C164,292 171,334 166,420 Z" fill={BLUE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<path d="M97,158 C100,198 106,238 132,262 C164,292 171,334 166,420 L118,420 C126,340 120,290 96,262 C78,240 74,196 74,154 Z" fill={BLUE_D} opacity={0.65} />
				<path d="M-140,420 C-146,344 -138,304 -112,278 M140,420 C146,344 138,304 112,278" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
			</g>
		),
	};
};

// ---- the bar: two gold bars at each end, one on top of the other, and the steel between them. Origin: the middle of the steel.
export const Barbell: React.FC<{x?: number; y: number; cx: number; s: number; sag?: number; r?: number; opacity?: number}> = ({x = 0, y, cx, s, sag = 0, r = 0, opacity = 1}) => {
	const e = cx + 70 * s;
	const d = `M${-e},${sag} Q0,${-sag} ${e},${sag}`;
	return (
		<g transform={`translate(${x},${y}) rotate(${r})`} opacity={opacity}>
			<path d={d} fill="none" stroke={INK} strokeWidth={21} strokeLinecap="round" />
			<path d={d} fill="none" stroke="#C6CEDA" strokeWidth={12} strokeLinecap="round" />
			<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" transform="translate(0,-3)" opacity={0.9} />
			{[-1, 1].map((k) => (
				<g key={k} transform={`translate(${k * cx},${sag}) rotate(${k * sag * 0.45})`}>
					<Piece m="gold" x={0} y={62 * s} s={s} />
					<Piece m="gold" x={0} y={-64 * s} s={s} />
					<rect x={-k * (112 * s + 9) - 9} y={-22} width={18} height={44} rx={5} fill="#8C98A8" stroke={INK} strokeWidth={5} />
				</g>
			))}
		</g>
	);
};
export const PANEL_BAR = {cx: 232, s: 0.88}; // in rig units
export const SCENE_BAR = {cx: 198, s: 0.4};

// both fists on the bar, whatever its height: the elbows stay outside (never across his face), the arms are short on the shoulders and stretch above the head
export const grip = (y: number, x = 142): Pose => {
	const wy = y + 31;
	const k = Math.max(0.62, Math.hypot(x - 112, wy - 178) / 219);
	const out: Pose = {armK: k};
	for (const side of ['l', 'r'] as const) {
		const p = reach(side, side === 'r' ? x : -x, wy, -1, k);
		Object.assign(out, {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up, [side + 'Hand']: 'fist'});
	}
	return out;
};

// ---- the little one, in full, from the front
const THIGH = 80, SHIN = 80, ANKLE = 14;
const FrontLeg: React.FC<{k: -1 | 1; hip: number; x: number; heel: number; skin: string; shade: string}> = ({k, hip, x, heel, skin, shade}) => {
	const hx = k * 21, hy = -hip;
	const dx = k * x - hx, dy = -ANKLE - heel - hy;
	const d = Math.min(THIGH + SHIN - 0.5, Math.max(30, Math.hypot(dx, dy)));
	const a = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
	const base = Math.atan2(dy, dx);
	const kn = base - k * a; // the knees open outwards
	const kx = hx + Math.cos(kn) * THIGH, ky = hy + Math.sin(kn) * THIGH;
	const ax = hx + Math.cos(base) * d, ay = hy + Math.sin(base) * d;
	const mx = hx + (kx - hx) * 0.6, my = hy + (ky - hy) * 0.6;
	const sx = kx + (ax - kx) * 0.62, sy = ky + (ay - ky) * 0.62;
	const line = `M${hx},${hy} L${kx},${ky} L${ax},${ay}`;
	return (
		<g>
			<path d={line} fill="none" stroke={INK} strokeWidth={37} strokeLinecap="round" strokeLinejoin="round" />
			<path d={line} fill="none" stroke={skin} strokeWidth={29} strokeLinecap="round" strokeLinejoin="round" />
			<path d={`M${kx + k * 7},${ky + 4} L${ax + k * 6},${ay}`} fill="none" stroke={shade} strokeWidth={9} strokeLinecap="round" opacity={0.5} />
			<path d={`M${sx},${sy} L${ax},${ay}`} fill="none" stroke="#FFFFFF" strokeWidth={29} strokeLinecap="butt" />
			<path d={`M${hx},${hy} L${mx},${my}`} fill="none" stroke={BLUE} strokeWidth={30} strokeLinecap="round" />
			<g transform={`translate(${ax},${ay}) scale(${k},1) rotate(${heel * 2.2})`}>
				<path d="M-16,-8 L10,-8 C15,1 33,0 36,9 L36,14 L-17,14 Z" fill="#F4B820" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
				<path d="M-17,14 L36,14" stroke={INK} strokeWidth={6} strokeLinecap="round" />
			</g>
		</g>
	);
};

export type MiniProps = {x: number; floor: number; bar: number; hip: number; feet: number; heel?: number; red?: number; emo?: Emo; pose?: Pose; viseme?: Viseme; blink?: number; hands?: boolean; sag?: number; lean?: number; sq?: number};
// `bar`: height of the bar above the platform (px)
export const Mini: React.FC<MiniProps> = ({x, floor, bar, hip, feet, heel = 0, red = 0, emo = 'tense', pose = {}, viseme = 'X', blink = 0, hands = true, sag = 0, lean = 0, sq = 1}) => {
	const spec = lifter('mini', red);
	const barY = 404 - (bar - hip) / S;
	const p: Pose = {...BASE_POSE, ...EMO[emo], ...(hands ? grip(barY) : {}), ...pose};
	return (
		<g transform={`translate(${x},${floor}) scale(1,${sq}) rotate(${lean})`}>
			<FrontLeg k={-1} hip={hip - 8} x={feet} heel={heel} skin={spec.skin} shade={spec.skinShade} />
			<FrontLeg k={1} hip={hip - 8} x={feet} heel={heel} skin={spec.skin} shade={spec.skinShade} />
			<g transform={`translate(0,${-hip}) scale(${S}) translate(0,-404)`}>
				<path d="M-152,344 L152,344 L118,440 Q0,470 -118,440 Z" fill={BLUE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
				<clipPath id="mini-waist">
					<rect x={-400} y={-500} width={800} height={884} />
				</clipPath>
				<g clipPath="url(#mini-waist)">
					<Character spec={spec} pose={p} viseme={viseme} blink={blink} breath={0} layer="body" />
				</g>
				<Barbell y={barY} {...PANEL_BAR} sag={sag} />
				<Character spec={spec} pose={p} viseme={viseme} blink={blink} breath={0} layer="arms" />
			</g>
		</g>
	);
};

// ---- flat on his back, seen from his feet: soles, belly, and his face behind it
export const Flat: React.FC<{x: number; floor: number; bar?: number; thumb?: number; up?: number; emo?: Emo; pose?: Pose; viseme?: Viseme; blink?: number; red?: number; puff?: number; sq?: number}> = ({x, floor, bar, thumb = 0, up = 0, emo = 'sad', pose = {}, viseme = 'X', blink = 0, red = 0, puff = 0, sq = 1}) => {
	const base = lifter('flat', red);
	const spec: Spec = {...base, torso: () => null};
	const p: Pose = {...BASE_POSE, ...EMO[emo], ...pose};
	const ink = {stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
	const belly = 116 + puff * 5;
	const dent = bar === undefined ? 0 : 9;
	return (
		<g transform={`translate(${x},${floor}) scale(1,${sq})`}>
			<g transform={`translate(0,${-142 - up}) scale(${S})`}>
				<Character spec={spec} pose={p} viseme={viseme} blink={blink} breath={0} layer="body" />
			</g>
			{/* arms on the floor; the right one can go up behind the gold */}
			<path d="M-58,-58 L-104,-30 L-146,-20" fill="none" stroke={INK} strokeWidth={31} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M-58,-58 L-104,-30 L-146,-20" fill="none" stroke={spec.skin} strokeWidth={23} strokeLinecap="round" strokeLinejoin="round" />
			<g transform="translate(-144,-20) rotate(84) scale(0.5)">
				<Hand shape="open" skin={spec.skin} side={-1} />
			</g>
			{thumb > 0 ? (
				<g>
					<path d={`M58,-62 L104,-80 L108,${-80 - 112 * thumb}`} fill="none" stroke={INK} strokeWidth={31} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M58,-62 L104,-80 L108,${-80 - 112 * thumb}`} fill="none" stroke={spec.skin} strokeWidth={23} strokeLinecap="round" strokeLinejoin="round" />
					<rect x={95} y={-92 - 112 * thumb} width={27} height={15} rx={6} fill="#fff" {...ink} />
					<g transform={`translate(108,${-84 - 112 * thumb}) scale(0.66,-0.66)`}>
						<Hand shape="thumb" skin={spec.skin} side={1} />
						<rect x={-29} y={6} width={14} height={40} rx={7} fill={spec.skin} opacity={0} />
					</g>
				</g>
			) : (
				<g>
					<path d="M58,-58 L104,-30 L146,-20" fill="none" stroke={INK} strokeWidth={31} strokeLinecap="round" strokeLinejoin="round" />
					<path d="M58,-58 L104,-30 L146,-20" fill="none" stroke={spec.skin} strokeWidth={23} strokeLinecap="round" strokeLinejoin="round" />
					<g transform="translate(144,-20) rotate(-84) scale(0.5)">
						<Hand shape="open" skin={spec.skin} side={1} />
					</g>
				</g>
			)}
			{/* the belly */}
			<path d={`M-86,-14 C-98,${-belly * 0.72} -58,${-belly} -26,${-belly + dent * 0.4} Q0,${-belly + dent} 26,${-belly + dent * 0.4} C58,${-belly} 98,${-belly * 0.72} 86,-14 Z`} fill={BLUE} {...ink} />
			<path d={`M52,${-belly + 10} C88,${-belly * 0.76} 92,-50 86,-16 L62,-16 C70,-52 70,${-belly * 0.7} 40,${-belly + 6} Z`} fill={BLUE_D} opacity={0.6} />
			<path d={`M-70,-20 C-74,-60 -66,${-belly + 34} -48,${-belly + 20} M70,-20 C74,-60 66,${-belly + 34} 48,${-belly + 20}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
			{bar === undefined ? null : (
				<g transform={`scale(${S})`}>
					<Barbell y={-bar / S} {...PANEL_BAR} sag={5} />
				</g>
			)}
			{/* the soles, very close */}
			{[-1, 1].map((k) => (
				<g key={k} transform={`translate(${k * 43},-33) rotate(${k * 13})`}>
					<path d="M-15,-24 L15,-24 L17,-50 L-17,-50 Z" fill="#fff" {...ink} />
					<path d="M0,-36 C20,-36 25,-20 21,-3 C19,8 20,14 20,20 C20,32 10,36 0,36 C-10,36 -20,32 -20,20 C-20,14 -19,8 -21,-3 C-25,-20 -20,-36 0,-36 Z" fill="#F4B820" {...ink} />
					<path d="M-12,-22 h24 M-14,-12 h28 M-12,-2 h24 M-9,16 h18 M-9,25 h18" stroke="#8A5B00" strokeWidth={4} strokeLinecap="round" />
				</g>
			))}
		</g>
	);
};

// ---- the old lady behind her newspaper. `hand`: where her free hand is (px from her feet); without it both hands hold the paper.
export const Granny: React.FC<{t: number; x: number; y: number; s?: number; hand?: {x: number; y: number}; walk?: number; paper?: string; behind?: boolean}> = ({t, x, y, s = 1, hand, walk = 0, paper = '#D99A00', behind = false}) => {
	const sway = Math.sin(t * 2.1) * 1.2;
	const step = Math.sin(t * 15) * walk;
	const ink = {stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
	const sh = {x: 50, y: -244};
	let elbow = {x: 0, y: 0};
	if (hand) {
		const dx = hand.x - sh.x, dy = hand.y - sh.y;
		const far = Math.hypot(dx, dy), u = Math.max(60, Math.min(104, far * 0.54)), d = Math.min(2 * u - 1, Math.max(20, far)); // short when it is near: seen from the front
		const a = Math.acos(d / (2 * u));
		const b = Math.atan2(dy, dx) + (dy < 0 ? a : -a); // the elbow stays on the outside
		elbow = {x: sh.x + Math.cos(b) * u, y: sh.y + Math.sin(b) * u};
	}
	const free = hand ? (
		<g>
			<path d={`M${sh.x},${sh.y} L${elbow.x},${elbow.y} L${hand.x},${hand.y}`} fill="none" stroke={INK} strokeWidth={33} strokeLinecap="round" strokeLinejoin="round" />
			<path d={`M${sh.x},${sh.y} L${elbow.x},${elbow.y} L${hand.x},${hand.y}`} fill="none" stroke="#8F6CBB" strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
		</g>
	) : null;
	return (
		<g transform={`translate(${x},${y - Math.abs(step) * 5}) scale(${s})`}>
			<path d={`M-20,-14 L-20,-78 M16,-14 L16,-78`} stroke={INK} strokeWidth={21} />
			<path d={`M-20,-14 L-20,-78 M16,-14 L16,-78`} stroke="#D9B79A" strokeWidth={14} />
			<path d="M-32,-14 h20 q16,2 17,14 h-37 Z" fill="#3A2A20" {...ink} transform={`translate(${step * 12},${-Math.max(0, step) * 9})`} />
			<path d="M4,-14 h20 q16,2 17,14 h-37 Z" fill="#3A2A20" {...ink} transform={`translate(${-step * 12},${-Math.max(0, -step) * 9})`} />
			<path d="M-46,-178 L46,-178 L58,-62 Q0,-50 -58,-62 Z" fill="#7C5AA6" {...ink} />
			<path d="M-52,-262 Q0,-284 52,-262 L56,-150 L-56,-150 Z" fill="#8F6CBB" {...ink} />
			<g transform={`translate(0,${sway * 0.4})`}>
				<circle cx={0} cy={-300} r={44} fill="#EFC6A8" {...ink} />
				<path d="M-47,-296 C-52,-352 52,-352 47,-296 C30,-318 -30,-318 -47,-296 Z" fill="#D9DCE2" {...ink} />
				<circle cx={0} cy={-352} r={21} fill="#D9DCE2" {...ink} />
				<path d="M-10,-358 q10,-9 20,0" fill="none" stroke="#A9AEB8" strokeWidth={3.5} />
			</g>
			{behind ? free : null}
			<g transform={`translate(0,-226) rotate(${sway})`}>
				<path d="M0,-66 L-78,-74 L-78,52 L0,60 L78,52 L78,-74 Z" fill="#FBF8F0" {...ink} />
				<path d="M0,-66 V60" {...ink} strokeWidth={3} opacity={0.55} />
				<path d="M-66,-52 L-12,-47 M12,-47 L66,-52" stroke={INK} strokeWidth={9} />
				<path d="M-66,-30 L-12,-26 M-66,-16 L-12,-12 M-66,30 L-12,35 M12,30 L66,25 M12,42 L52,38" stroke="#B9B2A4" strokeWidth={5} strokeLinecap="round" />
				<path d="M16,14 L30,-2 L40,4 L62,-24" fill="none" stroke={paper} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M48,-26 L64,-28 L63,-11" fill="none" stroke={paper} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M-62,18 L-50,2 L-36,10 L-18,-2" fill="none" stroke="#B9B2A4" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
				{[-1, 1].map((k) =>
					k === 1 && hand ? null : (
						<g key={k} transform={`translate(${k * 78},14)`}>
							<rect x={-11} y={-16} width={22} height={34} rx={10} fill="#EFC6A8" {...ink} strokeWidth={4} />
							<path d="M-11,-5 h20 M-11,5 h20" stroke={INK} strokeWidth={2.5} />
						</g>
					),
				)}
			</g>
			{behind ? null : free}
		</g>
	);
};
// her fingers, in front of the bar (the bar is drawn between her arm and them)
export const GrannyFist: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-19} y={-17} width={38} height={33} rx={14} fill="#EFC6A8" stroke={INK} strokeWidth={4.5} />
		<path d="M-8,-15 v14 M2,-15 v14 M11,-13 v11" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
	</g>
);
