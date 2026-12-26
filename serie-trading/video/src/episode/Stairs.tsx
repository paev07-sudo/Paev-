// Episode 010: the hall and its escalators. One step = 50 $; the near side is cut away so that the feet can be seen.
import React from 'react';
import {C, GEIST} from '../ui/kit';
import {Poster} from './Shop';
import {Cam, LAND, SX, SY, X1, X2, rise1, rise2} from './motion';

const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
export const FRAME = {x: 120, y: 880, w: 840, h: 600, r: 38} as const;
const DX = -18, DY = -30; // the depth of a step, seen from a little above
const RAIL = 128; // height of the handrail
export const ORANGE = '#F7931A';
const LEN = Math.hypot(SX, SY);

type FlightProps = {rise: (u: number) => number; x0: number; from: number; to: number; belt: number; stop?: number; start?: number};
// steps that move (`belt` = how many steps they have gone up), between from and to
const steps = ({rise, belt, from, to}: FlightProps) => {
	const out: {u: number; y0: number; y1: number}[] = [];
	for (let k = Math.ceil(from - belt); k <= Math.floor(to - belt); k++) {
		const u = k + belt;
		out.push({u, y0: -rise(u) * SY, y1: -rise(u + 1) * SY});
	}
	return out;
};
const slope = (rise: (u: number) => number, x0: number, from: number, to: number, dy: number, dx = 0) => {
	const p: string[] = [];
	for (let u = from; u <= to + 1e-6; u += 0.5) p.push(`${(x0 + u * SX + dx).toFixed(1)},${(-rise(u) * SY + dy).toFixed(1)}`);
	return p;
};

// behind the people: glass and handrail
export const FlightBack: React.FC<FlightProps> = ({rise, x0, from, to, belt, start, stop}) => {
	const a = start ?? from, b = stop ?? to;
	const top = slope(rise, x0, a, b, DY - RAIL, DX), low = slope(rise, x0, a, b, DY + 12, DX);
	const rail = 'M' + top.join(' L');
	const posts: number[] = [];
	for (let u = Math.ceil(a / 3) * 3; u <= b; u += 3) posts.push(u);
	return (
		<g>
			<path d={`M${top.join(' L')} L${[...low].reverse().join(' L')} Z`} fill="#BFE3F0" opacity={0.62} />
			{posts.map((u) => (
				<path key={u} d={`M${x0 + u * SX + DX},${-rise(u) * SY + DY + 6} v${-RAIL}`} stroke="#7F93A6" strokeWidth={6} />
			))}
			{posts.map((u) => (
				<path key={u} d={`M${x0 + (u + 0.7) * SX + DX},${-rise(u + 0.7) * SY + DY - 20} l54,-72`} stroke="#fff" strokeWidth={9} opacity={0.55} strokeLinecap="round" />
			))}
			<path d={rail} fill="none" stroke={C.ink} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
			<path d={rail} fill="none" stroke="#3B4252" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
			<path d={rail} fill="none" stroke="#7C8798" strokeWidth={5} strokeDasharray={`${LEN * 0.45} ${LEN * 0.55}`} strokeDashoffset={-belt * LEN} transform="translate(0,-3)" />
		</g>
	);
};

// the steps themselves
export const Treads: React.FC<FlightProps> = (p) => (
	<g>
		{steps(p).map(({u, y0, y1}) => {
			const l = p.x0 + (u - 0.5) * SX, r = l + SX;
			return (
				<g key={Math.round((u - p.belt) * 10)}>
					<path d={`M${l},${y0} L${r},${y0} L${r + DX},${y0 + DY} L${l + DX},${y0 + DY} Z`} fill="#D5DCE4" />
					<path d={`M${l + DX * 0.33},${y0 + DY * 0.33} h${SX} M${l + DX * 0.66},${y0 + DY * 0.66} h${SX}`} stroke="#A9B4C0" strokeWidth={4} />
					{y1 < y0 - 1 ? <path d={`M${r},${y0} L${r},${y1} L${r + DX},${y1 + DY} L${r + DX},${y0 + DY} Z`} fill="#8C98A8" /> : null}
					<path d={`M${l},${y0} L${l + DX},${y0 + DY}`} stroke="#FFC83D" strokeWidth={8} />
					<path d={`M${l + DX},${y0 + DY} h${SX} V${y1 + DY}`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.55} />
				</g>
			);
		})}
	</g>
);

// in front of the feet: the cut of the steps and the side of the machine
export const FlightFront: React.FC<FlightProps> = (p) => {
	const {rise, x0, from, to} = p;
	const s = steps(p);
	const cut: string[] = [];
	s.forEach(({u, y0, y1}) => {
		const l = x0 + (u - 0.5) * SX;
		cut.push(`${l.toFixed(1)},${y0.toFixed(1)}`, `${(l + SX).toFixed(1)},${y0.toFixed(1)}`, `${(l + SX).toFixed(1)},${y1.toFixed(1)}`);
	});
	const a = p.start ?? from, b = p.stop ?? to;
	const band = (c0: number, c1: number) => `M${slope(rise, x0, a, b, c0).join(' L')} L${slope(rise, x0, a, b, c1).reverse().join(' L')} Z`;
	const stripe = `M${slope(rise, x0, p.start === undefined ? a : a + 1, p.stop === undefined ? b : b - 1, 75).join(' L')}`;
	const base = [...slope(rise, x0, Math.max(a, s[0]?.u - 0.5 || a), b, 46)].reverse().join(' L');
	return (
		<g>
			<path d={`M${cut.join(' L')} L${base} Z`} fill="#5C6675" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
			{s.map(({u, y0}) => (
				<path key={Math.round((u - p.belt) * 10)} d={`M${x0 + (u - 0.5) * SX + 4},${y0 + 7} h${SX - 8}`} stroke="#fff" strokeWidth={5} opacity={0.75} strokeLinecap="round" />
			))}
			<path d={band(38, 118)} fill="#EDF1F5" />
			<path d={stripe} fill="none" stroke={ORANGE} strokeWidth={18} strokeLinecap={p.start === undefined && p.stop === undefined ? 'butt' : 'round'} />
			<path d={`M${slope(rise, x0, a, b, 38).join(' L')} M${slope(rise, x0, a, b, 118).join(' L')}`} fill="none" {...ink} />
		</g>
	);
};

// ---- the hall: a calm wall that slides slower than the escalator
export const Wall: React.FC<{c: Cam; posters?: boolean}> = ({c, posters}) => {
	const P = 0.42;
	const at = (x: number, y: number) => ({x: c.ax + (x - c.x * P) * c.z, y: c.ay + (y - c.y * P) * c.z});
	const cols: number[] = [];
	const left = c.x * P - (c.ax - 60) / c.z, right = c.x * P + (1020 - c.ax) / c.z;
	for (let x = Math.floor(left / 330) * 330; x < right; x += 330) cols.push(x);
	const poster = (x: number, y: number) => {
		const p = at(x, y);
		return p.x < 1000 && p.x > -160 && p.y < 1520 && p.y > 620 ? (
			<g transform={`translate(${p.x},${p.y}) scale(${c.z})`}>
				<Poster />
			</g>
		) : null;
	};
	return (
		<g>
			<rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} fill="#DDEAF0" />
			{cols.map((x) => {
				const p = at(x, 0);
				return (
					<g key={x}>
						<rect x={p.x} y={FRAME.y} width={56 * c.z} height={FRAME.h} fill="#CDDEE6" />
						<rect x={p.x + 146 * c.z} y={FRAME.y} width={10 * c.z} height={FRAME.h} fill="#EEF6F9" />
					</g>
				);
			})}
			{posters ? poster(218, -474) : null}
		</g>
	);
};

export const World: React.FC<{c: Cam; children: React.ReactNode}> = ({c, children}) => <g transform={`translate(${c.ax},${c.ay}) scale(${c.z}) translate(${-c.x},${-c.y})`}>{children}</g>;

// which steps are in the picture
export const range = (c: Cam) => ({from: Math.floor((c.x - (c.ax - 60) / c.z) / SX) - 1, to: Math.ceil((c.x + (1020 - c.ax) / c.z) / SX) + 1});

const F = -LAND * SY;
// the floor of the shop, between the two flights
export const Landing: React.FC = () => (
	<g>
		<path d={`M${X1},${F} L${X2},${F} L${X2 + DX},${F + DY} L${X1 + DX},${F + DY} Z`} fill="#F0DEC2" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
		<path d={`M${X1 + 70},${F} l${DX},${DY} M${X1 + 170},${F} l${DX},${DY} M${X1 + 270},${F} l${DX},${DY}`} stroke="#CDB48D" strokeWidth={4} />
		{[X1, X2 - 26].map((x) => (
			<path key={x} d={`M${x},${F} h26 l${DX},${DY} h-26 Z`} fill="#FFC83D" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
		))}
	</g>
);
export const LandingFront: React.FC = () => (
	<g>
		{/* the machines go on under the floor */}
		<path d={`M${X1 - 3},${F + 30} H${X2 + 3} V${F + 118} H${X1 - 3} Z`} fill="#EDF1F5" />
		<path d={`M${X1 - 3},${F + 118} H${X2 + 3}`} {...ink} />
		<rect x={X1 - 2} y={F} width={X2 - X1 + 4} height={34} rx={5} fill="#D7BB90" {...ink} />
	</g>
);

// the part of the first flight that is drawn (its end flattens under the floor), and the second one
export const first = (c: Cam, belt: number, endless: boolean): FlightProps => {
	const r = range(c);
	return endless ? {rise: (u) => u, x0: 0, from: r.from, to: r.to, belt} : {rise: rise1, x0: 0, from: r.from, to: Math.min(16.5, r.to), belt, stop: Math.min(17, r.to + 0.5)};
};
export const second = (c: Cam, belt: number): FlightProps => {
	const r = range({...c, x: c.x - X2});
	return {rise: rise2, x0: X2, from: 0.5, to: r.to, belt, start: 0};
};
// the screen that hangs from the ceiling, at a fixed place in the picture
export const Led: React.FC<{price: string; dir: -1 | 0 | 1; x?: number; opacity?: number}> = ({price, dir, x = 142, opacity = 1}) => (
	<g opacity={opacity} fontFamily={GEIST}>
		<path d={`M${x + 44},876 v24 M${x + 238},876 v24`} stroke={C.ink} strokeWidth={8} />
		<rect x={x} y={898} width={282} height={112} rx={16} fill="#171310" stroke={C.ink} strokeWidth={6} />
		<rect x={x + 9} y={907} width={264} height={94} rx={9} fill="none" stroke="#4A4038" strokeWidth={3} />
		<text x={x + 24} y={940} fontSize={27} fontWeight={700} letterSpacing="0.08em" fill="#E9DFD2">
			BTC/USD
		</text>
		<text x={x + 24} y={990} fontSize={50} fontWeight={800} fill="#FFB13B" style={{fontVariantNumeric: 'tabular-nums'}}>
			{price.split('\u202f').map((s, i) => (
				<tspan key={i} dx={i ? 9 : 0}>
					{s}
				</tspan>
			))}
		</text>
		<g transform={`translate(${x + 244},930)`}>
			{dir === 0 ? <rect x={-12} y={-9} width={24} height={18} rx={4} fill="#A89C8E" /> : <path d={dir > 0 ? 'M-14,11 L14,11 L0,-13 Z' : 'M-14,-11 L14,-11 L0,13 Z'} fill={dir > 0 ? '#3DDC97' : '#FF6A5E'} />}
		</g>
	</g>
);
