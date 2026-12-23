// The three markets as objects. The same drawing is juggled, listed, chosen: gold bar, coin, chip.
import React from 'react';
import {C, GEIST} from './kit';

export type Market = 'gold' | 'btc' | 'nas';
export const MARKETS: Market[] = ['gold', 'btc', 'nas'];
export const NAME: Record<Market, string> = {gold: 'GOLD', btc: 'BITCOIN', nas: 'NASDAQ'};
export const COLOR: Record<Market, string> = {gold: '#F4B820', btc: '#F7931A', nas: '#2F62EE'};

const type = {fontFamily: GEIST, fontWeight: 900, textAnchor: 'middle'} as const;

const Ingot: React.FC = () => (
	<g>
		<path d="M-66,-62 L66,-62 L87,-28 L-87,-28 Z" fill="#FFE79C" />
		<path d="M-87,-28 L87,-28 L108,64 L-108,64 Z" fill="#F4B820" />
		<path d="M-60,-28 L-26,-28 L-44,64 L-84,64 Z" fill="#FFD75E" />
		<path d="M48,-28 L62,-28 L76,64 L60,64 Z" fill="#FFD75E" opacity={0.7} />
		<path d="M-66,-62 L66,-62 L87,-28 L108,64 L-108,64 L-87,-28 Z M-87,-28 L87,-28" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
		<text y={41} fontSize={60} letterSpacing="0.02em" fill="#4F3200" {...type}>
			GOLD
		</text>
	</g>
);

const Coin: React.FC = () => (
	<g>
		<circle r={88} fill="#F7931A" stroke={C.ink} strokeWidth={7} />
		<circle r={70} fill="none" stroke="#FFD09A" strokeWidth={6} />
		<path d="M-52,-62 A82,82 0 0 1 12,-80" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
		<g transform="translate(-2,-16) rotate(8)">
			<path d="M-13,-52 V-34 M11,-52 V-34 M-13,30 V46 M11,30 V46" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
			<text y={35} fontSize={104} fill="#fff" {...type}>
				B
			</text>
		</g>
		<rect x={-56} y={42} width={112} height={48} rx={16} fill={C.pill} stroke={C.ink} strokeWidth={5} />
		<text y={80} fontSize={39} letterSpacing="0.04em" fill="#fff" {...type}>
			BTC
		</text>
	</g>
);

const Chip: React.FC = () => (
	<g>
		{[-74, -37, 0, 37, 74].map((x) => (
			<g key={x} fill="#C9D3E6" stroke={C.ink} strokeWidth={5}>
				<rect x={x - 9} y={-84} width={18} height={30} rx={4} />
				<rect x={x - 9} y={54} width={18} height={30} rx={4} />
			</g>
		))}
		<rect x={-110} y={-64} width={220} height={128} rx={20} fill="#2F62EE" stroke={C.ink} strokeWidth={7} />
		<path d="M-78,-4 L-46,-30 L-16,-12 L20,-40 L46,-24 L78,-42" fill="none" stroke="#B9F3D6" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
		<text y={42} fontSize={46} letterSpacing="0.01em" fill="#fff" {...type}>
			NASDAQ
		</text>
	</g>
);

const DRAW: Record<Market, React.FC> = {gold: Ingot, btc: Coin, nas: Chip};
// Centred on (x, y), 220 px wide at scale 1. `squash` flattens it on a landing.
export const Piece: React.FC<{m: Market; x: number; y: number; s?: number; r?: number; squash?: number; opacity?: number}> = ({m, x, y, s = 1, r = 0, squash = 0, opacity = 1}) => {
	const D = DRAW[m];
	return (
		<g transform={`translate(${x},${y}) rotate(${r}) scale(${s * (1 + squash * 0.16)},${s * (1 - squash * 0.2)})`} opacity={opacity}>
			<D />
		</g>
	);
};
