// What this episode adds to the scene (see serie/modele/Extra.tsx for the hooks): Bertrand runs on the spot behind his desk, exactly in step
// with the little one on the escalator; at the end he comes back from the shop with Nino's hoodie, a pink hat, neon glasses and the snail.
import React from 'react';
import {Pose} from '../rig/anim';
import {Spec} from '../rig/Character';
import {CastId} from '../rig/cast';
import {reach} from '../rig/reach';
import {C, ci} from '../ui/kit';
import {B} from './beats';
import {Snail} from './Mini';
import {Bucket, PriceTag, Shades, TRENDY} from './Shop';
import {belt, bert} from './motion';

const hand = (side: 'l' | 'r', x: number, y: number, h: string): Pose => {
	const p = reach(side, x, y);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up, [side + 'Hand']: h};
};
// somebody who loses his balance: arms out on both sides, one up while the other is down (`w` turns). Never in front of a face.
export const wobble = (w: number): Pose => {
	const out: Pose = {};
	for (const side of ['l', 'r'] as const) {
		const p = side === 'r' ? reach('r', 226 + 16 * Math.cos(w), 122 - 78 * Math.sin(w), -1) : reach('l', -200 - 14 * Math.cos(w), 156 + 66 * Math.sin(w), -1); // lower next to his neighbour
		const turn = p.el < 90 ? 360 : 0; // the same drawing, without a jump
		Object.assign(out, {[side + 'Sh']: p.sh, [side + 'El']: p.el + turn, [side + 'Wr']: p.up + turn, [side + 'Hand']: 'open'});
	}
	return out;
};
const mix = (a: Pose, b: Pose, k: number): Pose => {
	const out: Pose = {...a};
	for (const [f, v] of Object.entries(b)) out[f] = typeof v === 'number' && typeof a[f] === 'number' ? (a[f] as number) + (v - (a[f] as number)) * k : k > 0.5 ? v : a[f];
	return out;
};

export const live = (id: CastId, pose: Pose, t: number): Pose => {
	if (id !== 'bertrand') return pose;
	const run = Math.min(1, ci(t, B.win - 0.5, B.win - 0.2, 1, 0));
	if (run > 0) {
		const s = bert(t) - belt(t);
		const a = Math.sin(Math.PI * s);
		const n = (k: string) => pose[k] as number;
		return mix(pose, {bodyY: n('bodyY') - 13 - 13 * Math.cos(2 * Math.PI * s), headY: n('headY') + 5 * Math.cos(2 * Math.PI * s - 0.9), tilt: n('tilt') + a * 3, lean: -3 + a * 1.6, ...hand('l', -92, 252 + 50 * a, 'fist'), ...hand('r', 92, 252 - 50 * a, 'fist')}, run);
	}
	const j = t - B.jolt;
	const fall = (t < Math.ceil((B.jolt - 0.02) * 30 - 1e-6) / 30 - 0.01 ? 0 : 1) * ci(t, B.run2 - 0.02, B.run2 + 0.3, 1, 0); // off balance from the first image of his shot
	if (fall > 0) {
		return mix(pose, {lean: -9 * Math.exp(-j * 1.2) * Math.cos(j * 8), tilt: -9 * Math.cos(j * 7), bodyY: -10 * Math.abs(Math.sin(j * 9)), ...wobble(j * 14)}, fall);
	}
	return pose;
};

// the clothes of somebody, instead of his own (scene/Scene.tsx); never the mentor's
export const outfit = (id: CastId, t: number): Spec | undefined => (id === 'bertrand' && t >= B.shop ? TRENDY : undefined);

export const Hat: React.FC<{id: CastId; t: number}> = ({id, t}) =>
	id === 'bertrand' && t >= B.shop ? (
		<g>
			<Shades />
			<Bucket />
			<g transform="translate(136,-34)">
				<PriceTag swing={Math.sin((t - B.shop) * 5.4) * 12 * (0.35 + 0.65 * Math.exp(-(t - B.shop) * 0.9)) + 4} />
			</g>
			<Snail t={t} x={-6} y={-147} s={0.56} look={t < B.us ? -0.5 : 0} smile={0.9} shades />
		</g>
	) : null;
export const Back: React.FC<{t: number}> = () => (
	<defs>
		{/* a thicker outline round the small characters */}
		<filter id="edge" x="-20%" y="-20%" width="140%" height="140%">
			<feMorphology in="SourceAlpha" operator="dilate" radius={2} result="fat" />
			<feFlood floodColor={C.ink} result="c" />
			<feComposite in="c" in2="fat" operator="in" result="line" />
			<feMerge>
				<feMergeNode in="line" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
	</defs>
);
export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = () => null;
export const Air: React.FC<{t: number}> = () => null;
