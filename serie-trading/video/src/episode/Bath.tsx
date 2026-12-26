// Episode 012: the bath, drawn once and looked at from anywhere (world.ts). The water is the price. The outlines keep their width at every
// distance (`ns`), and the details that would give the joke away (an eye, a nail, the edge of the bath) only show when the camera is far enough.
import React from 'react';
import {visemeAt} from '../data/time';
import {Pose, blinkAt, hash} from '../rig/anim';
import {BASE_POSE, Character, EMO, Emo} from '../rig/Character';
import {BERTRAND} from '../rig/cast';
import {Hand} from '../rig/parts';
import {reach, wristOf} from '../rig/reach';
import {C, E, ci} from '../ui/kit';
import {B} from './beats';
import {BATHER, Brush, Cap, Duck, Plug, Surfer, ns} from './Swim';
import {FIVE, HOUR, MIN, View, XW, Y, amp, base, chop, duckX, feetX, fiveX, hourX, minShown, minX, price, size} from './world';

const INK = C.ink;
const ink = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round', ...ns} as const;
const WATER = '#49B4E6', WATER_D = '#1C7FC2';
const blend = (a: string, b: string, p: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('');

export const at = (side: 'l' | 'r', x: number, y: number, hand: string, wr = 0, bend: 1 | -1 = -1): Pose => {
	const p = reach(side, x, y, bend);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: hand};
};
// where a hand is, and how it is turned (body frame): fingers toward +y
export const handFrame = (side: 'l' | 'r', p: Pose) => {
	const w = wristOf(side, p);
	const fa = (p[side + 'Sh'] as number) - (p[side + 'El'] as number);
	const wr = p[side + 'Wr'] as number;
	return {...w, r: side === 'r' ? -fa - wr : fa + wr};
};

// ---- the shape of the bath
const INNER = 'M-402,0 C-398,90 -392,180 -376,262 Q-362,332 -286,332 L286,332 Q362,332 376,262 C392,180 398,90 402,0 Z';
const SHELL = 'M-432,0 C-428,96 -422,190 -404,276 Q-386,364 -290,364 L290,364 Q386,364 404,276 C422,190 428,96 432,0 L402,0 C398,90 392,180 376,262 Q362,332 286,332 L-286,332 Q-362,332 -376,262 C-392,180 -398,90 -402,0 Z';

// ---- the wave, from its foot (0, 0): 60 units high when h = 1. `foot` = the colour of the water in front of it
const LIP: [number, number, number][] = [[17, -60, 5], [25, -59.5, 6.6], [33, -55.5, 7.8], [40, -49, 8.2], [44.5, -40.5, 7.8], [45.5, -32, 6.8], [43, -24, 5.6], [38.5, -18, 4.2]];
const SPLASH: [number, number, number][] = [[14, 1, 4.6], [21, -1.5, 6.6], [30, -4.5, 8], [40, -5.5, 8.6], [50, -3.5, 7.8], [58.5, -0.5, 6], [65, 1.5, 4]];
const Wave: React.FC<{h: number; k: number; t: number; id: string}> = ({h, k, t, id}) => {
	if (h < 0.03) return null;
	const back = 'M-100,3 C-66,0 -42,-36 -16,-55 C0,-65 24,-65 37,-50 C46,-40 47,-30 43,-22';
	const body = `${back} C40,-36 27,-45 16,-37 C3,-27 5,-8 22,0 C36,3 52,3 66,2 L66,5 L-100,5 Z`;
	const foam = [...LIP, ...SPLASH].map(([x, y, r], i) => ({x: x + 0.7 * Math.sin(t * 5 + i * 2.1), y: y + 0.6 * Math.cos(t * 4.4 + i * 1.7), r}));
	return (
		<g transform={`scale(1,${h})`}>
			<path d={body} fill={`url(#wave-${id})`} />
			<g fill="none" stroke="#8FDCF7" strokeWidth={Math.max(3, 1.5 * k)} strokeLinecap="round">
				<path d="M-60,-4 C-38,-14 -22,-38 -2,-49 C8,-54 20,-54 28,-48" opacity={0.75} {...ns} />
				<path d="M-34,-3 C-20,-12 -14,-30 0,-39" opacity={0.6} {...ns} />
				<path d="M-10,-2 C-8,-14 -4,-24 4,-31" opacity={0.5} {...ns} />
			</g>
			<path d={back} fill="none" {...ink} />
			<path d="M43,-22 C40,-36 27,-45 16,-37 C3,-27 5,-8 22,0" fill="none" {...ink} strokeWidth={4} opacity={0.55} />
			{foam.map((c, i) => (
				<circle key={'o' + i} cx={c.x} cy={c.y} r={c.r} fill="#fff" {...ink} strokeWidth={10} />
			))}
			{foam.map((c, i) => (
				<circle key={'f' + i} cx={c.x} cy={c.y} r={c.r} fill="#fff" />
			))}
			{foam.map((c, i) => (i % 2 ? <path key={'s' + i} d={`M${c.x + c.r * 0.55},${c.y - c.r * 0.1} a${c.r * 0.6},${c.r * 0.6} 0 0 1 ${-c.r * 0.5},${c.r * 0.6}`} fill="none" stroke="#A9DDF2" strokeWidth={Math.max(2, 0.9 * k)} strokeLinecap="round" {...ns} /> : null))}
			{k > 4
				? [0, 1, 2, 3, 4, 5, 6].map((i) => {
						const u = (t * 0.9 + hash(i * 5.1)) % 1;
						return <circle key={i} cx={40 + (hash(i) - 0.2) * 44 * u} cy={-58 - 24 * Math.sin(Math.PI * u) + 34 * u * u} r={1.2 + 1.3 * hash(i * 3.3)} fill="#fff" {...ink} strokeWidth={2.5} opacity={1 - u} />;
					})
				: null}
		</g>
	);
};

// ---- candles: x and y already in units
const Bar: React.FC<{x: number; w: number; o: number; c: number; h: number; l: number; k: number; hot?: boolean}> = ({x, w, o, c, h, l, hot}) => {
	const up = c >= o;
	const y0 = Y(28000 + Math.max(o, c)), y1 = Y(28000 + Math.min(o, c));
	return (
		<g>
			<path d={`M${x},${Y(28000 + h)} V${Y(28000 + l)}`} stroke={up ? '#0E5F3E' : '#8E211A'} strokeWidth={5} strokeLinecap="round" {...ns} />
			<rect x={x - w / 2} y={y0} width={w} height={Math.max(1.2, y1 - y0)} rx={w * 0.12} fill={up ? '#22B87B' : '#E9483E'} {...ink} strokeWidth={hot ? 5 : 4} />
		</g>
	);
};

// ---- Bertrand in his bath
const bather = (t: number): {emo: Emo; pose: Pose; hold: 'brush' | 'plug' | ''} => {
	const wag = Math.sin(t * 17) * 9;
	if (t < B.bath - 0.1) return {emo: 'happy', pose: {eOpen: 0.05, tilt: Math.sin(t * 2.4) * 4, ...at('r', 176, 96 + 10 * Math.sin(t * 6), 'fist')}, hold: 'brush'};
	if (t < B.what) return {emo: 'stern', pose: {turn: 0.5, lookX: 0.9, ...at('r', 190, 74 + wag, 'fist')}, hold: 'brush'};
	if (t < B.drain) return {emo: 'sceptic', pose: {turn: 0.4, lookX: 0.8, ...at('r', 182, 100, 'fist')}, hold: 'brush'};
	if (t < B.oops - 0.05) return {emo: 'shock', pose: {turn: 0.2, lookY: 0.7, headY: 6}, hold: ''};
	if (t < B.tap - 0.1) return {emo: 'worried', pose: {turn: -0.1, lookX: 0.5, ...at('r', 194, 40, 'fist')}, hold: 'plug'};
	if (t < B.turn) return {emo: 'listen', pose: {turn: 0.45, lookX: 0.85, lookY: -0.2}, hold: ''};
	return {emo: 'happy', pose: {turn: 0.4, lookX: 0.8, tilt: Math.sin(t * 5) * 4, ...at('r', 184, 60 + 14 * Math.sin(t * 9), 'fist')}, hold: 'brush'};
};
const BX = -285, BY = 20, BS = 0.55;
const Bather: React.FC<{t: number; k: number}> = ({t, k}) => {
	const {emo, pose, hold} = bather(t);
	const p: Pose = {...BASE_POSE, ...EMO[emo], ...pose};
	const fx = feetX(t);
	const o = 10 / k;
	const legs = [`M-232,286 L${-104 + fx * 0.4},${226 - fx * 0.5} L${10 + fx},176`, `M-216,292 L${-70 + fx * 0.45},${238 - fx * 0.45} L${82 + fx},176`];
	const nails = 1 - ci(k, 4.1, 5, 0, 1);
	const f = handFrame('r', p);
	return (
		<g>
			{legs.map((d, i) => (
				<g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
					<path d={d} stroke={INK} strokeWidth={52 + o} />
					<path d={d} stroke={i ? BERTRAND.skin : BERTRAND.skinShade} strokeWidth={52} />
				</g>
			))}
			{[-1, 1].map((s) => (
				<g key={s} transform={`translate(${(s < 0 ? 8 : 83) + fx},${154 + 2.5 * Math.sin(t * 1.9 + s)}) scale(${-s},1) rotate(${3 * Math.sin(t * 2.3 + s * 2)})`}>
					<path d="M-24,4 C-30,-30 -34,-58 -33,-80 L33,-88 C35,-60 29,-30 24,4 Q0,22 -24,4 Z" fill={BERTRAND.skin} {...ink} />
					{([[-30.5, -88, 6.6], [-20.5, -97, 7.6], [-9, -103, 8.2], [4, -107, 9.2], [20.5, -113, 12.4]] as const).map(([x, y, r], i) => (
						<g key={i}>
							<path d={`M${x - r},-70 V${y + r} A${r},${r} 0 0 1 ${x + r},${y + r} V-70`} fill={BERTRAND.skin} {...ink} />
							<path d={`M${x - r * 0.62},${y + r * 1.02} a${r * 0.62},${r * 0.7} 0 0 1 ${r * 1.24},0 q${-r * 0.62},${r * 0.42} ${-r * 1.24},0 Z`} fill="#FBE6DB" {...ink} strokeWidth={2.5} opacity={nails} />
							<path d={`M${x - r},-72 h${2 * r}`} stroke={BERTRAND.skin} strokeWidth={8} {...ns} />
						</g>
					))}
				</g>
			))}
			<g transform={`translate(${BX},${BY}) scale(${BS})`}>
				<path d="M-160,400 L160,400 L176,512 Q0,560 -150,512 Z" fill="#2B4A9B" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				<Character spec={BATHER} pose={p} viseme={visemeAt('bertrand', t)} blink={blinkAt(t, 23)} breath={0} layer="body" hat={<Cap />} />
				<Character spec={BATHER} pose={p} viseme="X" blink={0} breath={0} layer="arms" />
				{hold === 'brush' ? (
					<g transform={`translate(${f.x},${f.y - 30}) rotate(${12 + (t > B.bath && t < B.what ? Math.sin(t * 17) * 14 : 0)})`}>
						<Brush />
					</g>
				) : null}
				{hold === 'plug' ? (
					<g transform={`translate(${f.x},${f.y - 26})`}>
						<Plug len={70} swing={9 * Math.sin((t - B.oops) * 7) * Math.exp(-(t - B.oops) * 0.7)} s={1.5} />
					</g>
				) : null}
				{hold ? (
					<g transform={`translate(${f.x},${f.y}) rotate(${f.r})`}>
						<Hand shape="fist" skin={BERTRAND.skin} side={1} />
					</g>
				) : null}
			</g>
		</g>
	);
};

// ---- Nino on his board
const turnOf = (c: number) => (c < 0 ? -1 : 1) * Math.max(0.34, Math.abs(c)); // seen from the side he is thin, never a line
const nino = (t: number) => {
	const sea = Math.sin(t * 2.9), k2 = Math.sin(t * 4.3 + 1);
	const ride: Pose = {...at('l', -222, 120 + 16 * k2, 'open', 40), ...at('r', 222, 128 - 16 * k2, 'open', -40)};
	const sit = {hip: 34, feet: 74};
	if (t < B.knock) return {tilt: -7 + 5 * sea, hip: 196 + 10 * k2, feet: 98, emo: (t < B.out + 0.3 ? 'proud' : 'shock') as Emo, pose: {...ride, tilt: -4 * sea} as Pose, flip: 1};
	if (t < B.minute) return {tilt: 3 * sea, hip: 208, feet: 92, emo: (t < B.what + 0.5 ? 'shock' : 'worried') as Emo, pose: {...ride, turn: t < B.what ? -0.5 : 0, lookX: t < B.what ? -0.8 : 0} as Pose, flip: 1};
	if (t < B.hour + 0.4) return {tilt: -7 + 5 * sea, hip: 196 + 10 * k2, feet: 98, emo: 'happy' as Emo, pose: {...ride, tilt: -4 * sea} as Pose, flip: 1};
	if (t < B.drain) return {tilt: 3 * sea, hip: 208, feet: 92, emo: 'worried' as Emo, pose: {...ride, lookY: -0.8, headY: -4} as Pose, flip: 1};
	if (t < B.empty + 0.25) {
		const u = ci(t, B.drain, B.empty + 0.25, 0, 1, (x) => x);
		return {tilt: 9 * Math.sin(t * 13) * Math.sin(Math.PI * u), hip: 190, feet: 88, emo: 'shock' as Emo, pose: {...at('l', -150, 20 + 14 * Math.sin(t * 23), 'open', 0), ...at('r', 150, 20 - 14 * Math.sin(t * 23), 'open', 0)} as Pose, flip: turnOf(Math.cos(2 * Math.PI * 3 * E.inOut(u)))};
	}
	if (t < B.pipe) return {tilt: 2 * sea, hip: 205, feet: 90, emo: 'shock' as Emo, pose: {lookY: 0.7, headY: 5} as Pose, flip: 1};
	if (t < B.big) return {tilt: 4 * sea, hip: 176, feet: 92, emo: 'sad' as Emo, pose: {lookY: 0.9, headY: 10, ...at('r', 176, 250, 'open', 180), ...at('l', -120, 40, 'open', 30)} as Pose, flip: 1};
	if (t < B.stand) {
		const down = ci(t, B.big + 0.1, B.big + 0.6, 0, 1, E.inOut);
		const bored = t > B.small && t < B.turn - 0.3;
		return {tilt: 2.4 * sea, hip: 176 - (176 - sit.hip) * down, feet: 92 - (92 - sit.feet) * down, emo: (t < B.up ? 'listen' : bored ? 'deadpan' : t < B.small ? 'listen' : 'happy') as Emo, pose: {lookX: t < B.small ? 0.8 : 0.3, lookY: t < B.small ? -0.3 : 0.5, ...(bored ? {...at('r', 84, 150, 'fist', 0), tilt: 7, headY: 6} : {})} as Pose, flip: 1};
	}
	const up = ci(t, B.stand, B.stand + 0.3, 0, 1, E.back);
	return {tilt: -7 * up + 5 * sea, hip: sit.hip + (198 - sit.hip) * up + 6 * k2, feet: sit.feet + (98 - sit.feet) * up, emo: 'proud' as Emo, pose: {...ride, tilt: -4 * sea} as Pose, flip: 1};
};

// ---- the money: from him to the drain, through the pipe, and out of the picture
const PIPE = 478; // the pipe under the floor
const LEGS: [number, number][] = [[XW, 226], [XW, 336], [XW, PIPE - 40], [XW + 12, PIPE - 12], [XW + 40, PIPE], [700, PIPE]];
const along = (s: number) => {
	let left = s;
	for (let i = 1; i < LEGS.length; i++) {
		const [ax, ay] = LEGS[i - 1], [bx, by] = LEGS[i];
		const d = Math.hypot(bx - ax, by - ay);
		if (left <= d) return {x: ax + ((bx - ax) * left) / d, y: ay + ((by - ay) * left) / d, r: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI};
		left -= d;
	}
	return {x: 700, y: PIPE, r: 0};
};
const bills = (t: number) =>
	[0, 1, 2, 3].map((i) => {
		const u = (t - B.gone + 0.42 - i * 0.17) / 1.25;
		return u <= 0 || u >= 1 ? null : {...along(800 * u ** 1.35), i};
	});

const Pipe: React.FC<{t: number; k: number}> = ({t, k}) => {
	const d = `M${XW},352 V${PIPE - 40} Q${XW},${PIPE} ${XW + 40},${PIPE} H2600`;
	const o = 10 / k;
	const swell = bills(t).filter((b) => b && b.y > 372) as {x: number; y: number}[];
	return (
		<g fill="none" strokeLinecap="butt">
			<path d={d} stroke={INK} strokeWidth={42 + o} />
			{swell.map((b, i) => (
				<circle key={i} cx={b.x} cy={b.y} r={34} fill={INK} stroke={INK} strokeWidth={10} {...ns} />
			))}
			<path d={d} stroke="#A9DDF2" strokeWidth={42} />
			{swell.map((b, i) => (
				<circle key={i} cx={b.x} cy={b.y} r={34} fill="#A9DDF2" />
			))}
			<path d={d} stroke="#fff" strokeWidth={6} opacity={0.75} transform="translate(-9,-11)" />
			<path d={d} stroke="#5FB9DD" strokeWidth={5} strokeDasharray="26 40" strokeDashoffset={-t * 420} opacity={t > B.drain && t < B.tap ? 1 : 0} transform="translate(5,8)" />
			<rect x={XW - 30} y={344} width={60} height={20} rx={5} fill="#C6CEDA" {...ink} />
			<rect x={XW - 28} y={PIPE - 62} width={56} height={14} rx={5} fill="#C6CEDA" {...ink} strokeWidth={4} />
		</g>
	);
};
const Bill: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
	<g transform={`translate(${x},${y}) rotate(${r})`}>
		<rect x={-30} y={-17} width={60} height={34} rx={5} fill="#6CC98F" {...ink} strokeWidth={4} />
		<rect x={-23} y={-11} width={46} height={22} rx={3} fill="none" stroke="#2B7A4C" strokeWidth={2.5} {...ns} />
		<text y={9} fontSize={25} fontWeight={900} textAnchor="middle" fill="#1D5E39" fontFamily="Geist">
			$
		</text>
	</g>
);

const Tap: React.FC<{t: number}> = ({t}) => {
	const on = t >= B.tap && t < B.again + 2;
	const turn = 200 * ci(t, B.tap - 0.12, B.tap + 0.3, 0, 1, E.out);
	return (
		<g transform="translate(-14,0)">
			<path d="M396,0 h52 v-18 h-52 Z" fill="#C98F1E" {...ink} />
			<path d="M410,-18 V-62 Q410,-84 386,-84 H372 Q350,-84 350,-62 V-44 H374 V-58 Q374,-62 380,-62 H386 V-18 Z" fill="#F0B93A" {...ink} transform="translate(26,0)" />
			<path d="M382,-76 q-6,2 -6,14" fill="none" stroke="#FFF0B8" strokeWidth={6} strokeLinecap="round" {...ns} transform="translate(26,0)" />
			<g transform="translate(424,-98)">
				<rect x={-5} y={0} width={10} height={16} fill="#C98F1E" {...ink} strokeWidth={4} />
				<ellipse cx={0} cy={0} rx={4 + 20 * Math.abs(Math.cos((turn * Math.PI) / 180))} ry={7} fill={on ? '#2F8FE0' : '#E0433A'} {...ink} strokeWidth={4} />
			</g>
		</g>
	);
};
const Stream: React.FC<{t: number; to: number}> = ({t, to}) => {
	const fall = ci(t, B.tap, B.tap + 0.22, 0, 1, (x) => x * x);
	const cut = ci(t, B.rule - 0.1, B.rule + 0.2, 1, 0);
	if (fall <= 0 || cut <= 0) return null;
	const y1 = -42 + (to + 42) * fall;
	return (
		<g opacity={cut} transform="translate(38,0)">
			<path d={`M325,-42 C321,10 328,${y1 - 30} 318,${y1} L354,${y1} C346,${y1 - 30} 351,10 347,-42 Z`} fill="#5FC6F0" {...ink} strokeWidth={4} />
			<path d={`M332,-34 V${y1 - 8}`} stroke="#fff" strokeWidth={6} strokeDasharray="34 18" strokeDashoffset={-t * 460} strokeLinecap="round" {...ns} />
			<path d={`M341,-34 V${y1 - 8}`} stroke="#fff" strokeWidth={4} strokeDasharray="16 26" strokeDashoffset={-t * 520} strokeLinecap="round" opacity={0.8} {...ns} />
			{fall >= 1
				? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={312 + i * 12} cy={to - 3 - 6 * Math.abs(Math.sin(t * 9 + i * 1.9))} r={9} fill="#fff" {...ink} strokeWidth={3.5} />)
				: null}
		</g>
	);
};

export type Box = {x: number; y: number; w: number; h: number};
// `room` 0: only the bath (when it floats somewhere else)
export const World: React.FC<{t: number; v: View; box: Box; id: string; room?: number}> = ({t, v, box, id, room = 1}) => {
	const {k} = v;
	const x0 = v.cx - box.w / 2 / k, x1 = v.cx + box.w / 2 / k;
	const near = ci(k, 2.3, 4.2, 0, 1); // the minute: a sea, not a bath
	const far = 1 - ci(k, 1.05, 1.9, 0, 1); // the hour
	const lv = Y(base(t));
	const vortex = ci(t, B.drain + 0.1, B.drain + 0.5, 0, 1) * ci(t, B.gone + 1.2, B.gone + 1.8, 1, 0);
	const top = (x: number) => lv + chop(x, t) * (0.35 + 0.65 * (1 - near)) + 34 * vortex * Math.exp(-(((x - XW) / 34) ** 2));
	const a = Math.max(-404, x0 - 20), b = Math.min(404, x1 + 20);
	const n = 64;
	const pts = Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n).map((x) => `${x.toFixed(2)},${top(x).toFixed(2)}`);
	const h = (amp(t) * 3) / 60;
	const me = nino(t);
	const s = size(k) / k;
	const first = t < B.tap; // the first trade
	const live = price(t) - 28000;
	const shown = minShown(t);
	const duck = {x: duckX(t), y: lv + 2 + 2.5 * Math.sin(t * 2.1)};
	const eye = 1 - ci(k, 4.05, 4.95, 0, 1);
	const px = 1 / k;
	return (
		<g transform={`translate(${box.x + box.w / 2},${box.y + box.h / 2}) scale(${k}) translate(${-v.cx},${-v.cy})`}>
			<defs>
				<linearGradient id={`wave-${id}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#46B9EC" />
					<stop offset="0.55" stopColor="#1F88CC" />
					<stop offset="0.93" stopColor={blend('#5FBDEA', WATER_D, near)} />
					<stop offset="1" stopColor={blend('#73C5EA', WATER_D, near)} />
				</linearGradient>
				<linearGradient id={`sea-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1={lv} x2="0" y2={lv + 60}>
					<stop offset="0" stopColor={WATER_D} />
					<stop offset="1" stopColor="#1668A5" />
				</linearGradient>
				<clipPath id={`in-${id}`}>
					<path d={INNER} />
				</clipPath>
			</defs>
			{room > 0 ? (
				<g opacity={room}>
					<rect x={-2600} y={-2400} width={5200} height={2800} fill="#C5E5F3" />
					<g stroke="#fff" strokeWidth={5} opacity={0.95 * (1 - near)}>
						{Array.from({length: 26}, (_, i) => -1250 + i * 100).map((x) => (
							<path key={x} d={`M${x + 50},-1500 V392`} {...ns} />
						))}
						{Array.from({length: 18}, (_, i) => -1408 + i * 100).map((y) => (
							<path key={y} d={`M-1300,${y} H1300`} {...ns} />
						))}
					</g>
					<rect x={-2600} y={404} width={5200} height={1200} fill="#CDB694" />
					<rect x={-2600} y={404} width={5200} height={28} fill="#F2E9DA" {...ink} />
				</g>
			) : null}
			{room > 0.5 ? <Pipe t={t} k={k} /> : null}
			{room > 0.5 ? bills(t).map((q) => (q && q.y > 350 ? <Bill key={q.i} {...q} /> : null)) : null}
			{/* feet of the bath, then the far wall of it */}
			{[-1, 1].map((q) => (
				<path key={q} d="M250,356 C262,380 292,384 300,404 H346 C350,384 330,372 332,352 Z" transform={`scale(${q},1)`} fill="#E3AE3C" {...ink} />
			))}
			<path d={INNER} fill="#EAF6FB" />
			<path d={INNER} fill="#C5E5F3" opacity={near} />
			<path d="M-402,0 H402 V13 H-402 Z" fill="#fff" {...ink} strokeWidth={4} opacity={1 - near} />
			{/* the sky of the minute */}
			{near > 0 ? (
				<g opacity={near} fill="#fff">
					{([[104, -7, 1], [150, 6, 0.7], [66, 14, 0.8]] as const).map(([x, y, q], i) => (
						<path key={i} d={`M0,0 h26 a6,6 0 0 0 -1,-11 a8,8 0 0 0 -15,-2 a6.5,6.5 0 0 0 -10,6 a4,4 0 0 0 0,7 Z`} transform={`translate(${x + 5 * Math.sin(t * 0.5 + i)},${y}) scale(${q})`} opacity={0.92} />
					))}
				</g>
			) : null}
			{/* one candle = one hour */}
			{far > 0 && room > 0 ? (
				<g opacity={far * room}>
					{HOUR.map(([o, c, hi, lo], i) => (
						<Bar key={i} x={hourX(i)} w={29} o={o} c={c} h={hi} l={lo} k={k} />
					))}
					<Bar x={hourX(8)} w={29} o={4} c={first ? live : -80} h={6} l={first ? Math.min(live, 4) - 0.5 : -81} k={k} hot />
				</g>
			) : null}
			<Bather t={t} k={k} />
			<Stream t={t} to={lv} />
			{eye < 1 ? (
				<g transform={`translate(${duck.x},${duck.y - 70}) rotate(${t * 5})`} opacity={1 - eye} strokeLinecap="round">
					{Array.from({length: 14}, (_, i) => (
						<path key={i} transform={`rotate(${(i * 360) / 14})`} d={`M-5.2,-34.5 L0,${i % 2 ? -48 : -44} L5.2,-34.5 Z`} fill="#FFB81C" {...ink} />
					))}
				</g>
			) : null}
			<Duck x={duck.x} y={duck.y} r={3 * Math.sin(t * 1.7)} face={eye} lookX={t < B.out ? 0 : -0.7} blink={blinkAt(t, 31, [B.peek + 0.28])} thin={k < 0.5} />
			{/* the water */}
			<g clipPath={`url(#in-${id})`}>
				<g opacity={0.74 + 0.26 * near}>
					<path d={`M${pts.join(' L')} L${b},420 L${a},420 Z`} fill={near > 0.5 ? `url(#sea-${id})` : WATER} />
				</g>
				<g transform={`translate(${XW},${lv})`}>
					<Wave h={h} k={k} t={t} id={id} />
				</g>
				<path d={`M${pts.join(' L')}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" {...ns} opacity={0.95 - 0.35 * near} />
				{vortex > 0
					? [0, 1, 2].map((i) => {
							const u = (t * 1.6 + i / 3) % 1;
							return <ellipse key={i} cx={XW} cy={lv + 10 + 46 * u} rx={62 * (1 - u) + 8} ry={11 * (1 - u) + 2} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="60 26" strokeDashoffset={-t * 700} opacity={vortex * (1 - u * 0.6)} {...ns} />;
						})
					: null}
			</g>
			{room > 0.5 ? bills(t).map((q) => (q && q.y <= 350 ? <Bill key={q.i} {...q} /> : null)) : null}
			{/* the bath that fills again: the next hour is green */}
			{far > 0 && room > 0 && !first ? (
				<g opacity={far * room * ci(t, B.tap + 0.2, B.tap + 0.45, 0, 1)}>
					<Bar x={hourX(9)} w={29} o={-80} c={live} h={live + 0.5} l={-81} k={k} hot />
				</g>
			) : null}
			{/* one candle = one minute: they carry the wave */}
			{first && k > 1.5 ? (
				<g opacity={ci(k, 1.5, 2.6, 0, 1)}>
					{MIN.map(([o, c, hi, lo], i) => {
						const f = Math.max(0, Math.min(1, shown - i));
						const q = h * 1;
						return f <= 0 ? null : <Bar key={i} x={minX(i)} w={6.4} o={-20 + o * q} c={-20 + (o + (c - o) * f) * q} h={-20 + (Math.max(o, c) + (hi - Math.max(o, c)) * f) * q} l={-20 + (Math.min(o, c) - (Math.min(o, c) - lo) * f) * q} k={k} />;
					})}
				</g>
			) : null}
			{/* one candle = five minutes */}
			{!first && k > 1.15 ? (
				<g opacity={ci(k, 1.15, 1.7, 0, 1)}>
					{FIVE.map(([o, c, hi, lo], i) => (
						<Bar key={i} x={fiveX(i)} w={12} o={o} c={c} h={hi} l={lo} k={k} />
					))}
					{(() => {
						const d = Math.min(live, -30);
						if (t < B.dip) return null;
						if (t < B.turn) return <Bar x={fiveX(7)} w={12} o={-30} c={d} h={-29} l={d - 1} k={k} hot />;
						return (
							<g>
								<Bar x={fiveX(7)} w={12} o={-30} c={-50} h={-29} l={-51.5} k={k} />
								<Bar x={fiveX(8)} w={12} o={-50} c={live} h={live + 0.8} l={-51} k={k} hot />
							</g>
						);
					})()}
				</g>
			) : null}
			<Surfer x={XW} y={lv - 60 * h - 1.5 * px + chop(XW, t) * 0.4 + 30 * vortex * 0.6} s={s} tilt={me.tilt} flip={me.flip} hip={me.hip} feet={me.feet} emo={me.emo} pose={me.pose} viseme={visemeAt('nino', t)} blink={blinkAt(t, 3)} />
			{/* the plug in its hole */}
			{t < B.drain || t > B.tap - 0.15 ? <path d={`M${XW - 22},322 h44 l-5,18 h-34 Z`} fill="#2B2E36" {...ink} strokeWidth={4} opacity={1 - near} /> : null}
			{/* the edge of the bath: we look at it cut in two */}
			<g opacity={1 - near}>
				<path d={SHELL} fill="#fff" {...ink} />
				<path d="M404,276 Q386,364 290,364 L-290,364 Q-386,364 -404,276 Q-380,346 -290,347 L290,347 Q380,346 404,276 Z" fill="#BFD2DE" opacity={0.8} />
				{t >= B.drain && t < B.tap - 0.15 ? <rect x={XW - 20} y={329} width={40} height={38} fill={WATER} /> : null}
				{t >= B.drain && t < B.tap - 0.15 ? <path d={`M${XW - 20},331 V366 M${XW + 20},331 V366`} {...ink} strokeWidth={4} /> : null}
				{[-1, 1].map((q) => (
					<rect key={q} x={q < 0 ? -458 : 392} y={-15} width={66} height={30} rx={15} fill="#fff" {...ink} />
				))}
				<Tap t={t} />
			</g>
		</g>
	);
};
