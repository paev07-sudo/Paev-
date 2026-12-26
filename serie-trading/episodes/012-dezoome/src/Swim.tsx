// Episode 012: the people of the bath. Bertrand in his striped suit and his cap, Nino in his wetsuit (the same clothes behind the desk and in the
// panel), Nino in full on his board, and the rubber duck.
import React from 'react';
import {Pose} from '../rig/anim';
import {BASE_POSE, Character, EMO, Emo, Spec} from '../rig/Character';
import {BERTRAND, Ear, Head, NINO, Neck} from '../rig/cast';
import {Viseme} from '../rig/parts';
import {C} from '../ui/kit';

const INK = C.ink;
export const SUIT = '#1F2A3C', SUIT_D = '#121A28', MUSTARD = '#E9A72B', MUSTARD_D = '#C4861A';
const NAVY = '#2B4A9B';
export const ns = {vectorEffect: 'non-scaling-stroke'} as const; // the outline keeps its width at every distance

// ---- Bertrand: a shower cap and an old striped bathing suit
export const Cap: React.FC = () => (
	<g>
		<path d="M-112,-44 C-138,-92 -112,-150 -62,-152 C-38,-178 34,-180 58,-154 C112,-152 140,-92 112,-44 Q0,-82 -112,-44 Z" fill="#8FD0EF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M60,-152 C112,-148 136,-92 112,-44 Q92,-54 70,-59 C98,-92 92,-132 60,-152 Z" fill="#5FAAD3" opacity={0.65} />
		{[[-78, -104], [-42, -138], [2, -118], [44, -146], [-28, -88], [78, -112], [34, -84], [-98, -72], [98, -76]].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r={8.5} fill="#fff" />
		))}
		<path d="M-70,-126 q12,-20 34,-24" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
		{/* the elastic, with its frills */}
		<path d="M-114,-42 Q0,-82 114,-42 L110,-26 q-9,8 -17,-3 q-9,6 -17,-5 q-10,6 -18,-5 q-10,5 -18,-4 q-10,5 -19,-3 q-11,5 -21,0 q-10,4 -19,1 q-10,6 -18,2 q-10,7 -18,3 q-9,8 -17,4 q-7,7 -14,2 Z" fill="#BFE6F8" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
	</g>
);

const TORSO = 'M-164,420 C-174,240 -150,168 -60,150 L60,150 C150,168 174,240 164,420 Z';
export const BATHER: Spec = {
	...BERTRAND,
	id: 'bather',
	sleeve: BERTRAND.skin,
	sleeveShade: BERTRAND.skinShade,
	cuff: undefined,
	armWidth: 48,
	faceTop: undefined,
	frontHair: undefined,
	ears: () => (
		<g>
			<Ear x={-104} y={12} skin={BERTRAND.skin} flip={-1} />
			<Ear x={104} y={12} skin={BERTRAND.skin} flip={1} />
		</g>
	),
	headShape: () => <Head w={106} top={-118} chin={118} j={58} skin={BERTRAND.skin} shade={BERTRAND.skinShade} />,
	torso: () => (
		<g>
			<Neck w={36} skin={BERTRAND.skin} shade={BERTRAND.skinShade} />
			<path d={TORSO} fill={BERTRAND.skin} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<clipPath id="bath-suit">
				<path d="M-168,430 C-172,330 -168,250 -146,216 C-120,204 -104,186 -98,157 L-58,150 C-54,196 -30,214 0,214 C30,214 54,196 58,150 L98,157 C104,186 120,204 146,216 C168,250 172,330 168,430 Z" />
			</clipPath>
			<g clipPath="url(#bath-suit)">
				<rect x={-180} y={140} width={360} height={300} fill="#fff" />
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<path key={i} d={`M-180,${176 + i * 46} Q0,${196 + i * 46} 180,${176 + i * 46}`} stroke={NAVY} strokeWidth={22} fill="none" />
				))}
				<path d="M98,140 C130,240 128,340 120,440 L200,440 L200,140 Z" fill="#8FA3CF" opacity={0.35} />
			</g>
			<path d="M-168,430 C-172,330 -168,250 -146,216 C-120,204 -104,186 -98,157 L-58,150 C-54,196 -30,214 0,214 C30,214 54,196 58,150 L98,157 C104,186 120,204 146,216 C168,250 172,330 168,430" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		</g>
	),
};

// ---- Nino in a wetsuit
export const SURFER: Spec = {
	...NINO,
	id: 'surfer',
	backHair: undefined,
	sleeve: SUIT,
	sleeveShade: SUIT_D,
	cuff: MUSTARD,
	torso: () => (
		<g>
			<Neck w={30} skin={NINO.skin} shade={NINO.skinShade} />
			<path d="M-120,430 C-128,330 -152,270 -148,222 C-144,178 -118,160 -56,146 C-30,160 30,160 56,146 C118,160 144,178 148,222 C152,270 128,330 120,430 Z" fill={SUIT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<path d="M-148,222 C-144,178 -118,160 -56,146 L-44,152 C-60,196 -100,226 -148,244 Z M148,222 C144,178 118,160 56,146 L44,152 C60,196 100,226 148,244 Z" fill={MUSTARD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<path d="M-132,300 C-126,330 -121,380 -119,430 L-92,430 C-92,380 -96,330 -106,290 Z M132,300 C126,330 121,380 119,430 L92,430 C92,380 96,330 106,290 Z" fill={MUSTARD} opacity={0.95} />
			<path d="M-46,146 Q0,172 46,146 L40,130 Q0,150 -40,130 Z" fill={SUIT_D} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			<path d="M0,164 V322" stroke="#8C98A8" strokeWidth={6} strokeLinecap="round" />
			<path d="M0,164 v20" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
			<path d="M-84,250 q-10,34 -4,66" fill="none" stroke="#3C4B63" strokeWidth={9} strokeLinecap="round" />
		</g>
	),
};

// two bones, the knees open outwards: the same legs stand on the board or sit on it
const BONE = 118;
const Leg: React.FC<{k: -1 | 1; hip: number; foot: number}> = ({k, hip, foot}) => {
	const hx = k * 26, hy = -hip, fx = k * foot, fy = -20;
	const dx = fx - hx, dy = fy - hy;
	const d = Math.min(2 * BONE - 1, Math.max(24, Math.hypot(dx, dy)));
	const a = Math.acos(d / (2 * BONE));
	const b = Math.atan2(dy, dx) - k * a;
	const kx = hx + Math.cos(b) * BONE, ky = hy + Math.sin(b) * BONE;
	const line = `M${hx},${hy} L${kx},${ky} L${fx},${fy}`;
	return (
		<g>
			<path d={`M${fx - k * 18},${fy - 14} L${fx + k * 14},${fy - 14} C${fx + k * 22},${fy + 2} ${fx + k * 58},${fy} ${fx + k * 60},${fy + 16} L${fx - k * 20},${fy + 16} Z`} fill={NINO.skin} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<path d={line} fill="none" stroke={INK} strokeWidth={72} strokeLinecap="round" strokeLinejoin="round" />
			<path d={line} fill="none" stroke={SUIT} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" />
			<path d={line} fill="none" stroke={MUSTARD} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${k * 13},0)`} />
		</g>
	);
};

export type SurferProps = {x: number; y: number; s: number; tilt?: number; flip?: number; hip?: number; feet?: number; emo?: Emo; pose?: Pose; viseme?: Viseme; blink?: number; board?: number};
// (x, y) = the water under the board, in world units; s = world units per rig unit
export const Surfer: React.FC<SurferProps> = ({x, y, s, tilt = 0, flip = 1, hip = 212, feet = 96, emo = 'happy', pose = {}, viseme = 'X', blink = 0, board = 0}) => {
	const p: Pose = {...BASE_POSE, ...EMO[emo], ...pose};
	return (
		<g transform={`translate(${x},${y}) rotate(${tilt}) scale(${s * flip},${s})`}>
			<path d="M-196,14 l-8,64 l52,-54 Z" fill="#C93A2B" stroke={INK} strokeWidth={9} strokeLinejoin="round" transform={`rotate(${board})`} />
			<g transform={`rotate(${board})`}>
				<path d="M-262,-6 C-170,-14 60,-12 190,-28 C236,-34 272,-48 296,-68 C292,-30 250,6 190,20 C60,36 -170,36 -262,16 C-272,8 -272,0 -262,-6 Z" fill="#FF6A4D" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
				<path d="M-250,8 C-150,18 80,18 196,-2 C226,-8 252,-20 270,-34" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
			</g>
			<Leg k={-1} hip={hip} foot={feet} />
			<Leg k={1} hip={hip} foot={feet} />
			<g transform={`translate(0,${-hip - 404})`}>
				<path d="M-122,350 L122,350 L98,432 Q0,462 -98,432 Z" fill={SUIT} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
				<Character spec={SURFER} pose={p} viseme={viseme} blink={blink} breath={0} layer="body" />
				<Character spec={SURFER} pose={p} viseme={viseme} blink={blink} breath={0} layer="arms" />
			</g>
		</g>
	);
};

// ---- the rubber duck, on its waterline (units of the bath: 130 long). `face` 0: only a big yellow disc, 1: a duck
export const HEAD = {x: 0, y: -70, r: 31}; // its head, from (x, y) of the duck
export const Duck: React.FC<{x: number; y: number; s?: number; face?: number; r?: number; lookX?: number; blink?: number; thin?: boolean}> = ({x, y, s = 1, face = 1, r = 0, lookX = -0.4, blink = 0, thin = false}) => {
	const w = {stroke: INK, strokeWidth: thin ? 4 : 5, strokeLinejoin: 'round', strokeLinecap: 'round', ...ns} as const;
	return (
		<g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
			<g opacity={face}>
				<path d="M-26,-34 C-40,-8 -26,22 16,22 C60,22 88,8 100,-20 C104,-34 116,-46 108,-52 C92,-52 78,-40 62,-40 C44,-40 34,-46 22,-52 Z" fill="#FFD02E" {...w} />
				<path d="M20,-24 C36,-34 58,-28 70,-14 C56,2 28,4 18,-8" fill="#F5B400" {...w} />
			</g>
			<circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill="#FFD02E" {...w} />
			<path d={`M${HEAD.x + 8},${HEAD.y - 24} a26,26 0 0 1 17,19`} fill="none" stroke="#FFF1A8" strokeWidth={6} strokeLinecap="round" {...ns} opacity={0.9} />
			{face > 0.02 ? (
				<g transform={`translate(${HEAD.x - 23},${HEAD.y + 7}) scale(${Math.max(0.01, face)}) translate(${-HEAD.x + 23},${-HEAD.y - 7})`}>
					<path d={`M${HEAD.x - 22},${HEAD.y + 1} C${HEAD.x - 38},${HEAD.y - 4} ${HEAD.x - 52},${HEAD.y - 2} ${HEAD.x - 56},${HEAD.y + 7} C${HEAD.x - 50},${HEAD.y + 18} ${HEAD.x - 34},${HEAD.y + 18} ${HEAD.x - 22},${HEAD.y + 15} Z`} fill="#F0672E" {...w} />
					<path d={`M${HEAD.x - 54},${HEAD.y + 7} q14,4 30,1`} fill="none" {...w} strokeWidth={3} />
					<g transform={`translate(${HEAD.x - 9},${HEAD.y - 8}) scale(1,${1 - blink * 0.9})`}>
						<circle r={8.6} fill="#fff" {...w} strokeWidth={4} />
						<circle cx={lookX * 3.6} cy={0.6} r={4.6} fill="#120C08" />
					</g>
				</g>
			) : null}
		</g>
	);
};

// ---- things he holds. Origin: the middle of the grip, the object goes up.
export const Brush: React.FC = () => (
	<g strokeLinejoin="round" strokeLinecap="round" stroke={INK}>
		<path d="M-8,54 L-6,-96 L6,-96 L8,54 Q0,64 -8,54 Z" fill="#C98B4E" strokeWidth={5} />
		<path d="M-26,-96 C-34,-120 -34,-176 -20,-190 Q0,-202 20,-190 C34,-176 34,-120 26,-96 Q0,-86 -26,-96 Z" fill="#D9A062" strokeWidth={5} />
		<path d="M24,-104 L54,-108 L50,-116 L56,-124 L50,-132 L56,-140 L50,-148 L56,-156 L50,-164 L56,-172 L50,-180 L22,-186 Z" fill="#FFF6DF" strokeWidth={4.5} />
		<circle cx={0} cy={42} r={4} fill="#fff" strokeWidth={3} />
	</g>
);
// the plug at the end of its chain; origin: where the chain is held, it hangs down
export const Plug: React.FC<{len?: number; swing?: number; s?: number}> = ({len = 96, swing = 0, s = 1}) => (
	<g transform={`rotate(${swing}) scale(${s})`}>
		<path d={`M0,0 V${len}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
		<path d={`M0,0 V${len}`} stroke="#D7DCE2" strokeWidth={5} strokeDasharray="0.1 8" strokeLinecap="round" />
		<circle cx={0} cy={len + 8} r={9} fill="none" stroke={INK} strokeWidth={9} />
		<circle cx={0} cy={len + 8} r={9} fill="none" stroke="#D7DCE2" strokeWidth={4} />
		<path d={`M-34,${len + 18} H34 L26,${len + 50} Q0,${len + 58} -26,${len + 50} Z`} fill="#2B2E36" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d={`M-24,${len + 27} H4`} stroke="#6D7480" strokeWidth={6} strokeLinecap="round" />
	</g>
);
