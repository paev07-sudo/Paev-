import React from 'react';
import {theme} from '../theme';

const INK = theme.color.ink;

// ---------- Mouth (Rhubarb visemes A-H, X = rest) ----------
export type Viseme = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';
export type Rest = 'neutral' | 'smile' | 'grin' | 'frown' | 'flat' | 'smirk' | 'o' | 'grimace';

const VIS: Record<Exclude<Viseme, 'X'>, {w: number; u: number; h: number; teeth: boolean; tongue: number}> = {
	A: {w: 40, u: 0, h: 0, teeth: false, tongue: 0},
	B: {w: 50, u: 2, h: 13, teeth: true, tongue: 0},
	C: {w: 58, u: 4, h: 24, teeth: true, tongue: 0.3},
	D: {w: 60, u: 6, h: 40, teeth: true, tongue: 1},
	E: {w: 44, u: 8, h: 28, teeth: false, tongue: 0.6},
	F: {w: 28, u: 7, h: 17, teeth: false, tongue: 0},
	G: {w: 50, u: 2, h: 12, teeth: true, tongue: 0},
	H: {w: 52, u: 5, h: 30, teeth: true, tongue: 0.9},
};

export const Mouth: React.FC<{v: Viseme; rest: Rest; smile: number; id: string; lip: string}> = ({
	v,
	rest,
	smile,
	id,
	lip,
}) => {
	// smile in -1..1 lifts or drops the corners in every shape
	const c = -smile * 8;
	if (v === 'X' || v === 'A') {
		if (v === 'X' && rest === 'o') {
			return (
				<g>
					<ellipse cx={0} cy={4} rx={13} ry={16} fill="#5B1F22" stroke={INK} strokeWidth={4.5} />
				</g>
			);
		}
		if (v === 'X' && (rest === 'grin' || rest === 'grimace')) {
			const up = rest === 'grin' ? -12 : 4;
			const d = `M-34,${up} Q0,${rest === 'grin' ? 26 : 14} 34,${up} Q0,${up - 6} -34,${up} Z`;
			return (
				<g>
					<path d={d} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
					<path d={`M-30,${up + 4} L30,${up + 4}`} stroke={INK} strokeWidth={1.5} opacity={0.35} />
				</g>
			);
		}
		const restCurve: Record<Rest, number> = {
			neutral: 2,
			smile: 10,
			grin: 12,
			frown: -9,
			flat: 0,
			smirk: 6,
			o: 0,
			grimace: -4,
		};
		const k = restCurve[rest] + smile * 8;
		const w = v === 'A' ? 20 : rest === 'smile' || rest === 'smirk' ? 26 : 22;
		if (rest === 'smirk' && v === 'X') {
			return <path d={`M-22,4 Q2,8 26,-8`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
		}
		return (
			<path
				d={`M${-w},${-k * 0.4} Q0,${k} ${w},${-k * 0.4}`}
				fill="none"
				stroke={INK}
				strokeWidth={5}
				strokeLinecap="round"
			/>
		);
	}
	const p = VIS[v];
	const hw = p.w / 2;
	const outer = `M${-hw},${c} Q0,${-p.u * 2 + c * 0.3} ${hw},${c} Q0,${p.h * 2 + c * 0.2} ${-hw},${c} Z`;
	return (
		<g>
			<defs>
				<clipPath id={`m-${id}`}>
					<path d={outer} />
				</clipPath>
			</defs>
			<path d={outer} fill="#5B1F22" />
			<g clipPath={`url(#m-${id})`}>
				{p.teeth ? <rect x={-hw} y={-p.u * 2 - 4 + c * 0.3} width={p.w} height={p.u * 2 + 9} fill="#FFFFFF" /> : null}
				{p.tongue > 0 ? <ellipse cx={0} cy={p.h * 0.95} rx={hw * 0.6} ry={p.h * 0.45 * p.tongue + 3} fill="#D9606A" /> : null}
			</g>
			<path d={outer} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			{v === 'G' ? <path d={`M${-hw * 0.7},${p.h * 0.9} Q0,${p.h * 1.5} ${hw * 0.7},${p.h * 0.9}`} fill="none" stroke={lip} strokeWidth={4} /> : null}
		</g>
	);
};

// ---------- Eye ----------
export const Eye: React.FC<{
	side: -1 | 1;
	open: number; // 0 closed .. 1 normal .. 1.3 wide
	lower: number; // 0..1 lower lid raise (smile / squint)
	lookX: number;
	lookY: number;
	iris: string;
	skin: string;
	id: string;
	rx?: number;
	ry?: number;
	seal?: boolean; // closed: skin under the lid, so that no thin white ring shows (pupils only, the mentor's drawing never changes)
}> = ({side, open, lower, lookX, lookY, iris, skin, id, rx = 27, ry = 31, seal = false}) => {
	const wide = Math.max(0, open - 1);
	const RX = rx * (1 + wide * 0.25);
	const RY = ry * (1 + wide * 0.35);
	const o = Math.max(0, Math.min(1, open));
	const lidY = -RY + (1 - o) * RY * 2.05;
	const lowY = RY - lower * RY * 0.95;
	const ir = 15 * (1 - wide * 0.35);
	const ix = lookX * (RX - ir - 4);
	const iy = lookY * (RY - ir - 4);
	return (
		<g>
			<defs>
				<clipPath id={`e-${id}`}>
					<ellipse cx={0} cy={0} rx={RX} ry={RY} />
				</clipPath>
			</defs>
			<ellipse cx={0} cy={0} rx={RX} ry={RY} fill={seal && o <= 0.08 ? skin : '#FFFFFF'} />
			<g clipPath={`url(#e-${id})`}>
				<circle cx={ix} cy={iy} r={ir} fill={iris} />
				<circle cx={ix} cy={iy} r={ir * 0.5} fill="#120C08" />
				<circle cx={ix - ir * 0.35} cy={iy - ir * 0.4} r={ir * 0.28} fill="#FFFFFF" />
				<circle cx={ix + ir * 0.3} cy={iy + ir * 0.35} r={ir * 0.12} fill="#FFFFFF" opacity={0.8} />
				{/* upper lid */}
				<path d={`M${-RX - 4},${-RY - 6} L${RX + 4},${-RY - 6} L${RX + 4},${lidY} Q0,${lidY + 6 * o} ${-RX - 4},${lidY} Z`} fill={skin} />
				{/* lower lid */}
				<path d={`M${-RX - 4},${RY + 6} L${RX + 4},${RY + 6} L${RX + 4},${lowY} Q0,${lowY - 8 * lower} ${-RX - 4},${lowY} Z`} fill={skin} />
			</g>
			<ellipse cx={0} cy={0} rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={4} opacity={o > 0.08 ? 1 : 0} />
			{/* lash line */}
			<path
				d={`M${-RX - 2},${o > 0.08 ? lidY : 0} Q0,${(o > 0.08 ? lidY : 0) + 6 * o + (o <= 0.08 ? 6 : 0)} ${RX + 2},${o > 0.08 ? lidY : 0}`}
				fill="none"
				stroke={INK}
				strokeWidth={o > 0.08 ? 5 : 5.5}
				strokeLinecap="round"
			/>
			<path d={`M${side * RX * 0.9},${(o > 0.08 ? lidY : 0) - 2} l${side * 8},-6`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
		</g>
	);
};

// ---------- Brow ----------
export const Brow: React.FC<{side: -1 | 1; inner: number; outer: number; furrow: number; color: string; thick: number}> = ({
	side,
	inner,
	outer,
	furrow,
	color,
	thick,
}) => {
	const ix = side * (16 + furrow * 4);
	const iy = -inner * 14 + furrow * 10;
	const ox = side * 70;
	const oy = -outer * 12 + 4;
	const mx = side * 44;
	const my = Math.min(iy, oy) - 10 - inner * 2;
	return (
		<path
			d={`M${ix},${iy} Q${mx},${my} ${ox},${oy}`}
			fill="none"
			stroke={color}
			strokeWidth={thick}
			strokeLinecap="round"
		/>
	);
};

// ---------- Arm (two bones, angles in degrees, 0 = down, + = toward the character's outside) ----------
export type HandShape = 'rest' | 'fist' | 'point' | 'open' | 'flat' | 'phone' | 'one' | 'two' | 'three' | 'thumb' | 'pinch' | 'pinchOpen' | 'shaka';

const dir = (deg: number) => {
	const r = (deg * Math.PI) / 180;
	return [Math.sin(r), Math.cos(r)] as const;
};

export const Arm: React.FC<{
	side: -1 | 1;
	sx: number;
	sy: number;
	sh: number;
	el: number;
	hand: HandShape;
	wrist: number;
	sleeve: string;
	sleeveShade: string;
	skin: string;
	upper?: number;
	fore?: number;
	width?: number;
	cuff?: string;
}> = ({side, sx, sy, sh, el, hand, wrist, sleeve, sleeveShade, skin, upper = 118, fore = 108, width = 46, cuff}) => {
	const [ux, uy] = dir(sh);
	const ex = sx + side * ux * upper;
	const ey = sy + uy * upper;
	const fa = sh - el;
	const [fx, fy] = dir(fa);
	const wx = ex + side * fx * fore;
	const wy = ey + fy * fore;
	const handAngle = side === 1 ? -fa - wrist : fa + wrist; // svg rotation of the hand frame (0 = pointing down)
	return (
		<g>
			<path
				d={`M${sx},${sy} L${ex},${ey} L${wx},${wy}`}
				fill="none"
				stroke={INK}
				strokeWidth={width + 9}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d={`M${sx},${sy} L${ex},${ey} L${wx},${wy}`}
				fill="none"
				stroke={sleeve}
				strokeWidth={width}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path d={`M${sx},${sy} L${ex},${ey}`} fill="none" stroke={sleeveShade} strokeWidth={width * 0.35} strokeLinecap="round" opacity={0.55} transform={`translate(${side * width * 0.22},0)`} />
			{cuff ? <circle cx={wx} cy={wy} r={width * 0.5} fill={cuff} stroke={INK} strokeWidth={4.5} /> : null}
			<g transform={`translate(${wx},${wy}) rotate(${handAngle})`}>
				<Hand shape={hand} skin={skin} side={side} />
			</g>
		</g>
	);
};

// Hand frame: wrist at origin, fingers toward +y. side flips the thumb.
export const Hand: React.FC<{shape: HandShape; skin: string; side: -1 | 1}> = ({shape, skin, side}) => {
	const s = {fill: skin, stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' as const};
	const t = -side; // thumb on the inner side
	const finger = (x: number, len: number, w = 13) => (
		<rect x={x - w / 2} y={18} width={w} height={len} rx={w / 2} {...s} />
	);
	switch (shape) {
		case 'point':
		case 'one':
			return (
				<g>
					{finger(-6, 52)}
					<rect x={-22} y={8} width={42} height={40} rx={17} {...s} />
					<path d={`M${t * 18},20 q${t * 14},4 ${t * 12},20`} {...s} />
				</g>
			);
		case 'two':
			return (
				<g>
					{finger(-12, 50)}
					{finger(4, 54)}
					<rect x={-22} y={8} width={42} height={40} rx={17} {...s} />
					<path d={`M${t * 18},20 q${t * 14},4 ${t * 12},20`} {...s} />
				</g>
			);
		case 'three':
			return (
				<g>
					{finger(-16, 46)}
					{finger(-2, 54)}
					{finger(12, 50)}
					<rect x={-24} y={8} width={46} height={40} rx={17} {...s} />
				</g>
			);
		case 'open':
			return (
				<g>
					{finger(-17, 40, 12)}
					{finger(-5, 48, 12)}
					{finger(7, 46, 12)}
					{finger(18, 38, 11)}
					<rect x={-24} y={4} width={48} height={44} rx={18} {...s} />
					<rect x={t * 26 - 7} y={8} width={14} height={34} rx={7} transform={`rotate(${t * -30} ${t * 20} 10)`} {...s} />
				</g>
			);
		case 'flat':
			return (
				<g>
					<rect x={-24} y={2} width={48} height={70} rx={20} {...s} />
					<path d="M-12,40 v26 M0,42 v28 M12,40 v26" stroke={INK} strokeWidth={2.5} opacity={0.5} />
				</g>
			);
		case 'thumb':
			return (
				<g>
					<rect x={-22} y={6} width={44} height={46} rx={18} {...s} />
					<rect x={t * 22 - 7} y={-30} width={14} height={40} rx={7} {...s} />
				</g>
			);
		case 'phone':
			return (
				<g>
					<rect x={-30} y={18} width={60} height={104} rx={10} fill="#1C1C22" stroke={INK} strokeWidth={4.5} />
					<rect x={-24} y={26} width={48} height={86} rx={5} fill="#3A6BFF" />
					<path d="M-18,92 L-8,80 L2,86 L18,62" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
					<rect x={-24} y={6} width={48} height={40} rx={17} {...s} />
					<rect x={t * 24 - 7} y={30} width={14} height={30} rx={7} {...s} />
				</g>
			);
		case 'pinch': // thumb and index, almost closed or open (episode 012)
		case 'pinchOpen': {
			const g = shape === 'pinch' ? 0 : 1;
			return (
				<g>
					<path d={`M${-t * 8},30 Q${-t * (16 + g * 6)},${62 + g * 4} ${t * (2 - g * 18)},${78 + g * 6}`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
					<path d={`M${t * 14},26 Q${t * (32 + g * 10)},${44 - g * 6} ${t * (19 + g * 22)},${60 - g * 8}`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
					<rect x={-22} y={4} width={44} height={42} rx={17} {...s} />
					<path d={`M${-t * 8},30 Q${-t * (16 + g * 6)},${62 + g * 4} ${t * (2 - g * 18)},${78 + g * 6}`} fill="none" stroke={skin} strokeWidth={13} strokeLinecap="round" />
					<path d={`M${t * 12},24 Q${t * (32 + g * 10)},${44 - g * 6} ${t * (19 + g * 22)},${60 - g * 8}`} fill="none" stroke={skin} strokeWidth={13} strokeLinecap="round" />
					<path d={`M${-t * 20},18 q${t * 10},4 ${t * 14},0 M${-t * 20},29 q${t * 8},4 ${t * 12},0`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.45} strokeLinecap="round" />
				</g>
			);
		}
		case 'shaka': // thumb and little finger out: the surfer's hello (episode 012)
			return (
				<g>
					<rect x={-6.5} y={0} width={13} height={42} rx={6.5} transform={`translate(${t * 17},22) rotate(${-t * 66})`} {...s} />
					<rect x={-6} y={0} width={12} height={40} rx={6} transform={`translate(${-t * 15},34) rotate(${t * 30})`} {...s} />
					<rect x={-23} y={6} width={46} height={44} rx={17} {...s} />
					<path d="M-9,34 v14 M2,34 v15 M12,33 v14" stroke={INK} strokeWidth={2.5} opacity={0.5} strokeLinecap="round" />
				</g>
			);
		case 'fist':
		case 'rest':
		default:
			return (
				<g>
					<rect x={-24} y={6} width={48} height={50} rx={20} {...s} />
					<path d="M-12,40 h24 M-14,28 h26" stroke={INK} strokeWidth={2.5} opacity={0.45} />
					<path d={`M${t * 20},18 q${t * 10},10 ${t * 2},24`} {...s} />
				</g>
			);
	}
};
