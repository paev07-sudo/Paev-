// What the jump of the neighbour does to the wallet: the click on the curve, the live result, the blocks drawn to the scale of the price.
import React from 'react';
import {C, E, GEIST, ci, money} from '../ui/kit';
import {L, W} from '../data/time';
import {Face, Rider, Say, Tag, pop} from '../ui/live';
import {B} from './beats';
import {X1, entryX} from './Flat';
import {CEIL, ENTRY, FLOOR, spot, yOf} from './motion';

const COL = {x: 672, w: X1 - 14 - 672} as const; // the free column, to the right of the gold
const FACE = 84; // his face sits left of his click, in the hollow of the curve
const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const full = {width: 1080, height: 1920, viewBox: '0 0 1080 1920', style: layer} as const;

// A block between two prices, with its amount. Its height is the money: 7 px for 1 $.
const Block: React.FC<{x: number; w: number; from: number; to: number; k: number; text: string; bg: string; size: number; pulse?: number; note?: string}> = ({x, w, from, to, k, text, bg, size, pulse = 0, note}) => {
	if (k <= 0) return null;
	const a = yOf(from);
	const b = a + (yOf(to) - a) * k;
	const h = Math.abs(b - a);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				width: w,
				top: Math.min(a, b),
				height: h,
				background: bg,
				border: `5px solid ${C.ink}`,
				boxSizing: 'border-box',
				borderRadius: 14,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				overflow: 'hidden',
				color: '#fff',
				fontFamily: GEIST,
				fontWeight: 800,
				fontSize: size,
				lineHeight: 1,
				letterSpacing: '-0.02em',
				whiteSpace: 'nowrap',
				fontVariantNumeric: 'tabular-nums',
			}}
		>
			<span style={{scale: `${1 + pulse * 0.1}`, opacity: ci(k, 0.45, 0.8, 0, 1)}}>{text}</span>
			{note ? <span style={{fontSize: 38, fontWeight: 700, letterSpacing: 0, marginTop: 12, opacity: ci(k, 0.7, 1, 0, 1)}}>{note}</span> : null}
		</div>
	);
};

const OUCH = L('l02').start + 0.1;
const UNDER = W('l07', 'sous') - 0.04;
const beat = (t: number, at: number, d = 0.3) => (t < at || t > at + d ? 0 : Math.sin((Math.PI * (t - at)) / d));

const outAt = (t: number) => (t < B.low - 0.16 ? 1 : ci(t, B.low - 0.16, B.low, 1, 0, E.exit));

// Nino's click, on the curve: behind the gold (Front in Flat.tsx), which hides nothing of its own face when it jumps through that price.
export const Click: React.FC<{t: number}> = ({t}) => {
	const x = entryX(t);
	const again = t >= B.where; // he disappears while the mentor counts, and comes back with his question
	const seen = again ? t < B.low : t >= B.buy && t < B.bumps;
	const badge = again ? pop(t, B.where + 0.06, B.low) : pop(t, B.buy, B.bumps);
	const ask = Math.max(beat(t, B.where + 0.1, 0.4), beat(t, B.where + 0.55, 0.4));
	const line = ci(t, B.where + 0.12, B.where + 0.5, 0, 1, E.inOut);
	return (
		<>
			{line > 0 && t < B.low ? (
				<svg {...full}>
					<path d={`M${x},${yOf(ENTRY.p)} H${x + (COL.x - x) * line}`} stroke={C.blue} strokeWidth={7} strokeDasharray="16 11" opacity={outAt(t)} />
				</svg>
			) : null}
			{seen ? (
				<svg {...full} opacity={again ? badge.opacity : Math.min(badge.opacity, ci(t, B.boom1 + 0.06, B.boom1 + 0.2, 0, 1))}>
					<path d={`M${x - 50},${yOf(ENTRY.p)} H${x}`} stroke={C.ink} strokeWidth={14} />
					<path d={`M${x - 50},${yOf(ENTRY.p)} H${x}`} stroke={C.blue} strokeWidth={7} />
					<circle cx={x} cy={yOf(ENTRY.p)} r={15 + 8 * ask} fill={C.blue} stroke="#fff" strokeWidth={5} />
				</svg>
			) : null}
			{seen ? (
				<div style={{position: 'absolute', left: x - FACE - 42, top: yOf(ENTRY.p) - 42, opacity: badge.opacity, scale: `${badge.scale * (1 + ask * 0.26)}`}}>
					<Face id="nino" size={84} emo={t < B.boom1 ? 'proud' : t < B.where ? 'worried' : 'shock'} ring={C.blue} pose={{sweat: t >= B.floor1 ? 1 : 0}} />
				</div>
			) : null}
		</>
	);
};

export const Money: React.FC<{t: number}> = ({t}) => {
	// 1. Nino's position, live: +10 $, then −50 $
	const now = spot(t).p - ENTRY.p;
	const live = pop(t, B.buy, B.bumps);
	const hit = Math.max(beat(t, B.floor1), beat(t, B.floor2));
	// 2. ten up, fifty down
	const out = outAt(t);
	// 3. Bertrand, at the floor
	const slide = ci(t, B.slide, B.slide + 0.4, 0, 1, E.back);
	const bp = 3646 - (3646 - 3610) * slide;
	const him = pop(t, B.buyLow, B.rule);
	const by = yOf(bp);
	const word = 1 - ci(t, B.stop - 0.2, B.stop - 0.04, 0, 1, E.inOut);
	const gain = ci(t, B.stop + 0.3, B.stop + 0.62, 0, 1, E.out);
	const risk = ci(t, B.stop, B.stop + 0.26, 0, 1, E.out);
	const off = t < B.rule - 0.16 ? 1 : ci(t, B.rule - 0.16, B.rule, 1, 0, E.exit);
	const e10 = yOf(3610);
	const stop = yOf(3595);
	return (
		<>
			{t >= B.buy && t < B.bumps ? (
				<div style={{position: 'absolute', left: COL.x - 6, width: COL.w + 12, top: 1112, textAlign: 'center', ...live, fontFamily: GEIST}}>
					<div style={{fontSize: 40, fontWeight: 700, color: C.text, letterSpacing: '0.02em'}}>NINO</div>
					<div style={{fontSize: 104, lineHeight: 1.02, fontWeight: 800, letterSpacing: '-0.03em', color: now > 0.5 ? C.greenText : now < -0.5 ? C.redText : C.text, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', scale: `${1 + hit * 0.12}`}}>{money(now)}</div>
				</div>
			) : null}
			{/* what the noise was */}
			{t >= OUCH && t < B.neighbour ? <Say x={560} y={1262} text="Aïe !" size={50} {...pop(t, OUCH, B.neighbour)} /> : null}
			{/* « juste sous le plafond » : the tiny room left above his price */}
			{t >= UNDER && t < B.up + 0.1 ? (
				<svg {...full} opacity={Math.min(ci(t, UNDER, UNDER + 0.12, 0, 1), ci(t, B.up - 0.06, B.up + 0.1, 1, 0))}>
					<path d={`M604,${yOf(CEIL) + 12} V${yOf(ENTRY.p) - 8} M588,${yOf(CEIL) + 26} L604,${yOf(CEIL) + 9} L620,${yOf(CEIL) + 26} M588,${yOf(ENTRY.p) - 22} L604,${yOf(ENTRY.p) - 5} L620,${yOf(ENTRY.p) - 22}`} fill="none" stroke={C.ink} strokeWidth={9 + 3 * beat(t, UNDER + 0.1, 0.4)} strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			) : null}
			{t >= B.where + 0.4 && t < B.up + 0.1 ? <Rider x={COL.x - 14} y={yOf(ENTRY.p)} id="nino" emo="worried" text={'3\u202f650\u00a0$'} bg={C.blue} size={82} {...pop(t, B.where + 0.4, B.up + 0.08)} /> : null}
			{t >= B.up && t < B.low ? (
				<div style={{...layer, opacity: out}}>
					<Block x={COL.x} w={COL.w} from={ENTRY.p} to={FLOOR} k={ci(t, B.down, B.down + 0.42, 0, 1, (v) => v * v)} text="−50 $" bg="#C9332B" size={84} pulse={beat(t, B.down + 0.42)} note="pour tomber" />
					<Block x={COL.x} w={COL.w} from={ENTRY.p} to={CEIL} k={ci(t, B.up, B.up + 0.24, 0, 1, E.out)} text="+10 $" bg="#147A50" size={52} pulse={beat(t, B.up + 0.24)} />
				</div>
			) : null}
			{t >= B.price && t < B.where ? <Tag x={COL.x} y={1032} text={'3\u202f660\u00a0$'} bg="#B92B23" size={56} {...pop(t, B.price, B.where)} /> : null}
			{t >= B.sup && t < B.buyLow ? <Tag x={730} y={1346} text={'3\u202f600\u00a0$'} bg="#147A50" size={48} {...pop(t, B.sup, B.buyLow)} /> : null}
			{t >= B.buyLow && t < B.rule ? (
				<>
					<svg {...full} opacity={off}>
						{slide > 0 ? <path d={`M${COL.x - 30},${by} H${X1 - 8}`} stroke={C.blue} strokeWidth={7} strokeDasharray="16 11" opacity={ci(t, B.slide, B.slide + 0.2, 0, 1)} /> : null}
						{risk > 0 ? (
							<g>
								<path d={`M${COL.x + 70},${stop} H${COL.x + 70 + (COL.w - 70) * risk}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
								<path d={`M${COL.x + 70},${stop} H${COL.x + 70 + (COL.w - 70) * risk}`} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
							</g>
						) : null}
					</svg>
					<div style={{...layer, opacity: off}}>
						{t >= B.stop ? (
							<div style={{position: 'absolute', left: COL.x - 78, top: stop - 27, height: 54, padding: '0 16px', borderRadius: 13, display: 'flex', alignItems: 'center', background: C.red, border: '4px solid #fff', boxSizing: 'border-box', color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 38, ...pop(t, B.stop)}}>STOP</div>
						) : null}
						<div style={{position: 'absolute', left: COL.x + 86, width: COL.w - 86, top: stop + 9, textAlign: 'center', color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 34, lineHeight: 1, fontVariantNumeric: 'tabular-nums', opacity: ci(t, B.stop + 0.2, B.stop + 0.36, 0, 1)}}>{'3\u202f595\u00a0$'}</div>
						<Block x={COL.x + 86} w={COL.w - 86} from={3610} to={3640} k={gain} text="+30 $" bg="#147A50" size={58} pulse={beat(t, B.stop + 0.62)} />
						<Block x={COL.x + 86} w={COL.w - 86} from={3610} to={3595} k={risk} text="−15 $" bg="#C9332B" size={58} pulse={beat(t, B.stop + 0.26)} />
					</div>
					<Rider
						x={COL.x - 14}
						y={word > 0 ? by : e10}
						id="bertrand"
						emo={t < B.open ? 'proud' : 'listen'}
						pose={t >= B.blind && t < B.open ? {eOpen: 0, eLow: 0} : {}}
						text={word > 0.02 ? '3\u202f' + Math.round(Math.max(3610, bp) - 3000) + '\u00a0$' : undefined}
						bg={C.blue}
						size={82}
						rotate={t >= B.blind && t < B.open ? Math.sin((t - B.blind) * 11) * 3.2 * Math.min(1, (B.open - t) * 6) : 0}
						scale={him.scale}
						opacity={him.opacity}
					/>
				</>
			) : null}
		</>
	);
};
