// Paper and ink, for the episodes where writing is the story: handwriting that appears behind a pen, the hand that holds
// the pen, highlighter, circle and tick drawn by hand, a ruled sheet, a till receipt. SVG, all functions of time.
import React from 'react';
import {HAND_FONT} from '../fonts';
import {CAST, CastId} from '../rig/cast';
import {C, GEIST} from './kit';

export const INK = '#22315E'; // blue ballpoint, 11:1 on the paper
export const PAPER = '#FFFDF6';

// Handwritten text revealed from left to right by the pen (k = 0..1). y = baseline. `em` = width of the text in em, measured
// once (Kalam 700) so that no frame ever depends on a font being ready to measure it.
type InkProps = {id: string; x: number; y: number; size: number; text: string; em: number; k: number; color?: string; opacity?: number};
export const Ink: React.FC<InkProps> = ({id, x, y, size, text, em, k, color = INK, opacity = 1}) => {
	if (k <= 0) return null;
	const front = x + em * size * k;
	const s = size * 0.12; // the letters lean, so does the edge of what is written
	return (
		<g opacity={opacity}>
			<clipPath id={`ink-${id}`}>
				<path d={`M${x - size * 0.2},${y - size * 1.15} H${front + s + (k >= 1 ? size * 0.3 : 0)} L${front - s * 0.5 + (k >= 1 ? size * 0.3 : 0)},${y + size * 0.4} H${x - size * 0.2} Z`} />
			</clipPath>
			<text x={x} y={y} fontFamily={HAND_FONT} fontWeight={700} fontSize={size} fill={color} clipPath={`url(#ink-${id})`}>
				{text}
			</text>
		</g>
	);
};
// Where the tip of the pen is while `Ink` writes with the same numbers: small loops along the line.
export const tipOf = ({x, y, size, em, k}: Pick<InkProps, 'x' | 'y' | 'size' | 'em' | 'k'>) => ({
	x: x + em * size * k,
	y: y - size * (0.3 + 0.27 * Math.sin(k * em * 5.6)),
});

// The character's hand holding a pen, tip on (x, y). It comes from the right and stays compact: from below it would
// cover the legal mention.
export const PenHand: React.FC<{x: number; y: number; who?: CastId; pen?: string; scale?: number; rotate?: number; opacity?: number}> = ({x, y, who = 'sacha', pen = C.blue, scale = 1, rotate = 0, opacity = 1}) => {
	const {skin, skinShade, sleeve} = CAST[who];
	const line = {stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
	return (
		<g transform={`translate(${x},${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
			<g transform="translate(128,34) rotate(16)">
				<rect x={0} y={-39} width={52} height={80} rx={15} fill={sleeve} {...line} />
			</g>
			{/* back of the hand */}
			<path d="M52,-34 C72,-58 118,-52 136,-22 C150,4 146,44 128,62 C104,80 70,72 58,52 C46,32 40,-12 52,-34 Z" fill={skin} {...line} />
			{/* folded fingers */}
			<path d="M66,60 C58,54 54,46 58,38 M84,70 C74,64 70,54 74,46" fill="none" {...line} strokeWidth={5} opacity={0.6} />
			{/* pen, leaning towards the right shoulder */}
			<g transform="rotate(36)">
				<path d="M0,0 L-10,-30 L10,-30 Z" fill={C.ink} {...line} strokeWidth={5} />
				<rect x={-13} y={-168} width={26} height={138} rx={6} fill={pen} {...line} />
				<rect x={-13} y={-168} width={26} height={24} rx={6} fill="#fff" {...line} />
				<path d="M-5,-134 V-44" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
			</g>
			{/* index finger on the pen, thumb under it; the skin lines open both into the hand */}
			<path d="M112,-34 C92,-62 62,-66 42,-54 C32,-47 36,-32 48,-32 C62,-34 74,-28 86,-12 Z" fill={skin} {...line} />
			<path d="M93,-18 L106,-29" stroke={skin} strokeWidth={13} strokeLinecap="round" />
			<path d="M98,20 C78,16 58,2 42,-12 C32,-20 22,-10 28,0 C40,20 62,38 90,42 Z" fill={skin} {...line} />
			<path d="M93,35 L97,27" stroke={skin} strokeWidth={14} strokeLinecap="round" />
			<path d="M126,-4 C132,14 130,34 120,48" fill="none" stroke={skinShade} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
		</g>
	);
};

// Highlighter stroke, drawn before the text (k = 0..1).
export const Marked: React.FC<{x: number; y: number; w: number; h: number; k: number; color?: string}> = ({x, y, w, h, k, color = '#FFE04A'}) =>
	k <= 0 ? null : <path d={`M${x},${y + 3} L${x + w * k},${y - 3}`} stroke={color} strokeWidth={h} strokeLinecap="butt" opacity={0.9} />;

// Circle drawn by hand around (x, y): it starts at the top left and overshoots its own beginning.
export const Ringed: React.FC<{x: number; y: number; rx: number; ry: number; k: number; color?: string; width?: number}> = ({x, y, rx, ry, k, color = C.redText, width = 9}) => {
	if (k <= 0) return null;
	const pts: string[] = [];
	const n = 44;
	for (let i = 0; i <= n; i++) {
		const u = i / n;
		const a = -2.35 + u * 6.9; // a little more than one turn
		const r = 1 + 0.1 * u - 0.05 * Math.sin(a * 2 + 0.6);
		pts.push(`${(x + Math.cos(a) * rx * r).toFixed(1)},${(y + Math.sin(a) * ry * r).toFixed(1)}`);
	}
	return <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 2`} />;
};

export const Ticked: React.FC<{x: number; y: number; size: number; k: number; color?: string; width?: number}> = ({x, y, size, k, color = C.greenText, width = 13}) =>
	k <= 0 ? null : (
		<path
			d={`M${x - size * 0.5},${y} Q${x - size * 0.28},${y + size * 0.14} ${x - size * 0.16},${y + size * 0.42} Q${x + size * 0.1},${y - size * 0.3} ${x + size * 0.62},${y - size * 0.62}`}
			fill="none"
			stroke={color}
			strokeWidth={width}
			strokeLinecap="round"
			strokeLinejoin="round"
			pathLength={1}
			strokeDasharray={`${k} 2`}
		/>
	);

// Ruled sheet held by a piece of tape. The rules are only a texture: they stay very light.
export const Sheet: React.FC<{x: number; y: number; w: number; h: number; rule?: number; margin?: number; tape?: boolean}> = ({x, y, w, h, rule = 44, margin = 0, tape = true}) => (
	<g>
		<rect x={x + 5} y={y + 12} width={w - 10} height={h - 6} rx={6} fill="rgba(40,30,20,0.16)" filter="blur(9px)" />
		<rect x={x} y={y} width={w} height={h} rx={6} fill={PAPER} stroke="#DDD5C4" strokeWidth={2} />
		{Array.from({length: Math.floor((h - 60) / rule)}, (_, i) => (
			<line key={i} x1={x + 2} x2={x + w - 2} y1={y + 60 + i * rule} y2={y + 60 + i * rule} stroke="#DCE6F2" strokeWidth={2} />
		))}
		{margin ? <line x1={x + margin} x2={x + margin} y1={y + 2} y2={y + h - 2} stroke="#F1B9B4" strokeWidth={2.5} /> : null}
		{tape ? <rect x={x + w / 2 - 62} y={y - 16} width={124} height={34} fill="#F4DE97" opacity={0.85} transform={`rotate(-3 ${x + w / 2} ${y})`} /> : null}
	</g>
);

// A till receipt: strip of paper with a torn top edge.
export const strip = (x: number, y: number, w: number, h: number, tooth = 20) => {
	const n = Math.round(w / tooth);
	const s = w / n;
	let d = `M${x},${y + h} V${y + 9}`;
	for (let i = 0; i < n; i++) d += ` l${s / 2},-9 l${s / 2},9`;
	return `${d} V${y + h} Z`;
};
export const Receipt: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode}> = ({x, y, w, h, children}) => (
	<g>
		<path d={strip(x + 4, y + 10, w - 8, h)} fill="rgba(40,30,20,0.18)" filter="blur(9px)" />
		<path d={strip(x, y, w, h)} fill="#FFFFFF" stroke="#D9D2C4" strokeWidth={2} />
		{children}
	</g>
);
// Label on the left, amount on the right, dots in between.
export const ReceiptRow: React.FC<{x: number; w: number; y: number; label: string; value: string; size?: number; color?: string; labelX?: number}> = ({x, w, y, label, value, size = 46, color = C.text, labelX = 0}) => (
	<g fontFamily={GEIST} fontSize={size} fontWeight={700} style={{fontVariantNumeric: 'tabular-nums'}}>
		<text x={x + labelX} y={y} fill={C.text}>
			{label}
		</text>
		<text x={x + w} y={y} textAnchor="end" fill={color} fontWeight={800}>
			{value}
		</text>
	</g>
);
