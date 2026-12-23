// A chart that lives, for the episodes where the price itself is the story: a view (which candles, which prices are
// on screen) that moves like a camera, candles that form one after the other, levels, a character's face that waits
// on a level or rides the price, and a big button with the character's hand. HTML and SVG share one projection, so a
// tag always sticks to its price. Everything is a function of time; the episode decides when.
import React from 'react';
import {BASE_POSE, Character, EMO, Emo} from '../rig/Character';
import {Pose} from '../rig/anim';
import {CAST, CastId} from '../rig/cast';
import {Hand} from '../rig/parts';
import {C, Candle, E, GEIST, SAFE, ci} from './kit';

export const PLOT = {x: SAFE.left, y: 900, w: SAFE.width, h: 580} as const;
export type View = {i0: number; i1: number; p0: number; p1: number}; // candle numbers left to right, prices bottom to top

export const viewBetween = (a: View, b: View, k: number): View => ({
	i0: a.i0 + (b.i0 - a.i0) * k,
	i1: a.i1 + (b.i1 - a.i1) * k,
	p0: a.p0 + (b.p0 - a.p0) * k,
	p1: a.p1 + (b.p1 - a.p1) * k,
});

// Candle i is centred on x(i + 0.5).
export const project = (v: View) => ({
	x: (i: number) => PLOT.x + ((i - v.i0) / (v.i1 - v.i0)) * PLOT.w,
	y: (p: number) => PLOT.y + ((v.p1 - p) / (v.p1 - v.p0)) * PLOT.h,
	slot: PLOT.w / (v.i1 - v.i0),
});

const EDGE = {up: C.greenText, down: '#A52A22'};
const shadow = '0 10px 26px rgba(40,30,20,0.18)';

// `shown` candles are complete, the fraction is the one being formed. `ghost` = what could happen: outline only.
export const Candles: React.FC<{data: Candle[]; from?: number; shown: number; view: View; ghost?: boolean; opacity?: number}> = ({data, from = 0, shown, view, ghost, opacity = 1}) => {
	const {x, y, slot} = project(view);
	const w = Math.min(slot * 0.64, 96);
	const out: React.ReactNode[] = [];
	for (let i = from; i < Math.min(data.length, shown); i++) {
		const f = Math.min(1, shown - i);
		const d = data[i];
		const c = d.o + (d.c - d.o) * f;
		const h = Math.max(d.o, c) + (d.h - Math.max(d.o, d.c)) * f;
		const l = Math.min(d.o, c) - (Math.min(d.o, d.c) - d.l) * f;
		const up = d.c >= d.o;
		const top = y(Math.max(d.o, c));
		const bot = y(Math.min(d.o, c));
		const cx = x(i + 0.5);
		const edge = up ? EDGE.up : EDGE.down;
		out.push(
			<g key={i}>
				<line x1={cx} x2={cx} y1={y(h)} y2={y(l)} stroke={edge} strokeWidth={Math.max(4, w * 0.1)} strokeLinecap="round" strokeDasharray={ghost ? '2 10' : undefined} />
				<rect
					x={cx - w / 2}
					y={top}
					width={w}
					height={Math.max(4, bot - top)}
					rx={Math.min(8, w * 0.14)}
					fill={ghost ? 'rgba(31,169,113,0.14)' : up ? C.green : C.red}
					stroke={edge}
					strokeWidth={ghost ? 4 : 3}
					strokeDasharray={ghost ? '12 8' : undefined}
				/>
			</g>,
		);
	}
	return <g opacity={opacity}>{out}</g>;
};

// The price where the story is, for the last candle (same rule as Candles).
export const priceOf = (data: Candle[], shown: number) => {
	const i = Math.min(data.length - 1, Math.max(0, Math.ceil(shown) - 1));
	const d = data[i];
	return d.o + (d.c - d.o) * Math.min(1, shown - i);
};

export const Grid: React.FC<{view: View; prices: number[]}> = ({view, prices}) => {
	const {y} = project(view);
	return (
		<g>
			{prices.map((p) => (
				<line key={p} x1={PLOT.x} x2={PLOT.x + PLOT.w} y1={y(p)} y2={y(p)} stroke="#E2DDD4" strokeWidth={2} />
			))}
		</g>
	);
};

// A horizontal level drawn from left to right (k = 0..1).
export const Level: React.FC<{view: View; price: number; k: number; from?: number; color?: string; width?: number; dash?: string}> = ({view, price, k, from = PLOT.x, color = C.text, width = 6, dash}) => {
	const {y} = project(view);
	return k <= 0 ? null : <line x1={from} x2={from + (PLOT.x + PLOT.w - from) * k} y1={y(price)} y2={y(price)} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />;
};

export const Plot: React.FC<{children: React.ReactNode; opacity?: number; dx?: number}> = ({children, opacity = 1, dx = 0}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity, translate: `${dx}px 0`}}>
		<defs>
			<clipPath id="plot">
				<rect x={PLOT.x - 6} y={PLOT.y - 12} width={PLOT.w + 12} height={PLOT.h + 14} />
			</clipPath>
		</defs>
		<g clipPath="url(#plot)">{children}</g>
	</svg>
);

// A character's head in a disc, with an emotion.
export const Face: React.FC<{id: CastId; size: number; emo?: Emo; pose?: Pose; ring?: string; blink?: number}> = ({id, size, emo = 'neutral', pose = {}, ring = C.ink, blink = 0}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, overflow: 'hidden', background: '#E4EAE1', border: `4px solid ${ring}`, boxSizing: 'border-box', flexShrink: 0}}>
		<svg viewBox="-150 -170 300 300" width="100%" height="100%">
			<Character spec={CAST[id]} pose={{...BASE_POSE, ...EMO[emo], ...pose}} viseme="X" blink={blink} breath={0} layer="body" />
		</svg>
	</div>
);

// Face + a few words in one capsule, anchored by its left edge and its middle.
export const Rider: React.FC<{x: number; y: number; id: CastId; emo?: Emo; pose?: Pose; text?: string; bg: string; scale?: number; rotate?: number; opacity?: number; size?: number}> = ({x, y, id, emo, pose, text, bg, scale = 1, rotate = 0, opacity = 1, size = 86}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y - size / 2,
			height: size,
			display: 'flex',
			alignItems: 'center',
			gap: 14,
			paddingRight: text ? 28 : 0,
			borderRadius: size / 2,
			background: bg,
			boxShadow: shadow,
			fontFamily: GEIST,
			fontSize: 44,
			fontWeight: 800,
			color: '#fff',
			whiteSpace: 'nowrap',
			fontVariantNumeric: 'tabular-nums',
			opacity,
			scale: `${scale}`,
			rotate: `${rotate}deg`,
			transformOrigin: `${size / 2}px 50%`,
		}}
	>
		<Face id={id} size={size} emo={emo} pose={pose} ring={bg} />
		{text ? <span>{text}</span> : null}
	</div>
);

// A label stuck to a price. `side` = which side of x it sits on.
export const Tag: React.FC<{x: number; y: number; side?: 'left' | 'right' | 'center'; text: React.ReactNode; bg?: string; color?: string; size?: number; opacity?: number; pulse?: number; scale?: number}> = ({x, y, side = 'right', text, bg = C.pill, color = '#fff', size = 42, opacity = 1, pulse = 0, scale = 1}) => (
	<div
		style={{
			position: 'absolute',
			...(side === 'left' ? {right: 1080 - x} : {left: x}),
			translate: side === 'center' ? '-50% 0px' : undefined,
			top: y - size * 0.82,
			height: size * 1.64,
			display: 'flex',
			alignItems: 'center',
			padding: `0 ${size * 0.5}px`,
			borderRadius: size * 0.42,
			background: bg,
			color,
			fontFamily: GEIST,
			fontWeight: 800,
			fontSize: size,
			whiteSpace: 'nowrap',
			fontVariantNumeric: 'tabular-nums',
			boxShadow: shadow,
			opacity,
			scale: `${scale * (1 + pulse * 0.12)}`,
			transformOrigin: side === 'right' ? '0% 50%' : '100% 50%',
		}}
	>
		{text}
	</div>
);

// A big button that is really pushed: the edge under it closes on each press.
export const BigButton: React.FC<{t: number; x: number; y: number; w: number; h: number; label: string; press: number[]; done?: string; bg?: string; edge?: string; size?: number; beat?: number; shift?: number}> = ({t, x, y, w, h, label, press, done, bg = C.greenText, edge = '#0D5236', size = 72, beat = 0, shift = 0}) => {
	const down = Math.max(0, ...press.map((p) => 1 - Math.abs(t - p) / 0.09));
	const pressed = press.length > 0 && t >= press[0];
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y + down * 12,
				width: w,
				height: h,
				borderRadius: 34,
				background: pressed && done ? C.pill : bg,
				boxShadow: `0 ${14 - down * 12}px 0 ${pressed && done ? '#000' : edge}, 0 ${24 - down * 14}px 34px rgba(40,30,20,0.22)`,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				fontFamily: GEIST,
				fontWeight: 800,
				fontSize: size,
				letterSpacing: '0.02em',
				color: '#fff',
				whiteSpace: 'nowrap',
				scale: `${(1 + beat * 0.035) * (1 - down * 0.03)}`,
			}}
		>
			{/* `shift` keeps the label clear of the hand that presses */}
			<span style={{translate: `${shift}px 0`}}>{pressed && done ? done : label}</span>
		</div>
	);
};

// The character's own hand, finger tip on (x, y).
const SLEEVE: Record<CastId, {skin: string; cuff: string}> = {
	nino: {skin: CAST.nino.skin, cuff: CAST.nino.sleeve},
	sacha: {skin: CAST.sacha.skin, cuff: CAST.sacha.sleeve},
	bertrand: {skin: CAST.bertrand.skin, cuff: CAST.bertrand.sleeve},
};
export const Finger: React.FC<{x: number; y: number; who: CastId; angle?: number; scale?: number; opacity?: number}> = ({x, y, who, angle = 148, scale = 2.3, opacity = 1}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity}}>
		<g transform={`translate(${x},${y}) rotate(${angle}) scale(${scale}) translate(6,-70)`}>
			<rect x={-29} y={-34} width={56} height={52} rx={14} fill={SLEEVE[who].cuff} stroke={C.ink} strokeWidth={4.5} />
			<Hand shape="point" skin={SLEEVE[who].skin} side={1} />
		</g>
	</svg>
);

// Number that races then settles, with a small landing pulse. Unit at 62 % of the size.
export const Big: React.FC<{x?: number; right?: number; top: number; size: number; value: string; unit?: string; color?: string; pulse?: number; opacity?: number; align?: 'left' | 'center' | 'right'; width?: number}> = ({x = SAFE.left, top, size, value, unit, color = C.text, pulse = 0, opacity = 1, align = 'left', width = SAFE.width}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			width,
			top,
			textAlign: align,
			fontFamily: GEIST,
			fontWeight: 800,
			fontSize: size,
			lineHeight: 1,
			letterSpacing: '-0.03em',
			color,
			whiteSpace: 'nowrap',
			fontVariantNumeric: 'tabular-nums',
			opacity,
			scale: `${1 + pulse * 0.06}`,
			transformOrigin: align === 'left' ? '0% 60%' : align === 'right' ? '100% 60%' : '50% 60%',
		}}
	>
		{value}
		{unit ? <span style={{fontSize: size * 0.62, letterSpacing: 0, marginLeft: size * 0.13}}>{unit}</span> : null}
	</div>
);

// Pop entrance (0..1) with a small overshoot, and a fast exit.
export const pop = (t: number, a: number, b = 1e9) => ({
	scale: 0.6 + 0.4 * ci(t, a, a + 0.26, 0, 1, E.back),
	opacity: Math.min(ci(t, a, a + 0.1, 0, 1), ci(t, b - 0.16, b, 1, 0, E.exit)),
});

// Speech bubble above a face on the chart: x = centre, y = tip of the tail.
export const Say: React.FC<{x: number; y: number; text: string; color?: string; size?: number; scale?: number; opacity?: number}> = ({x, y, text, color = C.text, size = 42, scale = 1, opacity = 1}) => (
	<div style={{position: 'absolute', left: x, top: y, translate: '-50% -100%', scale: `${scale}`, transformOrigin: '50% 100%', opacity, paddingBottom: 18}}>
		<div style={{background: C.card, color, borderRadius: 24, padding: '10px 26px 12px', fontFamily: GEIST, fontWeight: 800, fontSize: size, whiteSpace: 'nowrap', boxShadow: shadow, position: 'relative'}}>
			{text}
			<div style={{position: 'absolute', left: '50%', bottom: -11, width: 26, height: 26, marginLeft: -13, background: C.card, rotate: '45deg', borderRadius: 5}} />
		</div>
	</div>
);

// Tape running backwards, over the whole frame: bars that jump 12 times a second and the two arrows.
export const Rewind: React.FC<{t: number; a: number; b: number; rand: (n: number) => number}> = ({t, a, b, rand}) => {
	if (t < a || t > b) return null;
	const k = Math.floor(t * 12);
	const o = Math.min(ci(t, a, a + 0.08, 0, 1), ci(t, b - 0.12, b, 1, 0));
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
			{[0, 1, 2, 3, 4, 5, 6].map((i) => (
				<rect key={i} x={0} y={rand(k * 7.3 + i * 3.1) * 1480} width={1080} height={6 + rand(k * 2.7 + i) * 26} fill="#fff" opacity={0.18 + rand(k + i * 9.7) * 0.4} />
			))}
			<g transform="translate(540,1180)" fill={C.pill} opacity={0.55 + 0.45 * Math.sin(t * 20)}>
				<path d="M-10,-95 L-10,95 L-140,0 Z" stroke={C.pill} strokeWidth={16} strokeLinejoin="round" />
				<path d="M140,-95 L140,95 L10,0 Z" stroke={C.pill} strokeWidth={16} strokeLinejoin="round" />
			</g>
		</svg>
	);
};
