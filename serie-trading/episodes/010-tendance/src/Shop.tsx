// Episode 010: the fashion shop « TENDANCE » (invented), its poster, its window, and the outfit that Bertrand buys.
import React from 'react';
import {BERTRAND, NINO} from '../rig/cast';
import {Spec} from '../rig/Character';
import {C, GEIST} from '../ui/kit';
import {SHADES} from './Mini';

const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
export const PINK = '#FF6FA8';
const type = {fontFamily: GEIST, fontWeight: 900, textAnchor: 'middle'} as const;

// All of these are in the units of the rig: the head is centred on 0,0 and 236 high.
export const Bucket: React.FC = () => (
	<g>
		<path d="M-92,-70 L-78,-138 Q0,-164 78,-138 L92,-70 Z" fill={PINK} {...ink} />
		<path d="M34,-151 Q58,-147 78,-138 L92,-70 L54,-74 Z" fill="#E0508C" opacity={0.7} />
		<path d="M-94,-80 Q0,-100 94,-80 L130,-42 Q0,-76 -130,-42 Z" fill={PINK} {...ink} />
		<path d="M-104,-60 Q0,-88 104,-60" fill="none" stroke="#fff" strokeWidth={3.5} strokeDasharray="9 8" strokeLinecap="round" />
		<path d="M-72,-122 Q0,-143 72,-122" fill="none" stroke="#fff" strokeWidth={3.5} strokeDasharray="9 8" strokeLinecap="round" opacity={0.8} />
	</g>
);
export const Shades: React.FC<{gap?: number}> = ({gap = 46}) => (
	<g>
		{[14, 8].map((w) => (
			<g key={w} fill="none" stroke={w === 14 ? C.ink : SHADES} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
				<rect x={-gap - 38} y={-34} width={76} height={70} rx={20} />
				<rect x={gap - 38} y={-34} width={76} height={70} rx={20} />
				<path d={`M${-gap + 38},-6 Q0,-14 ${gap - 38},-6 M${-gap - 38},-12 L${-gap - 60},-16 M${gap + 38},-12 L${gap + 60},-16`} />
			</g>
		))}
	</g>
);
// the price tag he forgot to take off: the string is at 0,0
export const PriceTag: React.FC<{swing: number}> = ({swing}) => (
	<g transform={`rotate(${swing})`}>
		<path d="M0,0 V42" stroke={C.ink} strokeWidth={4} />
		<path d="M-22,56 L0,38 L22,56 L22,60 H56 V106 H-56 V60 H-22 Z" fill="#fff" {...ink} />
		<circle cy={53} r={4.5} fill={C.ink} />
		<text x={0} y={94.5} fontSize={31} fill={C.redText} {...type}>
			−50 %
		</text>
	</g>
);

// Nino's hoodie, on somebody else's neck
const neck = (w: number, skin: string, shade: string) => (
	<g>
		<path d={`M${-w},78 L${-w},154 Q0,172 ${w},154 L${w},78 Z`} fill={skin} {...ink} />
		<path d={`M${-w + 2},92 Q0,118 ${w - 2},92 L${w - 2},120 L${-w + 2},120 Z`} fill={shade} opacity={0.6} />
	</g>
);
export const TRENDY: Spec = {
	...BERTRAND,
	sleeve: NINO.sleeve,
	sleeveShade: NINO.sleeveShade,
	cuff: NINO.cuff,
	backHair: NINO.backHair,
	torso: () => (
		<g>
			{NINO.torso()}
			{neck(36, BERTRAND.skin, BERTRAND.skinShade)}
		</g>
	),
};

// a dummy: egg head, no face. `naked` = it wears the clothes Bertrand left there.
const WOOD = '#EBD9BD', WOODS = '#CDB793';
const Dummy: React.FC<{dressed: boolean}> = ({dressed}) => (
	<g>
		<path d="M0,400 V640 M-70,640 H70" stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
		<path d="M0,400 V640 M-70,640 H70" stroke="#A8B1BC" strokeWidth={15} strokeLinecap="round" />
		{dressed ? NINO.backHair?.() : null}
		{dressed ? NINO.torso() : BERTRAND.torso()}
		{neck(dressed ? 30 : 36, WOOD, WOODS)}
		<path d="M0,-112 C62,-112 92,-60 92,2 C92,64 48,112 0,112 C-48,112 -92,64 -92,2 C-92,-60 -62,-112 0,-112 Z" fill={WOOD} {...ink} />
		<path d="M40,-98 C84,-60 84,60 28,106 C62,92 92,56 92,2 C92,-50 72,-86 40,-98 Z" fill={WOODS} opacity={0.6} />
		{dressed ? (
			<g>
				<Shades />
				<Bucket />
			</g>
		) : (
			// his reading glasses
			<g transform="translate(0,-8)" fill="#DDEBF5" fillOpacity={0.6} stroke="#3A2A20" strokeWidth={6}>
				<rect x={-78} y={-20} width={64} height={40} rx={12} />
				<rect x={14} y={-20} width={64} height={40} rx={12} />
				<path d="M-14,-4 q14,-8 28,0" fill="none" />
			</g>
		)}
	</g>
);

// 226 x 260, from its top left corner: the name of the shop on top, above the handrail
export const Poster: React.FC = () => (
	<g>
		<rect width={226} height={260} rx={12} fill="#FFD3E3" />
		<clipPath id="poster">
			<rect y={54} width={226} height={206} rx={8} />
		</clipPath>
		<g clipPath="url(#poster)">
			<g transform="translate(113,158) scale(0.5)">
				<Dummy dressed />
			</g>
		</g>
		<path d="M0,58 V12 Q0,0 12,0 H214 Q226,0 226,12 V58 Z" fill="#2B1230" />
		<text x={113} y={42} fontSize={37} fill="#FFE3EE" letterSpacing="0.02em" {...type}>
			TENDANCE
		</text>
		<rect width={226} height={260} rx={12} fill="none" {...ink} />
	</g>
);

// The front of the shop. Origin: the floor, at the left end of the landing; it is 340 wide and 440 high.
// `up` 0..1: the shutter of the window; `lit`: the sign; `sold`: the dummy has changed clothes
export const Shop: React.FC<{up: number; lit: number; sold: boolean}> = ({up, lit, sold}) => {
	const H = 262; // height of the window
	const shut = H * (1 - up);
	return (
		<g>
			<rect x={-46} y={-452} width={432} height={452} fill="#F7E3EB" {...ink} />
			<path d="M-46,-24 H386" stroke={C.ink} strokeWidth={4} opacity={0.3} />
			{/* window */}
			<rect x={-14} y={-300} width={204} height={H} fill="#FFFDFE" {...ink} />
			<clipPath id="window">
				<rect x={-14} y={-300} width={204} height={H} />
			</clipPath>
			<g clipPath="url(#window)">
				<path d="M-14,-300 h204 v262 h-204 Z" fill="#FBD0E0" />
				<path d="M88,-300 L30,-38 H146 Z" fill="#fff" opacity={0.55} />
				<g transform="translate(88,-206) scale(0.4)">
					<Dummy dressed={!sold} />
				</g>
				{sold ? (
					<g transform="translate(88,-66) rotate(-6)">
						<rect x={-82} y={-27} width={164} height={50} rx={9} fill={C.red} {...ink} />
						<text y={12} fontSize={38} letterSpacing="0.05em" fill="#fff" {...type}>
							VENDU
						</text>
					</g>
				) : null}
				<path d="M-14,-150 L60,-300 M8,-120 L98,-300" stroke="#fff" strokeWidth={9} opacity={0.4} />
				{/* shutter */}
				{shut > 1 ? (
					<g transform={`translate(0,${-300 - H + shut})`}>
						<rect x={-14} y={0} width={204} height={H} fill="#C9CFD8" />
						{Array.from({length: 12}, (_, i) => (
							<path key={i} d={`M-14,${H - 12 - i * 22} h204`} stroke="#8E97A5" strokeWidth={5} />
						))}
						<path d={`M-14,${H - 5} h204`} stroke={C.ink} strokeWidth={11} />
					</g>
				) : null}
			</g>
			<rect x={-14} y={-300} width={204} height={H} fill="none" {...ink} />
			{/* door */}
			<rect x={228} y={-300} width={126} height={300} fill="#E88FB2" {...ink} />
			<rect x={244} y={-282} width={94} height={214} rx={6} fill="#CFEAF2" {...ink} strokeWidth={4} />
			<path d="M254,-120 L318,-272 M276,-90 L330,-216" stroke="#fff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
			<path d="M246,-34 h16" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
			{/* striped awning */}
			<g>
				{Array.from({length: 9}, (_, i) => (
					<path key={i} d={`M${-46 + i * 48},-352 h48 v34 q-24,26 -48,0 Z`} fill={i % 2 ? '#fff' : PINK} {...ink} strokeWidth={4} />
				))}
			</g>
			{/* sign */}
			<rect x={-28} y={-440} width={396} height={86} rx={14} fill="#2B1230" {...ink} />
			<text x={170} y={-376} fontSize={68} letterSpacing="0.04em" fill={lit > 0.5 ? '#FFE3EE' : '#8A5B76'} {...type}>
				TENDANCE
			</text>
			{lit > 0.5 ? (
				<text x={170} y={-376} fontSize={68} letterSpacing="0.04em" fill="none" stroke={PINK} strokeWidth={3} {...type}>
					TENDANCE
				</text>
			) : null}
		</g>
	);
};
