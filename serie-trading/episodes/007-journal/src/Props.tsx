// The investigator's gear: a desk lamp that swivels, a detective cap, a magnifying glass. All of it on or around Bertrand.
import React from 'react';
import {L} from '../data/time';
import {lerp} from '../rig/anim';
import {CAST} from '../rig/cast';
import {Eye, Hand} from '../rig/parts';
import {DESK_Y, SEATS} from '../scene/Office';
import {END} from '../scene/camera';
import {C, E, ci} from '../ui/kit';
import {B} from './beats';

const INK = C.ink;
const rad = (d: number) => (d * Math.PI) / 180;

// ---------------- the lamp: held by hand, on a cable ----------------
const SEAT_Y = 600; // the gold bar sits on a little stool, so that the captions never cover its face
export const BAR = {x: 700, y: SEAT_Y - 64 * 0.66, s: 0.66};
type Aim = {x: number; y: number; a: number}; // back of the shade, and where it points (degrees, 90 = down)
const IDLE: Aim = {x: 836, y: 610, a: 90}; // stood on the desk like a bell
const ON_BAR: Aim = {x: 712, y: 350, a: 99};
const ON_NINO: Aim = {x: 752, y: 434, a: 190};
// The last joke: the gold bar, once the suspect, holds the lamp over its own head. Its hands are drawn in Extra.tsx.
export const COP = {x: 697, y: SEAT_Y - 64 * 0.62, s: 0.62};
const BY_BAR: Aim = {x: 737, y: 414, a: 187};
const LS = 0.84; // its size
const mixAim = (a: Aim, b: Aim, k: number): Aim => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), a: lerp(a.a, b.a, k)});

// on = the bulb is lit and the room is dark; held = Bertrand's hand is on it; target = who is in the light
export const lampAt = (t: number): Aim & {on: boolean; held: boolean; target: 'bar' | 'nino' | null} => {
	if (t >= B.dark && t < B.light) {
		const jab = ci(t, B.slam - 0.05, B.slam + 0.05, 0, 1) * (1 - ci(t, B.slam + 0.25, B.slam + 0.6, 0, 1));
		return {...mixAim(ON_BAR, {x: 708, y: 372, a: 97}, jab), on: true, held: true, target: 'bar'};
	}
	if (t >= B.dark2 && t < B.light2) {
		const k = ci(t, B.swing, B.swing + 0.3, 0, 1, E.inOut);
		const near = ci(t, L('l10').start, B.hush, 0, 1, E.inOut); // slowly closer on « et vendredi ? »
		return {...mixAim(mixAim(ON_BAR, ON_NINO, k), {x: 728, y: 427, a: 189}, near), on: true, held: true, target: k > 0.4 ? 'nino' : 'bar'};
	}
	if (t >= B.dark3 && t < END) return {...mixAim(BY_BAR, {x: 730, y: 418, a: 185}, ci(t, B.twist + 0.12, B.twist + 0.4, 0, 1, E.back)), on: true, held: false, target: 'nino'};
	return {...IDLE, on: false, held: false, target: null};
};
export const gripOf = (l: Aim) => ({x: l.x - Math.cos(rad(l.a)) * 28, y: l.y - Math.sin(rad(l.a)) * 28});

// The cord runs on the desk when the lamp is put down, and behind his head when he holds it (so it never crosses a face).
export const Cord: React.FC<{t: number; layer: 'back' | 'front'}> = ({t, layer}) => {
	const l = lampAt(t);
	if (l.held !== (layer === 'back')) return null;
	const x = l.x - Math.cos(rad(l.a)) * 60 * LS;
	const y = l.y - Math.sin(rad(l.a)) * 60 * LS;
	const d = l.held ? `M${x},${y} C${x + 4},${y - 64} ${x + 96},${y - 70} 872,${y + 60} L900,${DESK_Y}` : `M${x},${y} C${x},${y - 58} 926,${y - 34} 936,${DESK_Y + 6}`;
	return (
		<g fill="none" strokeLinecap="round">
			<path d={d} stroke={INK} strokeWidth={9} />
			<path d={d} stroke="#5A606B" strokeWidth={3} />
		</g>
	);
};
export const Lamp: React.FC<{t: number}> = ({t}) => {
	const l = lampAt(t);
	return (
		<g transform={`translate(${l.x},${l.y}) rotate(${l.a})`}>
			<g transform={`scale(${LS})`}>
				{l.on ? <ellipse cx={92} cy={0} rx={34} ry={74} fill="#FFF3B0" opacity={0.55} /> : null}
				<rect x={-64} y={-14} width={74} height={28} rx={10} fill="#33363C" stroke={INK} strokeWidth={6} />
				<path d="M-2,-19 L10,-22 L90,-60 Q104,0 90,60 L10,22 L-2,19 Z" fill="#3E7D65" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				<path d="M12,-12 L84,-44" stroke="#7FC0A4" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
				<ellipse cx={90} cy={0} rx={15} ry={60} fill={l.on ? '#FFF7CF' : '#DCE4DE'} stroke={INK} strokeWidth={7} />
				<ellipse cx={93} cy={0} rx={8} ry={24} fill={l.on ? '#fff' : '#B9C4BE'} />
			</g>
			{/* his fingers go round the handle */}
			{l.held ? (
				<g transform="translate(-28,-30)">
					<Hand shape="fist" skin={CAST.bertrand.skin} side={-1} />
				</g>
			) : null}
		</g>
	);
};

export const Stool: React.FC = () => (
	<g stroke={INK} strokeWidth={5} strokeLinejoin="round">
		<path d={`M650,${SEAT_Y + 8} L636,${DESK_Y + 4} L652,${DESK_Y + 4} L668,${SEAT_Y + 8} Z M750,${SEAT_Y + 8} L764,${DESK_Y + 4} L748,${DESK_Y + 4} L732,${SEAT_Y + 8} Z`} fill="#8A5F35" />
		<path d={`M652,${SEAT_Y + 58} H748`} strokeWidth={12} />
		<path d={`M655,${SEAT_Y + 58} H745`} stroke="#A97C4F" strokeWidth={4} />
		<rect x={626} y={SEAT_Y - 3} width={148} height={17} rx={8} fill="#A97C4F" />
	</g>
);

// Light on the desk, in front of the characters.
export const BarBeam: React.FC<{t: number}> = ({t}) => {
	const l = lampAt(t);
	if (l.target !== 'bar') return null;
	const c = Math.cos(rad(l.a));
	const s = Math.sin(rad(l.a));
	const mx = l.x + c * 92 * LS;
	const my = l.y + s * 92 * LS;
	return (
		<g>
			<ellipse cx={BAR.x} cy={DESK_Y + 3} rx={150} ry={16} fill="#FFF3B0" opacity={0.75} />
			<path d={`M${mx - s * 47},${my + c * 47} L${mx + s * 47},${my - c * 47} L${BAR.x + 132},${DESK_Y + 3} L${BAR.x - 150},${DESK_Y + 3} Z`} fill="#FFF3B0" opacity={0.42} />
		</g>
	);
};

// Behind everybody: the room goes dark. The beam is a hole in the dark (the wall shows its own colours), warmed a little.
export const DarkRoom: React.FC<{t: number}> = ({t}) => {
	const l = lampAt(t);
	if (!l.on) return null;
	const mx = l.x + Math.cos(rad(l.a)) * 92 * LS;
	const my = l.y + Math.sin(rad(l.a)) * 92 * LS;
	const nino = l.target === 'nino';
	const cone = `M${mx},${my - 48} L${mx},${my + 48} L-150,650 L-150,30 Z`;
	const spot = <ellipse cx={SEATS.nino.x} cy={SEATS.nino.y + 6} rx={264} ry={272} />;
	return (
		<g>
			<defs>
				<mask id="dark" maskUnits="userSpaceOnUse" x={-600} y={-10} width={2280} height={840}>
					<rect x={-600} y={-10} width={2280} height={840} fill="#fff" />
					{nino ? <path d={cone} fill="#000" opacity={0.55} /> : null}
					{nino ? <g fill="#000">{spot}</g> : null}
				</mask>
			</defs>
			{nino ? <g fill="#FFE07A" opacity={0.34}>{spot}</g> : null}
			<rect x={-600} y={-10} width={2280} height={840} fill="#111A33" opacity={0.9} mask="url(#dark)" />
			{nino ? <path d={cone} fill="#FFEFA8" opacity={0.3} /> : null}
		</g>
	);
};
// The front of the desk, in the dark too.
export const DarkDesk: React.FC<{t: number}> = ({t}) => (lampAt(t).on ? <rect x={-600} y={DESK_Y + 15} width={2280} height={110} fill="#111A33" opacity={0.55} /> : null);

// ---------------- the cap (origin = middle of the face) ----------------
const TWEED = {base: '#B98B57', dark: '#8A5F35', light: '#DDBB87'};
export const Deerstalker: React.FC<{lift?: number}> = ({lift = 0}) => (
	<g transform={`translate(${lift * 10},${-lift * 62}) rotate(${-lift * 13} 90 -80)`}>
		<defs>
			<clipPath id="dome">
				<path d="M-112,-70 C-120,-160 -66,-212 0,-212 C66,-212 120,-160 112,-70 Q0,-116 -112,-70 Z" />
			</clipPath>
		</defs>
		<path d="M-112,-70 C-120,-160 -66,-212 0,-212 C66,-212 120,-160 112,-70 Q0,-116 -112,-70 Z" fill={TWEED.base} />
		<g clipPath="url(#dome)">
			{[-90, -45, 0, 45, 90].map((x) => (
				<path key={x} d={`M${x},-220 Q${x * 1.3},-140 ${x * 1.2},-50`} fill="none" stroke={TWEED.dark} strokeWidth={5} opacity={0.6} />
			))}
			{[-186, -150, -114].map((y) => (
				<path key={y} d={`M-130,${y + 22} Q0,${y - 16} 130,${y + 22}`} fill="none" stroke={TWEED.light} strokeWidth={5} opacity={0.75} />
			))}
		</g>
		<path d="M-112,-70 C-120,-160 -66,-212 0,-212 C66,-212 120,-160 112,-70 Q0,-116 -112,-70 Z" fill="none" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
		{/* ear flaps tied on top */}
		{[-1, 1].map((k) => (
			<path key={k} transform={`scale(${k},1)`} d="M108,-84 C124,-150 84,-206 12,-218 L20,-184 C62,-172 78,-138 74,-98 Z" fill={TWEED.dark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		))}
		<path d="M0,-216 C-26,-246 -46,-226 -30,-212 Z M0,-216 C26,-246 46,-226 30,-212 Z" fill={TWEED.light} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<circle cx={0} cy={-214} r={9} fill={TWEED.light} stroke={INK} strokeWidth={5} />
		{/* the peak */}
		<path d="M-116,-70 Q0,-130 116,-70 C104,-50 60,-54 0,-60 C-60,-54 -104,-50 -116,-70 Z" fill={TWEED.base} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
		<path d="M-92,-72 Q0,-112 92,-72" fill="none" stroke={TWEED.dark} strokeWidth={5} opacity={0.7} />
	</g>
);

// ---------------- the magnifying glass, on the eye at (46 + turn, 2) of the face ----------------
export const Loupe: React.FC<{k: number; blink?: number; lookX?: number}> = ({k, blink = 1, lookX = -0.5}) => (
	<g transform={`translate(${50 + (1 - k) * 60},${4 + (1 - k) * 150}) scale(${0.7 + 0.3 * k})`} opacity={Math.min(1, k * 4)}>
		<path d="M44,46 L84,96" stroke={INK} strokeWidth={26} strokeLinecap="round" />
		<path d="M44,46 L84,96" stroke="#7A4A2A" strokeWidth={15} strokeLinecap="round" />
		<clipPath id="lens">
			<circle r={60} />
		</clipPath>
		<circle r={60} fill={CAST.bertrand.skin} />
		<g clipPath="url(#lens)">
			<g transform="scale(1.95)">
				<Eye side={1} open={1.05 * blink} lower={0.12} lookX={lookX} lookY={0.05} iris={CAST.bertrand.iris} skin={CAST.bertrand.skin} id="loupe" seal />
			</g>
			<path d="M-60,-46 Q-4,-78 60,-48" fill="none" stroke={CAST.bertrand.brow} strokeWidth={22} strokeLinecap="round" />
			<path d="M-46,30 L-14,-48 M-30,44 L-4,-20" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
		</g>
		<circle r={60} fill="none" stroke={INK} strokeWidth={17} />
		<circle r={60} fill="none" stroke="#D9A441" strokeWidth={8} />
	</g>
);
