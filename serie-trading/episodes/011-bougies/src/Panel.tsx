// Bottom panel of episode 011: the arena. One golden bar, one candle: the height of the first is the price of the second (see motion.ts).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, L, W} from '../data/time';
import {blinkAt} from '../rig/anim';
import {BASE_POSE, Character, EMO, Emo, Spec} from '../rig/Character';
import {NINO} from '../rig/cast';
import {END} from '../scene/camera';
import {Notice} from '../ui/blocks';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {C, E, GEIST, Pill, ci, fmt} from '../ui/kit';
import {BigButton, Finger, Tag, pop} from '../ui/live';
import {AMBER, Bell, Brace, Candle, Clock, Defs, Drops, Dust, Flame, GREEN, NIGHT, Stage, Word} from './Arena';
import {B, TICK} from './beats';
import {Barbell, Flat, Granny, GrannyFist, Mini, PANEL_BAR, lifter} from './Lifter';
import {BUY, C1, C2, CLOSE, CW, FLOOR, FRAME, GX, HIGH, LIFT_X, OPEN, S, Y, barH, gain, grannyX, high1, hip, left1, left2, price1, price2, strain, walking} from './motion';

const usd = (v: number) => fmt(Math.round(v)).replace('\u202f', '\u00a0') + '\u00a0$';
const pulse = (t: number, at: number, d = 0.18) => Math.max(0, 1 - Math.abs(t - at) / d);
const type = {fontFamily: GEIST, fontWeight: 800} as const;
const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
const X1 = C1 + CW / 2 + 20, X2 = C2 + CW / 2 + 20, C3 = 488, X3 = 590, RIGHT = 944; // where the words live, next to one candle or to two

// ---- the platform: he lifts, he lets go, he lies there; then she comes
const Platform: React.FC<{t: number}> = ({t}) => {
	const h = barH(t), e = strain(t);
	const blink = blinkAt(t, 23);
	const talk = t >= L('l01').start && t < L('l01').end;
	const flat = t >= B.bang;
	const gx = grannyX(t);
	const taken = t >= B.lift - 0.12;
	const reachOut = ci(t, B.lift - 0.34, B.lift - 0.04, 0, 1, E.inOut);
	const tremble = t > B.lock && t < B.drop ? Math.sin(t * 41) * (0.4 + 1.7 * e) : 0;
	const gone = ci(t, B.japan + 1.7, B.japan + 1.9, 1, 0);
	const barY = FLOOR - h;
	const away = t > B.japan ? gx - GX : 0; // the bar leaves with her
	const hand = {x: LIFT_X + away - gx + 14, y: barY - FLOOR};
	const rest = {x: 72, y: -206}; // her hand on the paper
	const now = {x: rest.x + (hand.x - rest.x) * reachOut, y: rest.y + (hand.y - rest.y) * reachOut};
	return (
		<g>
			{!flat ? (
				t < B.drop ? (
					<Mini
						x={LIFT_X + tremble}
						floor={FLOOR}
						bar={h}
						hip={hip(t)}
						feet={64 - 26 * ci(t, B.press + 0.2, B.heavy + 0.1, 0, 1, E.inOut)}
						heel={13 * ci(t, B.wait - 0.1, B.heavy + 0.1, 0, 1, E.inOut)}
						red={e * 0.9}
						emo={t < B.lock ? 'tense' : t < B.press + 0.3 ? 'proud' : 'tense'}
						viseme={talk && Math.sin(t * 24) > 0 ? 'D' : 'X'}
						blink={t > B.heavy ? 0.45 : blink}
						sag={5 + 5 * ci(t, B.jerk, B.lock, 0, 1) * Math.exp(-(t - B.lock) * 4) * Math.cos((t - B.lock) * 26) + e * 4 + tremble}
					/>
				) : (
					<Mini
						x={LIFT_X}
						floor={FLOOR}
						bar={h}
						hip={Math.max(26, Math.min(172, h - 122))}
						feet={44 + 30 * ci(t, B.drop + 0.14, B.bang, 0, 1)}
						red={0.8}
						emo="shock"
						hands={false}
						pose={{armK: 1, lSh: 118, lEl: -30, lWr: 0, lHand: 'open', rSh: 118, rEl: -30, rWr: 0, rHand: 'open'}}
						sag={2}
					/>
				)
			) : null}
			{t >= B.lift - 1.4 && gone > 0 ? (
				<g>
					<Granny t={t} x={gx} y={FLOOR} walk={walking(t)} hand={reachOut > 0 ? now : undefined} behind={t >= B.hold} />
					{taken ? (
						<g>
							<g transform={`translate(${LIFT_X + away},0) scale(${S})`}>
								<Barbell y={barY / S} {...PANEL_BAR} sag={4 * Math.exp(-Math.max(0, t - B.lift) * 2) * Math.cos((t - B.lift) * 20) + 3} />
							</g>
							<GrannyFist x={gx + now.x} y={barY} s={0.92} />
						</g>
					) : null}
				</g>
			) : null}
			{flat ? (
				<Flat
					x={LIFT_X}
					floor={FLOOR}
					bar={taken ? undefined : h}
					sq={1 - 0.22 * Math.exp(-(t - B.bang) * 11) * Math.cos((t - B.bang) * 24)}
					puff={Math.sin(t * (t < B.hour ? 5.2 : 3))}
					red={0.75 * Math.max(0, 1 - (t - B.bang) / 3)}
					thumb={Math.min(ci(t, B.held, B.held + 0.24, 0, 1, E.back), ci(t, B.gone + 0.05, B.gone + 0.4, 1, 0, E.inOut)) + (t > B.held + 0.2 && t < B.gone ? 0.015 * Math.sin(t * 30) : 0)}
					up={24 - 20 * ci(t, B.lift + 0.1, B.lift + 0.5, 0, 1, E.inOut) + 18 * ci(t, B.bald, B.bald + 0.3, 0, 1, E.back)}
					emo={t < B.melt ? 'shock' : t < B.lift - 0.1 ? 'sad' : t < B.bald ? 'shock' : 'sceptic'}
					pose={t < B.melt ? {lookY: -0.6} : t < B.lift - 0.1 ? {lookX: t > B.held && t < B.gone ? 0.7 : 0, lookY: 0.2} : t < B.bald ? {lookY: -0.95} : {lookX: 0.9, turn: 0.4}}
					blink={blink}
				/>
			) : null}
			<Dust t={t} at={B.bang - 0.02} x={LIFT_X} y={FLOOR - 4} s={0.9} />
		</g>
	);
};

// ---- Nino's own head, planted at the price he paid
const HEAD: Spec = {...NINO, id: 'nino3', torso: () => null, backHair: undefined};
const Planted: React.FC<{t: number; emo: Emo; look?: [number, number]; scale: number; opacity?: number; tilt?: number; dy?: number}> = ({t, emo, look = [0, 0], scale, opacity = 1, tilt = 0, dy = 0}) => (
	<g transform={`translate(${C1},${Y(BUY) + dy}) scale(${0.44 * scale})`} opacity={opacity}>
		<Character spec={HEAD} pose={{...BASE_POSE, ...EMO[emo], lookX: look[0], lookY: look[1], tilt}} viseme="X" blink={blinkAt(t, 5)} breath={0} layer="body" />
	</g>
);

// ---- his face on the finished candle: no wick, all body
const FACE: Spec = {...lifter('candle', 0, false), skin: GREEN, skinShade: '#138A5B', headShape: () => null, torso: () => null, ears: () => null};

const Star: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) =>
	k <= 0 || k >= 1 ? null : (
		<g transform={`translate(${x},${y}) rotate(${k * 70}) scale(${s * Math.sin(Math.PI * k) * 1.1})`}>
			<path d="M0,-42 C4,-10 10,-4 42,0 C10,4 4,10 0,42 C-4,10 -10,4 -42,0 C-10,-4 -4,-10 0,-42 Z" fill="#fff" {...ink} />
		</g>
	);

// his finger comes from under the edge of the arena, never over the legal notice
const InArena: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', inset: 0, clipPath: `inset(${FRAME.y}px ${1080 - FRAME.x - FRAME.w + 3}px ${1920 - FRAME.y - FRAME.h + 3}px ${FRAME.x}px round ${FRAME.r}px)`}}>{children}</div>;

const LevelTag: React.FC<{t: number; at: number; y: number; level: number; word: string; price: string}> = ({t, at, y, level, word, price}) => {
	if (t < at) return null;
	const k = ci(t, at, at + 0.26, 0.55, 1, E.back);
	return (
		<g opacity={ci(t, at, at + 0.08, 0, 1)}>
			<path d={`M${C1 - CW / 2 - 14},${level} H${X1 - 4} L${X1 + 16},${y}`} fill="none" stroke={C.ink} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
			<path d={`M${C1 - CW / 2 - 14},${level} H${X1 - 4} L${X1 + 16},${y}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
			<g transform={`translate(${X1 + 14},${y}) scale(${k})`}>
				<rect x={0} y={-44} width={296} height={88} rx={18} fill="#fff" {...ink} />
				<text x={148} y={-6} fontSize={40} letterSpacing="0.01em" fill={C.text} textAnchor="middle" {...type}>
					{word}
				</text>
				<text x={148} y={30} fontSize={34} fill={C.greenText} textAnchor="middle" {...type}>
					{price}
				</text>
			</g>
		</g>
	);
};

const Count: React.FC<{x: number; y: number; size: number; left: number; hot: boolean; beat: number; opacity: number; anchor: 'start' | 'middle'}> = ({x, y, size, left, hot, beat, opacity, anchor}) => (
	<g opacity={opacity}>
		<text x={x + (anchor === 'start' ? 3 : 0)} y={y - size * 0.92} fontSize={34} letterSpacing="0.06em" fill="#DCE4FF" textAnchor={anchor} {...type}>
			FIN DANS
		</text>
		<g transform={`translate(${x},${y - size * 0.35}) scale(${1 + 0.13 * beat})`}>
			<text x={0} y={size * 0.35} fontSize={size} letterSpacing="-0.02em" fill={hot ? '#FF6B5E' : '#fff'} textAnchor={anchor} style={{fontVariantNumeric: 'tabular-nums'}} {...type}>
				{`0:0${left}`}
			</text>
		</g>
	</g>
);

const Arena: React.FC<{t: number}> = ({t}) => {
	const p1 = price1(t), p2 = price2(t);
	const second = t >= B.lift;
	const swap = ci(t, B.japan - 0.02, B.japan + 0.4, 0, 1, E.inOut);
	const x2 = C2 + (C3 - C2) * swap;
	const lesson = t >= B.hour && t < B.you;
	const mine = t >= B.press + 0.05 && t < B.lift + 0.3 && !lesson; // his head is on the candle
	const linked = t < B.bell1 || (t >= B.lift && t < B.japan);
	const beat1 = t > B.red - 0.1 ? Math.max(0, 1 - ((((t - B.bell1) % 1) + 1) % 1) / 0.3) : 0;
	const hush = t >= B.hush - 0.05 && t < B.bell2;
	const beat2 = hush ? Math.max(pulse(t, TICK + 0.04, 0.17), pulse(t, TICK + 0.52, 0.17), pulse(t, B.bell2 + 0.04, 0.17)) : 0;
	const gap = gain(t);
	const pl = Math.round(gap / 5) * 5;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<Defs t={t} />
			<g clipPath="url(#arena)">
				<Stage light={0.85 + 0.15 * Math.sin(t * 1.7)} />
				{/* the bar and the top of the candle: one line */}
				{linked ? (
					<path d={`M432,${Y(second ? p2 : p1)} H${second ? C2 : t < B.press + 0.05 ? X1 + 20 : C1}`} stroke="#FFD84A" strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" />
				) : null}
				{/* what he let go of */}
				{t >= B.gone && t < B.you ? (
					<g opacity={ci(t, B.gone, B.gone + 0.12, 0, 1)}>
						<rect x={LIFT_X - 146} y={Y(HIGH)} width={C1 - LIFT_X + 146} height={Math.max(0, (Y(CLOSE) - Y(HIGH)) * ci(t, B.gone + 0.1, B.gone + 0.55, 0, 1, (x) => x * x))} fill={AMBER} opacity={0.24} />
						<path d={`M${LIFT_X - 146},${Y(HIGH)} H${C1}`} stroke={AMBER} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
						<g transform={`translate(${LIFT_X},0) scale(${S})`}>
							<Barbell y={(Y(HIGH) + (Y(CLOSE) - Y(HIGH)) * ci(t, B.gone + 0.1, B.gone + 0.55, 0, 1, (x) => x * x)) / S} {...PANEL_BAR} opacity={0.62 * ci(t, B.gone + 0.5, B.gone + 0.62, 1, 0)} />
						</g>
					</g>
				) : null}
				<Platform t={t} />
				{swap < 1 ? (
					<g opacity={1 - swap}>
						<Candle
							x={C1}
							o={OPEN}
							c={p1}
							h={high1(t)}
							making={t < B.bell1 ? 1 : ci(t, B.bell1, B.bell1 + 0.15, 1, 0)}
							flash={0.85 * pulse(t, B.bell1 + 0.05, 0.14)}
							dim={second ? ci(t, B.lift + 0.1, B.lift + 0.4, 0, 1) - ci(t, B.zero - 0.3, B.zero, 0, 0.75) : 0}
							melt={ci(t, B.bang + 0.1, B.melt + 1.2, 0, 1) * ci(t, B.hour - 0.1, B.hour + 0.1, 1, 0)}
							wick={t >= B.part2 && t < B.lift + 0.2 ? AMBER : '#A9F0D0'}
							wickGlow={t >= B.part2 && t < B.you ? ci(t, B.part2, B.part2 + 0.2, 0, 1) : 0}
							bodyGlow={t >= B.part1 && t < B.part2 ? ci(t, B.part1, B.part1 + 0.2, 0, 1) : 0}
						/>
						<Drops t={t} at={B.bang + 0.12} x={C1} from={Y(HIGH) + 60} to={Y(CLOSE) - 12} />
					</g>
				) : null}
				{second ? (
					<Candle x={x2} o={CLOSE} c={p2} h={p2} making={t < B.bell2 ? 1 : ci(t, B.bell2, B.bell2 + 0.15, 1, 0)} flash={0.85 * pulse(t, B.bell2 + 0.05, 0.14)} bodyGlow={ci(t, B.full, B.full + 0.2, 0, 1) * (1 - swap)} w={CW + 44 * swap} opacity={ci(t, B.lift, B.lift + 0.1, 0, 1)} />
				) : null}
				{/* the candle that looks like somebody */}
				{t >= B.bald ? (
					<g transform={`translate(${x2},${Y(HIGH) + 92}) scale(${0.63 * ci(t, B.bald, B.bald + 0.24, 0.4, 1, E.back)})`} opacity={ci(t, B.bald, B.bald + 0.06, 0, 1)}>
						<Character spec={FACE} pose={{...BASE_POSE, ...EMO[t < B.stare ? 'happy' : 'deadpan'], lookX: 0, lookY: t > B.alone && t < B.stare ? -0.8 : 0}} viseme="X" blink={blinkAt(t, 41)} breath={0} layer="body" />
					</g>
				) : null}
				<Star x={x2 - 30} y={Y(HIGH) + 24} k={(t - B.shine) / 0.7} s={1.1} />
				{mine ? (
					t < B.hour ? (
						<Planted t={t} emo={t < B.drop + 0.12 ? 'happy' : t < B.melt ? 'shock' : 'sad'} look={t < B.drop + 0.1 ? [0, 0] : t < B.bell1 ? [0, 0.9] : t < B.melt ? [0, 0] : [0.2, 0.5]} scale={ci(t, B.press + 0.05, B.press + 0.3, 0.3, 1, E.back)} tilt={t < B.drop ? Math.sin(t * 9) * 5 : Math.sin(t * 13) * 5 * Math.exp(-(t - B.drop) * 1.5)} />
					) : (
						<g>
							<Planted t={t} emo={t < B.flame + 0.1 ? 'worried' : 'tense'} look={t < B.flame + 0.12 ? [0, 0] : [0, -0.95]} scale={ci(t, B.you, B.you + 0.22, 0.3, 1, E.back)} opacity={ci(t, B.lift, B.lift + 0.25, 1, 0)} tilt={Math.sin(t * 7) * 3} />
							<Flame t={t} x={C1} y={Y(HIGH) + 6} k={Math.min(ci(t, B.flame, B.flame + 0.18, 0, 1, E.back), ci(t, B.lift - 0.05, B.lift + 0.12, 1, 0))} s={1.05} />
						</g>
					)
				) : null}
				{/* top line: the market, one candle = one hour, the bell */}
				<text x={X1 - 2} y={940} fontSize={44} letterSpacing="0.02em" fill="#FFD84A" {...type}>
					GOLD<tspan fill="#fff" dx={16}>1&nbsp;H</tspan>
				</text>
				<Bell x={904} y={892} ring={t >= B.bell2 ? t - B.bell2 : t - B.bell1} s={0.82} />
				{/* first hour */}
				{t < B.bell1 + 0.7 ? <Count x={t < B.wait ? X1 + 4 : (X1 + RIGHT) / 2} y={t < B.wait ? 1402 : 1412} size={t < B.wait ? 92 : 128} left={left1(t)} hot={t >= B.red} beat={beat1} opacity={Math.min(ci(t, B.bell1 + 0.5, B.bell1 + 0.68, 1, 0), 1)} anchor={t < B.wait ? 'start' : 'middle'} /> : null}
				{/* second hour */}
				{t >= B.lift - 0.05 && t < B.read ? <Count x={X2} y={1108} size={98} left={left2(t)} hot={t >= B.stop} beat={beat2} opacity={Math.min(ci(t, B.lift - 0.05, B.lift + 0.15, 0, 1), ci(t, B.read - 0.12, B.read, 1, 0))} anchor="start" /> : null}
				{/* one candle = one hour */}
				{t >= B.hour && t < B.body ? (
					<g>
						<Clock x={LIFT_X} y={1012} r={86} k={ci(t, B.turn, B.open - 0.16, 0, 1, E.inOut)} scale={ci(t, B.hour, B.hour + 0.26, 0.5, 1, E.back)} opacity={Math.min(ci(t, B.hour, B.hour + 0.08, 0, 1), ci(t, B.body - 0.14, B.body, 1, 0))} />
						{[['1 BOUGIE', 1154, B.turn], ['= 1 HEURE', 1204, W('l06', 'heure') - 0.1]].map(([s, y, at]) => (
							<text key={s as string} x={LIFT_X} y={y as number} fontSize={46} fill="#fff" textAnchor="middle" opacity={Math.min(ci(t, at as number, (at as number) + 0.1, 0, 1), ci(t, B.body - 0.14, B.body, 1, 0))} stroke={NIGHT} strokeWidth={9} strokeLinejoin="round" style={{paintOrder: 'stroke'}} {...type}>
								{s}
							</text>
						))}
						<g opacity={ci(t, B.body - 0.14, B.body, 1, 0)}>
							<LevelTag t={t} at={B.open} y={1374} level={Y(OPEN) - 3} word="OUVERTURE" price="3 640 $" />
							<LevelTag t={t} at={B.close} y={1272} level={Y(CLOSE)} word="CLÔTURE" price="3 645 $" />
						</g>
					</g>
				) : null}
				{/* held, let go */}
				{t >= B.part1 && t < B.you ? (
					<g opacity={ci(t, B.you - 0.12, B.you, 1, 0)}>
						<Brace x={C1 + CW / 2 + 16} y0={Y(CLOSE)} y1={Y(OPEN)} k={ci(t, B.part1, B.part1 + 0.2, 0, 1, E.back)} color={GREEN} />
						<Word t={t} at={B.part1} x={X1 + 48} y={1298} big="LE CORPS" color="#fff" size={44} />
						<Word t={t} at={B.held} x={X1 + 46} y={1386} big="TENU" color="#4BE0A6" size={90} />
						<Brace x={C1 + CW / 2 + 16} y0={Y(HIGH)} y1={Y(CLOSE) - 14} k={ci(t, B.part2, B.part2 + 0.22, 0, 1, E.back)} color={AMBER} />
						<Word t={t} at={B.part2} x={X1 + 48} y={1090} big="LA MÈCHE" color="#fff" size={44} />
						<Word t={t} at={B.gone} x={X1 + 46} y={1178} big="LÂCHÉ" color={AMBER} size={90} />
					</g>
				) : null}
				{/* the second one, finished */}
				<Word t={t} at={B.zero} end={B.japan} x={X2} y={1042} big="ZÉRO" color="#fff" size={64} />
				<Word t={t} at={B.zero + 0.12} end={B.japan} x={X2} y={1106} big="MÈCHE" color={AMBER} size={64} />
				<Word t={t} at={B.full - 0.1} end={B.japan} x={X2} y={1216} big="QUE DU" color="#fff" size={62} />
				<Word t={t} at={B.full + 0.16} end={B.japan} x={X2} y={1280} big="CORPS" color="#4BE0A6" size={66} />
				<Word t={t} at={B.name} x={X3} y={1100} big="MARUBOZU" color="#FFD84A" size={58} />
				<Word t={t} at={B.bald} x={X3} y={1182} big="= CRÂNE RASÉ" color="#fff" size={46} />
			</g>
			<rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} rx={FRAME.r} fill="none" {...ink} strokeWidth={6} />
			{/* the price, and what it costs him */}
			{t >= B.wait && t < B.lift && !lesson ? (
				<g opacity={ci(t, B.lift - 0.2, B.lift - 0.05, 1, 0)}>
					<text x={(X1 + RIGHT) / 2} y={1234} fontSize={116} letterSpacing="-0.03em" fill={pl >= 0 ? '#4BE0A6' : '#FF6B5E'} textAnchor="middle" transform={`translate(${(X1 + RIGHT) / 2},1195) scale(${1 + 0.16 * Math.max(pulse(t, B.bang + 0.1, 0.2), pulse(t, B.flame + 0.12, 0.2))}) translate(${-(X1 + RIGHT) / 2},-1195)`} style={{fontVariantNumeric: 'tabular-nums'}} {...type}>
						{(pl > 0 ? '+' : '') + usd(pl)}
					</text>
				</g>
			) : null}
		</svg>
	);
};

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const lesson = t >= B.hour && t < B.you;
	const buyIn = pop(t, B.buy + 0.02, B.wait + 0.02);
	const again = pop(t, B.want - 0.25, B.hush);
	const closed = t >= B.stop;
	// the finger comes, presses, leaves; the second time it stops in the air
	const f1 = ci(t, B.buy + 0.12, B.press, 0, 1, E.inOut), f1o = ci(t, B.press + 0.12, B.wait, 0, 1, E.inOut);
	const f2 = ci(t, B.want - 0.1, B.want + 0.34, 0, 1, E.out), f2o = ci(t, B.stop + 0.3, B.stop + 0.8, 0, 1, E.inOut);
	const hover = Math.sin(t * 9) * 7;
	const recoil = 30 * ci(t, B.stop - 0.04, B.stop + 0.12, 0, 1, E.back);
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < END ? (
					<div style={{position: 'absolute', inset: 0, opacity: ci(t, END - 0.02, END, 1, 1)}}>
						<Arena t={t} />
						{/* the price of the moment, then the one he paid */}
						{t < B.press + 0.05 ? <Tag x={X1 + 12} y={Y(price1(t))} text={usd(price1(t))} bg="#fff" color={C.text} size={58} /> : null}
						{t >= B.press + 0.05 && t < B.lift && !lesson ? <Tag x={X1 + 6} y={Y(BUY)} text={<span>ACHAT&nbsp;3&nbsp;660&nbsp;$</span>} bg={C.blue} size={42} {...pop(t, t < B.hour ? B.press + 0.05 : B.you + 0.05, B.lift)} /> : null}
						{t >= B.bell1 + 0.6 && t < B.hour ? <Tag x={X1 + 6} y={Y(CLOSE)} text="3 645 $" bg="#fff" color={C.text} size={42} {...pop(t, B.bell1 + 0.6, B.hour)} /> : null}
						{t >= B.you + 0.05 && t < B.lift ? <Tag x={X1 + 6} y={Y(CLOSE)} text="3 645 $" bg="#fff" color={C.text} size={42} {...pop(t, B.you + 0.05, B.lift)} /> : null}
						{t >= B.buy && t < B.wait + 0.02 ? (
							<div style={{position: 'absolute', inset: 0, opacity: buyIn.opacity}}>
								<BigButton t={t} x={X1 + 12} y={1146} w={346} h={104} label="ACHETER" press={[B.press]} size={56} beat={Math.max(0, Math.sin((t - B.buy) * 11))} />
								<InArena><Finger who="nino" x={826 + 14 * f1o} y={1226 + 210 * (1 - f1) + 210 * f1o} angle={154} scale={1.85} opacity={ci(t, B.wait - 0.14, B.wait, 1, 0)} /></InArena>
							</div>
						) : null}
						{t >= B.want - 0.25 && t < B.hush ? (
							<div style={{position: 'absolute', inset: 0, opacity: again.opacity}}>
								<BigButton t={t} x={X2} y={1160} w={RIGHT - X2} h={98} label={closed ? 'ATTENDS' : 'ACHETER'} press={[]} size={48} bg={closed ? '#5B6377' : undefined} edge={closed ? '#3A4152' : undefined} beat={closed ? 0 : Math.max(0, Math.sin((t - B.want) * 11))} />
								{f2o < 1 ? <InArena><Finger who="nino" x={836 + 14 * f2o} y={1262 + (closed ? recoil : hover) + 180 * (1 - f2) + 200 * f2o} angle={156} scale={1.7} /></InArena> : null}
							</div>
						) : null}
					</div>
				) : null}
				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.wait, text: "N'ACHÈTE PAS CETTE BOUGIE"},
						{a: B.wait, b: B.bang + 0.1, text: "ELLE N'EST PAS FINIE"},
						{a: B.bang + 0.1, b: B.hour, text: 'ELLE A FONDU'},
						{a: B.hour, b: B.you, text: 'COMMENT LIRE UNE BOUGIE'},
						{a: B.you, b: B.lift - 0.1, text: 'IL A ACHETÉ LA MÈCHE'},
						{a: B.lift - 0.1, b: B.stop, text: 'LA BOUGIE SUIVANTE'},
						{a: B.stop, b: B.bell2, text: 'ATTENDS LA CLÔTURE'},
						{a: B.bell2, b: B.japan, text: 'ELLE EST FINIE'},
						{a: B.japan, b: B.shine, text: 'SON NOM AU JAPON'},
						{a: B.shine, b: END, text: 'MÊME COIFFURE'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
