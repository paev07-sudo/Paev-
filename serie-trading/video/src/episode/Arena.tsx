// Episode 011: the arena at night. The wall is a giant screen: a candle stands next to the platform, at the height of the bar.
import React from 'react';
import {C, E, GEIST, ci} from '../ui/kit';
import {CW, FLOOR, FRAME, LIFT_X, Y} from './motion';

export const GREEN = '#2BC98A', GREEN_D = '#138A5B', AMBER = '#FFB02E', NIGHT = '#141B30';
const type = {fontFamily: GEIST, fontWeight: 800} as const;

export const Defs: React.FC<{t: number}> = ({t}) => (
	<defs>
		<clipPath id="arena">
			<rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} rx={FRAME.r} />
		</clipPath>
		<linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#0F1526" />
			<stop offset="1" stopColor="#24305A" />
		</linearGradient>
		<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#FFF3CF" stopOpacity="0.5" />
			<stop offset="1" stopColor="#FFF3CF" stopOpacity="0.1" />
		</linearGradient>
		<radialGradient id="halo">
			<stop offset="0" stopColor="#FFC44D" stopOpacity="0.6" />
			<stop offset="1" stopColor="#FFC44D" stopOpacity="0" />
		</radialGradient>
		<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#E2AE72" />
			<stop offset="1" stopColor="#A9723C" />
		</linearGradient>
		{/* a candle that is being made: stripes that run upwards */}
		<pattern id="making" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform={`translate(0,${-((t * 46) % 26)}) rotate(-45)`}>
			<rect width={26} height={26} fill={GREEN} />
			<rect width={11} height={26} fill="#6FE6B8" />
		</pattern>
	</defs>
);

export const Stage: React.FC<{light: number}> = ({light}) => (
	<g>
		<rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} fill="url(#night)" />
		{[3640, 3645, 3650, 3655, 3660, 3665].map((p) => (
			<line key={p} x1={FRAME.x} x2={FRAME.x + FRAME.w} y1={Y(p)} y2={Y(p)} stroke="#8FA3DC" strokeWidth={2} opacity={0.14} />
		))}
		<g opacity={light}>
			<path d={`M${LIFT_X - 130},${FRAME.y - 20} L${LIFT_X - 96},${FRAME.y - 20} L${LIFT_X + 150},${FLOOR + 14} L${LIFT_X - 110},${FLOOR + 14} Z`} fill="url(#beam)" />
			<path d={`M${LIFT_X + 96},${FRAME.y - 20} L${LIFT_X + 130},${FRAME.y - 20} L${LIFT_X + 110},${FLOOR + 14} L${LIFT_X - 150},${FLOOR + 14} Z`} fill="url(#beam)" />
		</g>
		<rect x={FRAME.x} y={FLOOR - 10} width={FRAME.w} height={60} fill="url(#wood)" />
		<path d={`M${FRAME.x},${FLOOR - 10} h${FRAME.w}`} stroke={C.ink} strokeWidth={5} />
		<path d={`M${FRAME.x},${FLOOR + 24} h${FRAME.w}`} stroke="#7A4E25" strokeWidth={4} opacity={0.7} />
		<ellipse cx={LIFT_X} cy={FLOOR + 6} rx={158} ry={13} fill="#FFF3CF" opacity={0.55 * light} />
	</g>
);

// `making` 1: still being made (stripes that run); 0: finished. `melt`: wax that runs down its sides.
export const Candle: React.FC<{x: number; o: number; c: number; h: number; making: number; dim?: number; flash?: number; melt?: number; wick?: string; wickGlow?: number; bodyGlow?: number; w?: number; opacity?: number}> = ({x, o, c, h, making, dim = 0, flash = 0, melt = 0, wick = '#A9F0D0', wickGlow = 0, bodyGlow = 0, w = CW, opacity = 1}) => {
	const top = Y(Math.max(o, c)), bot = Y(Math.min(o, c)), hi = Y(h);
	const height = Math.max(8, bot - top);
	return (
		<g opacity={opacity * (1 - 0.62 * dim)}>
			{hi < top - 1 ? (
				<g>
					{wickGlow > 0 ? <line x1={x} x2={x} y1={hi} y2={top} stroke={wick} strokeWidth={34} strokeLinecap="round" opacity={0.3 * wickGlow} /> : null}
					<line x1={x} x2={x} y1={hi + 5} y2={top} stroke={C.ink} strokeWidth={20 + 6 * wickGlow} strokeLinecap="round" />
					<line x1={x} x2={x} y1={hi + 5} y2={top} stroke={wick} strokeWidth={11 + 6 * wickGlow} strokeLinecap="round" />
				</g>
			) : null}
			{bodyGlow > 0 ? <rect x={x - w / 2 - 13} y={top - 13} width={w + 26} height={height + 26} rx={24} fill={GREEN} opacity={0.35 * bodyGlow} /> : null}
			<rect x={x - w / 2} y={top} width={w} height={height} rx={13} fill={C.ink} stroke={C.ink} strokeWidth={9} />
			<rect x={x - w / 2} y={top} width={w} height={height} rx={13} fill={GREEN} />
			{making > 0 ? <rect x={x - w / 2} y={top} width={w} height={height} rx={13} fill="url(#making)" opacity={making} /> : null}
			<rect x={x + w / 2 - 20} y={top + 4} width={16} height={Math.max(0, height - 8)} rx={8} fill={GREEN_D} opacity={0.45} />
			<rect x={x - w / 2 + 11} y={top + 12} width={9} height={Math.max(0, height - 34)} rx={4.5} fill="#fff" opacity={0.6} />
			{melt > 0 ? (
				<g>
					{[[-0.5, 0.8, 21], [-0.2, 0.34, 17], [0.16, 0.58, 19], [0.5, 1, 22]].map(([u, k, r], i) => {
						const l = 14 + 58 * k * melt;
						const cx = x + u * (w - 6);
						return <path key={i} d={`M${cx - r / 2},${top - 2} L${cx - r / 2},${top + l} a${r / 2},${r / 2} 0 0 0 ${r},0 L${cx + r / 2},${top - 2} Z`} fill="#4BDCA2" stroke={C.ink} strokeWidth={4.5} strokeLinejoin="round" opacity={Math.min(1, melt * 3)} />;
					})}
					<path d={`M${x - w / 2 - 9},${top + 4} Q${x - w * 0.3},${top - 13} ${x},${top - 6} T${x + w / 2 + 9},${top + 4} Q${x},${top + 16} ${x - w / 2 - 9},${top + 4} Z`} fill="#7BEBC0" stroke={C.ink} strokeWidth={4.5} strokeLinejoin="round" opacity={Math.min(1, melt * 3)} />
				</g>
			) : null}
			{flash > 0 ? <rect x={x - w / 2 - 5} y={top - 5} width={w + 10} height={height + 10} rx={16} fill="#fff" opacity={flash} /> : null}
		</g>
	);
};

// drops of wax that run down the wick after the fall
export const Drops: React.FC<{t: number; at: number; x: number; from: number; to: number}> = ({t, at, x, from, to}) => (
	<g>
		{[0, 0.22, 0.5, 0.85, 1.25].map((d, i) => {
			const u = (t - at - d) / 0.6;
			if (u < 0 || u > 1) return null;
			const y0 = from + (i * 53) % 120;
			const y = y0 + (to - y0) * u * u;
			return <path key={i} d={`M${x},${y - 25} C${x + 6},${y - 12} ${x + 12},${y - 5} ${x + 12},${y + 3} A12,12 0 0 1 ${x - 12},${y + 3} C${x - 12},${y - 5} ${x - 6},${y - 12} ${x},${y - 25} Z`} fill="#4BDCA2" stroke={C.ink} strokeWidth={4.5} strokeLinejoin="round" />;
		})}
	</g>
);

// the flame of a real candle, on the tip of the wick
export const Flame: React.FC<{t: number; x: number; y: number; k: number; s?: number}> = ({t, x, y, k, s = 1}) => {
	const w = Math.sin(t * 17) * 3 + Math.sin(t * 29) * 2;
	const h = 1 + 0.07 * Math.sin(t * 23);
	return k <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${s * k},${s * k * h})`}>
			<circle cx={0} cy={-30} r={78} fill="url(#halo)" />
			<path d={`M0,8 C-28,4 -28,-26 -10,-44 C-4,-52 ${-2 + w},-62 ${w},-76 C${12 + w},-58 30,-40 26,-16 C23,2 12,8 0,8 Z`} fill="#FF8A1E" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
			<path d={`M0,4 C-15,2 -15,-16 -5,-27 C0,-33 ${2 + w * 0.5},-38 ${2 + w * 0.6},-47 C10,-36 17,-25 14,-10 C12,0 7,4 0,4 Z`} fill="#FFE27A" />
		</g>
	);
};

// the brass bell at the end of the hour; `ring` = seconds since it was struck
export const Bell: React.FC<{x: number; y: number; ring: number; s?: number}> = ({x, y, ring, s = 1}) => {
	const on = ring >= 0 && ring < 1.2;
	const a = on ? 24 * Math.exp(-ring * 2.6) * Math.sin(ring * 27) : 0;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			{on
				? [0, 1].map((i) => {
						const k = Math.min(1, (ring - i * 0.24) / 0.4);
						return k <= 0 || k >= 1 ? null : <circle key={i} cx={0} cy={36} r={34 + 40 * k} fill="none" stroke="#FFD84A" strokeWidth={7 * (1 - k)} opacity={1 - k} />;
					})
				: null}
			<g transform={`rotate(${a})`}>
				<circle cx={-a * 0.4} cy={62} r={9} fill="#9A6A00" stroke={C.ink} strokeWidth={4} />
				<path d="M-30,54 C-20,46 -25,8 0,6 C25,8 20,46 30,54 Z" fill="#FFC92E" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
				<path d="M-11,44 C-9,28 -8,20 -3,16" fill="none" stroke="#FFF1B8" strokeWidth={5} strokeLinecap="round" />
				<path d="M-34,54 h68" stroke={C.ink} strokeWidth={11} strokeLinecap="round" />
				<path d="M-31,54 h62" stroke="#E5A600" strokeWidth={5} strokeLinecap="round" />
				<circle cx={0} cy={2} r={6} fill="#FFC92E" stroke={C.ink} strokeWidth={4} />
			</g>
		</g>
	);
};

// one hour: the big hand goes round, the hour that has gone by is green
export const Clock: React.FC<{x: number; y: number; r: number; k: number; scale: number; opacity: number}> = ({x, y, r, k, scale, opacity}) => {
	const a = k * Math.PI * 2;
	const px = Math.sin(a) * (r - 15), py = -Math.cos(a) * (r - 15);
	const big = k > 0.5 ? 1 : 0;
	return (
		<g transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
			<circle r={r + 5} fill="#fff" stroke={C.ink} strokeWidth={9} />
			{k >= 0.999 ? <circle r={r - 14} fill={GREEN} /> : k > 0.002 ? <path d={`M0,0 L0,${-(r - 14)} A${r - 14},${r - 14} 0 ${big} 1 ${Math.sin(a) * (r - 14)},${-Math.cos(a) * (r - 14)} Z`} fill={GREEN} /> : null}
			{Array.from({length: 12}, (_, i) => {
				const b = (i * Math.PI) / 6;
				return <line key={i} x1={Math.sin(b) * (r - 3)} y1={-Math.cos(b) * (r - 3)} x2={Math.sin(b) * (r - (i % 3 ? 12 : 18))} y2={-Math.cos(b) * (r - (i % 3 ? 12 : 18))} stroke={C.ink} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" />;
			})}
			<line x1={0} y1={0} x2={Math.sin(a / 12 + 5.24) * r * 0.45} y2={-Math.cos(a / 12 + 5.24) * r * 0.45} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
			<line x1={0} y1={0} x2={px} y2={py} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
			<circle r={9} fill={C.ink} />
		</g>
	);
};

// a brace on the right of a part of the candle
export const Brace: React.FC<{x: number; y0: number; y1: number; k: number; color: string}> = ({x, y0, y1, k, color}) => {
	const m = (y0 + y1) / 2, h = ((y1 - y0) / 2 - 2) * k;
	const d = `M${x},${m - h} h18 V${m + h} h-18 M${x + 18},${m} h16`;
	return k <= 0 ? null : (
		<g fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path d={d} stroke={C.ink} strokeWidth={16} />
			<path d={d} stroke={color} strokeWidth={8} />
		</g>
	);
};

// big word on the wall. Anchored on its left edge, `y` = middle.
export const Word: React.FC<{x: number; y: number; big: string; color: string; size: number; at: number; t: number; end?: number}> = ({x, y, big, color, size, at, t, end = 1e9}) => {
	if (t < at || t >= end) return null;
	const k = ci(t, at, at + 0.26, 0.6, 1, E.back);
	return (
		<g transform={`translate(${x},${y}) scale(${k})`} opacity={Math.min(ci(t, at, at + 0.09, 0, 1), ci(t, end - 0.14, end, 1, 0))}>
			<text x={0} y={size * 0.33} fontSize={size} letterSpacing="-0.01em" fill={color} stroke={NIGHT} strokeWidth={size > 50 ? 12 : 9} strokeLinejoin="round" style={{paintOrder: 'stroke'}} {...type}>
				{big}
			</text>
		</g>
	);
};

// dust when something heavy lands: one cloud on each side, outlined as a whole
const PUFF = [[0, 0.1, 30], [0.42, 0.5, 27], [0.85, 0.12, 25], [1.25, 0.32, 20], [1.62, 0.02, 15]];
export const Dust: React.FC<{t: number; at: number; x: number; y: number; s?: number; color?: string; gap?: number}> = ({t, at, x, y, s = 1, color = '#E8D9C0', gap = 60}) => {
	const u = (t - at) / 0.8;
	if (u < 0 || u > 1) return null;
	const e = 1 - (1 - u) ** 3, r = 0.55 + 0.6 * e - 0.55 * u * u;
	const at2 = (k: number, [dx, dy]: number[]) => ({cx: x + k * (gap + (24 + 62 * e) * dx + 40 * e) * s, cy: y - (10 + 70 * e * dy + 16 * u) * s});
	return (
		<g opacity={Math.min(1, (1 - u) * 2.2)}>
			{[-1, 1].map((k) => (
				<g key={k}>
					{PUFF.map((p, i) => <circle key={i} {...at2(k, p)} r={Math.max(0, p[2] * r * s)} fill={C.ink} stroke={C.ink} strokeWidth={9 * s} />)}
					{PUFF.map((p, i) => <circle key={'f' + i} {...at2(k, p)} r={Math.max(0, p[2] * r * s)} fill={color} />)}
				</g>
			))}
		</g>
	);
};
