// Bottom panel of episode 012: one window on one world (world.ts). The four units are always at the top; the lit one follows the camera.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, W} from '../data/time';
import {END} from '../scene/camera';
import {Notice} from '../ui/blocks';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {C, E, GEIST, Pill, ci, fmt} from '../ui/kit';
import {BigButton, Finger, Tag, pop} from '../ui/live';
import {Box, World} from './Bath';
import {B} from './beats';
import {Kitchen} from './Soup';
import {BUY1, BUY2, FRAME, V, View, cam, gain, unit} from './world';

const pts = (v: number) => fmt(Math.round(v)).replace('\u202f', '\u00a0');
const usd = (v: number) => pts(v) + '\u00a0$';
const type = {fontFamily: GEIST, fontWeight: 800} as const;
const pulse = (t: number, at: number, d = 0.18) => Math.max(0, 1 - Math.abs(t - at) / d);
const FULL: Box = FRAME;
const RIGHT: View = {cx: 186, cy: 50, k: 1.72}; // the window of the moment, in the rule
const BLUE = '#2F62EE';

// ---- the four units; the blue tile slides like the camera
const UNITS = ['1 MIN', '5 MIN', '1 H', '1 J'];
const CHIP = {x: 142, y: 896, w: 190, h: 60, gap: 12};
const CLICK = W('l12', 'clique') + 0.02; // his finger touches the small window
const VERDICT = B.down + 0.5; // the big picture has answered: it goes up
type Way = {i: number; up: boolean; a: number; b: number};
const WAYS: Way[] = [
	{i: 0, up: true, a: B.min2 + 0.2, b: B.big},
	{i: 2, up: false, a: B.hour2 + 0.2, b: B.big + 0.3},
	{i: 2, up: true, a: VERDICT, b: B.again + 0.5},
];
const Badge: React.FC<{x: number; y: number; up: boolean; scale?: number; opacity?: number}> = ({x, y, up, scale = 1, opacity = 1}) => (
	<g transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
		<circle r={18} fill={up ? C.greenText : C.redText} stroke="#fff" strokeWidth={4} />
		<path d={up ? 'M0,9 V-9 M-8,-1 L0,-9 L8,-1' : 'M0,-9 V9 M-8,1 L0,9 L8,1'} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
	</g>
);
const Units: React.FC<{t: number; opacity?: number}> = ({t, opacity = 1}) => {
	const u = unit(t);
	const step = CHIP.w + CHIP.gap;
	const shift = (i: number) => -14 * Math.max(0, ...WAYS.filter((w) => w.i === i && t >= w.a && t < w.b).map((w) => Math.min(ci(t, w.a, w.a + 0.18, 0, 1), ci(t, w.b - 0.15, w.b, 1, 0))));
	return (
		<g opacity={opacity}>
			<rect x={CHIP.x - 8} y={CHIP.y - 8} width={4 * step - CHIP.gap + 16} height={CHIP.h + 16} rx={24} fill="#fff" stroke={C.ink} strokeWidth={4} />
			<clipPath id="lit-unit">
				<rect x={CHIP.x + u * step} y={CHIP.y} width={CHIP.w} height={CHIP.h} rx={17} />
			</clipPath>
			{[C.text, '#fff'].map((color, k) => (
				<g key={color} clipPath={k ? 'url(#lit-unit)' : undefined}>
					{k ? <rect x={CHIP.x + u * step} y={CHIP.y} width={CHIP.w} height={CHIP.h} rx={17} fill={BLUE} /> : null}
					{UNITS.map((s, i) => (
						<text key={s} x={CHIP.x + i * step + CHIP.w / 2 + shift(i)} y={CHIP.y + 45} fontSize={42} textAnchor="middle" fill={color} {...type}>
							{s}
						</text>
					))}
				</g>
			))}
			{WAYS.map((w) => (t >= w.a && t < w.b ? <Badge key={w.a} x={CHIP.x + w.i * step + CHIP.w - 26} y={CHIP.y + 30} up={w.up} {...pop(t, w.a, w.b)} /> : null))}
		</g>
	);
};

// a word on the picture: ink, with a white edge so that it reads on the tiles, the sea or the water
const Word: React.FC<{t: number; at: number; end: number; x: number; y: number; text: string; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'}> = ({t, at, end, x, y, text, size: s = 50, color = C.text, anchor = 'start'}) => {
	if (t < at || t >= end) return null;
	const p = pop(t, at, end);
	return (
		<g opacity={p.opacity} transform={`translate(${x},${y}) scale(${p.scale})`}>
			<text x={0} y={0} fontSize={s} fill={color} textAnchor={anchor} stroke="#fff" strokeWidth={12} strokeLinejoin="round" style={{paintOrder: 'stroke', fontVariantNumeric: 'tabular-nums'}} {...type}>
				{text}
			</text>
		</g>
	);
};

const Arrow: React.FC<{t: number; at: number; end: number; d: string; head: string; color: string; len: number}> = ({t, at, end, d, head, color, len}) => {
	if (t < at || t >= end) return null;
	const k = ci(t, at, at + 0.35, 0, 1, E.out);
	const o = ci(t, end - 0.15, end, 1, 0);
	return (
		<g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path d={d} stroke="#fff" strokeWidth={27} strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
			<path d={head} stroke="#fff" strokeWidth={27} opacity={ci(t, at + 0.2, at + 0.3, 0, 1)} />
			<path d={d} stroke={color} strokeWidth={14} strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
			<path d={head} stroke={color} strokeWidth={14} opacity={ci(t, at + 0.2, at + 0.3, 0, 1)} />
		</g>
	);
};

const clipOf = (b: Box, id: string, r: number) => (
	<clipPath id={id}>
		<rect x={b.x} y={b.y} width={b.w} height={b.h} rx={r} />
	</clipPath>
);

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const v = cam(t);
	const room = ci(v.k, 0.3, 0.42, 0, 1);
	const far = v.k < 0.6;

	// the rule: two windows on the same bath
	const split = t < B.once - 0.1 ? ci(t, B.rule - 0.05, B.rule + 0.32, 0, 1, E.out) : ci(t, B.once - 0.1, B.once + 0.25, 1, 0, E.inOut);
	const GAP = 24;
	const half = (FULL.w - GAP) / 2;
	const right: Box = {x: FULL.x + (half + GAP) * split, y: FULL.y, w: FULL.w - (half + GAP) * split, h: FULL.h};
	const left: Box = {x: FULL.x - (half + GAP) * (1 - split), y: FULL.y, w: half, h: FULL.h};
	const vr: View = {cx: v.cx + (RIGHT.cx - v.cx) * split, cy: v.cy + (RIGHT.cy - v.cy) * split, k: v.k * Math.pow(RIGHT.k / v.k, split)};
	const vl: View = {cx: 0, cy: -46, k: 0.4};
	const back = t >= B.once - 0.1; // the left window grows again
	const wide: Box = back ? {x: FULL.x, y: FULL.y, w: half + (FULL.w - half) * (1 - split), h: FULL.h} : right;
	const vw: View = back ? {cx: 0, cy: vl.cy + (V.hour.cy - vl.cy) * (1 - split), k: vl.k * Math.pow(V.hour.k / vl.k, 1 - split)} : vr;

	const pl = Math.round(gain(t));
	const first = t < B.big + 0.05;
	const f = ci(t, B.press - 0.5, B.press, 0, 1, E.inOut), fo = ci(t, B.press + 0.14, B.press + 0.6, 0, 1, E.inOut);
	const btn = pop(t, B.wait + 0.05, B.press + 0.62);

	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < END ? (
					<div style={{position: 'absolute', inset: 0}}>
						<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
							<defs>
								{clipOf(split > 0 ? wide : FULL, 'win-a', FRAME.r)}
								{clipOf(left, 'win-b', FRAME.r)}
							</defs>
							{split > 0.001 && !back ? (
								<g clipPath="url(#win-b)">
									<World t={t} v={vl} box={left} id="b" />
								</g>
							) : null}
							{split > 0.001 && back ? (
								<g clipPath="url(#win-c)">
									<clipPath id="win-c">
										<rect x={FULL.x + (half + GAP) * split + (FULL.w + 40) * (1 - split)} y={FULL.y} width={half} height={FULL.h} rx={FRAME.r} />
									</clipPath>
									<World t={t} v={RIGHT} box={{x: FULL.x + (half + GAP) * split + (FULL.w + 40) * (1 - split), y: FULL.y, w: half, h: FULL.h}} id="c" />
								</g>
							) : null}
							<g clipPath="url(#win-a)">
								{split > 0.001 ? (
									<World t={t} v={vw} box={wide} id="a" />
								) : room > 0 ? (
									<World t={t} v={v} box={FULL} id="a" room={room} />
								) : null}
								{room < 1 && far ? <Kitchen t={t} v={v} opacity={1 - room} bath={<Floating t={t} />} /> : null}
							</g>
							{split > 0.001 && back ? <rect x={FULL.x + (half + GAP) * split + (FULL.w + 40) * (1 - split)} y={FULL.y} width={half} height={FULL.h} rx={FRAME.r} fill="none" stroke={C.ink} strokeWidth={6} /> : null}
							{split > 0.001 ? (
								<g>
									<Half box={back ? wide : left} unit="1 H" word="LE SENS" t={t} at={B.rule1} show={split} />
									{back ? null : <Arrow t={t} at={B.rule1 + 0.1} end={B.once} d="M352,1150 L474,1030" head="M404,1024 L474,1030 L478,1100" color={C.green} len={180} />}
									{back ? null : <Half box={right} unit="5 MIN" word="LE MOMENT" t={t} at={CLICK} show={split} />}
									<rect x={left.x} y={left.y} width={left.w} height={left.h} rx={FRAME.r} fill="none" stroke={C.ink} strokeWidth={6} opacity={back ? 0 : 1} />
								</g>
							) : null}
							<rect x={(split > 0 ? wide : FULL).x} y={FULL.y} width={(split > 0 ? wide : FULL).w} height={FULL.h} rx={FRAME.r} fill="none" stroke={C.ink} strokeWidth={6} />
							<Units t={t} opacity={1 - Math.min(1, split * 3)} />
							{/* one candle = ... */}
							<Word t={t} at={B.min1} end={B.min2 + 0.02} x={152} y={1042} text="1 BOUGIE" />
							<Word t={t} at={B.min1 + 0.1} end={B.min2 + 0.02} x={152} y={1100} text="= 1 MINUTE" color={BLUE} />
							<Word t={t} at={B.min2} end={B.hour + 0.12} x={152} y={1072} text="ÇA MONTE" size={62} color={C.greenText} />
							<Arrow t={t} at={B.min2 + 0.04} end={B.hour + 0.12} d="M178,1318 L432,1130" head="M364,1132 L432,1130 L412,1194" color={C.green} len={340} />
							<Word t={t} at={B.hour1} end={B.hour2 + 0.02} x={936} y={1012} text="1 BOUGIE" anchor="end" size={48} />
							<Word t={t} at={B.hour1 + 0.1} end={B.hour2 + 0.02} x={936} y={1062} text="= 1 HEURE" color={BLUE} anchor="end" size={48} />
							<Word t={t} at={B.hour2} end={B.drain + 0.1} x={936} y={1030} text="ÇA DESCEND" size={56} color={C.redText} anchor="end" />
							<Arrow t={t} at={B.hour2 + 0.04} end={B.drain + 0.1} d="M440,990 L640,1108" head="M572,1114 L640,1108 L610,1046" color={C.red} len={250} />
							{/* the question, in one hour */}
							<Word t={t} at={B.up} end={B.small + 0.12} x={936} y={1012} text={t < VERDICT ? 'IL MONTE ?' : 'IL MONTE !'} size={48} color={C.greenText} anchor="end" />
							<Word t={t} at={B.down} end={VERDICT + 0.1} x={936} y={1060} text="IL DESCEND ?" size={48} color={C.redText} anchor="end" />
						</svg>
						{/* what he paid, and what it costs him */}
						{t >= B.surf && t < B.peek + 0.1 ? <Tag x={146} y={1030} side="right" text={`ACHAT ${pts(BUY1)}`} bg={C.blue} size={46} {...pop(t, B.surf, B.peek + 0.1)} /> : null}
						{t >= B.bought && t < B.minute + 0.1 ? <Tag x={936} y={1022} side="left" text={`ACHAT ${pts(BUY1)}`} bg={C.blue} size={46} {...pop(t, B.bought, B.minute + 0.1)} /> : null}
						{t >= B.drain + 0.14 && first ? (
							<div style={{position: 'absolute', right: 1080 - 940, top: 972, ...type, fontSize: 100, lineHeight: 1, letterSpacing: '-0.03em', color: C.redText, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', WebkitTextStroke: '14px #fff', paintOrder: 'stroke fill', opacity: Math.min(ci(t, B.drain + 0.14, B.drain + 0.24, 0, 1), ci(t, B.big - 0.1, B.big + 0.05, 1, 0)), scale: `${1 + 0.12 * Math.max(pulse(t, B.empty, 0.2), pulse(t, B.gone + 0.1, 0.2))}`, transformOrigin: '100% 60%'}}>{usd(pl)}</div>
						) : null}
						{/* five minutes: he waits, then he clicks */}
						{t >= B.wait && t < B.press + 0.62 ? (
							<div style={{position: 'absolute', inset: 0, opacity: btn.opacity}}>
								<BigButton t={t} x={620} y={1350} w={310} h={96} label={t < B.press - 0.55 ? 'ATTENDS' : 'ACHETER'} press={[B.press]} size={52} bg={t < B.press - 0.55 ? '#5B6377' : undefined} edge={t < B.press - 0.55 ? '#3A4152' : undefined} />
								<div style={{position: 'absolute', inset: 0, clipPath: `inset(${FRAME.y}px ${1080 - FRAME.x - FRAME.w + 3}px ${1920 - FRAME.y - FRAME.h + 3}px ${FRAME.x}px round ${FRAME.r}px)`}}>
									{t > B.press - 0.5 ? <Finger who="nino" x={800 + 14 * fo} y={1408 + 200 * (1 - f) + 200 * fo} angle={154} scale={1.85} /> : null}
								</div>
							</div>
						) : null}
						{split > 0.9 && !back && t > CLICK - 0.35 && t < CLICK + 0.55 ? (
							<div style={{position: 'absolute', inset: 0, clipPath: `inset(${FRAME.y}px ${1080 - FRAME.x - FRAME.w + 3}px ${1920 - FRAME.y - FRAME.h + 3}px ${right.x + 3}px round ${FRAME.r}px)`}}>
								<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
									<circle cx={800} cy={940} r={30 + 70 * ci(t, CLICK, CLICK + 0.45, 0, 1, E.out)} fill="none" stroke={C.greenText} strokeWidth={10} opacity={ci(t, CLICK, CLICK + 0.02, 0, 1) * ci(t, CLICK + 0.15, CLICK + 0.45, 1, 0)} />
								</svg>
								<Finger who="nino" x={816 + 190 * (1 - ci(t, CLICK - 0.35, CLICK, 0, 1, E.inOut)) + 230 * ci(t, CLICK + 0.14, CLICK + 0.45, 0, 1, E.inOut)} y={958 + 120 * (1 - ci(t, CLICK - 0.35, CLICK, 0, 1, E.inOut)) + 120 * ci(t, CLICK + 0.14, CLICK + 0.45, 0, 1, E.inOut)} angle={126} scale={1.7} />
							</div>
						) : null}
						{t >= B.press + 0.1 && t < B.rule ? <Tag x={142} y={1010} side="right" text={`ACHAT ${pts(BUY2)}`} bg={C.blue} size={40} {...pop(t, B.press + 0.1, B.rule)} /> : null}
						{t >= B.stand && t < B.rule ? (
							<div style={{position: 'absolute', left: 146, top: 1046, ...type, fontSize: 104, lineHeight: 1, letterSpacing: '-0.03em', color: C.greenText, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', WebkitTextStroke: '14px #fff', paintOrder: 'stroke fill', opacity: Math.min(ci(t, B.stand, B.stand + 0.1, 0, 1), ci(t, B.rule - 0.15, B.rule, 1, 0)), scale: `${1 + 0.12 * pulse(t, B.top, 0.2)}`, transformOrigin: '0% 60%'}}>+{usd(pl)}</div>
						) : null}
					</div>
				) : null}
				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.land - 0.2, text: 'CETTE VAGUE EST UN PIÈGE'},
						{a: B.land - 0.2, b: B.minute, text: "C'ÉTAIT UNE BAIGNOIRE"},
						{a: B.minute, b: B.hour, text: 'VU DE TRÈS PRÈS'},
						{a: B.hour, b: B.drain + 0.2, text: 'VU DE PLUS LOIN'},
						{a: B.drain + 0.2, b: B.pipe, text: 'LE BAIN SE VIDE'},
						{a: B.pipe, b: B.big, text: 'PARTIS DANS LE TUYAU'},
						{a: B.big, b: B.small, text: '1 · REGARDE EN GRAND'},
						{a: B.small, b: B.press + 0.1, text: '2 · ATTENDS TA VAGUE'},
						{a: B.press + 0.1, b: B.rule, text: 'DANS LE BON SENS'},
						{a: B.rule, b: B.once, text: 'LA RÈGLE'},
						{a: B.once, b: B.lift, text: 'ET SI ON DÉZOOME ENCORE ?'},
						{a: B.lift, b: END, text: 'IL Y A UN TRADER DANS LA SOUPE'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};

// the whole bath, small, where the view `day` puts it
const Floating: React.FC<{t: number}> = ({t}) => <World t={t} v={V.day} box={FULL} id="d" room={0} />;

// title of one of the two windows of the rule: the unit, and what it is for
const Half: React.FC<{box: Box; unit: string; word: string; t: number; at: number; show: number}> = ({box, unit: u, word, t, at, show}) => {
	const lit = ci(t, at, at + 0.16, 0, 1);
	const p = 1 + 0.07 * pulse(t, at + 0.1, 0.18);
	const cx = box.x + box.w / 2;
	return (
		<g opacity={Math.max(0, show * 2 - 1)}>
			<g transform={`translate(${cx},${box.y + 58}) scale(${p})`}>
				<rect x={-122} y={-40} width={244} height={80} rx={24} fill={lit > 0.5 ? BLUE : '#fff'} stroke={C.ink} strokeWidth={5} />
				<text x={0} y={19} fontSize={54} textAnchor="middle" fill={lit > 0.5 ? '#fff' : C.text} {...type}>
					{u}
				</text>
			</g>
			<g transform={`translate(${cx},${box.y + box.h - 34}) scale(${p})`} opacity={lit}>
				<text x={0} y={0} fontSize={56} textAnchor="middle" fill={C.text} stroke="#fff" strokeWidth={14} strokeLinejoin="round" style={{paintOrder: 'stroke'}} {...type}>
					{word}
				</text>
			</g>
		</g>
	);
};
