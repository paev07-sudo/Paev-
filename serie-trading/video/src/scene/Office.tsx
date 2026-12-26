import React from 'react';
import {theme} from '../theme';

const INK = theme.color.ink;
export const DESK_Y = 700;
export const SEATS = {nino: {x: 205, y: 335, s: 0.98}, sacha: {x: 540, y: 322, s: 1}, bertrand: {x: 875, y: 332, s: 1.02}} as const;

// Back wall, shelf, window and props. Static: drawn once per frame, no motion of its own.
export const OfficeBack: React.FC = () => (
	<g>
		<defs>
			<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#E4EAE1" />
				<stop offset="1" stopColor="#CFD8CC" />
			</linearGradient>
			<radialGradient id="lamp" cx="0.5" cy="0.25" r="0.75">
				<stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
				<stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
			</radialGradient>
			<radialGradient id="lampOut" gradientUnits="userSpaceOnUse" gradientTransform="scale(1080 820)" cx="0.5" cy="0.25" r="0.75">
				<stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
				<stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
			</radialGradient>
		</defs>
		{/* outside the wide frame: only seen in side close-ups */}
		{[-600, 1080].map((x) => (
			<g key={x}>
				<rect x={x} y={0} width={600} height={820} fill="url(#wall)" />
				<rect x={x} y={0} width={600} height={820} fill="url(#lampOut)" />
				<rect x={x} y={560} width={600} height={160} fill="#C4CEC1" />
				<path d={`M${x},560 h600`} stroke={INK} strokeWidth={4} opacity={0.25} />
			</g>
		))}
		<rect x={0} y={0} width={1080} height={820} fill="url(#wall)" />
		<rect x={0} y={0} width={1080} height={820} fill="url(#lamp)" />
		{/* wainscot line */}
		<rect x={0} y={560} width={1080} height={160} fill="#C4CEC1" />
		<path d="M0,560 H1080" stroke={INK} strokeWidth={4} opacity={0.25} />

		{/* window, top right */}
		<g transform="translate(770,90)">
			<rect x={0} y={0} width={250} height={190} rx={10} fill="#BFE0F2" stroke={INK} strokeWidth={5} />
			<path d="M0,120 C60,96 110,130 160,108 C200,92 230,104 250,98 L250,190 L0,190 Z" fill="#A6CFA0" />
			<path d="M20,190 L20,150 L44,150 L44,190 M60,190 L60,130 L92,130 L92,190 M190,190 L190,140 L222,140 L222,190" fill="#93B6CC" stroke={INK} strokeWidth={3} opacity={0.7} />
			<path d="M125,0 V190 M0,95 H250" stroke={INK} strokeWidth={5} />
			<rect x={-12} y={186} width={274} height={16} rx={4} fill="#EDE6DA" stroke={INK} strokeWidth={4.5} />
		</g>

		{/* shelf, top left */}
		<g transform="translate(40,150)">
			<rect x={0} y={96} width={290} height={14} rx={3} fill="#B98A58" stroke={INK} strokeWidth={4.5} />
			<rect x={14} y={30} width={22} height={66} fill="#D8553F" stroke={INK} strokeWidth={4} />
			<rect x={38} y={40} width={20} height={56} fill="#2F55D4" stroke={INK} strokeWidth={4} />
			<rect x={60} y={24} width={24} height={72} fill="#F2B632" stroke={INK} strokeWidth={4} />
			<rect x={86} y={48} width={18} height={48} fill="#3F6B4C" stroke={INK} strokeWidth={4} transform="rotate(12 95 96)" />
			{/* plant */}
			<path d="M200,96 L192,60 L240,60 L232,96 Z" fill="#D9734E" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
			<path d="M216,60 C196,30 176,20 168,4 C196,8 214,28 216,60 Z M216,60 C222,24 240,10 258,0 C256,30 236,46 216,60 Z M216,60 C210,36 212,14 222,-12 C232,12 228,40 216,60 Z" fill="#4E9A5B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		</g>

		{/* framed chart (an up-and-down equity line, not a promise) */}
		<g transform="translate(420,70)">
			<rect x={0} y={0} width={240} height={160} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
			<path d="M24,118 L64,96 L96,108 L132,70 L160,84 L214,40" fill="none" stroke={theme.color.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M24,136 H216" stroke={INK} strokeWidth={3} opacity={0.3} />
		</g>

		{/* wall clock */}
		<g transform="translate(680,330)">
			<circle r={40} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
			<path d="M0,0 V-24 M0,0 L16,8" stroke={INK} strokeWidth={5} strokeLinecap="round" />
		</g>
	</g>
);

// Desk in front of the characters. Arms are drawn after it, clipped above DESK_Y + 16.
export const Desk: React.FC = () => (
	<g>
		<rect x={-600} y={DESK_Y - 14} width={2280} height={30} rx={8} fill={theme.color.deskTop} stroke={INK} strokeWidth={5} />
		<rect x={-600} y={DESK_Y + 14} width={2280} height={120} fill={theme.color.desk} stroke={INK} strokeWidth={5} />
		<rect x={-600} y={DESK_Y + 14} width={2280} height={14} fill={theme.color.deskShade} opacity={0.6} />
	</g>
);

// Props that sit on the desk, drawn after the arms where hands do not reach.
// `hop`: how high they jump (px) when something hits the desk; `mug` false: somebody has taken it.
export const DeskProps: React.FC<{hop?: number; mug?: boolean}> = ({hop = 0, mug = true}) => (
	<g>
		{/* Sacha's laptop, seen from behind */}
		<g transform={`translate(540,${DESK_Y - hop * 0.45})`}>
			<path d="M-96,-6 L-84,-72 L84,-72 L96,-6 Z" fill="#B9C0C8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<circle cx={0} cy={-40} r={9} fill="#E9EDF1" stroke={INK} strokeWidth={3} />
		</g>
		{/* Bertrand's mug */}
		{mug ? (
			<g transform={`translate(1020,${DESK_Y - 10 - hop}) rotate(${hop * 0.45})`}>
				<rect x={-22} y={-50} width={44} height={52} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
				<path d="M22,-38 q18,0 18,14 q0,14 -18,14" fill="none" stroke={INK} strokeWidth={5} />
				<path d="M-10,-62 q6,-8 0,-16 M6,-62 q6,-8 0,-16" stroke={INK} strokeWidth={3} fill="none" opacity={0.4} strokeLinecap="round" />
			</g>
		) : null}
		{/* Nino's energy drink */}
		<g transform={`translate(52,${DESK_Y - 10 - hop * 1.2}) rotate(${-hop * 0.4})`}>
			<rect x={-17} y={-62} width={34} height={64} rx={6} fill="#7A3CE0" stroke={INK} strokeWidth={5} />
			<path d="M-17,-40 H17" stroke="#C8F04A" strokeWidth={8} />
		</g>
	</g>
);
