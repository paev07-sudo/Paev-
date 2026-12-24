// Episode 008 — le spread, a toll road. Acting keys anchored on the spoken words. The hands on the wheel, the hand on the
// shutter and the jolts of the car come from Extra.tsx: here are faces, bodies and looks.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {reach} from '../rig/reach';
import {theme} from '../theme';
import {MENTOR_BASE, arms, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';
import {B} from './beats';

const E = theme.ease;
const at = (side: 'l' | 'r', x: number, y: number, hand: string, wr = 0, bend: 1 | -1 = 1): Pose => {
	const p = reach(side, x, y, bend);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: hand};
};
const UP = (hand: string) => at('r', 186, 80, hand, 0, -1); // in the car: above the mirror, between the two heads
const CUP = at('r', 150, 128, 'fist', 0, -1); // the cup held high
const CUP_LOW = at('r', 150, 396, 'fist', 0, -1); // down on the desk, out of the close-up

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.listen, ...arm('r', 'phone'), gaze: 'phone', mouth: ''},
	sacha: {...MENTOR_BASE},
	bertrand: {...BASE_POSE, ...EMO.proud, ...CUP, gaze: 'cam'},
};

// A pose that changes on a cut must be complete on the first image of the new shot, and invisible on the last one of the old.
const on = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015;
const hands = (cut: number, p: Parameters<typeof arms>[2]): Key[] => [arms(on(cut), 'l', p, 0.01), arms(on(cut), 'r', p, 0.01)];
// Hands that show a gap: palms up, close together, then wide apart. The forearms turn on the outside (+360°), not across the chest.
const palms = (x: number, out: boolean): Pose => {
	const r: Pose = {};
	for (const side of ['l', 'r'] as const) {
		const q = at(side, side === 'l' ? -x : x, 236, 'flat', 0, out ? -1 : 1);
		r[side + 'Hand'] = 'flat';
		r[side + 'Sh'] = q[side + 'Sh'];
		r[side + 'El'] = (q[side + 'El'] as number) + (out ? 360 : 0);
		r[side + 'Wr'] = (q[side + 'Wr'] as number) + (out ? 360 : 0);
	}
	return r;
};
// after `palms`, the left forearm goes down on the outside too, not across his neck; it stays one turn ahead until the next cut
const low = (p: 'desk' | 'tap'): Pose => {
	const q = arm('l', p);
	return {...q, lEl: (q.lEl as number) + 360, lWr: (q.lWr as number) + 360};
};
const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];
const hop = (t: number, d = 8): Key[] => [set(t, {bodyY: d}, 0.1), set(t + 0.1, {bodyY: -d * 0.7}, 0.14, E.back), set(t + 0.26, {bodyY: 0}, 0.2)];
const wheel = (t: number, side: 'l' | 'r', d = 0.24) => arms(t, side, 'desk', d); // hand `rest` = Extra.tsx puts it on the wheel

export const buildKeys = (): Record<CastId, Key[]> => {
	const l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07'), l08 = L('l08'), l09 = L('l09');
	const l10 = L('l10'), l11 = L('l11'), l13 = L('l13'), l14 = L('l14'), l15 = L('l15');

	const sacha: Key[] = [
		// l01 the cup: he lets him finish
		gaze(0, 'bertrand'),
		set(0, {turn: 0.42}, 0.01),
		emo(0, 'sceptic', 0.01),
		gaze(l02.start - 0.12, 'cam'),
		set(l02.start - 0.12, {turn: 0, tilt: -3}, 0.2),
		// l02 and you lost
		emo(l02.start, 'neutral', 0.16),
		arms(l02.start - 0.02, 'l', 'open', 0.24),
		...nod(W('l02', '40') + 0.04, 7),
		arms(W('l02', 'payé') - 0.3, 'l', 'desk', 0.22),
		emo(W('l02', 'payé') - 0.24, 'smug', 0.16),
		set(W('l02', 'payé') - 0.2, {tilt: 4}, 0.22),
		...nod(B.flip + 0.1, 8),
		// l03 listens; l04 the desk is gone: one look around, then us
		gaze(l03.start, 'bertrand'),
		set(l03.start, {turn: 0.4, tilt: 0}, 0.2),
		gaze(on(B.cut), 'nino'),
		set(on(B.cut), {turn: -0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.cut), 'neutral', 0.01),
		set(B.gate, {eOpen: 1.2}, 0.06, E.snap),
		set(B.gate + 0.3, {eOpen: 1}, 0.2),
		gaze(W('l04', 'vous') - 0.1, 'cam'),
		set(W('l04', 'vous') - 0.1, {turn: 0, tilt: 4}, 0.2),
		emo(W('l04', 'vous') - 0.05, 'smug', 0.2),
		// l05 two prices
		emo(on(B.app), 'neutral', 0.01),
		set(on(B.app), {tilt: 0, headY: 0, turn: 0}, 0.01),
		arms(l05.start, 'l', 'tap', 0.24),
		gaze(l05.start + 0.1, 'down'),
		gaze(B.two - 0.04, 'cam'),
		arms(B.two - 0.08, 'r', 'count2', 0.24),
		...nod(B.two + 0.06, 6),
		// l06 dear, then cheap
		...hands(l06.start - 0.04, 'desk'),
		set(l06.start - 0.02, {tilt: 5, headY: -5}, 0.24),
		set(W('l06', 'plus'), {headY: -9, bOut: 0.7, bIn: 0.4}, 0.2, E.back),
		set(B.sell - 0.02, {tilt: -5, headY: 6}, 0.22),
		emo(B.sell, 'sceptic', 0.2),
		...nod(W('l06', 'moins'), 8),
		// l07 the gap has a name
		emo(on(l07.start - 0.04), 'neutral', 0.01),
		set(on(l07.start - 0.04), {tilt: 0, headY: 0, ...palms(44, false)}, 0.01),
		set(B.gap + 0.04, palms(172, true), 0.26, E.back),
		emo(B.spread - 0.04, 'happy', 0.2),
		...nod(B.spread + 0.02, 7),
		set(B.toll - 0.2, low('desk'), 0.24, E.back),
		set(B.toll - 0.2, {...arm('r', 'point'), rEl: 220, rWr: 0}, 0.22, E.back), // el -140, by the short way
		set(B.toll, {tilt: 4}, 0.2),
		// l08 he presses the button
		arms(l08.start - 0.05, 'r', 'desk', 0.2),
		set(B.tap - 0.24, low('tap'), 0.22, E.back),
		gaze(B.tap - 0.2, 'down'),
		set(B.tap - 0.04, {headY: 6, tilt: 0}, 0.1, E.snap),
		set(B.tap + 0.14, {headY: 0}, 0.2),
		gaze(B.tap + 0.34, 'cam'),
		emo(B.red - 0.1, 'sceptic', 0.18),
		// l09 the passenger
		arms(on(B.road), 'l', 'desk', 0.01),
		gaze(on(B.road), 'bertrand'),
		set(on(B.road), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.road), 'listen', 0.01),
		set(B.short, {tilt: -5}, 0.24),
		// l10 the sum, straight to us
		gaze(on(l10.start - 0.06), 'cam'),
		set(on(l10.start - 0.06), {turn: 0, tilt: 0}, 0.01),
		emo(on(l10.start - 0.06), 'neutral', 0.01),
		...nod(B.pay + 0.24, 7),
		set(B.win, {tilt: 6}, 0.2),
		emo(B.win, 'sceptic', 0.2),
		// forty tolls: he holds on
		set(on(B.run), {tilt: 0, headY: 0}, 0.01),
		emo(B.run + 0.1, 'tense', 0.2),
		gaze(B.run + 0.5, 'nino'),
		set(B.run + 0.5, {turn: -0.25}, 0.2),
		gaze(B.forty - 0.1, 'cam'),
		set(B.forty - 0.1, {turn: 0}, 0.2),
		emo(B.forty, 'deadpan', 0.16),
		gaze(l11.start - 0.05, 'bertrand'),
		set(l11.start, {turn: 0.42}, 0.2),
		emo(B.more + 0.2, 'shock', 0.16),
		// l13 the brake
		gaze(l13.start - 0.05, 'bertrand'),
		set(on(B.brake), {turn: 0.35, tilt: 0}, 0.01),
		emo(B.brake, 'stern', 0.1),
		set(B.brake + 0.02, UP('open'), 0.16, E.back),
		gaze(B.fall - 0.05, 'cam'),
		set(B.fall - 0.05, {turn: 0}, 0.2),
		emo(B.fall, 'neutral', 0.2),
		arms(B.fall - 0.02, 'r', 'desk', 0.24),
		set(B.best - 0.12, UP('two'), 0.2, E.back),
		...nod(B.best + 0.04, 6),
		// l14 the rule, close
		arms(on(B.rule), 'r', 'desk', 0.01),
		set(on(B.rule), {tilt: 0, headY: 0, turn: 0}, 0.01),
		emo(on(B.rule), 'neutral', 0.01),
		set(l14.start + 0.1, {tilt: -5}, 0.24),
		gaze(B.look, 'down'),
		...nod(B.look + 0.05, 7),
		gaze(W('l14', 'péage') + 0.24, 'cam'),
		set(W('l14', 'vise') - 0.06, {tilt: 4, headY: -5}, 0.2, E.back),
		emo(B.ten - 0.04, 'happy', 0.2),
		set(B.ten + 0.05, {headY: 5}, 0.12, E.snap),
		set(B.ten + 0.25, {headY: 0}, 0.25),
		// l15 he understood, yes…
		gaze(on(B.job), 'bertrand'),
		set(on(B.job), {turn: 0.42, tilt: 0, headY: 0}, 0.01),
		emo(on(B.job), 'happy', 0.01),
		emo(W('l15', 'et') + 0.1, 'sceptic', 0.2),
		gaze(B.hire + 0.05, 'cam'),
		set(B.hire + 0.05, {turn: 0, tilt: 3}, 0.2),
		emo(B.hire + 0.08, 'deadpan', 0.16),
		...mentorCTA(),
	];

	const bertrand: Key[] = [
		// l01 forty times right
		...hop(W('l01', 'raison') - 0.04, 7),
		set(W('l01', '40') - 0.06, at('r', 150, 102, 'fist', 0, -1), 0.16, E.back),
		set(W('l01', '40') + 0.2, CUP, 0.24),
		set(0, {tilt: -4}, 0.01),
		set(W('l01', 'fois'), {tilt: 5}, 0.24),
		...nod(W('l01', 'nasdaq'), 7),
		// l02 lost?
		gaze(l02.start + 0.1, 'sacha'),
		set(l02.start + 0.1, {turn: -0.35, tilt: 0}, 0.2),
		emo(l02.start + 0.5, 'shock', 0.16),
		set(W('l02', 'payé') - 0.1, CUP_LOW, 0.3),
		// l03 what toll?
		emo(on(l03.start - 0.04), 'sceptic', 0.01),
		gaze(on(l03.start - 0.04), 'cam'),
		set(on(l03.start - 0.04), {turn: 0, tilt: 0, headY: 0}, 0.01),
		...nod(W('l03', 'péages') - 0.04, 6),
		set(W('l03', 'en') - 0.1, {turn: 0.45, lookX: 0.7}, 0.18), // he looks for them, right, left
		set(W('l03', 'pas') + 0.02, {turn: -0.4, lookX: -0.7}, 0.2),
		set(W('l03', 'seul') - 0.06, {turn: 0, lookX: 0, headY: -5}, 0.16, E.back),
		emo(W('l03', 'seul') - 0.06, 'smug', 0.16),
		// l04 at the wheel
		...hands(B.cut, 'desk'),
		gaze(on(B.cut), 'cam'),
		set(on(B.cut), {turn: 0, lookX: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.cut), 'shock', 0.01),
		set(B.gate, {headY: -8}, 0.06, E.snap),
		set(B.gate + 0.2, {headY: 0}, 0.2),
		gaze(l04.start + 0.3, 'nino'),
		set(l04.start + 0.3, {turn: -0.35}, 0.2),
		emo(W('l04', '3') + 0.2, 'worried', 0.2),
		// l05 to l08 listens at the desk
		...hands(B.app, 'desk'),
		emo(on(B.app), 'listen', 0.01),
		gaze(on(B.app), 'sacha'),
		set(on(B.app), {turn: -0.3, tilt: 0}, 0.01),
		emo(B.red + 0.05, 'shock', 0.14),
		gaze(B.red, 'down'),
		set(B.red, {headY: 5}, 0.12, E.snap),
		// l09 but it went up!
		gaze(on(B.road), 'sacha'),
		set(on(B.road), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		emo(on(B.road), 'stern', 0.01),
		set(B.up1 - 0.12, at('l', -148, 84, 'point', 0, -1), 0.22, E.back), // up! up!
		set(B.up2 - 0.12, at('l', -148, 56, 'point', 0, -1), 0.2, E.back),
		set(W('l09', 'chaque') - 0.08, at('l', -148, 92, 'open', 0, -1), 0.22),
		...hop(B.up1, 6),
		...hop(B.up2, 6),
		gaze(W('l09', 'chaque') - 0.04, 'cam'),
		set(W('l09', 'chaque') - 0.04, {turn: 0, tilt: 5}, 0.2),
		emo(W('l09', 'chaque'), 'worried', 0.2),
		wheel(l09.end - 0.05, 'l'),
		// l10 forty of them
		gaze(on(B.run), 'cam'),
		emo(on(B.run), 'tense', 0.01),
		set(on(B.run), {tilt: 0, headY: 0, sweat: 0}, 0.01),
		emo(B.run + 0.7, 'shock', 0.2),
		set(B.run + 0.9, {sweat: 1}, 0.3),
		emo(B.forty + 0.05, 'sad', 0.2),
		set(B.forty + 0.05, {headY: 6}, 0.2),
		// l11 eighty!
		gaze(on(l11.start - 0.06), 'cam'),
		set(on(l11.start - 0.06), {turn: 0, tilt: 0, headY: 0, sweat: 0}, 0.01),
		emo(on(l11.start - 0.06), 'stern', 0.01),
		...nod(B.more, 8),
		set(B.goggles - 0.02, {headY: 9}, 0.1, E.snap),
		set(B.goggles + 0.16, {headY: 0, tilt: -3}, 0.24),
		emo(B.goggles + 0.1, 'smug', 0.18),
		// l13 stopped
		gaze(on(B.brake), 'cam'),
		emo(on(B.brake), 'shock', 0.01),
		set(on(B.brake), {tilt: 0, turn: 0}, 0.01),
		gaze(B.brake + 0.5, 'sacha'),
		set(B.brake + 0.5, {turn: -0.35}, 0.2),
		emo(B.fall, 'sad', 0.24),
		// l15 a better job
		gaze(on(B.job), 'cam'),
		set(on(B.job), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(B.job), 'proud', 0.01),
		arms(on(B.job), 'l', 'thumb', 0.01),
		arms(on(B.job), 'r', 'desk', 0.01),
		...nod(W('l15', 'compris'), 7),
		arms(W('l15', 'et') - 0.05, 'l', 'desk', 0.24),
		gaze(W('l15', 'péage') - 0.05, 'nino'),
		set(W('l15', 'péage') - 0.05, {turn: -0.4, tilt: 3}, 0.2),
		emo(W('l15', 'péage'), 'happy', 0.2),
		arms(B.hire - 0.12, 'r', 'open', 0.24),
		set(B.hire, {tilt: 6, headY: -5}, 0.22, E.back),
		...hands(B.mute, 'desk'), // out of the frame: back at the desk, his arms are already down
		...sideCTA(),
	];

	const nino: Key[] = [
		// the office: he looks at his phone, then the fuss
		gaze(l02.start + 0.2, 'sacha'),
		emo(B.flip, 'shock', 0.2),
		// l04 the toll keeper
		...hands(B.cut, 'desk'),
		gaze(on(B.cut), 'cam'),
		set(on(B.cut), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.cut), 'happy', 0.01),
		set(l04.start - 0.08, at('r', 66, 224, 'open'), 0.22, E.back),
		...nod(l04.start + 0.08, 6),
		gaze(W('l04', '3') - 0.1, 'bertrand'),
		set(W('l04', '3') - 0.1, {turn: 0.35}, 0.2),
		set(W('l04', '3') - 0.12, at('r', 58, 206, 'three'), 0.16, E.back),
		arms(W('l04', 'vous') - 0.05, 'r', 'desk', 0.24),
		set(W('l04', 'plaît') - 0.05, {tilt: 6}, 0.2, E.back),
		// back at the desk, on his phone
		arms(on(B.app), 'l', 'desk', 0.01),
		arms(on(B.app), 'r', 'phone', 0.01),
		gaze(on(B.app), 'phone'),
		set(on(B.app), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.app), 'listen', 0.01),
		gaze(B.tap, 'sacha'),
		// l09 to l11: he waits, then it rains coins
		...hands(B.road, 'desk'),
		gaze(on(B.road), 'bertrand'),
		emo(on(B.road), 'happy', 0.01),
		emo(B.run + 0.3, 'proud', 0.2),
		gaze(B.run + 0.1, 'bertrand'),
		set(B.run + 0.1, {turn: 0.35}, 0.2),
		...hop(B.run + 0.7, 6),
		...hop(B.run + 1.15, 6),
		// l12 excellent idea
		gaze(on(B.idea), 'bertrand'),
		set(on(B.idea), {turn: 0.25, tilt: 0, headY: 0}, 0.01),
		emo(on(B.idea), 'proud', 0.01),
		...nod(W('l12', 'idée') - 0.05, 8),
		gaze(W('l12', 'monsieur') - 0.05, 'cam'),
		set(W('l12', 'monsieur') - 0.05, {turn: 0, tilt: 7}, 0.2, E.back),
		emo(W('l12', 'monsieur'), 'happy', 0.2),
		// l13 his business
		gaze(B.brake + 0.3, 'bertrand'),
		set(B.brake, {tilt: 0, turn: 0.3}, 0.2),
		emo(B.brake + 0.3, 'worried', 0.2),
		// l15 a rival
		gaze(l15.start, 'bertrand'),
		set(l15.start, {turn: 0.3, tilt: 0, headY: 0}, 0.2),
		emo(l15.start, 'listen'),
		emo(on(B.mute), 'deadpan', 0.01),
		gaze(on(B.mute), 'bertrand'),
		set(on(B.mute), {turn: 0.35}, 0.01),
		gaze(B.mute + 0.3, 'cam'),
		set(B.mute + 0.3, {turn: 0}, 0.16),
		...sideCTA(),
	];

	return {nino, sacha, bertrand};
};
