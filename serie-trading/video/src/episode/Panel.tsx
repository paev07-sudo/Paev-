// Episode 006 — le plan de trading. The same market is lived twice: once with Bertrand's nose as the only instrument,
// once with three lines written before the click. The written lines and the levels of the chart are the same lines.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, W} from '../data/time';
import {blinkAt} from '../rig/anim';
import {Emo} from '../rig/Character';
import {C, E, GEIST, Pill, ci, fmt} from '../ui/kit';
import {Notice} from '../ui/blocks';
import {Big, BigButton, Finger, pop} from '../ui/live';
import {INK, Ink, Marked, PenHand, Receipt, Ringed, Sheet, Ticked, tipOf} from '../ui/paper';
import {END} from '../scene/camera';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {Flames, Gauge, Smoke} from './Pifometre';
import {TURNS, between, priceAt} from './market';
import {B} from './beats';

const NB = '\u00a0';
const pulse = (t: number, at: number, d = 0.2) => Math.max(0, 1 - Math.abs(t - at) / d);
const inside = (t: number, a: number, b: number) => t >= a && t < b;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- the nose ----------------
// Keys [time, degrees]: -90 = sell, 90 = buy. It overshoots, the tip arrives a little after the root.
const NOSE: [number, number][] = [
	[-1, 60],
	[0.38, -58],
	[0.66, 62],
	[0.9, -44],
	[1.1, 52],
	[B.bill, 440], // lost: it spins like a broken compass
	[B.small, 360],
	[B.hausse, 418],
	[B.mauvais, 302],
	[B.vite, 418],
	[B.c4 - 0.24, 302],
	[B.burn, 400],
	[B.smell, 478], // it points at the smoke
	[B.fire - 0.04, 360],
];
const swing = (t: number) => {
	let v = NOSE[0][1];
	for (let i = 1; i < NOSE.length; i++) {
		const [at, deg] = NOSE[i];
		const k = Math.abs(deg - NOSE[i - 1][1]) > 200 ? 0.62 : 0.3;
		if (t > at) v += (deg - NOSE[i - 1][1]) * ci(t, at, at + k, 0, 1, E.back);
	}
	return v;
};
const SNIFFS = [0.0, 0.2, B.nez, B.nez + 0.2, B.mauvais - 0.1, B.mauvais + 0.1, B.vite - 0.05, B.burn + 0.06, B.burn + 0.26, B.smell + 0.3, B.smell + 0.52];
const sniffAt = (t: number) => Math.max(0, ...SNIFFS.map((s) => (inside(t, s, s + 0.2) ? Math.sin(Math.PI * ((t - s) / 0.2)) : 0)));

// ---------------- the chart: same path, two framings ----------------
type Frame = {x0: number; dx: number; y: (p: number) => number};
const PIF: Frame = {x0: 620, dx: 97, y: (p) => 988 + (104 - p) * 54}; // close: three legs fill the card
const PLAN: Frame = {x0: 584, dx: 84, y: (p) => 1050 + (110 - p) * 24}; // wide enough for the stop and the target
const pts = (f: Frame, a: number, b: number) => between(a, b).map(([u, p]) => `${(f.x0 + u * f.dx).toFixed(1)},${f.y(p).toFixed(1)}`).join(' ');
const Price: React.FC<{f: Frame; a: number; b: number; color: string; width?: number; dash?: string}> = ({f, a, b, color, width = 13, dash}) =>
	b > a ? <polyline points={pts(f, a, b)} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} /> : null;

const ChartCard: React.FC<{lines: number[]; f: Frame}> = ({lines, f}) => (
	<g>
		<rect x={546} y={908} width={408} height={572} rx={30} fill="rgba(40,30,20,0.12)" filter="blur(9px)" />
		<rect x={540} y={896} width={420} height={584} rx={30} fill={C.card} />
		{lines.map((p) => (
			<line key={p} x1={556} x2={944} y1={f.y(p)} y2={f.y(p)} stroke="#EEE9E0" strokeWidth={3} />
		))}
	</g>
);
const Dot: React.FC<{x: number; y: number; n: number; color: string; k: number; r?: number; beat?: number}> = ({x, y, n, color, k, r = 31, beat = 0}) => (
	<g transform={`translate(${x},${y}) scale(${k})`}>
		{beat > 0 && beat < 1 ? <circle r={r + 44 * beat} fill="none" stroke={color} strokeWidth={8 * (1 - beat)} opacity={1 - beat} /> : null}
		<circle r={r} fill={color} stroke="#fff" strokeWidth={5} />
		<text y={r * 0.42} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={r * 1.2} fill="#fff">
			{n}
		</text>
	</g>
);
const BEFORE: [number, number][] = [[-66, 98.7], [-54, 99.5], [-42, 98.9], [-28, 99.9], [-14, 99.4]]; // the price before the first click
const CLICKS = [
	{u: 0, at: B.c1, buy: true, dy: -52},
	{u: 1, at: B.c2, buy: false, dy: 82},
	{u: 2, at: B.c3, buy: true, dy: -52},
	{u: 3, at: B.c4, buy: false, dy: 82},
];

// Where the price is while Bertrand clicks, and what his account says (10 shares).
const uPif = (t: number) =>
	t < B.rise1 ? ci(t, B.fall1, B.low1, 0, 1, E.inOut) : t < B.fall2 ? ci(t, B.rise1, B.top, 1, 2, E.inOut) : ci(t, B.fall2, B.low2, 2, 3, E.inOut);
const uPlan = (t: number) =>
	t < B.riseP ? ci(t, B.fallP, B.lowP, 0, 1, E.inOut) : t < B.dip ? ci(t, B.riseP, B.topP, 1, 2, E.inOut) : t < B.dip + 0.75 ? ci(t, B.dip, B.dip + 0.62, 2, 3, E.inOut) : ci(t, B.dip + 0.75, B.hit, 3, 4, E.inOut);
const account = (t: number) => {
	const p = priceAt(uPif(t));
	if (t < B.c1) return 0;
	if (t < B.c2) return (p - 100) * 10;
	if (t < B.c3) return -30;
	if (t < B.c4) return -30 + (p - 104) * 10;
	return -80;
};

const Pif: React.FC<{t: number}> = ({t}) => {
	const u = uPif(t);
	const k = pop(t, B.small + 0.12, B.till + 0.22);
	const v = Math.round(account(t));
	const hot = pulse(t, B.c2 + 0.04, 0.16) + pulse(t, B.c4 + 0.04, 0.2) * 1.5;
	const head = {x: PIF.x0 + u * PIF.dx, y: PIF.y(priceAt(u))};
	const alive = Math.sin(t * 9) * 3 + Math.sin(t * 14.3) * 2;
	const head0 = PIF.y(100) + alive * (t < B.c1 ? 2.4 : 0);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: k.opacity}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, scale: `${k.scale}`, transformOrigin: '750px 1190px'}}>
				<ChartCard lines={[96, 98, 100, 102, 104]} f={PIF} />
				{/* out of the market: grey. In the market: red, and it only falls */}
				<polyline
					points={BEFORE.map(([dx, p]) => `${PIF.x0 + dx},${PIF.y(p)}`).join(' ') + ` ${PIF.x0},${head0}`}
					fill="none"
					stroke="#B9B1A4"
					strokeWidth={10}
					strokeLinejoin="round"
					strokeLinecap="round"
				/>
				<Price f={PIF} a={1} b={Math.min(u, 2)} color="#B9B1A4" width={10} dash="2 20" />
				<Price f={PIF} a={0} b={Math.min(u, 1)} color={C.redText} />
				<Price f={PIF} a={2} b={Math.min(u, 3)} color={C.redText} />
				<circle cx={head.x} cy={t < B.c1 ? head0 : head.y + alive} r={17} fill={C.pill} stroke="#fff" strokeWidth={5} />
				{CLICKS.map((c, i) =>
					t >= c.at - 0.02 ? (
						<g key={i}>
							<Dot x={PIF.x0 + c.u * PIF.dx} y={PIF.y(TURNS[c.u])} n={i + 1} color={c.buy ? C.greenText : C.redText} k={ci(t, c.at - 0.02, c.at + 0.2, 0.3, 1, E.back)} beat={(t - c.at) / 0.5} />
							<text x={Math.min(PIF.x0 + c.u * PIF.dx, 900)} y={PIF.y(TURNS[c.u]) + c.dy} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={46} fill={C.text} opacity={ci(t, c.at + 0.04, c.at + 0.16, 0, 1)}>
								{TURNS[c.u] + NB + '$'}
							</text>
						</g>
					) : null,
				)}
			</svg>
			<div style={{position: 'absolute', left: 120, width: 400, top: 1218, textAlign: 'center', fontFamily: GEIST, fontWeight: 700, fontSize: 44, color: C.muted, opacity: ci(t, B.c1, B.c1 + 0.2, 0, 1)}}>10 actions</div>
			<Big x={120} width={400} top={1284} size={146} align="center" value={v < 0 ? fmt(v) : '0'} unit="$" color={v < 0 ? C.redText : C.muted} pulse={hot * 2} opacity={ci(t, B.c1, B.c1 + 0.2, 0, 1)} />
		</div>
	);
};

// ---------------- the bill, printed line by line ----------------
const ROWS: [string, string, string][] = [
	['ACHAT', '100', ''],
	['VENTE', '97', '−30'],
	['ACHAT', '104', ''],
	['VENTE', '99', '−50'],
];
const TILL_Y = 1448;
const HEAD = 124;
const ROW = 62;
const Bill: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.till, B.sheet + 0.24)) return null;
	const step = 0.13;
	// paper that has come out, in px: one jerk per line
	const feed: [number, number][] = [[B.till + 0.04, HEAD], ...ROWS.map((_, i): [number, number] => [B.rows + i * step, ROW]), [B.zero, ROW], [B.total - 0.02, 116]];
	const h = feed.reduce((s, [at, d]) => s + ci(t, at, at + 0.11, 0, d, E.out), 0);
	const y = TILL_Y - h;
	const gone = ci(t, B.sheet - 0.12, B.sheet + 0.05, 1, 0); // out of the way before the sheet of the plan lands
	const x = 236;
	const col = {name: x + 98, price: x + 412, loss: x + 576};
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(gone, ci(t, B.till, B.till + 0.12, 0, 1)), translate: `0 ${(1 - gone) * -30}px`}}>
			<clipPath id="till">
				<rect x={0} y={860} width={1080} height={TILL_Y - 860} />
			</clipPath>
			<g clipPath="url(#till)" fontFamily={GEIST} style={{fontVariantNumeric: 'tabular-nums'}}>
				<Receipt x={x} y={y} w={608} h={620}>
					<text x={540} y={y + 64} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text} letterSpacing="0.04em">
						TRADING AU PIF
					</text>
					<text x={540} y={y + 102} textAnchor="middle" fontSize={32} fontWeight={600} fill={C.muted}>
						10 actions par clic
					</text>
					{ROWS.map(([name, price, loss], i) => {
						const ry = y + HEAD + i * ROW + 46;
						return (
							<g key={i} fontSize={46} fontWeight={700}>
								<Dot x={x + 62} y={ry - 16} n={i + 1} r={24} color={i % 2 ? C.redText : C.greenText} k={1} />
								<text x={col.name} y={ry} fill={C.text}>{name}</text>
								<text x={col.price} y={ry} textAnchor="end" fill={C.text}>{price + NB + '$'}</text>
								{loss ? <text x={col.loss} y={ry} textAnchor="end" fill={C.redText} fontWeight={800}>{loss + NB + '$'}</text> : null}
							</g>
						);
					})}
					<g fontSize={46} fontWeight={700}>
						<text x={col.name} y={y + HEAD + 4 * ROW + 46} fill={C.text}>PLAN</text>
						<text x={col.loss} y={y + HEAD + 4 * ROW + 46} textAnchor="end" fill={C.text} fontWeight={800}>AUCUN</text>
					</g>
					<line x1={x + 36} x2={x + 572} y1={y + HEAD + 5 * ROW + 8} y2={y + HEAD + 5 * ROW + 8} stroke={C.text} strokeWidth={4} strokeDasharray="12 10" />
					<text x={x + 36} y={y + HEAD + 5 * ROW + 90} fontSize={58} fontWeight={800} fill={C.text}>TOTAL</text>
					<text x={col.loss} y={y + HEAD + 5 * ROW + 94} textAnchor="end" fontSize={96} fontWeight={800} letterSpacing="-0.02em" fill={C.redText}>
						{'−80' + NB + '$'}
					</text>
				</Receipt>
			</g>
			<rect x={192} y={TILL_Y - 10} width={696} height={42} rx={14} fill={C.pill} />
			<rect x={222} y={TILL_Y - 3} width={636} height={9} rx={4} fill="#4A433A" />
		</svg>
	);
};

// ---------------- the plan: what is written at the left is a level at the right ----------------
const SHEET = {x: 120, y: 896, w: 400, h: 584};
const X = 140;
const WR = {
	title: {id: 'title', x: X, y: 968, size: 62, text: 'MON PLAN', em: 4.75},
	buy: {id: 'buy', x: X, y: PLAN.y(100) - 14, size: 60, text: 'Entrée 100 $', em: 5.55, cut: 0.58},
	stop: {id: 'stop', x: X, y: PLAN.y(95) - 14, size: 60, text: 'Stop 95 $', em: 4.37, cut: 0.54},
	goal: {id: 'goal', x: X, y: PLAN.y(110) - 14, size: 60, text: 'Objectif 110 $', em: 6.05, cut: 0.65},
	qty: {id: 'qty', x: X, y: PLAN.y(100) + 42, size: 40, text: '10 actions', em: 4.39},
	loss: {id: 'loss', x: X, y: PLAN.y(95) + 52, size: 56, text: '−50 $', em: 2.6},
	gain: {id: 'gain', x: X, y: PLAN.y(110) + 56, size: 56, text: '+100 $', em: 2.91},
};
// two strokes per line: the name on its word, the number on its word
const two = (t: number, a: number, n: number, cut: number, d1 = 0.42, d2 = 0.34) => ci(t, a, a + Math.min(d1, n - a - 0.02), 0, cut, E.inOut) + ci(t, n, n + d2, 0, 1 - cut, E.inOut);
const one = (t: number, a: number, d = 0.3) => ci(t, a, a + d, 0, 1, E.inOut);
const written = (t: number) => ({
	title: one(t, B.sheet + 0.3, 0.42),
	buy: two(t, B.buy, B.buyN, WR.buy.cut),
	qty: one(t, B.buyN + 0.5, 0.3),
	stop: two(t, B.stop, B.stopN, WR.stop.cut),
	loss: one(t, B.stopN + 0.44, 0.24),
	goal: two(t, B.goal, B.goalN, WR.goal.cut),
	gain: one(t, B.goalN + 0.42, 0.26),
});
// The three empty lines, top to bottom: the pen starts each of them.
const EMPTY = [110, 100, 95].map((p, i) => ({p, at: B.three + i * 0.2}));
// The pen goes from job to job: it writes, starts a line, or is on its way to the next one.
type Job = {a: number; b: number; tip: (t: number) => {x: number; y: number}};
const writes = (id: keyof typeof WR, a: number, b: number): Job => ({a, b, tip: (t) => tipOf({...WR[id], k: t >= b ? 1 : t <= a ? 0 : written(t)[id]})});
const JOBS: Job[] = [
	writes('title', B.sheet + 0.3, B.sheet + 0.72),
	...EMPTY.map(({p, at}): Job => ({a: at, b: at + 0.13, tip: (t) => ({x: mix(X, X + 210, ci(t, at, at + 0.13, 0, 1, E.out)), y: PLAN.y(p)})})),
	writes('buy', B.buy, B.buyN + 0.34),
	writes('qty', B.buyN + 0.5, B.buyN + 0.8),
	writes('stop', B.stop, B.stopN + 0.34),
	writes('loss', B.stopN + 0.44, B.stopN + 0.68),
	writes('goal', B.goal, B.goalN + 0.34),
	writes('gain', B.goalN + 0.42, B.goalN + 0.68),
];
const penAt = (t: number) => {
	const i = JOBS.findIndex((j) => t < j.b);
	if (i < 0) return JOBS[JOBS.length - 1].tip(t);
	const j = JOBS[i];
	if (t >= j.a) return j.tip(t);
	const from = i ? JOBS[i - 1].tip(j.a) : {x: 470, y: 900};
	const to = j.tip(j.a);
	const start = Math.max(i ? JOBS[i - 1].b : B.sheet, j.a - 0.34);
	const q = ci(t, start, j.a, 0, 1, E.inOut);
	return {x: mix(from.x, to.x, q), y: mix(from.y, to.y, q) - Math.sin(Math.PI * q) * Math.min(26, (j.a - start) * 90)};
};

const Plan: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.sheet - 0.02, B.rule + 0.3)) return null;
	const k = written(t);
	const pen = penAt(t);
	const come = ci(t, B.sheet, B.sheet + 0.36, 0, 1, E.back);
	const gone = ci(t, B.rule - 0.04, B.rule + 0.1, 1, 0, E.exit);
	const u = uPlan(t);
	const other = ci(t, B.what, B.what + 0.18, 1, 0.22); // "what if": the good ending steps back
	const back = ci(t, B.what, B.what + 0.18, 0, 1);
	const level = (p: number, a: number, color: string) => {
		const q = ci(t, a, a + 0.34, 0, 1, E.inOut);
		return q > 0 ? <line x1={X - 6} x2={mix(X - 6, 946, q)} y1={PLAN.y(p)} y2={PLAN.y(p)} stroke={color} strokeWidth={7} strokeLinecap="round" /> : null;
	};
	const locked = t < B.goalN + 0.3;
	const bought = t >= B.click;
	const head = {x: PLAN.x0 + u * PLAN.dx, y: PLAN.y(priceAt(u)) + (u < 4 ? Math.sin(t * 9) * 2.4 + Math.sin(t * 14.3) * 1.6 : 0)};
	const penOn = ci(t, B.sheet + 0.16, B.sheet + 0.3, 0, 1) * ci(t, B.goalN + 0.72, B.goalN + 0.86, 1, 0);
	const ringK = ci(t, B.ring, B.ring + 0.42, 0, 1, E.inOut);
	const ring = {x: X + 74, y: WR.loss.y - 19, rx: 104, ry: 42};
	return (
		<div style={{position: 'absolute', inset: 0, opacity: gone}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				<g opacity={ci(t, B.sheet + 0.08, B.sheet + 0.26, 0, 1)}>
					<ChartCard lines={[]} f={PLAN} />
				</g>
				<g transform={`translate(${(1 - come) * -150},0) rotate(${(1 - come) * -7} 320 1190)`} opacity={ci(t, B.sheet, B.sheet + 0.12, 0, 1)}>
					<Sheet {...SHEET} rule={48} />
					<Ink {...WR.title} k={k.title} />
				</g>
				{/* three empty lines first: that is the whole form */}
				{EMPTY.map(({p, at}) => {
					const q = ci(t, at, at + 0.34, 0, 1, E.out);
					return q > 0 ? <line key={p} x1={X - 6} x2={mix(X - 6, 946, q)} y1={PLAN.y(p)} y2={PLAN.y(p)} stroke="#B9B1A4" strokeWidth={5} strokeDasharray="3 15" strokeLinecap="round" /> : null;
				})}
				<Marked x={X - 10} y={PLAN.y(95) - 32} w={290} h={56} k={ci(t, B.mark, B.mark + 0.28, 0, 1, E.inOut)} />
				<Marked x={X - 10} y={PLAN.y(110) - 32} w={374} h={56} k={ci(t, B.dip + 0.32, B.dip + 0.6, 0, 1, E.inOut)} />
				{level(100, B.buyN - 0.05, INK)}
				{level(95, B.stopN - 0.05, C.redText)}
				{level(110, B.goalN - 0.05, C.greenText)}
				<Ink {...WR.buy} k={k.buy} />
				<Ink {...WR.qty} k={k.qty} />
				<Ink {...WR.stop} k={k.stop} color={C.redText} />
				<Ink {...WR.loss} k={k.loss} color={C.redText} />
				<Ink {...WR.goal} k={k.goal} color={C.greenText} />
				<Ink {...WR.gain} k={k.gain} color={C.greenText} />

				{/* the same market. Grey numbers: where Bertrand was clicking */}
				{bought ? (
					<g opacity={other}>
						<Price f={PLAN} a={0} b={u} color={C.blue} width={12} />
						{CLICKS.slice(1).map((c, i) =>
							u >= c.u - 0.02 ? (
								<g key={i} opacity={ci(t, i === 0 ? B.lowP - 0.2 : i === 1 ? B.topP - 0.2 : B.dip + 0.5, (i === 0 ? B.lowP : i === 1 ? B.topP : B.dip + 0.7) + 0.1, 0, 1)}>
									<Dot x={PLAN.x0 + c.u * PLAN.dx} y={PLAN.y(TURNS[c.u])} n={i + 2} r={22} color="#A59D90" k={1} />
								</g>
							) : null,
						)}
						<Dot x={PLAN.x0} y={PLAN.y(100)} n={1} r={22} color={INK} k={ci(t, B.click, B.click + 0.24, 0.3, 1, E.back)} beat={(t - B.click) / 0.5} />
						<circle cx={head.x} cy={head.y} r={17 + pulse(t, B.hit + 0.05, 0.16) * 12} fill={t >= B.hit - 0.05 ? C.greenText : C.pill} stroke="#fff" strokeWidth={5} />
						{t >= B.hit ? <circle cx={head.x} cy={head.y} r={20 + ci(t, B.hit, B.hit + 0.5, 0, 62)} fill="none" stroke={C.greenText} strokeWidth={9 * (1 - ci(t, B.hit, B.hit + 0.5, 0, 1))} /> : null}
					</g>
				) : null}
				{t >= B.out - 0.1 ? <g opacity={other}><Ticked x={SHEET.x + 330} y={WR.gain.y - 20} size={74} k={ci(t, B.out - 0.1, B.out + 0.2, 0, 1, E.inOut)} /></g> : null}

				{/* and if he is wrong: another path, down to the stop, and out */}
				{back > 0 ? (
					<g opacity={back}>
						<path
							d={`M${PLAN.x0 + 26},${PLAN.y(100)} L${PLAN.x0 + 78},${PLAN.y(98)} L${PLAN.x0 + 118},${PLAN.y(99.2)} L${PLAN.x0 + 178},${PLAN.y(96.4)} L${PLAN.x0 + 214},${PLAN.y(97.3)} L${PLAN.x0 + 262},${PLAN.y(95)}`}
							fill="none"
							stroke={C.redText}
							strokeWidth={12}
							strokeLinecap="round"
							strokeLinejoin="round"
							pathLength={100}
							strokeDasharray={`${ci(t, B.what + 0.1, B.loss - 0.02, 0, 100, E.inOut)} 200`}
						/>
						{t >= B.loss - 0.05 ? (
							<g transform={`translate(${PLAN.x0 + 262},${PLAN.y(95)}) scale(${ci(t, B.loss - 0.05, B.loss + 0.16, 0.3, 1, E.back)})`}>
								<circle r={27} fill="#fff" stroke={C.redText} strokeWidth={7} />
								<path d="M-10,-10 L10,10 M10,-10 L-10,10" stroke={C.redText} strokeWidth={7} strokeLinecap="round" />
							</g>
						) : null}
					</g>
				) : null}
				<Ringed {...ring} k={ringK} />
			</svg>

			{/* the button waits, grey, until the three lines exist */}
			{inside(t, B.btn, B.click + 0.2) ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, scale: `${pop(t, B.btn).scale * ci(t, B.click + 0.06, B.click + 0.2, 1, 0.2)}`, opacity: Math.min(pop(t, B.btn).opacity, ci(t, B.click + 0.12, B.click + 0.2, 1, 0)), transformOrigin: t < B.click ? '732px 1170px' : `${PLAN.x0}px ${PLAN.y(100)}px`}}>
					<BigButton t={t} x={576} y={1112} w={312} h={112} label="ACHETER" press={[B.click]} size={52} bg={locked ? '#948A7C' : C.greenText} edge={locked ? '#746B5F' : '#0D5236'} beat={locked ? 0 : pulse(t, B.goalN + 0.42, 0.2) * 2} />
				</div>
			) : null}
			{inside(t, B.click - 0.34, B.click + 0.5) ? <Finger who="sacha" angle={118} scale={1.7} x={808 + ci(t, B.click - 0.34, B.click, 60, 0, E.out)} y={1192 + ci(t, B.click + 0.08, B.click + 0.4, 0, 90, E.exit)} opacity={ci(t, B.click - 0.34, B.click - 0.24, 0, 1) * ci(t, B.click + 0.12, B.click + 0.36, 1, 0)} /> : null}

			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				{t < B.goalN + 0.9 ? <PenHand {...pen} opacity={penOn} /> : null}
				{inside(t, B.ring - 0.3, B.rule) ? (
					<PenHand
						x={ringK > 0 ? ring.x + Math.cos(-2.35 + ringK * 6.9) * ring.rx : mix(420, ring.x + Math.cos(-2.35) * ring.rx, ci(t, B.ring - 0.3, B.ring, 0, 1, E.inOut))}
						y={ringK > 0 ? ring.y + Math.sin(-2.35 + ringK * 6.9) * ring.ry : mix(1300, ring.y + Math.sin(-2.35) * ring.ry, ci(t, B.ring - 0.3, B.ring, 0, 1, E.inOut))}
						pen={C.redText}
						opacity={ci(t, B.ring - 0.3, B.ring - 0.18, 0, 1) * ci(t, B.ring + 0.5, B.ring + 0.62, 1, 0)}
					/>
				) : null}
			</svg>
		</div>
	);
};

// ---------------- the rule ----------------
const RULE = {id: 'rule', x: 186, y: 1112, size: 114, text: 'Écris d’abord.', em: 6.08};
const RuleScene: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.rule, B.burn + 0.02)) return null;
	const o = ci(t, B.burn - 0.16, B.burn, 1, 0, E.exit);
	const k = ci(t, B.rule + 0.12, B.rule + 0.86, 0, 1, E.inOut);
	const under = ci(t, B.rule + 0.9, B.rule + 1.1, 0, 1, E.inOut);
	const tip = k < 1 ? tipOf({...RULE, k}) : {x: mix(190, 850, under), y: 1146};
	const grow = ci(t, B.rule, B.rule + 0.3, 0, 1, E.back);
	const p = pop(t, B.then);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				<g transform={`translate(540,1068) scale(${0.72 + 0.28 * grow}) translate(-540,-1068)`} opacity={ci(t, B.rule, B.rule + 0.14, 0, 1)}>
					<Sheet x={136} y={916} w={808} h={292} rule={58} />
				</g>
				<Ink {...RULE} k={k} />
				{under > 0 ? <path d={`M190,1146 Q520,1130 ${mix(190, 850, under)},1144`} fill="none" stroke={C.blue} strokeWidth={10} strokeLinecap="round" /> : null}
				<PenHand {...tip} opacity={ci(t, B.rule + 0.04, B.rule + 0.14, 0, 1) * ci(t, B.rule + 1.1, B.rule + 1.24, 1, 0)} />
			</svg>
			{t >= B.then ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, scale: `${p.scale}`, opacity: p.opacity, transformOrigin: '474px 1350px'}}>
					<BigButton t={t} x={136} y={1264} w={676} h={176} label="CLIQUE APRÈS" press={[B.push]} size={80} />
				</div>
			) : null}
			{t >= B.push - 0.34 ? <Finger who="sacha" angle={112} scale={1.85} x={776 + ci(t, B.push - 0.34, B.push, 70, 0, E.out)} y={1384} opacity={ci(t, B.push - 0.34, B.push - 0.24, 0, 1)} /> : null}
		</div>
	);
};

// ---------------- the dial, big in the hook and in the punchline, small while he trades ----------------
const Dial: React.FC<{t: number; out: number}> = ({t, out}) => {
	const first = t < B.sheet;
	if (!first && t < B.burn - 0.02) return null;
	const a = ci(t, B.bill, B.bill + 0.26, 0, 1, E.inOut);
	const b = ci(t, B.small, B.small + 0.42, 0, 1, E.inOut);
	const s = first ? mix(mix(0.985, 0.74, a), 0.48, b) : 0.74 * (0.8 + 0.2 * ci(t, B.burn, B.burn + 0.3, 0, 1, E.back));
	const x = first ? mix(540, 320, b) : 540;
	const y = first ? mix(mix(1306, 1206, a), 1099, b) : 1206;
	const o = first ? ci(t, B.till, B.till + 0.16, 1, 0, E.exit) : Math.min(ci(t, B.burn, B.burn + 0.12, 0, 1), ci(t, out - 0.12, out, 1, 0));
	const sniff = sniffAt(t);
	const eyes = sniff > 0.02 || inside(t, B.smell, B.fire - 0.05);
	const emo: Emo = t < B.bill ? 'smug' : t < B.small ? 'sad' : t < B.fall1 + 0.2 ? 'proud' : t < B.mauvais ? 'shock' : t < B.c2 ? 'worried' : t < B.vite ? 'tense' : t < B.fall2 + 0.15 ? 'proud' : t < B.c4 ? 'shock' : t < B.sheet ? 'sad' : t < B.fire - 0.04 ? 'listen' : 'shock';
	const lit = inside(t, B.hausse + 0.12, B.mauvais) || inside(t, B.vite + 0.1, B.c4 - 0.2) ? 'buy' : inside(t, B.mauvais + 0.1, B.vite) || inside(t, B.c4 - 0.14, B.till) ? 'sell' : undefined;
	return o <= 0 ? null : (
		<Gauge
			x={x}
			y={y}
			scale={s * (1 + sniff * 0.012)}
			root={swing(t)}
			tip={swing(t - 0.04) + Math.sin(t * 31) * sniff * 5}
			sniff={sniff}
			t={t}
			emo={emo}
			pose={eyes && t < B.fire ? {eOpen: 0.06} : {}}
			blink={blinkAt(t, 9)}
			lit={lit}
			len={first ? 236 : mix(236, 292, ci(t, B.smell, B.smell + 0.3, 0, 1) * ci(t, B.fire - 0.04, B.fire + 0.08, 1, 0))}
			scent={t > B.burn ? '#8E877D' : '#fff'}
			plate={first ? 1 : ci(t, B.fire - 0.06, B.fire + 0.02, 1, 0)}
			opacity={o}
		/>
	);
};

const HookBill: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.total0 - 0.05, B.small + 0.2)) return null;
	const k = ci(t, B.total0 - 0.05, B.total0 + 0.18, 0, 1, E.snap);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(ci(t, B.total0 - 0.05, B.total0 + 0.05, 0, 1), ci(t, B.small, B.small + 0.16, 1, 0))}}>
			<g transform={`translate(540,1370) rotate(-3) scale(${1.7 - 0.7 * k}) translate(-540,-1370)`}>
				<Receipt x={176} y={1262} w={728} h={204}>
					<text x={212} y={1322} fontFamily={GEIST} fontWeight={800} fontSize={46} fill={C.text}>FACTURE</text>
					<text x={866} y={1424} textAnchor="end" fontFamily={GEIST} fontWeight={800} fontSize={164} letterSpacing="-0.03em" fill={C.redText}>{'−80' + NB + '$'}</text>
				</Receipt>
			</g>
		</svg>
	);
};

// Bertrand's account, on fire.
const Burning: React.FC<{t: number; out: number}> = ({t, out}) => {
	if (t < B.burn) return null;
	const o = ci(t, out - 0.12, out, 1, 0);
	const card = ci(t, B.fire - 0.06, B.fire + 0.2, 0, 1, E.back);
	const heat = ci(t, B.fire, B.fire + 0.35, 0, 1, E.back);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				<Smoke x={690} y={1452} w={190} t={t} k={ci(t, B.burn + 0.1, B.burn + 0.7, 0, 1) * ci(t, B.fire + 0.1, B.fire + 0.5, 1, 0.55)} rise={300} n={9} />
				{card > 0 ? (
					<g transform={`translate(540,1404) scale(${0.7 + 0.3 * card}) translate(-540,-1404)`} opacity={ci(t, B.fire - 0.06, B.fire + 0.04, 0, 1)}>
						<Flames x={186} y={1366} w={708} t={t} k={heat} n={11} size={0.86} />
						<rect x={136} y={1336} width={808} height={140} rx={28} fill={C.card} stroke={C.ink} strokeWidth={7} />
						<text x={180} y={1396} fontFamily={GEIST} fontWeight={800} fontSize={46} fill={C.text}>COMPTE</text>
						<text x={180} y={1448} fontFamily={GEIST} fontWeight={800} fontSize={46} fill={C.text}>DE BERTRAND</text>
						<text x={908} y={1446} textAnchor="end" fontFamily={GEIST} fontWeight={800} fontSize={118} letterSpacing="-0.03em" fill={C.redText}>{'−80' + NB + '$'}</text>
					</g>
				) : null}
			</svg>
		</div>
	);
};

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const out = END; // the flames stay until the cut to the closing shot
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{inside(t, B.small + 0.1, B.till + 0.24) ? <Pif t={t} /> : null}
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
					{t < out ? <Dial t={t} out={out} /> : null}
				</svg>
				<HookBill t={t} />
				<Bill t={t} />
				<Plan t={t} />
				<RuleScene t={t} />
				{t < out ? <Burning t={t} out={out} /> : null}

				<FormationCTA t={t} start={out} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.small, text: 'TRADER AU PIF'},
						{a: B.small, b: B.till, text: '« JE SENS LE MARCHÉ »'},
						{a: B.till, b: B.sheet, text: 'LA FACTURE'},
						{a: B.sheet, b: B.click + 0.2, text: 'AVANT DE CLIQUER'},
						{a: B.click + 0.2, b: B.what, text: 'MÊME MARCHÉ, AVEC UN PLAN'},
						{a: B.what, b: B.rule, text: 'ET SI TU AS TORT ?'},
						{a: B.rule, b: B.burn, text: 'LA RÈGLE DU JOUR'},
						{a: B.burn, b: out, text: 'PENDANT CE TEMPS…'},
						{a: out, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
