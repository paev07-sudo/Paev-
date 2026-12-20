import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {L, W, DURATION} from '../data/time';
import {S1, S1_ENTRY, S2, S2_ENTRY} from './series';
import {C, E, GEIST, ci, show, fmt, money, Avatar, Pill, Card, Chart, reveal, priceAt} from '../ui/kit';
import {CTA_PILL, Disclaimer, FormationCTA} from '../ui/cta';

// ---------------- section clock ----------------
const sections = () => {
	const s1 = L('l03').start - 0.35;
	const s2 = L('l07').start - 0.35;
	const s3 = L('l11').start - 0.35;
	const s4 = L('l13').start - 0.35;
	const s5 = L('cta').start - 0.3;
	return {s0: 0, s1, s2, s3, s4, s5, end: DURATION + 1};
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
	const tapT = W('cta', 'bio');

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

				{/* ---------- S5: CTA (fixed for the series) ---------- */}
				<FormationCTA t={t} start={S.s5} end={S.end} tapT={tapT} />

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
							{a: S.s5, b: S.end, text: CTA_PILL},
						]}
					/>
				</div>

				<Disclaimer />
			</div>
		</div>
	);
};
