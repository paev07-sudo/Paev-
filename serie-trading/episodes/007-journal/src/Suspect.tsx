// The gold bar as a character: the common drawing of ui/markets.tsx with two big eyes sitting on top of it. Here, its
// police photo: the height marks on the wall are gold prices, and it holds a slate with the loss of the week.
import React from 'react';
import {CAST} from '../rig/cast';
import {Brow, Eye, Hand} from '../rig/parts';
import {C, E, GEIST, SAFE, ci, fmt} from '../ui/kit';
import {Piece} from '../ui/markets';
import {hash} from '../rig/anim';
import {B} from './beats';

type Mind = {lookX?: number; lookY?: number; open?: number; worry?: number; smile?: number; sweat?: number; browY?: number}; // worry < 0 = stern, browY > 0 = brows down on the eyes
// 220 px wide at scale 1, origin in the middle of the bar, feet at +64.
export const GoldGuy: React.FC<Mind & {id: string; x: number; y: number; s?: number; r?: number; squash?: number}> = ({id, x, y, s = 1, r = 0, squash = 0, lookX = 0, lookY = 0, open = 1, worry = 0, smile = 0, sweat = 0, browY = 0}) => (
	<g transform={`translate(${x},${y + 64 * s}) rotate(${r}) scale(${s * (1 + squash * 0.14)},${s * (1 - squash * 0.18)}) translate(0,-64)`}>
		<Piece m="gold" x={0} y={0} />
		{[-1, 1].map((k) => (
			<g key={k}>
				<g transform={`translate(${k * 37},-82)`}>
					<Eye side={k as 1 | -1} open={open} lower={smile * 0.55} lookX={lookX} lookY={lookY} iris="#6B4210" skin="#F4B820" id={`${id}${k}`} />
				</g>
				<g transform={`translate(${k * 37},${-122 - smile * 6 + browY})`}>
					<Brow side={k as 1 | -1} inner={worry * 1.1 + smile * 0.3} outer={smile * 0.5 - worry * 0.5} furrow={0} color={C.ink} thick={10} />
				</g>
			</g>
		))}
		{sweat > 0.01 ? <path d="M92,-110 q12,21 0,31 q-12,-10 0,-31 Z" fill="#9FD3F5" stroke={C.ink} strokeWidth={4.5} opacity={sweat} transform={`translate(0,${(1 - sweat) * -14})`} /> : null}
	</g>
);

export const blinkOf = (t: number, seed: number) => {
	const u = (t + seed * 1.7) % 2.7;
	return u < 0.14 ? 1 - Math.sin((Math.PI * u) / 0.14) : 1;
};

const X = 540;
const FLOOR = 1300;
const TOP = SAFE.top;
const H = SAFE.bottom - SAFE.top;
const MARKS = [3620, 3610, 3600, 3590];
const NAVY = '#0E1730';

export const LineUp: React.FC<{t: number}> = ({t}) => {
	const dark = t >= B.dark && t < B.light ? 1 : 0;
	const freed = t >= B.light;
	const flash = t >= B.flash ? ci(t, B.flash, B.flash + 0.34, 0.92, 0) : 0;
	const dazzled = t >= B.flash && t < B.flash + 0.42;
	const gulp = ci(t, B.slam, B.slam + 0.12, 0, 1) * (1 - ci(t, B.slam + 0.12, B.slam + 0.4, 0, 1));
	// the finger comes in on "la faute", pokes once, and the bar says no with its whole body
	const near = ci(t, B.finger, B.finger + 0.22, 0, 1, E.back) * (1 - ci(t, B.light - 0.16, B.light, 0, 1));
	const poke = ci(t, B.poke, B.poke + 0.07, 0, 1) * (1 - ci(t, B.poke + 0.07, B.poke + 0.3, 0, 1));
	const no = t > B.poke + 0.12 && !freed ? Math.sin((t - B.poke) * 21) * 4 * ci(t, B.poke + 0.12, B.poke + 0.9, 1, 0.35) : 0;
	const mind: Mind = freed
		? {lookX: 0, lookY: -0.1, smile: 1}
		: dark
			? near > 0.3
				? {lookX: -0.85, lookY: 0.1, worry: 1, sweat: 1, open: 1.15}
				: {lookX: 0.55 - gulp * 0.4, lookY: -0.75 + gulp * 0.9, worry: 1, sweat: ci(t, B.him, B.him + 0.2, 0, 1), open: 1.1}
			: t < B.ask
				? {worry: 0.7, open: dazzled ? 0.12 : 1}
				: {worry: 1, lookX: Math.sin((t - B.ask) * 7) * 0.8, open: 1.05};
	const fall = freed ? Math.max(0, t - B.free0) : 0;
	const hop = freed ? Math.abs(Math.sin((t - B.light) * 8)) * 22 * (1 - ci(t, B.light, B.light + 0.8, 0, 1)) : 0;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<clipPath id="photo">
					<rect x={SAFE.left} y={TOP} width={SAFE.width} height={H} rx={28} />
				</clipPath>
				<radialGradient id="pool" gradientUnits="userSpaceOnUse" cx={X} cy={1200} r={400}>
					<stop offset="0.6" stopColor="#000" />
					<stop offset="1" stopColor="#fff" />
				</radialGradient>
				<mask id="poolMask" maskUnits="userSpaceOnUse" x={0} y={TOP} width={1080} height={H}>
					<rect x={0} y={TOP} width={1080} height={H} fill="url(#pool)" />
				</mask>
			</defs>
			<g clipPath="url(#photo)">
				<rect x={SAFE.left} y={TOP} width={SAFE.width} height={H} fill="#D5DFE4" />
				{MARKS.map((p, i) => {
					const y = 960 + i * 92;
					return (
						<g key={p}>
							<path d={`M${SAFE.left},${y} H${SAFE.right}`} stroke="#8FA3AE" strokeWidth={5} />
							<path d={`M${SAFE.left},${y + 46} H${SAFE.right}`} stroke="#B9C7CE" strokeWidth={3} />
							{[0, 1].map((k) => (
								<text key={k} x={k ? SAFE.right - 22 : SAFE.left + 22} y={y - 12} textAnchor={k ? 'end' : 'start'} fontFamily={GEIST} fontWeight={700} fontSize={32} fill="#4C616D" style={{fontVariantNumeric: 'tabular-nums'}}>
									{fmt(p)}
								</text>
							))}
						</g>
					);
				})}
				<rect x={SAFE.left} y={FLOOR} width={SAFE.width} height={300} fill="#A9B7BE" />
				<path d={`M${SAFE.left},${FLOOR} H${SAFE.right}`} stroke={C.ink} strokeWidth={4} opacity={0.35} />
				<ellipse cx={X} cy={FLOOR + 4} rx={206} ry={15} fill="rgba(20,25,35,0.25)" />
				{dark ? (
					<g>
						<rect x={0} y={TOP} width={1080} height={H} fill={NAVY} opacity={0.86} mask="url(#poolMask)" />
						<path d={`M905,${TOP} L1000,${TOP} L820,${FLOOR + 60} L250,${FLOOR + 40} Z`} fill="#FFF1A8" opacity={0.3} />
					</g>
				) : null}
				<GoldGuy id="mug" x={X} y={FLOOR - 64 * 1.85 - hop} s={1.85} r={no + poke * 7} squash={gulp * 0.6 + ci(t, B.dark, B.dark + 0.25, dark, 0) * 0.5} {...mind} open={(mind.open ?? 1) * (dazzled ? 1 : blinkOf(t, 1))} />
				{/* the slate and the two hands that hold it: dropped as soon as the mentor says « innocent » */}
				<g transform={`translate(0,${900 * fall * fall}) rotate(${fall * 60} ${X} 1370)`}>
					<rect x={X - 262} y={1296} width={524} height={158} rx={16} fill="#17171B" stroke="#fff" strokeWidth={6} />
					<text x={X} y={1337} textAnchor="middle" fontFamily={GEIST} fontWeight={700} fontSize={32} letterSpacing="0.14em" fill="#D5DFE4">
						SUSPECT N° 1
					</text>
					<text x={X} y={1434} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={108} letterSpacing="-0.02em" fill="#FF7A6E">
						−180{'\u00a0'}$
					</text>
				</g>
				{[-1, 1].map((k) => (
					<g key={k} transform={freed ? `translate(${k * 10},${-70 * ci(t, B.light, B.light + 0.25, 0, 1, E.back)})` : undefined}>
						<path d={`M${X + k * 180},1236 Q${X + k * 262},1240 ${X + k * 252},1300`} fill="none" stroke={C.ink} strokeWidth={24} strokeLinecap="round" />
						<path d={`M${X + k * 180},1236 Q${X + k * 262},1240 ${X + k * 252},1300`} fill="none" stroke="#F4B820" strokeWidth={14} strokeLinecap="round" />
						<circle cx={X + k * 252} cy={1306} r={27} fill="#fff" stroke={C.ink} strokeWidth={6} />
						<path d={`M${X + k * 252 - 9},1300 v14 M${X + k * 252 + 9},1300 v14`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
					</g>
				))}
				{/* the accuser's finger */}
				{near > 0 ? (
					<g transform={`translate(${-150 + near * 330 + poke * 24},1172) rotate(-90) scale(2.3)`}>
						<rect x={-27} y={-150} width={54} height={160} rx={12} fill={CAST.nino.sleeve} stroke={C.ink} strokeWidth={4.5} />
						<Hand shape="point" skin={CAST.nino.skin} side={1} />
					</g>
				) : null}
				{flash > 0 ? <rect x={0} y={TOP} width={1080} height={H} fill="#fff" opacity={flash} /> : null}
			</g>
			<rect x={SAFE.left} y={TOP} width={SAFE.width} height={H} rx={28} fill="none" stroke={C.ink} strokeWidth={5} />
			{/* dust in the beam */}
			{dark
				? Array.from({length: 9}, (_, i) => {
						const u = (t * 0.16 + hash(i * 3.1)) % 1;
						return <circle key={i} cx={760 - u * 260 + hash(i) * 120} cy={930 + u * 340} r={3 + hash(i * 7) * 3} fill="#FFF6C9" opacity={0.7 * Math.sin(Math.PI * u)} />;
					})
				: null}
		</svg>
	);
};
