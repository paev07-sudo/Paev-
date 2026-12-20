// Episode 002 — le ratio risque/rendement. Bottom app panel, timed on the dialogue.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {L, W, DURATION} from '../data/time';
import {C, E, GEIST, ci, show, fmt, Pill, Card} from '../ui/kit';
import {CTA_PILL, Disclaimer, FormationCTA} from '../ui/cta';

// ---------------- section clock ----------------
const sections = () => {
	const s1 = L('l03').start - 0.3;
	const s2 = L('l05').start - 0.3;
	const s3 = L('l09').start - 0.3;
	const s4 = L('l11').start - 0.3;
	const s5 = L('l13').start - 0.3;
	const s6 = L('cta').start - 0.3;
	return {s0: 0, s1, s2, s3, s4, s5, s6, end: DURATION + 1};
};

const usd = (v: number) => (v > 0 ? '+' : '') + fmt(Math.round(v)) + '\u00a0$';
const pulseAt = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.18);

// ---------------- ten trade dots ----------------
// state per dot: 'w' win, 'l' loss ; each pops in at its own time
const Dots: React.FC<{t: number; dots: {k: 'w' | 'l'; at: number}[]; top: number}> = ({t, dots, top}) => (
	<div style={{position: 'absolute', left: 60, right: 60, top, display: 'flex', justifyContent: 'center', gap: 14}}>
		{dots.map((d, i) => {
			const p = ci(t, d.at, d.at + 0.28, 0, 1, E.back);
			const on = t >= d.at;
			return (
				<div
					key={i}
					style={{
						width: 80,
						height: 80,
						borderRadius: 40,
						border: `5px solid ${on ? (d.k === 'w' ? C.green : C.red) : '#D9D3C8'}`,
						background: on ? (d.k === 'w' ? C.green : C.red) : '#EFEBE3',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						color: '#fff',
						fontFamily: GEIST,
						fontWeight: 800,
						fontSize: 38,
						scale: `${on ? 0.6 + 0.4 * p : 1}`,
					}}
				>
					{on ? (d.k === 'w' ? '✓' : '✕') : ''}
				</div>
			);
		})}
	</div>
);

// ---------------- maths lines (7 × +20 $ = +140 $) ----------------
const MathLine: React.FC<{t: number; at: number; n: number; each: number; top: number}> = ({t, at, n, each, top}) => {
	const total = n * each;
	const col = each > 0 ? C.green : C.red;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', fontFamily: GEIST, fontSize: 62, fontWeight: 700, color: C.text, ...show(t, at, 1e9)}}>
			{n} × <span style={{color: col}}>{usd(each)}</span> = <span style={{color: col, fontWeight: 800}}>{usd(ci(t, at, at + 0.6, 0, total, E.out))}</span>
		</div>
	);
};

// ---------------- position tool: risk zone vs reward zone ----------------
// Entry line in the middle, red zone (risk) below, green zone (target) above. Heights in px per $.
const PositionTool: React.FC<{t: number; risk: number; reward: number; riskShow: number; rewardShow: number; top: number}> = ({t, risk, reward, riskShow, rewardShow, top}) => {
	const k = 1.6; // px per $
	const x0 = 150;
	const w = 560;
	const entryY = top + 370;
	const rh = risk * k * riskShow;
	const gh = Math.max(reward * k * rewardShow, rewardShow > 0 ? 6 : 0);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			{/* mini price path, for context */}
			<path d={`M${x0 - 90},${entryY + 40} L${x0 - 60},${entryY + 10} L${x0 - 30},${entryY + 24} L${x0},${entryY}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinejoin="round" />
			<rect x={x0} y={entryY} width={w} height={rh} fill={C.red} opacity={0.22} />
			<rect x={x0} y={entryY} width={w} height={rh} fill="none" stroke={C.red} strokeWidth={4} opacity={riskShow} />
			<rect x={x0} y={entryY - gh} width={w} height={gh} fill={C.green} opacity={0.22} />
			<rect x={x0} y={entryY - gh} width={w} height={gh} fill="none" stroke={C.green} strokeWidth={4} opacity={rewardShow > 0 ? 1 : 0} />
			<line x1={x0 - 20} x2={x0 + w + 20} y1={entryY} y2={entryY} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
			<text x={x0 + w + 30} y={entryY + 12} fontFamily={GEIST} fontWeight={700} fontSize={34} fill={C.ink}>
				ENTRÉE
			</text>
			<g opacity={riskShow}>
				<text x={x0 + w + 30} y={entryY + rh + 4} fontFamily={GEIST} fontWeight={800} fontSize={40} fill={C.red}>
					STOP
				</text>
				<text x={x0 + w / 2} y={entryY + rh / 2 + 18} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={54} fill={C.red}>
					−{fmt(risk)} $
				</text>
			</g>
			<g opacity={rewardShow > 0 ? 1 : 0}>
				<text x={x0 + w + 30} y={gh < 60 ? entryY - gh - 22 : entryY - gh + 12} fontFamily={GEIST} fontWeight={800} fontSize={40} fill={C.green}>
					OBJECTIF
				</text>
				<text x={x0 + w / 2} y={gh < 70 ? entryY - gh - 16 : entryY - gh / 2 + 18} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={gh > 70 ? 54 : 44} fill={C.green}>
					+{fmt(Math.round(reward * Math.min(1, rewardShow)))} $
				</text>
			</g>
		</svg>
	);
};

// ---------------- recap row ----------------
const Recap: React.FC<{t: number; at: number; top: number; good: boolean; title: string; sub: string; value: string}> = ({t, at, top, good, title, sub, value}) => (
	<div
		style={{
			position: 'absolute',
			left: 60,
			right: 60,
			top,
			height: 150,
			background: C.card,
			borderRadius: 28,
			border: `5px solid ${good ? C.green : C.red}`,
			display: 'flex',
			alignItems: 'center',
			padding: '0 34px',
			gap: 26,
			fontFamily: GEIST,
			boxShadow: '0 10px 30px rgba(40,30,20,0.10)',
			...show(t, at, 1e9),
		}}
	>
		<div style={{width: 76, height: 76, borderRadius: 38, background: good ? C.green : C.red, color: '#fff', fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			{good ? '✓' : '✕'}
		</div>
		<div style={{flex: 1}}>
			<div style={{fontSize: 40, fontWeight: 800, color: C.text}}>{title}</div>
			<div style={{fontSize: 30, fontWeight: 500, color: C.muted, marginTop: 4}}>{sub}</div>
		</div>
		<div style={{fontSize: 64, fontWeight: 800, color: good ? C.green : C.red}}>{value}</div>
	</div>
);

// ---------------- the panel ----------------
export const Panel: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const S = sections();
	const l11 = L('l11');

	// S0 hook: 7 wins, 3 losses, still negative
	const hookDots = [...Array(10)].map((_, i) => ({k: (i < 7 ? 'w' : 'l') as 'w' | 'l', at: 0.25 + i * 0.13}));
	const hookTotal = ci(t, 0.4, 1.8, 0, -160, E.out);

	// S1: Nino's trade
	const r1 = ci(t, W('l04', 'risque') - 0.1, W('l04', 'risque') + 0.4, 0, 1, E.out);
	const g1 = ci(t, W('l04', '20') - 0.1, W('l04', '20') + 0.35, 0, 1, E.back);

	// S2: ten trades like that
	const winAt = W('l05', 'gagnes');
	const lossAt = W('l06', 'perds');
	const s2dots = [...Array(10)].map((_, i) => ({
		k: (i < 7 ? 'w' : 'l') as 'w' | 'l',
		at: i < 7 ? winAt + i * 0.12 : lossAt + (i - 7) * 0.16,
	}));
	const s2total = t < lossAt ? ci(t, winAt, W('l05', '140'), 0, 140, E.out) : ci(t, lossAt, W('l06', '300'), 140, -160, E.inOut);
	const s2stamp = W('l07', 'perds');

	// S3: the rule, target grows to 2x the risk
	const growAt = W('l09', 'deux');
	const g3 = ci(t, growAt - 0.1, growAt + 0.7, 0.2, 2, E.inOut);
	const ratioPulse = pulseAt(t, W('l10', '200'));

	// S4: 4 wins out of 10 is enough
	const s4dots = [...Array(10)].map((_, i) => ({k: (i < 4 ? 'w' : 'l') as 'w' | 'l', at: S.s4 + 0.4 + i * 0.12}));
	const s4total = ci(t, W('l11', 'quatre'), W('l11', '200', 'e'), 0, 200, E.out);

	// S5 recap
	const rec1 = S.s5 + 0.1;
	const rec2 = W('l13', 'combien') - 0.1;

	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{/* ---------- S0: hook ---------- */}
				{t < S.s1 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, -1, S.s1)}}>
						<Card who="nino" title="Nino · 10 trades" sub="7 gagnants · 3 perdants" value={usd(hookTotal)} valueColor={hookTotal < 0 ? C.red : C.text} label="RÉSULTAT" style={{}} />
						<Dots t={t} dots={hookDots} top={1110} />
						<div style={{position: 'absolute', left: 60, right: 60, top: 1260, textAlign: 'center', fontFamily: GEIST, fontSize: 52, fontWeight: 800, color: C.text, ...show(t, 1.5, 1e9)}}>
							70 % de réussite… <span style={{color: C.red}}>et dans le rouge</span>
						</div>
					</div>
				) : null}

				{/* ---------- S1: Nino's trade ---------- */}
				{t >= S.s1 - 0.1 && t < S.s2 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s1, S.s2)}}>
						<Card who="nino" title="Nino · Dernier trade" sub="Risque 100 $ · Objectif 20 $" value={g1 > 0 ? '1 : 0,2' : '—'} valueColor={g1 > 0 ? C.red : C.muted} label="RATIO" style={{}} pulse={pulseAt(t, W('l04', '20'))} />
						<PositionTool t={t} risk={100} reward={20} riskShow={r1} rewardShow={g1} top={1060} />
					</div>
				) : null}

				{/* ---------- S2: ten trades like that ---------- */}
				{t >= S.s2 - 0.1 && t < S.s3 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s2, S.s3)}}>
						<Card who="nino" title="Nino · 10 trades pareils" sub="Risque 100 $ · Objectif 20 $" value={usd(s2total)} valueColor={s2total < 0 ? C.red : C.green} label="RÉSULTAT" style={{}} pulse={pulseAt(t, W('l05', '140')) + pulseAt(t, W('l06', '300'))} />
						<Dots t={t} dots={s2dots} top={1090} />
						<MathLine t={t} at={W('l05', 'sept')} n={7} each={20} top={1230} />
						<MathLine t={t} at={W('l06', 'trois')} n={3} each={-100} top={1330} />
						{t >= s2stamp - 0.05 ? (
							<div style={{position: 'absolute', left: 0, right: 0, top: 1450, display: 'flex', justifyContent: 'center'}}>
								<div
									style={{
										border: `7px solid ${C.red}`,
										color: C.red,
										background: 'rgba(255,255,255,0.92)',
										borderRadius: 22,
										padding: '6px 30px',
										fontFamily: GEIST,
										fontWeight: 800,
										fontSize: 60,
										rotate: '-5deg',
										scale: `${ci(t, s2stamp - 0.05, s2stamp + 0.2, 1.8, 1, E.snap)}`,
										opacity: ci(t, s2stamp - 0.05, s2stamp + 0.1, 0, 1),
									}}
								>
									TOTAL : −160 $
								</div>
							</div>
						) : null}
					</div>
				) : null}

				{/* ---------- S3: risk 1, aim 2 ---------- */}
				{t >= S.s3 - 0.1 && t < S.s4 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s3, S.s4)}}>
						<Card who="sacha" title="La règle de Sacha" sub="Vise au moins 2 fois ton risque" value={g3 >= 1.95 ? '1 : 2' : '1 : ' + fmt(g3, 1)} valueColor={g3 >= 1.95 ? C.green : C.muted} label="RATIO" style={{}} pulse={ratioPulse} />
						<PositionTool t={t} risk={100} reward={100 * g3} riskShow={1} rewardShow={1} top={1060} />
					</div>
				) : null}

				{/* ---------- S4: 4 wins out of 10 ---------- */}
				{t >= S.s4 - 0.1 && t < S.s5 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s4, S.s5)}}>
						<Card who="sacha" title="10 trades en ratio 1 : 2" sub="4 gagnants · 6 perdants" value={usd(s4total)} valueColor={s4total > 0 ? C.green : C.text} label="RÉSULTAT" style={{}} pulse={pulseAt(t, W('l11', '200'))} />
						<Dots t={t} dots={s4dots} top={1090} />
						<MathLine t={t} at={W('l11', 'gagnant')} n={4} each={200} top={1230} />
						<MathLine t={t} at={W('l11', 'dix')} n={6} each={-100} top={1330} />
						<div style={{position: 'absolute', left: 60, right: 60, top: 1450, textAlign: 'center', fontFamily: GEIST, fontSize: 56, fontWeight: 800, color: C.green, ...show(t, l11.end - 0.2, 1e9)}}>
							40 % de réussite, et dans le vert
						</div>
					</div>
				) : null}

				{/* ---------- S5: what matters ---------- */}
				{t >= S.s5 - 0.1 && t < S.s6 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s5, S.s6)}}>
						<Recap t={t} at={rec1} top={900} good={false} title="7 sur 10, ratio 1 : 0,2" sub="gagne souvent, gagne peu" value="−160 $" />
						<Recap t={t} at={rec2} top={1090} good title="4 sur 10, ratio 1 : 2" sub="gagne moins souvent, gagne plus" value="+200 $" />
						<div style={{position: 'absolute', left: 60, right: 60, top: 1300, display: 'flex', justifyContent: 'center', ...show(t, W('l13', 'raison') - 0.1, 1e9)}}>
							<div style={{background: C.pill, color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 46, padding: '20px 40px', borderRadius: 22}}>
								Vise au moins 2× ton risque
							</div>
						</div>
					</div>
				) : null}

				{/* ---------- S6: CTA (fixed for the series) ---------- */}
				<FormationCTA t={t} start={S.s6} end={S.end} tapT={W('cta', 'bio')} />

				{/* pill on the seam */}
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
					<Pill
						t={t}
						items={[
							{a: -1, b: S.s1, text: 'GAGNER SOUVENT… ET PERDRE ?'},
							{a: S.s1, b: S.s2, text: 'LE TRADE DE NINO'},
							{a: S.s2, b: S.s3, text: '7 GAGNANTS, 3 PERDANTS'},
							{a: S.s3, b: S.s4, text: 'RISQUE 1, VISE 2'},
							{a: S.s4, b: S.s5, text: '4 GAGNANTS SUR 10 = +200 $'},
							{a: S.s5, b: S.s6, text: 'CE QUI COMPTE'},
							{a: S.s6, b: S.end, text: CTA_PILL},
						]}
					/>
				</div>

				<Disclaimer />
			</div>
		</div>
	);
};

