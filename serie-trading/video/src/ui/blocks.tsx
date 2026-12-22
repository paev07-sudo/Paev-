// Ready-made blocks for the bottom panel, all inside SAFE. Episode files compose them; timing stays in the episode.
import React from 'react';
import {C, E, GEIST, SAFE, ci, show} from './kit';

const box = (top: number): React.CSSProperties => ({position: 'absolute', left: SAFE.left, width: SAFE.width, boxSizing: 'border-box', top, fontFamily: GEIST});
const shadow = '0 10px 30px rgba(40,30,20,0.10)';

// One big centred statement: the thing to read right now. Use it whenever a section would otherwise start empty.
// Characters per line: about 17 at size 84, 13 at 110, 9 at 150.
export const Headline: React.FC<{t: number; at: number; end?: number; top: number; size?: number; children: React.ReactNode}> = ({t, at, end = 1e9, top, size = 84, children}) => (
	<div style={{...box(top), textAlign: 'center', textWrap: 'balance', fontSize: size, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', color: C.text, ...show(t, at, end)}}>{children}</div>
);

// Label + value + horizontal gauge (w = 0..1).
export const Bar: React.FC<{t: number; at: number; top: number; label: string; value: string; w: number; color: string; valueColor?: string}> = ({t, at, top, label, value, w, color, valueColor = C.text}) => (
	<div style={{...box(top), ...show(t, at, 1e9)}}>
		<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10, whiteSpace: 'nowrap'}}>
			<span style={{fontSize: 32, fontWeight: 700, color: C.muted, letterSpacing: '0.03em'}}>{label}</span>
			<span style={{fontSize: 60, fontWeight: 800, color: valueColor, fontVariantNumeric: 'tabular-nums'}}>{value}</span>
		</div>
		<div style={{height: 58, borderRadius: 16, background: '#E1DBCF', overflow: 'hidden'}}>
			<div style={{height: '100%', width: `${Math.max(0, Math.min(1, w)) * 100}%`, background: color, borderRadius: 16}} />
		</div>
	</div>
);

// One line of a calculation. `strong` = the result.
export const Row: React.FC<{t: number; at: number; top: number; label: string; value: string; color?: string; strong?: boolean; pulse?: number}> = ({t, at, top, label, value, color = C.text, strong, pulse = 0}) => (
	<div
		style={{
			...box(top),
			height: 116,
			background: strong ? C.pill : C.card,
			borderRadius: 26,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			padding: '0 36px',
			whiteSpace: 'nowrap',
			boxShadow: shadow,
			...show(t, at, 1e9),
		}}
	>
		<span style={{fontSize: 42, fontWeight: 700, color: strong ? '#fff' : C.text}}>{label}</span>
		<span style={{fontSize: 62, fontWeight: 800, color: strong ? C.capActive : color, fontVariantNumeric: 'tabular-nums', scale: `${1 + pulse * 0.08}`}}>{value}</span>
	</div>
);

// Verdict row: tick or cross, title, detail, amount.
export const Recap: React.FC<{t: number; at: number; top: number; good: boolean; title: string; sub: string; value: string}> = ({t, at, top, good, title, sub, value}) => (
	<div
		style={{
			...box(top),
			height: 158,
			background: C.card,
			borderRadius: 28,
			border: `5px solid ${good ? C.green : C.red}`,
			display: 'flex',
			alignItems: 'center',
			padding: '0 28px',
			gap: 22,
			whiteSpace: 'nowrap',
			boxShadow: shadow,
			...show(t, at, 1e9),
		}}
	>
		<div style={{width: 72, height: 72, borderRadius: 36, background: good ? C.green : C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
			<svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
				<path d={good ? 'M4 13 L10 19 L20 6' : 'M5 5 L19 19 M19 5 L5 19'} />
			</svg>
		</div>
		<div style={{flex: 1, minWidth: 0}}>
			<div style={{fontSize: 42, fontWeight: 800, color: C.text}}>{title}</div>
			<div style={{fontSize: 32, fontWeight: 500, color: C.muted, marginTop: 2}}>{sub}</div>
		</div>
		<div style={{fontSize: 60, fontWeight: 800, color: good ? C.greenText : C.redText}}>{value}</div>
	</div>
);

// Rubber stamp: one per episode, on the loss or the verdict.
export const Stamp: React.FC<{t: number; at: number; top: number; text: string; color?: string}> = ({t, at, top, text, color = C.red}) =>
	t >= at - 0.05 ? (
		<div style={{...box(top), display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					border: `8px solid ${color}`,
					color,
					background: 'rgba(255,255,255,0.96)',
					borderRadius: 22,
					padding: '8px 34px',
					fontWeight: 800,
					fontSize: 72,
					whiteSpace: 'nowrap',
					rotate: '-4deg',
					scale: `${ci(t, at - 0.05, at + 0.2, 1.8, 1, E.snap)}`,
					opacity: ci(t, at - 0.05, at + 0.1, 0, 1),
				}}
			>
				{text}
			</div>
		</div>
	) : null;

// The rule to remember, white on black.
export const Rule: React.FC<{t: number; at: number; top: number; children: React.ReactNode; size?: number}> = ({t, at, top, children, size = 50}) => (
	<div style={{...box(top), display: 'flex', justifyContent: 'center', ...show(t, at, 1e9)}}>
		<div style={{background: C.pill, color: '#fff', fontWeight: 800, fontSize: size, lineHeight: 1.15, padding: '24px 40px', borderRadius: 26, textAlign: 'center', textWrap: 'balance', maxWidth: SAFE.width, boxSizing: 'border-box'}}>{children}</div>
	</div>
);

// Legal mention, always on screen, above the area where TikTok writes the post text, readable (5.6:1).
export const Notice: React.FC = () => (
	<div style={{...box(1498), textAlign: 'center', color: C.muted, lineHeight: 1.3}}>
		<div style={{fontSize: 29, fontWeight: 700}}>Exemple fictif, pas un conseil en investissement.</div>
		<div style={{fontSize: 25, fontWeight: 500}}>74 à 89 % des comptes CFD de particuliers perdent de l’argent (ESMA).</div>
	</div>
);
