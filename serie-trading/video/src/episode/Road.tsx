// The toll motorway, seen from the front of the car: what they leave behind goes away to one point between the two seats.
import React from 'react';
import {hash} from '../rig/anim';
import {C, GEIST} from '../ui/kit';
import {distAt, speedAt} from './motion';

const INK = C.ink;
export const VP = {x: 718, y: 336}; // where the road ends
const at = (z: number) => `translate(${VP.x},${VP.y}) scale(${1 / z}) translate(${-VP.x},${-VP.y})`;
const far = (z: number) => Math.max(0, Math.min(1, 1.25 - z * 0.07));

// One toll plaza, drawn as it is above the car (z = 1).
const Plaza: React.FC<{z: number}> = ({z}) => (
	<g transform={at(z)} opacity={far(z)}>
		{[-250, 372, 1106, 1640].map((x) => (
			<g key={x}>
				<rect x={x - 17} y={96} width={34} height={560} fill="#EDEFF2" stroke={INK} strokeWidth={5} />
				<path d={`M${x - 17},520 h34 v26 h-34 Z M${x - 17},572 h34 v26 h-34 Z`} fill="#E8B21E" />
			</g>
		))}
		<rect x={-700} y={30} width={2500} height={92} fill="#2C5FB3" stroke={INK} strokeWidth={6} />
		<rect x={-700} y={106} width={2500} height={18} fill="#F4F6F8" stroke={INK} strokeWidth={5} />
		{z < 6 ? (
			<g>
				<text x={735} y={95} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={62} letterSpacing="0.14em" fill="#fff">
					PÉAGE
				</text>
				{/* open lane */}
				<g transform="translate(1000,72)">
					<rect x={-34} y={-30} width={68} height={60} rx={10} fill="#10231A" stroke={INK} strokeWidth={4} />
					<path d="M0,-18 V10 M-13,0 L0,16 L13,0" fill="none" stroke="#3DE08A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
				</g>
				<g transform="translate(470,72)">
					<rect x={-34} y={-30} width={68} height={60} rx={10} fill="#10231A" stroke={INK} strokeWidth={4} />
					<path d="M0,-18 V10 M-13,0 L0,16 L13,0" fill="none" stroke="#3DE08A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
				</g>
			</g>
		) : (
			<rect x={560} y={48} width={350} height={44} rx={10} fill="#fff" opacity={0.85} />
		)}
	</g>
);

const Tree: React.FC<{x: number; z: number; s: number}> = ({x, z, s}) => (
	<g transform={at(z)} opacity={far(z)}>
		<g transform={`translate(${x},640) scale(${s})`}>
			<rect x={-14} y={-90} width={28} height={110} fill="#8A5A35" stroke={INK} strokeWidth={5} />
			<path d="M-92,-80 C-130,-150 -70,-210 -40,-206 C-30,-262 60,-262 62,-204 C110,-206 132,-128 92,-80 Z" fill="#57A35F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M-60,-150 q24,-34 52,-24" fill="none" stroke="#8CCB88" strokeWidth={9} strokeLinecap="round" />
		</g>
	</g>
);

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M-90,30 C-130,30 -128,-16 -86,-14 C-78,-58 -14,-62 0,-26 C34,-52 88,-26 78,10 C108,10 108,30 84,30 Z" fill="#fff" opacity={0.92} />
);

const GAP = 1.15; // depth between two plazas
export const RoadBack: React.FC<{t: number}> = ({t}) => {
	const d = distAt(t);
	const v = speedAt(t);
	const line = (x: number, k: number) => {
		// dashes of a lane line, from z to z + 0.35
		const out: string[] = [];
		for (let i = 0; i < 16; i++) {
			const z = 1 + ((d * GAP) % 0.7) + (i - 1) * 0.7;
			if (z < 0.75) continue;
			const p = (zz: number, w: number) => `${VP.x + (x + w - VP.x) / zz},${VP.y + (720 - VP.y) / zz}`;
			out.push(`M${p(z, -k)} L${p(z, k)} L${p(z + 0.34, k)} L${p(z + 0.34, -k)} Z`);
		}
		return out.join(' ');
	};
	// from the next one, which comes in from above the camera, to the smallest
	const plazas: number[] = [];
	for (let i = -1; i < 13; i++) {
		const z = 1 + (d - Math.floor(d) + i) * GAP;
		if (Math.floor(d) - i >= 0 && z > 0.5) plazas.push(z);
	}
	const trees = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
		const n = Math.floor(d * 0.9) - i;
		return {z: 1.5 + (d * 0.9 - Math.floor(d * 0.9) + i) * 1.3, x: (n % 2 === 0 ? -1 : 1) * (900 + hash(n + 40) * 260) + VP.x, s: 0.9 + hash(n + 9) * 0.4};
	});
	return (
		<g>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#7FC4F0" />
					<stop offset="1" stopColor="#E2F4FB" />
				</linearGradient>
				<linearGradient id="tar" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#A9AEB5" />
					<stop offset="1" stopColor="#767B84" />
				</linearGradient>
			</defs>
			<rect x={-600} y={0} width={2280} height={VP.y + 6} fill="url(#sky)" />
			{[-420, 60, 560, 980, 1420].map((x, i) => (
				<Cloud key={x} x={x + ((t * (5 + i)) % 60)} y={[190, 238, 176, 226, 200][i]} s={[1, 0.7, 0.9, 0.8, 1.1][i]} />
			))}
			<path d={`M-600,${VP.y} V286 C-420,236 -260,250 -120,284 C40,232 220,236 380,290 C520,252 640,262 760,296 C900,240 1080,232 1220,288 C1380,248 1540,250 1680,280 V${VP.y} Z`} fill="#A5D3A0" />
			<rect x={-600} y={VP.y - 2} width={2280} height={500} fill="#86C383" />
			<path d={`M-600,${VP.y - 2} H1680`} stroke={INK} strokeWidth={3} opacity={0.35} />
			<path d={`M${VP.x - 6},${VP.y} L${VP.x + 6},${VP.y} L2100,760 L-700,760 Z`} fill="url(#tar)" />
			<path d={`M${VP.x - 6},${VP.y} L-700,760 M${VP.x + 6},${VP.y} L2100,760`} stroke="#fff" strokeWidth={6} />
			<path d={`${line(372, 9)} ${line(1106, 9)}`} fill="#fff" />
			{/* rushing air */}
			{v > 4
				? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
						const a = hash(i * 3.7) * Math.PI * 2;
						const k = 1 - ((d * 0.62 + hash(i * 9.1)) % 1);
						const r0 = 120 + k * k * 760;
						const r1 = r0 + 60 + k * 180;
						return (
							<path
								key={i}
								d={`M${VP.x + Math.cos(a) * r0},${VP.y + Math.sin(a) * r0 * 0.72} L${VP.x + Math.cos(a) * r1},${VP.y + Math.sin(a) * r1 * 0.72}`}
								stroke="#fff"
								strokeWidth={5}
								strokeLinecap="round"
								opacity={Math.min(0.75, (v - 4) / 4)}
							/>
						);
				  })
				: null}
			{trees.reverse().map((o, i) => (
				<Tree key={i} {...o} />
			))}
			{plazas.reverse().map((z, i) => (
				<Plaza key={i} z={z} />
			))}
		</g>
	);
};

// The ground in front of the car, over the desk of the office.
export const RoadFront: React.FC = () => (
	<g>
		<path d="M-600,676 H14 V716 H374 V676 H1680 V840 H-600 Z" fill="#767B84" />
		<path d="M-600,676 H14 M374,676 H1680" stroke={INK} strokeWidth={3} opacity={0.25} />
	</g>
);
