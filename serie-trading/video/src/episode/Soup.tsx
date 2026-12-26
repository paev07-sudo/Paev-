// Episode 012: one more step back. The bath is in a soup, and the old lady of episodes 010 and 011 lowers her newspaper for the first time.
// Everything is drawn in the pixels of the view `day` (world.ts), then follows the camera.
import React from 'react';
import {visemeAt} from '../data/time';
import {Pose} from '../rig/anim';
import {BASE_POSE, Character, EMO, Emo, Spec} from '../rig/Character';
import {Ear, Head, Neck} from '../rig/cast';
import {Hand} from '../rig/parts';
import {reach} from '../rig/reach';
import {C, E, GEIST, ci} from '../ui/kit';
import {B} from './beats';
import {FRAME, V, View} from './world';

const INK = C.ink;
const ink = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
export const SKIN = '#EFC6A8', SHADE = '#D79F80', GOLD = '#E2A928';
const HAIR = '#E3E5EA', HAIR_D = '#B9BEC9', KNIT = '#8F6CBB', KNIT_D = '#6D4E99';

// ---- an eye behind a thick lens (rig units, centred on the eye). `r` = radius of the lens
const Lens: React.FC<{side: -1 | 1; r: number; open: number; lookX: number; lookY: number; big: number; id: string}> = ({side, r, open, lookX, lookY, big, id}) => {
	const rx = 33 * big, ry = 37 * big, ir = 19 * big;
	const o = Math.max(0, Math.min(1, open));
	const lid = -ry - 4 + (1 - o) * (2 * ry + 4) + 10 * o;
	return (
		<g>
			<clipPath id={id}>
				<ellipse rx={rx} ry={ry} />
			</clipPath>
			<circle r={r} fill={SKIN} />
			<circle r={r} fill="#DFF1FA" opacity={0.5} />
			<ellipse rx={rx} ry={ry} fill="#fff" />
			<g clipPath={`url(#${id})`}>
				<circle cx={lookX * (rx - ir)} cy={lookY * (ry - ir)} r={ir} fill="#4E86A8" />
				<circle cx={lookX * (rx - ir)} cy={lookY * (ry - ir)} r={ir * 0.5} fill="#120C08" />
				<circle cx={lookX * (rx - ir) - ir * 0.36} cy={lookY * (ry - ir) - ir * 0.4} r={ir * 0.28} fill="#fff" />
				<path d={`M${-rx - 6},${-ry - 8} H${rx + 6} V${lid} Q0,${lid - 12 * o} ${-rx - 6},${lid} Z`} fill={SHADE} />
			</g>
			<ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4.5} />
			<path d={`M${-rx * 0.98},${lid} Q0,${lid - 12 * o} ${rx * 0.98},${lid}`} fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M${side * rx * (0.62 + i * 0.17)},${lid - 3 + i * 2} l${side * (6 + i * 3)},${-11 + i * 2}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
			))}
			<circle r={r} fill="none" stroke={INK} strokeWidth={17} />
			<circle r={r} fill="none" stroke={GOLD} strokeWidth={8.5} />
			<path d={`M${-r * 0.62},${-r * 0.5} q${r * 0.12},-${r * 0.16} ${r * 0.3},-${r * 0.24}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.9} />
		</g>
	);
};

const mamie = (e: {open: number; lookX: number; lookY: number; big: number}): Spec => ({
	id: 'mamie',
	skin: SKIN,
	skinShade: SHADE,
	lip: '#C9685F',
	iris: '#4E86A8',
	brow: '#A9AEBA',
	browThick: 9,
	sleeve: KNIT,
	sleeveShade: KNIT_D,
	cuff: '#C7B0E2',
	armWidth: 46,
	eyeGap: 46,
	backHair: () => (
		<g>
			<circle cx={0} cy={-150} r={42} fill={HAIR} {...ink} />
			<path d="M-24,-164 q24,-18 48,0 M-30,-146 q30,-14 60,0" fill="none" stroke={HAIR_D} strokeWidth={5} strokeLinecap="round" />
			<path d="M-116,30 C-140,-90 -84,-140 0,-140 C84,-140 140,-90 116,30 Z" fill={HAIR} {...ink} />
		</g>
	),
	ears: () => (
		<g>
			<Ear x={-96} y={26} skin={SKIN} flip={-1} />
			<Ear x={96} y={26} skin={SKIN} flip={1} />
			<circle cx={-106} cy={58} r={8} fill="#fff" stroke={INK} strokeWidth={4} />
			<circle cx={106} cy={58} r={8} fill="#fff" stroke={INK} strokeWidth={4} />
		</g>
	),
	headShape: () => <Head w={98} top={-112} chin={112} j={46} skin={SKIN} shade={SHADE} />,
	face: () => (
		<g>
			<path d="M-62,66 q6,16 16,20 M62,66 q-6,16 -16,20 M-20,96 q20,7 40,0" fill="none" stroke={SHADE} strokeWidth={4} strokeLinecap="round" />
			<path d="M-14,-2 q14,-9 28,0" fill="none" stroke={INK} strokeWidth={15} />
			<path d="M-14,-2 q14,-9 28,0" fill="none" stroke={GOLD} strokeWidth={7} />
			<g transform="translate(-53,4)">
				<Lens side={-1} r={43} {...e} id="mamie-l" />
			</g>
			<g transform="translate(53,4)">
				<Lens side={1} r={43} {...e} id="mamie-r" />
			</g>
		</g>
	),
	frontHair: () => (
		<g>
			<path d="M0,-122 C-60,-126 -112,-92 -108,-18 C-96,-24 -92,-54 -66,-72 C-40,-88 -14,-92 0,-104 Z" fill={HAIR} {...ink} />
			<path d="M0,-122 C60,-126 112,-92 108,-18 C96,-24 92,-54 66,-72 C40,-88 14,-92 0,-104 Z" fill={HAIR} {...ink} />
			<path d="M-88,-54 C-78,-80 -52,-98 -24,-106 M88,-54 C78,-80 52,-98 24,-106" fill="none" stroke={HAIR_D} strokeWidth={5} strokeLinecap="round" />
		</g>
	),
	torso: () => (
		<g>
			<Neck w={28} skin={SKIN} shade={SHADE} />
			<path d="M-60,150 L60,150 L70,420 L-70,420 Z" fill="#FFF7E8" {...ink} />
			<path d="M-34,152 Q0,186 34,152" fill={SKIN} {...ink} />
			<path d="M-150,420 C-160,250 -138,176 -58,150 L-34,250 L-40,420 Z" fill={KNIT} {...ink} />
			<path d="M150,420 C160,250 138,176 58,150 L34,250 L40,420 Z" fill={KNIT} {...ink} />
			<path d="M150,420 C160,250 138,176 58,150 L70,196 C118,226 118,320 112,420 Z" fill={KNIT_D} opacity={0.7} />
			{[-3, -2, -1, 0, 1, 2, 3].map((i) => (
				<circle key={i} cx={i * 12.5} cy={184 - Math.abs(i) ** 1.7 * 3.6} r={7.4} fill="#fff" stroke={INK} strokeWidth={3.5} />
			))}
		</g>
	),
	noseY: 50,
	mouthY: 84,
});

const LETTERS: [string, number, number, number][] = [['N', 326, 1346, -14], ['A', 380, 1380, 8], ['S', 452, 1401, -6], ['D', 632, 1402, 10], ['A', 700, 1381, -9], ['Q', 756, 1348, 12]];
const Letter: React.FC<{c: string; x: number; y: number; r: number; s?: number}> = ({c, x, y, r, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s},${s * 0.74}) rotate(${r})`}>
		<text y={19} fontSize={56} fontWeight={900} fontFamily={GEIST} textAnchor="middle" fill="#FFE8A3" stroke={INK} strokeWidth={9} strokeLinejoin="round" style={{paintOrder: 'stroke'}}>
			{c}
		</text>
	</g>
);

const S0 = 0.7, HX = 540, HY = 1114, PIVOT = 984;
// where the bath is: on the soup, then in the spoon, then in front of her nose (px from its place on the soup)
export const lifted = (t: number) => -112 * ci(t, B.lift, B.lift + 0.45, 0, 1, E.back);
export const BLINK = B.stare + 1.08; // her eye in the panel and her eye at the window: the same one
export const inSpoon = (t: number) => t >= B.lift - 0.02;

// maps the pixels of the view `day` to the view v
const follow = (v: View) => {
	const q = v.k / V.day.k;
	const fx = FRAME.x + FRAME.w / 2, fy = FRAME.y + FRAME.h / 2;
	return `translate(${fx + (V.day.cx - v.cx) * v.k - fx * q},${fy + (V.day.cy - v.cy) * v.k - fy * q}) scale(${q})`;
};

export const Kitchen: React.FC<{t: number; v: View; opacity: number; bath: React.ReactNode}> = ({t, v, opacity, bath}) => {
	const down = ci(t, B.paper, B.paper + 0.26, 0, 1, E.out);
	const lean = 1 + 0.13 * ci(t, B.stare + 0.1, B.stare + 0.8, 0, 1, E.inOut); // she comes nearer, her bun stays under the units
	const seen = t > B.spoon - 0.25;
	const emo: Emo = t < B.spoon - 0.25 ? 'stern' : t < B.stare ? 'shock' : 'sceptic';
	const eyes = {open: (t < B.stare + 0.1 ? 1 : 0.86) * (1 - (t > BLINK && t < BLINK + 0.15 ? 1 : 0)), lookX: t < B.spoon - 0.25 ? 0.75 : 0, lookY: t < B.spoon - 0.25 ? -0.25 : t < B.lift ? 0.95 : 0.7 + 0.2 * ci(t, B.stare, B.stare + 0.5, 0, 1), big: 1 + 0.1 * ci(t, B.stare + 0.1, B.stare + 0.8, 0, 1)};
	// the spoon: her hand comes up with it, it goes down into the soup, under the bath, and up with everything
	const rise = ci(t, B.spoon - 0.46, B.spoon - 0.12, 0, 1, E.out);
	const come = ci(t, B.spoon - 0.2, B.lift - 0.05, 0, 1, E.inOut);
	const up = lifted(t);
	const swing = Math.sin(Math.PI * come); // while it turns we see it from its end: shorter, it never passes over her face
	const hand = {x: 776 - 28 * come + 26 * swing, y: 1408 - 196 * rise + 62 * come + up};
	const turn = 128 * (1 - come);
	// the same point in the frame of her body
	const hr = {x: (hand.x - HX) / (S0 * lean), y: ((hand.y - PIVOT) / lean + PIVOT - HY) / S0};
	const arm = reach('r', Math.min(345, hr.x), hr.y + 24, -1, 1.12);
	const pose: Pose = {
		...BASE_POSE,
		...EMO[emo],
		tilt: t < B.stare ? 2.5 * Math.sin(t * 6) : -5,
		headY: (seen ? 6 : 0) + 3 * Math.sin(t * 9) * ci(t, B.paper, B.stare, 1, 0),
		armK: 1.12,
		...(rise > 0.02 ? {rSh: arm.sh, rEl: arm.el, rWr: arm.up, rHand: 'fist'} : {}),
	};
	const tremble = t > B.lift + 0.3 ? 1.4 * Math.sin(t * 21) : 0;
	const bob = Math.sin(t * 2.6) * 3;
	const spoon = (
		<g transform={`translate(${hand.x + tremble},${hand.y}) rotate(${turn}) translate(-208,118)`}>
			<g transform={`translate(208,-118) scale(${1 - 0.42 * swing}) translate(-208,118)`}>
			<path d="M70,-16 C120,-30 150,-70 236,-134" fill="none" stroke={INK} strokeWidth={32} strokeLinecap="round" />
			<path d="M70,-16 C120,-30 150,-70 236,-134" fill="none" stroke="#CDD5DF" strokeWidth={22} strokeLinecap="round" />
			<path d="M84,-26 C124,-40 154,-78 230,-136" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
			<ellipse cx={0} cy={-14} rx={104} ry={24} fill="#9FAAB8" {...ink} />
			{inSpoon(t) ? <g transform="translate(-540,-1392)">{bath}</g> : null}
			<path d="M-104,-14 C-100,34 -48,44 0,44 C48,44 100,34 104,-14 C84,14 40,20 0,20 C-40,20 -84,14 -104,-14 Z" fill="#CDD5DF" {...ink} />
			<path d="M-84,10 C-66,28 -36,33 -8,34" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
			</g>
			<g transform={`translate(-12,10) translate(208,-118) rotate(${-138 - 0.7 * turn}) scale(${S0 * lean})`}>
				<Hand shape="fist" skin={SKIN} side={1} />
			</g>
		</g>
	);
	const afloat = !inSpoon(t);
	return (
		<g opacity={opacity} transform={follow(v)}>
			<rect x={-900} y={-600} width={2900} height={2000} fill="#F7DDA9" />
			<g stroke="#EDCB8B" strokeWidth={26} opacity={0.8}>
				{Array.from({length: 30}, (_, i) => -880 + i * 96).map((x) => (
					<path key={x} d={`M${x},-600 V1400`} />
				))}
			</g>
			{/* the table */}
			<rect x={-900} y={1296} width={2900} height={900} fill="#fff" {...ink} />
			<g fill="#E8604F">
				{Array.from({length: 6}, (_, j) => Array.from({length: 40}, (_, i) => ((i + j) % 2 ? null : <rect key={`${i}-${j}`} x={-900 + i * 72} y={1299 + j * 62} width={72} height={62} opacity={0.9} />)))}
			</g>
			<path d="M-900,1296 H2000" {...ink} />
			{/* her */}
			<g transform={`translate(${HX},${PIVOT}) scale(${lean}) translate(${-HX},${-PIVOT}) translate(${HX},${HY}) scale(${S0})`}>
				<Character spec={mamie(eyes)} pose={pose} viseme={visemeAt('mamie', t)} blink={0} breath={Math.sin(t * 2) * 0.5} layer="body" />
				{rise > 0.02 ? (
					<g>
						<clipPath id="mamie-arm">
							<rect x={0} y={-400} width={900} height={1200} />
						</clipPath>
						<g clipPath="url(#mamie-arm)">
							<Character spec={mamie(eyes)} pose={pose} viseme="X" blink={0} breath={Math.sin(t * 2) * 0.5} layer="arms" />
						</g>
					</g>
				) : null}
			</g>
			{/* her newspaper: up, then down behind the bowl */}
			<g transform={`translate(540,${1140 + 208 * down + 2 * Math.sin(t * 2.2)}) rotate(${-2 + 5 * down}) scale(2.2)`}>
				<path d="M0,-58 L-84,-66 L-84,58 L0,66 L84,58 L84,-66 Z" fill="#FBF8F0" {...ink} strokeWidth={2.6} />
				<path d="M0,-58 V66" stroke={INK} strokeWidth={1.8} opacity={0.5} />
				<path d="M-72,-48 L-12,-42 M12,-42 L72,-48" stroke={INK} strokeWidth={7} />
				<path d="M-72,-32 L-12,-27 M-72,-21 L-12,-16 M-72,30 L-12,35 M-72,41 L-12,46 M12,30 L72,25 M12,42 L56,38" stroke="#B9B2A4" strokeWidth={3.6} strokeLinecap="round" />
				<path d="M14,18 L28,-4 L40,6 L64,-26" fill="none" stroke="#2F62EE" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M-68,20 L-54,2 L-38,12 L-18,-6" fill="none" stroke="#B9B2A4" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
				{[-1, 1].map((k) => (
					<g key={k} transform={`translate(${k * 84},10)`} opacity={k === 1 && rise > 0.02 ? 0 : 1}>
						<rect x={-10} y={-15} width={20} height={31} rx={9} fill={SKIN} stroke={INK} strokeWidth={2.6} />
						<path d="M-10,-5 h18 M-10,5 h18" stroke={INK} strokeWidth={1.6} />
					</g>
				))}
			</g>
			{rise > 0.02 && come <= 0 ? spoon : null}
			{/* the bowl */}
			<path d="M246,1352 C250,1440 372,1500 540,1500 C708,1500 830,1440 834,1352 Z" fill="#fff" {...ink} />
			<path d="M262,1398 Q380,1468 540,1468 Q700,1468 818,1398" fill="none" stroke="#2F62EE" strokeWidth={11} />
			<ellipse cx={540} cy={1352} rx={294} ry={74} fill="#fff" {...ink} />
			<ellipse cx={540} cy={1354} rx={262} ry={59} fill="#EE7A3A" {...ink} />
			<path d="M300,1340 Q420,1304 560,1306" fill="none" stroke="#F9A56B" strokeWidth={9} strokeLinecap="round" />
			{LETTERS.slice(0, 1).concat(LETTERS.slice(5)).map(([c, x, y, r], i) => (
				<Letter key={i} c={c} x={x} y={y + bob * (i ? -1 : 1)} r={r + 4 * Math.sin(t * 2 + i)} />
			))}
			{afloat ? <g transform={`translate(0,${bob}) rotate(${1.5 * Math.sin(t * 2.1)} 540 1360)`}>{bath}</g> : null}
			{afloat ? (
				<g>
					<path d="M430,1368 Q452,1360 470,1368 T510,1368 T550,1368 T590,1368 T632,1368 L640,1400 L424,1400 Z" fill="#EE7A3A" />
					<path d="M448,1366 Q452,1360 470,1368 T510,1368 T550,1368 T590,1368 T622,1366" fill="none" stroke="#FBC093" strokeWidth={6} strokeLinecap="round" />
				</g>
			) : null}
			{LETTERS.slice(1, 5).map(([c, x, y, r], i) => (
				<Letter key={i} c={c} x={x} y={y + bob * (i % 2 ? -1 : 1)} r={r + 4 * Math.sin(t * 2.2 + i * 1.7)} />
			))}
			{/* the spoon, with the bath in it */}
			{rise > 0.02 && come > 0 ? spoon : null}
			{t > B.lift && t < B.lift + 0.9
				? [0, 1, 2, 3, 4].map((i) => {
						const u = (t - B.lift - 0.1 - i * 0.07) / 0.55;
						return u > 0 && u < 1 ? <path key={i} d="M0,-13 C8,-2 9,6 0,9 C-9,6 -8,-2 0,-13 Z" transform={`translate(${476 + i * 32},${1392 + up + 46 + (90 - i * 6) * u * u})`} fill="#EE7A3A" {...ink} strokeWidth={4} /> : null;
					})
				: null}
			{/* steam of the soup */}
			{[0, 1, 2].map((i) => {
				const u = (t * 0.42 + i / 3) % 1;
				const x = [212, 316, 872][i];
				return <path key={i} d="M0,0 C-22,-24 22,-44 0,-70 C-18,-92 12,-106 4,-124" transform={`translate(${x + 8 * Math.sin(t + i)},${1310 - 60 * u})`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.75 * Math.sin(Math.PI * u)} />;
			})}
		</g>
	);
};

// ---- the same eye, at the window of the office (pixels of the scene)
export const WINDOW = {x: 772, y: 92, w: 246, h: 186};
export const GiantEye: React.FC<{lookX: number; lookY: number; open: number; dx?: number}> = ({lookX, lookY, open, dx = 0}) => {
	const cx = WINDOW.x + 128 + dx, cy = WINDOW.y + 104;
	const rx = 104, ry = 78, ir = 47;
	const o = Math.max(0, Math.min(1, open));
	const lid = -ry - 6 + (1 - o) * (2 * ry + 6) + 14 * o;
	return (
		<g>
			<clipPath id="window-hole">
				<rect {...{x: WINDOW.x, y: WINDOW.y, width: WINDOW.w, height: WINDOW.h}} rx={8} />
			</clipPath>
			<clipPath id="giant-eye">
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
			</clipPath>
			<g clipPath="url(#window-hole)">
				<rect x={700} y={40} width={400} height={300} fill={SKIN} />
				<circle cx={cx} cy={cy} r={132} fill="#E7F3F8" opacity={0.55} />
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
				<g clipPath="url(#giant-eye)">
					<circle cx={cx + lookX * (rx - ir)} cy={cy + lookY * (ry - ir)} r={ir} fill="#4E86A8" />
					{Array.from({length: 14}, (_, i) => (
						<path key={i} d={`M0,${ir * 0.55} V${ir * 0.92}`} transform={`translate(${cx + lookX * (rx - ir)},${cy + lookY * (ry - ir)}) rotate(${i * 25.7})`} stroke="#7FB4D2" strokeWidth={4} strokeLinecap="round" />
					))}
					<circle cx={cx + lookX * (rx - ir)} cy={cy + lookY * (ry - ir)} r={ir * 0.5} fill="#120C08" />
					<circle cx={cx + lookX * (rx - ir) - 17} cy={cy + lookY * (ry - ir) - 20} r={13} fill="#fff" />
					<path d={`M${cx - rx - 8},${cy - ry - 10} H${cx + rx + 8} V${cy + lid} Q${cx},${cy + lid - 22 * o} ${cx - rx - 8},${cy + lid} Z`} fill={SHADE} />
				</g>
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={5} />
				<path d={`M${cx - rx},${cy + lid} Q${cx},${cy + lid - 22 * o} ${cx + rx},${cy + lid}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
				<circle cx={cx} cy={cy} r={132} fill="none" stroke={INK} strokeWidth={26} />
				<circle cx={cx} cy={cy} r={132} fill="none" stroke={GOLD} strokeWidth={16} />
			</g>
			<path d={`M${WINDOW.x + 123},90 V280 M770,185 H1020`} stroke={INK} strokeWidth={5} opacity={0.9} />
			<rect x={770} y={90} width={250} height={190} rx={10} fill="none" stroke={INK} strokeWidth={5} />
			<rect x={758} y={276} width={274} height={16} rx={4} fill="#EDE6DA" stroke={INK} strokeWidth={4.5} />
		</g>
	);
};
