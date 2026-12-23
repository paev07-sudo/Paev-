// Episode 006 — le plan de trading. Acting keys anchored on the spoken words.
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
	bertrand: {...BASE_POSE, ...EMO.smug, ...arm('l', 'cross'), ...arm('r', 'cross'), gaze: 'auto'},
};

const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];
const shake = (t: number, a = 0.22): Key[] => [set(t, {turn: -a}, 0.14), set(t + 0.16, {turn: a}, 0.16), set(t + 0.34, {turn: -a * 0.6}, 0.14), set(t + 0.5, {turn: 0}, 0.18)];
// A finger on the nose, and the same arm waving a bad smell away.
const nose = (t: number, side: 'l' | 'r', d = 0.3): Key => set(t, {[side + 'Sh']: 137, [side + 'El']: 236, [side + 'Wr']: -18, [side + 'Hand']: 'point'} as Pose, d, E.back);
const fan = (t: number, d = 0.26): Key => set(t, {rSh: 126, rEl: 230, rWr: 4, rHand: 'flat'}, d, E.back);
// Nino's free hand stays inside the frame in the wide shots: elbow folded, hand next to the head.
const up = (t: number, hand: 'one' | 'open', d = 0.2): Key => set(t, {lSh: 16, lEl: 192, lWr: 0, lHand: hand}, d, E.back);
// Two short breaths in: the head goes up by steps, the shoulders follow.
const sniff = (t: number, up = -9): Key[] => [
	set(t, {headY: up * 0.7, bodyY: -3, tilt: 2}, 0.09, E.snap),
	set(t + 0.11, {headY: up * 0.35, bodyY: 0}, 0.09),
	set(t + 0.21, {headY: up, bodyY: -6, tilt: -2}, 0.1, E.snap),
	set(t + 0.36, {headY: up * 0.6, bodyY: 0}, 0.2),
];

export const buildKeys = (): Record<CastId, Key[]> => {
	const l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07'), l08 = L('l08');
	const l09 = L('l09'), l10 = L('l10'), l11 = L('l11'), l13 = L('l13'), l14 = L('l14'), l15 = L('l15'), l16 = L('l16');
	const l17 = L('l17'), l18 = L('l18'), l19 = L('l19'), l20 = L('l20'), l21 = L('l21'), l22 = L('l22');

	const sacha: Key[] = [
		// l01 to the viewer: a finger on the nose ("au pif"), then the bill
		emo(0, 'sceptic', 0.2),
		nose(0.04, 'l', 0.26),
		set(0.04, {tilt: -4}, 0.25),
		set(W('l01', 'pif') - 0.04, {headY: 4, tilt: 3}, 0.14, E.snap),
		arms(W('l01', 'voilà') - 0.02, 'l', 'desk'),
		// l02 watches the artist
		gaze(l02.start, 'bertrand'),
		set(l02.start, {turn: 0.42, tilt: 2, headY: 0}, 0.3),
		emo(l02.start + 0.3, 'smug'),
		gaze(l03.start, 'nino'),
		set(l03.start, {turn: -0.42, tilt: 0}, 0.25),
		emo(l03.start + 0.2, 'listen'),
		gaze(l04.start, 'bertrand'),
		set(l04.start, {turn: 0.42}, 0.25),
		emo(l04.start + 0.3, 'sceptic'),
		// l05 - l08 a tennis match, left, right, left, right
		gaze(l05.start, 'nino'),
		set(l05.start, {turn: -0.5, tilt: 2}, 0.2),
		gaze(l06.start, 'bertrand'),
		set(l06.start, {turn: 0.5, tilt: -2}, 0.2),
		gaze(l07.start, 'nino'),
		set(l07.start, {turn: -0.5, tilt: 2}, 0.2),
		emo(l07.start + 0.1, 'deadpan'),
		gaze(l08.start, 'bertrand'),
		set(l08.start, {turn: 0.5, tilt: -2}, 0.2),
		set(B.c4 + 0.2, {eOpen: 0.08, headY: 5}, 0.22),
		// l09 the bill, deadpan, eyes in the camera
		gaze(l09.start - 0.12, 'cam'),
		set(l09.start - 0.12, {turn: 0, tilt: 0, headY: 0, eOpen: 0.75}, 0.2),
		emo(l09.start - 0.05, 'deadpan'),
		...nod(W('l09', 'clics') - 0.05, 4),
		emo(B.zero, 'sceptic'),
		...shake(B.zero, 0.16),
		emo(B.total - 0.02, 'stern'),
		set(B.total, {tilt: -4, headY: 5}, 0.18),
		// l10 one hand stops the click, then three fingers
		set(l10.start - 0.1, {tilt: 0, headY: 0}, 0.25),
		emo(l10.start, 'stern'),
		arms(W('l10', 'avant') - 0.02, 'l', 'stop'),
		arms(W('l10', 'tu') - 0.05, 'l', 'desk'),
		arms(B.three - 0.08, 'l', 'count3'),
		emo(B.three, 'happy'),
		...nod(B.three + 0.1, 6),
		// l11 - l12 reads what gets written down there
		...both(l11.start - 0.02, 'desk', 0.24),
		gaze(B.buy, 'down'),
		emo(l11.start, 'neutral'),
		arms(B.buyN - 0.16, 'r', 'tap'),
		set(B.buyN - 0.1, {headY: 5, tilt: 2}, 0.2),
		gaze(l11.end + 0.02, 'cam'),
		set(l11.end + 0.02, {headY: 0, tilt: 0}, 0.25),
		emo(B.stop, 'worried'),
		arms(B.stop - 0.05, 'r', 'open'),
		set(B.stop, {tilt: 4}, 0.22),
		emo(B.stopN - 0.05, 'stern'),
		arms(B.stopN - 0.18, 'r', 'tap'),
		gaze(B.stopN - 0.16, 'down'),
		set(B.stopN - 0.1, {tilt: 0, headY: 5}, 0.2),
		// l13 the good ending, then the click, hand on the desk
		gaze(l13.start - 0.05, 'cam'),
		set(l13.start - 0.05, {headY: 0, tilt: -3}, 0.25),
		arms(l13.start, 'r', 'desk'),
		emo(l13.start, 'happy'),
		arms(B.goal - 0.06, 'l', 'count1'),
		emo(B.goalN, 'proud'),
		...nod(B.goalN + 0.05, 5),
		arms(B.goalN + 0.5, 'l', 'desk'),
		arms(B.click - 0.3, 'r', 'tap', 0.26),
		gaze(B.click - 0.3, 'down'),
		set(B.click - 0.04, {headY: 7}, 0.1, E.snap),
		set(B.click + 0.12, {headY: 0}, 0.25),
		// l14 - l15 nothing moves on that face
		...both(l14.start + 0.05, 'cross', 0.3),
		gaze(l14.start + 0.1, 'nino'),
		set(l14.start + 0.1, {turn: -0.3}, 0.3),
		gaze(l15.start - 0.05, 'cam'),
		set(l15.start - 0.05, {turn: 0, tilt: 3, eOpen: 0.75}, 0.2),
		emo(l15.start - 0.05, 'smug'),
		set(B.mark, {eOpen: 0.1, headY: 5}, 0.16),
		set(B.mark + 0.34, {eOpen: 0.75, headY: 0}, 0.2),
		// l16 - l17 same calm the other way, then out, on the written number
		gaze(l16.start + 0.05, 'nino'),
		set(l16.start + 0.05, {turn: -0.42, tilt: 0}, 0.25),
		emo(l16.start + 0.2, 'deadpan'),
		gaze(l17.start - 0.05, 'cam'),
		set(l17.start - 0.05, {turn: 0, tilt: -3}, 0.25),
		emo(l17.start, 'smug'),
		...both(W('l17', 'aussi') + 0.05, 'desk', 0.28),
		gaze(B.hit - 0.35, 'down'),
		arms(B.hit - 0.28, 'r', 'tap', 0.24),
		set(B.hit - 0.02, {headY: 7, tilt: 0}, 0.1, E.snap),
		set(B.hit + 0.16, {headY: 0}, 0.25),
		gaze(B.out, 'cam'),
		emo(B.out, 'proud'),
		arms(B.out, 'r', 'open'),
		// l18 - l19 the bad ending is written too
		arms(l18.start + 0.1, 'r', 'desk'),
		gaze(l18.start, 'nino'),
		set(l18.start, {turn: -0.42, tilt: 3}, 0.3),
		emo(l18.start + 0.1, 'listen'),
		gaze(l19.start - 0.06, 'cam'),
		set(l19.start - 0.06, {turn: 0, tilt: 0}, 0.22),
		emo(l19.start - 0.02, 'neutral'),
		arms(B.loss - 0.06, 'l', 'shrug'),
		set(B.loss, {tilt: 4}, 0.2),
		arms(B.ring - 0.06, 'l', 'desk'),
		arms(B.ring - 0.1, 'r', 'tap'),
		gaze(B.ring - 0.05, 'down'),
		emo(B.ring, 'proud'),
		set(B.ring, {tilt: 0, headY: 5}, 0.18),
		// l20 the rule, eyes in the camera
		gaze(l20.start - 0.1, 'cam'),
		arms(l20.start, 'r', 'desk'),
		set(l20.start - 0.1, {headY: 0, tilt: -3}, 0.25),
		emo(l20.start - 0.05, 'stern'),
		...nod(W('l20', "d'abord"), 7),
		emo(B.then + 0.05, 'smug'),
		set(B.then, {tilt: 4}, 0.22),
		...nod(B.push, 6),
		// l21 - l22 smells nothing, knows everything
		gaze(B.burn + 0.05, 'bertrand'),
		set(B.burn + 0.05, {turn: 0.42, tilt: 0}, 0.3),
		emo(B.burn + 0.2, 'sceptic'),
		gaze(l22.start, 'nino'),
		set(l22.start, {turn: -0.4}, 0.25),
		gaze(l22.end + 0.1, 'bertrand'),
		set(l22.end + 0.1, {turn: 0.42}, 0.25),
		emo(l22.end + 0.2, 'deadpan'),
		...mentorCTA(),
	];

	const nino: Key[] = [
		// l01 - l02 on his phone, then what is that old man doing?
		set(0.1, {headY: 3, tilt: 3}, 0.4),
		gaze(l02.start + 0.1, 'bertrand'),
		set(l02.start + 0.1, {turn: 0.45, headY: 0}, 0.3),
		emo(l02.start + 0.3, 'sceptic'),
		gaze(B.hausse, 'phone'),
		set(B.hausse, {turn: 0, headY: 4}, 0.25),
		// l03 the first alert: phone, eyes, camera
		arms(l03.start - 0.1, 'r', 'phoneUp'),
		emo(l03.start - 0.04, 'shock', 0.12),
		set(l03.start - 0.02, {headY: -8, tilt: -4, eOpen: 1.4}, 0.18, E.back),
		gaze(W('l03', 'baisse') - 0.12, 'cam'),
		set(W('l03', 'baisse') - 0.1, {headY: 5, tilt: 3}, 0.2),
		// l04 checks
		gaze(l04.start + 0.1, 'phone'),
		emo(l04.start + 0.2, 'listen'),
		set(l04.start + 0.1, {tilt: 0, headY: 3}, 0.3),
		// l05 up: the arm goes up with the price
		emo(l05.start - 0.04, 'shock', 0.12),
		up(l05.start, 'one'),
		set(l05.start, {headY: -8, tilt: 3}, 0.18, E.back),
		gaze(W('l05', 'remonte') - 0.1, 'bertrand'),
		set(W('l05', 'remonte') - 0.1, {turn: 0.45}, 0.2),
		arms(l06.start, 'l', 'desk'),
		gaze(l06.start + 0.2, 'phone'),
		set(l06.start + 0.2, {turn: 0, headY: 3}, 0.22),
		// l07 down again: both hands
		emo(l07.start - 0.04, 'shock', 0.12),
		up(l07.start - 0.02, 'open'),
		set(l07.start, {headY: -8, tilt: -4, sweat: 0.7}, 0.18, E.back),
		gaze(W('l07', 'rebaisse') - 0.1, 'bertrand'),
		set(W('l07', 'rebaisse') - 0.1, {turn: 0.45, headY: 4}, 0.2),
		// l08 - l09 dizzy, then sorry for him
		set(l08.start + 0.1, {lSh: 8, lEl: 186, lWr: 14}, 0.2),
		emo(l08.start + 0.1, 'worried'),
		arms(l09.start, 'l', 'desk'),
		arms(l09.start, 'r', 'phone'),
		gaze(l09.start + 0.1, 'sacha'),
		set(l09.start + 0.1, {turn: 0.4, headY: 0, tilt: 0, sweat: 0}, 0.3),
		emo(B.total, 'shock'),
		emo(l10.start + 0.2, 'listen'),
		// l11 - l13 follows the pen
		gaze(l11.start + 0.1, 'down'),
		set(l11.start + 0.1, {turn: 0.15, headY: 4, tilt: 3}, 0.3),
		...nod(B.buyN + 0.25, 7),
		gaze(B.stop, 'sacha'),
		set(B.stop, {turn: 0.4, headY: 0, tilt: 0}, 0.3),
		emo(B.stop + 0.1, 'tense'),
		gaze(B.stopN, 'down'),
		emo(B.stopN + 0.3, 'listen'),
		set(B.stopN, {turn: 0.15, headY: 4}, 0.25),
		emo(B.goal, 'happy'),
		gaze(B.click - 0.2, 'phone'),
		set(B.click - 0.2, {turn: 0, headY: 3}, 0.25),
		// l14 the same alert again
		arms(l14.start - 0.1, 'r', 'phoneUp'),
		emo(l14.start - 0.04, 'shock', 0.12),
		set(l14.start - 0.02, {headY: -8, tilt: -4, eOpen: 1.4}, 0.18, E.back),
		gaze(W('l14', 'baisse') - 0.12, 'cam'),
		set(W('l14', 'baisse') - 0.1, {headY: 5, tilt: 3}, 0.2),
		// l15 no reaction? he looks at the mentor
		gaze(l15.start + 0.1, 'sacha'),
		set(l15.start + 0.1, {turn: 0.42, tilt: -3, headY: 0}, 0.25),
		emo(l15.start + 0.25, 'sceptic'),
		// l16 up again
		gaze(l16.start - 0.1, 'phone'),
		emo(l16.start - 0.04, 'shock', 0.12),
		up(l16.start, 'one'),
		set(l16.start, {turn: 0, headY: -8, tilt: 3}, 0.18, E.back),
		gaze(W('l16', 'remonte') - 0.05, 'sacha'),
		set(W('l16', 'remonte') - 0.05, {turn: 0.42, headY: 0}, 0.22),
		arms(l17.start + 0.1, 'l', 'desk'),
		arms(l17.start + 0.1, 'r', 'phone'),
		emo(l17.start + 0.2, 'listen'),
		emo(B.hit + 0.08, 'happy'),
		set(B.hit + 0.08, {headY: -6, tilt: -3}, 0.2, E.back),
		set(B.hit + 0.45, {headY: 0, tilt: 0}, 0.3),
		// l18 one more question
		emo(l18.start - 0.1, 'sceptic'),
		arms(l18.start - 0.12, 'l', 'chin', 0.2),
		gaze(l18.start - 0.05, 'sacha'),
		set(l18.start - 0.05, {turn: 0.3, tilt: 5}, 0.25),
		gaze(W('l18', 'perds') - 0.1, 'cam'),
		set(W('l18', 'perds') - 0.1, {turn: 0.05, tilt: -4, headY: 4}, 0.22),
		emo(W('l18', 'perds') - 0.05, 'worried'),
		// l19 - l20 convinced
		gaze(l19.start + 0.2, 'sacha'),
		set(l19.start + 0.2, {turn: 0.4, tilt: 0, headY: 0}, 0.3),
		emo(B.ring + 0.1, 'happy'),
		...nod(B.ring + 0.2, 7),
		arms(l20.start, 'l', 'desk'),
		// l21 smells it too, looks at his phone, understands before he does
		gaze(B.burn + 0.2, 'phone'),
		set(B.burn + 0.2, {turn: 0, headY: 4}, 0.25),
		emo(l21.start + 0.3, 'shock', 0.2),
		// l22 the finger goes to the owner of the smoke
		gaze(l22.start - 0.08, 'bertrand'),
		set(l22.start - 0.08, {turn: 0.45, headY: -4, tilt: -3}, 0.2, E.back),
		emo(l22.start - 0.05, 'smug', 0.2),
		arms(l22.start - 0.06, 'r', 'phoneUp', 0.22),
		arms(W('l22', 'ton') - 0.12, 'l', 'point', 0.22),
		set(W('l22', 'compte') - 0.08, {headY: 6, tilt: 3}, 0.16, E.snap),
		emo(l22.end + 0.1, 'proud'),
		...sideCTA(),
	];

	const bertrand: Key[] = [
		// l01 mute close-up: he smells the market
		gaze(0, 'cam'),
		emo(0, 'smug', 0.1),
		set(0, {eOpen: 0.1}, 0.1),
		...sniff(W('l01', 'voilà') + 0.02),
		...sniff(W('l01', 'facture') + 0.08),
		// l02 a finger on the nose, then the whole arm goes up
		set(l02.start - 0.02, {eOpen: 0.75, headY: 0, tilt: 0, bodyY: 0}, 0.2),
		emo(l02.start, 'proud'),
		nose(l02.start + 0.05, 'r', 0.28),
		set(W('l02', 'nez') - 0.04, {tilt: 5, headY: 3}, 0.16, E.snap),
		set(W('l02', 'ça') - 0.08, {eOpen: 0.1, headY: -9, tilt: -3, bodyY: -5}, 0.24),
		arms(B.hausse - 0.1, 'r', 'cross'),
		arms(B.hausse - 0.06, 'l', 'point'),
		set(B.hausse - 0.04, {eOpen: 0.85, headY: -5, tilt: 3, bodyY: 0}, 0.18, E.back),
		arms(B.c1 - 0.2, 'l', 'tap', 0.18),
		set(B.c1 - 0.02, {headY: 6}, 0.1, E.snap),
		// l03 the first doubt
		gaze(l03.start + 0.1, 'nino'),
		set(l03.start + 0.1, {turn: -0.5, headY: 0, tilt: 0}, 0.25),
		emo(l03.start + 0.25, 'worried'),
		// l04 waves the smell away, eyes shut, then sells
		gaze(l04.start - 0.1, 'cam'),
		arms(l04.start - 0.12, 'l', 'cross', 0.2),
		fan(l04.start - 0.14, 0.2),
		set(l04.start - 0.08, {turn: 0.24, tilt: 6, eOpen: 0.3, headY: -3}, 0.2),
		emo(l04.start - 0.06, 'tense', 0.15),
		...[0, 1, 2, 3, 4].map((i) => set(l04.start + 0.1 + i * 0.14, {rWr: i % 2 ? 6 : -36}, 0.13)),
		arms(W('l04', 'je') - 0.04, 'r', 'cross', 0.24),
		set(W('l04', 'je') - 0.04, {turn: 0, tilt: 0, eOpen: 1, headY: 0}, 0.2),
		set(B.c2 - 0.02, {headY: 9}, 0.1, E.snap),
		set(B.c2 + 0.14, {headY: 0}, 0.24),
		// l05 what? up?
		gaze(l05.start + 0.05, 'nino'),
		set(l05.start + 0.05, {turn: -0.5, headY: -6}, 0.18, E.back),
		emo(l05.start + 0.05, 'shock', 0.12),
		// l06 buys at the top, sweating
		gaze(l06.start - 0.02, 'down'),
		emo(l06.start, 'tense', 0.14),
		set(l06.start - 0.02, {turn: 0, headY: 5, sweat: 1}, 0.18),
		...[0, 1, 2, 3].map((i) => set(l06.start + 0.1 + i * 0.13, {tilt: i % 2 ? 4 : -4}, 0.12)),
		arms(B.c3 - 0.22, 'l', 'tap', 0.18),
		set(B.c3 - 0.03, {headY: 10, tilt: 0}, 0.1, E.snap),
		set(B.c3 + 0.12, {headY: 0}, 0.2),
		// l07 no...
		gaze(l07.start + 0.05, 'nino'),
		set(l07.start + 0.05, {turn: -0.5}, 0.18),
		emo(l07.start + 0.12, 'shock', 0.12),
		arms(l07.start + 0.15, 'l', 'head', 0.24),
		set(l07.start + 0.15, {lSh: 24, lEl: 194}, 0.24, E.back),
		arms(l07.start + 0.2, 'r', 'head', 0.24),
		set(l07.start + 0.2, {rSh: 18, rEl: 190}, 0.24, E.back),
		// l08 gives up, both hands fall on the desk
		gaze(l08.start - 0.02, 'cam'),
		emo(l08.start, 'worried', 0.14),
		set(l08.start - 0.02, {turn: 0, headY: -4, tilt: -4}, 0.18),
		arms(B.c4 - 0.2, 'l', 'tap', 0.2),
		arms(B.c4 - 0.2, 'r', 'desk', 0.24),
		set(B.c4 - 0.02, {headY: 12, tilt: 0}, 0.1, E.snap),
		set(B.c4 + 0.2, {headY: 5, tilt: 5}, 0.3),
		emo(B.c4 + 0.15, 'sad'),
		// l09 reads his bill
		arms(l09.start + 0.1, 'l', 'desk'),
		gaze(l09.start + 0.1, 'down'),
		emo(B.total + 0.1, 'shock', 0.2),
		set(B.total + 0.1, {headY: -4, tilt: 0, sweat: 0}, 0.2, E.back),
		// l10 - l13 writing? him?
		gaze(l10.start + 0.2, 'sacha'),
		set(l10.start + 0.2, {turn: -0.4, headY: 0}, 0.3),
		emo(l10.start + 0.4, 'sceptic'),
		arms(l11.start - 0.05, 'l', 'chin'),
		gaze(B.buyN, 'down'),
		set(B.buyN, {turn: -0.2, headY: 4}, 0.25),
		gaze(B.stop + 0.1, 'sacha'),
		set(B.stop + 0.1, {turn: -0.4, headY: 0, tilt: -3}, 0.3),
		emo(B.stopN + 0.1, 'listen'),
		...nod(B.stopN + 0.4, 6),
		emo(B.goalN, 'happy'),
		// l14 - l17 waits for the panic. There is none
		arms(l14.start + 0.1, 'l', 'cross'),
		gaze(l14.start + 0.1, 'nino'),
		emo(l14.start + 0.2, 'tense'),
		gaze(l15.start + 0.05, 'sacha'),
		set(l15.start + 0.05, {turn: -0.42, tilt: 0}, 0.25),
		emo(l16.start + 0.1, 'shock', 0.2),
		set(l16.start + 0.1, {headY: -5}, 0.2, E.back),
		emo(l17.start + 0.15, 'sceptic'),
		set(l17.start + 0.15, {headY: 0, tilt: 4}, 0.3),
		gaze(B.hit - 0.2, 'down'),
		emo(B.hit + 0.12, 'shock', 0.15),
		set(B.hit + 0.12, {headY: -7, tilt: 0}, 0.2, E.back),
		set(B.hit + 0.5, {headY: 0}, 0.3),
		gaze(l18.start + 0.1, 'sacha'),
		emo(l18.start + 0.2, 'listen'),
		...nod(B.ring + 0.3, 6),
		// l21 same nose, same confidence, other smell
		gaze(B.burn - 0.05, 'cam'),
		emo(B.burn - 0.05, 'smug', 0.1),
		set(B.burn - 0.05, {turn: 0, tilt: 0, eOpen: 0.1, headY: 0}, 0.12),
		...sniff(B.burn + 0.06),
		set(l21.start + 0.02, {tilt: 4, headY: -5}, 0.2),
		set(W('l21', 'brûlé') - 0.12, {eOpen: 0.95, headY: 3, tilt: -4}, 0.2, E.back),
		emo(W('l21', 'brûlé') - 0.1, 'sceptic', 0.2),
		gaze(W('l21', 'brûlé') + 0.2, 'nino'),
		// after l22: he understands, close-up
		emo(l22.end - 0.02, 'shock', 0.12),
		gaze(l22.end, 'cam'),
		set(l22.end - 0.02, {turn: 0, headY: -10, tilt: 0, sweat: 1, eOpen: 1.5}, 0.14, E.back),
		gaze(l22.end + 0.42, 'down'),
		set(l22.end + 0.42, {headY: 6}, 0.2),
		gaze(l22.end + 0.8, 'cam'),
		emo(l22.end + 0.78, 'tense', 0.14),
		set(l22.end + 0.78, {headY: -2, tilt: 4}, 0.18),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
