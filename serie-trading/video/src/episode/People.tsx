// Episode 010: what the two small characters do on the escalator, second by second.
import React from 'react';
import {Pose, blinkAt} from '../rig/anim';
import {reach} from '../rig/reach';
import {visemeAt} from '../data/time';
import {E, ci} from '../ui/kit';
import {B} from './beats';
import {wobble} from './Extra';
import {Foot, Mini, MiniProps, blend, stride} from './Mini';
import {LAND, SX, SY, X2, belt, bert, rise2, snail, stands} from './motion';

const hand = (side: 'l' | 'r', x: number, y: number, h: string, wr = 0, bend: 1 | -1 = 1): Pose => {
	const p = reach(side, x, y, bend);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: h};
};
const mixPose = (a: Pose, b: Pose, k: number): Pose => {
	const out: Pose = {...a};
	for (const [f, v] of Object.entries(b)) out[f] = typeof v === 'number' && typeof a[f] === 'number' ? (a[f] as number) + (v - (a[f] as number)) * k : k > 0.5 ? v : (a[f] ?? v);
	return out;
};
// both fists in the air, the elbows outside
const raised = (y: number): Pose => ({...hand('l', -166, y, 'fist', 0, -1), ...hand('r', 166, y, 'fist', 0, -1)});
const FLAT: [Foot, Foot] = [{x: -19, y: -4, r: 0}, {x: 17, y: 0, r: 0}];

export const bertrandAt = (t: number): MiniProps => {
	const u = bert(t), s = u - belt(t);
	const base = {id: 'bertrand' as const, x: u * SX, y: -u * SY - 12, viseme: visemeAt('bertrand', t), blink: blinkAt(t, 41)};
	if (t >= B.sit) {
		// he gave up: he sits, and it still takes him up
		const sigh = Math.sin((t - B.sit) * 3.1);
		return {
			...base,
			face: -1,
			hip: 26,
			feet: [{x: -100, y: SY + 2, r: 0}, {x: -76, y: SY + 8, r: 0}],
			emo: 'sad',
			pose: {turn: -0.35, tilt: 7 + sigh, lean: -4, headY: 9 + sigh * 2, lookX: 0, lookY: 0.1, sweat: 1, rest: 'frown', ...hand('l', -34, 176, 'fist', -8, -1), ...hand('r', 40, 330, 'rest', 180)},
		};
	}
	const k = stands(t);
	const a = Math.sin(Math.PI * s);
	const feet: [Foot, Foot] = [stride(0, s), stride(1, s)];
	const pump = {...hand('l', -96, 262 + 56 * a, 'fist'), ...hand('r', 96, 262 - 56 * a, 'fist')};
	const run: Pose = {turn: -1.25, tilt: -3 + a * 2.5, lean: -7, headY: Math.cos(2 * Math.PI * s) * 4, lookX: -0.9, lookY: 0.2, sweat: 1, ...pump};
	const hipRun = 118 - 8 * Math.cos(2 * Math.PI * s);
	if (t < B.win) {
		// the belt has stopped: down at last
		const j = ci(t, B.rest - 0.1, B.rest + 0.15, 0, 1);
		const up = ci(t, B.win - 0.2, B.win + 0.02, 0, 1, E.out);
		const pose = mixPose({...run, turn: -1.25 + 0.5 * j, lookX: -0.9 + 0.5 * j}, {turn: 0, lookX: 0, lookY: 0, lean: 0, tilt: 0, ...raised(-30)}, up);
		return {...base, face: -1, hip: hipRun + (156 - hipRun) * k, feet: [blend(feet[0], FLAT[0], k), blend(feet[1], FLAT[1], k)], emo: t < B.stop + 0.2 ? 'tense' : 'happy', pose};
	}
	if (t < B.jolt) {
		const y = Math.sin((t - B.win) * 11) * 12 * ci(t, B.calm - 0.2, B.calm + 0.2, 1, 0.35);
		const hop = Math.abs(Math.sin((t - B.win) * 7)) * 16 * ci(t, B.win, B.calm, 1, 0);
		return {...base, y: base.y - hop, face: -1, hip: 156, feet: FLAT, emo: 'happy', pose: {turn: 0, tilt: Math.sin((t - B.win) * 5) * 4, rest: 'grin', sweat: 0.6, ...raised(-30 + y)}};
	}
	const j = t - B.jolt;
	if (k > 0.02) {
		// thrown off balance: his arms go up and down on both sides
		const fall = mixPose({turn: 0, lookX: 0, lookY: 0, tilt: 0, lean: 0, sweat: 0.6, ...raised(-30)}, {turn: 0.3, lookX: 0, lookY: 0.3, tilt: -10 * Math.cos(j * 7), lean: -15 * Math.exp(-j * 1.6) * Math.cos(j * 8), sweat: 1, ...wobble(j * 14)}, ci(j, 0, 0.1, 0, 1));
		const step = Math.max(0, Math.sin(j * 13)) * 26;
		return {...base, face: -1, hip: 140 * k + hipRun * (1 - k), feet: [blend(feet[0], {x: -30, y: -4 - step, r: step * 0.6}, k), blend(feet[1], {x: 24, y: 0, r: 0}, k)], emo: 'shock', pose: mixPose(run, fall, k)};
	}
	// he runs again, and something overtakes him
	const rel = snail(t) - u;
	const see = ci(rel, -2.2, -1.2, 0, 1, E.inOut);
	const turned = ci(rel, -0.4, 0.9, -1, 1, E.inOut);
	const look: Pose = {turn: turned * 1.2, lookX: turned * 0.8, lookY: 0.85, tilt: turned * 5 + a * 2, headY: 6 + Math.cos(2 * Math.PI * s) * 4};
	return {...base, face: -1, hip: hipRun, feet, emo: see > 0.5 ? 'shock' : 'tense', pose: mixPose(run, look, see)};
};

// ---- Nino, on the floor of the shop
const NS = 0.86; // he is a little smaller than the door of the shop, and its name stays readable above him
const HIP = 154 * NS;
const W0 = X2 - 72, W1 = X2 + 2 * SX; // he waits, then he stands on the second step (49 850 $)
const GO = B.breathe + 0.24;
const level = (u: number) => -u * SY;
const RAILY = -30 - 128; // the handrail above the steps
export const ninoAt = (t: number): MiniProps => {
	const base = {id: 'nino' as const, s: NS, viseme: visemeAt('nino', t), blink: blinkAt(t, 17)};
	const calm = {...hand('l', -128, 330, 'rest', 180), ...hand('r', 128, 330, 'rest', 180)};
	const steady = {...hand('l', -176, 214, 'open', 70), ...hand('r', 176, 214, 'open', -70)};
	if (t < GO) {
		const c = (t - B.when) / 0.66;
		const f = Math.max(0, Math.sin(c * 2 * Math.PI)) ** 0.8 * ci(t, GO - 0.2, GO, 1, 0);
		const us = ci(t, B.breathe - 0.75, B.breathe - 0.5, 0, 1, E.inOut) * ci(t, B.breathe - 0.05, B.breathe + 0.15, 1, 0);
		return {
			...base, x: W0 + f * 12, y: level(LAND) - 14, face: 1, hip: 152 - f * 8,
			feet: [{x: -18 - f * 12, y: -4, r: 0}, {x: 18 + f * 62, y: -8 * f - 22 * Math.sin(Math.PI * Math.min(1, f)), r: 10 * f}],
			emo: 'worried',
			pose: mixPose(mixPose({turn: 1, lookX: 0.85, lookY: 0.7, tilt: 3, lean: 0, ...calm}, {lean: -5, tilt: 6, ...steady}, f), {turn: 0, lookX: 0, lookY: 0, tilt: 5}, us),
		};
	}
	if (t < B.buy) {
		const k = (t - GO) / (B.buy - GO);
		const x = W0 + (W1 - W0) * E.inOut(k);
		const y = level(LAND + ci(k, 0.38, 0.92, 0, 1, E.inOut)) - 14;
		const go = (a: number, b: number, x0: number, y0: number, x1: number, y1: number): Foot => {
			const q = ci(k, a, b, 0, 1, E.inOut);
			return {x: (x0 + (x1 - x0) * q - x) / NS, y: (y0 + (y1 - y0) * q - 40 * Math.sin(Math.PI * q) - y) / NS, r: 14 * Math.sin(2 * Math.PI * q)};
		};
		const f0 = level(LAND) - 14, f1 = level(rise2(1)) - 14, f2 = level(rise2(2)) - 14;
		const near = k < 0.6 ? go(0, 0.42, W0 + 18, f0, X2 + SX, f1) : go(0.66, 1, X2 + SX, f1, W1 + 18, f2);
		return {...base, x, y, face: 1, hip: 156 - 14 * Math.sin(Math.PI * k), feet: [go(0.28, 0.72, W0 - 18, f0, W1 - 18, f2), near], emo: 'happy', pose: {turn: 0.8, lookX: 0.6, lookY: 0.2, tilt: 2, ...hand('l', -120 - 30 * Math.sin(k * 9), 300, 'rest', 180), ...hand('r', 120 + 30 * Math.sin(k * 9), 300, 'rest', 180)}};
	}
	const here = {x: W1, y: level(rise2(2)) - 14};
	if (t < B.ask) {
		const see = ci(t, B.bar, B.bar + 0.2, 0, 1, E.inOut);
		return {...base, ...here, face: 1, hip: 158 - 6 * ci(t, B.bar, B.bar + 0.08, 0, 1) * ci(t, B.bar + 0.08, B.bar + 0.3, 1, 0), feet: FLAT, emo: 'happy', pose: mixPose({turn: 0.2, lookX: 0, lookY: 0, tilt: Math.sin(t * 3) * 2, ...calm}, {turn: -0.8, lookX: -0.7, lookY: 0.9, tilt: -5}, see)};
	}
	const jump = B.slide - 0.36;
	if (t < jump) {
		const lean = ci(t, B.ask, B.ask + 0.3, 0, 1, E.inOut);
		const scared = t >= B.snap;
		const hop = scared ? 26 * Math.max(0, Math.sin(Math.PI * Math.min(1, (t - B.snap) / 0.28))) : 0;
		return {
			...base, ...here, y: here.y - hop, face: -1, hip: 154, feet: [FLAT[0], FLAT[1]],
			emo: scared ? 'shock' : 'worried',
			pose: mixPose({turn: -0.6, lookX: -0.7, lookY: 0.9, tilt: -5, lean: 0, ...calm}, {turn: -1.1, lookX: -0.9, lookY: 0.8, tilt: -8, lean: -11 + (scared ? 9 : 0), ...hand('l', -150, 250, 'open', 60), ...hand('r', 168, 200, 'open', -60)}, lean),
		};
	}
	// onto the handrail, down, and back on the floor
	const end = B.landed - 0.2;
	const X = (q: number) => W1 - 26 + (X2 - 40 - (W1 - 26)) * q;
	const railAt = (x: number) => level(rise2((x + 18 - X2) / SX)) + RAILY - 8;
	const legs: [Foot, Foot] = [{x: -112, y: 70, r: 26}, {x: -96, y: 92, r: 20}];
	const joy = {turn: -0.9, lookX: -0.7, lookY: 0.3, tilt: 4, lean: 9, sweat: 0, ...hand('l', -170, 10, 'open'), ...hand('r', 172, 20, 'open')};
	if (t < B.slide) {
		const q = ci(t, jump, B.slide, 0, 1, E.inOut);
		const x = here.x + (X(0) - here.x) * q;
		const hipY = here.y - HIP + (railAt(X(0)) - (here.y - HIP)) * q - 46 * Math.sin(Math.PI * q);
		return {...base, x, y: hipY, face: -1, hip: 0, feet: [blend({...FLAT[0], y: 154}, legs[0], q), blend({...FLAT[1], y: 154}, legs[1], q)], emo: 'tense', pose: mixPose({turn: -0.6, lookX: -0.7, lookY: 0.8, lean: 0, tilt: 0, ...calm}, joy, q)};
	}
	if (t < end) {
		const q = ((t - B.slide) / (end - B.slide)) ** 1.35;
		const x = X(q);
		return {...base, x, y: railAt(x), face: -1, hip: 0, feet: legs, emo: 'tense', pose: joy};
	}
	const q = ci(t, end, B.landed, 0, 1, (v) => v);
	const x = X(1) + (X2 - 128 - X(1)) * q;
	const floor = level(LAND) - 14 - HIP;
	const land = t >= B.landed ? 20 * Math.exp(-(t - B.landed) * 9) : 0;
	const y = railAt(X(1)) + (floor - railAt(X(1))) * q * q - 30 * Math.sin(Math.PI * q) + land;
	const done = ci(t, B.landed + 0.05, B.landed + 0.3, 0, 1, E.inOut);
	return {...base, x, y, face: -1, hip: 0, feet: [blend(legs[0], {...FLAT[0], y: 154 - land / NS}, q), blend(legs[1], {...FLAT[1], y: 154 - land / NS}, q)], emo: done > 0.5 ? 'happy' : 'tense', pose: mixPose(joy, {turn: 0, lookX: 0, lookY: 0, tilt: 3, lean: 0, ...calm}, done)};
};

export const Person: React.FC<MiniProps> = (p) => <Mini {...p} />;
