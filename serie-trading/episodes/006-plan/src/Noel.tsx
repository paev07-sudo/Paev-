// The other market: Christmas. A stall with its shutter for the panel; the hat, the candy cane and the snow for the scene.
import React from 'react';
import {hash} from '../rig/anim';
import {C, E, GEIST, ci} from '../ui/kit';
import {B} from './beats';

const INK = C.ink;
const RED = '#D4322C';
const FUR = '#FDFBF6';
const WOOD = {plank: '#B97A45', dark: '#94582C', light: '#D29A63'};
const text = {fontFamily: GEIST, fontWeight: 900, textAnchor: 'middle'} as const;

// Worn on the head (origin = middle of the face). `sway` moves the tip.
export const SantaHat: React.FC<{sway?: number}> = ({sway = 0}) => (
	<g>
		<path d={`M-96,-88 C-88,-164 -36,-212 26,-206 C84,-202 ${124 + sway},-168 ${138 + sway},-112 C${108 + sway},-134 88,-140 74,-132 C88,-116 94,-104 96,-84 Q0,-132 -96,-88 Z`} fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d={`M20,-196 C62,-190 96,-172 ${112 + sway},-138`} fill="none" stroke="#EE6A5F" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
		<path d="M-98,-72 Q0,-122 98,-72" fill="none" stroke={INK} strokeWidth={60} strokeLinecap="round" />
		<path d="M-98,-72 Q0,-122 98,-72" fill="none" stroke={FUR} strokeWidth={50} strokeLinecap="round" />
		<path d="M-98,-60 Q0,-108 98,-60" fill="none" stroke="#DCE3EA" strokeWidth={9} strokeLinecap="round" strokeDasharray="1 24" />
		<circle cx={140 + sway * 1.3} cy={-98} r={25} fill={FUR} stroke={INK} strokeWidth={5} />
	</g>
);

// Origin = the hand that holds it.
export const Cane: React.FC = () => (
	<g>
		<path d="M0,34 V-78 a27,27 0 0 1 54,0 v10" fill="none" stroke={INK} strokeWidth={27} strokeLinecap="round" />
		<path d="M0,34 V-78 a27,27 0 0 1 54,0 v10" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" />
		<path d="M0,34 V-78 a27,27 0 0 1 54,0 v10" fill="none" stroke={RED} strokeWidth={18} strokeDasharray="13 15" />
	</g>
);

// Snow over a box; every flake is a function of time and leaves from above the box at `from`.
export const Snow: React.FC<{t: number; from: number; x: number; y: number; w: number; h: number; n: number; size?: number; seed?: number}> = ({t, from, x, y, w, h, n, size = 1, seed = 0}) => {
	const out: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const v = 250 + hash(i * 3.7 + seed) * 230;
		const way = (t - from) * v - hash(i * 5.3 + seed) * h * 0.9;
		if (way < 0) continue;
		const yy = way % (h + 40);
		const xx = x + hash(i * 9.1 + seed) * w + Math.sin(t * (1.1 + hash(i)) + i) * 16;
		out.push(<circle key={i} cx={xx} cy={y - 20 + yy} r={(4 + hash(i * 1.9 + seed) * 6) * size} fill="#fff" stroke="rgba(36,23,15,0.28)" strokeWidth={1.6 * size} />);
	}
	return <g>{out}</g>;
};

const Man: React.FC<{x: number; y: number; s: number; r: number}> = ({x, y, s, r}) => (
	<g transform={`translate(${x},${y}) rotate(${r}) translate(0,96) scale(${s})`}>
		<path d="M0,-150 V-78" stroke="#8D2B26" strokeWidth={6} />
		{[
			[INK, 48],
			['#B26A33', 38],
		].map(([c, w]) => (
			<path key={c} d="M0,-14 V22 M-42,-12 H42 M0,20 L-26,66 M0,20 L26,66" fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round" />
		))}
		<circle cy={-52} r={34} fill="#B26A33" stroke={INK} strokeWidth={5} />
		<path d="M-14,-46 q14,16 28,0" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
		<path d="M-52,-24 q8,12 0,24 M52,-24 q-8,12 0,24 M-40,56 q14,2 20,14 M40,56 q-14,2 -20,14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
		<circle cx={-12} cy={-60} r={5} fill={INK} />
		<circle cx={12} cy={-60} r={5} fill={INK} />
		<circle cy={-8} r={6} fill={RED} />
		<circle cy={14} r={6} fill="#2E8B57" />
	</g>
);
const Heart: React.FC<{x: number; y: number; s: number; r: number}> = ({x, y, s, r}) => (
	<g transform={`translate(${x},${y}) rotate(${r}) translate(0,84) scale(${s})`}>
		<path d="M0,-130 V-34" stroke="#8D2B26" strokeWidth={6} />
		<path d="M0,62 C-74,14 -72,-46 -34,-48 C-14,-48 -4,-34 0,-22 C4,-34 14,-48 34,-48 C72,-46 74,14 0,62 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M0,44 C-54,8 -52,-32 -32,-34 C-16,-34 -6,-20 0,-6 C6,-20 16,-34 32,-34 C52,-32 54,8 0,44 Z" fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" />
	</g>
);
const Mug: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x},${y})`}>
		{[-18, 6].map((dx, i) => (
			<path key={dx} d={`M${dx},${-96} q${10 + Math.sin(t * 3 + i) * 7},-18 0,-34 q${-10 - Math.sin(t * 3 + i) * 7},-16 0,-32`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
		))}
		<path d="M40,-62 q34,0 34,24 q0,24 -34,24" fill="none" stroke={INK} strokeWidth={18} />
		<path d="M40,-62 q34,0 34,24 q0,24 -34,24" fill="none" stroke="#2E8B57" strokeWidth={9} />
		<rect x={-46} y={-80} width={90} height={80} rx={12} fill="#2E8B57" stroke={INK} strokeWidth={5} />
		<path d="M-46,-46 H44" stroke="#fff" strokeWidth={9} strokeDasharray="10 9" />
		<ellipse cy={-80} rx={45} ry={11} fill="#5A3018" stroke={INK} strokeWidth={5} />
		<rect x={-24} y={-94} width={22} height={18} rx={6} fill="#fff" stroke={INK} strokeWidth={4} transform="rotate(-10 -14 -84)" />
		<rect x={4} y={-93} width={22} height={18} rx={6} fill="#fff" stroke={INK} strokeWidth={4} transform="rotate(9 14 -84)" />
	</g>
);
const Fir: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-12} y={-26} width={24} height={28} fill={WOOD.dark} stroke={INK} strokeWidth={5} />
		{[[0, 74, 78], [-52, 58, 66], [-100, 42, 54]].map(([dy, w, h], i) => (
			<path key={i} d={`M${-w},${-22 + dy} L0,${-22 + dy - h} L${w},${-22 + dy} Z`} fill={['#23704A', '#2A8156', '#33935F'][i]} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		))}
		{[[-38, -34], [20, -40], [-16, -84], [26, -96], [2, -132]].map(([cx, cy], i) => (
			<circle key={i} cx={cx} cy={cy} r={8} fill={['#F4B820', RED, '#fff'][i % 3]} opacity={Math.sin(t * 5 + i * 2.1) > -0.4 ? 1 : 0.45} />
		))}
		<path d="M0,-198 l7,14 l16,2 l-12,11 l3,15 l-14,-8 l-14,8 l3,-15 l-12,-11 l16,-2 Z" fill="#F4B820" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
	</g>
);

const BULBS = Array.from({length: 13}, (_, i) => i);
// Box 120-960 x 892-1480. Closed, with Bertrand's name on it, until he says which market he chose.
export const Stall: React.FC<{t: number}> = ({t}) => {
	const inn = ci(t, B.shop, B.shop + 0.34, 0, 1, E.back);
	const k = ci(t, B.open - 0.02, B.open + 0.3, 0, 1, E.back); // the shutter goes up
	const lit = ci(t, B.open + 0.04, B.open + 0.22, 0, 1);
	const flip = ci(t, B.open - 0.1, B.open + 0.12, 0, 1, E.inOut); // the name on the sign turns over
	const knock = t < B.open ? Math.max(0, 1 - Math.abs(((t - B.shop) % 0.92) - 0.62) / 0.12) : 0; // something wants out
	const face = flip < 0.5 ? 'BERTRAND' : 'NOËL';
	const swing = (i: number) => Math.sin((t - B.open) * 5 + i) * 7 * Math.exp(-(t - B.open) * 0.7) * lit;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<radialGradient id="stall" cx="0.5" cy="0.35" r="0.8">
					<stop offset="0" stopColor="#FFE9A8" />
					<stop offset="1" stopColor="#E79A3C" />
				</radialGradient>
				<clipPath id="stallIn">
					<rect x={176} y={1078} width={728} height={286} />
				</clipPath>
			</defs>
			<g transform={`translate(540,1190) scale(${0.8 + 0.2 * inn}) translate(-540,-1190)`}>
				{/* posts, inside, counter */}
				<rect x={150} y={1020} width={780} height={456} rx={10} fill={WOOD.dark} stroke={INK} strokeWidth={7} />
				<rect x={176} y={1078} width={728} height={286} fill="#3A2418" />
				<rect x={176} y={1078} width={728} height={286} fill="url(#stall)" opacity={lit} />
				<g clipPath="url(#stallIn)" opacity={lit}>
					<Man x={260} y={1084} s={1.02} r={swing(0)} />
					<Heart x={410} y={1078} s={1.05} r={swing(1.4)} />
					<Heart x={694} y={1078} s={1.05} r={swing(2.2)} />
					<Man x={836} y={1084} s={1.02} r={swing(3)} />
				</g>
				<g opacity={lit}>
					<Fir x={552} y={1364} t={t} />
					<Mug x={400} y={1366} t={t} />
					<Mug x={700} y={1366} t={t + 1} />
				</g>
				{/* shutter: planks that roll up under the roof */}
				<g clipPath="url(#stallIn)">
					{/* light under the shutter each time it jumps */}
					<rect x={176} y={1340} width={728} height={24} fill="#FFE9A8" opacity={knock} />
					<g transform={`translate(${knock * 5},${-k * 300 - knock * 16})`}>
						{[0, 1, 2, 3, 4].map((i) => (
							<rect key={i} x={172} y={1074 + i * 59} width={736} height={62} fill={i % 2 ? WOOD.plank : WOOD.light} stroke={INK} strokeWidth={5} />
						))}
						<g transform={`translate(540,1221) rotate(${knock * -7})`}>
							<circle r={98} fill={C.pill} stroke={INK} strokeWidth={6} />
							<text y={56} fontSize={160} fill="#fff" {...text}>?</text>
						</g>
					</g>
				</g>
				<rect x={176} y={1078} width={728} height={286} fill="none" stroke={INK} strokeWidth={6} />
				<rect x={132} y={1360} width={816} height={34} rx={8} fill={WOOD.light} stroke={INK} strokeWidth={6} />
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<rect key={i} x={156 + i * 128} y={1394} width={128} height={80} fill={i % 2 ? RED : '#F7F1E6'} stroke={INK} strokeWidth={5} />
				))}
				{/* roof with snow, the sign on it */}
				<path d="M120,1062 L186,898 H894 L960,1062 Z" fill={WOOD.plank} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				<path d="M176,936 L190,896 Q196,886 208,886 H872 Q884,886 890,896 L904,936 Q884,956 862,934 Q836,966 806,934 Q770,962 736,932 Q690,960 654,930 Q610,958 566,932 Q520,962 478,932 Q440,958 402,930 Q356,962 318,934 Q284,962 252,934 Q214,960 176,936 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				{/* the snow falls behind the sign: nothing between the letters */}
				{t >= B.snow ? <Snow t={t} from={B.snow} x={112} y={868} w={842} h={620} n={42} size={1.25} seed={4} /> : null}
				<g>
					<rect x={214} y={956} width={652} height={96} rx={18} fill={C.pill} stroke={INK} strokeWidth={5} />
					{/* a real word space on both sides of the turn, and the whole name centred on the board */}
					<text x={253 + 32 * flip} y={1021} fontSize={47} fill="#fff" {...text} textAnchor="start" letterSpacing="0.01em">MARCHÉ DE</text>
					<g transform={`translate(695,1001) scale(1,${Math.abs(Math.cos(Math.PI * flip)).toFixed(3)})`}>
						<text y={20} fontSize={face === 'NOËL' ? 70 : 47} fill={C.capActive} {...text} letterSpacing="0.01em">
							{face}
						</text>
					</g>
				</g>
				{/* lights along the roof */}
				<path d="M124,1066 Q540,1118 956,1066" fill="none" stroke={INK} strokeWidth={5} />
				{BULBS.map((i) => {
					const u = (i + 0.5) / BULBS.length;
					const on = lit > 0.5 && (Math.floor(t * 5) + i) % 3 !== 0;
					const col = ['#F4B820', RED, '#35A56B', '#3C7BF0'][i % 4];
					return (
						<g key={i} transform={`translate(${124 + 832 * u},${1066 + 4 * 26 * u * (1 - u) + 13})`}>
							{on ? <circle r={24} fill={col} opacity={0.3} /> : null}
							<circle r={12} fill={on ? col : '#8C8375'} stroke={INK} strokeWidth={4} />
						</g>
					);
				})}
			</g>
		</svg>
	);
};
