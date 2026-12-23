// MODÈLE DE CODE (pas un épisode) : à copier dans video/src/episode/ puis à réécrire pour le thème du jour.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {L, W, DURATION} from '../data/time';
import {C, E, ci, show, fmt, Pill, Card} from '../ui/kit';
import {Bar, Headline, Notice, Recap, Row, Rule, Stamp} from '../ui/blocks';
import {END} from '../scene/camera';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {B} from './beats';

const usd = (v: number) => fmt(Math.round(v)) + '\u00a0$';
const pulse = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.18);
const Sec: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => (t < a - 0.1 || t >= b ? null : <div style={{position: 'absolute', inset: 0, ...show(t, a, b)}}>{children}</div>);

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const s1 = L('l02').start - 0.15, s2 = L('l05').start - 0.1, s3 = L('l08').start - 0.1, s4 = L('l10').start, s5 = L('l13').start, s6 = END, end = DURATION + 1;
	const g = ci(t, B.gauge, W('l01', 'compte'), 0, 10, E.out);
	const risk = ci(t, B.risk, B.risk + 0.7, 0, 200, E.out);
	const size = ci(t, B.r3, B.r3 + 0.5, 0, 0.1, E.out);
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				<Sec t={t} a={-1} b={s1}>
					<Card who="nino" title="Compte : 2 000 $" sub="Dernier trade : EUR/USD" value={fmt(g) + '\u00a0%'} valueColor={g > 2 ? C.red : C.text} label="RISQUÉ" style={{}} />
					<Bar t={t} at={-1} top={1070} label="CE QU'IL RISQUE" value={usd(g * 20)} w={g / 10} color={C.red} valueColor={C.redText} />
					<Bar t={t} at={0.9} top={1270} label="LA RÈGLE : 1 % MAXIMUM" value="20 $" w={0.1} color={C.green} valueColor={C.greenText} />
				</Sec>
				<Sec t={t} a={s1} b={s2}>
					<Card who="nino" title="Taille choisie" sub="« C'est rond, c'est propre »" value="1 lot" valueColor={C.text} label="TAILLE" style={{}} />
					<Headline t={t} at={B.lot - 0.4} top={1100} size={150}>1 lot</Headline>
					<Headline t={t} at={B.ask} top={1290} size={96}><span style={{color: C.redText}}>= combien de{'\u00a0'}${'\u00a0'}?</span></Headline>
				</Sec>
				<Sec t={t} a={s2} b={s3}>
					<Card who="sacha" title="EUR/USD · 1 lot" sub="Stop à 20 pips" value={t >= B.risk ? usd(risk) : '?'} valueColor={t >= B.risk ? C.red : C.muted} label="RISQUE" style={{}} pulse={pulse(t, B.risk + 0.7)} />
					{/* the two lines leave when the stamp lands: a stamp never covers a text */}
					<Sec t={t} a={s2} b={B.stamp}>
						<Row t={t} at={s2 + 0.1} top={1060} label="1 lot, 1 pip" value={t >= B.pipVal ? '10 $' : '?'} pulse={pulse(t, B.pipVal + 0.1)} />
						<Row t={t} at={B.stop} top={1190} label="Distance du stop" value="20 pips" />
					</Sec>
					<Row t={t} at={B.risk} top={1320} label="20 pips × 10 $" value={usd(risk)} strong />
					<Stamp t={t} at={B.stamp} top={1130} text="10 % DU COMPTE" />
				</Sec>
				<Sec t={t} a={s3} b={s4}>
					<Card who="sacha" title="La bonne taille" sub="Compte : 2 000 $" value={size > 0 ? fmt(size, 1) + ' lot' : '?'} valueColor={size > 0 ? C.greenText : C.muted} label="TAILLE" style={{}} pulse={pulse(t, B.r3 + 0.5)} />
					<Row t={t} at={s3 + 0.15} top={1060} label="Risque : 1 %" value={t >= B.r1 ? '20 $' : '?'} color={C.redText} pulse={pulse(t, B.r1 + 0.1)} />
					<Row t={t} at={B.r2} top={1190} label="Stop : 20 pips × 10 $" value="200 $" />
					<Row t={t} at={B.r3} top={1320} label="20 $ ÷ 200 $" value={fmt(size, 1) + ' lot'} strong />
				</Sec>
				<Sec t={t} a={s4} b={s5}>
					<Card who="sacha" title="Le stop change ?" sub="On recalcule la taille" value="20 $" valueColor={C.red} label="RISQUE" style={{}} />
					<Recap t={t} at={B.c1} top={1056} good title="Stop 20 pips" sub="taille 0,1 lot" value="−20 $" />
					<Recap t={t} at={B.c2} top={1232} good title="Stop 40 pips" sub="taille 0,05 lot" value="−20 $" />
					<Headline t={t} at={B.rule} top={1412} size={46}>La taille change. <span style={{color: C.greenText}}>Pas le risque.</span></Headline>
				</Sec>
				<Sec t={t} a={s5} b={s6}>
					<Recap t={t} at={B.k1} top={900} good={false} title="1 lot « c'est rond »" sub="stop 20 pips" value="−200 $" />
					<Headline t={t} at={B.k1 + 0.4} end={B.k2} top={1130} size={84}>On ne choisit pas la taille…</Headline>
					<Recap t={t} at={B.k2} top={1086} good title="0,1 lot calculé" sub="stop 20 pips" value="−20 $" />
					<Rule t={t} at={B.k2 + 0.35} top={1286}>Taille = risque ÷ stop</Rule>
				</Sec>
				<FormationCTA t={t} start={s6} end={end} tapT={W('cta', 'bio')} />
				<Pill t={t} items={[{a: -1, b: s1, text: '10 % DU COMPTE ?'}, {a: s1, b: s2, text: '1 LOT = COMBIEN ?'}, {a: s2, b: s3, text: '1 LOT = 10 $ PAR PIP'}, {a: s3, b: s4, text: 'CALCULE TA TAILLE'}, {a: s4, b: s5, text: 'STOP PLUS LOIN = PLUS PETIT'}, {a: s5, b: s6, text: 'LA RÈGLE'}, {a: s6, b: end, text: CTA_PILL}]} />
				<Notice />
			</div>
		</div>
	);
};
