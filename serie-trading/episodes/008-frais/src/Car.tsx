// A small red convertible seen from the front, drawn over the desk. The two seats of the office are its two seats: the
// driver is Bertrand, the mentor sits next to him like a driving instructor and does not change.
import React from 'react';
import {C, E, GEIST, ci} from '../ui/kit';
import {B} from './beats';
import {joltAt, speedAt} from './motion';

const INK = C.ink;
const RED = '#DB3F31';
const DARK = '#A82B20';
const LIGHT = '#F27A66';
const CHROME = '#E3E8ED';

// Nose down when the brakes bite, then back.
export const diveAt = (t: number) => (t < B.brake ? 0 : ci(t, B.brake, B.brake + 0.14, 0, 1) * (1 - ci(t, B.brake + 0.3, B.brake + 0.75, 0, 1, E.inOut)));
export const carY = (t: number) => joltAt(t) + diveAt(t) * 16;

// Behind the two of them: the seats and the back of the car.
export const CarBack: React.FC<{t: number}> = ({t}) => (
	<g transform={`translate(0,${carY(t)})`}>
		<path d="M392,640 C392,560 410,528 452,522 H992 C1034,528 1052,560 1052,640 Z" fill={DARK} stroke={INK} strokeWidth={6} />
		{[540, 875].map((x) => (
			<g key={x}>
				<rect x={x - 116} y={470} width={232} height={200} rx={44} fill="#E9D3AE" stroke={INK} strokeWidth={6} />
				<rect x={x - 82} y={404} width={164} height={92} rx={30} fill="#E9D3AE" stroke={INK} strokeWidth={6} />
				<path d={`M${x - 52},420 H${x - 20}`} stroke="#FBF0D9" strokeWidth={9} strokeLinecap="round" />
			</g>
		))}
	</g>
);

const Lamp: React.FC<{x: number}> = ({x}) => (
	<g transform={`translate(${x},752)`}>
		<circle r={37} fill={CHROME} stroke={INK} strokeWidth={6} />
		<circle r={26} fill="#FFF3C4" stroke={INK} strokeWidth={4} />
		<path d="M-14,-10 A17,17 0 0 1 4,-17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
	</g>
);

export const Car: React.FC<{t: number}> = ({t}) => (
	<g transform={`translate(0,${carY(t)})`}>
		{/* windscreen: low, like an old roadster */}
		<path d="M430,612 L456,492 Q459,480 472,480 L972,480 Q985,480 988,492 L1014,612 Z" fill="#CFE9F6" fillOpacity={0.2} />
		<path d="M520,604 L566,488 L604,488 L558,604 Z M584,604 L630,488 L642,488 L596,604 Z M900,604 L934,488 L956,488 L922,604 Z" fill="#fff" opacity={0.3} />
		<path d="M430,612 L456,492 Q459,480 472,480 L972,480 Q985,480 988,492 L1014,612" fill="none" stroke={INK} strokeWidth={18} strokeLinejoin="round" />
		<path d="M430,612 L456,492 Q459,480 472,480 L972,480 Q985,480 988,492 L1014,612" fill="none" stroke={CHROME} strokeWidth={8} strokeLinejoin="round" />
		{/* mirror, in the gap between the two heads */}
		<path d="M722,480 V470" stroke={INK} strokeWidth={9} />
		<rect x={686} y={446} width={72} height={27} rx={10} fill="#33363C" stroke={INK} strokeWidth={5} />
		{/* wing mirrors */}
		{[-1, 1].map((s) => (
			<g key={s} transform={`translate(${722 + s * 338},596)`}>
				<path d={`M${-s * 26},18 L0,4`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
				<ellipse cx={s * 6} cy={-6} rx={24} ry={18} fill={RED} stroke={INK} strokeWidth={5.5} />
			</g>
		))}
		{/* body */}
		<path d="M370,850 C362,742 366,664 402,630 C424,610 452,604 486,604 H958 C992,604 1020,610 1042,630 C1078,664 1082,742 1074,850 Z" fill={RED} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
		<path d="M1042,630 C1078,664 1082,742 1074,850 H1036 C1046,760 1040,676 1004,632 C1020,626 1034,624 1042,630 Z" fill={DARK} opacity={0.75} />
		<path d="M408,646 C424,630 446,624 474,622" fill="none" stroke={LIGHT} strokeWidth={9} strokeLinecap="round" />
		<rect x={478} y={598} width={488} height={15} rx={7} fill="#2A211C" stroke={INK} strokeWidth={4} />
		{/* bonnet */}
		<path d="M560,640 C548,700 540,770 536,850 M884,640 C896,700 904,770 908,850" fill="none" stroke={DARK} strokeWidth={6} strokeLinecap="round" />
		<path d="M722,634 V776" stroke={DARK} strokeWidth={6} strokeLinecap="round" />
		<Lamp x={446} />
		<Lamp x={998} />
		<path d="M588,850 V800 Q588,784 604,784 H840 Q856,784 856,800 V850 Z" fill="#2A211C" stroke={CHROME} strokeWidth={7} />
		{/* the « A » of new drivers in France */}
		<g transform="translate(950,672)">
			<circle r={27} fill="#fff" stroke={INK} strokeWidth={5} />
			<text y={14} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={40} fill="#D6342A">
				A
			</text>
		</g>
	</g>
);

// ---------------- what Bertrand wears and holds (his own frame: see bodyFrame) ----------------
export const WHEEL = {x: 0, y: 262, rx: 82, ry: 60};
export const Wheel: React.FC<{turn: number}> = ({turn}) => (
	<g transform={`translate(${WHEEL.x},${WHEEL.y})`}>
		<ellipse rx={WHEEL.rx} ry={WHEEL.ry} fill="none" stroke={INK} strokeWidth={25} />
		<ellipse rx={WHEEL.rx} ry={WHEEL.ry} fill="none" stroke="#7A4B2B" strokeWidth={14} />
		<g transform={`scale(1,${WHEEL.ry / WHEEL.rx}) rotate(${turn})`}>
			<path d="M0,0 L-72,-8 M0,0 L72,-8 M0,0 V74" stroke={INK} strokeWidth={17} strokeLinecap="round" />
			<path d="M0,0 L-72,-8 M0,0 L72,-8 M0,0 V74" stroke={CHROME} strokeWidth={8} strokeLinecap="round" />
			<circle r={19} fill={RED} stroke={INK} strokeWidth={5} />
		</g>
	</g>
);

const wave = (t: number, k: number) => {
	// the tail of the scarf: it hangs when the car is still, and flies when it runs
	const pts: string[] = [];
	const low: string[] = [];
	for (let i = 0; i <= 8; i++) {
		const u = i / 8;
		const w = Math.sin(t * 17 - u * 5.2) * 20 * u * k;
		const x = 60 + u * (34 + 150 * k);
		const y = 160 + u * (130 - 176 * k) + w;
		const h = 22 - u * 3;
		pts.push(`${x},${y - h * (0.4 + 0.6 * k)}`);
		low.unshift(`${x + (1 - k) * 34},${y + h}`);
	}
	return `M${pts.join(' L')} L${low.join(' L')} Z`;
};
export const Scarf: React.FC<{t: number}> = ({t}) => {
	const k = Math.min(1, speedAt(t) / 5);
	return (
		<g>
			<path d={wave(t, k)} fill="#FBF6EA" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
			<path d="M-70,128 C-40,168 46,170 78,126 C92,146 90,176 70,186 C24,206 -36,204 -68,184 C-86,172 -84,146 -70,128 Z" fill="#FBF6EA" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
			<path d="M-48,158 C-14,180 30,180 60,156" fill="none" stroke="#D9CFBA" strokeWidth={5} strokeLinecap="round" />
		</g>
	);
};

// Leather cap and goggles. `down` = the goggles over his eyes.
export const RacingCap: React.FC<{down: number}> = ({down}) => (
	<g>
		<path d="M-118,34 C-146,-62 -104,-150 0,-150 C104,-150 146,-62 118,34 C112,58 92,60 88,40 C90,-4 86,-46 64,-72 C24,-86 -24,-86 -64,-72 C-86,-46 -90,-4 -88,40 C-92,60 -112,58 -118,34 Z" fill="#93592F" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
		<path d="M0,-146 V-82" stroke="#6E3F1E" strokeWidth={5} strokeDasharray="9 7" />
		<path d="M-94,-92 C-82,-116 -62,-130 -38,-136" fill="none" stroke="#C08855" strokeWidth={8} strokeLinecap="round" />
		<g transform={`translate(0,${-104 + down * 106})`}>
			{/* the strap stops at the lenses: they are see-through */}
			<path d="M-114,2 L-86,-6 M114,2 L86,-6" fill="none" stroke={INK} strokeWidth={21} />
			<path d="M-114,2 L-86,-6 M114,2 L86,-6" fill="none" stroke="#3A2A20" strokeWidth={11} />
			{[-1, 1].map((s) => (
				<g key={s} transform={`translate(${s * 45},0)`}>
					<ellipse rx={43} ry={36} fill="#FFD667" fillOpacity={0.35 + 0.35 * (1 - down)} stroke={INK} strokeWidth={15} />
					<ellipse rx={43} ry={36} fill="none" stroke={CHROME} strokeWidth={6.5} />
					<path d="M-24,-14 Q-16,-24 -4,-25" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
				</g>
			))}
			<path d="M-6,-3 H6" stroke={INK} strokeWidth={11} />
		</g>
	</g>
);

// The cup of the first shot: forty times right.
export const Cup: React.FC = () => (
	<g transform="translate(0,14) scale(0.79)">
		<path d="M-56,-86 C-104,-92 -104,-22 -44,-20 M56,-86 C104,-92 104,-22 44,-20" fill="none" stroke={INK} strokeWidth={21} />
		<path d="M-56,-86 C-104,-92 -104,-22 -44,-20 M56,-86 C104,-92 104,-22 44,-20" fill="none" stroke="#E9A91C" strokeWidth={10} />
		<path d="M-64,-104 H64 C66,-40 40,2 12,10 V30 H36 V50 H-36 V30 H-12 V10 C-40,2 -66,-40 -64,-104 Z" fill="#F7C233" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-46,-92 C-46,-56 -38,-30 -24,-16" fill="none" stroke="#FFEBA3" strokeWidth={10} strokeLinecap="round" />
		<text y={-34} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={54} fill="#5B3A00">
			40
		</text>
	</g>
);
