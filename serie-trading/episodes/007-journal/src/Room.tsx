// Two short memories, at Nino's: tuesday on the sofa, wednesday in bed. Seen in the close shot only (x -101..389,
// y 164..537 of the scene), so nothing is drawn below the shoulders. `RoomBack` goes behind him, `RoomFront` in front.
import React from 'react';
import {L} from '../data/time';
import {C, E, GEIST, ci} from '../ui/kit';
import {B, TAP} from './beats';

const INK = C.ink;
export const BACK_END = L('l10').start - 0.1;
export const memory = (t: number): 0 | 1 | 2 => (t >= B.back1 && t < B.back2 ? 1 : t >= B.back2 && t < BACK_END ? 2 : 0);

export const RoomBack: React.FC<{t: number}> = ({t}) => {
	const m = memory(t);
	if (!m) return null;
	if (m === 1)
		return (
			<g>
				<rect x={-300} y={60} width={1100} height={600} fill="#F3DDBE" />
				<path d="M-40,60 L140,60 L20,600 L-240,600 Z" fill="#FBEBD3" />
				<g transform="translate(330,232)">
					<rect x={-46} y={-58} width={104} height={126} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
					<path d="M-28,40 L-6,14 L8,28 L42,-24" fill="none" stroke="#1FA971" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
				</g>
				<path d="M-300,600 L-300,430 Q-300,372 -236,372 L560,372 Q624,372 624,430 L624,600 Z" fill="#3F8F88" stroke={INK} strokeWidth={6} />
				<path d="M-300,404 Q160,386 624,404" fill="none" stroke="#6DB8B0" strokeWidth={6} opacity={0.8} />
				<path d="M20,376 V600" stroke={INK} strokeWidth={4} opacity={0.35} />
				<rect x={-86} y={400} width={132} height={128} rx={26} fill="#F2B632" stroke={INK} strokeWidth={5.5} transform="rotate(-12 -20 460)" />
			</g>
		);
	return (
		<g>
			<rect x={-300} y={60} width={1100} height={600} fill="#2A2752" />
			{[
				[330, 190, 3],
				[372, 236, 2.4],
				[300, 226, 2],
				[352, 278, 2.6],
			].map(([x, y, r]) => (
				<circle key={x} cx={x} cy={y} r={r} fill="#FFF6C9" opacity={0.55 + 0.45 * Math.sin(t * 5 + x)} />
			))}
			<path d="M345,196 a26,26 0 1 0 22,38 a21,21 0 0 1 -22,-38 Z" fill="#FFE9A3" stroke={INK} strokeWidth={4} transform="translate(-6,-8)" />
			<rect x={-300} y={342} width={1100} height={320} rx={30} fill="#7A4F35" stroke={INK} strokeWidth={6} />
			<path d="M-300,378 H800" stroke="#9A6A49" strokeWidth={6} opacity={0.8} />
			<g transform="rotate(-7 200 420)">
				<path d="M20,350 Q200,316 384,350 Q412,430 384,512 Q200,540 20,512 Q-8,430 20,350 Z" fill="#E9ECF8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				<path d="M60,372 q16,16 6,38 M344,372 q-18,14 -8,36" fill="none" stroke="#B9C0DC" strokeWidth={6} strokeLinecap="round" />
			</g>
			<ellipse cx={320} cy={440} rx={150} ry={130} fill="#8FB2FF" opacity={0.28} />
		</g>
	);
};

const TAG = [
	{day: 'MARDI', hour: '15 H', loss: '−40\u00a0$'},
	{day: 'MERCREDI', hour: '23 H', loss: '−60\u00a0$'},
];
export const RoomFront: React.FC<{t: number}> = ({t}) => {
	const m = memory(t);
	if (!m) return null;
	const from = m === 1 ? B.back1 : B.back2;
	const g = TAG[m - 1];
	const pop = ci(t, from + TAP, from + TAP + 0.18, 0, 1, E.back);
	return (
		<g>
			{m === 2 ? (
				<g>
					<path d="M-300,700 L-300,520 Q-200,500 -80,514 Q60,528 200,512 Q340,498 520,516 L800,520 L800,700 Z" fill="#4C5BB5" stroke={INK} strokeWidth={6} />
					<rect x={-300} y={60} width={1100} height={600} fill="#1B1A44" opacity={0.2} />
				</g>
			) : null}
			{/* when: top left of the frame, clear of the TikTok header */}
			<g transform="translate(-46,276)" fontFamily={GEIST} fontWeight={800}>
				<rect x={0} y={0} width={m === 1 ? 82 : 122} height={30} rx={7} fill={C.pill} />
				<text x={(m === 1 ? 82 : 122) / 2} y={21.5} textAnchor="middle" fontSize={18} letterSpacing="0.05em" fill="#fff">
					{g.day}
				</text>
				<text x={2} y={58} fontSize={23} fill={m === 1 ? C.text : '#fff'}>
					{g.hour}
				</text>
				{pop > 0 ? (
					<text x={0} y={102} fontSize={42} fontWeight={900} letterSpacing="-0.02em" fill={m === 1 ? C.redText : '#FF9A90'} stroke={m === 1 ? '#FBEBD3' : '#1B1A44'} strokeWidth={8} strokeLinejoin="round" paintOrder="stroke" transform={`translate(${60 * (1 - pop)},${88 * (1 - pop)}) scale(${pop})`}>
						{g.loss}
					</text>
				) : null}
			</g>
			{/* the tap on the phone */}
			{t > from + TAP && t < from + TAP + 0.3 ? <circle cx={352} cy={430} r={10 + (t - from - TAP) * 130} fill="none" stroke={m === 1 ? C.redText : '#FF8C82'} strokeWidth={5} opacity={1 - (t - from - TAP) / 0.3} /> : null}
		</g>
	);
};
