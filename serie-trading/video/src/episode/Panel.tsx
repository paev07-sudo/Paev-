// Episode 005 — le FOMO. One live chart from start to end: Nino runs after a giant green candle, Sacha rewinds,
// and the same market is played again with the right method.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, L, W} from '../data/time';
import {blinkAt, hash} from '../rig/anim';
import {Emo} from '../rig/Character';
import {C, E, GEIST, Pill, SAFE, ci, fmt, reveal, show} from '../ui/kit';
import {Headline, Notice, Row} from '../ui/blocks';
import {Big, BigButton, Candles, Face, Finger, Grid, Level, Plot, Rewind, Rider, Say, Tag, View, pop, priceOf, project, viewBetween} from '../ui/live';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {DATA, GHOST} from './series';
import {B} from './beats';

const NB = '\u00a0';
const GIANT = 9;
const HOOK: View = {i0: 5, i1: 12, p0: 46.3, p1: 62.4}; // close on the giant candle
const STORY: View = {i0: 1.5, i1: 20, p0: 45.6, p1: 66}; // the whole move
const AWAY: View = {i0: 1.5, i1: 20, p0: 47.4, p1: 76}; // the price leaves for good
const pulse = (t: number, at: number, d = 0.2) => Math.max(0, 1 - Math.abs(t - at) / d);
const between = (t: number, a: number, b: number) => t >= a && t < b;

// How many candles exist at time t. Same market for Nino and for Sacha.
const shownAt = (t: number) => {
	if (t < B.top + 0.1) return GIANT + reveal(t, [[-0.25, 0.3], [0.5, 0.62], [0.95, 0.68], [B.top - 0.3, 0.95], [B.top, 1]]);
	if (t < B.gone) return reveal(t, [[B.fall, GIANT + 1], [B.loss, 14]]);
	if (t < B.rew) return reveal(t, [[B.gone, 14], [B.rew - 0.1, 18]]);
	if (t < B.back) return reveal(t, [[B.rew + 0.05, 18], [B.rewEnd - 0.1, GIANT + 1]]);
	return reveal(t, [[B.back, GIANT + 1], [B.hold + 0.1, 14], [B.enter, 14], [B.enter + 1.1, 14.4]]);
};

const viewAt = (t: number): View => {
	const a = viewBetween(HOOK, STORY, ci(t, B.zoom, B.zoom + 0.6, 0, 1, E.inOut));
	return t < B.ghost ? a : viewBetween(a, AWAY, ci(t, B.ghost, B.ghost + 0.5, 0, 1, E.inOut));
};

// Nino's friends (fictional). They bought before him: they write to him, then they sell to him.
const FRIENDS = [C.blue, C.greenText, '#B8441F'];
const Friend: React.FC<{color: string; size: number; style?: React.CSSProperties}> = ({color, size, style}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: color, border: '4px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...style}}>
		<svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="#fff">
			<circle cx={12} cy={8} r={5} />
			<path d="M2,24 a10,9 0 0 1 20,0 Z" />
		</svg>
	</div>
);

// One message per beat of "Tout le monde gagne, sauf moi".
const Messages: React.FC<{t: number}> = ({t}) => (
	<>
		{[
			{at: B.msgs, text: 'Ça monte !!'},
			{at: W('l02', 'gagne') - 0.1, text: 'J’en ai pris !'},
			{at: W('l02', 'sauf') - 0.05, text: 'Et toi ??'},
		].map((m, i) => {
			const p = pop(t, m.at, B.btn - 0.01); // gone before the button lands in the same place
			return (
				<div key={i} style={{position: 'absolute', left: SAFE.left, top: 924 + i * 122, display: 'flex', alignItems: 'center', gap: 14, fontFamily: GEIST, opacity: p.opacity, scale: `${p.scale}`, transformOrigin: '0% 100%'}}>
					<Friend color={FRIENDS[i]} size={76} />
					<div style={{background: C.card, borderRadius: '30px 30px 30px 8px', padding: '20px 30px', fontSize: 48, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(40,30,20,0.14)'}}>{m.text}</div>
				</div>
			);
		})}
	</>
);

// F.O.M.O., letter by letter, each with its word, then the meaning in French.
const Definition: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) =>
	between(t, a - 0.1, b) ? (
		<div style={{position: 'absolute', left: SAFE.left, width: SAFE.width, top: 936, height: 470, borderRadius: 40, background: C.pill, fontFamily: GEIST, color: '#fff', boxShadow: '0 18px 50px rgba(20,14,8,0.35)', ...show(t, a, b)}}>
			<div style={{display: 'flex', justifyContent: 'center', gap: 6, marginTop: 34}}>
				{['Fear', 'Of', 'Missing', 'Out'].map((w, i) => {
					const at = B.fomo - 0.08 + i * 0.07;
					return (
						<div key={i} style={{width: 188, textAlign: 'center', opacity: ci(t, at, at + 0.12, 0, 1), translate: `0 ${ci(t, at, at + 0.32, -70, 0, E.back)}px`}}>
							<div style={{fontSize: 196, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em'}}>{w[0]}</div>
							<div style={{fontSize: 38, fontWeight: 600, color: '#CFC8BB', marginTop: 4, opacity: ci(t, at + 0.25, at + 0.5, 0, 1)}}>{w}</div>
						</div>
					);
				})}
			</div>
			<div style={{textAlign: 'center', fontSize: 84, fontWeight: 800, letterSpacing: '-0.02em', color: C.capActive, marginTop: 22, opacity: ci(t, B.fear, B.fear + 0.12, 0, 1), scale: `${ci(t, B.fear, B.fear + 0.3, 0.8, 1, E.back)}`}}>la peur de rater</div>
		</div>
	) : null;

// Same trap, other shop: the notification that catches Bertrand.
const Sale: React.FC<{t: number}> = ({t}) => {
	const a = B.notif;
	if (t < a) return null;
	const grow = ci(t, a, a + 0.34, 0.86, 1, E.back); // it grows in place: sliding up from below would cover the legal mention
	const left = Math.max(0, 119 - Math.floor(t - a));
	const taps = [0, 0.22, 0.42, 0.62].map((d) => B.grab + d);
	const n = taps.filter((x) => t >= x).length;
	const buzz = between(t, a + 0.2, a + 0.72) ? Math.sin(t * 90) * 3 : 0;
	return (
		<>
			<div style={{position: 'absolute', left: SAFE.left, width: SAFE.width, boxSizing: 'border-box', top: 1112, height: 364, background: C.card, borderRadius: 40, boxShadow: '0 14px 40px rgba(40,30,20,0.18)', fontFamily: GEIST, opacity: ci(t, a, a + 0.12, 0, 1), translate: `${buzz}px 0px`, scale: `${grow}`, transformOrigin: '50% 0%'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 24, padding: '28px 32px 0'}}>
					<div style={{width: 112, height: 112, borderRadius: 28, background: '#8E2A3A', flexShrink: 0}}>
						<svg width={112} height={112} viewBox="0 0 112 112" fill="#fff">
							<path d="M44,20 H68 L62,38 H50 Z" />
							<path d="M50,42 H62 L72,80 L56,96 L40,80 Z" />
						</svg>
					</div>
					<div style={{flex: 1, whiteSpace: 'nowrap'}}>
						<div style={{fontSize: 34, fontWeight: 600, color: C.muted}}>Soldes flash</div>
						<div style={{fontSize: 58, fontWeight: 800, letterSpacing: '-0.02em', color: C.text}}>Cravates −50{NB}%</div>
					</div>
					<div style={{textAlign: 'right', whiteSpace: 'nowrap'}}>
						<div style={{fontSize: 30, fontWeight: 600, color: C.muted}}>Fin dans</div>
						<div style={{fontSize: 58, fontWeight: 800, color: C.redText, fontVariantNumeric: 'tabular-nums'}}>0{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
					</div>
				</div>
				<BigButton t={t} x={32} y={178} w={SAFE.width - 64} h={142} label="ACHETER" press={taps} done={`ACHETÉ ×${Math.max(1, n)}`} shift={ci(t, B.grab - 0.42, B.grab - 0.18, 0, -130)} size={68} beat={t < B.grab ? pulse((t * 2) % 1, 0.3, 0.3) : 0} />
			</div>
			{/* the hand comes from the side: from below it would cover the legal mention */}
			<Finger who="bertrand" angle={100} x={684 + ci(t, B.grab - 0.32, B.grab, 200, 0, E.out) + Math.max(0, ...taps.map((x) => pulse(t, x + 0.11, 0.1))) * 40} y={1364} opacity={ci(t, B.grab - 0.32, B.grab - 0.22, 0, 1)} />
		</>
	);
};

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const out = L('cta').start - 0.3;
	const v = viewAt(t);
	const {x, y} = project(v);
	const shown = shownAt(t);
	const alive = Math.sin(t * 9) * 0.07 + Math.sin(t * 14.3) * 0.05; // the market never stops ticking
	const price = priceOf(DATA, shown);
	const gx = x(GIANT + 0.5);

	// who is on the chart: Nino's face, first on the price, then on the ground, then on the line
	const riding = between(t, B.buy, B.exit);
	const fly = ci(t, B.buy + 0.05, B.buy + 0.42, 0, 1, E.inOut);
	const rideX = x(Math.max(GIANT + 1, shown)) + ci(t, B.zoom, B.zoom + 0.6, -4, 12);
	const rideY = y(price + alive);
	const faceNow: Emo = t < B.fall ? 'proud' : t < B.loss ? 'shock' : 'worried';
	const dim = ci(t, B.fomo - 0.35, B.fomo - 0.1, 1, 0) + ci(t, B.zoom - 0.05, B.zoom + 0.2, 0, 1); // gone behind the card: a candle sticking out below it looks like a smudge
	const chartOut = ci(t, B.rates - 0.12, B.rates + 0.05, 1, 0, E.exit);

	// second life: waiting on the line at 50
	const waitX = x(17);
	const jump = t < B.wait ? Math.max(0, Math.sin(ci(t, B.run, B.run + 0.62, 0, Math.PI, E.inOut))) : 0;
	const waitY = y(50) - 50 - jump * (y(50) - y(56.5));
	const waiting = between(t, B.fifty + 0.2, B.rates + 0.05);
	const say = t < B.wait ? '' : t < B.enter ? 'J’attends' : t < B.ghost ? 'J’entre' : 'J’attends…';
	const sayAt = t < B.enter ? B.wait : t < B.ghost ? B.enter : B.ghost;
	const waitFace: Emo = t < B.wait ? (jump > 0.05 ? 'tense' : 'listen') : t < B.enter ? 'neutral' : t < B.ghost ? 'happy' : 'worried';

	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < B.rates + 0.1 ? (
					<div style={{position: 'absolute', inset: 0, opacity: dim * chartOut, translate: between(t, B.rew, B.rewEnd) ? `${(hash(Math.floor(t * 15)) - 0.5) * 16}px 0` : undefined}}>
						<Plot>
							<Grid view={v} prices={[45, 50, 55, 60, 65, 70, 75]} />
							<Level view={v} price={50} k={ci(t, B.line, B.line + 0.45, 0, 1, E.inOut)} width={6 + pulse(t, B.hold + 0.12, 0.25) * 8} />
							<Level view={v} price={48} from={x(14.6)} k={t < B.ghost ? ci(t, B.stop, B.stop + 0.3, 0, 1) : 0} color={C.red} width={6} dash="18 12" />
							<Candles data={DATA} shown={Math.min(shown, GIANT + 1)} view={v} />
							<Candles data={DATA} from={GIANT + 1} shown={shown} view={v} opacity={t < B.ghost ? 1 : ci(t, B.ghost, B.ghost + 0.18, 1, 0)} />
							{t >= B.ghost ? <Candles data={GHOST} from={GIANT + 1} shown={GIANT + 1 + ci(t, B.ghost + 0.5, B.rates - 0.15, 0, 6, E.inOut)} view={v} ghost /> : null}
						</Plot>

						{/* live price at the top of the candle, until Nino takes its place */}
						{t < B.buy + 0.3 ? <Tag x={gx + 46} y={y(price + alive)} text={(t < B.top ? fmt(price, 1) : '60') + NB + '$'} bg={C.greenText} opacity={ci(t, B.buy + 0.15, B.buy + 0.3, 1, 0)} /> : null}
						{/* where he bought */}
						{between(t, B.zoom + 0.3, B.rew + 0.1) ? <Tag x={gx - 30} y={y(60)} side="left" text={'ACHETÉ 60' + NB + '$'} bg={C.greenText} pulse={pulse(t, B.hi + 0.1, 0.28)} {...pop(t, B.zoom + 0.3, B.rew + 0.1)} /> : null}
						{/* those who bought at the bottom */}
						{between(t, B.base, B.loss + 0.1) ? (
							<>
								<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: pop(t, B.base, B.sell + 0.1).opacity}}>
									<path d={`M300,1296 C 320,${y(50) - 6} 360,${y(50) - 14} ${gx - 34},${y(50) - 14}`} fill="none" stroke={C.pill} strokeWidth={7} strokeLinecap="round" />
									<path d={`M${gx - 52},${y(50) - 32} L${gx - 30},${y(50) - 14} L${gx - 54},${y(50) + 2}`} fill="none" stroke={C.pill} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
								</svg>
								<div style={{position: 'absolute', left: SAFE.left, top: 1146, display: 'flex', opacity: pop(t, B.base, B.loss + 0.1).opacity}}>
									{FRIENDS.map((c, i) => (
										<Friend key={i} color={c} size={72} style={{marginRight: -12, translate: `0 ${-Math.sin(Math.PI * ci(t, B.sell + i * 0.07, B.sell + 0.3 + i * 0.07, 0, 1, E.inOut)) * 26}px`, scale: `${pop(t, B.base + i * 0.06).scale}`}} />
									))}
								</div>
								<Tag x={120} y={1258} text={t < B.sell ? 'ACHETÉ 50' + NB + '$' : 'ILS VENDENT'} bg={t < B.sell ? C.pill : C.redText} pulse={pulse(t, B.sell + 0.08, 0.16)} {...pop(t, B.base, B.loss + 0.1)} />
							</>
						) : null}
						{/* the price leaves without him */}
						{between(t, B.gone + 0.1, B.rew) ? <Tag x={x(shown)} y={y(price) - 66} side="center" text={fmt(price) + NB + '$'} bg={C.greenText} opacity={ci(t, B.gone + 0.1, B.gone + 0.3, 0, 1)} /> : null}

						{/* the departure line */}
						{t >= B.lbl ? <Tag x={120} y={y(50) - 52} text={'DÉPART 50' + NB + '$'} {...pop(t, B.lbl)} pulse={pulse(t, B.fifty + 0.1, 0.22) + pulse(t, B.hold + 0.12, 0.25)} /> : null}
						{t >= B.rewEnd - 0.1 && t < B.missed ? <Tag x={gx - 30} side="left" y={y(60 + alive)} text={'60' + NB + '$'} bg={C.greenText} {...pop(t, B.rewEnd - 0.1)} /> : null}
						{between(t, B.missed, B.ghost + 0.1) ? <Tag x={gx - 30} side="left" y={y(60)} text="TROP TARD" bg={C.redText} {...pop(t, B.missed, B.ghost + 0.1)} /> : null}
						{/* "tient": it touches 50 and does not go under */}
						{between(t, B.hold + 0.12, B.stop) ? <Tag x={x(13.5) - 100} y={y(50) + 64} size={38} text="ÇA TIENT" bg={C.greenText} {...pop(t, B.hold + 0.12, B.stop)} /> : null}
						{between(t, B.stop + 0.1, B.ghost + 0.1) ? <Tag x={960} side="left" y={1446} size={38} text={'STOP 48' + NB + '$ : JE SORS'} bg={C.redText} {...pop(t, B.stop + 0.1, B.ghost + 0.1)} /> : null}

						{waiting ? (
							<>
								<div style={{position: 'absolute', left: waitX - 48, top: waitY - 48, scale: `${pop(t, B.fifty + 0.2).scale}`, opacity: pop(t, B.fifty + 0.2).opacity}}>
									<Face id="nino" size={96} emo={waitFace} pose={{lookY: t < B.wait || t >= B.ghost ? -0.7 : 0, lookX: -0.4, sweat: t >= B.ghost ? 1 : 0}} ring={between(t, B.enter, B.ghost) ? C.green : C.pill} blink={blinkAt(t, 5)} />
								</div>
								{say ? <Say x={Math.min(waitX, 846)} y={waitY - 50} text={say} color={say === 'J’entre' ? C.greenText : C.text} {...pop(t, sayAt)} /> : null}
							</>
						) : null}
					</div>
				) : null}

				{/* the left column carries one message at a time */}
				{t < B.msgs ? (
					<>
						<Big top={930} size={168} value={'+' + fmt(Math.round(((price - 50) / 50) * 100))} unit="%" color={C.greenText} pulse={pulse(t, B.top, 0.2) + pulse(t, B.pct + 0.15, 0.2)} opacity={ci(t, B.msgs - 0.16, B.msgs, 1, 0, E.exit)} />
						<div style={{position: 'absolute', left: SAFE.left, top: 1104, fontFamily: GEIST, fontSize: 46, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', opacity: ci(t, B.msgs - 0.16, B.msgs, 1, 0, E.exit)}}>1 bougie = 1 heure</div>
					</>
				) : null}
				{between(t, B.msgs - 0.1, B.btn + 0.1) ? <Messages t={t} /> : null}
				{between(t, B.btn, B.fomo - 0.26) ? (
					<div style={{position: 'absolute', inset: 0, opacity: pop(t, B.btn, B.fomo - 0.26).opacity}}>
						<div style={{position: 'absolute', left: 120, width: 470, top: 950, textAlign: 'center', fontFamily: GEIST, fontSize: 48, fontWeight: 700, color: C.text}}>10 actions à 60{NB}$</div>
						<div style={{position: 'absolute', left: 0, top: 0, scale: `${pop(t, B.btn).scale}`, transformOrigin: '355px 1115px', width: 1080, height: 1920}}>
							<BigButton t={t} x={120} y={1032} w={470} h={168} label="ACHETER" press={[B.buy]} done="ACHETÉ" beat={t < B.buy ? pulse((t * 2.2) % 1, 0.3, 0.3) : 0} />
						</div>
						<Finger who="nino" x={440 + ci(t, B.btn + 0.1, B.btn + 0.5, 180, 0, E.out) + (t < B.buy ? Math.sin(t * 38) * 4 : 0)} y={1172 + ci(t, B.btn + 0.1, B.btn + 0.5, 150, 0, E.out) - pulse(t, B.buy, 0.12) * 46 + ci(t, B.buy + 0.25, B.buy + 0.6, 0, 220, E.exit)} opacity={ci(t, B.btn + 0.1, B.btn + 0.25, 0, 1) * ci(t, B.buy + 0.35, B.buy + 0.6, 1, 0)} />
					</div>
				) : null}
				{riding ? (
					<div style={{position: 'absolute', inset: 0, opacity: dim}}>
						<Rider
							id="nino"
							emo={faceNow}
							x={355 - 43 + (rideX - 355 + 43) * fly}
							y={1115 + (rideY - 1115) * fly - Math.sin(Math.PI * fly) * 60}
							text={fly < 0.9 ? undefined : fmt(Math.round(price)) + NB + '$'}
							bg={t < B.fall + 0.1 ? C.greenText : C.redText}
							pose={t >= B.fall ? {lookY: 0.5, sweat: 1} : {}}
							scale={0.7 + 0.3 * ci(t, B.buy, B.buy + 0.2, 0, 1, E.back) + pulse(t, B.buy + 0.44, 0.12) * 0.1}
							rotate={between(t, B.fall, B.loss) ? Math.sin(t * 30) * 3 : 0}
						/>
					</div>
				) : null}
				{between(t, B.exit, B.rew + 0.15) ? (
					<Rider id="nino" emo="sad" pose={{lookY: t < B.gone ? 0.5 : -0.8, lookX: t < B.gone ? 0 : 0.4}} x={566} y={1432 - Math.abs(Math.sin(ci(t, B.exit, B.exit + 0.4, 0, Math.PI * 1.5))) * (1 - ci(t, B.exit, B.exit + 0.4, 0, 1)) * 60} text={'VENDU 50' + NB + '$'} bg={C.redText} scale={1 + pulse(t, B.lo + 0.1, 0.28) * 0.1} opacity={ci(t, B.rew, B.rew + 0.15, 1, 0)} />
				) : null}
				{between(t, B.loss, B.gone + 0.2) ? (
					<>
						<Big x={540} width={420} top={920} size={136} align="right" value="−100" unit="$" color={C.redText} pulse={pulse(t, B.loss + 0.12, 0.14) * 2.4} opacity={pop(t, B.loss, B.gone + 0.2).opacity} />
						<div style={{position: 'absolute', left: 540, width: 420, top: 1062, textAlign: 'right', fontFamily: GEIST, fontSize: 38, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', opacity: pop(t, B.loss + 0.2, B.gone + 0.2).opacity}}>10 actions × −10{NB}$</div>
					</>
				) : null}

				<Definition t={t} a={B.fomo - 0.3} b={B.zoom + 0.05} />

				{/* the verdict: what a missed trade really costs */}
				{between(t, B.rates, B.rule) ? (
					<div style={{position: 'absolute', inset: 0, opacity: ci(t, B.rule - 0.18, B.rule, 1, 0, E.exit)}}>
						<Headline t={t} at={B.rates + 0.05} top={908} size={84}>Rater un trade</Headline>
						<Row t={t} at={B.cost} top={1352} label="Courir après" value={'−100' + NB + '$'} color={C.redText} />
						<Big top={1024} size={290} align="center" value={t < B.zero ? '?' : '0'} unit="$" color={t < B.zero ? C.muted : C.greenText} pulse={pulse(t, B.zero + 0.06, 0.14) * 2.4 + (t < B.zero ? pulse((t * 2) % 1, 0.4, 0.3) * 0.5 : 0)} opacity={ci(t, B.rates + 0.18, B.rates + 0.3, 0, 1)} />
					</div>
				) : null}

				{/* the rule, then the trap comes back for Bertrand */}
				{between(t, B.rule, out) ? (
					<div style={{position: 'absolute', inset: 0, opacity: ci(t, out - 0.2, out - 0.02, 1, 0, E.exit)}}>
						<div style={{position: 'absolute', left: SAFE.left, width: SAFE.width, top: ci(t, B.notif - 0.3, B.notif + 0.08, 1030, 900, E.inOut), scale: `${ci(t, B.notif - 0.3, B.notif + 0.08, 1, 0.8, E.inOut)}`, transformOrigin: '50% 0%', textAlign: 'center', fontFamily: GEIST, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.12, whiteSpace: 'nowrap'}}>
							<div style={{fontSize: 116, color: C.text, ...show(t, B.rule, 1e9)}}>Départ raté ?</div>
							<div style={{fontSize: 77, color: C.greenText, marginTop: 6, ...show(t, B.rule, 1e9, 0.25)}}>J’attends le prochain.</div>
						</div>
						<Sale t={t} />
					</div>
				) : null}

				<Rewind t={t} a={B.rew} b={B.rewEnd} rand={hash} />
				<FormationCTA t={t} start={out} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.btn, text: 'BOUGIE VERTE : J’ACHÈTE ?'},
						{a: B.btn, b: L('l05').start - 0.05, text: 'VITE, VITE, VITE…'},
						{a: L('l05').start - 0.05, b: B.zoom, text: 'LE PIÈGE A UN NOM'},
						{a: B.zoom, b: B.rew, text: 'ACHETÉ TROP HAUT'},
						{a: B.rew, b: B.ghost, text: 'LA BONNE MÉTHODE'},
						{a: B.ghost, b: B.rule, text: 'S’IL NE REVIENT PAS ?'},
						{a: B.rule, b: out, text: 'LA RÈGLE DU JOUR'},
						{a: out, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
