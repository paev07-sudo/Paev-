// Episode 006 — un marché, un plan. Three pieces fall because nobody can watch three markets; then one of them opens
// into its chart, and the same fall happens inside a plan that was drawn before the click.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, L, W} from '../data/time';
import {CAST} from '../rig/cast';
import {Hand} from '../rig/parts';
import {C, Candle, E, GEIST, Pill, ci, fmt, money} from '../ui/kit';
import {Notice} from '../ui/blocks';
import {BigButton, Finger, Rider, pop} from '../ui/live';
import {END} from '../scene/camera';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {Ring, handAt, phaseAt, pieceAt} from './juggle';
import {MARKETS, Market, Piece} from '../ui/markets';
import {Stall} from './Noel';
import {B} from './beats';

const NB = '\u00a0';
const pulse = (t: number, at: number, d = 0.2) => Math.max(0, 1 - Math.abs(t - at) / d);
const inside = (t: number, a: number, b: number) => t >= a && t < b;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const jolt = (t: number, at: number, amp: number) => (t < at ? 0 : Math.sin((t - at) * 2 * Math.PI * 11) * amp * Math.exp(-(t - at) * 7)); // an impact: 11 Hz, gone in half a second
const Full: React.FC<{children: React.ReactNode; opacity?: number; style?: React.CSSProperties}> = ({children, opacity = 1, style}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity, ...style}} fontFamily={GEIST}>
		{children}
	</svg>
);

const LOSS: Record<Market, number> = {gold: -40, btc: -50, nas: -60};
const TOTAL = -150;

// ---------------- hook: the same three pieces, big, in Bertrand's hands ----------------
const BIG: Ring = {cx: 540, low: 1236, rx: 268, h: 240};
const LEDGE = 1440;
const HALF: Record<Market, number> = {gold: 64, btc: 90, nas: 84};
const REST: Record<Market, number> = {gold: 246, btc: 540, nas: 834};
const CRASH: Record<Market, number> = {gold: B.crash1, btc: B.crash2, nas: B.crash3};
const LIFT: Record<Market, number> = {gold: 10, btc: 30, nas: 50};

const BigHand: React.FC<{x: number; y: number; side: -1 | 1}> = ({x, y, side}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-58} y={20} width={116} height={420} rx={30} fill={CAST.bertrand.sleeve} stroke={C.ink} strokeWidth={9} />
		<rect x={28 * side - 12} y={60} width={24} height={360} fill={CAST.bertrand.sleeveShade} opacity={0.6} />
		<rect x={-66} y={-8} width={132} height={52} rx={18} fill={CAST.bertrand.cuff} stroke={C.ink} strokeWidth={9} />
		<g transform={`rotate(${180 + side * 9}) scale(2)`}>
			<Hand shape="open" skin={CAST.bertrand.skin} side={side} />
		</g>
	</g>
);

const Hook: React.FC<{t: number}> = ({t}) => {
	if (t >= B.rows) return null; // straight swap with the empty slots: no empty frame in between
	const ph = phaseAt(Math.min(t, B.lose));
	const drop = ci(t, B.lose + 0.04, B.lose + 0.34, 0, 340, E.exit);
	const sum = B.crash3 + 0.07;
	const shake = MARKETS.reduce((s, m) => s + jolt(t, CRASH[m], 7), 0);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Full style={{translate: `0 ${shake}px`}}>
				<clipPath id="behindLedge">
					<rect x={0} y={860} width={1080} height={LEDGE - 860} />
				</clipPath>
				<g clipPath="url(#behindLedge)">
					{(['l', 'r'] as const).map((s) => {
						const h = handAt(BIG, s, ph);
						return <BigHand key={s} x={h.x} y={h.y + 196 + drop} side={s === 'r' ? 1 : -1} />;
					})}
				</g>
				<rect x={120} y={LEDGE} width={840} height={36} rx={12} fill={C.deskTop} stroke={C.ink} strokeWidth={6} />
				{MARKETS.map((m) => {
					const p = pieceAt(BIG, m, ph);
					const at = CRASH[m];
					const rest = LEDGE - HALF[m] - 3;
					if (t < B.lose) return <Piece key={m} m={m} x={p.x} y={p.y} r={p.r * 0.7} s={1.04} />;
					const k = Math.min(1, (t - B.lose) / (at - B.lose));
					const hop = t > at ? Math.max(0, Math.sin(Math.min(1, (t - at) / 0.2) * Math.PI)) * 24 : 0;
					const tilt = {gold: -5, btc: 9, nas: 4}[m];
					return (
						<g key={m}>
							{t > at && t < at + 0.32
								? [-1, 1].map((d) =>
										[0, 1, 2].map((i) => {
											const q = (t - at) / 0.32;
											const a = 0.25 + i * 0.4;
											const r0 = 104 + 30 * q;
											return <line key={`${d}${i}`} x1={REST[m] + d * Math.cos(a) * r0} y1={LEDGE - 14 - Math.sin(a) * r0} x2={REST[m] + d * Math.cos(a) * (r0 + 34 * (1 - q))} y2={LEDGE - 14 - Math.sin(a) * (r0 + 34 * (1 - q))} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
										}),
									)
								: null}
							<Piece m={m} x={mix(p.x, REST[m], Math.min(1, k * 1.05))} y={mix(p.y, rest, k * k) - 4 * LIFT[m] * k * (1 - k) - hop} r={mix(p.r * 0.7, tilt, k)} s={1.04} squash={pulse(t, at + 0.03, 0.07)} />
						</g>
					);
				})}
				{MARKETS.map((m) => {
					const k = pop(t, CRASH[m] + 0.02);
					return t >= CRASH[m] ? (
						<text key={m} transform={`translate(${REST[m]},${1236}) scale(${k.scale})`} opacity={k.opacity} textAnchor="middle" fontSize={92} fontWeight={800} letterSpacing="-0.02em" fill={C.redText}>
							{money(LOSS[m])}
						</text>
					) : null;
				})}
				{t >= sum ? (
					<text transform={`translate(540,1082) scale(${ci(t, sum, sum + 0.2, 1.5, 1, E.snap)})`} textAnchor="middle" fontSize={206} fontWeight={800} letterSpacing="-0.04em" fill={C.redText} opacity={ci(t, sum, sum + 0.08, 0, 1)}>
						{money(TOTAL)}
					</text>
				) : null}
			</Full>
		</div>
	);
};

// ---------------- three positions, one pair of eyes ----------------
const LINES3: {m: Market; name: string; buy: number; fall: number; low: number; seed: number}[] = [
	{m: 'gold', name: 'GOLD', buy: B.buy1, fall: B.fallG, low: B.lowG, seed: 2},
	{m: 'btc', name: 'BITCOIN', buy: B.buy2, fall: B.fallB, low: B.lowB, seed: 5},
	{m: 'nas', name: 'NASDAQ', buy: B.buy3, fall: B.fallN, low: B.lowN, seed: 9},
];
const wave = (s: number, seed: number) => Math.sin(s * 5.1 + seed) * 2.6 + Math.sin(s * 11.7 + seed * 2.3) * 1.7 + Math.sin(s * 23 + seed) * 0.8;
const result = (r: (typeof LINES3)[number], s: number) => {
	const k = ci(s, r.fall, r.low, 0, 1, E.inOut);
	return LOSS[r.m] * k + wave(s, r.seed) * (1 - 0.75 * k) + (s < r.fall ? 4 : 0);
};
const ROW_H = 180;
const Rows: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.rows, B.bill + 0.16)) return null;
	const gone = ci(t, B.bill - 0.06, B.bill + 0.12, 1, 0, E.exit);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: gone, translate: `0 ${(1 - gone) * -40}px`}}>
			<Full>
				{/* three cards load, then fill up one by one: the panel is never empty, and "three" is seen before it is heard */}
				{LINES3.map((r, i) => {
					const cy = 896 + i * (ROW_H + 16) + ROW_H / 2;
					return t < r.buy + 0.24 ? (
						<g key={r.m} transform={`translate(540,${cy}) scale(${ci(t, B.rows, B.rows + 0.2 + i * 0.05, 0.92, 1, E.back)}) translate(-540,${-cy})`}>
							<rect x={124} y={cy - ROW_H / 2 + 8} width={832} height={ROW_H} rx={30} fill="rgba(40,30,20,0.10)" />
							<rect x={120} y={cy - ROW_H / 2} width={840} height={ROW_H} rx={30} fill={C.card} />
							<g fill="#DDD7CB">
								<circle cx={218} cy={cy} r={54} />
								<rect x={322} y={cy - 50} width={186} height={36} rx={18} />
								<rect x={322} y={cy + 16} width={330} height={16} rx={8} />
								<rect x={768} y={cy - 30} width={166} height={60} rx={30} />
							</g>
						</g>
					) : null;
				})}
				{LINES3.map((r, i) => {
					const y = 896 + i * (ROW_H + 16);
					const k = pop(t, r.buy - 0.06);
					if (t < r.buy - 0.06) return null;
					const sold = r.m === 'gold' && t >= B.soldG;
					const hot = inside(t, r.fall, r.low + 0.3);
					const red = t >= r.fall + 0.12;
					const s = Math.min(t, sold ? B.soldG : 1e9);
					const v = Math.round(result(r, s));
					const shown = t >= r.low ? LOSS[r.m] : red ? Math.min(0, v) : v;
					const pts: string[] = [];
					const from = Math.max(r.buy, s - 2.2);
					for (let q = from; q <= s + 1e-6; q += 0.05) pts.push(`${(668 - (s - q) * 160).toFixed(1)},${(y + 88 - result(r, q) * 1.02).toFixed(1)}`);
					const color = red ? C.redText : C.muted;
					const beat = pulse(t, r.fall + 0.1, 0.16) + pulse(t, r.low, 0.16);
					const dx = jolt(t, r.fall, 14) + jolt(t, B.bonk, 16) * (i === 1 ? -1 : 1);
					return (
						<g key={r.m} transform={`translate(${540 + dx},${y + ROW_H / 2}) scale(${k.scale}) translate(-540,${-(y + ROW_H / 2)})`} opacity={k.opacity}>
							<rect x={124} y={y + 8} width={832} height={ROW_H} rx={30} fill="rgba(40,30,20,0.10)" />
							<rect x={120} y={y} width={840} height={ROW_H} rx={30} fill={C.card} stroke={hot ? C.red : 'transparent'} strokeWidth={9} />
							<Piece m={r.m} x={218} y={y + ROW_H / 2} s={0.7} r={jolt(t, r.fall, 12)} />
							<text x={322} y={y + 58} fontSize={42} fontWeight={800} fill={C.text}>
								{r.name}
							</text>
							<polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
							{pts.length ? <circle cx={668} cy={Number(pts[pts.length - 1].split(',')[1])} r={12} fill={color} stroke="#fff" strokeWidth={4} /> : null}
							<g transform={`translate(934,${y + (sold ? 86 : 118)}) scale(${1 + beat * 0.12})`}>
								<text textAnchor="end" fontSize={86} fontWeight={800} letterSpacing="-0.02em" fill={red ? C.redText : C.muted} style={{fontVariantNumeric: 'tabular-nums'}}>
									{money(shown)}
								</text>
							</g>
							{sold ? (
								<g transform={`translate(934,${y + 136}) scale(${ci(t, B.soldG, B.soldG + 0.2, 0.4, 1, E.back)})`}>
									<rect x={-196} y={-34} width={196} height={56} rx={16} fill={C.redText} />
									<text x={-98} y={8} textAnchor="middle" fontSize={38} fontWeight={800} fill="#fff" letterSpacing="0.03em">
										VENDU
									</text>
								</g>
							) : null}
						</g>
					);
				})}
			</Full>
		</div>
	);
};

// ---------------- the count. The rule of the day uses the same lines: only the figures change ----------------
const Count: React.FC<{x: number; y: number; size: number; n: string; next?: string; k?: number; word: React.ReactNode; type: number; color?: string; gap: number}> = ({x, y, size, n, next, k = 0, word, type, color = C.text, gap}) => {
	const id = `roll${Math.round(y)}`;
	const h = size * 1.04;
	return (
		<g>
			<clipPath id={id}>
				<rect x={x - size * 0.5} y={y - size * 0.86} width={size} height={h} />
			</clipPath>
			<g clipPath={`url(#${id})`} fontSize={size} fontWeight={800} textAnchor="middle" style={{fontVariantNumeric: 'tabular-nums'}}>
				<text x={x} y={y - k * h} fill={color}>
					{n}
				</text>
				{next !== undefined ? (
					<text x={x} y={y + (1 - k) * h} fill={C.greenText}>
						{next}
					</text>
				) : null}
			</g>
			<text x={x + gap} y={y - size * 0.36 + type * 0.36} fontSize={type} fontWeight={800} letterSpacing="0.01em" fill={C.text}>
				{word}
			</text>
		</g>
	);
};
const slam = (t: number, at: number) => ({scale: ci(t, at, at + 0.2, 1.5, 1, E.snap), opacity: ci(t, at, at + 0.08, 0, 1)});
const Slam: React.FC<{t: number; at: number; x: number; y: number; children: React.ReactNode}> = ({t, at, x, y, children}) => {
	const s = slam(t, at);
	return t >= at ? (
		<g transform={`translate(${x},${y}) scale(${s.scale}) translate(${-x},${-y})`} opacity={s.opacity}>
			{children}
		</g>
	) : null;
};

const Bill: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.bill, B.cards + 0.14)) return null;
	const gone = ci(t, B.cards - 0.08, B.cards + 0.04, 1, 0, E.exit);
	const v = TOTAL * ci(t, B.total, B.total + 0.34, 0, 1);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: gone, translate: `0 ${(1 - gone) * -40}px`}}>
			<Full style={{translate: `0 ${jolt(t, B.total + 0.06, 9)}px`}}>
				<rect x={124} y={904} width={832} height={576} rx={34} fill="rgba(40,30,20,0.10)" />
				<rect x={120} y={896} width={840} height={576} rx={34} fill={C.card} />
				{/* a form: the empty lines say that a total is coming */}
				{[1058, 1190].map((y) => (
					<line key={y} x1={168} x2={912} y1={y} y2={y} stroke="#DAD3C6" strokeWidth={5} strokeDasharray="2 15" strokeLinecap="round" />
				))}
				<line x1={168} x2={912} y1={1322} y2={1322} stroke="#DAD3C6" strokeWidth={6} strokeLinecap="round" />
				<text x={540} y={1430} textAnchor="middle" fontSize={92} fontWeight={800} letterSpacing="0.06em" fill="#978D7C" opacity={ci(t, B.total - 0.06, B.total + 0.02, 1, 0)}>TOTAL</text>
				<Slam t={t} at={B.n3} x={540} y={980}>
					<Count x={216} y={1032} size={140} n="3" word="MARCHÉS" type={74} gap={72} />
					{([['gold', 722], ['btc', 798], ['nas', 873]] as [Market, number][]).map(([m, x]) => (
						<Piece key={m} m={m} x={x} y={982} s={0.355} />
					))}
				</Slam>
				<Slam t={t} at={B.n2} x={540} y={1112}>
					<Count x={216} y={1164} size={140} n="2" word="MAINS" type={74} gap={72} />
					{([-1, 1] as const).map((d) => (
						<g key={d} transform={`translate(${800 + d * 44},1158) rotate(${180 + d * 12}) scale(1.24)`}>
							<Hand shape="open" skin={CAST.bertrand.skin} side={d} />
						</g>
					))}
				</Slam>
				<Slam t={t} at={B.n0} x={540} y={1244}>
					<Count x={216} y={1296} size={140} n="0" word="PLAN" type={74} gap={72} color={C.redText} />
					<rect x={744} y={1202} width={112} height={92} rx={14} fill="none" stroke="#B3AB9D" strokeWidth={6} strokeDasharray="14 12" />
					<text x={800} y={1272} textAnchor="middle" fontSize={64} fontWeight={800} fill="#B3AB9D">?</text>
				</Slam>
				{t > B.total - 0.16 ? <line x1={168} x2={mix(168, 912, ci(t, B.total - 0.16, B.total + 0.06, 0, 1, E.inOut))} y1={1322} y2={1322} stroke={C.text} strokeWidth={6} strokeLinecap="round" /> : null}
				<Slam t={t} at={B.total} x={540} y={1400}>
					<text x={540} y={1454} textAnchor="middle" fontSize={164} fontWeight={800} letterSpacing="-0.03em" fill={C.redText} style={{fontVariantNumeric: 'tabular-nums'}}>
						{money(v)}
					</text>
				</Slam>
			</Full>
		</div>
	);
};

const RuleScene: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.rule, B.shop)) return null; // straight cut with the camera
	const inn = pop(t, B.rule);
	const k1 = ci(t, B.r1, B.r1 + 0.24, 0, 1, E.back);
	const k2 = ci(t, B.r2, B.r2 + 0.24, 0, 1, E.back);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: inn.opacity}}>
			<Full>
				<g transform={`translate(540,1188) scale(${inn.scale}) translate(-540,-1188)`}>
					<rect x={124} y={904} width={832} height={576} rx={34} fill="rgba(40,30,20,0.10)" />
					<rect x={120} y={896} width={840} height={576} rx={34} fill={C.card} />
					<g transform={`translate(540,1040) scale(${1 + pulse(t, B.r1 + 0.16, 0.18) * 0.06}) translate(-540,-1040)`}>
						<Count x={256} y={1140} size={236} n="3" next="1" k={k1} word={t < B.r1 + 0.03 ? 'MARCHÉS' : 'MARCHÉ'} type={104} gap={102} />
					</g>
					<line x1={170} x2={910} y1={1186} y2={1186} stroke="#E4DED3" strokeWidth={5} strokeLinecap="round" />
					<g transform={`translate(540,1320) scale(${1 + pulse(t, B.r2 + 0.16, 0.18) * 0.06}) translate(-540,-1320)`}>
						<Count x={256} y={1418} size={236} n="0" next="1" k={k2} word="PLAN" type={104} gap={102} color={C.redText} />
					</g>
				</g>
			</Full>
		</div>
	);
};

// ---------------- three rhythms, one tap; the chosen card opens into its chart ----------------
const APP = {x: 120, y: 896, w: 840, h: 584};
const NIGHT = '#171B22';
const CARD_W = 268;
const CARDS: {m: Market; l1: string; l2: string; beat: (s: number) => number; color: string}[] = [
	{m: 'gold', l1: 'dort', l2: 'le week-end', color: '#B87C06', beat: (s) => Math.sin(s * 5.2) * 0.62 + Math.sin(s * 10.4) * 0.2},
	{m: 'btc', l1: 'ne dort', l2: 'jamais', color: '#D9740B', beat: (s) => Math.sin(s * 15) * 0.6 + Math.sin(s * 37 + 1) * 0.42},
	{
		m: 'nas',
		l1: 'se réveille',
		l2: `à 15${NB}h${NB}30`,
		color: C.blue,
		beat: (s) => {
			const u = (((s + 0.9) % 1.6) + 1.6) % 1.6; // flat, then the opening
			return u < 0.62 ? 0 : Math.sin((u - 0.62) * 27) * 1.05 * Math.exp(-(u - 0.62) * 2);
		},
	},
];
const Cards: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.cards - 0.1, B.plan + 0.3)) return null;
	return (
		<Full>
			{CARDS.map((c, i) => {
				const at = B.cards - 0.1 + i * 0.1;
				const x = 120 + i * (CARD_W + 18);
				const k = pop(t, at);
				const chosen = c.m === 'gold';
				const off = chosen ? 0 : ci(t, B.pick + 0.02, B.pick + 0.24, 0, 1);
				const out = chosen ? ci(t, B.plan, B.plan + 0.12, 1, 0) : ci(t, B.plan - 0.1, B.plan + 0.06, 1, 0);
				const press = chosen ? pulse(t, B.pick, 0.1) : 0;
				const pts: string[] = [];
				for (let q = 0; q <= 1.0001; q += 1 / 56) pts.push(`${(x + 26 + q * (CARD_W - 52)).toFixed(1)},${(1238 - c.beat(t - (1 - q) * 1.5 + i) * 52 * (1 - off)).toFixed(1)}`);
				const cx = x + CARD_W / 2;
				return t >= at ? (
					<g key={c.m} transform={`translate(${cx},${1188 + off * 26}) scale(${k.scale * (1 - press * 0.05) * (1 - off * 0.07)}) translate(${-cx},-1188)`} opacity={k.opacity * (1 - off * 0.68) * out}>
						<rect x={x + 3} y={905} width={CARD_W - 6} height={576} rx={32} fill="rgba(40,30,20,0.12)" />
						<rect x={x} y={896} width={CARD_W} height={576} rx={32} fill={C.card} stroke={chosen && t >= B.pick ? C.greenText : 'transparent'} strokeWidth={9} />
						<Piece m={c.m} x={cx} y={1016} s={1.02} r={Math.sin(t * 2.2 + i * 2) * 2.5} />
						<polyline points={pts.join(' ')} fill="none" stroke={c.color} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
						<circle cx={x + CARD_W - 26} cy={Number(pts[pts.length - 1].split(',')[1])} r={11} fill={c.color} stroke="#fff" strokeWidth={4} />
						<g fontSize={41} fontWeight={800} textAnchor="middle" fill={C.text} letterSpacing="-0.015em">
							<text x={cx} y={1376}>
								{c.l1}
							</text>
							<text x={cx} y={1428}>
								{c.l2}
							</text>
						</g>
						{chosen && t >= B.pick ? (
							<g transform={`translate(${x + CARD_W - 34},${930}) scale(${ci(t, B.pick, B.pick + 0.24, 0.3, 1, E.back)})`}>
								<circle r={38} fill={C.greenText} stroke="#fff" strokeWidth={6} />
								<path d="M-16,1 L-4,13 L17,-12" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
							</g>
						) : null}
					</g>
				) : null;
			})}
		</Full>
	);
};

// ---------------- the plan: two zones drawn before the click ----------------
const ENTRY = 3600;
const STOP = 3590;
const GOAL = 3620;
const PX = 13.6; // per dollar
const Y = (p: number) => 1280 + (ENTRY - p) * PX;
const X0 = 566; // where the click lands
const SLOT = 29;
const OUNCES = 5; // 0,05 lot
const make = (o: number, cs: number[], tails: number[]): Candle[] =>
	cs.map((c, i) => {
		const a = i ? cs[i - 1] : o;
		return {o: a, c, h: Math.max(a, c) + tails[i % tails.length], l: Math.min(a, c) - tails[(i + 1) % tails.length]};
	});
const GOOD = make(ENTRY, [3598, 3595.2, 3593.4, 3592, 3595.4, 3600.2, 3604, 3609, 3612.6, 3616.4, GOAL], [0.8, 0.5, 1.1, 0.4]);
GOOD[10].h = GOAL;
const BAD = make(ENTRY, [3598.2, 3600.6, 3597, 3595, 3596.8, 3593, STOP], [0.7, 0.4, 0.9]);
BAD[6].l = STOP;
// what the market did before: it fills the chart until the plan is drawn on it
const PAST = make(3607, [3605.4, 3608.2, 3610, 3607.6, 3604.2, 3601, 3603.4, 3606.2, 3604, 3600.4, 3597.6, 3599.4, 3602.6, 3601, 3598.4, 3596.6, 3598.8, 3601.8, 3603.6, 3602, 3599.2, 3597.8, 3600.6, 3602.4, 3600.8, ENTRY], [0.7, 1.2, 0.5, 0.9]);

const Night: React.FC<{data: Candle[]; shown: number; opacity?: number; live?: number; x0?: number; grey?: boolean}> = ({data, shown, opacity = 1, live = 0, x0 = X0 + 16, grey}) => (
	<g opacity={opacity}>
		{data.slice(0, Math.ceil(shown)).map((d, i) => {
			const f = Math.min(1, shown - i);
			const c = d.o + (d.c - d.o) * f + (i === Math.ceil(shown) - 1 ? live : 0);
			const up = c >= d.o;
			const col = grey ? (up ? '#8592A3' : '#5D6876') : up ? '#3FD694' : '#FF6B5E';
			const x = x0 + (i + 0.5) * SLOT;
			const h = Math.max(d.o, c) + (d.h - Math.max(d.o, d.c)) * f;
			const l = Math.min(d.o, c) - (Math.min(d.o, d.c) - d.l) * f;
			return (
				<g key={i}>
					<line x1={x} x2={x} y1={Y(h)} y2={Y(l)} stroke={col} strokeWidth={5} strokeLinecap="round" />
					<rect x={x - 10.5} y={Y(Math.max(d.o, c))} width={21} height={Math.max(4, Math.abs(d.o - c) * PX)} rx={4} fill={col} />
				</g>
			);
		})}
	</g>
);

const Lock: React.FC<{x: number; y: number; s: number; open: number}> = ({x, y, s, open}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M-12,-4 V-17 a12,12 0 0 1 24,0 V-4" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" transform={`translate(0,${-7 * open}) rotate(${-24 * open} 12 -4)`} />
		<rect x={-20} y={-6} width={40} height={32} rx={8} fill="#fff" />
	</g>
);

const Plan: React.FC<{t: number}> = ({t}) => {
	if (!inside(t, B.plan - 0.02, B.rule + 0.12)) return null;
	const open = ci(t, B.plan, B.plan + 0.34, 0, 1, E.snap); // the card becomes the app
	const gone = ci(t, B.rule - 0.08, B.rule + 0.08, 1, 0, E.exit);
	const box = {x: mix(120, APP.x, open), y: mix(896, APP.y, open), w: mix(CARD_W, APP.w, open), h: mix(576, APP.h, open)};
	const inn = ci(t, B.plan + 0.16, B.plan + 0.36, 0, 1);
	// drawn by the finger: the figures follow it
	const s = ci(t, B.stop, B.stopN + 0.06, 0, 1, E.inOut);
	const g = ci(t, B.goal, B.goalN + 0.06, 0, 1, E.inOut);
	const line = ci(t, B.zones, B.zones + 0.4, 0, 1, E.inOut);
	const stopAt = mix(ENTRY, STOP, s);
	const goalAt = mix(ENTRY, GOAL, g);
	const ready = t >= B.goalN + 0.2;
	const bought = t >= B.click;
	const other = ci(t, B.what, B.what + 0.2, 1, 0); // « et si tu perds ? » : the same place, another path
	const shown = t < B.riseP ? ci(t, B.fallP, B.lowP, 0, 4, E.inOut) : t < B.topP + 0.1 ? ci(t, B.riseP, B.topP, 4, 10, E.inOut) : ci(t, B.topP + 0.1, B.hit, 10, 11, E.inOut);
	const wrong = ci(t, B.what + 0.14, B.loss, 0, 7, E.inOut);
	const live = t < B.hit - 0.2 && t > B.lowP ? wave(t, 3) * 0.12 : 0;
	const redHot = Math.max(pulse(t, B.calm + 0.1, 0.3), pulse(t, B.loss + 0.06, 0.24));
	const greenHot = pulse(t, B.hit + 0.08, 0.26);
	const hand = (a: number, b: number) => ci(t, a - 0.22, a - 0.08, 0, 1) * ci(t, b, b + 0.16, 1, 0);
	const ring = ci(t, B.ring, B.ring + 0.36, 0, 1, E.inOut);
	const press = t < B.click ? 0 : ci(t, B.click + 0.06, B.click + 0.2, 0, 1);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: gone * ci(t, B.plan - 0.02, B.plan + 0.06, 0, 1)}}>
			<Full>
				<rect x={box.x + 5} y={box.y + 9} width={box.w - 10} height={box.h} rx={36} fill="rgba(40,30,20,0.16)" />
				<rect {...{x: box.x, y: box.y, width: box.w, height: box.h}} rx={36} fill={NIGHT} />
				<g opacity={inn}>
					<Piece m="gold" x={206} y={942} s={0.52} />
					<text x={282} y={957} fontSize={42} fontWeight={800} fill="#fff" letterSpacing="0.02em">
						XAU/USD
					</text>
					<text x={926} y={957} fontSize={42} fontWeight={700} fill="#AEB8C6" textAnchor="end">
						{`0,05${NB}lot`}
					</text>
					{t < B.stop + 0.4 ? <Night grey data={PAST} shown={ci(t, B.plan - 0.1, B.plan + 0.4, 18, 25, E.out) + ci(t, B.plan + 0.4, B.zones, 0, 1, E.inOut)} x0={154} opacity={ci(t, B.zones, B.zones + 0.3, 1, 0.3) * ci(t, B.stop, B.stop + 0.35, 1, 0)} live={t < B.zones ? wave(t, 6) * 0.1 : 0} /> : null}
					{/* zones */}
					<rect x={148} y={Y(goalAt)} width={784} height={Math.max(0, Y(ENTRY) - Y(goalAt))} fill="#1FA971" opacity={0.3 + greenHot * 0.3} />
					<rect x={148} y={Y(ENTRY)} width={784} height={Math.max(0, Y(stopAt) - Y(ENTRY))} fill="#E0433A" opacity={0.32 + redHot * 0.3} />
					{g > 0 ? <line x1={148} x2={932} y1={Y(goalAt)} y2={Y(goalAt)} stroke="#3FD694" strokeWidth={7} strokeLinecap="round" /> : null}
					{s > 0 ? <line x1={148} x2={932} y1={Y(stopAt)} y2={Y(stopAt)} stroke="#FF6B5E" strokeWidth={7} strokeLinecap="round" /> : null}
					{line > 0 ? <line x1={148} x2={mix(148, 932, line)} y1={Y(ENTRY)} y2={Y(ENTRY)} stroke="#fff" strokeWidth={6} strokeDasharray="4 15" strokeLinecap="round" /> : null}
					<g fontWeight={800} style={{fontVariantNumeric: 'tabular-nums'}}>
						<text x={170} y={Y(ENTRY) - 18} fontSize={42} fill="#fff" opacity={line}>
							{`Entrée ${fmt(ENTRY)}${NB}$`}
						</text>
						{/* the figures wait where they will stay, the zone comes to them */}
						<g opacity={ci(g, 0.1, 0.35, 0, 1)}>
							<text x={170} y={Y(GOAL) + 54} fontSize={42} fill="#8FF0C4">
								{`Objectif ${fmt(goalAt)}${NB}$`}
							</text>
							<text x={170} y={Y(GOAL) + 170} fontSize={110} letterSpacing="-0.03em" fill="#fff" transform={`translate(170,${Y(GOAL) + 132}) scale(${1 + greenHot * 0.12}) translate(-170,${-(Y(GOAL) + 132)})`}>
								{money((goalAt - ENTRY) * OUNCES)}
							</text>
						</g>
						<g opacity={ci(s, 0.1, 0.35, 0, 1)}>
							<text x={170} y={Y(STOP) - 34} fontSize={100} letterSpacing="-0.03em" fill="#fff" transform={`translate(170,${Y(STOP) - 68}) scale(${1 + redHot * 0.1}) translate(-170,${-(Y(STOP) - 68)})`}>
								{money((stopAt - ENTRY) * OUNCES)}
							</text>
							<text x={170} y={Y(STOP) + 44} fontSize={42} fill="#FFB4AC">
								{`Stop ${fmt(stopAt)}${NB}$`}
							</text>
						</g>
					</g>
					{/* the price, once he is in */}
					{bought ? (
						<g>
							<circle cx={X0} cy={Y(ENTRY)} r={15 * ci(t, B.click, B.click + 0.2, 0.3, 1, E.back)} fill="#fff" />
							<circle cx={X0} cy={Y(ENTRY)} r={15 + 46 * ci(t, B.click, B.click + 0.4, 0, 1)} fill="none" stroke="#fff" strokeWidth={7} opacity={ci(t, B.click, B.click + 0.4, 0.9, 0)} />
							<Night data={GOOD} shown={shown} opacity={other} live={live} />
							{wrong > 0 ? <Night data={BAD} shown={wrong} opacity={1 - other} /> : null}
						</g>
					) : null}
					{t >= B.hit && other > 0 ? (
						<g transform={`translate(${X0 + 16 + 10.5 * SLOT},${Y(GOAL)})`} opacity={other}>
							<circle r={16 + 60 * ci(t, B.hit, B.hit + 0.45, 0, 1)} fill="none" stroke="#3FD694" strokeWidth={8} opacity={ci(t, B.hit, B.hit + 0.45, 1, 0)} />
							<circle r={17} fill="#3FD694" stroke="#fff" strokeWidth={5} />
						</g>
					) : null}
					{t >= B.loss - 0.02 ? (
						<g transform={`translate(${X0 + 16 + 6.5 * SLOT},${Y(STOP)}) scale(${ci(t, B.loss - 0.02, B.loss + 0.2, 0.3, 1, E.back)})`}>
							<circle r={25} fill="#fff" stroke="#FF6B5E" strokeWidth={7} />
							<path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke={C.redText} strokeWidth={7} strokeLinecap="round" />
						</g>
					) : null}
					{ring > 0 ? <ellipse cx={302} cy={1346} rx={170} ry={60} fill="none" stroke={C.capActive} strokeWidth={9} strokeLinecap="round" pathLength={100} strokeDasharray={`${ring * 104} 200`} transform="rotate(-3 302 1346)" /> : null}
					{/* out: a tick on the gain */}
					{t >= B.out - 0.02 && other > 0 ? (
						<g transform={`translate(596,1138) scale(${ci(t, B.out - 0.02, B.out + 0.2, 0.3, 1, E.back)})`} opacity={other}>
							<circle r={41} fill="#3FD694" />
							<path d="M-19,1 L-5,15 L20,-14" fill="none" stroke={NIGHT} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
						</g>
					) : null}
				</g>
			</Full>

			{/* where Bertrand sold: the same fall, a few seconds earlier */}
			{inside(t, B.lowP - 0.1, B.riseP + 0.2) ? (() => {
				const k = pop(t, B.lowP - 0.1, B.riseP + 0.18);
				return <Rider x={X0 + 16 + 4 * SLOT + 6} y={1376} id="bertrand" emo="sad" text={money(LOSS.gold)} bg={C.redText} size={66} scale={k.scale} opacity={k.opacity} />;
			})() : null}

			{/* the button waits, locked, until both zones exist */}
			{inside(t, B.lock, B.click + 0.22) ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, scale: `${pop(t, B.lock).scale * (1 - press * 0.85)}`, opacity: Math.min(pop(t, B.lock).opacity, 1 - ci(t, B.click + 0.14, B.click + 0.22, 0, 1)), transformOrigin: t < B.click ? '756px 1170px' : `${X0}px ${Y(ENTRY)}px`}}>
					<BigButton t={t} x={584} y={1106} w={344} h={122} label="ACHETER" press={[B.click]} size={50} shift={28} bg={ready ? C.greenText : '#7F7A73'} edge={ready ? '#0D5236' : '#59554F'} beat={pulse(t, B.goalN + 0.3, 0.2)} />
					<Full>
						<Lock x={628} y={1162} s={1.0} open={ci(t, B.goalN + 0.14, B.goalN + 0.34, 0, 1, E.back)} />
					</Full>
				</div>
			) : null}
			{/* one hand does everything: draws the stop, draws the target, clicks */}
			<Finger who="sacha" angle={32} scale={1.9} x={520} y={Y(stopAt) - 4} opacity={hand(B.stop, B.stopN + 0.3)} />
			<Finger who="sacha" angle={168} scale={1.9} x={514} y={Y(goalAt) + 6} opacity={hand(B.goal, B.goalN + 0.1)} />
			<Finger who="sacha" angle={152} scale={1.9} x={792 + ci(t, B.click - 0.26, B.click, 24, 0)} y={1192 + ci(t, B.click - 0.26, B.click, 50, 0) + ci(t, B.click + 0.06, B.click + 0.3, 0, 60, E.exit)} opacity={hand(B.click - 0.06, B.click + 0.14)} />
		</div>
	);
};

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				<Hook t={t} />
				<Rows t={t} />
				<Bill t={t} />
				<Cards t={t} />
				<Plan t={t} />
				{inside(t, B.pick - 0.34, B.pick + 0.34) ? <Finger who="sacha" angle={140} scale={2.1} x={292 + ci(t, B.pick - 0.34, B.pick, 80, 0)} y={1072 + ci(t, B.pick - 0.34, B.pick, 80, 0)} opacity={ci(t, B.pick - 0.34, B.pick - 0.22, 0, 1) * ci(t, B.pick + 0.16, B.pick + 0.32, 1, 0)} /> : null}
				<RuleScene t={t} />
				{inside(t, B.shop, END) ? <Stall t={t} /> : null}

				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.rows, text: '3 MARCHÉS À LA FOIS'},
						{a: B.rows, b: B.bill, text: '3 TRADES EN MÊME TEMPS'},
						{a: B.bill, b: B.cards, text: 'L’ADDITION'},
						{a: B.cards, b: B.plan, text: 'CHACUN SON RYTHME'},
						{a: B.plan, b: L('l12').start - 0.1, text: 'AVANT DE CLIQUER'},
						{a: L('l12').start - 0.1, b: B.what, text: 'MÊME BAISSE, AVEC UN PLAN'},
						{a: B.what, b: B.rule, text: 'ET SI TU AS TORT ?'},
						{a: B.rule, b: B.shop, text: 'LA RÈGLE DU JOUR'},
						{a: B.shop, b: END, text: 'BERTRAND A CHOISI'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
