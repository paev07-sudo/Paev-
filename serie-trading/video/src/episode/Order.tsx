// The order screen of the app: two prices at the same time, and the gap between them. The gap is a toll.
import React from 'react';
import {C, E, GEIST, SAFE, ci, money} from '../ui/kit';
import {Finger} from '../ui/live';
import {Piece} from '../ui/markets';
import {B} from './beats';

export const SELL = '27\u202f860';
export const BUY = '27\u202f863';
const YELLOW = '#F6C544';

const Button: React.FC<{x: number; y: number; w: number; h: number; label: string; price: string; bg: string; edge: string; color: string; lit?: number; dim?: number; down?: number; size?: number}> = ({x, y, w, h, label, price, bg, edge, color, lit = 0, dim = 0, down = 0, size = 78}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y + down * 10,
			width: w,
			height: h,
			borderRadius: 30,
			background: bg,
			boxShadow: `0 ${12 - down * 10}px 0 ${edge}, 0 ${22 - down * 12}px 30px rgba(40,30,20,0.18)${lit > 0 ? `, 0 0 0 ${7 * lit}px ${C.text}` : ''}`,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 4,
			fontFamily: GEIST,
			color,
			whiteSpace: 'nowrap',
			opacity: 1 - dim * 0.42, // still readable: the two prices are being compared
			scale: `${1 + lit * 0.012 - down * 0.03}`,
		}}
	>
		<span style={{fontSize: 34, fontWeight: 800, letterSpacing: '0.08em'}}>{label}</span>
		<span style={{fontSize: size, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{price}</span>
	</div>
);

const Top: React.FC<{h?: number}> = ({h = 116}) => (
	<div style={{position: 'absolute', left: SAFE.left, top: 892, width: SAFE.width, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 10px 30px rgba(40,30,20,0.12)', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 20, fontFamily: GEIST, whiteSpace: 'nowrap'}}>
		<svg width={112} height={84} viewBox="-116 -88 232 176">
			<Piece m="nas" x={0} y={0} />
		</svg>
		<span style={{flex: 1, fontSize: 46, fontWeight: 800, color: C.text, letterSpacing: '-0.01em'}}>Nasdaq 100</span>
		<span style={{fontSize: 32, fontWeight: 600, color: C.muted}}>1 point = 1 $</span>
	</div>
);

// A label that sits on a button and points to it.
const Flag: React.FC<{x: number; y: number; text: string; k: number}> = ({x, y, text, k}) =>
	k <= 0 ? null : (
		<div style={{position: 'absolute', left: x, top: y, translate: '-50% 0', scale: `${0.7 + 0.3 * k}`, opacity: Math.min(1, k * 2), transformOrigin: '50% 0%', background: C.text, color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 44, letterSpacing: '0.01em', padding: '12px 26px 14px', borderRadius: 18, whiteSpace: 'nowrap'}}>
			<div style={{position: 'absolute', left: '50%', top: -13, width: 28, height: 28, background: C.text, translate: '-50% 0', rotate: '45deg', borderRadius: 5}} />
			<span style={{position: 'relative'}}>{text}</span>
		</div>
	);

// The barrier between the two prices, drawn like the one of the road.
const Gap: React.FC<{x: number; y: number; w: number; down: number; k: number; hit?: number}> = ({x, y, w, down, k, hit = 0}) => (
	<g transform={`translate(${x},${y}) scale(${k})`}>
		<g transform={`rotate(${-74 * (1 - down)} ${-w / 2 + 14} 0)`}>
			<rect x={-w / 2} y={-14} width={w} height={28} rx={9} fill="#fff" stroke={C.ink} strokeWidth={6} />
			{[0, 1, 2, 3].map((i) => (
				<path key={i} d={`M${-w / 2 + 40 + i * (w / 4.6)},-11 h22 l-10,22 h-22 Z`} fill="#E0392E" />
			))}
		</g>
		<rect x={-w / 2 - 6} y={-24} width={38} height={132} rx={8} fill={YELLOW} stroke={C.ink} strokeWidth={6} />
		<path d={`M${-w / 2 - 6},36 l38,-22 v24 l-38,22 Z M${-w / 2 - 6},88 l38,-22 v24 l-38,22 Z`} fill="#2A211C" />
		{hit > 0 ? <path d={`M${w / 2 - 6},-34 l14,-18 M${w / 2 + 12},-20 l22,-8`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={hit} /> : null}
	</g>
);

const BTN = {y: 1040, h: 218};

export const Order: React.FC<{t: number}> = ({t}) => {
	const open = ci(t, B.gap, B.gap + 0.34, 0, 1, E.back);
	const g = 44 + open * 186;
	const w = (SAFE.width - g) / 2;
	const both = ci(t, B.two, B.two + 0.2, 0, 1, E.back) * (1 - ci(t, B.buy - 0.12, B.buy, 0, 1));
	const buy = ci(t, B.buy, B.buy + 0.16, 0, 1) * (1 - ci(t, B.sell - 0.06, B.sell + 0.06, 0, 1));
	const sell = ci(t, B.sell, B.sell + 0.16, 0, 1) * (1 - ci(t, B.gap - 0.1, B.gap, 0, 1));
	const press = Math.max(0, 1 - Math.abs(t - B.tap) / 0.1);
	const opened = t >= B.tap;
	const sum = ci(t, B.gap + 0.1, B.gap + 0.36, 0, 1, E.back) * (opened ? 0 : 1);
	const res = ci(t, B.tap, B.tap + 0.24, 0, 1, E.back);
	const red = ci(t, B.red, B.red + 0.12, 0, 1);
	const hit = Math.max(0, 1 - Math.abs(t - B.red - 0.08) / 0.2);
	const shut = ci(t, B.toll - 0.04, B.toll + 0.1, 0, 1, E.exit);
	const right = SAFE.left + w + g;
	return (
		<>
			<Top />
			<Button x={SAFE.left} y={BTN.y} w={w} h={BTN.h} label="VENDRE" price={SELL} bg="#F2B632" edge="#B98207" color={C.text} lit={Math.max(both, sell)} dim={buy} size={78 - open * 8} />
			<Button x={right} y={BTN.y} w={w} h={BTN.h} label="ACHETER" price={BUY} bg="#2F55D4" edge="#1E3A9E" color="#fff" lit={Math.max(both, buy)} dim={sell} down={press} size={78 - open * 8} />
			<Flag x={right + w / 2} y={BTN.y + BTN.h + 40} text="LE PLUS CHER" k={t < B.gap ? ci(t, B.buy + 0.3, B.buy + 0.52, 0, 1, E.back) : 0} />
			<Flag x={SAFE.left + w / 2} y={BTN.y + BTN.h + 40} text="LE MOINS CHER" k={t < B.gap ? ci(t, B.sell + 0.3, B.sell + 0.52, 0, 1, E.back) : 0} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				{open > 0 && t < B.toll - 0.24 ? (
					<path d={`M${540 - 86 * open},${BTN.y + 146} H${540 + 86 * open} m-22,-20 l22,20 l-22,20 M${540 - 86 * open + 22},${BTN.y + 126} l-22,20 l22,20`} fill="none" stroke={C.redText} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
				) : null}
				{t >= B.toll - 0.24 ? <Gap x={540} y={BTN.y + 146} w={170} down={shut} k={ci(t, B.toll - 0.24, B.toll - 0.1, 0.5, 1, E.back)} hit={t >= B.toll + 0.1 ? Math.max(0, 1 - (t - B.toll - 0.1) / 0.25) : 0} /> : null}
			</svg>
			{/* in front of the raised barrier, with a light edge: the number never disappears */}
			{open > 0 ? (
				<div style={{position: 'absolute', left: 540, top: BTN.y - 2, translate: '-50% 0', scale: `${0.6 + 0.4 * open}`, fontFamily: GEIST, fontWeight: 800, textAlign: 'center', color: C.redText, whiteSpace: 'nowrap', WebkitTextStroke: `16px ${C.ui}`, paintOrder: 'stroke fill'}}>
					<div style={{fontSize: 92, lineHeight: 1, letterSpacing: '-0.03em'}}>3 $</div>
				</div>
			) : null}
			{/* before: what they are; then the name of the gap and its sum; then the trade, red at once */}
			{t < B.buy + 0.3 ? (
				<div style={{position: 'absolute', left: SAFE.left, width: SAFE.width, top: BTN.y + BTN.h + 62, textAlign: 'center', fontFamily: GEIST, fontWeight: 700, fontSize: 44, whiteSpace: 'nowrap', color: C.text}}>le même marché, à la même seconde</div>
			) : null}
			{sum > 0 ? (
				<div style={{position: 'absolute', left: SAFE.left, width: SAFE.width, top: BTN.y + BTN.h + 44, height: 150, boxSizing: 'border-box', scale: `${0.9 + 0.1 * sum}`, background: C.card, borderRadius: 28, boxShadow: '0 10px 30px rgba(40,30,20,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', fontFamily: GEIST, whiteSpace: 'nowrap'}}>
					<span style={{fontSize: 42, fontWeight: 700, color: C.muted, fontVariantNumeric: 'tabular-nums'}}>
						{BUY} − {SELL}
					</span>
					<span style={{fontSize: 50, fontWeight: 800, color: C.text}}>
						{t >= B.spread ? <span style={{background: YELLOW, borderRadius: 14, padding: '4px 16px', marginRight: 4, display: 'inline-block', scale: `${1 + Math.max(0, 1 - (t - B.spread) / 0.25) * 0.14}`}}>SPREAD</span> : <span style={{color: C.muted}}>l’écart</span>}
						<span style={{color: C.redText, marginLeft: 14}}>= 3 $</span>
					</span>
				</div>
			) : null}
			{res > 0 ? (
				<div style={{position: 'absolute', left: SAFE.left, width: SAFE.width, top: BTN.y + BTN.h + 44, height: 162, boxSizing: 'border-box', scale: `${0.86 + 0.14 * res + hit * 0.04}`, background: red > 0.5 ? C.redText : C.card, borderRadius: 28, border: `5px solid ${C.redText}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', fontFamily: GEIST, whiteSpace: 'nowrap', color: red > 0.5 ? '#fff' : C.text}}>
					<div>
						<div style={{fontSize: 50, fontWeight: 800}}>Ton trade</div>
						<div style={{fontSize: 34, fontWeight: 600, opacity: red > 0.5 ? 1 : 0.72}}>ouvert il y a 1 seconde</div>
					</div>
					<span style={{fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', color: red > 0.5 ? '#fff' : C.redText, fontVariantNumeric: 'tabular-nums'}}>{money(-3)}</span>
				</div>
			) : null}
			{t >= B.tap - 0.42 && t < B.tap + 0.5 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1490, overflow: 'hidden'}}>
					<Finger who="sacha" x={right + w / 2 + 34} y={BTN.y + 204 + ci(t, B.tap - 0.42, B.tap - 0.04, 330, 0, E.out) + press * 10 + ci(t, B.tap + 0.16, B.tap + 0.5, 0, 330, E.exit)} angle={173} />
				</div>
			) : null}
		</>
	);
};

// The rule: the same screen, smaller, with a ring around the toll; then ten times that.
const PILE = {w: 74, th: 20};
const Pile: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) =>
	k <= 0 ? null : (
		<g transform={`translate(${x},${y - (1 - Math.min(1, k)) * 40}) scale(${s})`} opacity={Math.min(1, k * 3)}>
			{[0, 1, 2].map((i) => (
				<g key={i} transform={`translate(0,${-i * PILE.th})`}>
					<path d={`M${-PILE.w / 2},${-PILE.th} V0 A${PILE.w / 2},11 0 0 0 ${PILE.w / 2},0 V${-PILE.th} Z`} fill="#E0A416" stroke={C.ink} strokeWidth={4.5} strokeLinejoin="round" />
					<ellipse cy={-PILE.th} rx={PILE.w / 2} ry={11} fill="#F9CF55" stroke={C.ink} strokeWidth={4.5} />
				</g>
			))}
		</g>
	);

const Place: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d={`M${-PILE.w / 2},${-PILE.th * 3} V0 A${PILE.w / 2},11 0 0 0 ${PILE.w / 2},0 V${-PILE.th * 3} A${PILE.w / 2},11 0 0 0 ${-PILE.w / 2},${-PILE.th * 3} Z`} fill="#E9E3D7" stroke="#CFC6B4" strokeWidth={3} strokeDasharray="8 8" strokeLinejoin="round" />
);

export const RuleCard: React.FC<{t: number; step: number}> = ({t, step}) => {
	const look = ci(t, B.look, B.look + 0.3, 0, 1, E.out);
	const own = ci(t, B.look + 0.24, B.look + 0.5, 0, 1, E.back);
	const n = Math.max(0, Math.min(10, Math.floor((t - B.ten) / step) + 1));
	const done = B.ten + 9 * step + 0.06;
	const land = Math.max(0, 1 - Math.abs(t - done - 0.08) / 0.18);
	return (
		<>
			<div style={{position: 'absolute', left: SAFE.left, top: 892, width: SAFE.width, height: 214, background: C.card, borderRadius: 28, boxShadow: '0 10px 30px rgba(40,30,20,0.12)'}} />
			<Button x={148} y={918} w={272} h={150} label="VENDRE" price={SELL} bg="#F2B632" edge="#B98207" color={C.text} size={62} dim={look * 0.5} />
			<Button x={660} y={918} w={272} h={150} label="ACHETER" price={BUY} bg="#2F55D4" edge="#1E3A9E" color="#fff" size={62} dim={look * 0.5} />
			<div style={{position: 'absolute', left: 540, top: 938, translate: '-50% 0', scale: `${1 + Math.max(0, 1 - Math.abs(t - B.look - 0.12) / 0.2) * 0.16}`, fontFamily: GEIST, fontWeight: 800, fontSize: 96, lineHeight: 1.1, letterSpacing: '-0.03em', color: C.redText, whiteSpace: 'nowrap'}}>3 $</div>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				{look > 0 ? <ellipse cx={540} cy={993} rx={104} ry={74} fill="none" stroke={C.redText} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${look} 2`} transform="rotate(-6 540 993)" /> : null}
				{/* the toll, in its own empty place */}
				<Place x={236} y={1356} s={1.36} />
				<Pile x={236} y={1356} k={own} s={1.36} />
				{/* the target: ten times that, first as ten empty places */}
				{Array.from({length: 10}, (_, i) => (
					<Place key={`g${i}`} x={446 + (i % 5) * 112} y={i < 5 ? 1262 : 1392} s={1.18} />
				))}
				{Array.from({length: 10}, (_, i) => (
					<Pile key={i} x={446 + (i % 5) * 112} y={i < 5 ? 1262 : 1392} k={ci(t, B.ten + i * step, B.ten + i * step + 0.12, 0, 1, E.back)} s={1.18} />
				))}
				<path d="M352,1150 V1470" stroke="#D5CDBE" strokeWidth={5} strokeLinecap="round" strokeDasharray="2 16" />
			</svg>
			<div style={{position: 'absolute', left: 120, width: 232, top: 1140, textAlign: 'center', fontFamily: GEIST, fontWeight: 800, fontSize: 40, color: C.redText, opacity: Math.min(1, own * 2)}}>PÉAGE</div>
			<div style={{position: 'absolute', left: 120, width: 232, top: 1398, textAlign: 'center', fontFamily: GEIST, fontWeight: 800, fontSize: 76, lineHeight: 1, letterSpacing: '-0.03em', color: C.redText, opacity: Math.min(1, own * 2)}}>3 $</div>
			<div style={{position: 'absolute', left: 380, width: 580, top: 1408, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontFamily: GEIST, fontWeight: 800, whiteSpace: 'nowrap', color: C.greenText, opacity: 1}}>
				<span style={{fontSize: 40}}>OBJECTIF</span>
				<span style={{fontSize: 76, lineHeight: 1, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', scale: `${1 + land * 0.16}`}}>{n > 0 ? `${3 * n} $` : '?'}</span>
			</div>
		</>
	);
};
