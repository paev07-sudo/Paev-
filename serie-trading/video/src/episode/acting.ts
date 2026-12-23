// Episode 005 — le FOMO. Acting keys anchored on the spoken words.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {theme} from '../theme';
import {MENTOR_BASE, arms, both, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';
import {B} from './beats';

const E = theme.ease;

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.listen, ...arm('r', 'phone'), gaze: 'phone'},
	sacha: MENTOR_BASE,
	bertrand: {...BASE_POSE, ...EMO.listen, ...arm('l', 'cross'), ...arm('r', 'cross'), gaze: 'auto'},
};

const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];
const shake = (t: number, a = 0.22): Key[] => [set(t, {turn: -a}, 0.14), set(t + 0.16, {turn: a}, 0.16), set(t + 0.34, {turn: -a * 0.6}, 0.14), set(t + 0.5, {turn: 0}, 0.18)];

export const buildKeys = (): Record<CastId, Key[]> => {
	const l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07'), l08 = L('l08');
	const l09 = L('l09'), l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l13 = L('l13'), l14 = L('l14'), l15 = L('l15'), l16 = L('l16');

	const sacha: Key[] = [
		// l01 to the viewer, finger down on the candle, then a flat "too late"
		emo(0, 'sceptic', 0.2),
		arms(0.02, 'r', 'tap', 0.3),
		set(W('l01', 'cette') - 0.1, {headY: 4, tilt: 2}, 0.2),
		gaze(W('l01', 'cette') - 0.1, 'down'),
		gaze(W('l01', "c'est") - 0.1, 'cam'),
		set(W('l01', "c'est") - 0.1, {headY: 0, tilt: -2}, 0.2),
		emo(W('l01', 'trop') - 0.1, 'deadpan'),
		...shake(W('l01', 'trop') - 0.05, 0.14),
		// l02 - l04 watches Nino run
		arms(l02.start + 0.1, 'r', 'desk'),
		gaze(l02.start + 0.1, 'nino'),
		set(l02.start + 0.1, {turn: -0.45, tilt: 3}, 0.3),
		emo(l02.start + 0.4, 'sceptic'),
		gaze(l03.start + 0.2, 'bertrand'),
		set(l03.start + 0.2, {turn: 0.4, tilt: 0}, 0.3),
		emo(l03.start + 0.3, 'listen'),
		gaze(B.buy - 0.5, 'nino'),
		set(B.buy - 0.5, {turn: -0.45}, 0.25),
		emo(l04.start + 0.25, 'deadpan'),
		set(l04.start + 0.35, {eOpen: 0.1, headY: 5, tilt: -3}, 0.25),
		// l05 gives the trap its name, to the viewer
		gaze(l05.start - 0.15, 'cam'),
		set(l05.start - 0.15, {turn: 0, tilt: 0, headY: 0}, 0.25),
		emo(l05.start - 0.1, 'stern'),
		arms(l05.start - 0.05, 'l', 'open'),
		arms(B.fomo - 0.05, 'l', 'count1'),
		emo(B.fear, 'sceptic'),
		set(B.fear, {tilt: -4}, 0.25),
		arms(l05.end + 0.05, 'l', 'desk'),
		// l06 shows the bottom, then the verdict
		arms(W('l06', 'acheté') - 0.2, 'r', 'tap'),
		gaze(W('l06', 'acheté') - 0.2, 'down'),
		emo(l06.start, 'neutral'),
		set(W('l06', 'bas') - 0.1, {tilt: 3, headY: 4}, 0.2),
		gaze(B.fall - 0.05, 'nino'),
		set(B.fall - 0.05, {turn: -0.4, tilt: 0, headY: 0}, 0.25),
		emo(B.sell, 'stern'),
		arms(B.sell - 0.05, 'r', 'open'),
		// l07 - l08 lets them live it
		arms(l07.start + 0.3, 'r', 'desk'),
		emo(l07.start + 0.4, 'deadpan'),
		gaze(l08.start, 'bertrand'),
		set(l08.start, {turn: 0.42, tilt: 2}, 0.3),
		emo(l08.start + 0.3, 'sceptic'),
		// l09 winds the tape back with one finger, then shows where it all started
		gaze(l09.start - 0.12, 'cam'),
		set(l09.start - 0.12, {turn: 0, tilt: 0}, 0.22),
		emo(l09.start - 0.1, 'smug'),
		arms(B.rew, 'l', 'count1', 0.2), // not before the cut: his hand would show in the close-up on Nino
		...[0, 1, 2, 3, 4, 5].map((i) => set(B.rew + 0.18 + i * 0.13, {lWr: i % 2 ? 26 : -26, lSh: i % 2 ? 34 : 46}, 0.13)),
		set(B.rewEnd + 0.02, {lWr: 0, lSh: 40}, 0.12),
		arms(W('l09', 'départ') - 0.12, 'l', 'desk'),
		arms(W('l09', 'ici') - 0.2, 'r', 'tap'),
		gaze(W('l09', 'ici') - 0.2, 'down'),
		emo(W('l09', 'départ'), 'neutral'),
		gaze(W('l09', '50') + 0.15, 'cam'),
		...nod(W('l09', '50')),
		// l10 the rule, eyes in the camera
		arms(l10.start - 0.05, 'r', 'desk'),
		emo(l10.start - 0.1, 'sceptic'),
		set(l10.start - 0.1, {tilt: 4}, 0.25),
		emo(B.run - 0.05, 'stern'),
		set(B.run - 0.05, {tilt: 0}, 0.2),
		...shake(B.run, 0.24),
		arms(B.run - 0.05, 'l', 'stop'),
		...both(B.wait - 0.05, 'deskFlat', 0.22),
		emo(B.wait, 'happy'),
		...nod(B.wait + 0.1, 8),
		// l11 two gestures: one finger to get in, two for the stop
		...both(l11.start + 0.1, 'desk'),
		emo(l11.start, 'neutral'),
		arms(W('l11', 'revient') - 0.15, 'r', 'tap'),
		gaze(W('l11', 'revient') - 0.15, 'down'),
		gaze(B.hold + 0.1, 'cam'),
		arms(B.enter - 0.1, 'l', 'count1'),
		emo(B.enter, 'proud'),
		arms(B.stop - 0.05, 'l', 'count2'),
		emo(B.stop, 'stern'),
		...nod(B.stop + 0.1, 5),
		// l12 the fear comes back
		...both(l11.end - 0.02, 'desk', 0.22), // down before the close-up on Nino
		gaze(l12.start, 'nino'),
		set(l12.start, {turn: -0.45, tilt: 3}, 0.3),
		emo(l12.start + 0.2, 'listen'),
		// l13 shrug, question, zero
		gaze(l13.start - 0.1, 'cam'),
		set(l13.start - 0.1, {turn: 0, tilt: -4}, 0.25),
		emo(l13.start - 0.05, 'happy'),
		arms(W('l13', 'rates') - 0.15, 'l', 'shrug'),
		emo(B.cost, 'smug'),
		arms(B.cost - 0.05, 'l', 'desk'),
		arms(B.cost, 'r', 'open'),
		set(B.cost, {tilt: 4}, 0.25),
		...both(B.zero - 0.06, 'deskFlat', 0.18),
		emo(B.zero, 'proud'),
		set(B.zero - 0.04, {headY: 8, tilt: 0}, 0.12, E.snap),
		set(B.zero + 0.12, {headY: 0}, 0.28),
		// l14 - l16 Bertrand never panics
		...both(l14.start + 0.1, 'desk'),
		gaze(l14.start, 'bertrand'),
		set(l14.start, {turn: 0.42, tilt: 2}, 0.3),
		emo(l14.start + 0.3, 'sceptic'),
		gaze(l15.start, 'nino'),
		set(l15.start, {turn: -0.45}, 0.3),
		emo(l15.start + 0.4, 'smug'),
		gaze(l16.start + 0.1, 'bertrand'),
		set(l16.start + 0.1, {turn: 0.42}, 0.25),
		emo(l16.start + 0.35, 'deadpan'),
		set(l16.start + 0.7, {eOpen: 0.1, tilt: -3}, 0.3),
		...mentorCTA(),
	];

	const nino: Key[] = [
		// l01 hypnotised by the phone, eyes wider and wider
		set(0, {headY: 3, tilt: 3}, 0.4),
		emo(W('l01', 'bougie') - 0.15, 'shock', 0.35),
		set(W('l01', "c'est") - 0.1, {headY: -7, tilt: -2, eOpen: 1.4}, 0.25, E.back),
		gaze(W('l01', 'tard') + 0.1, 'cam'),
		// l02 everybody but me
		arms(l02.start - 0.1, 'r', 'phoneUp'),
		set(l02.start - 0.1, {headY: -4, tilt: -5, turn: 0}, 0.25),
		emo(l02.start + 0.05, 'proud'),
		arms(W('l02', 'tout') - 0.15, 'l', 'stop'),
		emo(W('l02', 'tout') - 0.1, 'tense'),
		set(W('l02', 'tout') - 0.1, {tilt: 4}, 0.25),
		arms(W('l02', 'sauf') - 0.15, 'l', 'head'),
		emo(W('l02', 'sauf') - 0.1, 'worried'),
		set(W('l02', 'sauf') - 0.1, {tilt: -3, headY: 5, sweat: 1}, 0.25),
		// l03 does not listen: the finger comes closer
		gaze(l03.start - 0.05, 'phone'),
		arms(l03.start, 'r', 'phone'),
		arms(l03.start + 0.3, 'l', 'desk'),
		emo(l03.start + 0.3, 'tense'),
		...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => set(B.buy - 1.1 + i * 0.12, {tilt: i % 2 ? 2.5 : -2.5}, 0.12)),
		arms(B.buy - 0.32, 'l', 'tap', 0.24),
		set(B.buy - 0.04, {headY: 8, tilt: 0}, 0.1, E.snap),
		// l04 victory
		set(B.buy + 0.1, {headY: -8, tilt: -6, sweat: 0}, 0.25, E.back),
		gaze(l04.start, 'cam'),
		emo(l04.start - 0.02, 'proud'),
		arms(l04.start, 'l', 'thumb'),
		arms(l04.start + 0.08, 'r', 'phoneUp'),
		// l05 still smiling at his phone, then a doubt
		gaze(l05.start + 0.1, 'phone'),
		arms(l05.start + 0.1, 'r', 'phone'),
		arms(l05.start + 0.4, 'l', 'desk'),
		set(l05.start + 0.1, {headY: 2, tilt: 3}, 0.3),
		emo(l05.start + 0.2, 'happy'),
		gaze(B.fear + 0.1, 'sacha'),
		set(B.fear + 0.1, {turn: 0.4, tilt: 0}, 0.3),
		emo(B.fear + 0.2, 'sceptic'),
		// l06 the smile falls with the price
		emo(l06.start + 0.2, 'happy'),
		gaze(B.base + 0.1, 'phone'),
		set(B.base + 0.1, {turn: 0, headY: 2}, 0.3),
		emo(B.fall + 0.1, 'shock', 0.15),
		set(B.fall + 0.1, {headY: -6, sweat: 0.6}, 0.2, E.back),
		emo(B.sell + 0.15, 'worried'),
		set(B.sell + 0.15, {headY: 6, sweat: 1}, 0.3),
		// l07 panic
		emo(B.loss - 0.02, 'shock', 0.12),
		gaze(B.loss, 'cam'),
		set(B.loss, {headY: -8, turn: 0, tilt: 0}, 0.15, E.back),
		arms(B.loss, 'l', 'head', 0.2),
		gaze(B.exit - 0.1, 'phone'),
		emo(B.exit - 0.1, 'tense'),
		arms(B.exit - 0.15, 'l', 'tap', 0.2),
		...[0, 1, 2, 3, 4, 5].map((i) => set(B.exit + i * 0.13, {headY: i % 2 ? 2 : 9}, 0.12)),
		// l08 alone on the platform
		emo(l08.start, 'sad'),
		gaze(l08.start, 'down'),
		arms(l08.start + 0.1, 'l', 'desk'),
		set(l08.start, {headY: 10, tilt: 5, sweat: 0}, 0.4),
		gaze(B.gone + 0.1, 'phone'),
		emo(B.gone + 0.15, 'shock', 0.15),
		set(B.gone + 0.15, {headY: -4, tilt: -3, eOpen: 1.35}, 0.2, E.back),
		gaze(B.gone + 0.6, 'cam'),
		emo(B.gone + 0.6, 'sad', 0.3),
		set(B.gone + 0.6, {headY: 7, tilt: 5}, 0.3),
		// l09 the tape runs backwards: panic, victory, tap, phone
		emo(B.rew + 0.02, 'shock', 0.08),
		arms(B.rew + 0.02, 'l', 'head', 0.12),
		set(B.rew + 0.02, {headY: -8, tilt: 0}, 0.1),
		emo(B.rew + 0.24, 'proud', 0.08),
		arms(B.rew + 0.24, 'l', 'thumb', 0.12),
		arms(B.rew + 0.24, 'r', 'phoneUp', 0.12),
		set(B.rew + 0.24, {headY: -4, tilt: -6}, 0.1),
		emo(B.rew + 0.48, 'tense', 0.08),
		arms(B.rew + 0.48, 'l', 'tap', 0.12),
		arms(B.rew + 0.48, 'r', 'phone', 0.12),
		set(B.rew + 0.48, {headY: 6, tilt: 3}, 0.1),
		emo(B.rew + 0.74, 'listen', 0.1),
		arms(B.rew + 0.74, 'l', 'desk', 0.16),
		set(B.rew + 0.74, {headY: 0, tilt: 0}, 0.12),
		gaze(W('l09', 'départ'), 'sacha'),
		set(W('l09', 'départ'), {turn: 0.4}, 0.3),
		// l10 wants to run anyway, sits back
		emo(W('l10', 'raté'), 'tense'),
		set(B.run, {lean: 5, headY: -4}, 0.22, E.back),
		set(B.wait, {lean: 0, headY: 3}, 0.35),
		emo(B.wait + 0.1, 'listen'),
		...nod(B.wait + 0.55, 6),
		// l11 follows, gets it
		gaze(l11.start + 0.1, 'phone'),
		set(l11.start + 0.1, {turn: 0}, 0.3),
		emo(B.hold, 'listen'),
		emo(B.enter + 0.1, 'happy'),
		...nod(B.enter + 0.15, 6),
		gaze(B.stop, 'sacha'),
		set(B.stop, {turn: 0.4}, 0.3),
		// l12 the fear comes back
		emo(l12.start - 0.12, 'worried'),
		set(l12.start - 0.1, {tilt: 6, headY: -3, turn: 0.15, sweat: 1}, 0.3),
		arms(l12.start - 0.12, 'l', 'chin'),
		gaze(W('l12', 'jamais') - 0.1, 'cam'),
		set(W('l12', 'jamais') - 0.1, {tilt: -4, turn: 0}, 0.25),
		// l13 relief
		gaze(l13.start + 0.2, 'sacha'),
		set(l13.start + 0.2, {tilt: 0, headY: 0, turn: 0.4}, 0.3),
		arms(l13.start + 0.2, 'l', 'desk'),
		emo(B.cost, 'tense'),
		emo(B.zero + 0.1, 'happy'),
		set(B.zero + 0.1, {sweat: 0, headY: -5}, 0.25, E.back),
		set(B.zero + 0.5, {headY: 0}, 0.3),
		// l14 hears Bertrand, the phone buzzes
		gaze(l14.start + 0.2, 'bertrand'),
		emo(l14.start + 0.3, 'sceptic'),
		gaze(l15.start - 0.15, 'phone'),
		set(l15.start - 0.15, {turn: 0, headY: 3}, 0.25),
		// l15 reads the bait aloud, then looks at him
		arms(l15.start - 0.05, 'r', 'phoneUp'),
		emo(l15.start, 'shock', 0.2),
		set(l15.start, {headY: -5, tilt: -4}, 0.25, E.back),
		gaze(W('l15', 'plus') - 0.1, 'bertrand'),
		set(W('l15', 'plus') - 0.1, {turn: 0.45, tilt: 3, headY: 0}, 0.25),
		emo(W('l15', 'plus') - 0.05, 'smug'),
		// l16 enjoys it
		emo(l16.start + 0.3, 'proud'),
		...sideCTA(),
	];

	const bertrand: Key[] = [
		// l01 - l02 looks down on the young one
		gaze(0, 'sacha'),
		gaze(l02.start + 0.15, 'nino'),
		set(l02.start + 0.15, {turn: -0.5}, 0.3),
		emo(l02.start + 0.3, 'sceptic'),
		// l03 the wise man: palm up, eyes closed, one big breath
		emo(l03.start - 0.1, 'smug'),
		set(l03.start - 0.1, {turn: -0.3, tilt: 3}, 0.25),
		arms(l03.start - 0.08, 'r', 'stop'),
		gaze(W('l03', 'respire') - 0.15, 'cam'),
		set(W('l03', 'respire') - 0.15, {eOpen: 0.12, headY: -10, bodyY: -8, tilt: 0, turn: 0}, 0.35),
		set(W('l03', 'respire') + 0.4, {headY: 4, bodyY: 2}, 0.45),
		// l04 too late
		gaze(B.buy + 0.1, 'nino'),
		set(B.buy + 0.1, {turn: -0.5, eOpen: 1, headY: 0, bodyY: 0}, 0.2),
		emo(B.buy + 0.12, 'shock', 0.15),
		emo(l04.start + 0.7, 'deadpan'),
		arms(l04.start + 0.6, 'r', 'cross'),
		arms(l04.start + 0.7, 'l', 'head'),
		// l05 - l07 watches the lesson, amused
		arms(l05.start + 0.3, 'l', 'cross'),
		gaze(l05.start + 0.1, 'sacha'),
		set(l05.start + 0.1, {turn: -0.35}, 0.3),
		emo(l05.start + 0.3, 'listen'),
		gaze(B.fall + 0.2, 'nino'),
		emo(B.fall + 0.3, 'smug'),
		set(B.fall + 0.3, {tilt: 4}, 0.3),
		emo(l07.start + 0.3, 'happy'),
		// l08 hats off to the artist
		emo(l08.start - 0.1, 'smug'),
		gaze(l08.start, 'nino'),
		set(l08.start - 0.05, {tilt: -3, turn: -0.4}, 0.25),
		arms(B.hi - 0.1, 'l', 'point'),
		arms(B.lo - 0.1, 'l', 'tap'),
		set(B.lo - 0.05, {headY: 5}, 0.2),
		// a theatre bow: one hand already on the heart, the other one opens
		arms(B.bow, 'l', 'open', 0.22),
		set(B.bow, {headY: 17, tilt: -9, eOpen: 0.08}, 0.2),
		set(B.bow + 0.36, {headY: 1, tilt: -3, eOpen: 0.75}, 0.2, E.back),
		gaze(B.gone + 0.05, 'cam'),
		emo(B.gone + 0.05, 'deadpan'),
		set(B.gone + 0.05, {turn: 0, headY: 0, tilt: 3}, 0.25),
		// l09 backwards too
		arms(B.rew + 0.1, 'l', 'tap', 0.12),
		set(B.rew + 0.1, {turn: -0.4, headY: 5}, 0.1),
		arms(B.rew + 0.32, 'l', 'head', 0.12),
		emo(B.rew + 0.32, 'shock', 0.08),
		arms(B.rew + 0.56, 'l', 'cross', 0.12),
		arms(B.rew + 0.56, 'r', 'stop', 0.12),
		set(B.rew + 0.56, {headY: -8, tilt: 0, eOpen: 0.15}, 0.1),
		emo(B.rew + 0.8, 'listen', 0.1),
		arms(B.rew + 0.78, 'r', 'cross', 0.16),
		set(B.rew + 0.78, {headY: 0, turn: -0.35}, 0.12),
		gaze(W('l09', 'départ'), 'sacha'),
		// l10 - l13 takes the lesson as if he knew it
		emo(B.run + 0.2, 'sceptic'),
		...nod(B.wait + 0.3, 6),
		emo(l11.start + 0.2, 'listen'),
		set(l11.start + 0.2, {tilt: -3}, 0.3),
		emo(B.enter + 0.2, 'happy'),
		...nod(B.stop + 0.25, 6),
		gaze(l12.start, 'nino'),
		set(l12.start, {turn: -0.5, tilt: 3}, 0.3),
		emo(l12.start + 0.2, 'sceptic'),
		gaze(l13.start + 0.2, 'sacha'),
		set(l13.start + 0.2, {turn: -0.35, tilt: 0}, 0.3),
		emo(B.zero + 0.15, 'proud'),
		...nod(B.zero + 0.2, 7),
		// l14 never panics
		gaze(l14.start - 0.1, 'cam'),
		set(l14.start - 0.1, {turn: 0, tilt: -5, headY: -6}, 0.3),
		emo(l14.start - 0.05, 'smug'),
		set(W('l14', 'ne') - 0.1, {turn: -0.28}, 0.2),
		set(W('l14', 'panique') + 0.05, {turn: 0.28}, 0.24),
		set(W('l14', 'jamais') - 0.1, {eOpen: 0.12, turn: 0, tilt: 4, headY: -9}, 0.26),
		// l15 an ear pricks up
		arms(l15.start + 0.2, 'l', 'cross'),
		set(l15.start + 0.1, {eOpen: 0.8, tilt: 0, headY: 0}, 0.25),
		gaze(W('l15', '50') - 0.1, 'nino'),
		set(W('l15', '50') - 0.1, {turn: -0.5}, 0.15),
		emo(W('l15', '50') + 0.1, 'shock', 0.15),
		// l16 full panic, same frame as l14
		gaze(l16.start - 0.1, 'cam'),
		set(l16.start - 0.1, {turn: 0, headY: -12, tilt: 0, sweat: 1, eOpen: 1.5}, 0.14, E.back),
		emo(l16.start - 0.1, 'shock', 0.1),
		// hands up just before the cut and closer to the head than in 'head': whole from the first frame of the close-up.
		// elbows at 190 and not -170 (same drawing): the hands come down in front of the chest, not across the neighbour
		arms(l16.start - 0.3, 'r', 'head', 0.18),
		set(l16.start - 0.3, {rSh: 18, rEl: 190}, 0.18, E.back),
		arms(l16.start - 0.24, 'l', 'head', 0.18),
		set(l16.start - 0.24, {lSh: 24, lEl: 194}, 0.18, E.back),
		gaze(B.grab - 0.05, 'nino'),
		set(B.grab - 0.05, {turn: -0.5}, 0.12),
		gaze(B.grab + 0.28, 'sacha'),
		...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => set(B.grab + i * 0.13, {tilt: i % 2 ? 6 : -6, headY: i % 2 ? -10 : -3}, 0.12)),
		emo(B.grab + 0.3, 'tense', 0.12),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
