// The "pifomètre" of episode 006: a SELL / BUY dial whose needle is Bertrand's own nose. Local units: hub at (0, 0) = root
// of the nose, dial above it (radius 400), name plate under it (y 92 to 172).
import React from 'react';
import {BASE_POSE, Character, EMO, Emo} from '../rig/Character';
import {Pose, hash} from '../rig/anim';
import {CAST} from '../rig/cast';
import {C, GEIST} from '../ui/kit';

const R1 = 400;
const R0 = 262;
const LINE = {stroke: C.ink, strokeWidth: 9, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (d: number, r: number) => ({x: Math.sin(rad(d)) * r, y: -Math.cos(rad(d)) * r}); // 0 = up, 90 = right
const p2 = (p: {x: number; y: number}) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
const sector = (a: number, b: number, r0: number, r1: number) =>
	`M${p2(dir(a, r1))} A${r1},${r1} 0 0 1 ${p2(dir(b, r1))} L${p2(dir(b, r0))} A${r0},${r0} 0 0 0 ${p2(dir(a, r0))} Z`;

// The nose is the needle of the dial: a stiff cone that ends in a black arrow head, like a clock hand. `root` and `tip` are
// its two directions; the tip lags by a few degrees at most, so it stays a needle. The nostrils stay on the face.
const HEAD_AT = 0.72; // where the arrow head starts
const Nose: React.FC<{root: number; tip: number; len: number; sniff: number; skin: string; shade: string}> = ({root, tip, len, sniff, skin, shade}) => {
	const bend = Math.max(-9, Math.min(9, tip - root));
	const p1 = dir(root, len * 0.5);
	const p = dir(root + bend, len);
	const at = (u: number) => {
		const x = 2 * u * (1 - u) * p1.x + u * u * p.x;
		const y = 2 * u * (1 - u) * p1.y + u * u * p.y;
		const dx = 2 * (1 - u) * p1.x + 2 * u * (p.x - p1.x);
		const dy = 2 * (1 - u) * p1.y + 2 * u * (p.y - p1.y);
		const l = Math.hypot(dx, dy) || 1;
		return {x, y, nx: -dy / l, ny: dx / l};
	};
	const side = (u: number, w: number) => {
		const q = at(u);
		return `${(q.x + q.nx * w).toFixed(1)},${(q.y + q.ny * w).toFixed(1)}`;
	};
	const n = 20;
	const wide = (u: number) => (33 - 25 * (u / HEAD_AT)) * Math.min(1, 0.55 + u * 5); // narrow at the very root, hidden by the base
	const us = Array.from({length: n + 1}, (_, i) => (i / n) * (HEAD_AT + 0.03));
	const shaft = `M${us.map((u) => side(u, wide(u))).join(' L')} L${[...us].reverse().map((u) => side(u, -wide(u))).join(' L')} Z`;
	const ridge = us.filter((u) => u > 0.24 && u < 0.62).map((u) => side(u, wide(u) * 0.42));
	const arrow = `M${side(HEAD_AT, 27)} L${side(1, 0)} L${side(HEAD_AT, -27)} L${side(HEAD_AT + 0.05, 0)} Z`;
	const f = 1 + sniff * 0.22;
	const base = (
		<>
			<ellipse cx={-33} cy={3} rx={21 * f} ry={18 * f} />
			<ellipse cx={33} cy={3} rx={21 * f} ry={18 * f} />
			<ellipse cx={0} cy={-3} rx={36} ry={28} />
		</>
	);
	return (
		<g>
			<path d={arrow} fill="#fff" stroke="#fff" strokeWidth={20} strokeLinejoin="round" />
			<g {...LINE} strokeWidth={16} fill={C.ink}>
				{base}
				<path d={shaft} />
			</g>
			<g fill={skin}>
				{base}
				<path d={shaft} />
			</g>
			<polyline points={ridge.join(' ')} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.45} />
			<path d={arrow} fill={C.ink} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
			{/* nostrils, wider when it sniffs */}
			<ellipse cx={-30} cy={7} rx={10 * f} ry={7 * f} fill={C.ink} transform="rotate(-12 -30 7)" />
			<ellipse cx={30} cy={7} rx={10 * f} ry={7 * f} fill={C.ink} transform="rotate(12 30 7)" />
			<path d="M-9,17 q9,6 18,0" fill="none" stroke={shade} strokeWidth={6} strokeLinecap="round" />
		</g>
	);
};

export type GaugeProps = {
	x: number;
	y: number;
	scale: number;
	root: number; // degrees: -90 sell .. 90 buy
	tip?: number;
	sniff?: number; // 0..1, one breath in
	t: number;
	emo?: Emo;
	pose?: Pose;
	blink?: number;
	lit?: 'buy' | 'sell'; // the side the nose has chosen
	len?: number;
	scent?: string;
	opacity?: number;
	plate?: number; // opacity of the name plate
};
export const Gauge: React.FC<GaugeProps> = ({x, y, scale, root, tip = root, sniff = 0, t, emo = 'smug', pose = {}, blink = 0, lit, len = 236, scent = '#fff', opacity = 1, plate = 1}) => {
	const spec = CAST.bertrand;
	const side = (which: 'buy' | 'sell') => (lit && lit !== which ? 0.35 : 1);
	const way = dir(tip, 1);
	const across = dir(tip + 90, 1);
	return (
		<g transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
			<path d={`M${-R1 - 14},44 V0 A${R1 + 14},${R1 + 14} 0 0 1 ${R1 + 14},0 V44 Q${R1 + 14},70 ${R1 - 12},70 H${-R1 + 12} Q${-R1 - 14},70 ${-R1 - 14},44 Z`} fill="#FFFFFF" {...LINE} />
			<path d={sector(-88.5, -2.5, R0, R1 - 10)} fill={C.redText} opacity={side('sell')} />
			<path d={sector(2.5, 88.5, R0, R1 - 10)} fill={C.greenText} opacity={side('buy')} />
			{Array.from({length: 13}, (_, i) => -78 + i * 13).map((a) => (
				<path key={a} d={`M${p2(dir(a, R0 - 14))} L${p2(dir(a, R0 - 34))}`} stroke="#CFC8BB" strokeWidth={7} strokeLinecap="round" />
			))}
			<defs>
				<path id="dialArc" d={`M${p2(dir(-90, 302))} A302,302 0 0 1 ${p2(dir(90, 302))}`} />
				<clipPath id="dialFace">
					<path d="M-168,-330 H168 V96 H-168 Z" />
				</clipPath>
			</defs>
			<g fontFamily={GEIST} fontWeight={800} fontSize={74} fill="#fff" textAnchor="middle" letterSpacing="0.03em">
				<text opacity={side('sell')}>
					<textPath href="#dialArc" startOffset="24.6%">
						VENDRE
					</textPath>
				</text>
				<text opacity={side('buy')}>
					<textPath href="#dialArc" startOffset="75.4%">
						ACHETER
					</textPath>
				</text>
			</g>
			<g clipPath="url(#dialFace)">
				<g transform="translate(0,-29) scale(1.16)">
					<Character spec={spec} pose={{...BASE_POSE, ...EMO[emo], ...pose}} viseme="X" blink={blink} breath={0} layer="body" />
				</g>
			</g>
			<Nose root={root} tip={tip} len={len} sniff={sniff} skin={spec.skin} shade={spec.skinShade} />
			{/* the moustache stays in front of the nostrils */}
			<g transform="translate(0,-29) scale(1.16)">{spec.face?.(0)}</g>
			{/* the scent it breathes in, along the tip */}
			{sniff > 0.03
				? [-1, 0, 1].map((k) => {
						const u = (t * 2.6 + k * 0.33 + 1) % 1; // from far to the tip
						const r = len + 34 + (1 - u) * 84;
						const pts: string[] = [];
						for (let i = 0; i <= 10; i++) {
							const d = r + i * 6.5;
							const c = k * (15 + (d - len) * 0.28) + Math.sin(i * 0.95 + t * 11) * 6;
							pts.push(`${(way.x * d + across.x * c).toFixed(1)},${(way.y * d + across.y * c).toFixed(1)}`);
						}
						return <polyline key={k} points={pts.join(' ')} fill="none" stroke={scent} strokeWidth={9} strokeLinecap="round" opacity={sniff * Math.sin(Math.PI * u)} />;
					})
				: null}
			{/* name plate */}
			<g opacity={plate}>
				<rect x={-250} y={92} width={500} height={86} rx={20} fill={C.pill} />
				<circle cx={-222} cy={135} r={8} fill="#6B6256" />
				<circle cx={222} cy={135} r={8} fill="#6B6256" />
				<text x={0} y={155} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={58} letterSpacing="0.05em" fill="#fff">
					PIFOMÈTRE
				</text>
			</g>
		</g>
	);
};

// Smoke in puffs that merge into one shape, like in a drawn film. `k` = how much of it (0..1).
export const Smoke: React.FC<{x: number; y: number; w: number; t: number; k: number; rise?: number; n?: number}> = ({x, y, w, t, k, rise = 260, n = 11}) => {
	if (k <= 0) return null;
	const puffs = Array.from({length: n}, (_, i) => {
		const u = (t * (0.34 + 0.12 * hash(i + 2)) + i / n) % 1;
		const r = (12 + 44 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.05))) * k * (u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1);
		return {x: x + (hash(i * 9.1) - 0.5) * w * (1 - u * 0.35) + Math.sin(t * 1.7 + i * 2.1) * 26 * u, y: y - u * rise, r};
	}).filter((c) => c.r > 1.5);
	return (
		<g>
			{puffs.map((c, i) => (
				<circle key={'o' + i} cx={c.x} cy={c.y} r={c.r + 6} fill={C.ink} />
			))}
			{puffs.map((c, i) => (
				<circle key={'f' + i} cx={c.x} cy={c.y} r={c.r} fill="#A79F94" />
			))}
			{puffs.map((c, i) => (
				<circle key={'h' + i} cx={c.x - c.r * 0.24} cy={c.y - c.r * 0.28} r={c.r * 0.56} fill="#BDB6AC" />
			))}
		</g>
	);
};

// Flames along a line from (x, y), each one breathing at its own pace.
const TONGUE = 'M0,0 C-30,-6 -44,-34 -34,-66 C-28,-86 -12,-94 -10,-126 C10,-112 14,-92 12,-78 C20,-84 24,-94 24,-104 C40,-82 48,-46 34,-20 C28,-8 14,0 0,0 Z';
export const Flames: React.FC<{x: number; y: number; w: number; t: number; k: number; n?: number; size?: number}> = ({x, y, w, t, k, n = 9, size = 1}) =>
	k <= 0 ? null : (
		<g>
			{[
				['#D9480F', 1.18],
				['#F7941D', 0.88],
				['#FFD75E', 0.52],
			].map(([color, s], layer) => (
				<g key={layer} fill={color as string} stroke={layer === 0 ? C.ink : 'none'} strokeWidth={layer === 0 ? 7 : 0} strokeLinejoin="round">
					{Array.from({length: n}, (_, i) => {
						const f = Math.floor(t * 15 + i * 0.37); // redrawn 15 times a second, like drawn animation
						const h = 0.72 + 0.4 * hash(i * 5.3 + f * 1.9) + 0.22 * Math.sin(t * 9 + i * 1.7);
						const lean = (hash(i * 2.9 + f * 0.7) - 0.5) * 16;
						const edge = 1 - 0.32 * Math.abs((i / (n - 1)) * 2 - 1);
						return <path key={i} d={TONGUE} transform={`translate(${x + (i / (n - 1)) * w},${y}) skewX(${lean}) scale(${(s as number) * size * (i % 2 ? 1 : -1)},${(s as number) * size * k * h * edge})`} />;
					})}
				</g>
			))}
		</g>
	);
