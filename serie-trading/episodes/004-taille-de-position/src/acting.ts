// Episode 004 — calculer sa taille de position. Acting keys anchored on the spoken words.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {theme} from '../theme';
import {MENTOR_BASE, arms, both, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';

const E = theme.ease;

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.proud, ...arm('r', 'phone'), gaze: 'phone'},
	sacha: MENTOR_BASE,
	bertrand: {...BASE_POSE, ...EMO.listen, ...arm('l', 'cross'), ...arm('r', 'cross'), gaze: 'auto'},
};

export const buildKeys = (): Record<CastId, Key[]> => {
	const l01 = L('l01'), l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07');
	const l08 = L('l08'), l09 = L('l09'), l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l13 = L('l13'), l14 = L('l14');

	const sacha: Key[] = [
		// l01 hook to camera; glance at Nino on "risquer", eyebrow on "savoir"
		set(l01.start - 0.1, {tilt: -2}),
		gaze(W('l01', 'risquer') - 0.1, 'nino'),
		arms(W('l01', 'risquer') - 0.15, 'l', 'open'),
		gaze(W('l01', 'savoir') - 0.15, 'cam'),
		emo(W('l01', 'savoir') - 0.1, 'sceptic'),
		arms(l01.end + 0.1, 'l', 'desk'),
		// l02-l04 listens, amused
		gaze(l02.start, 'nino'),
		set(l02.start, {turn: -0.45, tilt: 3}, 0.3),
		emo(l02.start + 0.3, 'smug'),
		gaze(l03.start, 'bertrand'),
		set(l03.start, {turn: 0.4}, 0.3),
		gaze(l04.start, 'nino'),
		set(l04.start, {turn: -0.45}, 0.3),
		emo(l04.start + 0.3, 'happy'),
		// l05 explains, open palm
		gaze(l05.start - 0.1, 'cam'),
		set(l05.start - 0.1, {turn: 0, tilt: 0}, 0.25),
		emo(l05.start, 'neutral'),
		arms(W('l05', 'euro') - 0.15, 'r', 'open'),
		// l06 taps the panel, stern on the risk
		arms(l06.start, 'r', 'tap'),
		gaze(l06.start, 'down'),
		gaze(W('l06', 'fait') - 0.1, 'nino'),
		set(W('l06', 'fait') - 0.1, {turn: -0.35}, 0.25),
		emo(W('l06', 'fait'), 'stern'),
		arms(l06.end, 'r', 'desk'),
		// l07 Nino panics: calm look
		emo(l07.start + 0.2, 'listen'),
		// l08 the rule: one finger, to camera
		gaze(l08.start - 0.15, 'cam'),
		set(l08.start - 0.15, {turn: 0, tilt: -3}, 0.25),
		emo(l08.start - 0.1, 'stern'),
		arms(W('l08', 'règle') - 0.15, 'l', 'count1'),
		// l09 the calculation: taps the panel, smiles on the result
		arms(l09.start, 'l', 'desk'),
		arms(l09.start + 0.05, 'r', 'tap'),
		gaze(l09.start, 'down'),
		emo(l09.start, 'neutral'),
		gaze(W('l09', 'lot') - 0.3, 'cam'),
		emo(W('l09', 'lot') - 0.2, 'happy'),
		arms(l09.end, 'r', 'desk'),
		// l10 Bertrand asks
		gaze(l10.start, 'bertrand'),
		set(l10.start, {turn: 0.4, tilt: 2}, 0.3),
		emo(l10.start + 0.2, 'listen'),
		// l11 answers him, counts two fingers
		arms(W('l11', 'alors') - 0.15, 'l', 'count2'),
		emo(W('l11', 'alors'), 'proud'),
		gaze(W('l11', 'reste') - 0.1, 'cam'),
		set(W('l11', 'reste') - 0.1, {turn: 0, tilt: 0}, 0.25),
		arms(l11.end, 'l', 'desk'),
		// l12 hands flat: non-negotiable
		emo(l12.start, 'stern'),
		...both(W('l12', 'taille') - 0.15, 'deskFlat'),
		set(W('l12', 'jamais') - 0.05, {headY: 7}, 0.12, E.snap),
		set(W('l12', 'jamais') + 0.12, {headY: 0}, 0.25),
		// l13 Bertrand gets it: Sacha nods
		...both(l13.start, 'desk'),
		gaze(l13.start, 'bertrand'),
		set(l13.start, {turn: 0.4}, 0.3),
		emo(l13.start + 0.2, 'happy'),
		set(W('l13', 'calcule'), {headY: 6}, 0.12, E.snap),
		set(W('l13', 'calcule') + 0.15, {headY: 0}, 0.25),
		// l14 Nino and his round numbers: deadpan, eyes closed
		gaze(l14.start, 'nino'),
		set(l14.start, {turn: -0.45}, 0.3),
		emo(W('l14', 'rond'), 'deadpan'),
		set(W('l14', 'rond'), {eOpen: 0.12, tilt: -4}, 0.35),
		...mentorCTA(),
	];

	const nino: Key[] = [
		gaze(0, 'phone'),
		// l01 named: looks up, unaware
		gaze(W('l01', 'risquer'), 'sacha'),
		set(W('l01', 'risquer'), {turn: 0.4}, 0.3),
		emo(W('l01', 'savoir'), 'listen'),
		// l02 brags, phone up, to camera
		gaze(l02.start - 0.1, 'cam'),
		set(l02.start - 0.1, {turn: 0, tilt: -5, headY: -4}, 0.25),
		arms(l02.start - 0.1, 'r', 'phoneUp'),
		emo(l02.start, 'proud'),
		arms(W('l02', 'rond') - 0.15, 'l', 'thumb'),
		// l03 Bertrand asks: looks at him
		gaze(l03.start, 'bertrand'),
		arms(l03.start + 0.2, 'l', 'desk'),
		set(l03.start, {tilt: 0, headY: 0, turn: 0.4}, 0.3),
		// l04 "Euh…" shrug, unsure
		emo(l04.start - 0.1, 'tense'),
		arms(l04.start, 'l', 'shrug'),
		arms(l04.start + 0.05, 'r', 'phone'),
		gaze(W('l04', 'ben') + 0.3, 'cam'),
		arms(l04.end + 0.3, 'l', 'desk'),
		// l05-l06 listens, gets worried
		gaze(l05.start, 'sacha'),
		set(l05.start, {turn: 0.4}, 0.3),
		emo(l05.start + 0.2, 'listen'),
		emo(W('l06', 'risque'), 'worried'),
		// l07 shock: 10 % of the account
		emo(l07.start - 0.1, 'shock', 0.15),
		gaze(l07.start, 'cam'),
		set(l07.start, {turn: 0, headY: 6, sweat: 1}, 0.3),
		arms(W('l07', 'mais') - 0.1, 'l', 'head'),
		// l08-l13 calms down, listens
		arms(l08.start + 0.3, 'l', 'desk'),
		gaze(l08.start + 0.3, 'sacha'),
		set(l08.start + 0.3, {turn: 0.4, headY: 0}, 0.4),
		emo(l08.start + 0.3, 'listen'),
		set(l09.start, {sweat: 0}, 0.6),
		emo(W('l09', 'lot'), 'happy'),
		// l14 proud of his "round" number, to camera
		gaze(l14.start - 0.1, 'cam'),
		set(l14.start - 0.1, {turn: 0, tilt: -4}, 0.25),
		emo(l14.start - 0.1, 'proud'),
		arms(W('l14', 'rond') - 0.2, 'l', 'thumb'),
		...sideCTA(),
	];

	const bertrand: Key[] = [
		gaze(0, 'sacha'),
		emo(W('l01', 'savoir'), 'smug'),
		// l02 Nino brags: amused
		gaze(l02.start + 0.1, 'nino'),
		set(l02.start + 0.1, {turn: -0.5}, 0.3),
		// l03 asks, eyebrow up, hand on chin
		emo(l03.start - 0.1, 'sceptic'),
		arms(l03.start - 0.05, 'r', 'chin'),
		arms(l03.end + 0.3, 'r', 'cross'),
		// l04 smug at the answer
		emo(W('l04', 'ben') + 0.2, 'smug'),
		// l05-l09 watches Sacha
		gaze(l05.start, 'sacha'),
		set(l05.start, {turn: -0.35}, 0.3),
		emo(l05.start + 0.2, 'listen'),
		emo(l07.start + 0.1, 'happy'),
		emo(l08.start + 0.2, 'listen'),
		// l10 asks, points at the panel
		emo(l10.start - 0.1, 'sceptic'),
		arms(l10.start - 0.05, 'r', 'point'),
		arms(l10.end + 0.3, 'r', 'cross'),
		// l13 sums it up, to camera, finger
		gaze(l13.start - 0.1, 'cam'),
		set(l13.start - 0.1, {turn: 0, tilt: -3}, 0.25),
		emo(l13.start, 'proud'),
		arms(W('l13', 'choisit') - 0.15, 'r', 'point'),
		arms(l13.end + 0.2, 'r', 'cross'),
		// l14 facepalm at Nino
		gaze(l14.start, 'nino'),
		set(l14.start, {turn: -0.5}, 0.3),
		arms(W('l14', 'rond') - 0.1, 'r', 'head'),
		emo(W('l14', 'rond'), 'deadpan'),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
