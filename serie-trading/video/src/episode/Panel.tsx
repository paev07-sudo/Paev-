// Episode 004 — calculer sa taille de position. Bottom app panel, timed on the dialogue.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {L, W, DURATION} from '../data/time';
import {C, E, GEIST, ci, show, fmt, Pill, Card} from '../ui/kit';
import {CTA_PILL, Disclaimer, FormationCTA} from '../ui/cta';

// ---------------- section clock ----------------
const sections = () => {
	const s1 = L('l02').start - 0.3;
	const s2 = L('l05').start - 0.3;
	const s3 = L('l08').start - 0.3;
	const s4 = L('l10').start;
	const s5 = L('l13').start + 0.05;
	const s6 = L('cta').start - 0.3;
	return {s0: 0, s1, s2, s3, s4, s5, s6, end: DURATION + 1};
};

const usd = (v: number) => fmt(Math.round(v)) + '\u00a0$';
const pulseAt = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.18);
const LEFT = 60;
const RIGHT = 900; // keep content clear of the TikTok buttons

// ---------------- pip ruler: stop distance in pips ----------------
const PipRuler: React.FC<{top: number; pips: number; max?: number; o?: number}> = ({top, pips, max = 40, o = 1}) => {
	const w = RIGHT - LEFT;
	const k = w / max;
	return (
		<div style={{position: 'absolute', left: LEFT, top, width: w, fontFamily: GEIST, opacity: o}}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
				<span style={{fontSize: 30, fontWeight: 700, color: C.muted, letterSpacing: '0.05em'}}>DISTANCE DU STOP</span>
				<span style={{fontSize: 50, fontWeight: 800, color: C.red, fontVariantNumeric: 'tabular-nums'}}>{Math.round(pips)} pips</span>
			</div>
			<div style={{position: 'relative', height: 56, borderRadius: 14, background: '#E7E2D8', overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: pips * k, background: C.red, opacity: 0.85}} />
				{[...Array(max + 1)].map((_, i) => (
					<div key={i} style={{position: 'absolute', left: i * k - 1.5, bottom: 0, width: 3, height: i % 10 === 0 ? 56 : i % 5 === 0 ? 30 : 16, background: 'rgba(36,23,15,0.35)'}} />
				))}
			</div>
		</div>
	);
};

// ---------------- horizontal money bar ----------------
const Bar: React.FC<{top: number; label: string; value: string; w: number; color: string; valueColor?: string; o?: number}> = ({top, label, value, w, color, valueColor = C.text, o = 1}) => (
	<div style={{position: 'absolute', left: LEFT, top, width: RIGHT - LEFT, fontFamily: GEIST, opacity: o}}>
		<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
			<span style={{fontSize: 30, fontWeight: 700, color: C.muted, letterSpacing: '0.05em'}}>{label}</span>
			<span style={{fontSize: 50, fontWeight: 800, color: valueColor, fontVariantNumeric: 'tabular-nums'}}>{value}</span>
		</div>
		<div style={{height: 46, borderRadius: 14, background: '#E7E2D8', overflow: 'hidden'}}>
			<div style={{height: '100%', width: `${Math.max(0, Math.min(1, w)) * 100}%`, background: color, borderRadius: 14}} />
		</div>
	</div>
);

// ---------------- stamp ----------------
const Stamp: React.FC<{t: number; at: number; top: number; text: string; color: string}> = ({t, at, top, text, color}) =>
	t >= at - 0.05 ? (
		<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					border: `7px solid ${color}`,
					color,
					background: 'rgba(255,255,255,0.94)',
					borderRadius: 22,
					padding: '6px 30px',
					fontFamily: GEIST,
					fontWeight: 800,
					fontSize: 60,
					rotate: '-5deg',
					scale: `${ci(t, at - 0.05, at + 0.2, 1.8, 1, E.snap)}`,
					opacity: ci(t, at - 0.05, at + 0.1, 0, 1),
				}}
			>
				{text}
			</div>
		</div>
	) : null;

// ---------------- one calculator row ----------------
const Row: React.FC<{t: number; at: number; top: number; label: string; value: string; color?: string; strong?: boolean; pulse?: number}> = ({t, at, top, label, value, color = C.text, strong, pulse = 0}) => (
	<div
		style={{
			position: 'absolute',
			left: LEFT,
			width: RIGHT - LEFT,
			top,
			height: 104,
			background: strong ? C.pill : C.card,
			borderRadius: 24,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			padding: '0 34px',
			fontFamily: GEIST,
			boxShadow: '0 8px 24px rgba(40,30,20,0.08)',
			...show(t, at, 1e9),
		}}
	>
		<span style={{fontSize: 38, fontWeight: 700, color: strong ? '#fff' : C.text}}>{label}</span>
		<span style={{fontSize: 54, fontWeight: 800, color: strong ? C.capActive : color, fontVariantNumeric: 'tabular-nums', scale: `${1 + pulse * 0.08}`}}>{value}</span>
	</div>
);

// ---------------- recap row ----------------
const Recap: React.FC<{t: number; at: number; top: number; good: boolean; title: string; sub: string; value: string}> = ({t, at, top, good, title, sub, value}) => (
	<div
		style={{
			position: 'absolute',
			left: LEFT,
			width: RIGHT - LEFT,
			top,
			height: 150,
			background: C.card,
			borderRadius: 28,
			border: `5px solid ${good ? C.green : C.red}`,
			display: 'flex',
			alignItems: 'center',
			padding: '0 30px',
			gap: 24,
			fontFamily: GEIST,
			boxShadow: '0 10px 30px rgba(40,30,20,0.10)',
			...show(t, at, 1e9),
		}}
	>
		<div style={{width: 72, height: 72, borderRadius: 36, background: good ? C.green : C.red, color: '#fff', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
			{good ? '✓' : '✕'}
		</div>
		<div style={{flex: 1, minWidth: 0}}>
			<div style={{fontSize: 38, fontWeight: 800, color: C.text}}>{title}</div>
			<div style={{fontSize: 28, fontWeight: 500, color: C.muted, marginTop: 4}}>{sub}</div>
		</div>
		<div style={{fontSize: 56, fontWeight: 800, color: good ? C.green : C.red, whiteSpace: 'nowrap'}}>{value}</div>
	</div>
);

// ---------------- the panel ----------------
export const Panel: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const S = sections();

	// S0: risk gauge climbs to 10 %
	const g0 = ci(t, 0.3, W('l01', 'savoir'), 0, 10, E.out);

	// S1: "1 lot" chip, then "= ? $"
	const chip = ci(t, W('l02', 'lot') - 0.1, W('l02', 'lot') + 0.3, 0, 1, E.back);
	const qAt = W('l03', 'combien') - 0.1;

	// S2: 10 $ per pip, 20 pips -> 200 $
	const pipAt = W('l05', 'pip') - 0.2;
	const pips = ci(t, W('l06', 'stop') - 0.1, W('l06', 'stop') + 0.7, 0, 20, E.out);
	const riskAt = W('l06', 'fait') - 0.1;
	const risk2 = ci(t, riskAt, riskAt + 0.8, 0, 200, E.out);
	const stampAt = W('l07', 'mais') - 0.1;

	// S3: calculator
	const rRisk = W('l08', 'risques') - 0.1;
	const rStop = W('l09', 'divisé') - 0.1;
	const rSize = W('l09', '0,1') - 0.25;
	const size = ci(t, rSize, rSize + 0.6, 0, 0.1, E.out);

	// S4: farther stop, smaller size, same risk
	const row2 = W('l11', 'alors') - 0.15;
	const same = W('l11', 'reste') - 0.1;
	const rule = W('l12', 'taille') - 0.15;

	// S5 recap
	const rec1 = S.s5 + 0.1;
	const rec2 = W('l13', 'calcule') - 0.1;

	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{/* ---------- S0: hook ---------- */}
				{t < S.s1 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, -1, S.s1)}}>
						<Card who="nino" title="Nino · compte de 2 000 $" sub="Dernier trade : EUR/USD" value={fmt(g0) + '\u00a0%'} valueColor={g0 > 2 ? C.red : C.text} label="RISQUÉ" style={{}} pulse={pulseAt(t, W('l01', 'savoir'))} />
						<Bar top={1090} label="RISQUE DE CE TRADE" value={usd(g0 * 20)} w={g0 / 10} color={C.red} valueColor={C.red} />
						<Bar top={1230} label="LA RÈGLE : 1 % MAXIMUM" value="20 $" w={0.1} color={C.green} o={ci(t, 1.2, 1.6, 0, 1)} />
					</div>
				) : null}

				{/* ---------- S1: 1 lot ---------- */}
				{t >= S.s1 - 0.1 && t < S.s2 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s1, S.s2)}}>
						<Card who="nino" title="Nino · taille choisie" sub="« C'est rond, c'est propre »" value="1 lot" valueColor={C.text} label="TAILLE" style={{}} />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1090, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, fontFamily: GEIST}}>
							<div style={{background: C.pill, color: C.capActive, fontSize: 110, fontWeight: 800, padding: '18px 54px', borderRadius: 40, scale: `${0.6 + 0.4 * chip}`, opacity: chip}}>1 LOT</div>
							<div style={{fontSize: 110, fontWeight: 800, color: C.red, ...show(t, qAt, 1e9)}}>= ? $</div>
						</div>
					</div>
				) : null}

				{/* ---------- S2: what a lot is worth ---------- */}
				{t >= S.s2 - 0.1 && t < S.s3 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s2, S.s3)}}>
						<Card who="sacha" title="EUR/USD · 1 lot" sub="1 pip = 10 $" value={risk2 > 0 ? usd(risk2) : '—'} valueColor={risk2 > 0 ? C.red : C.muted} label="RISQUE" style={{}} pulse={pulseAt(t, riskAt + 0.8)} />
						<Row t={t} at={pipAt} top={1060} label="1 lot, 1 pip" value="10 $" />
						<PipRuler top={1190} pips={pips} o={ci(t, W('l06', 'stop') - 0.3, W('l06', 'stop'), 0, 1)} />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1340, textAlign: 'center', fontFamily: GEIST, fontSize: 56, fontWeight: 700, color: C.text, ...show(t, riskAt, 1e9)}}>
							20 pips × 10 $ = <span style={{color: C.red, fontWeight: 800}}>{usd(risk2)}</span>
						</div>
						<Stamp t={t} at={stampAt} top={1420} text="10 % DU COMPTE" color={C.red} />
					</div>
				) : null}

				{/* ---------- S3: the calculator ---------- */}
				{t >= S.s3 - 0.1 && t < S.s4 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s3, S.s4)}}>
						<Card who="sacha" title="La bonne taille" sub="Compte de 2 000 $ · stop 20 pips" value={size > 0 ? fmt(size, 2).replace(/0$/, '') + ' lot' : '—'} valueColor={size > 0 ? C.green : C.muted} label="TAILLE" style={{}} pulse={pulseAt(t, rSize + 0.6)} />
						<Row t={t} at={rRisk} top={1056} label="Risque : 1 %" value="20 $" color={C.red} />
						<Row t={t} at={rStop} top={1170} label="Stop : 20 pips × 10 $" value="200 $" />
						<Row t={t} at={rSize} top={1284} label="20 $ ÷ 200 $" value={fmt(size, 2).replace(/0$/, '') + ' lot'} strong />
					</div>
				) : null}

				{/* ---------- S4: farther stop ---------- */}
				{t >= S.s4 - 0.1 && t < S.s5 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s4, S.s5)}}>
						<Card who="sacha" title="Le stop change ?" sub="On recalcule la taille" value="20 $" valueColor={C.red} label="RISQUE" style={{}} pulse={pulseAt(t, same + 0.2)} />
						<Recap t={t} at={S.s4 + 0.2} top={1060} good title="Stop 20 pips" sub="taille 0,1 lot" value="−20 $" />
						<Recap t={t} at={row2} top={1230} good title="Stop 40 pips" sub="taille 0,05 lot" value="−20 $" />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1410, textAlign: 'center', fontFamily: GEIST, fontSize: 52, fontWeight: 800, color: C.text, ...show(t, rule, 1e9)}}>
							La taille change. <span style={{color: C.green}}>Le risque, jamais.</span>
						</div>
					</div>
				) : null}

				{/* ---------- S5: recap ---------- */}
				{t >= S.s5 - 0.1 && t < S.s6 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s5, S.s6)}}>
						<Recap t={t} at={rec1} top={900} good={false} title="1 lot « c'est rond »" sub="stop 20 pips" value="−200 $" />
						<Recap t={t} at={rec2} top={1090} good title="0,1 lot calculé" sub="stop 20 pips" value="−20 $" />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1300, display: 'flex', justifyContent: 'center', ...show(t, rec2 + 0.3, 1e9)}}>
							<div style={{background: C.pill, color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 44, padding: '20px 36px', borderRadius: 22}}>
								Taille = risque ÷ distance du stop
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
							{a: -1, b: S.s1, text: '10 % DU COMPTE ?'},
							{a: S.s1, b: S.s2, text: '1 LOT = COMBIEN ?'},
							{a: S.s2, b: S.s3, text: '1 LOT = 10 $ PAR PIP'},
							{a: S.s3, b: S.s4, text: 'CALCULE TA TAILLE'},
							{a: S.s4, b: S.s5, text: 'STOP PLUS LOIN = PLUS PETIT'},
							{a: S.s5, b: S.s6, text: 'LA RÈGLE'},
							{a: S.s6, b: S.end, text: CTA_PILL},
						]}
					/>
				</div>

				<Disclaimer />
			</div>
		</div>
	);
};
