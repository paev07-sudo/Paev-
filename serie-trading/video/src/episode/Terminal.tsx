// The machine at the toll: it asks for 3 $, three coins go in, and the ticket comes out.
import React from 'react';
import {C, E, GEIST, ci} from '../ui/kit';
import {B} from './beats';
import {Dollar} from './Booth';

const INK = C.ink;
const SLOT = {x: 806, y: 1096};
const FALL = 0.2;

export const Terminal: React.FC<{t: number}> = ({t}) => {
	const inside = B.coins.filter((c) => t >= c + FALL).length;
	const jolt = Math.max(0, ...B.coins.map((c) => (t >= c + FALL ? 1 - (t - c - FALL) / 0.14 : 0)));
	const land = ci(t, B.cut, B.cut + 0.2, 0, 1, E.back);
	const paper = ci(t, B.coins[2] + FALL + 0.05, B.coins[2] + FALL + 0.6, 0, 1, E.out);
	const left = 3 - inside;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<clipPath id="slot">
					<rect x={600} y={820} width={380} height={SLOT.y - 820 + 6} />
				</clipPath>
				<clipPath id="out">
					<rect x={150} y={1296} width={520} height={190} />
				</clipPath>
			</defs>
			<g transform={`translate(0,${(1 - land) * -26 + jolt * 5})`}>
				<rect x={128} y={900} width={824} height={572} rx={46} fill="#D99A14" stroke={INK} strokeWidth={8} />
				<rect x={128} y={896} width={824} height={556} rx={46} fill="#F4BC34" stroke={INK} strokeWidth={8} />
				<path d="M176,918 H880" stroke="#FFE08A" strokeWidth={12} strokeLinecap="round" />
				{/* screen */}
				<rect x={168} y={948} width={466} height={296} rx={26} fill="#1B1A17" stroke={INK} strokeWidth={7} />
				<rect x={184} y={964} width={434} height={264} rx={16} fill="#2A2618" />
				<g fontFamily={GEIST} fontWeight={800} fill="#FFC32B" textAnchor="middle">
					<text x={401} y={1022} fontSize={40} letterSpacing="0.08em">
						{left > 0 ? '1 TRADE' : 'PAYÉ'}
					</text>
					<text x={401} y={left > 0 ? 1190 : 1164} fontSize={left > 0 ? 168 : 100} letterSpacing="-0.02em">
						{left > 0 ? `${left} $` : 'MERCI !'}
					</text>
				</g>
				{/* slot */}
				<rect x={668} y={948} width={244} height={296} rx={26} fill="#3A3F48" stroke={INK} strokeWidth={7} />
				<text x={790} y={1222} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={34} letterSpacing="0.06em" fill="#fff">
					PIÈCES
				</text>
				<rect x={SLOT.x - 92} y={SLOT.y - 16} width={152} height={34} rx={17} fill="#C9D0D8" stroke={INK} strokeWidth={6} />
				<rect x={SLOT.x - 74} y={SLOT.y - 6} width={116} height={13} rx={6} fill="#0E0D0C" />
				{/* ticket */}
				<rect x={176} y={1276} width={450} height={30} rx={15} fill="#8D6410" stroke={INK} strokeWidth={6} />
				<rect x={196} y={1286} width={410} height={11} rx={5} fill="#0E0D0C" />
				<g clipPath="url(#out)">
					<g transform={`translate(0,${-172 + paper * 172})`}>
						<path d={`M218,1290 V1452 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 V1290 Z`} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
						<g fontFamily={GEIST} fontWeight={800} fill={C.text}>
							<text x={244} y={1354} fontSize={36}>
								Nasdaq
							</text>
							<text x={244} y={1416} fontSize={36}>
								péage
							</text>
							<text x={556} y={1416} textAnchor="end" fontSize={60} fill={C.redText}>
								−3 $
							</text>
							<text x={556} y={1354} textAnchor="end" fontSize={36} fill={C.muted}>
								1 trade
							</text>
						</g>
					</g>
				</g>
				{/* grille of the loudspeaker */}
				<g fill="#8D6410">
					{[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => <circle key={`${r}${c}`} cx={712 + c * 31} cy={1300 + r * 31} r={7.5} />))}
				</g>
			</g>
			<g clipPath="url(#slot)">
				{B.coins.map((c, i) => {
					const u = (t - c) / FALL;
					if (u <= 0 || u >= 1.35) return null;
					return (
						<g key={i} transform={`translate(${SLOT.x - 16 - 40 * (1 - u) * (i % 2 ? -1 : 1)},${870 + 226 * u * u + 40 * Math.max(0, u - 1)})`}>
							<Dollar r={52} turn={(1 - Math.min(1, u)) * 4} />
						</g>
					);
				})}
			</g>
		</svg>
	);
};
