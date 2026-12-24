// What falls into the panel comes down from behind the title pill, so nothing is ever cut on the sides.
// The notebook. The app list and the two pads share one grid (same rows, same amounts at the same place): when the pad
// lands on the app, only the empty column changes, and that is the whole idea of the episode.
import React from 'react';
import {C, E, GEIST, SAFE, ci, fmt, money} from '../ui/kit';
import {Piece} from '../ui/markets';
import {INK as BLUE, Ink, Marked, PAPER, PenHand, Ringed, Ticked, tipOf} from '../ui/paper';
import {lerp} from '../rig/anim';
import {B} from './beats';

const INK = C.ink;
const RED = '#D4322C';
const DAYS = ['LUN', 'MAR', 'MER', 'JEU', 'VEN'];
const RESULT = [50, -40, -60, -50, -80]; // 5 ounces x the move below
const PRICE = [
	[3600, 3610],
	[3612, 3604],
	[3608, 3596],
	[3598, 3588],
	[3606, 3590],
];
const PLAN = [0, 3]; // the two trades that had a reason
const BORED = [1, 2, 4];
const TOP = 912;
const rowY = (i: number) => 1050 + i * 80;
const TOTAL = 1444;
const AMT = 790; // right edge of the amounts
const WHY = 270; // left edge of the reasons
const num = {fontFamily: GEIST, fontVariantNumeric: 'tabular-nums'} as const;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
		<clipPath id="panelBox">
			<rect x={108} y={880} width={860} height={606} />
		</clipPath>
		<g clipPath="url(#panelBox)">{children}</g>
	</svg>
);

// ---------------- faces of the emotion column ----------------
export const Mood: React.FC<{kind: 'calm' | 'yawn' | 'angel'; x: number; y: number; r?: number; k?: number; t?: number}> = ({kind, x, y, r = 31, k = 1, t = 0}) => {
	if (k <= 0) return null;
	const line = {fill: 'none', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round'} as const;
	const gape = 1 + 0.12 * Math.sin(t * 5);
	return (
		<g transform={`translate(${x},${y}) scale(${(k * r) / 31})`}>
			{kind === 'angel' ? (
				<g>
					<ellipse cy={-39} rx={21} ry={7} fill="none" stroke={INK} strokeWidth={10} />
					<ellipse cy={-39} rx={21} ry={7} fill="none" stroke="#F4B820" strokeWidth={5} />
				</g>
			) : null}
			<circle r={31} fill={kind === 'yawn' ? '#C9D6EE' : '#FFD95A'} stroke={INK} strokeWidth={4.5} />
			{kind === 'calm' ? <path d="M-18,-5 q6,7 12,0 M6,-5 q6,7 12,0 M-12,9 q12,11 24,0" {...line} /> : null}
			{kind === 'angel' ? (
				<g>
					<circle cx={-11} cy={-7} r={4.5} fill={INK} />
					<circle cx={11} cy={-7} r={4.5} fill={INK} />
					<path d="M-9,9 q9,9 18,0" {...line} />
				</g>
			) : null}
			{kind === 'yawn' ? (
				<g>
					<path d="M-20,-9 q7,5 13,-1 M7,-10 q6,6 13,1" {...line} />
					<ellipse cy={11} rx={9} ry={11 * gape} fill="#5B1F22" stroke={INK} strokeWidth={4} />
					<path d="M21,-3 q6,9 0,13 q-6,-4 0,-13 Z" fill="#fff" stroke={INK} strokeWidth={3} />
				</g>
			) : null}
		</g>
	);
};

const Amount: React.FC<{v: number; y: number; size?: number; color?: string; scale?: number}> = ({v, y, size = 50, color, scale = 1}) => (
	<text x={AMT} y={y + size * 0.355} textAnchor="end" fontSize={size} fontWeight={800} letterSpacing="-0.01em" fill={color ?? (v > 0 ? C.greenText : C.redText)} {...num} transform={`translate(${AMT - 60},${y}) scale(${scale}) translate(${60 - AMT},${-y})`}>
		{money(v)}
	</text>
);
const Day: React.FC<{i: number; color?: string}> = ({i, color = C.text}) => (
	<text x={148} y={rowY(i) + 14} fontFamily={GEIST} fontSize={39} fontWeight={800} fill={color}>
		{DAYS[i]}
	</text>
);

// ---------------- what the app knows: how much, never why ----------------
export const AppList: React.FC<{t: number}> = ({t}) => {
	const y = ci(t, B.trades, B.trades + 0.2, 34, 0);
	const beat = Math.max(0, 1 - Math.abs(t - B.howMuch - 0.12) / 0.2);
	const col = ci(t, B.howMuch, B.howMuch + 0.14, 0, 1) * (1 - ci(t, B.why, B.why + 0.14, 0, 1));
	return (
		<Svg>
			<g transform={`translate(0,${y})`}>
				<rect x={SAFE.left} y={SAFE.top} width={SAFE.width} height={588} rx={30} fill="#fff" style={{filter: 'drop-shadow(0 10px 22px rgba(40,30,20,0.14))'}} />
				<Piece m="gold" x={194} y={950} s={0.42} />
				<text x={262} y={944} fontFamily={GEIST} fontSize={46} fontWeight={800} fill={C.text}>
					XAU/USD
				</text>
				<text x={262} y={986} fontFamily={GEIST} fontSize={31} fontWeight={500} fill={C.muted}>
					0,05 lot · achats de la semaine
				</text>
				<rect x={634} y={1014} width={170} height={392} rx={18} fill="#FFF0B8" opacity={col} />
				{DAYS.map((d, i) => {
					const cy = rowY(i);
					const q = ci(t, B.why + i * 0.05, B.why + 0.2 + i * 0.05, 0, 1, E.back);
					const up = RESULT[i] > 0;
					return (
						<g key={d}>
							<path d={`M150,${cy - 40} H930`} stroke="#E9E4DA" strokeWidth={2.5} />
							<Day i={i} />
							<text x={WHY} y={cy + 13} fontSize={37} fontWeight={600} fill={C.muted} opacity={1 - ci(t, B.why - 0.06, B.why + 0.06, 0, 1)} {...num}>
								{fmt(PRICE[i][0])} → {fmt(PRICE[i][1])}
							</text>
							{q > 0 ? (
								<g transform={`translate(${WHY + 165},${cy}) scale(${q})`}>
									<rect x={-165} y={-29} width={330} height={58} rx={14} fill="#FFFBEA" stroke={C.ink} strokeWidth={4} strokeDasharray="13 9" />
									<text y={17} textAnchor="middle" fontFamily={GEIST} fontSize={48} fontWeight={900} fill={C.redText}>
										?
									</text>
								</g>
							) : null}
							<Amount v={RESULT[i]} y={cy} scale={1 + beat * 0.12} />
							<path d={up ? `M842,${cy + 15} L862,${cy + 3} L880,${cy + 9} L902,${cy - 9} L924,${cy - 16}` : `M842,${cy - 15} L862,${cy - 4} L880,${cy - 9} L902,${cy + 8} L924,${cy + 16}`} fill="none" stroke={up ? C.green : C.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
						</g>
					);
				})}
				<rect x={134} y={1412} width={812} height={62} rx={18} fill={C.pill} />
				<text x={160} y={TOTAL + 11} fontFamily={GEIST} fontSize={36} fontWeight={700} fill="#fff">
					Total
				</text>
				<text x={AMT} y={TOTAL + 17} textAnchor="end" fontSize={50} fontWeight={900} fill="#FF8C82" {...num}>
					−180{'\u00a0'}$
				</text>
			</g>
		</Svg>
	);
};

// ---------------- the pad: cardboard back, pages, wire on top ----------------
const Page: React.FC<{fill?: string; rule?: boolean; children?: React.ReactNode}> = ({fill = PAPER, rule = true, children}) => (
	<g>
		<rect x={SAFE.left} y={TOP} width={SAFE.width} height={568} rx={14} fill={fill} stroke={INK} strokeWidth={5} />
		{rule ? (
			<g>
				<path d={`M251,${TOP + 28} V1408`} stroke="#EFA9A3" strokeWidth={3.5} />
				{[0, 1, 2, 3].map((i) => (
					<path key={i} d={`M126,${rowY(i) + 40} H954`} stroke="#CBDDF0" strokeWidth={3} />
				))}
			</g>
		) : null}
		{children}
	</g>
);
const Wire: React.FC = () => (
	<g>
		{Array.from({length: 14}, (_, i) => {
			const x = 153 + i * 59.5;
			return (
				<g key={i}>
					<circle cx={x} cy={936} r={9} fill={INK} />
					<path d={`M${x},936 C${x - 15},918 ${x - 13},894 ${x},894 C${x + 11},894 ${x + 11},908 ${x + 6},916`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
					<path d={`M${x},936 C${x - 15},918 ${x - 13},894 ${x},894 C${x + 11},894 ${x + 11},908 ${x + 6},916`} fill="none" stroke="#C4CDD3" strokeWidth={5} strokeLinecap="round" />
				</g>
			);
		})}
	</g>
);
// A page that goes up and over the wire.
const Turning: React.FC<{t: number; at: number; d?: number; children: React.ReactNode}> = ({t, at, d = 0.22, children}) => {
	if (t >= at + d) return null;
	const k = 1 - ci(t, at, at + d, 0, 1, E.exit);
	return (
		<g transform={`translate(0,${TOP}) scale(1,${Math.max(0.001, k)}) translate(0,${-TOP})`}>
			{children}
			{k < 1 ? <rect x={SAFE.left} y={TOP} width={SAFE.width} height={568} rx={14} fill="#1A1410" opacity={(1 - k) * 0.4} /> : null}
		</g>
	);
};
const Heads: React.FC<{color?: string; from?: number; to?: number}> = ({color = C.muted, from = 126, to = 954}) => (
	<g fontFamily={GEIST} fontSize={26} fontWeight={800} letterSpacing="0.05em" fill={color}>
		<text x={WHY} y={992}>
			RAISON
		</text>
		<text x={AMT} y={992} textAnchor="end">
			RÉSULTAT
		</text>
		<text x={878} y={992} textAnchor="middle">
			ÉMOTION
		</text>
		<path d={`M${from},1010 H${to}`} stroke={INK} strokeWidth={4} opacity={0.85} />
	</g>
);

// ---------------- Nino's week, written as he talks ----------------
const WORD = (i: number) => (PLAN.includes(i) ? {text: 'mon plan', em: 4.082} : {text: "je m'ennuyais", em: 6.011});
const SIZE = 58;
const line = (i: number, k: number) => ({x: WHY, y: rowY(i) + 19, size: SIZE, em: WORD(i).em, k});
const SEQ = [0, 3, 1, 2, 4];
const kOf = (t: number, i: number) => ci(t, B.write[i], B.wrote[i], 0, 1, (x) => x);
const penAt = (t: number) => {
	const from = B.dark2 + 0.1;
	if (t < from) return null;
	let last = {x: 1010, y: 1230};
	let at = from;
	for (const i of SEQ) {
		if (t < B.write[i]) {
			const k = ci(t, at, Math.min(B.write[i], at + 0.4), 0, 1, E.inOut);
			const to = tipOf(line(i, 0));
			const shy = i === 4 && k >= 1 ? 1 : 0; // friday: he does not dare
			return {x: lerp(last.x, to.x, k) + shy * (8 + Math.sin(t * 38) * 7), y: lerp(last.y, to.y, k) - Math.sin(Math.PI * k) * 16 - shy * 12 + shy * Math.sin(t * 31) * 5};
		}
		if (t < B.wrote[i]) return tipOf(line(i, kOf(t, i)));
		last = tipOf(line(i, 1));
		at = B.wrote[i];
	}
	const k = ci(t, at, at + 0.3, 0, 1, E.exit);
	return k >= 1 ? null : {x: lerp(last.x, 1030, k), y: lerp(last.y, 1500, k)};
};
const redAt = (t: number) => {
	const w = {x: 300, y: TOTAL + 22, size: 66, em: 2.828};
	const a = B.name - 0.34;
	if (t < a) return null;
	if (t < B.name - 0.12) {
		const k = ci(t, a, B.name - 0.12, 0, 1, E.out);
		return {x: lerp(1000, 148, k), y: lerp(1330, TOTAL, k)};
	}
	if (t < B.name + 0.06) return {x: lerp(148, 262, ci(t, B.name - 0.12, B.name + 0.06, 0, 1)), y: TOTAL - 4};
	const k = ci(t, B.name + 0.16, B.name + 0.66, 0, 1, (x) => x);
	if (k < 1) return tipOf({...w, k});
	const o = ci(t, B.name + 0.66, B.name + 0.95, 0, 1, E.exit);
	return o >= 1 ? null : {x: lerp(490, 1040, o), y: lerp(TOTAL, 1400, o)};
};

const Week: React.FC<{t: number}> = ({t}) => {
	const cancel = ci(t, B.cancel, B.cancel + 0.2, 0, 1);
	const pen = penAt(t);
	const red = redAt(t);
	const named = ci(t, B.name + 0.16, B.name + 0.66, 0, 1, (x) => x);
	return (
		<Page>
			<Heads />
			{DAYS.map((d, i) => {
				const cy = rowY(i);
				const plan = PLAN.includes(i);
				const j = BORED.indexOf(i);
				const done = B.wrote[i] - 0.08;
				const pulse = !plan && t > B.mark ? Math.max(0, Math.sin((t - B.mark) * 7 - j * 0.8)) * 0.1 * (1 - ci(t, B.ring + 0.6, B.ring + 1, 0, 1)) : 0;
				const doing = t >= B.write[i] - 0.1 && t < B.wrote[i];
				return (
					<g key={d} opacity={plan ? 1 - cancel * 0.55 : 1}>
						{plan ? null : <Marked x={WHY - 14} y={cy + 1} w={378} h={56} k={ci(t, B.mark + j * 0.12, B.mark + 0.24 + j * 0.12, 0, 1, E.inOut)} />}
						{doing ? <rect x={136} y={cy - 28} width={104} height={56} rx={12} fill="#FFE04A" opacity={0.85} /> : null}
						<Day i={i} />
						{t < B.write[i] ? <path d={`M${WHY},${cy + 20} H${WHY + 330}`} stroke="#B9AF9E" strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" /> : null}
						<Ink id={'w' + i} {...line(i, kOf(t, i))} text={WORD(i).text} color={BLUE} />
						<Amount v={RESULT[i]} y={cy} />
						{plan && cancel > 0 ? <path d={`M${AMT - 140},${cy + 4} L${AMT - 140 + 152 * ci(t, B.cancel + (i ? 0.12 : 0), B.cancel + (i ? 0.3 : 0.18), 0, 1)},${cy - 6}`} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={cancel} /> : null}
						{t < done ? <circle cx={880} cy={cy} r={29} fill="none" stroke="#B9AF9E" strokeWidth={4} strokeDasharray="4 10" strokeLinecap="round" /> : null}
						<Mood kind={plan ? 'calm' : 'yawn'} x={880} y={cy} k={ci(t, done, done + 0.24, 0, 1, E.back) * (1 + pulse)} t={t + i} />
					</g>
				);
			})}
			<path d="M126,1410 H954" stroke={INK} strokeWidth={4} opacity={0.85} />
			<text x={148} y={TOTAL + 14} fontFamily={GEIST} fontSize={40} fontWeight={800} fill={C.text} opacity={1 - 0.45 * named}>
				Total
			</text>
			{t >= B.name - 0.12 ? <path d={`M148,${TOTAL + 2} L${148 + 114 * ci(t, B.name - 0.12, B.name + 0.06, 0, 1)},${TOTAL - 5}`} stroke={RED} strokeWidth={8} strokeLinecap="round" /> : null}
			<Ink id="ennui" x={300} y={TOTAL + 22} size={66} em={2.828} k={named} text="l'ennui" color={RED} />
			<text x={AMT} y={TOTAL + 21} textAnchor="end" fontSize={60} fontWeight={900} letterSpacing="-0.01em" fill={C.redText} {...num}>
				−180{'\u00a0'}$
			</text>
			<Ringed x={AMT - 94} y={TOTAL} rx={126} ry={31} k={ci(t, B.ring, B.ring + 0.4, 0, 1, E.inOut)} color={RED} width={7} />
			{pen ? <PenHand x={pen.x} y={pen.y} who="nino" pen="#2F55D4" scale={0.92} /> : null}
			{red ? <PenHand x={red.x} y={red.y} who="sacha" pen={RED} scale={0.92} /> : null}
		</Page>
	);
};

// ---------------- the rule: three things to write ----------------
const THREE = [
	{at: B.k1, label: 'RAISON', w: 268},
	{at: B.k2, label: 'RÉSULTAT', w: 326},
	{at: B.k3, label: 'ÉMOTION', w: 304},
];
const RulePage: React.FC<{t: number}> = ({t}) => (
	<Page rule={false}>
		{THREE.map(({at, label, w}, i) => {
			const y = 1048 + i * 154;
			const on = ci(t, at, at + 0.14, 0, 1);
			const ink = ci(t, at + 0.12, at + 0.5, 0, 1, (x) => x);
			return (
				<g key={label}>
					{i ? <path d={`M126,${y - 77} H954`} stroke="#CBDDF0" strokeWidth={4} /> : null}
					<Marked x={240} y={y + 2} w={w} h={70} k={ci(t, at, at + 0.22, 0, 1, E.inOut)} />
					<rect x={152} y={y - 33} width={66} height={66} rx={13} fill="#fff" stroke={on > 0.5 ? INK : '#A69C8B'} strokeWidth={6} />
					<Ticked x={186} y={y - 2} size={56} k={ci(t, at + 0.04, at + 0.3, 0, 1)} />
					<text x={250} y={y + 22} fontFamily={GEIST} fontSize={61} fontWeight={800} fill={on > 0.5 ? C.text : '#A69C8B'}>
						{label}
					</text>
					{i === 0 ? <Ink id="ex0" x={624} y={y + 21} size={66} em={4.082} k={ink} text="mon plan" /> : null}
					{i === 1 ? <Ink id="ex1" x={624} y={y + 21} size={66} em={2.596} k={ink} text={'−50\u00a0$'} color={C.redText} /> : null}
					{i === 2 ? (
						<g>
							<Mood kind="calm" x={664} y={y} r={40} k={ci(t, at + 0.1, at + 0.34, 0, 1, E.back)} />
							<Ink id="ex2" x={722} y={y + 21} size={66} em={2.572} k={ink} text="calme" />
						</g>
					) : null}
				</g>
			);
		})}
	</Page>
);
const BoredPage: React.FC<{t: number}> = ({t}) => {
	const k = ci(t, B.bored, B.strike - 0.1, 0, 1, (x) => x);
	const cut = ci(t, B.strike, B.strike + 0.2, 0, 1, E.out);
	return (
		<Page rule={false}>
			<text x={156} y={1016} fontFamily={GEIST} fontSize={46} fontWeight={800} letterSpacing="0.04em" fill={C.muted}>
				RAISON
			</text>
			<Mood kind="yawn" x={868} y={1010} r={50} t={t} k={ci(t, B.bored, B.bored + 0.25, 0, 1, E.back)} />
			<path d="M170,1210 H910" stroke="#CBDDF0" strokeWidth={5} />
			<Ink id="bored" x={212} y={1180} size={132} em={5.002} k={k} text="je m'ennuie" />
			{k > 0 && k < 1 ? <PenHand {...tipOf({x: 212, y: 1180, size: 132, em: 5.002, k})} who="nino" pen="#2F55D4" /> : null}
			{cut > 0 ? <path d={`M186,1166 L${186 + 720 * cut},${1166 - 52 * cut}`} stroke={RED} strokeWidth={17} strokeLinecap="round" /> : null}
		</Page>
	);
};

export const NinoPad: React.FC<{t: number}> = ({t}) => {
	const k = ci(t, B.book, B.book + 0.15, 0, 1, (x) => x * x);
	const land = t < B.book + 0.15 ? 0 : 1 - ci(t, B.book + 0.15, B.book + 0.4, 0, 1);
	return (
		<Svg>
			<g transform={`translate(0,${-(1 - k) * 610 + Math.sin(land * 9) * land * 7})`}>
				<rect x={SAFE.left} y={TOP + 2} width={SAFE.width} height={568} rx={16} fill="#8A6A48" stroke={INK} strokeWidth={5} />
				{t >= B.page - 0.02 ? <BoredPage t={t} /> : null}
				{t >= B.rule - 0.02 && t < B.page + 0.22 ? (
					<Turning t={t} at={B.page}>
						<RulePage t={t} />
					</Turning>
				) : null}
				{t < B.rule + 0.22 ? (
					<Turning t={t} at={B.rule}>
						<Week t={t} />
					</Turning>
				) : null}
				<Wire />
			</g>
		</Svg>
	);
};

// ---------------- Bertrand's: an old leather one ----------------
const LOSS = [-90, -70, -60, -80, -100];
const BROWN = '#3A2A20';
export const BertrandPad: React.FC<{t: number}> = ({t}) => {
	const k = ci(t, B.cover, B.cover + 0.15, 0, 1, (x) => x * x);
	const land = t < B.cover + 0.15 ? 0 : 1 - ci(t, B.cover + 0.15, B.cover + 0.4, 0, 1);
	const turn = ci(t, B.open, B.open + 0.24, 1, 0, E.exit);
	const off = ci(t, B.peel, B.peel + 0.3, 0, 1, E.exit);
	const inside = t >= B.open;
	return (
		<Svg>
			<g transform={`translate(0,${-(1 - k) * 610 + Math.sin(land * 9) * land * 7})`}>
				<rect x={112} y={SAFE.top} width={852} height={588} rx={24} fill="#7B4A2D" stroke={INK} strokeWidth={6} />
				{inside ? (
					<g>
						<rect x={130} y={906} width={820} height={562} rx={8} fill="#F6EACB" stroke={INK} strokeWidth={4} />
						<path d="M251,908 V1408" stroke="#E2A79C" strokeWidth={3.5} />
						{[0, 1, 2, 3].map((i) => (
							<path key={i} d={`M134,${rowY(i) + 40} H946`} stroke="#DCCBA0" strokeWidth={3} />
						))}
						{/* his mug was here */}
						<path d="M512,1262 a92,92 0 1 1 -30,16" fill="none" stroke="#A8743F" strokeWidth={13} opacity={0.3} strokeLinecap="round" />
						<Heads color="#7A6646" from={134} to={946} />
						{DAYS.map((d, i) => {
							const cy = rowY(i);
							const read = i === 0 ? B.r1 : i === 1 ? B.r2 : i === 4 ? B.peel + 0.12 : null;
							return (
								<g key={d}>
									{read ? <Marked x={WHY - 12} y={cy + 1} w={i === 4 ? 352 : 336} h={54} k={ci(t, read, read + (i === 4 ? 0.3 : 0.5), 0, 1, E.inOut)} color={i === 4 ? '#FFB3A8' : '#FFE04A'} /> : null}
									<Day i={i} color={BROWN} />
									<text x={WHY} y={cy + 17} fontFamily="Kalam" fontWeight={700} fontSize={i === 4 ? 45 : 53} fill={BROWN}>
										{i === 4 ? 'la faute de Nino' : 'pas ma faute'}
									</text>
									<Amount v={LOSS[i]} y={cy} size={i === 4 ? 45 : 48} />
									<Mood kind="angel" x={880} y={cy + 6} r={27} />
								</g>
							);
						})}
						<path d="M134,1410 H946" stroke={INK} strokeWidth={4} opacity={0.85} />
						<text x={148} y={TOTAL + 14} fontFamily={GEIST} fontSize={40} fontWeight={800} fill={BROWN}>
							Total
						</text>
						<Amount v={-400} y={TOTAL - 3} size={50} />
						{off < 1 ? (
							<g transform={`translate(${438 + off * 330},${1370 - off * 330}) rotate(${-2 + off * 46}) scale(${1 + off * 0.12})`} opacity={1 - ci(t, B.peel + 0.2, B.peel + 0.3, 0, 1)}>
								<rect x={-180} y={-37} width={360} height={74} rx={5} fill="#FFE04A" stroke={INK} strokeWidth={4.5} />
								<text y={17} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={50} fill={BROWN}>
									secret
								</text>
							</g>
						) : null}
					</g>
				) : null}
				{turn > 0.001 ? (
					<g transform={`translate(112,0) scale(${turn},1) translate(-112,0)`}>
						<rect x={112} y={SAFE.top} width={852} height={588} rx={24} fill="#8C5533" stroke={INK} strokeWidth={6} />
						<rect x={138} y={918} width={800} height={536} rx={14} fill="none" stroke="#D9A766" strokeWidth={5} strokeDasharray="17 12" />
						<path d="M112,1330 L112,1456 Q112,1480 136,1480 L262,1480 Z M964,1330 L964,1456 Q964,1480 940,1480 L814,1480 Z" fill="#5E3620" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						<rect x={250} y={1016} width={580} height={264} rx={16} fill="#F6EACB" stroke={INK} strokeWidth={6} />
						<text x={540} y={1112} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={72} fill={BROWN}>
							MES TRADES
						</text>
						<Piece m="gold" x={540} y={1200} s={0.62} />
						<path d="M720,1392 a70,70 0 1 1 -22,12" fill="none" stroke="#5E3620" strokeWidth={11} opacity={0.45} strokeLinecap="round" />
						{turn < 1 ? <rect x={112} y={SAFE.top} width={852} height={588} rx={24} fill="#1A1410" opacity={(1 - turn) * 0.45} /> : null}
					</g>
				) : null}
			</g>
		</Svg>
	);
};
