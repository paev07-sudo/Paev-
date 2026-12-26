import React from 'react';
import {theme} from '../theme';
import {Spec} from './Character';

const INK = theme.color.ink;
const SW = 5;

// Head outline: cranium width w, chin at y = chin, jaw width j.
const headPath = (w: number, top: number, chin: number, j: number) =>
	`M0,${top} C${w * 0.62},${top} ${w},${top + 60} ${w},${10}
   C${w},${chin - 70} ${j + 26},${chin - 6} 0,${chin}
   C${-j - 26},${chin - 6} ${-w},${chin - 70} ${-w},${10}
   C${-w},${top + 60} ${-w * 0.62},${top} 0,${top} Z`;

export const Head: React.FC<{w: number; top: number; chin: number; j: number; skin: string; shade: string}> = ({w, top, chin, j, skin, shade}) => {
	const d = headPath(w, top, chin, j);
	return (
		<g>
			<path d={d} fill={skin} />
			<clipPath id={`hc-${skin}`}>
				<path d={d} />
			</clipPath>
			<g clipPath={`url(#hc-${skin})`}>
				<path d={`M${w * 0.55},${top} C${w * 1.1},${top + 80} ${w * 0.95},${chin - 30} ${j * 0.2},${chin + 10} L${w + 20},${chin + 20} L${w + 20},${top} Z`} fill={shade} opacity={0.55} />
			</g>
			<path d={d} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
		</g>
	);
};

export const Ear: React.FC<{x: number; y: number; skin: string; flip: 1 | -1}> = ({x, y, skin, flip}) => (
	<g transform={`translate(${x},${y}) scale(${flip},1)`}>
		<path d="M0,-26 C22,-34 34,-6 22,16 C14,30 0,26 -4,18 Z" fill={skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M6,-12 C18,-12 20,6 10,12" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
	</g>
);

export const Neck: React.FC<{w: number; skin: string; shade: string}> = ({w, skin, shade}) => (
	<g>
		<path d={`M${-w},80 L${-w},160 L${w},160 L${w},80 Z`} fill={skin} stroke={INK} strokeWidth={SW} />
		<path d={`M${-w + 2},92 Q0,118 ${w - 2},92 L${w - 2},120 L${-w + 2},120 Z`} fill={shade} opacity={0.6} />
	</g>
);

// ======================= NINO, 22, the impulsive one =======================
const nino = {skin: '#B5754A', shade: '#93582F', hair: '#1D130E', hoodie: '#E9A72B', hoodieShade: '#C4861A'};
export const NINO: Spec = {
	id: 'nino',
	skin: nino.skin,
	skinShade: nino.shade,
	lip: nino.shade,
	iris: '#5E3B1C',
	brow: nino.hair,
	browThick: 10,
	sleeve: nino.hoodie,
	sleeveShade: nino.hoodieShade,
	cuff: nino.hoodieShade,
	backHair: () => (
		<g>
			{/* hood behind the neck */}
			<path d="M-120,150 C-130,80 -70,70 0,76 C70,70 130,80 120,150 Z" fill={nino.hoodieShade} stroke={INK} strokeWidth={SW} />
		</g>
	),
	ears: () => (
		<g>
			<Ear x={-96} y={10} skin={nino.skin} flip={-1} />
			<Ear x={96} y={10} skin={nino.skin} flip={1} />
			{/* white earbud */}
			<g transform="translate(106,14)">
				<rect x={-6} y={-8} width={12} height={16} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
				<rect x={-3} y={6} width={6} height={18} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
			</g>
		</g>
	),
	headShape: () => <Head w={98} top={-112} chin={112} j={44} skin={nino.skin} shade={nino.shade} />,
	frontHair: () => {
		// tall curly top: a cluster of curls, short faded sides
		const curls: [number, number, number][] = [
			[-78, -92, 30], [-48, -122, 34], [-10, -134, 36], [30, -128, 35], [66, -106, 32], [86, -78, 24],
			[-90, -66, 22], [-60, -96, 28], [-22, -110, 30], [16, -110, 30], [52, -92, 28],
		];
		return (
			<g>
				{curls.map(([x, y, r], i) => (
					<circle key={'o' + i} cx={x} cy={y} r={r + 3} fill={INK} />
				))}
				{curls.map(([x, y, r], i) => (
					<circle key={'f' + i} cx={x} cy={y} r={r} fill={nino.hair} />
				))}
				{curls.slice(0, 6).map(([x, y, r], i) => (
					<path key={'h' + i} d={`M${x - r * 0.5},${y - r * 0.2} q${r * 0.4},${-r * 0.5} ${r * 0.8},0`} stroke="#4A3528" strokeWidth={4} fill="none" strokeLinecap="round" />
				))}
				{/* faded sides */}
				<path d="M-98,-30 C-100,-60 -92,-74 -80,-80 L-82,-30 Z" fill="#3A2A20" opacity={0.85} />
				<path d="M98,-30 C100,-60 92,-74 80,-80 L82,-30 Z" fill="#3A2A20" opacity={0.85} />
			</g>
		);
	},
	torso: () => (
		<g>
			<Neck w={30} skin={nino.skin} shade={nino.shade} />
			<path d="M-150,420 C-160,240 -140,170 -60,150 C-30,166 30,166 60,150 C140,170 160,240 150,420 Z" fill={nino.hoodie} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M60,150 C140,170 160,240 150,420 L100,420 C110,300 100,200 60,150 Z" fill={nino.hoodieShade} opacity={0.6} />
			{/* hood rim + drawstrings */}
			<path d="M-66,148 C-40,186 40,186 66,148" fill="none" stroke={INK} strokeWidth={SW} />
			<path d="M-22,178 L-26,250 M22,178 L26,250" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
			<path d="M-22,178 L-26,250 M22,178 L26,250" stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={0.4} />
			{/* kangaroo pocket */}
			<path d="M-80,330 L-60,290 L60,290 L80,330" fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
		</g>
	),
};

// ======================= SACHA, 27, the mentor =======================
// Calm, sharp, a little cocky. Chestnut curly mop with curls falling on the forehead (Nino's curls are
// black, short and stacked on top), light stubble, silver chain + one hoop, sunglasses hooked on the tee,
// open charcoal overshirt. Signature: one curl that drops in front of his right eye.
const sacha = {skin: '#D9A27A', shade: '#B98059', hair: '#3B2216', hairHi: '#7A4A2E', jacket: '#2C313B', jacketShade: '#1E222A', tee: '#F7F4EE', silver: '#D7DCE2'};
const Curls: React.FC<{c: [number, number, number][]; fill: string; hi?: string}> = ({c, fill, hi}) => (
	<g>
		{c.map(([x, y, r], i) => (
			<circle key={'o' + i} cx={x} cy={y} r={r + 3.5} fill={INK} />
		))}
		{c.map(([x, y, r], i) => (
			<circle key={'f' + i} cx={x} cy={y} r={r} fill={fill} />
		))}
		{hi
			? c.map(([x, y, r], i) => (
					<path key={'h' + i} d={`M${x - r * 0.45},${y + r * 0.1} a${r * 0.45},${r * 0.45} 0 1 1 ${r * 0.5},${r * 0.35}`} stroke={hi} strokeWidth={3.5} fill="none" strokeLinecap="round" />
				))
			: null}
	</g>
);
export const SACHA: Spec = {
	id: 'sacha',
	skin: sacha.skin,
	skinShade: sacha.shade,
	lip: sacha.shade,
	iris: '#6B4A1F',
	brow: '#2A170E',
	browThick: 11,
	sleeve: sacha.jacket,
	sleeveShade: sacha.jacketShade,
	cuff: sacha.jacketShade,
	armWidth: 46,
	eyeGap: 43,
	backHair: () => (
		// volume behind the head: the mop is wider than the skull
		<Curls
			fill={sacha.hair}
			c={[
				[-108, -70, 30], [-116, -30, 28], [-110, 8, 24], [108, -70, 30], [116, -30, 28], [110, 8, 24],
				[-70, -120, 34], [0, -138, 36], [70, -120, 34],
			]}
		/>
	),
	ears: () => (
		<g>
			<Ear x={-94} y={14} skin={sacha.skin} flip={-1} />
			<Ear x={94} y={14} skin={sacha.skin} flip={1} />
			{/* silver hoop (left) + stud (right) */}
			<circle cx={-100} cy={44} r={9} fill="none" stroke={INK} strokeWidth={6.5} />
			<circle cx={-100} cy={44} r={9} fill="none" stroke={sacha.silver} strokeWidth={3.5} />
			<circle cx={101} cy={32} r={5} fill={sacha.silver} stroke={INK} strokeWidth={3} />
		</g>
	),
	headShape: () => <Head w={94} top={-112} chin={116} j={50} skin={sacha.skin} shade={sacha.shade} />,
	face: (turn) => (
		// light stubble along the jaw and upper lip
		<g transform={`translate(${turn * 2},0)`} opacity={0.32}>
			<path d="M-82,30 C-78,80 -46,108 0,112 C46,108 78,80 82,30 C70,74 44,96 0,98 C-44,96 -70,74 -82,30 Z" fill="#5A3A26" />
			<path d="M-30,60 Q0,52 30,60 L28,66 Q0,60 -28,66 Z" fill="#5A3A26" />
		</g>
	),
	frontHair: () => (
		<g>
			<Curls
				fill={sacha.hair}
				hi={sacha.hairHi}
				c={[
					[-96, -60, 24], [-84, -92, 28], [-52, -118, 30], [-12, -128, 32], [30, -124, 31], [66, -106, 29], [92, -76, 25], [100, -44, 20],
					[-100, -28, 17], [-62, -92, 24], [-24, -100, 24], [18, -100, 24], [54, -88, 22],
					// fringe curls on the forehead
					[-44, -76, 17], [-6, -78, 18], [34, -74, 16],
				]}
			/>
			{/* the signature curl dropping in front of his right eye */}
			<path d="M28,-64 c14,6 14,22 2,26 c-10,3 -14,-8 -6,-12" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
			<path d="M28,-64 c14,6 14,22 2,26 c-10,3 -14,-8 -6,-12" stroke={sacha.hair} strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	),
	torso: () => (
		<g>
			<Neck w={30} skin={sacha.skin} shade={sacha.shade} />
			{/* white tee */}
			<path d="M-74,150 L74,150 L64,420 L-64,420 Z" fill={sacha.tee} stroke={INK} strokeWidth={SW} />
			<path d="M-36,150 Q0,186 36,150" fill={sacha.skin} stroke={INK} strokeWidth={SW} />
			{/* silver chain */}
			<path d="M-36,154 Q0,214 36,154" fill="none" stroke={INK} strokeWidth={7} />
			<path d="M-36,154 Q0,214 36,154" fill="none" stroke={sacha.silver} strokeWidth={4} strokeDasharray="6 3" />
			{/* sunglasses hooked on the collar */}
			<g transform="translate(0,214) rotate(-4)">
				<path d="M-4,0 L4,0" stroke={INK} strokeWidth={5} />
				<path d="M-46,-8 L-4,-8 C-4,14 -14,22 -26,22 C-40,22 -48,10 -46,-8 Z" fill="#1B1E24" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
				<path d="M46,-8 L4,-8 C4,14 14,22 26,22 C40,22 48,10 46,-8 Z" fill="#1B1E24" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
				<path d="M-36,-2 l10,0 M14,-2 l10,0" stroke="#7E8BA0" strokeWidth={3} strokeLinecap="round" />
			</g>
			{/* open overshirt */}
			<path d="M-150,420 C-160,250 -140,174 -66,152 L-48,240 L-44,420 Z" fill={sacha.jacket} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M150,420 C160,250 140,174 66,152 L48,240 L44,420 Z" fill={sacha.jacket} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M150,420 C160,250 140,174 66,152 L82,196 C122,226 120,320 114,420 Z" fill={sacha.jacketShade} opacity={0.75} />
			{/* collar points + chest pocket */}
			<path d="M-66,152 L-34,206 L-74,196 Z" fill={sacha.jacketShade} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<path d="M66,152 L34,206 L74,196 Z" fill={sacha.jacketShade} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<path d="M-124,262 L-80,262 L-80,300 L-124,300 Z" fill="none" stroke="#4A5160" strokeWidth={4} />
		</g>
	),
	mouthY: 74,
};

// ======================= BERTRAND, 52, the stubborn one =======================
const bert = {skin: '#F0B096', shade: '#D58B73', hair: '#B8B2AA', shirt: '#A7C7E6', shirtShade: '#7FA3C9', tie: '#8E2A3A'};
export const BERTRAND: Spec = {
	id: 'bertrand',
	skin: bert.skin,
	skinShade: bert.shade,
	lip: bert.shade,
	iris: '#4A6D93',
	brow: '#8F8981',
	browThick: 12,
	sleeve: bert.shirt,
	sleeveShade: bert.shirtShade,
	cuff: '#FFFFFF',
	armWidth: 50,
	eyeGap: 46,
	ears: () => (
		<g>
			<Ear x={-104} y={12} skin={bert.skin} flip={-1} />
			<Ear x={104} y={12} skin={bert.skin} flip={1} />
		</g>
	),
	headShape: () => (
		<g>
			<Head w={106} top={-118} chin={118} j={58} skin={bert.skin} shade={bert.shade} />
			{/* shine on the bald top */}
			<path d="M-52,-96 q24,-14 50,-12" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.7} />
			{/* forehead lines */}
			<path d="M-40,-72 q40,-8 80,0 M-30,-60 q30,-6 60,0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.35} />
		</g>
	),
	frontHair: () => (
		<g>
			{/* grey tufts above the ears */}
			<path d="M-108,-30 C-126,-50 -110,-80 -86,-78 C-96,-60 -92,-40 -100,10 C-110,0 -114,-14 -108,-30 Z" fill={bert.hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			<path d="M108,-30 C126,-50 110,-80 86,-78 C96,-60 92,-40 100,10 C110,0 114,-14 108,-30 Z" fill={bert.hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
		</g>
	),
	face: (turn) => (
		// thick grey moustache over the upper lip
		<g transform={`translate(${turn * 4},52)`}>
			<path d="M-52,8 C-44,-14 -14,-16 0,-6 C14,-16 44,-14 52,8 C38,4 26,14 0,6 C-26,14 -38,4 -52,8 Z" fill={bert.hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			<path d="M-30,0 l6,8 M-16,-4 l4,9 M16,-4 l-4,9 M30,0 l-6,8" stroke="#8C867E" strokeWidth={3} strokeLinecap="round" />
		</g>
	),
	faceTop: () => (
		// reading glasses pushed up on the forehead
		<g transform="translate(0,-92)">
			<rect x={-78} y={-18} width={64} height={34} rx={12} fill="#DDEBF5" fillOpacity={0.6} stroke="#3A2A20" strokeWidth={6} />
			<rect x={14} y={-18} width={64} height={34} rx={12} fill="#DDEBF5" fillOpacity={0.6} stroke="#3A2A20" strokeWidth={6} />
			<path d="M-14,-4 q14,-8 28,0" stroke="#3A2A20" strokeWidth={6} fill="none" />
			<path d="M-66,-10 l16,0" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
		</g>
	),
	torso: () => (
		<g>
			<Neck w={36} skin={bert.skin} shade={bert.shade} />
			<path d="M-164,420 C-174,240 -150,168 -60,150 L60,150 C150,168 174,240 164,420 Z" fill={bert.shirt} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M60,150 C150,168 174,240 164,420 L110,420 C120,300 108,200 60,150 Z" fill={bert.shirtShade} opacity={0.55} />
			{/* open collar */}
			<path d="M-40,146 L-62,196 L-14,178 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			<path d="M40,146 L62,196 L14,178 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			{/* loosened tie */}
			<g transform="translate(6,0) rotate(-6 0 190)">
				<path d="M-14,184 L14,184 L10,206 L-10,206 Z" fill={bert.tie} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
				<path d="M-10,206 L10,206 L26,340 L0,370 L-24,340 Z" fill={bert.tie} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
				<path d="M-6,240 L14,232 M-10,280 L18,270" stroke="#B04A5A" strokeWidth={5} strokeLinecap="round" />
			</g>
			{/* shirt pocket with a pen */}
			<path d="M64,250 L118,250 L116,300 L66,300 Z" fill="none" stroke={INK} strokeWidth={4} opacity={0.55} />
			<rect x={78} y={226} width={9} height={36} rx={3} fill="#2F55D4" stroke={INK} strokeWidth={3} />
		</g>
	),
	noseY: 36,
	mouthY: 80,
};

export const CAST = {nino: NINO, sacha: SACHA, bertrand: BERTRAND};
export type CastId = keyof typeof CAST;
