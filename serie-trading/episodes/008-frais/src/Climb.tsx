// The price climbs two steps, the toll asked for three: the car stops one step short.
import React from 'react';
import {BASE_POSE, Character, EMO, Emo} from '../rig/Character';
import {CAST} from '../rig/cast';
import {C, E, GEIST, SAFE, ci} from '../ui/kit';
import {B} from './beats';
import {RacingCap} from './Car';
import {MiniGate} from './Cells';

const INK = C.ink;
const STEP_W = SAFE.width / 4;
const TOPS = [1398, 1290, 1182, 1074]; // −3 $, −2 $, −1 $, 0 $
const LABEL = ['−3 $', '−2 $', '−1 $', '0 $'];

// Bertrand's car from the side, the wheels on y = 0.
const SideCar: React.FC<{emo: Emo; roll: number}> = ({emo, roll}) => (
	<g>
		<defs>
			<clipPath id="driver">
				<rect x={-100} y={-260} width={200} height={204} />
			</clipPath>
		</defs>
		<g clipPath="url(#driver)">
			<g transform="translate(-10,-100) scale(0.38)">
				<Character spec={CAST.bertrand} pose={{...BASE_POSE, ...EMO[emo], turn: 0.5, lookX: 0.6}} viseme="X" blink={0} breath={0} layer="body" hat={<RacingCap down={0} />} />
			</g>
		</g>
		<path d="M-92,-20 C-98,-52 -84,-62 -52,-62 H22 L40,-60 C70,-58 92,-50 94,-22 Z" fill="#DB3F31" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M24,-62 L38,-98" stroke={INK} strokeWidth={8} strokeLinecap="round" />
		<path d="M-74,-46 H10" stroke="#F27A66" strokeWidth={6} strokeLinecap="round" />
		<circle cx={82} cy={-42} r={9} fill="#FFF3C4" stroke={INK} strokeWidth={4} />
		{[-54, 54].map((x) => (
			<g key={x} transform={`translate(${x},-18) rotate(${roll})`}>
				<circle r={20} fill="#2A2724" stroke={INK} strokeWidth={5} />
				<circle r={8.5} fill="#E3E8ED" />
				<path d="M0,-15 V-9 M0,15 V9" stroke="#E3E8ED" strokeWidth={4} />
			</g>
		))}
	</g>
);

const hopTo = (t: number, a: number) => ci(t, a, a + 0.26, 0, 1, E.inOut);
export const Climb: React.FC<{t: number}> = ({t}) => {
	const k1 = hopTo(t, B.up1);
	const k2 = hopTo(t, B.up2);
	// one try at the third step, and it rolls back
	const u = Math.min(1, Math.max(0, (t - B.short) / 0.5));
	const nudge = Math.sin(Math.PI * u) * 30;
	const x = SAFE.left + STEP_W * (0.5 + k1 + k2) + nudge;
	const y = TOPS[0] - 108 * (k1 + k2) - Math.sin(Math.PI * k1) * 46 * (k1 < 1 ? 1 : 0) - Math.sin(Math.PI * k2) * 46 * (k2 < 1 ? 1 : 0);
	const tilt = -10 * Math.sin(Math.PI * k1) - 10 * Math.sin(Math.PI * k2) - 9 * Math.sin(Math.PI * u);
	const gain = Math.round(k1 + k2);
	const miss = ci(t, B.short + 0.1, B.short + 0.34, 0, 1, E.back);
	const puls = Math.max(0, 1 - Math.abs(t - B.up1 - 0.26) / 0.16, 1 - Math.abs(t - B.up2 - 0.26) / 0.16);
	return (
		<>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				{TOPS.map((y0, i) => (
					<g key={i}>
						<rect x={SAFE.left + i * STEP_W} y={y0} width={STEP_W} height={1478 - y0} fill={i === 3 ? '#CFEBDB' : ['#F6C9C3', '#F9D8D3', '#FBE6E2'][i]} />
						<path d={`M${SAFE.left + i * STEP_W},${i === 0 ? 1478 : TOPS[i - 1]} V${y0} H${SAFE.left + (i + 1) * STEP_W}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
						<text x={SAFE.left + (i + 0.5) * STEP_W} y={1462} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={48} fill={i === 3 ? C.greenText : C.redText} opacity={i === gain || i === 3 ? 1 : 0.75}>
							{LABEL[i]}
						</text>
					</g>
				))}
				<path d={`M${SAFE.right},${TOPS[3]} V1478 H${SAFE.left}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				{/* the barrier on the last step */}
				<g transform={`translate(${SAFE.left + 3.36 * STEP_W},${TOPS[3] - 60}) scale(1.5)`}>
					<MiniGate />
				</g>
				<g transform={`translate(${x},${y - 4}) rotate(${tilt})`}>
					<SideCar emo={t < B.short ? 'happy' : 'worried'} roll={(k1 + k2) * 300 + nudge * 4} />
				</g>
				{miss > 0 ? (
					<g opacity={Math.min(1, miss * 2)}>
						<path d={`M${SAFE.left + 3 * STEP_W + 4},${TOPS[2]} H${SAFE.right - 6}`} stroke={C.redText} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
						<path d={`M${SAFE.right - 48},${TOPS[2] - 12} V${TOPS[3] + 20} m-17,18 l17,-18 l17,18`} fill="none" stroke={C.redText} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
						<text x={SAFE.left + 3 * STEP_W + 78} y={TOPS[2] - 32} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={64} letterSpacing="-0.03em" fill={C.redText}>
							1 $
						</text>
					</g>
				) : null}
			</svg>
			<div style={{position: 'absolute', left: SAFE.left, top: 888, fontFamily: GEIST, whiteSpace: 'nowrap'}}>
				<div style={{fontSize: 40, fontWeight: 700, color: C.muted}}>le Nasdaq monte de</div>
				<div style={{fontSize: 124, lineHeight: 1, fontWeight: 800, letterSpacing: '-0.04em', color: C.greenText, fontVariantNumeric: 'tabular-nums', scale: `${1 + puls * 0.08}`, transformOrigin: '0% 60%'}}>+{gain} $</div>
			</div>
			{miss > 0 ? (
				<div style={{position: 'absolute', right: 1080 - SAFE.right, top: 900, scale: `${0.7 + 0.3 * miss}`, opacity: Math.min(1, miss * 2), transformOrigin: '100% 50%', background: C.redText, color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 48, padding: '12px 26px 14px', borderRadius: 20, whiteSpace: 'nowrap'}}>il manque 1 $</div>
			) : null}
		</>
	);
};
