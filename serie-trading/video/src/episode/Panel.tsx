// Bottom panel of episode 010: one escalator, seen from the side. The height is the price (see Stairs.tsx and motion.ts).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, W} from '../data/time';
import {END} from '../scene/camera';
import {Notice} from '../ui/blocks';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {C, E, GEIST, Pill, ci, fmt} from '../ui/kit';
import {Tag, pop} from '../ui/live';
import {Piece} from '../ui/markets';
import {B} from './beats';
import {Granny, Snail} from './Mini';
import {Person, bertrandAt, ninoAt} from './People';
import {Shop} from './Shop';
import {FRAME, FlightBack, FlightFront, Landing, LandingFront, Led, ORANGE, Treads, Wall, World, first, second} from './Stairs';
import {LAND, SX, SY, X1, X2, belt, belt2, bert, coin2, coinAt, granny, hits, price, project, rise2, shown, snail, trail, view} from './motion';

const usd = (v: number) => fmt(Math.round(v)) + '\u00a0$';
const wide = (v: number) => usd(v).replace('\u202f', '\u00a0'); // in a small label the thin space cannot be seen
const pulse = (t: number, at: number, d = 0.18) => Math.max(0, 1 - Math.abs(t - at) / d);
const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
const type = {fontFamily: GEIST, fontWeight: 800} as const;

// « VENDU ICI · 49 000 $ »: the sign stays at his price, he goes away from it
const Sold: React.FC = () => (
	<g transform="translate(-66,-30)">
		<path d="M0,0 V-268" stroke={C.ink} strokeWidth={15} strokeLinecap="round" />
		<path d="M0,0 V-268" stroke="#8C98A8" strokeWidth={7} strokeLinecap="round" />
		<rect x={-116} y={-356} width={232} height={104} rx={16} fill={C.red} {...ink} />
		<text x={0} y={-317} fontSize={30} letterSpacing="0.05em" fill="#fff" textAnchor="middle" {...type}>
			VENDU ICI
		</text>
		<text x={0} y={-271} fontSize={45} fill="#fff" textAnchor="middle" {...type}>
			49 000 $
		</text>
	</g>
);

// the good direction, along the handrail
const Chevrons: React.FC<{t: number; u0: number}> = ({t, u0}) => (
	<g>
		{Array.from({length: 9}, (_, i) => {
			const u = Math.floor(u0) - 4 + i * 1.12;
			const on = ci(t, B.arrow + i * 0.07, B.arrow + i * 0.07 + 0.12, 0, 1);
			const run = 0.55 + 0.45 * Math.max(0, Math.sin((t - B.arrow) * 9 - i * 0.9));
			return (
				<g key={i} transform={`translate(${u * SX - 18},${-u * SY - 92}) rotate(-32.7) scale(${0.7 + 0.3 * on})`} opacity={on * run}>
					<path d="M-15,-30 L15,0 L-15,30" fill="none" stroke="#0D5236" strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
					<path d="M-15,-30 L15,0 L-15,30" fill="none" stroke="#35D08F" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
				</g>
			);
		})}
	</g>
);

// ---- the first flight: Bertrand, the granny, the snail, then the lesson of the coin
const Up: React.FC<{t: number}> = ({t}) => {
	const c = view(t), b = belt(t), f = first(c, b, true);
	const lesson = t >= B.lesson;
	const coin = coinAt(t);
	const squash = Math.max(...hits.map((h) => pulse(t, h + 0.02, 0.07)));
	const path = trail(t);
	const line = ci(t, B.line, B.trend, 0, 1, E.inOut);
	const from = 3.1, to = 14.7;
	const end = from + (to - from) * line;
	return (
		<g>
			<Wall c={c} posters={t < B.lesson} />
			<World c={c}>
				<FlightBack {...f} />
				{t >= B.arrow && t < B.sit ? <Chevrons t={t} u0={10 + (B.arrow - B.pass) * 3.2} /> : null}
				{t < B.rest ? <Sold /> : null}
				<Treads {...f} />
				{t < B.rest ? <Granny t={t} x={granny(t) * SX - 6} y={-granny(t) * SY - 24} s={0.94} /> : null}
				{!lesson ? <Person {...bertrandAt(t)} /> : null}
				{lesson ? hits.map((h, i) => {
					const k = ci(t, h, h + 0.45, 0, 1);
					const u = [4, 8, 12][i];
					return t < h ? null : (
						<g key={h} transform={`translate(${u * SX},${-u * SY - 10})`}>
							<ellipse rx={30 + 62 * k} ry={10 + 17 * k} fill="none" stroke={ORANGE} strokeWidth={9 * (1 - k) + 0.1} opacity={1 - k} />
							<ellipse rx={36} ry={11} fill="#FFC83D" opacity={0.85} />
						</g>
					);
				}) : null}
				<FlightFront {...f} />
				{!lesson && t >= B.run2 ? <Snail t={t} x={snail(t) * SX + 2} y={-snail(t) * SY - 2} s={0.7} look={t < B.follow - 0.1 ? -0.7 : t < B.wink ? 0.9 : 0} lookY={t < B.follow - 0.1 ? -0.7 : 0} wink={pulse(t, B.wink + 0.2, 0.2) > 0.05 ? 1 : 0} smile={ci(t, B.wink - 0.1, B.wink + 0.1, 0.2, 1)} /> : null}
				{lesson ? (
					<g>
						<path d={'M' + path.map((p) => `${p.u * SX},${-p.y * SY - 47}`).join(' L')} fill="none" stroke="#fff" strokeWidth={17} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} />
						<path d={'M' + path.map((p) => `${p.u * SX},${-p.y * SY - 47}`).join(' L')} fill="none" stroke={ORANGE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
						{line > 0 ? (
							<g strokeLinecap="round" strokeLinejoin="round" fill="none">
								{[{w: 27, c: C.ink}, {w: 17, c: '#27C584'}].map(({w, c: col}) => (
									<g key={w} stroke={col} strokeWidth={w}>
										<path d={`M${from * SX},${-from * SY + 8} L${end * SX},${-end * SY + 8}`} />
										{line > 0.98 ? <path d={`M${to * SX - 44},${-to * SY - 8} L${to * SX},${-to * SY + 8} L${to * SX - 14},${-to * SY + 54}`} /> : null}
									</g>
								))}
							</g>
						) : null}
						<Piece m="btc" x={coin.u * SX} y={-coin.y * SY - 47 + squash * 6} s={0.46} r={(coin.u - 4) * 58} squash={squash * 1.2} />
					</g>
				) : null}
			</World>
		</g>
	);
};

// ---- the floor of the shop and the second flight: when to get on, when to get off
const Floor: React.FC<{t: number}> = ({t}) => {
	const c = view(t);
	const f1 = first(c, 0, false), f2 = second(c, belt2(t));
	const coin = coin2(t);
	const F = -LAND * SY;
	const bar = ci(t, B.bar - 0.12, B.bar + 0.02, 0, 1, E.snap);
	const broke = Math.max(0, t - B.snap);
	const hitX = X1 - 38;
	return (
		<g>
			<Wall c={c} />
			<World c={c}>
				<g transform={`translate(${X1},${F - 30})`}>
					<Shop up={1} lit={1} sold={false} />
				</g>
				<FlightBack {...f1} />
				<FlightBack {...f2} />
				<Treads {...f1} />
				<Treads {...f2} />
				<Landing />
				<Piece m="btc" x={coin.x} y={-coin.y * SY - 14 - 38} s={0.44} r={coin.r} opacity={t < B.tip ? 1 : 0} />
				<Person {...ninoAt(t)} />
				<FlightFront {...f1} />
				<FlightFront {...f2} />
				<LandingFront />
				{/* the stop: one step under the last low */}
				{t >= B.bar - 0.12 ? (
					<g>
						{broke === 0 ? (
							<g>
								<rect x={X1 - 134} y={-15 * SY - 11} width={470 * bar} height={23} rx={9} fill={C.red} {...ink} />
								{Array.from({length: 12}, (_, i) => ((i + 1) * 38 < 470 * bar ? <path key={i} d={`M${X1 - 134 + (i + 1) * 38 - 12},${-15 * SY + 8} l16,-15`} stroke="#fff" strokeWidth={7} opacity={0.7} /> : null))}
							</g>
						) : (
							<g>
								<g transform={`translate(0,${900 * broke * broke}) rotate(${Math.min(75, broke * 190)} ${X1 - 134} ${-15 * SY})`}>
									<path d={`M${X1 - 134},${-15 * SY - 11} H${hitX - 6} l-9,9 l7,6 l-8,8 H${X1 - 134} Z`} fill={C.red} {...ink} />
								</g>
								<g transform={`rotate(${-Math.min(9, broke * 60) * Math.exp(-broke * 0.6)} ${X1 + 336} ${-15 * SY})`}>
									<path d={`M${hitX + 6},${-15 * SY - 11} H${X1 + 330} v23 H${hitX + 2} l8,-8 l-9,-6 Z`} fill={C.red} {...ink} />
									{Array.from({length: 9}, (_, i) => (
										<path key={i} d={`M${hitX + 40 + i * 38},${-15 * SY + 8} l16,-15`} stroke="#fff" strokeWidth={7} opacity={0.7} />
									))}
								</g>
								{Array.from({length: 7}, (_, i) => {
									const a = (i - 3) / 3;
									return broke < 0.7 ? <path key={i} transform={`translate(${hitX + a * 190 * broke * 1.6},${-15 * SY - 190 * broke * (1.2 - a * a) + 900 * broke * broke}) rotate(${i * 50 + broke * 700})`} d="M-9,-5 L8,-6 L10,4 L-7,6 Z" fill={i % 2 ? C.red : '#fff'} {...ink} strokeWidth={3} /> : null;
								})}
							</g>
						)}
					</g>
				) : null}
				{t >= B.tip ? <Piece m="btc" x={coin.x} y={-coin.y * SY - 14 - 38} s={0.44} r={coin.r} /> : null}
			</World>
		</g>
	);
};

// labels that follow a place of the world
const Low: React.FC<{t: number; i: number}> = ({t, i}) => {
	const at = hits[i], u = [4, 8, 12][i], name = [B.tag1, B.tag2, B.tag3][i];
	if (t < at) return null;
	const p = project(view(t))(u * SX, -u * SY);
	const s = pop(t, at + 0.02);
	const k = ci(t, name, name + 0.2, 0, 1, E.back);
	return (
		<div style={{position: 'absolute', left: p.x, top: p.y + 48, translate: '-50% 0', scale: `${s.scale * (1 + pulse(t, name + 0.12) * 0.1)}`, opacity: s.opacity, transformOrigin: '50% 0%', background: k > 0.5 ? C.greenText : C.pill, borderRadius: 16, padding: '7px 18px 9px', fontFamily: GEIST, fontWeight: 800, color: '#fff', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(40,30,20,0.22)'}}>
			{t >= name ? <div style={{fontSize: 34, lineHeight: 1.02, letterSpacing: '0.05em', height: 35 * k, overflow: 'hidden'}}>CREUX</div> : null}
			<div style={{fontSize: 38, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{wide(price(u))}</div>
		</div>
	);
};

const FloorTags: React.FC<{t: number}> = ({t}) => {
	const at = project(view(t));
	const coin = coin2(t);
	const cp = at(coin.x, -coin.y * SY - 14 - 38);
	const low = t >= B.still;
	const buy = at(X2 + 2 * SX, -rise2(2) * SY);
	const stop = at(X1 - 134, -15 * SY);
	const out = t >= B.snap;
	const k = pop(t, B.buy + 0.02, B.snap + 0.12), s = pop(t, B.bar + 0.06);
	return (
		<>
			{t < B.snap ? <Tag x={cp.x} y={cp.y - 66} side="center" text={low && t >= B.under + 0.3 ? 'CREUX : ' + wide(49800) : wide(Math.round(price(coin.y) / 10) * 10)} size={32} bg={low && t >= B.under + 0.3 ? C.greenText : C.pill} pulse={pulse(t, B.under + 0.42)} /> : null}
			{t >= B.buy ? <Tag x={936} y={buy.y + 70} side="left" text="ACHAT 49 850 $" size={38} bg={C.greenText} scale={k.scale} opacity={k.opacity} /> : null}
			{t >= B.bar ? (
				<div style={{position: 'absolute', left: stop.x + 118, top: stop.y + 22, display: 'flex', alignItems: 'stretch', borderRadius: 18, overflow: 'hidden', border: `4px solid ${C.redText}`, background: C.redText, fontFamily: GEIST, fontWeight: 800, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', boxShadow: '0 8px 20px rgba(40,30,20,0.2)', opacity: s.opacity, scale: `${s.scale * (1 + pulse(t, B.snap + 0.1) * 0.1)}`, transformOrigin: '0% 50%'}}>
					<div style={{color: '#fff', fontSize: 38, lineHeight: '64px', padding: '0 18px'}}>STOP 49 750 $</div>
					{t >= B.under ? (
						<div style={{background: '#fff', overflow: 'hidden', width: 168 * ci(t, B.under, B.under + 0.22, 0, 1, E.out)}}>
							<div style={{color: C.redText, fontSize: out ? 60 : 50, lineHeight: '64px', width: 168, textAlign: 'center', letterSpacing: '-0.02em'}}>−10 $</div>
						</div>
					) : null}
				</div>
			) : null}
		</>
	);
};

// ---- the rule: with the slope, both ways
const Way: React.FC<{t: number; up: boolean; x: number; at: number}> = ({t, up, x, at}) => {
	const w = 408, h = FRAME.h, k = ci(t, at, at + 0.34, 0, 1, E.enter);
	const turn = ci(t, B.turn, B.turn + 0.34, 0, 1, E.inOut);
	const press = pulse(t, B.buttons + (up ? 0 : 0.42), 0.13);
	const d = up ? 1 : -1;
	const dist = (t - B.rule) * 1.5; // steps gone by
	const run = up && turn < 0.5;
	const s = -(t - B.rule) * 3.2; // his place on the belt while he still runs the wrong way
	const b = run ? -s : 0;
	const p = {rise: (u: number) => u, x0: 0, from: -6, to: 6, belt: up ? b - Math.floor(b) : 0};
	const col = up ? C.greenText : C.redText;
	const man = {...bertrandAt(B.run2 + 0.4), x: 0, y: -12};
	const wall = dist * SX * 0.5;
	const id = up ? 'way-up' : 'way-down';
	return (
		<div style={{position: 'absolute', left: x, top: FRAME.y, width: w, height: h, opacity: k, translate: `0 ${(1 - k) * 60}px`}}>
			<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
				<clipPath id={id}>
					<rect x={3} y={3} width={w - 6} height={h - 6} rx={34} />
				</clipPath>
				<g clipPath={`url(#${id})`}>
					<rect width={w} height={h} fill={up ? '#DDF1E6' : '#F9E1DE'} />
					{Array.from({length: 7}, (_, i) => {
						const X = ((((i * 110 - wall) % 770) + 770) % 770) - 110;
						return <rect key={i} x={X} y={0} width={34} height={h} fill={up ? '#CBE7D8' : '#F3CFCB'} />;
					})}
					<g transform={`translate(${w / 2},352) scale(${0.66 * d},0.66)`}>
						<FlightBack {...p} />
						<Treads {...p} />
						{up ? (
							run ? <Person {...man} {...runAt(s)} /> : <Person {...man} face={1} hip={156} feet={[{x: -19, y: -4, r: 0}, {x: 17, y: 0, r: 0}]} emo="happy" pose={{turn: 0.9 * turn, lookX: 0.5, lookY: -0.2, tilt: 3, sweat: 0}} viseme="X" />
						) : null}
						{!up ? <Granny t={t} x={-4} y={-14} s={0.96} /> : null}
						<FlightFront {...p} />
						{up ? <Snail t={t} x={(run ? ci(t, B.rule, B.turn, -3.2, 1, (v) => v) : 1) * SX} y={-(run ? ci(t, B.rule, B.turn, -3.2, 1, (v) => v) : 1) * SY - 2} s={0.74} look={0.8} smile={0.8} /> : null}
					</g>
				</g>
				<rect x={3} y={3} width={w - 6} height={h - 6} rx={34} fill="none" stroke={C.ink} strokeWidth={6} />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', ...type, fontSize: 42, lineHeight: 1.1, color: up ? '#0D5236' : '#8A1F18', whiteSpace: 'nowrap'}}>
				{up ? 'ELLE MONTE' : 'ELLE DESCEND'}
			</div>
			<div style={{position: 'absolute', left: 34, right: 34, bottom: 28 - press * 7, height: 94, borderRadius: 26, background: col, boxShadow: `0 ${10 - press * 8}px 0 ${up ? '#0B4A31' : '#8A1F18'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...type, fontSize: 56, letterSpacing: '0.03em', color: '#fff', opacity: ci(t, B.turn, B.turn + 0.12, 0, 1), scale: `${ci(t, B.turn, B.turn + 0.26, 0.7, 1, E.back)}`}}>
				{up ? 'ACHETER' : 'VENDRE'}
			</div>
		</div>
	);
};
// his legs and arms when he runs on the spot, `s` = his place on the belt
const runAt = (s: number) => {
	const m = bertrandAt(B.run2 + 0.4 + ((((-s / 3.2) % 0.625) + 0.625) % 0.625));
	return {hip: m.hip, feet: m.feet, pose: m.pose, emo: 'tense' as const};
};

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const f = FRAME;
	const u = bert(t);
	const dir = t < B.stop + 0.2 ? 1 : t < B.win ? -1 : t < B.jolt ? 0 : t < B.lesson ? 1 : shown(t + 0.03) >= shown(t) ? 1 : -1;
	const loss = t < B.lesson ? (price(u) - 49000) * 0.1 : 0;
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < END ? (
					<>
						{t < B.rule || t >= B.shop ? (
							<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
								<clipPath id="frame">
									<rect x={f.x} y={f.y} width={f.w} height={f.h} rx={f.r} />
								</clipPath>
								<g clipPath="url(#frame)">
									{t < B.when ? <Up t={t} /> : t < B.rule ? <Floor t={t} /> : <Front t={t} />}
									{t < B.when ? <Led price={usd(Math.round(shown(t) / 10) * 10)} dir={dir as -1 | 0 | 1} opacity={t < B.sit ? ci(t, B.follow - 0.05, B.follow + 0.2, 1, 0) : 1} /> : null}
								</g>
								<rect x={f.x + 3} y={f.y + 3} width={f.w - 6} height={f.h - 6} rx={f.r - 2} fill="none" stroke={C.ink} strokeWidth={6} />
							</svg>
						) : null}
						{t < B.follow + 0.1 || (t >= B.sit && t < B.lesson) ? (
							<div style={{position: 'absolute', right: 1080 - 930, top: 1338, textAlign: 'right', ...type, opacity: Math.min(ci(t, B.follow - 0.1, B.follow + 0.1, 1, 0) + (t >= B.sit ? 1 : 0), 1), whiteSpace: 'nowrap'}}>
								<div style={{fontSize: 31, lineHeight: 1, letterSpacing: '0.06em', color: C.text}}>BERTRAND</div>
								<div style={{fontSize: 104, lineHeight: 1, letterSpacing: '-0.03em', color: C.redText, fontVariantNumeric: 'tabular-nums', marginTop: 2, scale: `${1 + pulse(t, B.run2 - 0.05, 0.3) * 0.08}`, transformOrigin: '100% 60%'}}>−{usd(loss)}</div>
							</div>
						) : null}
						{t >= B.lesson && t < B.when ? [0, 1, 2].map((i) => <Low key={i} t={t} i={i} />) : null}
						{t >= B.when && t < B.rule ? <FloorTags t={t} /> : null}
						{t >= B.rule && t < B.shop ? (
							<>
								<Way t={t} up x={f.x} at={B.rule - 0.1} />
								<Way t={t} up={false} x={f.x + f.w - 408} at={B.rule + 0.02} />
							</>
						) : null}
					</>
				) : null}
				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.calm, text: 'VENDRE QUAND ÇA MONTE'},
						{a: B.calm, b: B.jolt + 0.3, text: 'IL SOUFFLE, C’EST TOUT'},
						{a: B.jolt + 0.3, b: B.follow, text: 'DOUBLÉ PAR UN ESCARGOT'},
						{a: B.follow, b: B.lesson, text: 'LE BON SENS ?'},
						{a: B.lesson, b: B.name, text: 'OÙ LE PRIX RETOMBE'},
						{a: B.name, b: B.when, text: 'TENDANCE HAUSSIÈRE'},
						{a: B.when, b: B.breathe - 0.1, text: 'MONTER QUAND ?'},
						{a: B.breathe - 0.1, b: B.ask, text: 'QUAND IL SOUFFLE'},
						{a: B.ask, b: B.snap, text: 'ET EN DESSOUS ?'},
						{a: B.snap, b: B.rule, text: 'SOUS LE CREUX, TU SORS'},
						{a: B.rule, b: B.shop, text: 'LA RÈGLE DU JOUR'},
						{a: B.shop, b: END, text: 'JE SUIS LA TENDANCE !'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};

// ---- the shop, seen from the front: the outfit is gone
const Front: React.FC<{t: number}> = ({t}) => {
	const c = view(t);
	return (
		<g>
			<Wall c={c} />
			<World c={c}>
				<g transform={`translate(${X1},${-LAND * SY - 30})`}>
					<Shop up={ci(t, B.open, B.open + 0.5, 0, 1, E.inOut)} lit={t >= B.sign ? 1 : 0} sold />
				</g>
				<Landing />
				<LandingFront />
			</World>
		</g>
	);
};
