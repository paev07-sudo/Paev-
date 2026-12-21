// Episode 003 — le levier expliqué simplement. Acting keys anchored on the spoken words.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {theme} from '../theme';
import {MENTOR_BASE, arms, both, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';

const E = theme.ease;

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.listen, ...arm('r', 'phone'), gaze: 'auto'},
	sacha: MENTOR_BASE,
	bertrand: {...BASE_POSE, ...EMO.proud, ...arm('l', 'cross'), ...arm('r', 'cross'), gaze: 'auto'},
};

export const buildKeys = (): Record<CastId, Key[]> => {
	const l01 = L('l01'), l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07');
	const l08 = L('l08'), l09 = L('l09'), l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l14 = L('l14');

	const sacha: Key[] = [
		// l01 hook, to camera; on "Bertrand" a glance and an open hand toward him
		set(l01.start - 0.1, {tilt: -2}),
		emo(l01.start, 'sceptic'),
		gaze(W('l01', 'bertrand') - 0.1, 'bertrand'),
		arms(W('l01', 'bertrand') - 0.15, 'r', 'open'),
		gaze(W('l01', 'jouer') - 0.05, 'cam'),
		arms(l01.end + 0.1, 'r', 'desk'),
		// l02-l03 the boasts: looks at each, eyebrow up
		gaze(l02.start, 'bertrand'),
		set(l02.start, {turn: 0.4, tilt: 3}, 0.3),
		emo(l02.start + 0.4, 'smug'),
		gaze(l03.start, 'nino'),
		set(l03.start, {turn: -0.45, tilt: 3}, 0.3),
		// l04 "baisse de 1 %": one finger, to camera
		gaze(l04.start - 0.15, 'cam'),
		set(l04.start - 0.15, {turn: 0, tilt: 0}, 0.25),
		emo(l04.start, 'neutral'),
		arms(W('l04', 'baisse') - 0.15, 'l', 'count1'),
		set(W('l04', 'seul') - 0.05, {headY: 6}, 0.12, E.snap),
		set(W('l04', 'seul') + 0.12, {headY: 0}, 0.25),
		// l05 the maths, finger on the panel
		arms(l05.start - 0.1, 'l', 'desk'),
		arms(l05.start, 'r', 'tap'),
		gaze(l05.start, 'down'),
		emo(W('l05', 'fait'), 'stern'),
		// l06 Bertrand panics: Sacha looks at him, calm
		arms(l06.start, 'r', 'desk'),
		gaze(l06.start, 'bertrand'),
		set(l06.start, {turn: 0.4}, 0.3),
		emo(l06.start + 0.2, 'listen'),
		// l07 "Voilà." hands flat, non-negotiable
		gaze(l07.start - 0.1, 'cam'),
		set(l07.start - 0.1, {turn: 0, tilt: 0}, 0.25),
		emo(l07.start, 'stern'),
		...both(W('l07', 'multiplie') - 0.15, 'deskFlat'),
		set(W('l07', 'pertes') - 0.05, {headY: 6}, 0.12, E.snap),
		set(W('l07', 'pertes') + 0.12, {headY: 0}, 0.25),
		// l08 Nino asks
		...both(l08.start, 'desk'),
		gaze(l08.start, 'nino'),
		set(l08.start, {turn: -0.45, tilt: 2}, 0.3),
		emo(l08.start + 0.2, 'listen'),
		// l09 "Non." the rule: one finger
		set(l09.start - 0.1, {turn: 0, tilt: -3}, 0.25),
		gaze(l09.start - 0.1, 'cam'),
		emo(l09.start, 'proud'),
		arms(W('l09', 'compte') - 0.15, 'l', 'count1'),
		// l10-l11 the numbers: open palm, then tap the panel
		arms(l10.start, 'l', 'desk'),
		arms(W('l10', 'risques') - 0.15, 'r', 'open'),
		emo(l10.start, 'neutral'),
		arms(l11.start, 'r', 'tap'),
		gaze(l11.start, 'down'),
		gaze(W('l11', 'position') - 0.1, 'cam'),
		emo(W('l11', 'position'), 'happy'),
		arms(l11.end, 'r', 'desk'),
		// l12 Bertrand gets it
		gaze(l12.start, 'bertrand'),
		set(l12.start, {turn: 0.4, tilt: 2}, 0.3),
		emo(l12.start + 0.2, 'happy'),
		// l13 "Exactement." nod, hands flat on "levier"
		set(W('l13', 'exactement') - 0.05, {headY: 7}, 0.12, E.snap),
		set(W('l13', 'exactement') + 0.12, {headY: 0}, 0.25),
		gaze(W('l13', 'calcule') - 0.1, 'cam'),
		set(W('l13', 'calcule') - 0.1, {turn: 0, tilt: 0}, 0.3),
		emo(W('l13', 'calcule'), 'proud'),
		...both(W('l13', 'levier') - 0.15, 'deskFlat'),
		// l14 Nino gets it wrong: deadpan, eyes closed
		...both(l14.start, 'desk'),
		gaze(l14.start, 'nino'),
		emo(W('l14', 'levier'), 'deadpan'),
		set(W('l14', 'levier'), {eOpen: 0.12, tilt: -4}, 0.35),
		...mentorCTA(),
	];

	const bertrand: Key[] = [
		gaze(0, 'sacha'),
		// l01 named: smug
		emo(W('l01', 'bertrand'), 'smug'),
		// l02 brags, to camera, finger up
		gaze(l02.start - 0.1, 'cam'),
		set(l02.start - 0.1, {tilt: -5, headY: -4}, 0.25),
		arms(l02.start - 0.05, 'r', 'point'),
		emo(l02.start, 'proud'),
		arms(l02.end + 0.2, 'r', 'cross'),
		set(l02.end + 0.2, {tilt: 0, headY: 0}, 0.3),
		// l03 approves Nino
		gaze(l03.start, 'nino'),
		set(l03.start, {turn: -0.5}, 0.3),
		emo(l03.start + 0.2, 'happy'),
		// l04-l05 the drop: smile fades
		gaze(l04.start, 'sacha'),
		set(l04.start, {turn: -0.35}, 0.3),
		emo(W('l04', 'seul'), 'listen'),
		emo(W('l05', 'fait'), 'worried'),
		// l06 shock, hands on head
		emo(l06.start - 0.1, 'shock', 0.15),
		arms(l06.start - 0.05, 'l', 'head'),
		arms(l06.start, 'r', 'head'),
		set(l06.start, {headY: 6, sweat: 1, turn: 0}, 0.3),
		gaze(l06.start, 'cam'),
		// l07 slumps, listening
		...both(l07.start + 0.3, 'desk'),
		emo(l07.start + 0.3, 'sad'),
		gaze(l07.start + 0.3, 'sacha'),
		set(l07.start + 0.3, {turn: -0.35, sweat: 0.5}, 0.5),
		// l10-l11 calms down
		emo(l10.start, 'listen'),
		set(l10.start, {sweat: 0, headY: 0}, 0.6),
		// l12 surprise, then relief: open hands
		emo(l12.start - 0.1, 'shock', 0.15),
		arms(l12.start, 'r', 'open'),
		emo(W('l12', 'besoin'), 'happy'),
		arms(l12.end + 0.2, 'r', 'cross'),
		// l14 facepalm at Nino's answer
		gaze(W('l14', 'levier') - 0.1, 'nino'),
		arms(W('l14', '99') - 0.2, 'r', 'head'),
		emo(W('l14', '99'), 'deadpan'),
		...sideCTA(),
	];

	const nino: Key[] = [
		gaze(0, 'sacha'),
		// l02 impressed by Bertrand
		gaze(l02.start + 0.2, 'bertrand'),
		set(l02.start + 0.2, {turn: 0.4}, 0.3),
		emo(l02.start + 0.4, 'happy'),
		// l03 "Moi aussi": phone up, to camera
		gaze(l03.start - 0.1, 'cam'),
		set(l03.start - 0.1, {turn: 0, tilt: -5, headY: -4}, 0.25),
		arms(l03.start - 0.1, 'r', 'phoneUp'),
		emo(l03.start, 'proud'),
		// l04-l06 watches the drop, worried
		arms(l04.start + 0.2, 'r', 'phone'),
		set(l04.start + 0.2, {tilt: 0, headY: 0, turn: 0.4}, 0.3),
		gaze(l04.start + 0.2, 'sacha'),
		emo(W('l05', 'fait'), 'tense'),
		gaze(l06.start, 'bertrand'),
		emo(l06.start + 0.1, 'shock'),
		// l08 asks, worried, phone down
		gaze(l08.start - 0.1, 'sacha'),
		emo(l08.start - 0.1, 'worried'),
		arms(l08.start, 'l', 'shrug'),
		arms(l08.end + 0.3, 'l', 'desk'),
		// l09-l13 listens
		emo(l09.start + 0.3, 'listen'),
		// l14 proud, thumb up, to camera
		gaze(l14.start - 0.1, 'cam'),
		set(l14.start - 0.1, {turn: 0, tilt: -4}, 0.25),
		emo(l14.start - 0.1, 'proud'),
		arms(W('l14', '99') - 0.2, 'l', 'thumb'),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
