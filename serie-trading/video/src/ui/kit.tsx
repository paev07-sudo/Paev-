// Shared UI kit for every episode's bottom panel. Do not put episode-specific timing here.
import React from 'react';
import {interpolate} from 'remotion';
import {UI_FONT} from '../fonts';
import {theme} from '../theme';
export type Candle = {o: number; h: number; l: number; c: number};
import {BASE_POSE, Character, EMO} from '../rig/Character';
import {CAST, CastId} from '../rig/cast';

// Where content is allowed: centred, clear of the TikTok buttons (right 120 px) and of the post text (bottom).
export const SAFE = {left: 120, right: 960, width: 840, top: 892, bottom: 1480} as const;

export const GEIST = UI_FONT;
export const C = theme.color;
export const E = theme.ease;
export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ci = (t: number, a: number, b: number, x: number, y: number, ease = E.out) =>
	interpolate(t, [a, b], [x, y], {...CL, easing: ease});

// Entrance (spring-like, 3 properties) and faster exit.
export const show = (t: number, a: number, b: number, delay = 0) => {
	const i = ci(t, a + delay, a + delay + 0.45, 0, 1, E.enter);
	const o = ci(t, b - 0.22, b, 1, 0, E.exit);
	return {
		opacity: Math.min(i, o),
		translate: `0 ${(1 - i) * 36 - (1 - o) * 24}px`,
		scale: `${0.96 + 0.04 * i}`,
	} as React.CSSProperties;
};

export const fmt = (v: number, dec = 0) => {
	const s = Math.abs(v).toFixed(dec).replace('.', ',');
	const [a, b] = s.split(',');
	const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
	return (v < 0 ? '−' : '') + g + (b ? ',' + b : '');
};
export const money = (v: number) => (v > 0 ? '+' : '') + fmt(Math.round(v)) + '\u00a0$';

// ---------------- avatar ----------------
export const Avatar: React.FC<{id: CastId; size: number}> = ({id, size}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, overflow: 'hidden', background: '#E4EAE1', border: `3px solid ${C.ink}`, flexShrink: 0}}>
		<svg viewBox="-150 -170 300 300" width={size} height={size}>
			<Character spec={CAST[id]} pose={{...BASE_POSE, ...EMO.neutral}} viseme="X" blink={0} breath={0} layer="body" />
		</svg>
	</div>
);

// ---------------- title pill (sits on the seam) ----------------
export const Pill: React.FC<{t: number; items: {a: number; b: number; text: string}[]}> = ({t, items}) => {
	const it = items.find((x) => t >= x.a && t < x.b);
	if (!it) return null;
	const st = show(t, it.a, it.b);
	return (
		<div style={{position: 'absolute', top: 786, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...st}}>
			<div
				style={{
					background: C.pill,
					color: '#fff',
					fontFamily: GEIST,
					fontWeight: 800,
					fontSize: 40,
					letterSpacing: '0.04em',
					padding: '14px 30px 16px',
					borderRadius: 18,
					boxShadow: '0 6px 0 rgba(0,0,0,0.18)',
					whiteSpace: 'nowrap',
				}}
			>
				{it.text}
			</div>
		</div>
	);
};

// ---------------- position card ----------------
export const Card: React.FC<{who: CastId; title: string; sub: React.ReactNode; value: string; valueColor: string; label?: string; style: React.CSSProperties; pulse?: number}> = ({
	who,
	title,
	sub,
	value,
	valueColor,
	label,
	style,
	pulse = 0,
}) => (
	<div
		style={{
			position: 'absolute',
			left: SAFE.left,
			width: SAFE.width,
			boxSizing: 'border-box',
			top: SAFE.top,
			height: 138,
			background: C.card,
			borderRadius: 28,
			boxShadow: '0 10px 30px rgba(40,30,20,0.10), 0 2px 0 rgba(40,30,20,0.06)',
			display: 'flex',
			alignItems: 'center',
			padding: '0 28px',
			gap: 20,
			fontFamily: GEIST,
			...style,
		}}
	>
		<Avatar id={who} size={88} />
		<div style={{flex: 1, minWidth: 0}}>
			<div style={{fontSize: 38, fontWeight: 700, color: C.text, whiteSpace: 'nowrap'}}>{title}</div>
			<div style={{fontSize: 30, fontWeight: 500, color: C.muted, marginTop: 4, whiteSpace: 'nowrap'}}>{sub}</div>
		</div>
		<div style={{textAlign: 'right', whiteSpace: 'nowrap'}}>
			{label ? <div style={{fontSize: 28, fontWeight: 700, color: C.muted, letterSpacing: '0.06em'}}>{label}</div> : null}
			<div style={{fontSize: 62, fontWeight: 800, color: valueColor, fontVariantNumeric: 'tabular-nums', scale: `${1 + pulse * 0.08}`}}>{value}</div>
		</div>
	</div>
);

// ---------------- candle chart ----------------
export type ChartProps = {
	data: Candle[];
	shown: number; // candles revealed, fractional = the last one is forming
	entry: number;
	yMin: number;
	yMax: number;
	stopAt?: number; // price
	stopDraw?: number; // 0..1
	exitIdx?: number;
	dimAfter?: number; // 0..1 dims the candles after exitIdx
	entryLabel: string;
	entryShow: number; // 0..1
	badge?: React.ReactNode;
};
export const X0 = 70;
export const CW = 800; // candle area width
export const Y0 = 1070;
export const CH = 420;

export const Chart: React.FC<ChartProps> = ({data, shown, entry, yMin, yMax, stopAt, stopDraw = 0, exitIdx, dimAfter = 0, entryLabel, entryShow, badge}) => {
	const n = data.length;
	const slot = CW / n;
	const py = (p: number) => Y0 + ((yMax - p) / (yMax - yMin)) * CH;
	const full = Math.floor(shown);
	const frac = shown - full;
	const vis: Candle[] = data.slice(0, full);
	if (full < n && frac > 0) {
		const d = data[full];
		const c = d.o + (d.c - d.o) * frac;
		vis.push({o: d.o, c, h: Math.max(d.o, c, d.o + (d.h - Math.max(d.o, d.c)) * frac), l: Math.min(d.o, c, d.o - (Math.min(d.o, d.c) - d.l) * frac)});
	}
	const last = vis[vis.length - 1];
	const entryP = data[entry].c;
	const ex = X0 + (entry + 0.5) * slot;
	const priceTxt = (p: number) => fmt(4150 + (p - 100) * 10, 1);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			{[0, 1, 2, 3, 4].map((k) => (
				<line key={k} x1={X0} x2={X0 + CW + 40} y1={Y0 + (k * CH) / 4} y2={Y0 + (k * CH) / 4} stroke="#E2DDD4" strokeWidth={2} />
			))}
			<text x={X0} y={Y0 - 22} fontFamily={GEIST} fontSize={24} fontWeight={600} fill={C.muted} letterSpacing="0.06em">
				MARCHÉ FICTIF · H1
			</text>
			{/* entry line */}
			{entryShow > 0 ? (
				<g opacity={entryShow}>
					<line x1={ex} x2={X0 + CW + 20} y1={py(entryP)} y2={py(entryP)} stroke={C.blue} strokeWidth={3} strokeDasharray="10 8" />
					<g transform={`translate(${ex},${py(entryP) - 46}) scale(${0.8 + 0.2 * entryShow})`}>
						<rect x={-64} y={-24} width={128} height={44} rx={10} fill={C.blue} />
						<text x={0} y={7} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={24} fill="#fff">
							{entryLabel}
						</text>
						<path d="M-8,20 L0,30 L8,20 Z" fill={C.blue} />
					</g>
				</g>
			) : null}
			{/* stop line */}
			{stopAt !== undefined && stopDraw > 0 ? (
				<g>
					<line x1={ex} x2={ex + (X0 + CW + 20 - ex) * stopDraw} y1={py(stopAt)} y2={py(stopAt)} stroke={C.red} strokeWidth={5} strokeLinecap="round" />
					<g opacity={ci(stopDraw, 0.6, 1, 0, 1)} transform={`translate(${X0 + 12},${py(stopAt) + 4})`}>
						<rect x={0} y={-22} width={196} height={44} rx={10} fill={C.red} />
						<text x={98} y={9} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={24} fill="#fff">
							STOP · −100 $
						</text>
					</g>
				</g>
			) : null}
			{/* candles */}
			{vis.map((d, i) => {
				const x = X0 + (i + 0.5) * slot;
				const up = d.c >= d.o;
				const col = up ? C.blue : C.amber;
				const top = py(Math.max(d.o, d.c));
				const bot = py(Math.min(d.o, d.c));
				const dim = exitIdx !== undefined && i > exitIdx ? 1 - 0.7 * dimAfter : 1;
				return (
					<g key={i} opacity={dim}>
						<line x1={x} x2={x} y1={py(d.h)} y2={py(d.l)} stroke={up ? '#1E3A9E' : '#B8441F'} strokeWidth={3} />
						<rect x={x - slot * 0.32} y={top} width={slot * 0.64} height={Math.max(3, bot - top)} rx={2} fill={col} stroke={up ? '#1E3A9E' : '#B8441F'} strokeWidth={2} />
					</g>
				);
			})}
			{/* exit marker where the stop would have closed the trade */}
			{exitIdx !== undefined && stopAt !== undefined && dimAfter > 0 ? (
				<g transform={`translate(${X0 + (exitIdx + 0.5) * slot},${py(stopAt)}) scale(${ci(dimAfter, 0, 0.5, 0.4, 1, E.back)})`} opacity={ci(dimAfter, 0, 0.3, 0, 1)}>
					<circle r={22} fill="#fff" stroke={C.red} strokeWidth={5} />
					<path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
				</g>
			) : null}
			{/* live price tag */}
			{last ? (
				<g transform={`translate(${X0 + CW + 6},${py(last.c)})`}>
					<line x1={-CW + (vis.length - 0.5) * slot} x2={0} y1={0} y2={0} stroke={last.c >= entryP ? C.blue : C.red} strokeWidth={2} strokeDasharray="4 6" opacity={0.6} />
					<rect x={0} y={-22} width={118} height={44} rx={10} fill={last.c >= entryP ? C.blue : C.red} />
					<text x={59} y={9} textAnchor="middle" fontFamily={GEIST} fontWeight={700} fontSize={24} fill="#fff" style={{fontVariantNumeric: 'tabular-nums'}}>
						{priceTxt(last.c)}
					</text>
				</g>
			) : null}
			{badge}
		</svg>
	);
};

// reveal candles between two times, eased so the drop accelerates into the word
export const reveal = (t: number, pts: [number, number][]) => {
	let v = pts[0][1];
	for (let i = 1; i < pts.length; i++) {
		const [ta, va] = pts[i - 1];
		const [tb, vb] = pts[i];
		if (t >= ta) v = ci(t, ta, tb, va, vb, E.inOut);
	}
	return v;
};
export const priceAt = (data: Candle[], shown: number) => {
	const full = Math.floor(shown);
	if (full >= data.length) return data[data.length - 1].c;
	const d = data[full];
	return full === 0 && shown === 0 ? d.o : d.o + (d.c - d.o) * (shown - full);
};

