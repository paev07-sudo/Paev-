// Episode 011 — les bougies. Acting keys anchored on the spoken words. The bar, the fall and the towel come from Extra.tsx.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {reach} from '../rig/reach';
import {theme} from '../theme';
import {MENTOR_BASE, arms, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';
import {B, TICK} from './beats';

const E = theme.ease;
const at = (side: 'l' | 'r', x: number, y: number, hand: string, wr = 0, bend: 1 | -1 = 1): Pose => {
	const p = reach(side, x, y, bend);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: hand};
};
// a flat hand of the mentor, palm down or on its side: the elbow stays low, and the angles never jump by a turn
const low = (x: number, y: number, wr: number, hand = 'flat'): Pose => {
	const p = reach('r', x, y, -1), k = p.el < 90 ? 360 : 0;
	return {rSh: p.sh, rEl: p.el + k, rWr: p.up + k + wr, rHand: hand};
};

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.happy, ...arm('r', 'desk'), ...arm('l', 'desk'), gaze: 'bertrand', turn: 0.3, mouth: ''},
	sacha: {...MENTOR_BASE, gaze: 'bertrand', turn: 0.35},
	bertrand: {...BASE_POSE, ...EMO.tense, gaze: 'cam', turn: 0, sweat: 0, armK: 1, mouth: ''},
};

// A pose that changes on a cut must be complete on the first image of the new shot, and invisible on the last one of the old.
const on = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015;
const hands = (cut: number, p: Parameters<typeof arms>[2]): Key[] => [arms(on(cut), 'l', p, 0.01), arms(on(cut), 'r', p, 0.01)];
const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];

export const buildKeys = (): Record<CastId, Key[]> => {
	const l01 = L('l01'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l14 = L('l14');

	const nino: Key[] = [
		// l02 he sees the candle, he wants it
		gaze(on(B.buy), 'down'),
		set(on(B.buy), {turn: 0, tilt: -3, headY: 4}, 0.01),
		emo(on(B.buy), 'shock', 0.01),
		gaze(W('l02', 'énorme') - 0.1, 'cam'),
		emo(W('l02', 'énorme') - 0.06, 'happy', 0.16),
		set(W('l02', 'énorme') - 0.08, {headY: -9, tilt: 4}, 0.16, E.back),
		set(W('l02', 'énorme') - 0.1, {...at('l', -196, 150, 'open', -20, -1), ...at('r', 176, 150, 'open', 20, -1)}, 0.2, E.back), // this big
		gaze(W('l02', 'achète') - 0.16, 'down'),
		arms(W('l02', 'achète') - 0.18, 'l', 'desk', 0.2),
		arms(W('l02', 'achète') - 0.16, 'r', 'tap', 0.18),
		set(W('l02', 'achète') - 0.14, {headY: 8, tilt: -4}, 0.2, E.snap), // he presses
		set(B.press + 0.12, {headY: -4, tilt: 3}, 0.2, E.back),
		gaze(B.press + 0.16, 'cam'),
		emo(B.press + 0.1, 'proud', 0.16),
		// the wide shot of the crash: he jumps
		gaze(on(B.bang), 'bertrand'),
		...hands(B.bang, 'desk'),
		emo(on(B.bang), 'shock', 0.01),
		set(on(B.bang), {turn: 0.35, tilt: -5, headY: -14, bodyY: -10}, 0.01),
		set(B.bang + 0.12, {headY: 0, bodyY: 0, tilt: 0}, 0.3),
		gaze(B.bell1 - 0.02, 'down'),
		// l05 melted
		gaze(on(B.melt), 'down'),
		set(on(B.melt), {turn: 0, tilt: -4, headY: 6}, 0.01),
		emo(on(B.melt), 'shock', 0.01),
		set(on(B.melt), {...at('l', -118, 30, 'open', 32, -1), ...at('r', 118, 30, 'open', -32, -1)}, 0.01), // hands on his head
		set(W('l05', 'bougie') - 0.04, {headY: -5, tilt: 4}, 0.18, E.back),
		gaze(W('l05', 'elle') - 0.04, 'cam'),
		emo(W('l05', 'elle') - 0.04, 'worried', 0.18),
		set(W('l05', 'fondu') - 0.06, {headY: 7, tilt: -5}, 0.2),
		set(l05.end, {headY: 2, tilt: -2}, 0.3),
		// l06, l07, l08 he follows
		...hands(B.hour, 'desk'),
		gaze(on(B.hour), 'sacha'),
		set(on(B.hour), {turn: 0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.hour), 'listen', 0.01),
		// l09 without a word: he looks down at himself on the wick, then at us
		gaze(on(B.face), 'cam'),
		set(on(B.face), {turn: 0, tilt: 0, headY: 0, mouth: 'X'}, 0.01),
		emo(on(B.face), 'deadpan', 0.01),
		gaze(B.face + 0.24, 'down'),
		set(B.face + 0.24, {headY: 7, tilt: -3}, 0.16),
		emo(B.face + 0.3, 'worried', 0.16),
		set(l10.start - 0.1, {mouth: ''}, 0.01),
		// l10 the next one goes up
		emo(l10.start - 0.12, 'shock', 0.1),
		set(l10.start - 0.12, {headY: -7, tilt: 3}, 0.16, E.back),
		gaze(W('l10', 'cette') - 0.08, 'cam'),
		emo(W('l10', 'cette') - 0.08, 'happy', 0.16),
		set(W('l10', 'cette') - 0.08, {headY: 0, tilt: -4}, 0.2),
		gaze(W('l10', 'achète') - 0.1, 'sacha'),
		set(W('l10', 'achète') - 0.12, {headY: -6, tilt: 5, turn: 0.35}, 0.18, E.back),
		// l11 he waits; then nobody breathes: his finger stays in the air
		gaze(on(B.hush), 'down'),
		set(on(B.hush), {turn: 0, tilt: 3, headY: 5, mouth: 'X', ...at('r', 168, 128, 'one', 0, -1)}, 0.01),
		arms(on(B.hush), 'l', 'desk', 0.01),
		emo(on(B.hush), 'tense', 0.01),
		set(TICK, {headY: 9}, 0.08),
		set(TICK + 0.14, {headY: 4}, 0.12),
		set(TICK + 0.48, {headY: 10}, 0.08),
		set(TICK + 0.62, {headY: 5}, 0.12),
		emo(B.bell2 + 0.03, 'shock', 0.08),
		set(B.bell2 + 0.03, {headY: -9, tilt: -3}, 0.14, E.back),
		// l12 he reads it alone
		gaze(on(B.read), 'down'),
		set(on(B.read), {turn: 0, tilt: -3, headY: 4, mouth: ''}, 0.01),
		emo(on(B.read), 'happy', 0.01),
		...hands(B.read, 'desk'),
		arms(l12.start + 0.04, 'r', 'tap', 0.2),
		...nod(W('l12', 'tenu') - 0.04, 7),
		gaze(W('l12', 'zéro') - 0.12, 'cam'),
		set(W('l12', 'zéro') - 0.14, at('r', 150, 112, 'open', 10, -1), 0.2, E.back), // nothing
		set(W('l12', 'zéro') - 0.1, {tilt: 5}, 0.18),
		arms(W('l12', 'que') - 0.16, 'r', 'desk', 0.22),
		set(W('l12', 'que') - 0.1, at('l', -176, 56, 'fist', 24, -1), 0.24, E.back), // all muscle
		emo(W('l12', 'que') - 0.06, 'proud', 0.16),
		set(W('l12', 'corps') - 0.08, {tilt: -8, headY: -3, lookX: -0.6}, 0.18, E.back),
		set(l12.end + 0.02, {lookX: 0, tilt: -3}, 0.2),
		// l13, l14 he looks at the head next door
		...hands(B.japan, 'desk'),
		gaze(on(B.japan), 'sacha'),
		set(on(B.japan), {turn: 0.3, tilt: 0, headY: 0, lookX: 0}, 0.01),
		emo(on(B.japan), 'listen', 0.01),
		// the last silence
		gaze(on(B.stare), 'bertrand'),
		set(on(B.stare), {turn: 0.35, tilt: -3, headY: 0, mouth: 'X'}, 0.01),
		emo(on(B.stare), 'deadpan', 0.01),
		gaze(B.stare + 0.36, 'down'),
		set(B.stare + 0.36, {headY: 7, turn: 0.1}, 0.14),
		gaze(B.stare + 0.66, 'bertrand'),
		set(B.stare + 0.66, {headY: -2, turn: 0.35}, 0.14),
		emo(B.stare + 0.72, 'happy', 0.16), // he sees it
		set(L('cta').start - 0.12, {mouth: ''}, 0.01),
		...sideCTA(),
	];

	const sacha: Key[] = [
		// l01 he watches him lift
		emo(0, 'sceptic', 0.01),
		gaze(W('l01', 'comme') - 0.1, 'cam'),
		set(W('l01', 'comme') - 0.1, {turn: 0, tilt: -4}, 0.2),
		// l03 wait
		gaze(on(B.wait), 'nino'),
		set(on(B.wait), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		emo(on(B.wait), 'neutral', 0.01),
		set(on(B.wait), low(168, 116, 0, 'one'), 0.01), // one finger, next to his face
		...nod(W('l03', 'attends') + 0.04, 6),
		gaze(W('l03', 'elle') - 0.1, 'cam'),
		set(W('l03', 'elle') - 0.1, {turn: 0, tilt: 4}, 0.2),
		emo(W('l03', 'elle') - 0.06, 'sceptic', 0.18),
		...nod(W('l03', 'finie') - 0.02, 7),
		// the crash: he does not move, only his eyes
		...hands(B.bang, 'desk'),
		gaze(on(B.bang), 'bertrand'),
		set(on(B.bang), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.bang), 'sceptic', 0.01),
		gaze(B.bell1 + 0.12, 'cam'),
		set(B.bell1 + 0.12, {turn: 0, tilt: -3}, 0.2),
		emo(B.bell1 + 0.12, 'smug', 0.18),
		// l06 one hour: it opens here, it closes there
		gaze(on(B.hour), 'cam'),
		set(on(B.hour), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(B.hour), 'neutral', 0.01),
		arms(l06.start + 0.06, 'l', 'tap', 0.24),
		...nod(W('l06', 'bougie') - 0.02, 5),
		set(W('l06', 'heure') - 0.3, low(172, 128, 0, 'one'), 0.22, E.back), // one
		set(W('l06', 'heure') - 0.1, {tilt: 4}, 0.2),
		arms(W('l06', 'ouverture') - 0.3, 'l', 'desk', 0.2),
		gaze(W('l06', 'ouverture') - 0.12, 'down'),
		set(W('l06', 'ouverture') - 0.2, low(150, 318, -90), 0.2, E.snap), // down here
		...nod(W('l06', 'ouverture') + 0.02, 5),
		set(W('l06', 'clôture') - 0.16, low(172, 196, -90), 0.2, E.back), // up there
		gaze(W('l06', 'clôture') + 0.02, 'cam'),
		emo(W('l06', 'clôture') - 0.04, 'happy', 0.2),
		// l07, l08 he tells it next to an empty seat
		...hands(B.body, 'desk'),
		gaze(on(B.body), 'cam'),
		set(on(B.body), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.body), 'neutral', 0.01),
		gaze(W('l07', 'corps') - 0.1, 'down'), // his eyes show where to look
		...nod(W('l07', 'corps') - 0.02, 5),
		gaze(W('l07', 'est') + 0.3, 'cam'),
		set(W('l07', 'tenu') - 0.14, low(172, 208, -90), 0.22, E.back), // there he is
		gaze(W('l07', 'tenu') - 0.06, 'bertrand'),
		set(W('l07', 'tenu') - 0.06, {turn: 0.4, tilt: 3}, 0.18),
		emo(B.held + 0.2, 'happy', 0.2),
		gaze(W('l08', 'mèche') - 0.1, 'down'),
		gaze(W('l08', 'est') + 0.16, 'cam'),
		set(W('l08', 'mèche') - 0.1, {turn: 0, tilt: -3}, 0.2),
		emo(W('l08', 'mèche') - 0.1, 'neutral', 0.18),
		gaze(W('l08', 'lâché') - 0.02, 'bertrand'),
		set(W('l08', 'lâché') - 0.02, {turn: 0.4}, 0.18),
		emo(B.gone + 0.2, 'sceptic', 0.18),
		// l09 and you
		...hands(B.you, 'desk'),
		gaze(on(B.you), 'nino'),
		set(on(B.you), {turn: -0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.you), 'sceptic', 0.01),
		...nod(W('l09', 'toi') - 0.02, 6),
		set(W('l09', 'acheté') - 0.08, {tilt: 5}, 0.22),
		gaze(W('l09', 'mèche') - 0.02, 'cam'),
		set(W('l09', 'mèche') - 0.02, {turn: 0, tilt: -3}, 0.18),
		emo(W('l09', 'mèche') - 0.02, 'smug', 0.18),
		// l11 the rule
		gaze(on(B.hold), 'nino'),
		set(on(B.hold), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		emo(on(B.hold), 'stern', 0.01),
		arms(on(B.hold), 'r', 'desk', 0.01),
		set(on(B.hold), {...at('l', -168, 120, 'open', 0, -1)}, 0.01), // stop
		set(W('l11', 'attends') + 0.02, at('l', -186, 108, 'open', -6, -1), 0.14, E.snap),
		...nod(W('l11', 'clôture') - 0.04, 6),
		gaze(W('l11', 'une') - 0.12, 'cam'),
		set(W('l11', 'une') - 0.12, {turn: 0, tilt: -4}, 0.22),
		emo(W('l11', 'une') - 0.1, 'neutral', 0.2),
		arms(W('l11', 'une') - 0.1, 'l', 'desk', 0.26),
		set(W('l11', 'lit') - 0.24, low(172, 120, 0, 'one'), 0.22, E.back),
		...nod(W('l11', 'lit') + 0.02, 5),
		set(W('l11', 'finie') - 0.1, {tilt: 4}, 0.2),
		...nod(W('l11', 'finie') + 0.04, 8),
		// nobody breathes, he looks at the clock down there
		...hands(B.hush, 'desk'),
		gaze(on(B.hush), 'down'),
		set(on(B.hush), {turn: 0, tilt: 0, headY: 2}, 0.01),
		emo(on(B.hush), 'neutral', 0.01),
		gaze(B.bell2 + 0.05, 'cam'),
		emo(B.bell2 + 0.06, 'happy', 0.18),
		set(B.bell2 + 0.05, {headY: -2}, 0.2),
		// l12 he looks at Nino
		gaze(on(B.read), 'nino'),
		set(on(B.read), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		emo(on(B.read), 'happy', 0.01),
		...nod(W('l12', 'mèche') + 0.1, 6),
		// l13 its name
		gaze(on(B.japan), 'cam'),
		set(on(B.japan), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(B.japan), 'neutral', 0.01),
		...nod(W('l13', 'japon') - 0.02, 5),
		arms(W('l13', 'cette') - 0.16, 'l', 'tap', 0.24),
		gaze(W('l13', 'cette') - 0.02, 'down'),
		gaze(W('l13', 'appelle') - 0.12, 'cam'),
		set(W('l13', 'appelle') - 0.12, {tilt: 4}, 0.2),
		arms(W('l13', 'appelle') + 0.1, 'l', 'desk', 0.26),
		gaze(W('l13', 'crâne') - 0.06, 'bertrand'), // his eyes first, then his head
		set(W('l13', 'crâne') + 0.02, {turn: 0.45, tilt: 0}, 0.28),
		emo(W('l13', 'rasé') - 0.1, 'smug', 0.18),
		// the last silence
		...hands(B.stare, 'desk'),
		gaze(on(B.stare), 'bertrand'),
		set(on(B.stare), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.stare), 'smug', 0.01),
		gaze(B.stare + 0.5, 'cam'),
		set(B.stare + 0.5, {turn: 0, tilt: -4}, 0.18),
		...mentorCTA(),
	];

	const bertrand: Key[] = [
		// l01 the lift: he looks at us, sure of himself
		emo(B.lock - 0.02, 'proud', 0.14),
		set(l01.start, {tilt: -2}, 0.2),
		gaze(W('l01', 'comme') - 0.06, 'nino'),
		set(W('l01', 'comme') - 0.06, {turn: -0.3, tilt: 4}, 0.2),
		gaze(W('l01', 'moi') - 0.02, 'cam'),
		set(W('l01', 'moi') - 0.02, {turn: 0, tilt: -3}, 0.16),
		// l04 it is too heavy
		gaze(on(B.heavy), 'cam'),
		set(on(B.heavy), {turn: 0, tilt: 0, lookY: -0.9}, 0.01), // he looks at the bar
		emo(on(B.heavy), 'tense', 0.01),
		set(W('l04', 'lourd') - 0.06, {lookY: 0, tilt: 4}, 0.14),
		emo(W('l04', 'lourd') - 0.04, 'worried', 0.14),
		set(W('l04', 'je') - 0.1, {tilt: -4, headY: 5}, 0.18),
		emo(W('l04', 'je') - 0.06, 'stern', 0.12),
		emo(l04.end - 0.1, 'shock', 0.08),
		set(l04.end - 0.06, {lookY: -0.95}, 0.06),
		// behind the desk, then only his head
		gaze(on(B.hush), 'cam'),
		set(on(B.hush), {turn: 0, tilt: 0, headY: 0, lookY: -0.95, mouth: 'X'}, 0.01),
		emo(on(B.hush), 'shock', 0.01),
		emo(B.bell2 + 0.05, 'happy', 0.14),
		// l13 he polishes, happy
		set(on(B.read), {lookY: 0, mouth: 'X'}, 0.01),
		emo(on(B.read), 'happy', 0.01),
		set(on(B.japan), {turn: 0.15, eOpen: 0.5, lookY: 0.2, lookX: 0.3}, 0.01),
		// the silence: he feels it
		...hands(B.alone, 'desk'),
		set(on(B.alone), {turn: 0, tilt: 0, headY: 0, lookX: 0, lookY: 0, eOpen: 1, mouth: ''}, 0.01),
		emo(on(B.alone), 'neutral', 0.01),
		gaze(on(B.alone), 'cam'),
		set(B.shine + 0.1, {lookX: -0.95}, 0.12),
		emo(B.shine + 0.24, 'sceptic', 0.16),
		gaze(l14.start + 0.1, 'cam'),
		set(l14.start - 0.02, {lookX: 0, headY: -6}, 0.12, E.back),
		emo(l14.start - 0.04, 'shock', 0.1),
		set(W('l14', 'pourquoi') - 0.08, {headY: 4, tilt: -5, lookX: -0.9, turn: -0.3}, 0.18),
		emo(W('l14', 'pourquoi') - 0.04, 'worried', 0.18),
		set(W('l14', 'regardez') - 0.1, {tilt: 5, lookX: 0, turn: 0, headY: -2}, 0.18),
		set(l14.end + 0.1, {lookX: 0}, 0.1),
		...sideCTA(),
	];
	void l11;
	return {nino, sacha, bertrand};
};
