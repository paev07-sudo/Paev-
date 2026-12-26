// Episode 009 — the neighbour downstairs. Acting keys anchored on the spoken words. The jumps at each blow and the mug come from Extra.tsx.
// The mentor never jumps: he has known this neighbour for years.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {reach} from '../rig/reach';
import {theme} from '../theme';
import {MENTOR_BASE, arms, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';
import {B} from './beats';
import {GRAB} from './Extra';

const E = theme.ease;
const at = (side: 'l' | 'r', x: number, y: number, hand: string, wr = 0, bend: 1 | -1 = 1): Pose => {
	const p = reach(side, x, y, bend);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: hand};
};

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.happy, ...arm('r', 'phone'), ...arm('l', 'tap'), gaze: 'phone', mouth: ''},
	sacha: {...MENTOR_BASE, gaze: 'nino', turn: -0.35},
	bertrand: {...BASE_POSE, ...EMO.listen, gaze: 'nino', turn: -0.3},
};

// A pose that changes on a cut must be complete on the first image of the new shot, and invisible on the last one of the old.
const on = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015;
const hands = (cut: number, p: Parameters<typeof arms>[2]): Key[] => [arms(on(cut), 'l', p, 0.01), arms(on(cut), 'r', p, 0.01)];
const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];

const MUG = at('r', 64, 268, 'fist'); // in front of him
const OFFER = at('r', -40, 236, 'fist', 0, 1); // held out to the newcomer
const PICK = at('r', 146, 322, 'fist', 0, -1); // on the desk, where it always stands

export const buildKeys = (): Record<CastId, Key[]> => {
	const l03 = L('l03'), l04 = L('l04'), l06 = L('l06'), l07 = L('l07'), l08 = L('l08'), l09 = L('l09');
	const l10 = L('l10'), l13 = L('l13'), l14 = L('l14');
	const drop = W('l12', 'casse', 'e') + 0.2; // his eyes go down to the floor

	const nino: Key[] = [
		// l01 he taps, it falls
		set(B.buy - 0.1, {headY: 5}, 0.08, E.snap),
		set(B.buy + 0.04, {headY: 0}, 0.16),
		emo(B.boom1 + 0.02, 'shock', 0.1),
		gaze(B.boom1 + 0.1, 'down'),
		set(B.boom1, {tilt: -6}, 0.12, E.snap),
		arms(B.boom1 + 0.12, 'l', 'shrug', 0.24),
		gaze(W('l01', 'gold') - 0.12, 'cam'),
		emo(W('l01', 'redescend') - 0.1, 'worried', 0.18),
		set(W('l01', 'redescend') - 0.05, {tilt: 6, headY: 6}, 0.24),
		set(W('l01', 'redescend') + 0.3, {sweat: 1}, 0.2),
		// l02, l03 listens
		arms(l03.start, 'l', 'desk', 0.3),
		gaze(l03.start - 0.1, 'sacha'),
		set(l03.start - 0.1, {turn: 0.3, tilt: 0, headY: 0}, 0.25),
		emo(l03.start, 'listen'),
		emo(B.boom2 + 0.02, 'shock', 0.1),
		gaze(B.boom2 + 0.05, 'down'),
		set(B.boom2 + 0.02, {sweat: 0}, 0.2),
		gaze(l04.start + 0.1, 'sacha'),
		emo(l04.start + 0.3, 'listen', 0.3),
		// l06 and me?
		gaze(on(B.where), 'cam'),
		set(on(B.where), {turn: 0, tilt: -4, headY: 0, sweat: 0}, 0.01),
		emo(on(B.where), 'worried', 0.01),
		arms(on(B.where), 'l', 'desk', 0.01),
		set(W('l06', 'moi') - 0.04, {headY: -5}, 0.14, E.back),
		gaze(W('l06', 'acheté') - 0.05, 'phone'),
		set(W('l06', 'acheté') - 0.05, {headY: 5, tilt: 5}, 0.2),
		gaze(W('l06', 'où') - 0.08, 'cam'),
		set(W('l06', 'où') - 0.08, {headY: -4}, 0.16, E.back),
		// l07 the bill
		gaze(l07.start + 0.1, 'sacha'),
		set(l07.start + 0.1, {turn: 0.3, tilt: 0, headY: 0}, 0.25),
		emo(B.down + 0.1, 'shock', 0.16),
		// l08 to l11 follows
		gaze(on(B.low), 'sacha'),
		emo(on(B.low), 'listen', 0.01),
		gaze(B.hop, 'down'),
		gaze(B.sup, 'sacha'),
		// l12 his question
		gaze(on(B.ask), 'cam'),
		set(on(B.ask), {turn: 0, tilt: 0, headY: 0, lookY: 0}, 0.01),
		emo(on(B.ask), 'sceptic', 0.01),
		arms(on(B.ask), 'r', 'desk', 0.01),
		set(W('l12', 'jour') - 0.1, {tilt: 6}, 0.24),
		set(W('l12', 'plafond') - 0.12, {lookY: -0.75, headY: -5}, 0.18),
		emo(W('l12', 'casse') - 0.06, 'worried', 0.18),
		set(W('l12', 'casse') - 0.04, {lookY: 0, headY: 0, tilt: 2}, 0.16),
		// the silence: he looks at us, then very slowly at the floor
		emo(drop - 0.08, 'tense', 0.2),
		gaze(drop + 0.12, 'down'),
		set(drop + 0.1, {headY: 7, sweat: 1}, 0.24),
		// crac
		gaze(on(B.crash - 0.03), 'sacha'),
		set(on(B.crash - 0.03), {lean: -7, headY: -8, tilt: -5, turn: 0.35, sweat: 0}, 0.01),
		emo(on(B.crash - 0.03), 'shock', 0.01),
		arms(on(B.crash - 0.03), 'r', 'stop', 0.01),
		arms(on(B.crash - 0.03), 'l', 'desk', 0.01),
		set(B.land + 0.25, {lean: 0, headY: 0, tilt: 0}, 0.4),
		arms(B.land + 0.3, 'r', 'desk', 0.34),
		set(B.land, {lookY: 0.4}, 0.2),
		emo(l13.start + 0.5, 'listen', 0.3),
		emo(l14.start, 'happy', 0.2),
		set(L('cta').start - 0.12, {lookY: 0}, 0.1),
		...sideCTA(),
	];

	const sacha: Key[] = [
		// l01 he looks at him, he knows; the blow does not move him
		emo(0, 'listen', 0.01),
		emo(B.boom1 + 0.1, 'sceptic', 0.18),
		gaze(W('l01', 'redescend') + 0.1, 'cam'),
		set(W('l01', 'redescend') + 0.1, {turn: 0}, 0.2),
		// l03 the neighbour
		gaze(on(l03.start - 0.04), 'cam'),
		set(on(l03.start - 0.04), {turn: 0, tilt: 0}, 0.01),
		emo(on(l03.start - 0.04), 'neutral', 0.01),
		...nod(W('l03', 'gold') - 0.02, 6),
		arms(B.neighbour - 0.1, 'l', 'tap', 0.24),
		gaze(W('l03', 'dessous') - 0.1, 'down'),
		set(W('l03', 'dessous') - 0.1, {headY: 5, tilt: 4}, 0.18),
		gaze(W('l03', 'dessous', 'e') + 0.1, 'cam'),
		set(W('l03', 'dessous', 'e') + 0.1, {headY: 0, tilt: 0}, 0.2),
		arms(W('l03', 'cogne') - 0.32, 'l', 'desk', 0.24),
		set(W('l03', 'cogne') - 0.24, at('r', 170, 122, 'fist', 0, -1), 0.2, E.back),
		set(W('l03', 'cogne') + 0.02, at('r', 170, 84, 'fist', 0, -1), 0.1, E.snap),
		set(W('l03', 'cogne') + 0.16, at('r', 170, 122, 'fist', 0, -1), 0.16),
		set(W('l03', 'plafond') + 0.04, at('r', 170, 84, 'fist', 0, -1), 0.1, E.snap),
		set(W('l03', 'plafond') + 0.2, at('r', 170, 122, 'fist', 0, -1), 0.16),
		emo(B.boom2 + 0.06, 'smug', 0.16), // and there he goes again
		arms(B.boom2 - 0.02, 'r', 'desk', 0.2),
		// l04 three, same price
		emo(l04.start - 0.02, 'neutral', 0.2),
		gaze(l04.start - 0.02, 'cam'),
		set(B.bumps - 0.2, at('r', 172, 88, 'three', 0, -1), 0.22, E.back),
		...nod(B.bumps, 6),
		set(W('l04', 'toujours') - 0.1, at('r', 70, 236, 'flat', -90), 0.22), // one height, always the same
		set(W('l04', 'même') - 0.14, at('r', 114, 236, 'flat', -90), 0.34),
		...nod(W('l04', 'prix') - 0.02, 7),
		// l05 its name
		...hands(B.ceiling - 0.04, 'desk'),
		set(on(B.ceiling - 0.04), {tilt: -4, headY: 0, turn: 0}, 0.01),
		emo(on(B.ceiling - 0.04), 'neutral', 0.01),
		set(W('l05', 'plafond') - 0.06, {lookY: -0.7, headY: -5}, 0.16),
		set(W('l05', 'est') - 0.02, {lookY: 0, headY: 0, tilt: 3}, 0.2),
		emo(B.res, 'happy', 0.2),
		set(B.res + 0.06, {headY: 7}, 0.12, E.snap),
		set(B.res + 0.24, {headY: 0}, 0.25),
		// l06 looks at Nino, l07 the two amounts
		gaze(l06.start, 'nino'),
		set(on(l07.start - 0.04), {turn: -0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(l07.start - 0.04), 'sceptic', 0.01),
		gaze(W('l07', 'plafond') - 0.05, 'cam'),
		set(W('l07', 'plafond') - 0.05, {turn: 0}, 0.2),
		set(B.up - 0.2, at('r', 170, 104, 'point', 0, -1), 0.24, E.back), // ten, up there
		set(B.up + 0.06, {headY: -6}, 0.16, E.back),
		set(B.up + 0.4, {headY: 0}, 0.24),
		arms(B.down - 0.22, 'r', 'desk', 0.22),
		arms(B.down - 0.14, 'l', 'tap', 0.22), // fifty, down there
		emo(B.down - 0.1, 'stern', 0.16),
		...nod(W('l07', 'tomber') - 0.04, 8),
		// l08 the floor
		...hands(B.low, 'desk'),
		emo(on(B.low), 'neutral', 0.01),
		arms(l08.start + 0.02, 'l', 'tap', 0.24),
		gaze(W('l08', 'bas') - 0.1, 'down'),
		gaze(B.hop + 0.1, 'cam'),
		set(B.hop, {headY: -7}, 0.18, E.out),
		set(B.hop + 0.18, {headY: 6}, 0.18),
		set(B.hop + 0.36, {headY: 0}, 0.2, E.back),
		arms(W('l08', 'plancher') - 0.1, 'l', 'deskFlat', 0.24),
		emo(B.sup - 0.05, 'happy', 0.2),
		...nod(B.sup + 0.04, 7),
		// l09 eyes shut? l10 no
		gaze(on(l10.start - 0.04), 'bertrand'),
		set(on(l10.start - 0.04), {turn: 0.42, tilt: 0, headY: 0}, 0.01),
		emo(on(l10.start - 0.04), 'stern', 0.01),
		...hands(l10.start - 0.04, 'desk'),
		...nod(B.open - 0.04, 6),
		gaze(W('l10', 'ton') - 0.16, 'cam'),
		set(W('l10', 'ton') - 0.16, {turn: 0, tilt: 4}, 0.2),
		emo(W('l10', 'ton') - 0.1, 'neutral', 0.2),
		arms(B.stop - 0.16, 'l', 'tap', 0.22),
		...nod(B.stop + 0.04, 7),
		// l11 the rule: his eyes do what he says
		...hands(B.rule, 'desk'),
		gaze(on(B.rule), 'cam'),
		set(on(B.rule), {turn: 0, tilt: -4, headY: 0, lookY: 0}, 0.01),
		emo(on(B.rule), 'neutral', 0.01),
		...nod(W('l11', 'cliquer') - 0.02, 6),
		set(B.look, {tilt: 3}, 0.24),
		set(B.top, {lookY: -0.9, headY: -7}, 0.16, E.back),
		set(B.bottom - 0.06, {lookY: 0.85, headY: 8}, 0.18, E.snap),
		set(B.bottom + 0.32, {lookY: 0, headY: 0, tilt: 0}, 0.24),
		emo(B.bottom + 0.3, 'happy', 0.2),
		// the crash: he only turns his head
		gaze(on(B.crash - 0.03), 'cam'),
		set(on(B.crash - 0.03), {turn: 0, tilt: 0, lookY: 0}, 0.01),
		emo(on(B.crash - 0.03), 'neutral', 0.01),
		gaze(B.crash + 0.2, 'bertrand'),
		set(B.crash + 0.2, {turn: 0.4, lookY: 0.3}, 0.24),
		emo(B.crash + 0.25, 'sceptic', 0.2),
		// l13 to us
		gaze(l13.start - 0.06, 'cam'),
		set(l13.start - 0.06, {turn: 0, lookY: 0}, 0.22),
		emo(l13.start, 'neutral', 0.2),
		set(W('l13', 'plafond') - 0.1, at('l', -168, 100, 'flat', 90, -1), 0.24, E.back),
		set(W('l13', 'souvent') - 0.06, at('l', -168, 262, 'flat', 90, -1), 0.36),
		...nod(W('l13', 'plancher') - 0.02, 8),
		emo(W('l13', 'plancher'), 'happy', 0.2),
		// l14 looks at the two of them, then at us
		...hands(B.hello, 'desk'),
		gaze(on(B.hello), 'bertrand'),
		set(on(B.hello), {turn: 0.4, tilt: 0, headY: 0, lookY: 0.15}, 0.01),
		emo(on(B.hello), 'listen', 0.01),
		gaze(B.smile - 0.1, 'cam'),
		set(B.smile - 0.1, {turn: 0, lookY: 0, tilt: 3}, 0.2),
		emo(B.smile - 0.05, 'smug', 0.18),
		...mentorCTA(),
	];

	const bertrand: Key[] = [
		// the blow under his feet
		emo(B.boom1 + 0.02, 'shock', 0.1),
		gaze(B.boom1 + 0.05, 'down'),
		set(B.boom1 + 0.05, {turn: 0}, 0.1),
		// l02 what is that noise?
		emo(on(B.noise), 'shock', 0.01),
		gaze(on(B.noise), 'down'),
		set(on(B.noise), {turn: 0, tilt: -5, headY: 6}, 0.01),
		gaze(W('l02', 'quoi') - 0.02, 'cam'),
		set(W('l02', 'quoi') - 0.02, {tilt: 4, headY: -4}, 0.18, E.back),
		emo(W('l02', 'ce') - 0.05, 'sceptic', 0.18),
		set(W('l02', 'bruit') - 0.06, {turn: 0.4, lookX: 0.7, headY: 3}, 0.16),
		set(W('l02', 'bruit', 'e') - 0.02, {turn: -0.35, lookX: -0.7}, 0.2),
		// l03 a neighbour?
		set(l03.start + 0.1, {turn: -0.35, lookX: 0, tilt: 0, headY: 0}, 0.2),
		gaze(l03.start + 0.1, 'sacha'),
		emo(l03.start + 0.1, 'listen', 0.2),
		emo(B.boom2 + 0.02, 'shock', 0.1),
		gaze(B.boom2 + 0.05, 'down'),
		arms(B.boom2 + 0.14, 'l', 'stop', 0.16), // the other hand would leave the frame
		arms(l04.start + 0.24, 'l', 'desk', 0.3),
		gaze(l04.start + 0.3, 'sacha'),
		emo(l04.start + 0.4, 'listen', 0.3),
		// l07, l08
		gaze(on(B.low), 'sacha'),
		set(on(B.low), {turn: -0.35, tilt: 0, headY: 0, lookX: 0}, 0.01),
		emo(on(B.low), 'listen', 0.01),
		emo(B.sup + 0.1, 'proud', 0.24), // an idea
		// l09 eyes shut
		gaze(on(l09.start - 0.04), 'cam'),
		set(on(l09.start - 0.04), {turn: 0, tilt: -4, headY: 0}, 0.01),
		emo(on(l09.start - 0.04), 'proud', 0.01),
		...nod(W('l09', 'achète') - 0.02, 7),
		set(W('l09', 'plancher') - 0.06, {tilt: 4}, 0.22),
		set(W('l09', 'les') - 0.04, at('r', 160, 104, 'point', 0, -1), 0.24, E.back),
		set(B.blind - 0.06, {eOpen: 0, eLow: 0, bIn: 0.4, bOut: 0.7, headY: -7}, 0.12, E.snap),
		set(B.blind + 0.24, at('r', 160, 74, 'point', 0, -1), 0.2),
		// l10 open them
		set(on(l10.start - 0.04), {eOpen: 0, eLow: 0, headY: -4, tilt: 5}, 0.01),
		set(on(l10.start - 0.04), at('r', 160, 74, 'point', 0, -1), 0.01),
		set(B.open + 0.06, {eOpen: 1.15, headY: 0, tilt: 0}, 0.1, E.snap),
		gaze(B.open + 0.1, 'sacha'),
		set(B.open + 0.1, {turn: -0.35}, 0.2),
		arms(B.open + 0.16, 'r', 'desk', 0.26),
		emo(B.open + 0.34, 'listen', 0.2),
		gaze(B.stop, 'down'),
		...nod(B.stop + 0.3, 7),
		// crac
		arms(on(B.crash - 0.03), 'l', 'stop', 0.01),
		arms(on(B.crash - 0.03), 'r', 'desk', 0.01),
		gaze(on(B.crash - 0.03), 'sacha'),
		set(on(B.crash - 0.03), {lean: 7, headY: -9, tilt: 6, turn: -0.35}, 0.01),
		emo(on(B.crash - 0.03), 'shock', 0.01),
		set(B.land, {lookY: 0.35}, 0.2),
		arms(B.crash + 0.36, 'l', 'desk', 0.3), // down before the gold lands in front of it
		set(B.land + 0.25, {lean: 0, headY: 0, tilt: 0}, 0.4),
		emo(l13.start + 0.7, 'listen', 0.3),
		set(GRAB - 0.3, PICK, 0.28),
		// l14 delighted
		set(on(B.hello), {...MUG, turn: -0.35, tilt: -3, headY: 0, lookY: 0.3}, 0.01),
		emo(on(B.hello), 'happy', 0.01),
		set(l14.start + 0.04, {headY: 13, tilt: -7}, 0.2, E.snap), // a small bow
		set(l14.start + 0.42, {headY: 0, tilt: 3}, 0.26, E.back),
		...nod(W('l14', 'voisin') - 0.02, 6),
		set(B.cup, OFFER, 0.3, E.back),
		set(B.cup + 0.05, {tilt: 6, headY: 4}, 0.24),
		set(L('cta').start - 0.12, {lookY: 0}, 0.1),
		...hands(L('cta').start - 0.1, 'desk'),
		...sideCTA(),
	];

	return {nino, sacha, bertrand};
};
