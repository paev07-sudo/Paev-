import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Character, Spec, bodyFrame} from './rig/Character';
import {CAST, CastId} from './rig/cast';
import {Desk, DeskProps, DESK_Y, OfficeBack, SEATS} from './scene/Office';
import {Viseme} from './rig/parts';
import {blinkAt, hash, sampleTrack} from './rig/anim';
import {BASES, buildKeys} from './episode/acting';
import {SHOTS} from './episode/camera';
import * as Extra from './episode/Extra';
import {viewAt} from './scene/camera';
import {energyAt, speakingAt, visemeAt} from './data/time';
import {theme} from './theme';

const {Air, Back, Hat, Held, live} = Extra;
// hooks that an episode may leave out (looked up by name: the bundler refuses a direct import of something that is not there)
const optional = <T,>(name: string): T | undefined => (Extra as unknown as Record<string, T | undefined>)[name];
// what happens to the things on the desk (episode 009)
const things = optional<(t: number) => {hop?: number; mug?: boolean}>('things');
// other clothes for a pupil, never for the mentor (episode 010)
const outfit = optional<(id: CastId, t: number) => Spec | undefined>('outfit');
const specOf = (id: CastId, t: number): Spec => (id === 'sacha' ? CAST.sacha : (outfit?.(id, t) ?? CAST[id]));

const ORDER: CastId[] = ['nino', 'sacha', 'bertrand'];
const SEED: Record<CastId, number> = {nino: 3, sacha: 11, bertrand: 23};

// Where each character's eyes go for a gaze target.
const gazeTo = (who: CastId, target: string): {x: number; y: number; turn: number} => {
	if (target === 'cam') return {x: 0, y: 0, turn: 0};
	if (target === 'down') return {x: 0, y: 0.75, turn: 0};
	if (target === 'phone') return {x: 0.35, y: 0.9, turn: 0.15};
	const tx = SEATS[target as CastId]?.x;
	if (tx === undefined) return {x: 0, y: 0, turn: 0};
	const dx = Math.sign(tx - SEATS[who].x);
	const far = Math.abs(tx - SEATS[who].x) > 400 ? 1 : 0.8;
	return {x: dx * far, y: 0.05, turn: dx * 0.22 * far};
};

export const Scene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const keys = useMemo(() => buildKeys(), []);

	const posed = ORDER.map((id) => {
		const p = sampleTrack(BASES[id], keys[id], t, theme.ease.inOut);
		let g = p.gaze as string;
		if (g === 'auto') {
			const sp = speakingAt(t);
			g = sp && sp.who !== id ? sp.who : 'cam';
		}
		const gz = gazeTo(id, g);
		// micro saccades so the eyes never freeze
		const sx = (hash(Math.floor(t * 1.7) + SEED[id]) - 0.5) * 0.12;
		const e = energyAt(id, t);
		const pose = live(id, {
			...p,
			lookX: Math.max(-1, Math.min(1, (p.lookX as number) + gz.x + sx)),
			lookY: (p.lookY as number) + gz.y,
			turn: (p.turn as number) + gz.turn,
			headY: (p.headY as number) - e * 5 + Math.sin(t * 2.2 + SEED[id]) * 1.2,
			tilt: (p.tilt as number) + Math.sin(t * 0.9 + SEED[id] * 2) * 1.2 + e * 1.5,
		}, t);
		return {
			id,
			pose,
			// a `mouth` in the acting wins over the lip-sync: 'X' keeps it shut (his voice over a memory), 'D' is a yawn
			viseme: ((pose.mouth as Viseme | '' | undefined) || visemeAt(id, t)) as Viseme,
			blink: blinkAt(t, SEED[id]),
			breath: Math.sin((t / 3.1) * Math.PI * 2 + SEED[id]) * 0.5 + 0.5,
		};
	});

	const v = viewAt(SHOTS, t);
	const push = (id: CastId) => (id === 'sacha' ? 0 : v.push[id]);

	return (
		<svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} width={1080} height={820} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<clipPath id="aboveDesk">
					<rect x={-600} y={-400} width={2280} height={DESK_Y + 416} />
				</clipPath>
			</defs>
			<OfficeBack />
			<Back t={t} />
			{posed.map((c) => {
				const s = SEATS[c.id];
				return (
					<g key={c.id + 'b'} transform={`translate(${s.x + push(c.id)},${s.y}) scale(${s.s})`}>
						<Character spec={specOf(c.id, t)} pose={c.pose} viseme={c.viseme} blink={c.blink} breath={c.breath} layer="body" hat={<Hat id={c.id} t={t} />} />
						<g transform={bodyFrame(c.pose, c.breath)}>
							<Held id={c.id} t={t} pose={c.pose} layer="body" />
						</g>
					</g>
				);
			})}
			<Desk />
			<DeskProps {...things?.(t)} />
			<g clipPath="url(#aboveDesk)">
				{posed.map((c) => {
					const s = SEATS[c.id];
					return (
						<g key={c.id + 'a'} transform={`translate(${s.x + push(c.id)},${s.y}) scale(${s.s})`}>
							<Character spec={specOf(c.id, t)} pose={c.pose} viseme={c.viseme} blink={c.blink} breath={c.breath} layer="arms" />
							<g transform={bodyFrame(c.pose, c.breath)}>
								<Held id={c.id} t={t} pose={c.pose} layer="arms" />
							</g>
						</g>
					);
				})}
			</g>
			<Air t={t} />
		</svg>
	);
};
