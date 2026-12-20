import {BASE_POSE, EMO, Emo, arm, ArmPose} from './rig/Character';
import {Key, Pose} from './rig/anim';
import {L, W, VOICE_END} from './data/time';
import {CastId} from './rig/cast';
import {theme} from './theme';

// One action per beat: anticipate, act fast, hold (stickman-video acting rules).
// `gaze`: auto (looks at whoever speaks) | cam | nino | sacha | bertrand | phone | down
const E = theme.ease;
const emo = (t: number, e: Emo, d = 0.3): Key => ({t, d, ease: E.inOut, set: {...EMO[e]}});
const arms = (t: number, side: 'l' | 'r', p: ArmPose, d = 0.28): Key => ({t, d, ease: E.back, at: 0.4, set: arm(side, p)});
const both = (t: number, p: ArmPose, d = 0.3): Key[] => [arms(t, 'l', p, d), arms(t + 0.07, 'r', p, d)];
const set = (t: number, s: Pose, d = 0.25, ease = E.inOut): Key => ({t, d, ease, set: s});
const gaze = (t: number, g: string): Key => ({t, d: 0.01, set: {gaze: g}});

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.proud, ...arm('r', 'phone'), gaze: 'phone'},
	sacha: {...BASE_POSE, ...EMO.listen, gaze: 'cam'},
	bertrand: {...BASE_POSE, ...EMO.smug, gaze: 'auto'},
};

export const buildKeys = (): Record<CastId, Key[]> => {
	const l01 = L('l01'), l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07');
	const l08 = L('l08'), l09 = L('l09'), l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l13 = L('l13'), l14 = L('l14'), l15 = L('l15'), l16 = L('l16');

	const sacha: Key[] = [
		// l01 "Trois erreurs..." three fingers up, to camera
		arms(l01.start - 0.15, 'l', 'count3'),
		set(l01.start, {tilt: -2}),
		// l02 "Et vous deux" looks at Nino, then Bertrand, hand comes down
		gaze(W('l02', 'vous') - 0.1, 'nino'),
		set(W('l02', 'vous') - 0.1, {turn: -0.5, tilt: 3}, 0.2),
		arms(W('l02', 'vous'), 'l', 'desk'),
		gaze(W('l02', 'deux') - 0.05, 'bertrand'),
		set(W('l02', 'deux') - 0.05, {turn: 0.5, tilt: -3}, 0.22),
		emo(W('l02', 'toutes'), 'sceptic'),
		gaze(l02.end + 0.1, 'auto'),
		set(l02.end + 0.1, {turn: 0, tilt: 0}),
		// l04 "Respirer ?" eyebrow, then a point at the chart below
		emo(l04.start - 0.1, 'sceptic', 0.2),
		set(l04.start - 0.1, {tilt: 6, turn: 0.35}, 0.25),
		gaze(l04.start - 0.1, 'bertrand'),
		arms(W('l04', 'tu') - 0.1, 'r', 'point'),
		gaze(W('l04', '800') - 0.2, 'down'),
		// l05 listens, unimpressed
		emo(l05.start, 'deadpan'),
		gaze(l05.start, 'bertrand'),
		arms(l05.start, 'r', 'desk'),
		set(l05.start, {tilt: 0}, 0.4),
		// l06 rule 1: finger up, then both hands flat on the desk
		emo(l06.start - 0.15, 'stern'),
		arms(l06.start - 0.15, 'r', 'point'),
		set(l06.start - 0.1, {turn: 0.25}),
		arms(W('l06', 'ensuite') - 0.1, 'r', 'deskFlat'),
		arms(W('l06', 'ensuite') - 0.05, 'l', 'deskFlat'),
		set(W('l06', 'touche'), {headY: 6}, 0.12, E.snap),
		set(W('l06', 'touche') + 0.15, {headY: 0}, 0.25),
		emo(l06.end + 0.2, 'listen'),
		both(l06.end + 0.3, 'desk')[0],
		both(l06.end + 0.3, 'desk')[1],
		// l07 Nino's story: she turns to him, sceptic
		gaze(l07.start, 'nino'),
		set(l07.start, {turn: -0.4}),
		emo(W('l07', 'doublé'), 'sceptic'),
		// l08 "Et alors ?"
		set(l08.start - 0.1, {tilt: -7}, 0.2, E.snap),
		// l09 reaction: eyes close slowly (told you)
		emo(l09.start + 0.3, 'deadpan', 0.4),
		set(l09.start + 0.3, {tilt: 0}),
		// l10 rule 2: hands flat, head shake on "jamais"
		emo(l10.start - 0.1, 'stern'),
		arms(l10.start - 0.1, 'l', 'deskFlat'),
		arms(l10.start, 'r', 'deskFlat'),
		set(W('l10', 'jamais'), {turn: -0.55}, 0.12),
		set(W('l10', 'jamais') + 0.14, {turn: -0.15}, 0.12),
		set(W('l10', 'jamais') + 0.28, {turn: -0.45}, 0.12),
		set(W('l10', 'jamais') + 0.42, {turn: -0.3}, 0.15),
		// l11 she watches Nino
		emo(l11.start + 0.2, 'sceptic'),
		both(l11.start, 'desk')[0],
		both(l11.start, 'desk')[1],
		// l12 "Non." palm up, then one finger on "1 %"
		emo(l12.start - 0.15, 'stern', 0.15),
		arms(l12.start - 0.2, 'l', 'stop', 0.18),
		set(l12.start - 0.15, {headY: -6}, 0.12, E.snap),
		set(l12.start + 0.1, {headY: 0}, 0.3),
		arms(W('l12', '1') - 0.15, 'l', 'count1'),
		// l13 the three rules, to camera, counting
		gaze(l12.end + 0.4, 'cam'),
		set(l12.end + 0.4, {turn: 0}),
		emo(l13.start, 'happy'),
		arms(W('l13', 'stop') - 0.1, 'l', 'count1', 0.2),
		arms(W('l13', '1') - 0.1, 'l', 'count2', 0.2),
		arms(W('l13', 'jamais') - 0.1, 'l', 'count3', 0.2),
		// l14-l15 eyebrow at Nino
		arms(l14.start + 0.2, 'l', 'desk'),
		gaze(l14.start, 'bertrand'),
		gaze(l15.start, 'nino'),
		emo(l15.start + 0.3, 'sceptic'),
		set(l15.start + 0.3, {tilt: 5, turn: -0.35}),
		// l16 CTA: to camera, smile, open hand, then points down at the card on "lien en bio"
		gaze(l16.start - 0.2, 'cam'),
		set(l16.start - 0.2, {turn: 0, tilt: -3}, 0.3),
		emo(l16.start - 0.15, 'happy'),
		arms(l16.start, 'r', 'open'),
		arms(W('l16', 'formation') - 0.1, 'r', 'desk'),
		arms(W('l16', 'lien') - 0.25, 'l', 'tap'),
		set(W('l16', 'lien') - 0.2, {headY: 4}, 0.2),
		gaze(W('l16', 'lien') - 0.2, 'down'),
		gaze(W('l16', 'bio') + 0.3, 'cam'),
		set(W('l16', 'bio') + 0.3, {headY: 0, tilt: 3}, 0.3),
		arms(VOICE_END + 0.3, 'l', 'thumb'),
		emo(VOICE_END + 0.3, 'proud'),
	];

	const bertrand: Key[] = [
		gaze(0, 'sacha'),
		// l02 "vous deux": caught, arms cross
		emo(W('l02', 'deux'), 'sceptic'),
		...both(W('l02', 'deux') + 0.1, 'cross'),
		set(W('l02', 'deux'), {lean: -2, headY: -4}),
		// l03 "Moi, pas de stop" smug, open hand on "respirer"
		emo(l03.start - 0.1, 'smug'),
		gaze(l03.start, 'sacha'),
		arms(W('l03', 'respirer') - 0.2, 'r', 'open'),
		set(l03.start, {tilt: -4, turn: -0.3}),
		// l04 the smile drops
		emo(W('l04', '800'), 'tense', 0.3),
		set(W('l04', '800'), {sweat: 1, lean: 0}, 0.4),
		gaze(W('l04', '800') - 0.2, 'down'),
		arms(W('l04', '800'), 'r', 'desk'),
		// l05 "Il va remonter." thumb up, grimace
		gaze(l05.start, 'sacha'),
		arms(l05.start - 0.1, 'r', 'thumb'),
		set(l05.start, {tilt: 4}),
		// l06 rule 1: worried, arms uncross
		emo(l06.start + 0.2, 'worried'),
		arms(l06.start + 0.2, 'r', 'desk'),
		arms(l06.start + 0.35, 'l', 'desk'),
		set(l06.start + 0.2, {sweat: 0, tilt: 0}, 0.8),
		gaze(l06.start, 'sacha'),
		emo(l06.end + 0.3, 'listen'),
		gaze(l07.start, 'auto'),
		// l09 winces for Nino
		emo(l09.start + 0.2, 'tense'),
		emo(l10.start + 0.4, 'listen'),
		// l11 "tout le compte": shocked
		emo(W('l11', 'tout'), 'shock', 0.18),
		set(W('l11', 'tout'), {headY: -8, lean: 3}, 0.18, E.snap),
		emo(l12.start + 0.4, 'listen'),
		set(l12.start + 0.4, {headY: 0, lean: 0}),
		// l14 counts on his fingers, deadpan
		emo(l14.start - 0.2, 'deadpan'),
		gaze(l14.start - 0.2, 'cam'),
		arms(l14.start - 0.25, 'r', 'count3'),
		set(l14.start - 0.2, {turn: 0, tilt: 0}),
		gaze(l15.start + 0.1, 'nino'),
		arms(l15.start + 0.3, 'r', 'desk'),
		emo(l15.start + 0.3, 'sceptic'),
		gaze(l16.start, 'sacha'),
		emo(l16.start + 0.2, 'listen'),
		gaze(VOICE_END + 0.4, 'cam'),
		emo(VOICE_END + 0.4, 'happy'),
		arms(VOICE_END + 0.4, 'r', 'thumb'),
	];

	const nino: Key[] = [
		// l02 caught: looks up from the phone
		gaze(W('l02', 'vous') - 0.05, 'sacha'),
		emo(W('l02', 'vous'), 'shock', 0.16),
		emo(W('l02', 'toutes') + 0.2, 'tense'),
		arms(l02.end, 'r', 'desk'),
		gaze(l03.start, 'auto'),
		emo(l03.start + 0.3, 'listen'),
		// l06 nods at the rule
		set(W('l06', 'touche'), {headY: 8}, 0.14),
		set(W('l06', 'touche') + 0.16, {headY: 0}, 0.2),
		// l07 proud story, phone up on "doublé"
		emo(l07.start - 0.1, 'proud'),
		gaze(l07.start, 'sacha'),
		set(l07.start, {turn: 0.35, tilt: -3}),
		arms(W('l07', 'doublé') - 0.2, 'r', 'phoneUp'),
		set(W('l07', 'doublé'), {headY: -6}, 0.15, E.snap),
		set(W('l07', 'doublé') + 0.2, {headY: 0}, 0.3),
		// l09 "J'ai perdu le double." the smile collapses
		emo(l09.start - 0.05, 'shock', 0.14),
		gaze(l09.start - 0.05, 'cam'),
		set(l09.start - 0.05, {turn: 0, tilt: 0, lean: -3}, 0.14, E.snap),
		emo(W('l09', 'double'), 'sad', 0.4),
		arms(W('l09', 'double'), 'r', 'phone'),
		set(W('l09', 'double'), {sweat: 1}, 0.4),
		// l10 listens, ashamed
		gaze(l10.start, 'sacha'),
		set(l10.start + 0.5, {sweat: 0, lean: 0}, 1),
		// l11 "Dernier trade, je mets tout le compte." tap tap
		emo(l11.start - 0.1, 'proud'),
		gaze(l11.start, 'phone'),
		arms(W('l11', 'dernier') - 0.15, 'r', 'tap'),
		set(W('l11', 'tout'), {headY: 4}, 0.1),
		set(W('l11', 'tout') + 0.12, {headY: 0}, 0.1),
		set(W('l11', 'compte'), {headY: 4}, 0.1),
		set(W('l11', 'compte') + 0.12, {headY: 0}, 0.1),
		// l12 "Non." freezes
		emo(l12.start, 'shock', 0.12),
		gaze(l12.start, 'sacha'),
		arms(l12.start + 0.1, 'r', 'phone'),
		emo(l12.start + 0.6, 'worried'),
		emo(l13.start + 0.5, 'listen'),
		// l15 "J'en ai déjà cassé trois." shrug and sweat
		emo(l15.start - 0.1, 'tense'),
		gaze(l15.start, 'cam'),
		...both(l15.start - 0.05, 'shrug'),
		set(l15.start, {sweat: 1, tilt: -6, headY: -4}, 0.3),
		gaze(l16.start, 'sacha'),
		...both(l16.start + 0.2, 'desk'),
		set(l16.start + 0.2, {sweat: 0, tilt: 0, headY: 0}, 0.5),
		emo(W('l16', 'formation'), 'happy'),
		gaze(VOICE_END + 0.3, 'cam'),
	];

	return {sacha, bertrand, nino};
};
