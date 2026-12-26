// Episode 010 — l'escalator. Acting keys anchored on the spoken words. Bertrand's run and his fall come from Extra.tsx.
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

// the right hand shown high or on the side: the elbow stays low (above the shoulder it hides the jaw), and the angles never jump by a turn
const low = (x: number, y: number, wr: number): Pose => {
	const p = reach('r', x, y, -1), k = p.el < 90 ? 360 : 0;
	return {rSh: p.sh, rEl: p.el + k, rWr: p.up + k + wr, rHand: 'flat'};
};

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.happy, ...arm('r', 'desk'), ...arm('l', 'desk'), gaze: 'bertrand', turn: 0.3, mouth: ''},
	sacha: {...MENTOR_BASE, gaze: 'cam', turn: 0},
	bertrand: {...BASE_POSE, ...EMO.tense, gaze: 'down', turn: -0.35, sweat: 1},
};

// A pose that changes on a cut must be complete on the first image of the new shot, and invisible on the last one of the old.
const on = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015;
const hands = (cut: number, p: Parameters<typeof arms>[2]): Key[] => [arms(on(cut), 'l', p, 0.01), arms(on(cut), 'r', p, 0.01)];
const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];

// both fists in the air. bend -1: they go up in front of his own chest, not across the mentor's face
const up = (y: number) => ({l: at('l', -150, y, 'fist', 0, -1), r: at('r', 150, y, 'fist', 0, -1)});

export const buildKeys = (): Record<CastId, Key[]> => {
	const l02 = L('l02'), l05 = L('l05'), l06 = L('l06'), l08 = L('l08'), l10 = L('l10'), l15 = L('l15');
	const talk = B.follow + 0.14; // the mentor's shot of l06

	const nino: Key[] = [
		// l03 the triumph of Bertrand: he does not believe it
		gaze(on(B.yes), 'bertrand'),
		emo(on(B.yes), 'sceptic', 0.01),
		emo(B.win + 0.2, 'happy', 0.2),
		// l05 he laughs, he points at the panel
		gaze(on(B.run2), 'bertrand'),
		set(on(B.run2), {turn: 0.3, tilt: -3, headY: 0}, 0.01),
		emo(on(B.run2), 'happy', 0.01),
		arms(on(B.run2), 'r', 'desk', 0.01),
		arms(on(B.run2), 'l', 'desk', 0.01),
		arms(l05.start + 0.1, 'r', 'tap', 0.22),
		gaze(W('l05', 'doubler') - 0.1, 'cam'),
		set(W('l05', 'doubler') - 0.1, {turn: 0, tilt: 4, headY: -4}, 0.16),
		arms(W('l05', 'escargot') - 0.16, 'l', 'head', 0.2), // I can't believe it
		set(W('l05', 'escargot') - 0.06, {headY: 8, tilt: -5}, 0.14, E.snap),
		set(W('l05', 'escargot') + 0.16, {headY: -3, tilt: 5}, 0.18),
		set(l05.end - 0.1, {headY: 6}, 0.12),
		set(l05.end + 0.04, {headY: -2}, 0.12),
		set(l05.end + 0.18, {headY: 5}, 0.12),
		// l08, l09 he follows
		...hands(B.lesson, 'desk'),
		gaze(on(B.lesson), 'sacha'),
		set(on(B.lesson), {turn: 0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.lesson), 'listen', 0.01),
		// l10 and me?
		gaze(on(B.when), 'down'),
		set(on(B.when), {turn: 0, tilt: -5, headY: 5}, 0.01),
		emo(on(B.when), 'worried', 0.01),
		gaze(W('l10', 'moi') - 0.02, 'cam'),
		set(W('l10', 'moi') - 0.02, {headY: -4, tilt: 3}, 0.16, E.back),
		gaze(W('l10', 'je') + 0.02, 'down'),
		set(W('l10', 'monte') - 0.04, {headY: 6, tilt: -4}, 0.18),
		gaze(W('l10', 'quand') - 0.02, 'sacha'),
		set(W('l10', 'quand') - 0.04, {headY: -3, tilt: 4, turn: 0.35}, 0.16, E.back),
		// l11 yes
		gaze(on(B.breathe - 0.2), 'sacha'),
		emo(on(B.breathe - 0.2), 'listen', 0.01),
		set(on(B.breathe - 0.2), {headY: 0, tilt: 0}, 0.01),
		...nod(W('l11', 'souffle', 'e') + 0.1, 6),
		emo(B.buy, 'happy', 0.2),
		gaze(B.bar + 0.1, 'down'),
		// l12 and under it?
		gaze(on(B.ask), 'cam'),
		set(on(B.ask), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(B.ask), 'sceptic', 0.01),
		...hands(B.ask, 'desk'),
		set(W('l12', 'passe') - 0.06, {tilt: 4}, 0.2),
		gaze(W('l12', 'dessous') - 0.1, 'down'),
		set(W('l12', 'dessous') - 0.12, {headY: 9, tilt: -7, lean: 3}, 0.22),
		emo(W('l12', 'dessous') - 0.06, 'worried', 0.18),
		emo(B.snap + 0.02, 'shock', 0.08),
		set(B.snap + 0.02, {headY: -9, tilt: 4, lean: 0}, 0.12, E.back),
		arms(B.snap + 0.04, 'l', 'shrug', 0.16),
		// l13, l14
		gaze(on(B.out - 0.04), 'sacha'),
		set(on(B.out - 0.04), {turn: 0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.out - 0.04), 'listen', 0.01),
		...hands(B.out - 0.04, 'desk'),
		// l15, then his own hoodie, then us
		gaze(on(B.look), 'bertrand'),
		set(on(B.look), {turn: 0.35, tilt: -4, headY: -2, mouth: 'X'}, 0.01),
		emo(on(B.look), 'sceptic', 0.01),
		gaze(B.mine - 0.04, 'down'),
		set(B.mine - 0.04, {turn: 0, tilt: 3, headY: 10}, 0.18, E.snap),
		gaze(B.us - 0.02, 'cam'),
		set(B.us - 0.02, {headY: 0, tilt: 0}, 0.2, E.snap),
		emo(B.us - 0.06, 'deadpan', 0.14),
		set(L('cta').start - 0.12, {mouth: ''}, 0.01),
		...sideCTA(),
	];

	const sacha: Key[] = [
		// l01 to us, then he shows him
		emo(0, 'neutral', 0.01),
		...nod(W('l01', 'bitcoin') - 0.02, 5),
		set(W('l01', 'monte') - 0.04, {tilt: 4}, 0.2),
		arms(W('l01', 'ressemble') - 0.3, 'r', 'open', 0.24),
		gaze(W('l01', 'ressemble') - 0.16, 'bertrand'),
		set(W('l01', 'ressemble') - 0.16, {turn: 0.35, tilt: 0}, 0.2),
		gaze(W('l01', 'ça.') - 0.08, 'cam'),
		set(W('l01', 'ça.') - 0.08, {turn: 0, tilt: -4}, 0.18),
		emo(W('l01', 'ça.') - 0.1, 'smug', 0.16),
		// l03 he lets him talk
		gaze(on(B.yes), 'bertrand'),
		set(on(B.yes), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.yes), 'sceptic', 0.01),
		...hands(B.yes, 'desk'),
		// l04 to us
		gaze(on(B.calm), 'bertrand'),
		set(on(B.calm), {turn: 0.35, tilt: -3, headY: 0}, 0.01),
		emo(on(B.calm), 'sceptic', 0.01),
		gaze(W('l04', 'souffle') + 0.06, 'cam'),
		set(W('l04', 'souffle') + 0.06, {turn: 0, tilt: 3}, 0.2),
		...nod(W('l04', 'tout') - 0.04, 6),
		// the belt starts again: he does not move
		set(on(B.jolt - 0.02), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		gaze(on(B.jolt - 0.02), 'bertrand'),
		emo(on(B.jolt - 0.02), 'smug', 0.01),
		// l05 looks at Nino
		gaze(on(B.run2), 'nino'),
		set(on(B.run2), {turn: -0.35}, 0.01),
		emo(on(B.run2), 'happy', 0.01),
		// l06 him, at least
		gaze(on(talk), 'cam'),
		set(on(talk), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(talk), 'neutral', 0.01),
		...hands(talk, 'desk'),
		arms(l06.start - 0.02, 'l', 'tap', 0.24), // the one down there
		gaze(l06.start + 0.02, 'down'),
		gaze(W('l06', 'moins') - 0.1, 'cam'),
		emo(W('l06', 'moins') - 0.1, 'sceptic', 0.2),
		set(W('l06', 'moins') - 0.05, {tilt: 4}, 0.2),
		arms(W('l06', 'il') - 0.2, 'l', 'desk', 0.26),
		set(W('l06', 'il') - 0.12, at('r', 96, 262, 'flat', -48), 0.24), // the slope, with his hand
		set(W('l06', 'bon') - 0.1, low(202, 112, -48), 0.34, E.out),
		emo(W('l06', 'bon'), 'happy', 0.2),
		...nod(W('l06', 'sens') - 0.02, 6),
		// l07 looks at Bertrand
		gaze(on(B.sit), 'bertrand'),
		set(on(B.sit), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.sit), 'listen', 0.01),
		...hands(B.sit, 'desk'), // not in his neighbour's close-up
		// l08 three steps, higher each time
		gaze(on(B.lesson), 'cam'),
		set(on(B.lesson), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.lesson), 'neutral', 0.01),
		...hands(B.lesson, 'desk'),
		arms(l08.start + 0.1, 'l', 'tap', 0.24),
		gaze(W('l08', 'prix') - 0.2, 'down'),
		set(W('l08', 'retombe') - 0.12, low(158, 286, -90), 0.22, E.snap),
		gaze(W('l08', 'retombe', 'e') + 0.02, 'cam'),
		set(B.low2 - 0.16, low(172, 208, -90), 0.18, E.back),
		...nod(B.low2 - 0.04, 5),
		set(B.low3 - 0.16, low(186, 124, -90), 0.18, E.back),
		emo(B.low3 - 0.1, 'happy', 0.2),
		// l09 its name
		...hands(B.name, 'desk'),
		gaze(on(B.name), 'cam'),
		set(on(B.name), {turn: 0, tilt: -4, headY: 0}, 0.01),
		emo(on(B.name), 'neutral', 0.01),
		...nod(W('l09', 'creux') - 0.02, 5),
		set(W('l09', 'montent') - 0.04, {headY: -7, tilt: 3}, 0.2, E.back),
		set(W('l09', 'montent', 'e') - 0.1, {headY: 0}, 0.24),
		emo(W('l09', 'tendance') - 0.04, 'happy', 0.2),
		...nod(W('l09', 'tendance') + 0.04, 8),
		// l11 when it breathes, and the stop
		gaze(on(l10.start), 'nino'),
		set(on(B.breathe - 0.2), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		gaze(on(B.breathe - 0.2), 'nino'),
		emo(on(B.breathe - 0.2), 'neutral', 0.01),
		...hands(B.breathe - 0.2, 'desk'),
		set(W('l11', 'souffle') - 0.16, at('l', -58, 196, 'flat', 90), 0.2, E.back),
		set(W('l11', 'souffle') + 0.12, at('l', -58, 286, 'flat', 90), 0.42),
		...nod(W('l11', 'souffle') + 0.1, 6),
		arms(W('l11', 'et') - 0.1, 'l', 'desk', 0.24),
		gaze(W('l11', 'ton') - 0.06, 'cam'),
		set(W('l11', 'ton') - 0.06, {turn: 0, tilt: 4}, 0.2),
		arms(W('l11', 'stop') - 0.18, 'r', 'tap', 0.2),
		...nod(W('l11', 'stop') + 0.02, 7),
		gaze(W('l11', 'sous') - 0.02, 'down'),
		set(W('l11', 'dernier') - 0.02, {headY: 6}, 0.2),
		gaze(W('l11', 'creux') + 0.1, 'cam'),
		set(W('l11', 'creux') + 0.1, {headY: 0, tilt: 0}, 0.2),
		// l12 looks at Nino
		gaze(on(B.ask), 'nino'),
		set(on(B.ask), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		emo(on(B.ask), 'listen', 0.01),
		...hands(B.ask, 'desk'),
		gaze(B.snap + 0.06, 'down'),
		// l13 maybe over
		gaze(on(B.out - 0.04), 'cam'),
		set(on(B.out - 0.04), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.out - 0.04), 'neutral', 0.01),
		set(W('l13', 'peut') - 0.2, low(160, 176, -90), 0.22, E.back),
		set(W('l13', 'peut') + 0.04, low(160, 176, -66), 0.14),
		set(W('l13', 'peut') + 0.2, low(160, 176, -112), 0.16),
		set(W('l13', 'finie') - 0.02, low(160, 176, -90), 0.16),
		set(W('l13', 'peut') - 0.1, {tilt: -5}, 0.24),
		emo(W('l13', 'finie'), 'sceptic', 0.2),
		set(W('l13', 'tu') - 0.12, low(168, 292, -120), 0.34, E.inOut), // down
		set(W('l13', 'tu') - 0.08, {tilt: 3}, 0.2),
		emo(W('l13', 'tu') - 0.04, 'stern', 0.18),
		...nod(W('l13', 'descends') + 0.02, 8),
		// l14 the rule
		gaze(on(B.rule), 'cam'),
		set(on(B.rule), {turn: 0, tilt: -4, headY: 0}, 0.01),
		emo(on(B.rule), 'neutral', 0.01),
		...hands(B.rule, 'desk'),
		...nod(W('l14', 'tendance') + 0.02, 5),
		emo(W('l14', 'amie') - 0.06, 'happy', 0.2),
		set(W('l14', 'amie') - 0.04, {tilt: 4}, 0.22),
		set(W('l14', 'va') - 0.24, at('r', 170, 96, 'one', 0, -1), 0.22, E.back),
		...nod(W('l14', 'va') + 0.02, 6),
		emo(W('l14', 'va') - 0.04, 'neutral', 0.2),
		...nod(W('l14', 'sens') - 0.02, 8),
		// l15 what is that?
		gaze(on(B.shop), 'bertrand'),
		set(on(B.shop), {turn: 0.4, tilt: 0, headY: 0}, 0.01),
		emo(on(B.shop), 'listen', 0.01),
		...hands(B.shop, 'desk'),
		emo(l15.start + 0.3, 'shock', 0.16),
		gaze(W('l15', 'tendance') + 0.24, 'cam'),
		set(W('l15', 'tendance') + 0.24, {turn: 0, tilt: -4}, 0.2),
		emo(W('l15', 'tendance') + 0.2, 'sceptic', 0.18),
		...mentorCTA(),
	];

	const bertrand: Key[] = [
		// l01 he runs, his eyes far down
		gaze(0, 'cam'),
		set(0, {turn: -0.4, lookX: -0.6, lookY: 0.4}, 0.01),
		// l02 stubborn
		gaze(on(B.close), 'cam'),
		set(on(B.close), {turn: -0.2, lookX: 0, lookY: 0}, 0.01),
		emo(on(B.close), 'stern', 0.01),
		...nod(W('l02', 'trop') - 0.02, 7),
		emo(W('l02', 'je') - 0.06, 'smug', 0.18),
		set(W('l02', 'redescend') - 0.1, {turn: -0.5, lookX: -0.7, lookY: 0.55, headY: 6}, 0.18),
		set(l02.end - 0.02, {headY: 0, lookY: 0.2}, 0.2),
		emo(B.stop + 0.16, 'shock', 0.12),
		// l03 at last
		gaze(on(B.yes), 'cam'),
		set(on(B.yes), {turn: 0, lookX: 0, lookY: 0.2, headY: 0, tilt: 0}, 0.01),
		emo(on(B.yes), 'happy', 0.01),
		set(B.yes + 0.1, {lookY: 0}, 0.2),
		gaze(W('l03', 'vous') + 0.05, 'sacha'),
		set(W('l03', 'vous') + 0.05, {turn: -0.35}, 0.18),
		set(B.win - 0.2, {...up(-34).l, ...up(-34).r}, 0.2, E.out),
		set(B.win + 0.2, {...up(4).l, ...up(4).r}, 0.12), // he shakes them
		set(B.win + 0.34, {...up(-34).l, ...up(-34).r}, 0.13, E.out),
		set(B.win + 0.56, {...up(0).l, ...up(0).r}, 0.12),
		set(B.win + 0.7, {...up(-34).l, ...up(-34).r}, 0.13, E.out),
		gaze(B.win - 0.06, 'cam'),
		set(B.win - 0.06, {turn: 0, tilt: -5, headY: -6}, 0.16, E.back),
		set(B.win + 0.24, {tilt: 5}, 0.2),
		set(B.win + 0.5, {tilt: -3, headY: 0}, 0.24),
		emo(B.win + 0.1, 'proud', 0.2),
		// the belt starts again
		emo(on(B.jolt - 0.02), 'proud', 0.01),
		set(on(B.jolt - 0.02), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(B.jolt + 0.04, 'shock', 0.08),
		gaze(B.jolt + 0.1, 'down'),
		// l05: he goes on running outside the picture; l07 exhausted
		...hands(B.run2 + 0.02, 'desk'),
		gaze(on(B.sit), 'down'),
		set(on(B.sit), {turn: -0.15, tilt: 8, headY: 14, lean: -2, sweat: 1, lookY: -0.3}, 0.01),
		emo(on(B.sit), 'sad', 0.01),
		set(on(B.sit), at('l', -34, 190, 'fist', 6), 0.01), // his chin on his fist, the elbow on the desk
		gaze(W('l07', 'comment') - 0.04, 'sacha'),
		set(W('l07', 'comment') - 0.04, {headY: 9, lookY: 0}, 0.2),
		gaze(W('l07', 'trouve') + 0.1, 'cam'),
		emo(W('l07', 'le') - 0.1, 'worried', 0.2),
		set(W('l07', 'sens') - 0.06, {headY: 13, tilt: 11}, 0.24),
		// l11 he listens from his desk
		...hands(B.lesson, 'desk'),
		gaze(on(B.lesson), 'sacha'),
		set(on(B.lesson), {turn: -0.35, tilt: 0, headY: 0, lean: 0, sweat: 0, lookY: 0}, 0.01),
		emo(on(B.lesson), 'listen', 0.01),
		...nod(W('l11', 'dernier') + 0.1, 6),
		emo(W('l14', 'amie'), 'happy', 0.2),
		// l15 the outfit
		gaze(on(B.shop), 'cam'),
		set(on(B.shop), {turn: 0, tilt: 0, headY: 4, lookY: 0}, 0.01),
		emo(on(B.shop), 'proud', 0.01),
		...hands(B.shop, 'desk'),
		set(l15.start - 0.02, {headY: -7}, 0.2, E.back),
		arms(l15.start + 0.02, 'l', 'thumb', 0.24),
		set(l15.start + 0.4, {headY: 0, tilt: -4}, 0.24),
		set(W('l15', 'suis') - 0.14, at('r', 196, 186, 'two', 8, -1), 0.26, E.back),
		set(W('l15', 'tendance') - 0.06, {tilt: 7, headY: -4}, 0.18, E.back),
		emo(W('l15', 'tendance') + 0.1, 'happy', 0.2),
		set(l15.end - 0.05, {tilt: 3, headY: 0}, 0.24),
		...hands(L('cta').start - 0.1, 'desk'),
		...sideCTA(),
	];
	return {nino, sacha, bertrand};
};
