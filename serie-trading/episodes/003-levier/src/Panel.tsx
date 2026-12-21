// Episode 003 — le levier expliqué simplement. Bottom app panel, timed on the dialogue.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {L, W, DURATION} from '../data/time';
import {C, E, GEIST, ci, show, fmt, Pill, Card} from '../ui/kit';
import {CTA_PILL, Disclaimer, FormationCTA} from '../ui/cta';

// ---------------- section clock ----------------
const sections = () => {
	const s1 = L('l04').start - 0.3;
	const s2 = L('l07').start - 0.3;
	const s3 = L('l09').start - 0.3;
	const s4 = L('l13').start - 0.3;
	const s5 = L('cta').start - 0.3;
	return {s0: 0, s1, s2, s3, s4, s5, end: DURATION + 1};
};

const usd = (v: number, sign = false) => (sign && v > 0 ? '+' : '') + fmt(Math.round(v)) + '\u00a0$';
const pulseAt = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.18);
const LEFT = 60;
const RIGHT = 900; // keep content clear of the TikTok buttons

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

// ---------------- leverage slider (×1 … ×100) ----------------
const Lever: React.FC<{top: number; v: number; o?: number; pulse?: number; none?: number}> = ({top, v, o = 1, pulse = 0, none = 0}) => {
	const p = (v - 1) / 99;
	const col = v > 30 ? C.red : v > 5 ? C.amber : C.green;
	return (
		<div style={{position: 'absolute', left: LEFT, top, width: RIGHT - LEFT, fontFamily: GEIST, opacity: o}}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14}}>
				<span style={{fontSize: 30, fontWeight: 700, color: C.muted, letterSpacing: '0.05em'}}>LEVIER</span>
				<span style={{fontSize: 56, fontWeight: 800, color: none > 0.5 ? C.green : col, scale: `${1 + pulse * 0.1}`}}>{none > 0.5 ? 'AUCUN' : '×\u202f' + Math.round(v)}</span>
			</div>
			<div style={{position: 'relative', height: 20, borderRadius: 10, background: 'linear-gradient(90deg,#1FA971,#F2B632 30%,#E0433A)'}}>
				<div style={{position: 'absolute', top: -14, left: `calc(${p * 100}% - 24px)`, width: 48, height: 48, borderRadius: 24, background: '#fff', border: `6px solid ${C.ink}`}} />
			</div>
			<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 18, fontSize: 26, fontWeight: 600, color: C.muted}}>
				<span>×1</span>
				<span>×100</span>
			</div>
		</div>
	);
};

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

	// S0: 1 000 $ becomes a 100 000 $ position
	const grow = ci(t, W('l01', 'jouer') - 0.2, W('l01', 'jouer') + 0.9, 0.01, 1, E.inOut);
	const posVal = ci(t, W('l01', 'jouer') - 0.2, W('l01', 'jouer') + 0.9, 1000, 100000, E.inOut);
	const lev0 = ci(t, L('l02').start, W('l02', 'comme'), 1, 100, E.out);
	const levShow = ci(t, L('l02').start - 0.2, L('l02').start + 0.2, 0, 1);

	// S1: the market drops 1 %
	const lossAt = W('l05', 'fait');
	const loss = ci(t, lossAt, lossAt + 0.8, 0, -1000, E.out);
	const acct = 1000 + loss;
	const drop = ci(t, W('l04', 'baisse') - 0.1, W('l04', 'baisse') + 0.5, 0, 1, E.back);

	// S2: leverage multiplies both ways
	const g2 = W('l07', 'gains') - 0.15;
	const p2 = W('l07', 'pertes') - 0.15;

	// S3: position size calculator
	const rRisk = W('l10', 'risques') - 0.1;
	const rStop = W('l11', 'stop') - 0.1;
	const rSize = W('l11', 'position') - 0.1;
	const size = ci(t, rSize, rSize + 0.8, 0, 500, E.out);
	const noneAt = W('l12', 'besoin');

	// S4 recap
	const rec1 = S.s4 + 0.1;
	const rec2 = W('l13', 'taille') - 0.1;

	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{/* ---------- S0: hook ---------- */}
				{t < S.s1 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, -1, S.s1)}}>
						<Card who="bertrand" title="Bertrand · son compte" sub="Levier choisi : le maximum" value={usd(1000)} valueColor={C.text} label="COMPTE" style={{}} />
						<Bar top={1080} label="SON ARGENT" value={usd(1000)} w={0.01} color={C.green} />
						<Bar top={1210} label="CE QU'IL JOUE" value={usd(posVal)} w={grow} color={C.red} valueColor={grow > 0.5 ? C.red : C.text} />
						<Lever top={1350} v={lev0} o={levShow} pulse={pulseAt(t, W('l02', 'comme'))} />
					</div>
				) : null}

				{/* ---------- S1: -1 % ---------- */}
				{t >= S.s1 - 0.1 && t < S.s2 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s1, S.s2)}}>
						<Card who="bertrand" title="Le marché : −1 %" sub="Position de 100 000 $" value={usd(acct)} valueColor={acct < 500 ? C.red : C.text} label="COMPTE" style={{}} pulse={pulseAt(t, lossAt + 0.8)} />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1070, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, fontFamily: GEIST}}>
							<svg width={90} height={170} viewBox="0 0 90 170" style={{scale: `${0.4 + 0.6 * drop}`, opacity: drop}}>
								<line x1={45} x2={45} y1={4} y2={166} stroke={C.ink} strokeWidth={6} />
								<rect x={12} y={30} width={66} height={110} rx={8} fill={C.red} stroke={C.ink} strokeWidth={6} />
							</svg>
							<span style={{fontSize: 120, fontWeight: 800, color: C.red, opacity: drop}}>−1 %</span>
						</div>
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1270, textAlign: 'center', fontFamily: GEIST, fontSize: 56, fontWeight: 700, color: C.text, ...show(t, W('l05', 'sur') - 0.1, 1e9)}}>
							100 000 $ × 1 % = <span style={{color: C.red, fontWeight: 800}}>{usd(loss)}</span>
						</div>
						<Bar top={1370} label="SON COMPTE" value={usd(acct)} w={acct / 1000} color={C.green} valueColor={acct < 500 ? C.red : C.text} o={ci(t, lossAt - 0.3, lossAt, 0, 1)} />
						<Stamp t={t} at={W('l06', 'tout')} top={1392} text="COMPTE : 0 $" color={C.red} />
					</div>
				) : null}

				{/* ---------- S2: both ways ---------- */}
				{t >= S.s2 - 0.1 && t < S.s3 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s2, S.s3)}}>
						<Card who="sacha" title="Le levier multiplie tout" sub="Position 100 fois ton compte" value="×100" valueColor={C.red} label="LEVIER" style={{}} />
						<Row t={t} at={g2} top={1090} label="Marché +1 %" value="+1 000 $" color={C.green} pulse={pulseAt(t, g2 + 0.3)} />
						<Row t={t} at={p2} top={1220} label="Marché −1 %" value="−1 000 $" color={C.red} pulse={pulseAt(t, p2 + 0.3)} />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1370, textAlign: 'center', fontFamily: GEIST, fontSize: 50, fontWeight: 800, color: C.text, ...show(t, p2 + 0.4, 1e9)}}>
							Une petite baisse = <span style={{color: C.red}}>tout ton compte</span>
						</div>
					</div>
				) : null}

				{/* ---------- S3: the calculator ---------- */}
				{t >= S.s3 - 0.1 && t < S.s4 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s3, S.s4)}}>
						<Card who="sacha" title="La taille de position" sub="Compte de 1 000 $" value={size > 0 ? usd(size) : '—'} valueColor={size > 0 ? C.green : C.muted} label="TAILLE" style={{}} pulse={pulseAt(t, rSize + 0.8)} />
						{t < rRisk + 0.1 ? (
							<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1110, textAlign: 'center', fontFamily: GEIST, ...show(t, W('l09', 'compte') - 0.1, rRisk + 0.1)}}>
								<div style={{fontSize: 40, fontWeight: 700, color: C.muted}}>Ce qui compte, ce n'est pas le levier.</div>
								<div style={{fontSize: 92, fontWeight: 800, color: C.text, marginTop: 14}}>
									C'est la <span style={{color: C.green}}>taille</span>.
								</div>
							</div>
						) : null}
						<Row t={t} at={rRisk} top={1056} label="Risque : 1 %" value="10 $" color={C.red} />
						<Row t={t} at={rStop} top={1170} label="Stop à" value="2 %" />
						<Row t={t} at={rSize} top={1284} label="10 $ ÷ 2 %" value={usd(size)} strong />
						<Row t={t} at={noneAt - 0.3} top={1398} label="Levier nécessaire" value={t > noneAt + 0.1 ? 'AUCUN' : '…'} color={C.green} pulse={pulseAt(t, noneAt + 0.3)} />
					</div>
				) : null}

				{/* ---------- S4: recap ---------- */}
				{t >= S.s4 - 0.1 && t < S.s5 ? (
					<div style={{position: 'absolute', inset: 0, ...show(t, S.s4, S.s5)}}>
						<Recap t={t} at={rec1} top={900} good={false} title="Levier 100, au feeling" sub="−1 % sur le marché" value="−1 000 $" />
						<Recap t={t} at={rec2} top={1090} good title="Taille calculée" sub="stop touché, perte prévue" value="−10 $" />
						<div style={{position: 'absolute', left: LEFT, width: RIGHT - LEFT, top: 1300, display: 'flex', justifyContent: 'center', ...show(t, W('l13', 'levier') - 0.1, 1e9)}}>
							<div style={{background: C.pill, color: '#fff', fontFamily: GEIST, fontWeight: 800, fontSize: 44, padding: '20px 36px', borderRadius: 22}}>
								On calcule la taille, pas le levier
							</div>
						</div>
					</div>
				) : null}

				{/* ---------- S5: CTA (fixed for the series) ---------- */}
				<FormationCTA t={t} start={S.s5} end={S.end} tapT={W('cta', 'bio')} />

				{/* pill on the seam */}
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
					<Pill
						t={t}
						items={[
							{a: -1, b: S.s1, text: '1 000 $ → 100 000 $ ?'},
							{a: S.s1, b: S.s2, text: 'LE MARCHÉ BAISSE DE 1 %'},
							{a: S.s2, b: S.s3, text: 'LE LEVIER MULTIPLIE TOUT'},
							{a: S.s3, b: S.s4, text: 'CALCULE TA TAILLE'},
							{a: S.s4, b: S.s5, text: 'LA RÈGLE'},
							{a: S.s5, b: S.end, text: CTA_PILL},
						]}
					/>
				</div>

				<Disclaimer />
			</div>
		</div>
	);
};
