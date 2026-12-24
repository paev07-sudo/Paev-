// Nino's toll booth: the barrier, the coins that fly in, the pile that grows all along the episode, the shutter at the end.
import React from 'react';
import {L} from '../data/time';
import {hash, lerp} from '../rig/anim';
import {Hand} from '../rig/parts';
import {CAST} from '../rig/cast';
import {SEATS} from '../scene/Office';
import {C, E, GEIST, ci} from '../ui/kit';
import {B, SHUT} from './beats';
import {distAt, passes, speedAt} from './motion';

const INK = C.ink;
const BLUE = '#2C5FB3';
export const BOOTH = {x0: 40, x1: 352, top: 152, floor: 716};

export const BoothBack: React.FC = () => (
	<g>
		<rect x={BOOTH.x0} y={BOOTH.top - 30} width={BOOTH.x1 - BOOTH.x0} height={600} fill="#F3E3BC" stroke={INK} strokeWidth={5} />
		<rect x={BOOTH.x0} y={560} width={BOOTH.x1 - BOOTH.x0} height={160} fill="#E3CD98" />
		<path d={`M${BOOTH.x0},560 H${BOOTH.x1}`} stroke={INK} strokeWidth={4} opacity={0.35} />
		{/* the back window of the booth */}
		<rect x={74} y={196} width={246} height={200} rx={10} fill="#BFE3F5" stroke={INK} strokeWidth={5} />
		<path d="M77,330 C130,306 190,330 250,312 C280,304 300,306 317,310 V386 Q317,393 310,393 H84 Q77,393 77,386 Z" fill="#9BCF97" />
	</g>
);

export const BoothFront: React.FC = () => (
	<g>
		{/* counter front, under his hands */}
		<rect x={18} y={714} width={356} height={130} fill={BLUE} stroke={INK} strokeWidth={6} />
		<path d="M18,742 H374" stroke="#fff" strokeWidth={9} />
		{/* posts */}
		{[26, 340].map((x) => (
			<g key={x}>
				<rect x={x} y={140} width={24} height={576} fill="#F4F6F8" stroke={INK} strokeWidth={5} />
				<path d={`M${x + 17},146 V712`} stroke="#C5CCD4" strokeWidth={7} />
			</g>
		))}
		{/* roof and price */}
		<path d="M2,158 L26,120 H366 L390,158 Z" fill={BLUE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<rect x={92} y={34} width={208} height={88} rx={14} fill="#1B1A17" stroke={INK} strokeWidth={6} />
		<rect x={102} y={44} width={188} height={68} rx={8} fill="#2A2618" />
		<text x={196} y={101} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={66} fill="#FFC32B" letterSpacing="0.04em">
			3 $
		</text>
	</g>
);

// ---------------- barrier ----------------
const PIVOT = {x: 388, y: 602};
const UP = 86;
const LEN = 700;
// degrees above the horizontal
export const barrierAt = (t: number) => {
	if (t < B.app) {
		if (t < B.gate) return ci(t, B.gate - 0.17, B.gate, UP, 0, E.exit);
		const u = t - B.gate;
		return Math.abs(Math.sin(u * 15)) * 7 * Math.exp(-u * 7);
	}
	if (t < B.run) return 0;
	if (t < B.brake + 0.45) {
		// it opens at each toll, never faster than the eye can follow
		const slow = 0.58 * distAt(t);
		const open = ci(t, B.run, B.run + 0.16, 0, 1);
		return open * (UP - 34 * (0.5 - 0.5 * Math.cos(slow * Math.PI * 2)) * Math.min(1, speedAt(t) / 3));
	}
	const u = t - (B.brake + 0.62);
	if (u < 0) return ci(t, B.brake + 0.45, B.brake + 0.62, UP, 0, E.exit);
	return Math.abs(Math.sin(u * 15)) * 7 * Math.exp(-u * 7);
};
// Raised, it stands behind the car and the heads; down, it is across the bonnet.
export const Barrier: React.FC<{t: number; layer: 'back' | 'front'}> = ({t, layer}) => {
	const a = barrierAt(t);
	if (a <= 11 !== (layer === 'front')) return null;
	const n = 7;
	const w = LEN / n;
	return (
		<g transform={`translate(${PIVOT.x},${PIVOT.y}) rotate(${-a})`}>
			<rect x={-34} y={-17} width={LEN + 34} height={34} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />
			{Array.from({length: n}, (_, i) => (
				<path key={i} d={`M${i * w + 14},-14 h${w / 2} l-14,28 h${-w / 2} Z`} fill="#E0392E" />
			))}
			<circle r={22} fill="#33363C" stroke={INK} strokeWidth={5} />
		</g>
	);
};
const PivotPost: React.FC = () => (
	<g>
		<rect x={366} y={596} width={44} height={230} rx={8} fill="#F2B632" stroke={INK} strokeWidth={6} />
		<path d="M366,668 l44,-26 v26 l-44,26 Z M366,730 l44,-26 v26 l-44,26 Z" fill="#2A211C" />
	</g>
);

// ---------------- coins ----------------
export const Dollar: React.FC<{r: number; turn?: number}> = ({r, turn = 0}) => {
	const k = Math.max(0.16, Math.abs(Math.cos(turn)));
	return (
		<g transform={`scale(${k},1)`}>
			<circle r={r} fill="#F6BE2C" stroke={INK} strokeWidth={r * 0.17} />
			<circle r={r * 0.7} fill="none" stroke="#C98B0C" strokeWidth={r * 0.1} />
			<text y={r * 0.36} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={r * 1.02} fill="#7A5200">
				$
			</text>
		</g>
	);
};

// The pile on his counter: rows from the counter up, the front ones over the others.
const ROWS = 16;
const HEAP = (() => {
	const out: {x: number; y: number; r: number; row: number; f: number}[] = [];
	for (let row = ROWS - 1; row >= 0; row--) {
		const half = 138 * Math.pow(1 - row / ROWS, 0.62);
		const n = Math.max(1, Math.round((half * 2) / 31));
		for (let i = 0; i < n; i++) {
			const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
			const s = row * 31 + i;
			out.push({x: 206 + u * half + (hash(s) - 0.5) * 9, y: 706 - row * 16.4 + (hash(s + 77) - 0.5) * 7 + u * u * 5, r: (hash(s + 13) - 0.5) * 46, row, f: hash(s + 5)});
		}
	}
	return out;
})();
// 0 = the three coins of the first toll, 1 = eighty tolls
export const heapAt = (t: number) => 0.05 + 0.95 * ((passes(t) - 1) / 79);
export const Heap: React.FC<{t: number}> = ({t}) => {
	const level = heapAt(t) * (ROWS + 0.4);
	return (
		<g>
			{HEAP.map((c, i) => {
				const k = Math.min(1, Math.max(0, (level - c.row - c.f * 0.8) * 3 + 0.2));
				if (k <= 0) return null;
				return (
					<g key={i} transform={`translate(${c.x},${c.y - (1 - k) * 26}) rotate(${c.r}) scale(${0.7 + 0.3 * k})`}>
						<ellipse cx={0} cy={6} rx={25} ry={16} fill="#B97E08" stroke={INK} strokeWidth={4.5} />
						<ellipse rx={25} ry={16} fill="#F6BE2C" stroke={INK} strokeWidth={4.5} />
						<ellipse rx={15.5} ry={9} fill="none" stroke="#C98B0C" strokeWidth={3} />
					</g>
				);
			})}
		</g>
	);
};
export const heapTop = (t: number) => 700 - Math.min(ROWS, heapAt(t) * ROWS) * 16.4;

// From his hand to the booth, over the head of the mentor.
const FLY = 0.46;
const THROWS = (() => {
	// one every 0.07 s while it runs, twice: 40, then 80
	const out: number[] = [];
	for (let x = B.run + 0.05; x < B.forty - 0.1; x += 0.3 - 0.225 * Math.min(1, (x - B.run) / 0.8)) out.push(x);
	for (let x = B.idea - 0.35; x < B.brake - 0.2; x += 0.085) out.push(x);
	return out;
})();
export const Flying: React.FC<{t: number}> = ({t}) => (
	<g>
		{THROWS.map((a, i) => {
			const u = (t - a) / FLY;
			if (u <= 0 || u >= 1) return null;
			const x0 = 800 + (hash(i) - 0.5) * 60;
			const x1 = 250 + hash(i + 31) * 68; // beside his face, never in front of it
			const y1 = heapTop(a + FLY) + 24;
			const y = lerp(560, y1, u) - 4 * (430 + hash(i + 7) * 50) * u * (1 - u);
			return (
				<g key={i} transform={`translate(${lerp(x0, x1, u)},${y}) rotate(${(hash(i + 3) - 0.5) * 60})`}>
					<Dollar r={25} turn={u * 9 + i} />
				</g>
			);
		})}
	</g>
);

// ---------------- the shutter ----------------
export const HAND_X = 308; // where his hand holds the bar: beside his face, never over it
export const HAND_UP = 255; // the bar when it gets to his raised hand (as high as he can reach); from there they go down together
export const holds = (t: number) => shutK(t) > 0 && barY(t) >= HAND_UP;
export const shutK = (t: number) => (t < B.shut - SHUT ? 0 : ci(t, B.shut - SHUT, B.shut, 0, 1, E.exit));
export const Shutter: React.FC<{t: number}> = ({t}) => {
	const k = shutK(t);
	if (k <= 0) return null;
	const u = Math.max(0, t - B.shut);
	const low = lerp(BOOTH.top, 712, k) - Math.abs(Math.sin(u * 17)) * 16 * Math.exp(-u * 8);
	const h = 712 - BOOTH.top;
	return (
		<g>
			<defs>
				<clipPath id="shutter">
					<rect x={48} y={BOOTH.top} width={294} height={low - BOOTH.top} />
				</clipPath>
			</defs>
			<g clipPath="url(#shutter)">
				<g transform={`translate(0,${low - 712})`}>
					<rect x={48} y={BOOTH.top} width={294} height={h} fill="#C4CBD3" />
					{Array.from({length: Math.ceil(h / 28)}, (_, i) => (
						<g key={i}>
							<rect x={48} y={BOOTH.top + i * 28} width={294} height={11} fill="#DDE2E7" />
							<path d={`M48,${BOOTH.top + i * 28} h294`} stroke="#7E8791" strokeWidth={4} />
						</g>
					))}
					<g transform="translate(195,346) rotate(-7)">
						<rect x={-138} y={-46} width={276} height={92} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
						<rect x={-126} y={-34} width={252} height={68} rx={8} fill="none" stroke="#D6342A" strokeWidth={5} />
						<text y={17} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={47} letterSpacing="0.01em" fill="#D6342A">
							COMPLET
						</text>
					</g>
				</g>
			</g>
			<rect x={44} y={low - 20} width={302} height={24} rx={8} fill="#6B737D" stroke={INK} strokeWidth={5} />
			{/* his fingers over the bar, from the moment it reaches his hand until it lands: exactly over the hand of the rig (Extra.tsx) */}
			{holds(t) && u < 0.1 ? (
				<g transform={`translate(${HAND_X},${low + 34}) scale(${SEATS.nino.s}) rotate(180)`}>
					<Hand shape="fist" skin={CAST.nino.skin} side={1} />
				</g>
			) : null}
		</g>
	);
};
export const barY = (t: number) => lerp(BOOTH.top, 712, shutK(t));

// ---------------- the cap of the toll keeper (on Nino, then on Bertrand) ----------------
export const TollCap: React.FC<{s?: number; y?: number}> = ({s = 1, y = 0}) => (
	<g transform={`translate(0,${y}) scale(${s})`}>
		<path d="M-106,-86 C-132,-120 -128,-160 -92,-168 C-40,-186 40,-186 92,-168 C128,-160 132,-120 106,-86 Z" fill="#23427E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-96,-150 C-60,-166 -20,-170 10,-168" fill="none" stroke="#5E82C9" strokeWidth={8} strokeLinecap="round" />
		<path d="M-108,-108 C-40,-122 40,-122 108,-108 L106,-82 C40,-98 -40,-98 -106,-82 Z" fill="#F2B632" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-112,-86 C-50,-108 50,-108 112,-86 C104,-60 60,-66 0,-68 C-60,-66 -104,-60 -112,-86 Z" fill="#17213A" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
		<g transform="translate(0,-138)">
			<circle r={23} fill="#F6BE2C" stroke={INK} strokeWidth={5} />
			<text y={11} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={31} fill="#5B3A00">
				$
			</text>
		</g>
	</g>
);

export const Gatehouse: React.FC<{t: number}> = ({t}) => (
	<g>
		<Heap t={t} />
		<PivotPost />
		<BoothFront />
		<Barrier t={t} layer="front" />
		{t >= L('l15').start - 0.2 ? <Shutter t={t} /> : null}
	</g>
);
