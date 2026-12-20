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

const Head: React.FC<{w: number; top: number; chin: number; j: number; skin: string; shade: string}> = ({w, top, chin, j, skin, shade}) => {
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

const Ear: React.FC<{x: number; y: number; skin: string; flip: 1 | -1}> = ({x, y, skin, flip}) => (
	<g transform={`translate(${x},${y}) scale(${flip},1)`}>
		<path d="M0,-26 C22,-34 34,-6 22,16 C14,30 0,26 -4,18 Z" fill={skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M6,-12 C18,-12 20,6 10,12" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
	</g>
);

const Neck: React.FC<{w: number; skin: string; shade: string}> = ({w, skin, shade}) => (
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

// ======================= INÈS, 34, the mentor =======================
const ines = {skin: '#EDB68F', shade: '#D39570', hair: '#191820', blazer: '#22495A', blazerShade: '#173543', tee: '#F6F2EA'};
export const INES: Spec = {
	id: 'ines',
	skin: ines.skin,
	skinShade: ines.shade,
	lip: '#B5605A',
	iris: '#3F6B4C',
	brow: ines.hair,
	browThick: 8,
	sleeve: ines.blazer,
	sleeveShade: ines.blazerShade,
	cuff: ines.blazerShade,
	armWidth: 42,
	backHair: () => (
		// blunt bob, falls to the jaw
		<path d="M-118,-20 C-126,-110 -70,-142 0,-142 C70,-142 126,-110 118,-20 L122,96 C100,104 84,96 80,84 L-80,84 C-84,96 -100,104 -122,96 Z" fill={ines.hair} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
	),
	ears: () => (
		<g>
			<Ear x={-92} y={14} skin={ines.skin} flip={-1} />
			<Ear x={92} y={14} skin={ines.skin} flip={1} />
			{/* gold hoops */}
			<circle cx={-104} cy={52} r={13} fill="none" stroke={INK} strokeWidth={7} />
			<circle cx={-104} cy={52} r={13} fill="none" stroke="#E7B33A" strokeWidth={4} />
			<circle cx={104} cy={52} r={13} fill="none" stroke={INK} strokeWidth={7} />
			<circle cx={104} cy={52} r={13} fill="none" stroke="#E7B33A" strokeWidth={4} />
		</g>
	),
	headShape: () => <Head w={92} top={-110} chin={108} j={36} skin={ines.skin} shade={ines.shade} />,
	frontHair: () => (
		<g>
			{/* straight blunt fringe + side panels over the cheeks */}
			<path d="M-104,-40 C-108,-112 -60,-128 0,-128 C60,-128 108,-112 104,-40 L104,-56 L-104,-56 Z" fill={ines.hair} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M-100,-62 L100,-62" stroke={INK} strokeWidth={SW} />
			<path d="M-104,-60 C-112,0 -108,60 -96,86 L-84,86 C-90,40 -92,-10 -88,-60 Z" fill={ines.hair} stroke={INK} strokeWidth={4} />
			<path d="M104,-60 C112,0 108,60 96,86 L84,86 C90,40 92,-10 88,-60 Z" fill={ines.hair} stroke={INK} strokeWidth={4} />
			<path d="M-40,-118 q30,-8 60,0" stroke="#3B3A48" strokeWidth={5} fill="none" strokeLinecap="round" />
			{/* pencil tucked behind the right ear */}
			<g transform="translate(116,-34) rotate(28)">
				<rect x={-6} y={-46} width={12} height={84} rx={2} fill="#F2C230" stroke={INK} strokeWidth={4} />
				<path d="M-6,38 L0,54 L6,38 Z" fill="#E9C9A0" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
				<rect x={-6} y={-54} width={12} height={10} rx={2} fill="#E77B8A" stroke={INK} strokeWidth={3.5} />
			</g>
		</g>
	),
	torso: () => (
		<g>
			<Neck w={26} skin={ines.skin} shade={ines.shade} />
			{/* tee */}
			<path d="M-70,150 L70,150 L60,420 L-60,420 Z" fill={ines.tee} stroke={INK} strokeWidth={SW} />
			<path d="M-34,150 Q0,190 34,150" fill={ines.skin} stroke={INK} strokeWidth={SW} />
			{/* blazer */}
			<path d="M-146,420 C-156,250 -138,174 -64,152 L-22,290 L-36,420 Z" fill={ines.blazer} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M146,420 C156,250 138,174 64,152 L22,290 L36,420 Z" fill={ines.blazer} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M146,420 C156,250 138,174 64,152 L80,190 C120,220 118,320 112,420 Z" fill={ines.blazerShade} opacity={0.7} />
			{/* lapels */}
			<path d="M-64,152 L-40,236 L-78,212 L-58,184 Z" fill={ines.blazerShade} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<path d="M64,152 L40,236 L78,212 L58,184 Z" fill={ines.blazerShade} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		</g>
	),
	mouthY: 70,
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

export const CAST = {nino: NINO, ines: INES, bertrand: BERTRAND};
export type CastId = keyof typeof CAST;
