// Episode 002 — le ratio risque/rendement. Acting keys anchored on the spoken words.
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
	const l01 = L('l01'), l02 = L('l02'), l03 = L('l03'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07');
	const l08 = L('l08'), l09 = L('l09'), l10 = L('l10'), l12 = L('l12'), l13 = L('l13'), l14 = L('l14');

	const sacha: Key[] = [
		// l01 hook, to camera: hand up on "sept", eyebrow on "perdre"
		set(l01.start - 0.1, {tilt: -2}),
		arms(W('l01', 'sept') - 0.15, 'r', 'open'),
		emo(W('l01', 'perdre') - 0.1, 'sceptic'),
		arms(l01.end + 0.1, 'r', 'desk'),
		// l02 Nino brags: Sacha turns to him, amused
		gaze(l02.start, 'nino'),
		set(l02.start, {turn: -0.45, tilt: 3}, 0.3),
		emo(l02.start + 0.3, 'smug'),
		// l03 "Montre-moi": open hand toward Nino
		arms(l03.start - 0.1, 'l', 'open'),
		emo(l03.start, 'listen'),
		arms(l03.end + 0.4, 'l', 'desk'),
		// l04 looks at the phone, then the panel
		gaze(W('l04', '20') - 0.2, 'down'),
		// l05-l06 the maths, finger down on the panel then hands flat
		gaze(l05.start - 0.1, 'cam'),
		set(l05.start - 0.1, {turn: 0, tilt: 0}, 0.25),
		arms(W('l05', 'gagnes') - 0.15, 'r', 'tap'),
		emo(l05.start, 'neutral'),
		arms(l06.start - 0.1, 'r', 'desk'),
		emo(l06.start, 'stern'),
		...both(W('l06', 'trois') - 0.1, 'deskFlat'),
		set(W('l06', '300'), {headY: 6}, 0.12, E.snap),
		set(W('l06', '300') + 0.15, {headY: 0}, 0.25),
		// l07 Nino panics: Sacha looks at him, calm
		gaze(l07.start, 'nino'),
		emo(l07.start + 0.2, 'listen'),
		// l08 Bertrand's joke: glance at Bertrand, small smile
		gaze(l08.start, 'bertrand'),
		emo(l08.start + 0.3, 'happy'),
		...both(l08.start, 'desk'),
		// l09 the rule: one finger, to camera
		gaze(l09.start - 0.15, 'cam'),
		set(l09.start - 0.15, {turn: 0, tilt: -3}, 0.25),
		emo(l09.start - 0.1, 'stern'),
		arms(W('l09', 'règle') - 0.15, 'l', 'count1'),
		arms(W('l09', 'deux') - 0.15, 'l', 'count2', 0.2),
		// l10 open palm on the numbers
		arms(l10.start, 'l', 'desk'),
		arms(W('l10', '200') - 0.2, 'r', 'open'),
		emo(l10.start, 'proud'),
		// l11 four out of ten: counts, smiles
		arms(W('l11', 'quatre') - 0.15, 'r', 'desk'),
		gaze(W('l11', 'quatre') - 0.15, 'down'),
		gaze(W('l11', 'finis') - 0.1, 'cam'),
		emo(W('l11', 'finis'), 'happy'),
		// l12 Bertrand asks
		gaze(l12.start, 'bertrand'),
		set(l12.start, {turn: 0.4, tilt: 2}, 0.3),
		emo(l12.start + 0.2, 'listen'),
		// l13 "Exactement." nod, hands flat on "raison"
		set(W('l13', 'exactement') - 0.05, {headY: 7}, 0.12, E.snap),
		set(W('l13', 'exactement') + 0.12, {headY: 0}, 0.25),
		gaze(W('l13', 'compte') - 0.1, 'cam'),
		set(W('l13', 'compte') - 0.1, {turn: 0, tilt: 0}, 0.3),
		emo(W('l13', 'compte'), 'proud'),
		...both(W('l13', 'raison') - 0.15, 'deskFlat'),
		// l14 Nino gets it wrong: Sacha closes his eyes, deadpan
		...both(l14.start, 'desk'),
		gaze(l14.start, 'nino'),
		emo(W('l14', 'deux'), 'deadpan'),
		set(W('l14', 'deux'), {eOpen: 0.12, tilt: -4}, 0.35),
		...mentorCTA(),
	];

	const nino: Key[] = [
		gaze(0, 'sacha'),
		// l02 brags, phone up
		gaze(l02.start, 'cam'),
		arms(l02.start - 0.1, 'r', 'phoneUp'),
		set(l02.start, {tilt: -5, headY: -4}, 0.25),
		emo(l02.start, 'proud'),
		// l03-l04 shows the trade to Sacha, thumb on "Facile"
		gaze(l03.start + 0.3, 'sacha'),
		set(l03.start + 0.3, {tilt: 0, headY: 0, turn: 0.4}, 0.3),
		arms(W('l04', 'facile') - 0.15, 'l', 'thumb'),
		emo(W('l04', 'facile'), 'happy'),
		// l05 happy with his wins, l06 the smile drops
		arms(l05.start + 0.2, 'l', 'desk'),
		arms(l05.start + 0.1, 'r', 'phone'),
		gaze(l05.start, 'sacha'),
		emo(W('l06', 'perds'), 'worried'),
		set(W('l06', 'perds'), {turn: 0.2}, 0.3),
		// l07 "Attends…" freezes, then panics
		emo(l07.start - 0.1, 'shock', 0.15),
		gaze(l07.start, 'phone'),
		set(l07.start, {headY: 6, sweat: 1}, 0.3),
		gaze(W('l07', 'perds') - 0.1, 'sacha'),
		emo(W('l07', 'perds'), 'tense'),
		// l08 Bertrand teases him
		gaze(l08.start + 0.1, 'bertrand'),
		emo(l08.start + 0.4, 'sad'),
		set(l08.start + 0.4, {sweat: 0, headY: 0}, 0.6),
		// l09-l13 listens
		gaze(l09.start, 'sacha'),
		emo(l09.start + 0.2, 'listen'),
		set(l09.start, {turn: 0.4}, 0.3),
		// l14 proud, thumb up, to camera
		gaze(l14.start - 0.1, 'cam'),
		set(l14.start - 0.1, {turn: 0, tilt: -4}, 0.25),
		emo(l14.start - 0.1, 'proud'),
		arms(W('l14', 'raison') - 0.2, 'l', 'thumb'),
		...sideCTA(),
	];

	const bertrand: Key[] = [
		gaze(0, 'sacha'),
		// l02-l07 watches, amused
		emo(l02.start + 0.3, 'smug'),
		emo(l07.start + 0.2, 'happy'),
		// l08 the joke: turns to Nino, hand on chin
		gaze(l08.start - 0.1, 'nino'),
		set(l08.start - 0.1, {turn: -0.5, tilt: -3}, 0.3),
		arms(l08.start - 0.05, 'r', 'chin'),
		emo(l08.start, 'smug'),
		arms(l08.end + 0.3, 'r', 'cross'),
		set(l08.end + 0.3, {turn: 0, tilt: 0}, 0.3),
		// l12 asks, eyebrow up, finger
		emo(l12.start - 0.1, 'sceptic'),
		gaze(l12.start, 'sacha'),
		set(l12.start, {turn: -0.35}, 0.25),
		arms(l12.start, 'r', 'point'),
		arms(l12.end + 0.2, 'r', 'cross'),
		emo(l13.start + 0.4, 'listen'),
		// l14 facepalm at Nino's answer
		gaze(W('l14', 'deux') - 0.1, 'nino'),
		arms(W('l14', 'souvent') - 0.1, 'r', 'head'),
		emo(W('l14', 'souvent'), 'deadpan'),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
