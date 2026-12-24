// What goes out and what comes in, as two piles of coins that grow with the car: 1 trade, 40, then 80.
import React from 'react';
import {C, E, GEIST, SAFE, ci, money} from '../ui/kit';
import {B} from './beats';
import {passes} from './motion';

const FLOOR = 1398;
const W = 186;
const RX = W / 2;

const Column: React.FC<{x: number; h: number; th: number; body: string; line: string; top: string}> = ({x, h, th, body, line, top}) => {
	const n = Math.max(1, Math.round(h / th));
	const hh = Math.max(6, h);
	return (
		<g transform={`translate(${x},${FLOOR})`}>
			<ellipse cy={2} rx={RX + 10} ry={24} fill="rgba(40,30,20,0.16)" />
			<path d={`M${-RX},${-hh} V0 A${RX},20 0 0 0 ${RX},0 V${-hh} Z`} fill={body} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M${-RX + 16},${-hh + 10} V6`} stroke="#fff" strokeWidth={11} opacity={0.28} />
			{Array.from({length: n - 1}, (_, i) => (
				<path key={i} d={`M${-RX},${-((i + 1) * hh) / n} A${RX},20 0 0 0 ${RX},${-((i + 1) * hh) / n}`} fill="none" stroke={line} strokeWidth={4} />
			))}
			<ellipse cy={-hh} rx={RX} ry={20} fill={top} stroke={C.ink} strokeWidth={6} />
			<ellipse cy={-hh} rx={RX * 0.66} ry={11} fill="none" stroke={line} strokeWidth={4} />
		</g>
	);
};

export const Count: React.FC<{t: number}> = ({t}) => {
	const raw = passes(t);
	const n = Math.round(raw);
	// 1 $ = 46 px for one trade, then the view steps back: 1 $ = 1.42 px (240 $ = 340 px)
	const zoom = Math.exp(Math.log(46) + (Math.log(1.42) - Math.log(46)) * ci(t, B.run, B.run + 0.3, 0, 1, E.inOut));
	const th = 46 + (15 - 46) * ci(t, B.run, B.run + 0.3, 0, 1, E.inOut);
	const paid = ci(t, B.pay, B.pay + 0.42, 0, 3, E.out);
	const won = ci(t, B.win, B.win + 0.36, 0, 2, E.out);
	const one = t < B.run;
	const out = one ? paid : 3 * raw;
	const back = one ? won : 2 * raw;
	const left = one ? (t >= B.win + 0.4 ? -1 : t >= B.pay + 0.1 ? -3 : 0) : -n;
	const land = Math.max(0, 1 - Math.abs(t - B.forty - 0.06) / 0.24, 1 - Math.abs(t - B.eighty - 0.06) / 0.24);
	const hot = t >= B.forty || (one && t >= B.win + 0.4);
	const px = (v: number) => v * zoom;
	const label = (v: string, x: number, y: number, color: string, size: number) => (
		<div style={{position: 'absolute', left: x - 150, width: 300, top: y, textAlign: 'center', fontFamily: GEIST, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: '-0.03em', color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{v}</div>
	);
	const xa = 226;
	const xb = 466;
	return (
		<>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				<path d={`M${SAFE.left},${FLOOR} H584`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
				{out > 0.05 ? <Column x={xa} h={px(out)} th={th} body="#EBAA1E" line="#A86F06" top="#F9CF55" /> : null}
				{back > 0.05 ? <Column x={xb} h={px(back)} th={th} body="#3FB57F" line="#1D7A50" top="#8FDDB6" /> : null}
			</svg>
			{out > 0.05 ? label(one ? money(-Math.min(3, Math.ceil(paid - 0.05))) : money(-3 * n), xa, FLOOR - px(out) - 92, C.redText, 68) : null}
			{back > 0.05 ? label(one ? money(Math.min(2, Math.ceil(won - 0.05))) : money(2 * n), xb, FLOOR - px(back) - 92, C.greenText, 68) : null}
			{label('PÉAGES', xa, 1434, C.redText, 40)}
			{label('GAGNÉ', xb, 1434, C.greenText, 40)}
			{one && t < B.win + 0.4 ? null : (
				<div style={{position: 'absolute', left: SAFE.left, top: 892, width: 464, height: 66, boxSizing: 'border-box', background: C.card, borderRadius: 18, boxShadow: '0 6px 18px rgba(40,30,20,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: GEIST, fontWeight: 800, fontSize: 40, whiteSpace: 'nowrap', scale: `${one ? ci(t, B.win + 0.4, B.win + 0.6, 0.8, 1, E.back) : 1}`}}>
					<span style={{color: C.greenText}}>+2</span>
					<span style={{color: C.redText}}>−3</span>
					<span style={{color: C.text}}>= −1 $ par trade</span>
				</div>
			)}
			{/* the counter of the road, and what is left */}
			<div style={{position: 'absolute', left: 612, top: 892, width: 348, height: 252, boxSizing: 'border-box', background: '#1B1A17', borderRadius: 30, border: `6px solid ${C.ink}`, fontFamily: GEIST, textAlign: 'center', whiteSpace: 'nowrap', color: '#FFC32B'}}>
				<div style={{fontSize: 38, fontWeight: 800, letterSpacing: '0.08em', marginTop: 22}}>{n > 1 ? 'TRADES' : 'TRADE'}</div>
				<div style={{fontSize: 158, lineHeight: 0.96, fontWeight: 800, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', scale: `${1 + land * 0.08}`}}>{n}</div>
			</div>
			<div style={{position: 'absolute', left: 612, top: 1172, width: 348, height: 306, boxSizing: 'border-box', background: hot ? C.redText : C.card, color: hot ? '#fff' : C.text, borderRadius: 30, border: `6px solid ${C.redText}`, fontFamily: GEIST, textAlign: 'center', whiteSpace: 'nowrap', scale: `${1 + land * 0.05}`}}>
				<div style={{fontSize: 40, fontWeight: 800, marginTop: 40, opacity: hot ? 1 : 0.8}}>il te reste</div>
				<div style={{fontSize: 108, lineHeight: 1.3, fontWeight: 800, letterSpacing: '-0.04em', color: hot ? '#fff' : left === 0 ? C.text : C.redText, fontVariantNumeric: 'tabular-nums'}}>{left === 0 ? '0\u00a0$' : money(left)}</div>
			</div>
		</>
	);
};
