// Bertrand has understood who wins every time. He applies.
import React from 'react';
import {BASE_POSE, Character, EMO} from '../rig/Character';
import {CAST} from '../rig/cast';
import {HAND_FONT} from '../fonts';
import {C, E, GEIST, SAFE, ci} from '../ui/kit';
import {INK, PAPER} from '../ui/paper';
import {B} from './beats';
import {TollCap} from './Booth';

const Field: React.FC<{y: number; label: string; text: string; k: number}> = ({y, label, text, k}) => (
	<g>
		<text x={452} y={y} fontFamily={GEIST} fontWeight={700} fontSize={32} fill={C.muted}>
			{label}
		</text>
		<g style={{clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`}}>
			<text x={452} y={y + 60} fontFamily={HAND_FONT} fontWeight={700} fontSize={58} fill={INK}>
				{text}
			</text>
		</g>
		<path d={`M452,${y + 76} H912`} stroke="#CFC6B4" strokeWidth={3} />
	</g>
);

export const Job: React.FC<{t: number}> = ({t}) => {
	const drop = ci(t, B.job, B.job + 0.22, 0, 1, E.back);
	const hit = ci(t, B.shut - 0.05, B.shut + 0.14, 0, 1, E.snap);
	const shake = t >= B.shut ? Math.sin((t - B.shut) * 60) * 7 * Math.exp(-(t - B.shut) * 9) : 0;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<g transform={`translate(${shake},${(drop - 1) * 26}) rotate(${-1.2 + (1 - drop) * 2} 540 1190)`}>
				<rect x={SAFE.left + 12} y={908} width={SAFE.width - 16} height={568} rx={16} fill="rgba(40,30,20,0.18)" />
				<rect x={SAFE.left + 8} y={896} width={SAFE.width - 16} height={568} rx={14} fill={PAPER} stroke={C.ink} strokeWidth={5} />
				<rect x={SAFE.left + 8} y={896} width={SAFE.width - 16} height={92} rx={14} fill="#2C5FB3" stroke={C.ink} strokeWidth={5} />
				<text x={540} y={960} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={52} letterSpacing="0.06em" fill="#fff">
					CANDIDATURE
				</text>
				{/* the photo */}
				<g transform="rotate(-3 290 1190)">
					<rect x={164} y={1034} width={250} height={316} rx={10} fill="#fff" stroke={C.ink} strokeWidth={5} />
					<svg x={178} y={1048} width={222} height={244} viewBox="-160 -196 320 352">
						<rect x={-160} y={-196} width={320} height={352} fill="#BFE3F5" />
						<Character spec={CAST.bertrand} pose={{...BASE_POSE, ...EMO.proud}} viseme="X" blink={0} breath={0} layer="body" hat={<TollCap s={1.02} y={10} />} />
					</svg>
					<rect x={178} y={1048} width={222} height={244} fill="none" stroke={C.ink} strokeWidth={4} />
					<text x={289} y={1334} textAnchor="middle" fontFamily={HAND_FONT} fontWeight={700} fontSize={38} fill={INK}>
						Bertrand
					</text>
				</g>
				<Field y={1052} label="Poste" text="péagiste" k={ci(t, B.job + 0.1, B.job + 0.55, 0.3, 1, E.inOut)} />
				<Field y={1184} label="Expérience" text="40 passages" k={ci(t, B.job + 0.5, B.job + 1, 0, 1, E.inOut)} />
				<Field y={1316} label="Côté" text="le mauvais" k={ci(t, B.hire - 0.5, B.hire, 0, 1, E.inOut)} />
			</g>
			{hit > 0 ? (
				<g transform={`translate(${672 + shake},1262) rotate(-9) scale(${(1.9 - 0.9 * hit) * 0.84})`} opacity={Math.min(1, hit * 2.5)}>
					<rect x={-330} y={-92} width={660} height={184} rx={26} fill="#fff" stroke={C.redText} strokeWidth={14} />
					<text y={41} textAnchor="middle" fontFamily={GEIST} fontWeight={900} fontSize={116} letterSpacing="0.01em" fill={C.redText}>
						COMPLET
					</text>
				</g>
			) : null}
		</svg>
	);
};
