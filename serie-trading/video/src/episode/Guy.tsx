// The gold as a neighbour: the gold bar of ui/markets.tsx with two big eyes on top, two gloves, one more bump on the head at
// each blow, then a site helmet. Used downstairs (Flat.tsx) and on the desk (Extra.tsx).
import React from 'react';
import {Brow, Eye} from '../rig/parts';
import {C, ci} from '../ui/kit';
import {Piece} from '../ui/markets';

export type Mind = {lookX?: number; lookY?: number; open?: number; worry?: number; smile?: number; dizzy?: number; mouth?: 'none' | 'smile' | 'o' | 'flat'};
type XY = [number, number];
// where the two gloves are (body frame, 220 px wide bar, origin in its middle)
export const GLOVES = {
	down: [[-142, 42], [142, 42]],
	up: [[-136, -112], [136, -112]],
	rub: [[-142, 42], [86, -112]],
	hips: [[-138, 8], [138, 8]],
	knees: [[-126, 58], [126, 58]],
	greet: [[-142, 42], [158, -58]],
} as const satisfies Record<string, readonly [readonly [number, number], readonly [number, number]]>;
export type Gloves = readonly [readonly [number, number], readonly [number, number]];
export const mixGloves = (a: Gloves, b: Gloves, k: number): [XY, XY] => [0, 1].map((i) => [a[i][0] + (b[i][0] - a[i][0]) * k, a[i][1] + (b[i][1] - a[i][1]) * k]) as [XY, XY];

export const blinkOf = (t: number, seed: number) => {
	const u = (t + seed * 1.7) % 2.7;
	return u < 0.14 ? 1 - Math.sin((Math.PI * u) / 0.14) : 1;
};

const HEAD = -134; // top of the head: what touches the ceiling
export const FEET = 64;
export const headTop = (s: number) => -HEAD * s; // distance from the middle of the bar to the top of the head

const Helmet: React.FC<{k: number}> = ({k}) => (
	<g transform={`translate(0,${-124 - (1 - k) * 190}) rotate(${(1 - k) * -14})`}>
		<path d="M-92,6 C-92,-62 -52,-92 0,-92 C52,-92 92,-62 92,6 Z" fill="#F0692E" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
		<path d="M-17,-90 C-17,-60 -17,-30 -17,4 L17,4 C17,-30 17,-60 17,-90 Z" fill="#FF9A5C" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-66,-10 C-64,-40 -54,-56 -40,-66" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
		<rect x={-116} y={-4} width={232} height={24} rx={12} fill="#F0692E" stroke={C.ink} strokeWidth={7} />
	</g>
);

// A cartoon bump behind the eyes, with its plaster.
const Bump: React.FC<{x: number; y: number; k: number; r: number; plaster?: boolean}> = ({x, y, k, r, plaster}) =>
	k <= 0 ? null : (
		<g transform={`translate(${x},${y}) rotate(${r}) scale(${0.5 + 0.5 * k},${k})`}>
			<path d="M-23,8 C-23,-42 23,-42 23,8 Z" fill="#F58A78" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
			<path d="M-9,-14 C-8,-22 -3,-25 2,-25" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
			{plaster ? <path d="M-13,-4 L13,-16 M-10,-17 L10,-2" stroke="#FFF4DC" strokeWidth={9} strokeLinecap="round" /> : null}
		</g>
	);

export const GoldGuy: React.FC<
	Mind & {id: string; t: number; x: number; y: number; s?: number; r?: number; squash?: number; pin?: 'feet' | 'head'; gloves?: Gloves; bumps?: [number, number, number]; helmet?: number; hold?: React.ReactNode}
> = ({id, t, x, y, s = 1, r = 0, squash = 0, pin = 'feet', lookX = 0, lookY = 0, open = 1, worry = 0, smile = 0, dizzy = 0, mouth = 'none', gloves = GLOVES.down, bumps = [0, 0, 0], helmet = 0, hold}) => {
	const p = pin === 'feet' ? FEET : HEAD;
	return (
		<g transform={`translate(${x},${y + p * s}) rotate(${r}) scale(${s * (1 + squash * 0.14)},${s * (1 - squash * 0.2)}) translate(0,${-p})`}>
			<Bump x={-66} y={-62} k={bumps[0]} r={-16} plaster />
			<Bump x={66} y={-62} k={bumps[1]} r={16} />
			<Bump x={0} y={-112} k={helmet > 0.6 ? 0 : bumps[2]} r={4} plaster />
			<Piece m="gold" x={0} y={0} />
			{[-1, 1].map((k) => (
				<g key={k}>
					<g transform={`translate(${k * 37},-82)`}>
						<Eye side={k as 1 | -1} open={open} lower={smile * 0.55} lookX={lookX + (dizzy > 0 ? Math.cos(t * 13 + k) * 0.8 * dizzy : 0)} lookY={lookY + (dizzy > 0 ? Math.sin(t * 13 + k) * 0.8 * dizzy : 0)} iris="#6B4210" skin="#F4B820" id={`${id}${k}`} />
					</g>
					{helmet > 0.8 ? null : (
						<g transform={`translate(${k * 37},${-122 - smile * 6})`}>
							<Brow side={k as 1 | -1} inner={worry * 1.1 + smile * 0.3} outer={smile * 0.5 - worry * 0.5} furrow={0} color={C.ink} thick={10} />
						</g>
					)}
				</g>
			))}
			{mouth === 'smile' ? <path d="M-24,-46 Q0,-24 24,-46" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" /> : null}
			{mouth === 'o' ? <ellipse cx={0} cy={-41} rx={11} ry={10} fill="#5A2A14" stroke={C.ink} strokeWidth={6} /> : null}
			{mouth === 'flat' ? <path d="M-17,-42 H17" stroke={C.ink} strokeWidth={8} strokeLinecap="round" /> : null}
			{helmet > 0.001 ? <Helmet k={helmet} /> : null}
			{gloves.map(([gx, gy], i) => {
				const k = i === 0 ? -1 : 1;
				const sx = k * 97;
				const bend = `${(sx + gx) / 2 + k * 20},${(4 + gy) / 2 + (gy < 0 ? 14 : -6)}`;
				return (
					<g key={i}>
						<path d={`M${sx},4 Q${bend} ${gx},${gy}`} fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
						<path d={`M${sx},4 Q${bend} ${gx},${gy}`} fill="none" stroke="#F4B820" strokeWidth={11} strokeLinecap="round" />
						{i === 1 ? hold : null}
						<circle cx={gx} cy={gy} r={23} fill="#fff" stroke={C.ink} strokeWidth={6} />
						<path d={`M${gx - 7},${gy - 6} v12 M${gx + 7},${gy - 6} v12`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
					</g>
				);
			})}
		</g>
	);
};

// Stars that turn around a head after a blow.
export const Stars: React.FC<{t: number; at: number; x: number; y: number; s: number; d?: number}> = ({t, at, x, y, s, d = 1.5}) => {
	const u = t - at;
	if (u < 0.04 || u > d) return null;
	const k = Math.min(ci(u, 0.04, 0.2, 0, 1), ci(u, d - 0.25, d, 1, 0));
	return (
		<g opacity={k}>
			{[0, 1, 2].map((i) => {
				const a = u * 5.2 + (i * Math.PI * 2) / 3;
				return <path key={i} transform={`translate(${x + Math.cos(a) * 74 * s},${y + Math.sin(a) * 17 * s}) scale(${s * (0.8 + 0.2 * Math.sin(a))})`} d="M0,-19 L5.5,-6 L19,-5 L8.5,4 L12,18 L0,10.5 L-12,18 L-8.5,4 L-19,-5 L-5.5,-6 Z" fill="#FFD23F" stroke={C.ink} strokeWidth={4.5} strokeLinejoin="round" />;
			})}
		</g>
	);
};
