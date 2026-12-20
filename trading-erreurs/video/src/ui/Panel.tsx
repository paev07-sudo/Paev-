import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {UI_FONT} from '../fonts';
import {theme} from '../theme';
import {L, W, DURATION} from '../data/time';
import {Candle, S1, S1_ENTRY, S2, S2_ENTRY} from './series';
import {BASE_POSE, Character, EMO} from '../rig/Character';
import {CAST, CastId} from '../rig/cast';

const GEIST = UI_FONT;
const C = theme.color;
const E = theme.ease;
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ci = (t: number, a: number, b: number, x: number, y: number, ease = E.out) =>
	interpolate(t, [a, b], [x, y], {...CL, easing: ease});

// Entrance (spring-like, 3 properties) and faster exit.
const show = (t: number, a: number, b: number, delay = 0) => {
	const i = ci(t, a + delay, a + delay + 0.45, 0, 1, E.enter);
	const o = ci(t, b - 0.22, b, 1, 0, E.exit);
	return {
		opacity: Math.min(i, o),
		translate: `0 ${(1 - i) * 36 - (1 - o) * 24}px`,
		scale: `${0.96 + 0.04 * i}`,
	} as React.CSSProperties;
};

const fmt = (v: number, dec = 0) => {
	const s = Math.abs(v).toFixed(dec).replace('.', ',');
	const [a, b] = s.split(',');
	const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
	return (v < 0 ? '−' : '') + g + (b ? ',' + b : '');
};
const money = (v: number) => (v > 0 ? '+' : '') + fmt(Math.round(v)) + '\u00a0$';

// ---------------- section clock ----------------
const sections = () => {
	const s1 = L('l03').start - 0.35;
	const s2 = L('l07').start - 0.35;
	const s3 = L('l11').start - 0.35;
	const s4 = L('l13').start - 0.35;
	const s5 = L('l16').start - 0.3;
	return {s0: 0, s1, s2, s3, s4, s5, end: DURATION + 1};
};

// ---------------- avatar ----------------
const Avatar: React.FC<{id: CastId; size: number}> = ({id, size}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, overflow: 'hidden', background: '#E4EAE1', border: `3px solid ${C.ink}`, flexShrink: 0}}>
		<svg viewBox="-150 -170 300 300" width={size} height={size}>
			<Character spec={CAST[id]} pose={{...BASE_POSE, ...EMO.neutral}} viseme="X" blink={0} breath={0} layer="body" />
		</svg>
	</div>
);

// ---------------- title pill (sits on the seam) ----------------
const Pill: React.FC<{t: number; items: {a: number; b: number; text: string}[]}> = ({t, items}) => {
	const it = items.find((x) => t >= x.a && t < x.b);
	if (!it) return null;
	const st = show(t, it.a, it.b);
	return (
		<div style={{position: 'absolute', top: 786, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...st}}>
			<div
				style={{
					background: C.pill,
					color: '#fff',
					fontFamily: GEIST,
					fontWeight: 800,
					fontSize: 40,
					letterSpacing: '0.04em',
					padding: '14px 30px 16px',
					borderRadius: 18,
					boxShadow: '0 6px 0 rgba(0,0,0,0.18)',
					whiteSpace: 'nowrap',
				}}
			>
				{it.text}
			</div>
		</div>
	);
};

// ---------------- position card ----------------
const Card: React.FC<{who: CastId; title: string; sub: React.ReactNode; value: string; valueColor: string; label?: string; style: React.CSSProperties; pulse?: number}> = ({
	who,
	title,
	sub,
	value,
	valueColor,
	label,
	style,
	pulse = 0,
}) => (
	<div
		style={{
			position: 'absolute',
			left: 60,
			right: 60,
			top: 892,
			height: 138,
			background: C.card,
			borderRadius: 28,
			boxShadow: '0 10px 30px rgba(40,30,20,0.10), 0 2px 0 rgba(40,30,20,0.06)',
			display: 'flex',
			alignItems: 'center',
			padding: '0 32px',
			gap: 22,
			fontFamily: GEIST,
			...style,
		}}
	>
		<Avatar id={who} size={88} />
		<div style={{flex: 1, minWidth: 0}}>
			<div style={{fontSize: 38, fontWeight: 700, color: C.text}}>{title}</div>
			<div style={{fontSize: 28, fontWeight: 500, color: C.muted, marginTop: 4}}>{sub}</div>
		</div>
		<div style={{textAlign: 'right'}}>
			{label ? <div style={{fontSize: 22, fontWeight: 600, color: C.muted, letterSpacing: '0.06em'}}>{label}</div> : null}
			<div style={{fontSize: 62, fontWeight: 800, color: valueColor, fontVariantNumeric: 'tabular-nums', scale: `${1 + pulse * 0.08}`}}>{value}</div>
		</div>
	</div>
);

// ---------------- candle chart ----------------
type ChartProps = {
	data: Candle[];
	shown: number; // candles revealed, fractional = the last one is forming
	entry: number;
	yMin: number;
	yMax: number;
	stopAt?: number; // price
	stopDraw?: number; // 0..1
	exitIdx?: number;
	dimAfter?: number; // 0..1 dims the candles after exitIdx
	entryLabel: string;
	entryShow: number; // 0..1
	badge?: React.ReactNode;
};
const X0 = 70;
const CW = 800; // candle area width
const Y0 = 1070;
const CH = 420;

const Chart: React.FC<ChartProps> = ({data, shown, entry, yMin, yMax, stopAt, stopDraw = 0, exitIdx, dimAfter = 0, entryLabel, entryShow, badge}) => {
	const n = data.length;
	const slot = CW / n;
	const py = (p: number) => Y0 + ((yMax - p) / (yMax - yMin)) * CH;
	const full = Math.floor(shown);
	const frac = shown - full;
	const vis: Candle[] = data.slice(0, full);
	if (full < n && frac > 0) {
		const d = data[full];
		const c = d.o + (d.c - d.o) * frac;
		vis.push({o: d.o, c, h: Math.max(d.o, c, d.o + (d.h - Math.max(d.o, d.c)) * frac), l: Math.min(d.o, c, d.o - (Math.min(d.o, d.c) - d.l) * frac)});
	}
	const last = vis[vis.length - 1];
	const entryP = data[entry].c;
	const ex = X0 + (entry + 0.5) * slot;
	const priceTxt = (p: number) => fmt(4150 + (p - 100) * 10, 1);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			{[0, 1, 2, 3, 4].map((k) => (
				<line key={k} x1={X0} x2={X0 + CW + 40} y1={Y0 + (k * CH) / 4} y2={Y0 + (k * CH) / 4} stroke="#E2DDD4" strokeWidth={2} />
			))}
			<text x={X0} y={Y0 - 22} fontFamily={GEIST} fontSize={24} fontWeight={600} fill={C.muted} letterSpacing="0.06em">
				MARCHÉ FICTIF · H1
			</text>
			{/* entry line */}
			{entryShow > 0 ? (
				<g opacity={entryShow}>
					<line x1={ex} x2={X0 + CW + 20} y1={py(entryP)} y2={py(entryP)} stroke={C.blue} strokeWidth={3} strokeDasharray="10 8" />
					<g transform={`translate(${ex},${py(entryP) - 46}) scale(${0.8 + 0.2 * entryShow})`}>
						<rect x={-64} y={-24} width={128} height={44} rx={10} fill={C.blue} />
						<text x={0} y={7} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={24} fill="#fff">
							{entryLabel}
						</text>
						<path d="M-8,20 L0,30 L8,20 Z" fill={C.blue} />
					</g>
				</g>
			) : null}
			{/* stop line */}
			{stopAt !== undefined && stopDraw > 0 ? (
				<g>
					<line x1={ex} x2={ex + (X0 + CW + 20 - ex) * stopDraw} y1={py(stopAt)} y2={py(stopAt)} stroke={C.red} strokeWidth={5} strokeLinecap="round" />
					<g opacity={ci(stopDraw, 0.6, 1, 0, 1)} transform={`translate(${X0 + 12},${py(stopAt) + 4})`}>
						<rect x={0} y={-22} width={196} height={44} rx={10} fill={C.red} />
						<text x={98} y={9} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={24} fill="#fff">
							STOP · −100 $
						</text>
					</g>
				</g>
			) : null}
			{/* candles */}
			{vis.map((d, i) => {
				const x = X0 + (i + 0.5) * slot;
				const up = d.c >= d.o;
				const col = up ? C.blue : C.amber;
				const top = py(Math.max(d.o, d.c));
				const bot = py(Math.min(d.o, d.c));
				const dim = exitIdx !== undefined && i > exitIdx ? 1 - 0.7 * dimAfter : 1;
				return (
					<g key={i} opacity={dim}>
						<line x1={x} x2={x} y1={py(d.h)} y2={py(d.l)} stroke={up ? '#1E3A9E' : '#B8441F'} strokeWidth={3} />
						<rect x={x - slot * 0.32} y={top} width={slot * 0.64} height={Math.max(3, bot - top)} rx={2} fill={col} stroke={up ? '#1E3A9E' : '#B8441F'} strokeWidth={2} />
					</g>
				);
			})}
			{/* exit marker where the stop would have closed the trade */}
			{exitIdx !== undefined && stopAt !== undefined && dimAfter > 0 ? (
				<g transform={`translate(${X0 + (exitIdx + 0.5) * slot},${py(stopAt)}) scale(${ci(dimAfter, 0, 0.5, 0.4, 1, E.back)})`} opacity={ci(dimAfter, 0, 0.3, 0, 1)}>
					<circle r={22} fill="#fff" stroke={C.red} strokeWidth={5} />
					<path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
				</g>
			) : null}
			{/* live price tag */}
			{last ? (
				<g transform={`translate(${X0 + CW + 6},${py(last.c)})`}>
					<line x1={-CW + (vis.length - 0.5) * slot} x2={0} y1={0} y2={0} stroke={last.c >= entryP ? C.blue : C.red} strokeWidth={2} strokeDasharray="4 6" opacity={0.6} />
					<rect x={0} y={-22} width={118} height={44} rx={10} fill={last.c >= entryP ? C.blue : C.red} />
					<text x={59} y={9} textAnchor="middle" fontFamily={GEIST} fontWeight={700} fontSize={24} fill="#fff" style={{fontVariantNumeric: 'tabular-nums'}}>
						{priceTxt(last.c)}
					</text>
				</g>
			) : null}
			{badge}
		</svg>
	);
};

// reveal candles between two times, eased so the drop accelerates into the word
const reveal = (t: number, pts: [number, number][]) => {
	let v = pts[0][1];
	for (let i = 1; i < pts.length; i++) {
		const [ta, va] = pts[i - 1];
		const [tb, vb] = pts[i];
		if (t >= ta) v = ci(t, ta, tb, va, vb, E.inOut);
	}
	return v;
};
const priceAt = (data: Candle[], shown: number) => {
	const full = Math.floor(shown);
	if (full >= data.length) return data[data.length - 1].c;
	const d = data[full];
	return full === 0 && shown === 0 ? d.o : d.o + (d.c - d.o) * (shown - full);
};

// ---------------- the panel ----------------
export const Panel: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const S = sections();

	// ===== S0: equity curve with three cliffs =====
	const eq = [10000, 9920, 10080, 9960, 10040, 7600, 7720, 7560, 7680, 4650, 4780, 4600, 4700, 2140];
	const cliffs = [5, 9, 13];
	const s0draw = ci(t, 0.15, L('l02').end - 0.1, 0, 1, E.inOut);
	const eqX = (i: number) => 90 + (i / (eq.length - 1)) * 780;
	const eqY = (v: number) => 1110 + ((10200 - v) / 8400) * 380;
	const pos = s0draw * (eq.length - 1);
	const pi = Math.floor(pos);
	const pf = pos - pi;
	const eqNow = pi >= eq.length - 1 ? eq[eq.length - 1] : eq[pi] + (eq[pi + 1] - eq[pi]) * pf;
	const eqPath = eq
		.slice(0, pi + 1)
		.map((v, i) => `${i ? 'L' : 'M'}${eqX(i)},${eqY(v)}`)
		.join(' ') + (pi < eq.length - 1 ? ` L${eqX(pi + pf)},${eqY(eqNow)}` : '');
	const cliffNames = ['PAS DE STOP', 'SE REFAIRE', 'TOUT MISER'];

	// ===== S1: Bertrand, no stop =====
	const l03 = L('l03'), l05 = L('l05');
	const s1shown = reveal(t, [
		[S.s1, 0],
		[S.s1 + 0.7, S1_ENTRY + 1],
		[l03.end + 0.1, S1_ENTRY + 1],
		[W('l04', '800'), S1_ENTRY + 11],
		[l05.start, S1_ENTRY + 11],
		[l05.end + 0.05, S1.length],
	]);
	const s1pnl = s1shown <= S1_ENTRY + 1 ? 0 : (priceAt(S1, s1shown) - 100) * 100;
	const stopT = W('l06', 'stop');
	const stopDraw = ci(t, stopT - 0.1, stopT + 0.6, 0, 1, E.inOut);
	const exitIdx = S1.findIndex((d, i) => i > S1_ENTRY && d.l <= 99);
	const dim = ci(t, stopT + 0.7, stopT + 1.3, 0, 1, E.inOut);

	// ===== S2: Nino doubles the lot =====
	
	const s2shown = reveal(t, [
		[S.s2, 0],
		[S.s2 + 0.7, S2_ENTRY + 1],
		[W('l07', 'doublé'), S2_ENTRY + 1],
		[W('l09', 'double'), S2.length],
	]);
	const s2pnl = s2shown <= S2_ENTRY + 1 ? 0 : (priceAt(S2, s2shown) - 100) * 200;
	const stampT = W('l09', 'double');
	const reduceT = W('l10', 'réduit');
	const lotSwap = ci(t, reduceT - 0.05, reduceT + 0.35, 0, 1, E.back);

	// ===== S3: everything on one trade =====
	const allIn = W('l11', 'tout');
	const onePct = W('l12', '1');
	const risk = t < onePct ? ci(t, allIn - 0.1, W('l11', 'compte', 'e'), 2, 100, E.out) : ci(t, onePct - 0.05, onePct + 0.5, 100, 1, E.out);
	const riskCol = risk > 5 ? C.red : C.green;

	// ===== S4: the three rules =====
	const checks = [W('l13', 'stop'), W('l13', '1'), W('l13', 'revanche')];
	const brokeT = W('l15', 'cassé');

	// ===== S5: CTA =====
	const tapT = W('l16', 'bio');

	const pnlPulse = (pt: number) => Math.max(0, 1 - Math.abs(t - pt) / 0.18);

	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{/* ---------- S0 ---------- */}
				{t < S.s1 ? (
					<>
						<Card
							who="bertrand"
							title="Compte de départ"
							sub="10 000 $ · trois erreurs"
							value={fmt(Math.round(eqNow)) + '\u00a0$'}
							valueColor={eqNow < 9000 ? C.red : C.text}
							label="SOLDE"
							style={{...show(t, -1, S.s1)}}
						/>
						<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, ...show(t, -1, S.s1)}}>
							{[0, 1, 2, 3].map((k) => (
								<line key={k} x1={70} x2={1010} y1={1110 + k * 127} y2={1110 + k * 127} stroke="#E2DDD4" strokeWidth={2} />
							))}
							<path d={eqPath + ` L${eqX(pi + pf)},1520 L${eqX(0)},1520 Z`} fill={C.red} opacity={0.08} />
							<path d={eqPath} fill="none" stroke={C.red} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
							{cliffs.map((ci_, k) => {
								const p = ci(pos, ci_ - 0.05, ci_ + 0.4, 0, 1, E.back);
								return p > 0 ? (
									<g key={k} transform={`translate(${eqX(ci_)},${eqY(eq[ci_]) + 58}) scale(${p})`}>
										<circle r={30} fill={C.ink} />
										<text y={11} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={32} fill="#fff">
											{k + 1}
										</text>
										<text y={70} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={24} fill={C.ink} letterSpacing="0.04em">
											{cliffNames[k]}
										</text>
									</g>
								) : null;
							})}
						</svg>
					</>
				) : null}

				{/* ---------- S1 ---------- */}
				{t >= S.s1 - 0.1 && t < S.s2 ? (
					<>
						<Card
							who="bertrand"
							title="Bertrand · Achat 1 lot"
							sub={
								dim > 0.5 ? (
									<span style={{color: C.green, fontWeight: 700}}>Avec un stop : −100 $</span>
								) : (
									<span>
										Stop : <b style={{color: C.red}}>aucun</b>
									</span>
								)
							}
							value={money(s1pnl)}
							valueColor={s1pnl < 0 ? C.red : C.text}
							label="P&L"
							pulse={pnlPulse(W('l04', '800')) + pnlPulse(l05.end)}
							style={show(t, S.s1, S.s2)}
						/>
						<div style={{position: 'absolute', inset: 0, ...show(t, S.s1, S.s2, 0.12)}}>
							<Chart
								data={S1}
								shown={s1shown}
								entry={S1_ENTRY}
								yMin={84.5}
								yMax={101.5}
								stopAt={99}
								stopDraw={stopDraw}
								exitIdx={exitIdx}
								dimAfter={dim}
								entryLabel="ACHAT"
								entryShow={ci(t, l03.start, l03.start + 0.35, 0, 1, E.back)}
							/>
						</div>
					</>
				) : null}

				{/* ---------- S2 ---------- */}
				{t >= S.s2 - 0.1 && t < S.s3 ? (
					<>
						<Card
							who="nino"
							title={lotSwap > 0.5 ? 'Nino · Achat 0,5 lot' : 'Nino · Achat 2 lots'}
							sub={
								<span>
									Hier : <b style={{color: C.red}}>−1 000 $</b>
								</span>
							}
							value={money(s2pnl)}
							valueColor={s2pnl < 0 ? C.red : C.text}
							label="P&L"
							pulse={pnlPulse(stampT)}
							style={show(t, S.s2, S.s3)}
						/>
						<div style={{position: 'absolute', inset: 0, ...show(t, S.s2, S.s3, 0.12)}}>
							<Chart
								data={S2}
								shown={s2shown}
								entry={S2_ENTRY}
								yMin={88.5}
								yMax={102.5}
								entryLabel="ACHAT ×2"
								entryShow={ci(t, W('l07', 'doublé') - 0.1, W('l07', 'doublé') + 0.25, 0, 1, E.back)}
							/>
						</div>
						{/* lot chip: x2 -> x0,5 */}
						<div style={{position: 'absolute', left: 60, top: 1530, display: 'flex', gap: 18, alignItems: 'center', fontFamily: GEIST, ...show(t, W('l07', 'doublé'), S.s3)}}>
							<div style={{background: lotSwap > 0.5 ? C.green : C.red, color: '#fff', fontWeight: 800, fontSize: 36, padding: '12px 24px', borderRadius: 16, scale: `${1 + Math.sin(Math.PI * lotSwap) * 0.15}`}}>
								LOT {lotSwap > 0.5 ? '×0,5' : '×2'}
							</div>
							<div style={{fontSize: 30, fontWeight: 600, color: C.muted, opacity: ci(t, reduceT + 0.2, reduceT + 0.6, 0, 1)}}>
								même chute = <b style={{color: C.text}}>−500 $</b>
							</div>
						</div>
						{/* stamp */}
						{t >= stampT - 0.05 ? (
							<div
								style={{
									position: 'absolute',
									left: 0,
									right: 0,
									top: 1220,
									display: 'flex',
									justifyContent: 'center',
									opacity: ci(t, stampT - 0.05, stampT + 0.05, 0, 1),
									scale: `${ci(t, stampT - 0.05, stampT + 0.25, 1.6, 1, E.out)}`,
									rotate: '-8deg',
								}}
							>
								<div style={{border: `8px solid ${C.red}`, color: C.red, fontFamily: GEIST, fontWeight: 800, fontSize: 84, padding: '6px 34px', borderRadius: 20, background: 'rgba(255,255,255,0.88)', letterSpacing: '0.02em'}}>
									−2 000 $
								</div>
							</div>
						) : null}
					</>
				) : null}

				{/* ---------- S3 ---------- */}
				{t >= S.s3 - 0.1 && t < S.s4 ? (
					<>
						<Card
							who="nino"
							title="Nino · Dernier trade"
							sub={t < onePct ? 'Taille : tout le compte' : 'Taille : 1 % du compte'}
							value={fmt(Math.round(risk * 100)) + '\u00a0$'}
							valueColor={riskCol}
							label="EN JEU"
							style={show(t, S.s3, S.s4)}
						/>
						<div style={{position: 'absolute', left: 60, right: 60, top: 1080, height: 380, background: C.card, borderRadius: 28, boxShadow: '0 10px 30px rgba(40,30,20,0.10)', padding: '40px 48px', fontFamily: GEIST, ...show(t, S.s3, S.s4, 0.12)}}>
							<div style={{fontSize: 30, fontWeight: 700, color: C.muted, letterSpacing: '0.06em'}}>RISQUE SUR CE TRADE</div>
							<div style={{fontSize: 140, fontWeight: 800, color: riskCol, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>{Math.round(risk)}&nbsp;%</div>
							<div style={{position: 'relative', height: 34, borderRadius: 17, background: '#EEE9E1', marginTop: 18, overflow: 'hidden'}}>
								<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.max(2, risk)}%`, background: riskCol, borderRadius: 17}} />
								<div style={{position: 'absolute', left: '1%', top: -6, bottom: -6, width: 4, background: C.ink, opacity: 0.6}} />
							</div>
							<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 600, color: C.muted, marginTop: 12}}>
								<span>max conseillé : 1 %</span>
								<span>100 %</span>
							</div>
						</div>
					</>
				) : null}

				{/* ---------- S4 ---------- */}
				{t >= S.s4 - 0.1 && t < S.s5 ? (
					<div style={{position: 'absolute', left: 60, right: 60, top: 892, fontFamily: GEIST, ...show(t, S.s4, S.s5)}}>
						{['Un stop posé avant d’entrer', '1 % de risque par trade, maximum', 'Après une perte : on réduit'].map((txt, i) => {
							const ck = ci(t, checks[i] - 0.05, checks[i] + 0.3, 0, 1, E.back);
							const enter = ci(t, S.s4 + 0.1 + i * 0.12, S.s4 + 0.55 + i * 0.12, 0, 1, E.enter);
							return (
								<div
									key={i}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 26,
										background: C.card,
										borderRadius: 26,
										padding: '30px 32px',
										marginBottom: 22,
										boxShadow: '0 10px 30px rgba(40,30,20,0.10)',
										opacity: enter,
										translate: `0 ${(1 - enter) * 30}px`,
										outline: ck > 0.5 ? `4px solid ${C.green}` : '4px solid transparent',
									}}
								>
									<div style={{width: 64, height: 64, borderRadius: 32, background: C.ink, color: '#fff', fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
									<div style={{flex: 1, fontSize: 40, fontWeight: 700, color: C.text}}>{txt}</div>
									<div style={{width: 64, height: 64, borderRadius: 16, border: `4px solid ${ck > 0.5 ? C.green : '#D6D0C6'}`, background: ck > 0.5 ? C.green : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${0.7 + 0.3 * ck}`}}>
										<svg width={40} height={40} viewBox="0 0 40 40">
											<path d="M8,21 L17,30 L33,11" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={44} strokeDashoffset={44 * (1 - ck)} />
										</svg>
									</div>
								</div>
							);
						})}
						{t >= brokeT - 0.05 ? (
							<div style={{display: 'flex', justifyContent: 'center', marginTop: 10, opacity: ci(t, brokeT - 0.05, brokeT + 0.05, 0, 1), scale: `${ci(t, brokeT - 0.05, brokeT + 0.25, 1.5, 1, E.out)}`, rotate: '-5deg'}}>
								<div style={{display: 'flex', alignItems: 'center', gap: 18, border: `7px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 22, padding: '10px 28px 10px 14px', fontWeight: 800, fontSize: 56}}>
									<Avatar id="nino" size={76} />
									NINO : 0 / 3
								</div>
							</div>
						) : null}
					</div>
				) : null}

				{/* ---------- S5: CTA ---------- */}
				{t >= S.s5 - 0.1 ? (
					<div style={{position: 'absolute', left: 60, right: 60, top: 940, fontFamily: GEIST, ...show(t, S.s5, S.end)}}>
						<div style={{background: C.card, borderRadius: 30, padding: '44px 40px', boxShadow: '0 10px 30px rgba(40,30,20,0.10)', textAlign: 'center'}}>
							<div style={{fontSize: 34, fontWeight: 700, color: C.green, letterSpacing: '0.08em'}}>MA FORMATION</div>
							<div style={{fontSize: 70, fontWeight: 800, color: C.text, lineHeight: 1.1, marginTop: 10}}>La méthode complète, pas à pas</div>
							<div style={{display: 'flex', justifyContent: 'center', gap: 14, marginTop: 28}}>
								{['Stop', 'Risque', 'Discipline'].map((k, i) => (
									<div
										key={k}
										style={{
											fontSize: 32,
											fontWeight: 700,
											color: C.text,
											background: '#EFEBE3',
											borderRadius: 999,
											padding: '10px 26px',
											opacity: ci(t, S.s5 + 0.25 + i * 0.12, S.s5 + 0.5 + i * 0.12, 0, 1),
											translate: `0 ${ci(t, S.s5 + 0.25 + i * 0.12, S.s5 + 0.5 + i * 0.12, 14, 0, E.out)}px`,
										}}
									>
										✓ {k}
									</div>
								))}
							</div>
							<div style={{display: 'flex', justifyContent: 'center', marginTop: 36, position: 'relative'}}>
								<div
									style={{
										background: t < tapT ? C.green : '#2A2620',
										color: '#fff',
										fontSize: 46,
										fontWeight: 800,
										padding: '24px 64px',
										borderRadius: 999,
										display: 'flex',
										alignItems: 'center',
										gap: 16,
										scale: `${(1 - Math.max(0, 1 - Math.abs(t - tapT) / 0.12) * 0.06) * (1 + 0.03 * Math.sin(t * 6) * (t < tapT ? 1 : 0))}`,
									}}
								>
									<svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round">
										<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
										<path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
									</svg>
									{t < tapT ? 'Lien en bio' : 'Lien en bio ✓'}
								</div>
								{/* tap cursor */}
								<div
									style={{
										position: 'absolute',
										left: '58%',
										top: 40,
										width: 46,
										height: 46,
										borderRadius: 23,
										background: 'rgba(22,19,15,0.25)',
										border: '4px solid rgba(255,255,255,0.9)',
										translate: `${ci(t, S.s5 + 0.3, tapT, 120, 0, E.inOut)}px ${ci(t, S.s5 + 0.3, tapT, 90, 0, E.inOut)}px`,
										opacity: ci(t, S.s5 + 0.2, S.s5 + 0.4, 0, 1) * ci(t, tapT + 0.5, tapT + 0.8, 1, 0),
										scale: `${1 - Math.max(0, 1 - Math.abs(t - tapT) / 0.1) * 0.25}`,
									}}
								/>
							</div>
						</div>
					</div>
				) : null}

				{/* pill on the seam */}
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
					<Pill
						t={t}
						items={[
							{a: -1, b: S.s1, text: 'LES 3 ERREURS QUI VIDENT UN COMPTE'},
							{a: S.s1, b: stopT - 0.15, text: 'ERREUR 1 : PAS DE STOP'},
							{a: stopT - 0.15, b: S.s2, text: 'LE STOP SE POSE AVANT'},
							{a: S.s2, b: reduceT - 0.3, text: 'ERREUR 2 : SE REFAIRE'},
							{a: reduceT - 0.3, b: S.s3, text: 'APRÈS UNE PERTE, ON RÉDUIT'},
							{a: S.s3, b: onePct - 0.2, text: 'ERREUR 3 : TOUT MISER'},
							{a: onePct - 0.2, b: S.s4, text: '1 % PAR TRADE, PAS PLUS'},
							{a: S.s4, b: S.s5, text: 'LES 3 RÈGLES'},
							{a: S.s5, b: S.end, text: 'MA FORMATION · LIEN EN BIO'},
						]}
					/>
				</div>

				{/* disclaimer, always */}
				<div style={{position: 'absolute', left: 60, right: 60, top: 1812, textAlign: 'center', fontFamily: GEIST, fontSize: 22, fontWeight: 500, color: '#9A9286', lineHeight: 1.35}}>
					Exemple fictif, pas un conseil en investissement.
					<br />
					74 à 89 % des comptes CFD de particuliers perdent de l’argent (ESMA).
				</div>
			</div>
		</div>
	);
};
