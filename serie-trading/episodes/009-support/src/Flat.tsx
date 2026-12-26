// The flat downstairs, seen in section under the office: a red ceiling (resistance), a green floor (support), and the trace of the
// neighbour who jumps between the two. One price = one height, everywhere: yOf() in motion.ts.
import React from 'react';
import {hash} from '../rig/anim';
import {C, E, GEIST, ci} from '../ui/kit';
import {L} from '../data/time';
import {B} from './beats';
import {GLOVES, GoldGuy, Stars, blinkOf, headTop, mixGloves, FEET} from './Guy';
import {BOT, CEIL, ENTRY, FLOOR, HOLE, PEAKS, TOP, VALLEYS, camAt, flight, spot, squeezeFeet, squeezeTop, trail, yOf} from './motion';

export const X0 = 120;
export const X1 = 960;
export const S = 0.62; // size of the gold
const SLAB = 868; // the slab starts under the title pill
const BASE = 1482; // under the lower slab
const COLOR = {ink: '#2B2119', red: '#B92B23', green: '#147A50'} as const;
const shown = (t: number, a: number, b: number, up = 0.18, off = 0.16) => Math.min(ci(t, a, a + up, 0, 1), ci(t, b - off, b, 1, 0, E.exit));

// ---------------- a slab with its name carved in it; the name turns over like a sign ----------------
type Name = {at: number; text: string; bg: string};
const Slab: React.FC<{t: number; y: number; h: number; ty: number; names: Name[]; tail?: React.ReactNode}> = ({t, y, h, ty, names, tail}) => {
	let i = 0;
	names.forEach((n, k) => {
		if (t >= n.at) i = k;
	});
	const now = names[i];
	const u = i === 0 ? 1 : ci(t, now.at, now.at + 0.26, 0, 1, E.inOut);
	const half = u < 0.5;
	const face = half ? names[i - 1] : now;
	const k = Math.abs(Math.cos(Math.PI * u));
	return (
		<g>
			<rect x={X0} y={y} width={X1 - X0} height={h} fill={face.bg} />
			<g transform={`translate(0,${ty}) scale(1,${Math.max(0.03, k)})`}>
				<text x={X0 + 28} y={16} fontFamily={GEIST} fontWeight={800} fontSize={44} letterSpacing="0.02em" fill="#fff" style={{fontVariantNumeric: 'tabular-nums'}}>
					{face.text}
				</text>
			</g>
			{tail}
		</g>
	);
};

export const Tick: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) =>
	k <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<circle r={30} fill="#fff" />
			<path d="M-13,1 L-4,11 L14,-10" fill="none" stroke={COLOR.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
		</g>
	);

// ---------------- the room ----------------
const Room: React.FC<{cam: number; dark: number}> = ({cam, dark}) => {
	const items: React.ReactNode[] = [];
	const first = Math.floor((X0 + cam) / 60) - 1;
	for (let i = first; i < first + 17; i++) if (((i % 2) + 2) % 2 === 0) items.push(<rect key={i} x={i * 60 - cam} y={TOP} width={60} height={BOT - TOP} fill="#F2E3C4" />);
	return (
		<g>
			<rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} fill="#F8EDD5" />
			{items}
			{/* skirting board */}
			<rect x={X0} y={BOT - 26} width={X1 - X0} height={26} fill="#E2CFA6" />
			<path d={`M${X0},${BOT - 26} H${X1}`} stroke={C.ink} strokeWidth={3} opacity={0.28} />
			<rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} fill="url(#spot)" opacity={dark} />
		</g>
	);
};

// ---------------- the trace of the price ----------------
const Trail: React.FC<{t: number; cam: number}> = ({t, cam}) => {
	const pts = trail(t).filter(([w]) => w - cam > X0 - 40);
	const d = pts.map(([w, p], i) => `${i ? 'L' : 'M'}${(w - cam).toFixed(1)},${yOf(p).toFixed(1)}`).join('');
	return (
		<g fill="none" strokeLinejoin="round" strokeLinecap="round">
			<path d={d} stroke={C.ink} strokeWidth={17} />
			<path d={d} stroke="#F4B820" strokeWidth={9} />
		</g>
	);
};

// ---------------- the marks: broken plaster on the ceiling, a worn floor under each landing ----------------
const Crater: React.FC<{x: number; s: number; lit: number; crack: number; seed: number}> = ({x, s, lit, crack, seed}) => (
	<g transform={`translate(${x},${TOP})`}>
		<g transform={`scale(${s})`}>
			<path d="M-46,-27 L-30,-4 L-13,-9 L0,2 L15,-8 L31,-3 L46,-27 Z" fill={lit > 0.5 ? C.capActive : '#6E5B49'} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
			<path d="M-46,-14 L-68,-18 M46,-14 L70,-19 M-20,-8 L-26,-24 M22,-8 L30,-24" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />
		</g>
		{crack > 0 ? (
			<path
				d={[0, 1, 2]
					.map((k) => {
						const dir = k === 0 ? -1 : k === 1 ? 1 : seed % 2 ? 1 : -1;
						const a = 26 + 22 * k;
						return `M${dir * a * 0.6},-12 l${dir * 24 * crack},${-13 * crack} l${dir * 15 * crack},${10 * crack} l${dir * 26 * crack},${-20 * crack}`;
					})
					.join('')}
				fill="none"
				stroke={C.ink}
				strokeWidth={5}
				strokeLinejoin="round"
				strokeLinecap="round"
			/>
		) : null}
	</g>
);

const Digit: React.FC<{x: number; y: number; n: number; k: number; bg: string}> = ({x, y, n, k, bg}) =>
	k <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<circle r={31} fill={bg} stroke="#fff" strokeWidth={5} />
			<text y={14} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={40} fill="#fff">
				{n}
			</text>
		</g>
	);

const popK = (t: number, a: number, b: number) => (t < a || t >= b ? 0 : Math.min(ci(t, a, a + 0.22, 0.3, 1, E.back), ci(t, b - 0.14, b, 1, 0, E.exit)));

// pieces of plaster that fall after a blow
const Crumbs: React.FC<{t: number; at: number; x: number; n: number; big?: number; wide?: number}> = ({t, at, x, n, big = 1, wide = 210}) => {
	const u = t - at;
	if (u < 0 || u > 1.1) return null;
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const a = hash(at * 7 + i * 3.7) - 0.5;
				const b = hash(at * 11 + i * 5.3);
				const y = Math.min(BOT - 6, TOP + 6 + 40 * b * u + 1500 * u * u * (0.7 + 0.5 * b));
				return <rect key={i} x={-7 * big} y={-6 * big} width={14 * big * (0.6 + b)} height={12 * big} rx={2} fill={i % 3 ? '#EADFC8' : '#CDB893'} stroke={C.ink} strokeWidth={3} opacity={ci(u, 0.8, 1.1, 1, 0)} transform={`translate(${x + a * wide * (0.35 + u)},${y}) rotate(${b * 360 + u * 420 * a})`} />;
			})}
		</g>
	);
};

const Burst: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
	const u = t - at;
	if (u < 0 || u > 0.3) return null;
	const k = E.out(u / 0.3);
	return (
		<g transform={`translate(${x},${y})`} opacity={1 - u / 0.3}>
			{[-78, -52, -26, 0, 26, 52, 78].map((a) => (
				<path key={a} transform={`rotate(${a})`} d={`M0,${24 + 52 * k} V${54 + 78 * k}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
			))}
		</g>
	);
};

// The blow, written: the episode must also work with the sound off.
const Shout: React.FC<{t: number; at: number; x: number; y: number; text: string; size: number; r: number; d?: number}> = ({t, at, x, y, text, size, r, d = 0.62}) => {
	const u = t - at;
	if (u < 0 || u > d) return null;
	const k = ci(u, 0, 0.12, 1.7, 1, E.snap);
	return (
		<g transform={`translate(${x + Math.sin(u * 80) * 5 * Math.exp(-u * 9)},${y}) rotate(${r}) scale(${k})`} opacity={Math.min(ci(u, 0, 0.05, 0.4, 1), ci(u, d - 0.14, d, 1, 0))}>
			<text textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={size} letterSpacing="0.01em" fill={C.capActive} stroke={C.ink} strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke fill">
				{text}
			</text>
		</g>
	);
};

// ---------------- the hole after the crash, the light that comes down, and the sign ----------------
export const jag = (x: number, y: number, h: number, w: number) => {
	const n = Math.max(4, Math.round(h / 21));
	const side = (dir: 1 | -1) =>
		Array.from({length: n + 1}, (_, i) => {
			const inner = i > 0 && i < n;
			return [x + dir * (w + (i % 2 ? 4 + 18 * hash(i * 3.7 + dir) : -4 - 13 * hash(i * 5.1 + dir))), y + (h * (i + (inner ? 0.62 * (hash(i * 2.9 + dir * 4) - 0.5) : 0))) / n];
		});
	const l = side(-1);
	const r = side(1).reverse();
	return 'M' + [...l, ...r].map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z';
};

const Sign: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
	const u = t - at;
	if (u < 0) return null;
	const drop = ci(u, 0, 0.22, -170, 0, E.out);
	const a = Math.sin(u * 5.6) * 9 * Math.exp(-u * 0.75) + Math.sin(u * 1.7) * 1.6;
	return (
		<g transform={`translate(${x},${y + drop}) rotate(${a})`} opacity={ci(u, 0, 0.06, 0, 1)}>
			<path d="M-84,104 L0,0 L84,104" fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
			<circle r={9} fill={C.ink} />
			<rect x={-138} y={100} width={276} height={112} rx={14} fill="#fff" stroke={C.ink} strokeWidth={7} />
			<rect x={-124} y={114} width={248} height={84} rx={8} fill="none" stroke={C.red} strokeWidth={5} />
			<text y={174} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={54} fill={C.redText} letterSpacing="0.02em">
				À LOUER
			</text>
		</g>
	);
};

// ---------------- the neighbour downstairs ----------------
export const guyAt = (t: number) => {
	if (t >= B.crash) return {x: HOLE, y: flight(t)};
	const p = spot(t);
	const k = (p.p - FLOOR) / (CEIL - FLOOR);
	return {x: p.w - camAt(t), y: yOf(p.p) - FEET * S + k * (headTop(S) + FEET * S)};
};

const Neighbour: React.FC<{t: number}> = ({t}) => {
	const {x, y} = guyAt(t);
	const air = Math.abs(spot(t + 0.02).p - spot(t - 0.02).p) > 1.2;
	const up = spot(t + 0.02).p > spot(t - 0.02).p + 1.2;
	const top = squeezeTop(t);
	const feet = squeezeFeet(t);
	const near = (a: number, d: number) => t >= a && t < a + d;
	const dizzy = near(B.boom1, 1.0) || near(B.boom2, 0.9) ? 1 : 0;
	const hi = shown(t, B.neighbour, B.jump2 - 0.72, 0.2, 0.2); // « le voisin du dessous » : he waves at us
	const rub = Math.max(shown(t, B.floor1 + 0.2, B.neighbour, 0.2, 0.2), shown(t, B.floor2 + 0.2, B.ceiling - 0.1, 0.2, 0.2));
	const ready = ci(t, B.helmet + 0.3, B.helmet + 0.5, 0, 1);
	const helmet = ci(t, B.helmet - 0.18, B.helmet, 0, 1, (v) => v * v);
	const gloves = air ? mixGloves(GLOVES.down, GLOVES.up, up ? 1 : 0.55) : ready > 0 ? mixGloves(GLOVES.hips, GLOVES.knees, ready) : t >= B.helmet - 0.2 ? GLOVES.hips : hi > 0 ? mixGloves(GLOVES.down, [[-142, 42], [150 + Math.sin(t * 15) * 20, -108]], hi) : mixGloves(GLOVES.down, GLOVES.rub, rub);
	// a hop on the spot on "il rebondit"
	const h = ci(t, B.hop, B.hop + 0.18, 0, 1, E.out) - ci(t, B.hop + 0.18, B.hop + 0.36, 0, 1, (v) => v * v);
	const land = t > B.hop + 0.36 && t < B.hop + 0.56 ? 1 - (t - B.hop - 0.36) / 0.2 : 0;
	const lookUp = t >= B.res - 0.1 && t < B.res + 0.9 ? 1 : 0;
	const looks =
		t < B.boom1 ? {lookX: 0.35, lookY: -0.75} // the ceiling is coming
		: t < B.jump2 - 0.62 ? {lookX: 0, lookY: 0}
		: t < B.boom2 ? {lookX: 0.25, lookY: -0.8}
		: t < B.bumps ? {lookX: 0, lookY: 0.1}
		: t < B.res - 0.1 ? {lookX: -0.75, lookY: -0.6} // his three marks
		: lookUp ? {lookX: 0, lookY: -0.9}
		: t < B.up - 0.2 ? {lookX: -0.8, lookY: -0.5} // Nino, on the curve
		: t < B.low ? {lookX: 0.85, lookY: t < B.down ? -0.6 : 0.1} // the two blocks
		: t < B.buyLow ? {lookX: 0, lookY: 0.75}
		: t < B.rule ? {lookX: 0.9, lookY: t < B.stop ? 0 : 0.5}
		: t < B.top ? {lookX: 0, lookY: -0.2}
		: t < B.bottom ? {lookX: -0.3, lookY: -0.9}
		: t < B.ask ? {lookX: -0.4, lookY: 0.8}
		: t < B.hush ? {lookX: 0, lookY: -0.8}
		: t < B.hush + 0.32 ? {lookX: 0, lookY: 0} // he looks at us…
		: {lookX: 0.35, lookY: -0.95}; // …then at the ceiling
	const bump = (a: number) => (t < a ? 0 : 1 + 0.5 * Math.max(0, 1 - Math.abs(t - a - 0.12) / 0.12));
	const lit = (i: number) => 0.32 * Math.max(0, 1 - Math.abs(t - (B.bumps + i * 0.24) - 0.1) / 0.16); // each bump swells with its number
	const blink = blinkOf(t, 4);
	const squint = dizzy ? 0.86 : t >= B.hush + 0.32 ? 0.62 : 1;
	return (
		<g>
			<GoldGuy
				id="nb"
				t={t}
				x={x}
				y={y - h * 92}
				s={S}
				squash={Math.max(top * 1.25, feet, land)}
				pin={top > 0 ? 'head' : 'feet'}
				r={air ? (up ? 5 : -7) : 0}
				open={(dizzy ? 1 : blink) * squint * (top > 0.35 ? 0.12 : 1)}
				worry={t < B.helmet ? (dizzy || air ? 1 : 0.45 * (1 - hi)) : 0}
				smile={t >= B.helmet && t < B.hush + 0.32 ? 0.6 : hi * 0.8}
				mouth={hi > 0.5 ? 'smile' : 'none'}
				dizzy={dizzy}
				gloves={gloves}
				bumps={[1 + lit(0), bump(B.boom1) + lit(1), bump(B.boom2) + lit(2)]}
				helmet={t >= B.helmet - 0.18 ? helmet : 0}
				{...looks}
			/>
			<Stars t={t} at={B.boom1 + 0.1} x={x} y={y - headTop(S) - 26} s={0.95} d={1.5} />
			<Stars t={t} at={B.boom2 + 0.1} x={x} y={y - headTop(S) - 26} s={0.95} d={1.3} />
		</g>
	);
};

// ---------------- a magnifying glass over the marks (the rule of the day) ----------------
const Glass: React.FC<{t: number; cam: number}> = ({t, cam}) => {
	const k = shown(t, B.look - 0.1, B.ask, 0.2, 0.2);
	if (k <= 0 || t < B.look - 0.1) return null;
	const mid = (B.top + B.bottom) / 2 + 0.05;
	const sweep = (a: number, b: number, xs: readonly number[]) => {
		const u = ci(t, a, b, 0, xs.length - 1, E.inOut);
		const i = Math.min(xs.length - 2, Math.floor(u));
		return xs[i] + (xs[i + 1] - xs[i]) * (u - i);
	};
	const x = (t < mid ? sweep(B.look, B.top + 0.3, PEAKS) : sweep(mid, B.bottom + 0.3, [...VALLEYS].reverse())) - cam;
	const y = ci(t, mid - 0.12, mid + 0.14, TOP - 2, BOT - 24, E.inOut);
	return (
		<g transform={`translate(${x},${y}) scale(${0.7 + 0.3 * k})`} opacity={k}>
			<path d="M44,44 L96,96" stroke={C.ink} strokeWidth={30} strokeLinecap="round" />
			<path d="M52,52 L94,94" stroke="#8A5A2E" strokeWidth={18} strokeLinecap="round" />
			<circle r={60} fill="#DFF1FF" fillOpacity={0.3} stroke={C.ink} strokeWidth={13} />
			<circle r={60} fill="none" stroke="#F0F3F6" strokeWidth={5} />
			<path d="M-38,-14 A42,42 0 0 1 -10,-40" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
		</g>
	);
};

const shakeAt = (t: number) => [B.boom1, B.boom2, B.crash].reduce((v, a) => v + (t >= a && t < a + 0.35 ? Math.sin((t - a) * 70) * 7 * Math.exp(-(t - a) * 11) : 0), 0);

export const Flat: React.FC<{t: number}> = ({t}) => {
	const cam = camAt(t);
	const broken = t >= B.crash;
	const crack = ci(t, B.ask + 0.5, B.crash - 0.1, 0, 1, (v) => v);
	const dark = ci(t, B.hush, B.hush + 0.2, 0, 1) * (broken ? ci(t, B.crash, B.crash + 0.12, 1, 0) : 1);
	const hole = ci(t, B.crash - 0.01, B.crash + 0.07, 0.2, 1, E.out);
	const marks = [-1, B.boom1, B.boom2];
	const topLit = Math.max(shown(t, B.bumps, B.where, 0.05), shown(t, B.look, B.bottom - 0.05, 0.1));
	const lowLit = Math.max(shown(t, B.hop + 0.1, B.buyLow, 0.1), shown(t, B.bottom - 0.05, B.ask, 0.1));
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<clipPath id="room">
					<rect x={X0} y={TOP - 30} width={X1 - X0} height={BASE - TOP + 30} />
				</clipPath>
				<clipPath id="flat">
					<rect x={X0} y={820} width={X1 - X0} height={BASE - 820} />
				</clipPath>
				<radialGradient id="spot" gradientUnits="userSpaceOnUse" cx={560} cy={1320} r={430}>
					<stop offset="0.2" stopColor="#1A1238" stopOpacity={0} />
					<stop offset="1" stopColor="#1A1238" stopOpacity={0.88} />
				</radialGradient>
				<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFF6D2" stopOpacity={0.95} />
					<stop offset="1" stopColor="#FFF6D2" stopOpacity={0.12} />
				</linearGradient>
			</defs>
			{/* the boards of the office, under the title pill */}
			<rect x={0} y={820} width={1080} height={SLAB - 820} fill="#A97C4F" />
			<path d={`M0,${SLAB - 24} H1080`} stroke={C.ink} strokeWidth={3} opacity={0.35} />
			{[70, 250, 430, 640, 830, 1010].map((x, i) => (
				<path key={x} d={`M${x},${i % 2 ? 820 : SLAB - 24} v24`} stroke={C.ink} strokeWidth={3} opacity={0.35} />
			))}
			<path d={`M0,${SLAB - 4} H1080`} stroke={C.ink} strokeWidth={6} />

			<g transform={`translate(0,${shakeAt(t)})`}>
				<g clipPath="url(#room)">
					<Room cam={cam} dark={dark} />
					{broken ? (
						<path d={`M${HOLE - 62},${TOP - 4} L${HOLE + 62},${TOP - 4} L${HOLE + 150},${BOT} L${HOLE - 150},${BOT} Z`} fill="url(#ray)" opacity={ci(t, B.crash + 0.05, B.crash + 0.5, 0, 0.85)} />
					) : null}
					{/* where the price has already turned: a green glow on the floor */}
					{VALLEYS.map((w, i) => {
						const k = popK(t, B.hop + 0.1 + i * 0.12, B.buyLow) || (lowLit > 0 && t > B.rule ? lowLit : 0);
						return k > 0 ? <path key={w} transform={`translate(${w - cam},${BOT}) scale(${k})`} d="M-58,0 A58,34 0 0 1 58,0 Z" fill="#2FBF82" opacity={0.75} /> : null;
					})}
				</g>
				{/* upper slab */}
				<Slab
					t={t}
					y={SLAB}
					h={TOP - 26 - SLAB}
					ty={908}
					names={[
						{at: -1, text: 'PLAFOND', bg: COLOR.ink},
						{at: B.price, text: 'PLAFOND · 3 660 $', bg: COLOR.ink},
						{at: B.res, text: 'RÉSISTANCE · 3 660 $', bg: COLOR.red},
						{at: B.turn, text: 'SUPPORT · 3 660 $', bg: COLOR.green},
					]}
					tail={<Tick x={904} y={907} k={popK(t, B.top + 0.08, B.ask + 0.1)} />}
				/>
				<rect x={X0} y={TOP - 26} width={X1 - X0} height={26} fill="#F3E9D6" />
				<path d={`M${X0},${TOP - 26} H${X1}`} stroke={C.ink} strokeWidth={4} opacity={0.5} />
				<path d={`M${X0},${TOP} H${X1}`} stroke={C.ink} strokeWidth={6} />
				{/* lower slab */}
				<rect x={X0} y={BOT} width={X1 - X0} height={BASE - BOT} fill={COLOR.ink} />
				<Slab
					t={t}
					y={BOT + 3}
					h={BASE - BOT - 3}
					ty={BOT + 43}
					names={[
						{at: -1, text: 'PLANCHER', bg: COLOR.ink},
						{at: B.sup, text: 'SUPPORT · 3 600 $', bg: COLOR.green},
					]}
					tail={<Tick x={904} y={BOT + 42} k={popK(t, B.bottom + 0.08, B.ask + 0.1)} />}
				/>
				<path d={`M${X0},${BOT} H${X1}`} stroke={C.ink} strokeWidth={6} />

				<g clipPath="url(#room)">
					{PEAKS.map((w, i) =>
						t >= marks[i] ? (
							<Crater key={w} x={w - cam} s={i === 0 ? 1 : ci(t, marks[i], marks[i] + 0.12, 0.4, 1, E.back)} lit={topLit} crack={broken ? 1 : crack} seed={i} />
						) : null,
					)}
				</g>
				{broken ? (
					<g>
						<path d={jag(HOLE, SLAB - 2, TOP - SLAB + 5, 60 * hole)} fill="#5B4632" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d={jag(HOLE, SLAB + 2, TOP - SLAB - 2, 44 * hole)} fill="#FFF3CB" />
					</g>
				) : null}
				<g clipPath="url(#flat)">
					<Trail t={t} cam={cam} />
				</g>
				<g clipPath="url(#room)">
					<Burst t={t} at={B.boom1} x={PEAKS[1] - cam} y={TOP} />
					<Burst t={t} at={B.boom2} x={PEAKS[2] - cam} y={TOP} />
					<Burst t={t} at={B.crash} x={HOLE} y={TOP} />
				</g>
				{PEAKS.map((w, i) => (
					<Digit key={w} x={w - cam} y={TOP + 46} n={i + 1} k={popK(t, B.bumps + i * 0.24, B.where) || (t >= B.look && t < B.ask ? popK(t, B.look + i * 0.1, B.ask) : 0)} bg={COLOR.red} />
				))}
				{VALLEYS.map((w, i) => (
					<Digit key={w} x={w - cam + (i === 2 ? 128 : 0)} y={BOT - 46} n={i + 1} k={popK(t, B.hop + 0.1 + i * 0.12, B.buyLow) || (t >= B.bottom - 0.1 && t < B.ask ? popK(t, B.bottom - 0.1 + i * 0.1, B.ask) : 0)} bg={COLOR.green} />
				))}
			</g>
		</svg>
	);
};

// The neighbour and what flies around him: in front of Nino's click (Money.tsx).
export const Front: React.FC<{t: number}> = ({t}) => {
	const cam = camAt(t);
	const broken = t >= B.crash;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<g transform={`translate(0,${shakeAt(t)})`}>
				{t < B.crash + 0.2 ? (
					<g clipPath="url(#flat)">
						<Neighbour t={t} />
					</g>
				) : null}
				<Crumbs t={t} at={B.boom1} x={PEAKS[1] - cam} n={7} />
				<Crumbs t={t} at={B.boom2} x={PEAKS[2] - cam} n={7} />
				<Crumbs t={t} at={B.ask + 0.9} x={PEAKS[1] - cam} n={3} big={0.7} />
				<Crumbs t={t} at={B.hush + 0.35} x={PEAKS[2] - cam} n={4} big={0.8} />
				<Crumbs t={t} at={B.crash} x={HOLE} n={18} big={1.7} wide={430} />
				{/* what is left on the floor */}
				{broken
					? [-104, -66, -22, 30, 78, 112].map((dx, i) => (
							<rect key={dx} x={-16 - 5 * (i % 2)} y={-13} width={32 + 9 * (i % 2)} height={24} rx={3} fill={i % 2 ? '#CDB893' : '#EADFC8'} stroke={C.ink} strokeWidth={4} opacity={ci(t, B.crash + 0.45 + 0.05 * i, B.crash + 0.5 + 0.05 * i, 0, 1)} transform={`translate(${HOLE + dx},${BOT - 14}) rotate(${(i * 37) % 60 - 30})`} />
						))
					: null}
				<Shout t={t} at={B.boom1 + 0.02} x={806} y={1062} text="BOUM !" size={60} r={-5} />
				<Shout t={t} at={B.boom2 + 0.02} x={806} y={1062} text="BOUM !" size={60} r={4} />
				<Shout t={t} at={B.crash + 0.02} x={362} y={1190} text="CRAC !" size={104} r={-6} d={0.86} />
				<Glass t={t} cam={cam} />
				<Sign t={t} at={L('l13').start + 0.12} x={400} y={992} />
				<path d={`M${X0},${SLAB} V${BASE} M${X1},${SLAB} V${BASE} M${X0},${BASE} H${X1}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
			</g>
		</svg>
	);
};

export const entryX = (t: number) => ENTRY.w - camAt(t);
