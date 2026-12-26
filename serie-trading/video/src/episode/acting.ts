// Episode 012 — les unités de temps. Acting keys anchored on the spoken words. The bath, the curtain and the eye come from Extra.tsx.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {reach} from '../rig/reach';
import {theme} from '../theme';
import {MENTOR_BASE, arms, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';
import {B} from './beats';

const E = theme.ease;
// a hand near a point of the body frame, fingers to the ceiling (`wr` turns it), elbow low: the angles never jump by a turn
const at = (side: 'l' | 'r', x: number, y: number, hand: string, wr = 0): Pose => {
	const p = reach(side, x, y, -1), k = p.el < 90 ? 360 : 0;
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el + k, [side + 'Wr']: p.up + k + wr, [side + 'Hand']: hand};
};

// his chin on his fist: the elbow low, the head comes down to the hand
const chin: Pose = (() => {
	const p = reach('r', 64, 178, 1);
	return {rSh: p.sh, rEl: p.el, rWr: p.up, rHand: 'fist'};
})();

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.happy, ...at('l', -196, 78, 'shaka', -14), ...arm('r', 'desk'), gaze: 'cam', turn: 0, mouth: ''},
	sacha: {...MENTOR_BASE, gaze: 'nino', turn: -0.3},
	bertrand: {...BASE_POSE, ...EMO.happy, eOpen: 0.04, ...at('r', 134, 96, 'fist'), ...arm('l', 'desk'), gaze: 'cam', turn: 0, mouth: ''},
};

// A pose that changes on a cut must be complete on the first image of the new shot, and invisible on the last one of the old.
const on = (cut: number) => Math.ceil(cut * 30 - 1e-6) / 30 - 0.015;
const desk = (cut: number): Key[] => [arms(on(cut), 'l', 'desk', 0.01), arms(on(cut), 'r', 'desk', 0.01)];
const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];

export const buildKeys = (): Record<CastId, Key[]> => {
	const l01 = L('l01'), l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l08 = L('l08'), l11 = L('l11'), l14 = L('l14');
	const wait = l11.start - 0.06; // the cut on Nino

	const nino: Key[] = [
		// l01 he surfs
		emo(0, 'happy', 0.01),
		gaze(W('l01', 'nasdaq') - 0.04, 'down'), // his eyes show where to look
		gaze(W('l01', 'regarde') + 0.16, 'cam'),
		set(W('l01', 'regarde') - 0.02, {headY: -6}, 0.16, E.back),
		emo(W('l01', 'regarde') + 0.04, 'proud', 0.18),
		set(W('l01', 'surfe') - 0.14, {...at('l', -204, 40, 'shaka', -20), headY: -3}, 0.2, E.back),
		// the wide shot: his sea is a piece of cloth
		set(on(B.zoom), {...at('l', -152, 92, 'open', -12), ...at('r', 150, 158, 'open', 14), headY: 0}, 0.01),
		emo(on(B.zoom), 'happy', 0.01),
		emo(B.land - 0.62, 'neutral', 0.2),
		gaze(B.land - 0.62, 'cam'),
		set(B.land - 0.5, {lookX: 0.6, turn: 0.2}, 0.18),
		emo(B.land - 0.2, 'shock', 0.16),
		// l04 he touches it
		gaze(on(B.what), 'cam'),
		emo(on(B.what), 'shock', 0.01),
		set(on(B.what), {...at('l', -190, 30, 'point', -22), ...arm('r', 'desk'), turn: -0.55, lookX: -0.95, lookY: -0.2, tilt: -5, headY: 0}, 0.01),
		set(B.what + 0.24, {...at('l', -201, 24, 'point', -26)}, 0.09, E.snap),
		set(B.what + 0.36, {...at('l', -188, 31, 'point', -20)}, 0.14),
		set(W('l04', 'mais') - 0.12, {turn: 0, lookX: 0, lookY: 0, tilt: 4, headY: -3}, 0.18),
		emo(W('l04', 'mais') - 0.1, 'worried', 0.16),
		arms(W('l04', 'mais') - 0.04, 'l', 'desk', 0.24),
		set(W('l04', 'déjà') - 0.14, at('r', 152, 160, 'open', 22), 0.22, E.back),
		...nod(W('l04', 'acheté') - 0.02, 8),
		set(l04.end, {tilt: -2}, 0.24),
		// l05, l06 he follows
		...desk(B.minute),
		gaze(on(B.minute), 'sacha'),
		set(on(B.minute), {turn: 0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.minute), 'listen', 0.01),
		// the bath empties: he goes down, his arms stay up
		gaze(on(B.empties), 'bertrand'),
		set(on(B.empties), {turn: 0.3, tilt: 0}, 0.01),
		emo(on(B.empties), 'worried', 0.01),
		gaze(B.drain - 0.02, 'cam'),
		emo(B.drain, 'shock', 0.12),
		set(B.drain - 0.02, {...at('l', -146, 88, 'open', -14), turn: 0, headY: -5}, 0.2, E.back),
		set(B.drain + 0.05, at('r', 130, -32, 'open', 6), 0.22, E.back), // like someone who drowns
		// l08 his money
		gaze(on(B.pipe), 'down'),
		emo(on(B.pipe), 'shock', 0.01),
		set(on(B.pipe), {...at('l', -128, 26, 'open', 26), ...arm('r', 'desk'), turn: 0, tilt: -4, headY: 5}, 0.01), // a hand on his head
		set(W('l08', 'dollars') - 0.1, {headY: -4, tilt: 3}, 0.16, E.back),
		gaze(l08.start + 0.1, 'cam'),
		gaze(W('l08', 'partis') - 0.12, 'down'),
		emo(W('l08', 'partis') - 0.1, 'sad', 0.18),
		set(W('l08', 'partis') - 0.1, {headY: 7, tilt: -5}, 0.2),
		set(W('l08', 'dans') - 0.08, {...at('l', -176, 128, 'open', 4)}, 0.24), // gone
		set(W('l08', 'tuyau') - 0.04, {tilt: 3}, 0.2),
		gaze(l08.end - 0.02, 'cam'),
		// l09 he listens
		...desk(B.big),
		gaze(on(B.big), 'sacha'),
		set(on(B.big), {turn: 0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.big), 'listen', 0.01),
		// l10 he waits, his chin in his hand
		set(on(B.small), {...chin, ...arm('l', 'desk'), tilt: 9, headY: 24, bodyY: 14, turn: 0.2, mouth: 'X'}, 0.01),
		gaze(on(B.small), 'sacha'),
		emo(on(B.small), 'listen', 0.01),
		gaze(B.dip, 'down'),
		emo(B.dip + 0.05, 'worried', 0.18),
		gaze(B.wait, 'cam'),
		emo(B.wait, 'deadpan', 0.2),
		set(B.wait + 0.3, {tilt: 10}, 0.3),
		// l11 it comes back
		gaze(on(wait), 'down'),
		emo(on(wait), 'listen', 0.01),
		set(on(wait), {...chin, tilt: 8, headY: 24, bodyY: 14, turn: 0, mouth: ''}, 0.01),
		set(W('l11', 'remplit') - 0.08, {headY: -4, tilt: 0, bodyY: 0}, 0.2, E.back),
		emo(W('l11', 'remplit') - 0.08, 'happy', 0.18),
		arms(W('l11', 'remplit') + 0.06, 'r', 'desk', 0.24),
		gaze(W('l11', 'voilà') - 0.1, 'cam'),
		emo(W('l11', 'voilà') - 0.1, 'proud', 0.16),
		gaze(B.press - 0.16, 'down'),
		set(B.press - 0.05, {headY: 8}, 0.1, E.snap), // he presses
		set(B.press + 0.1, {headY: -5}, 0.18, E.back),
		gaze(B.stand - 0.02, 'cam'),
		emo(B.stand - 0.04, 'happy', 0.14),
		set(B.stand - 0.06, {...at('l', -204, 44, 'shaka', -20), tilt: 5}, 0.2, E.back),
		// l12 he watches
		...desk(B.rule),
		gaze(on(B.rule), 'sacha'),
		set(on(B.rule), {turn: 0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.rule), 'listen', 0.01),
		// l13 once more
		gaze(on(B.once), 'cam'),
		emo(on(B.once), 'smug', 0.01),
		set(on(B.once), {...at('l', -176, 74, 'pinchOpen', -6), turn: 0, tilt: -4, headY: 3}, 0.01),
		set(W('l13', 'dézoome') - 0.06, {headY: -4, tilt: 4}, 0.18, E.back),
		set(W('l13', 'encore') + 0.12, {lHand: 'pinch'}, 0.01),
		emo(W('l13', 'encore') - 0.05, 'happy', 0.16),
		// the soup: somebody speaks up there
		arms(B.again + 0.34, 'l', 'desk', 0.3),
		gaze(B.again + 0.35, 'bertrand'),
		set(B.again + 0.35, {turn: 0.2, tilt: 0, headY: 0}, 0.2),
		emo(B.again + 0.5, 'listen', 0.2),
		gaze(l14.start + 0.12, 'cam'),
		set(l14.start + 0.12, {lookY: -0.95, headY: -6, turn: 0, mouth: 'X'}, 0.16),
		emo(l14.start + 0.12, 'shock', 0.12),
		set(B.lift, {...at('l', -128, 118, 'open', 0)}, 0.16, E.back),
		set(B.lift + 0.5, {lookY: -0.3, lookX: 0.95, turn: 0.45, headY: 0}, 0.2),
		// behind his desk, eyes on the window
		set(on(B.stare), {lookY: 0, lookX: 0, mouth: 'X'}, 0.01),
		gaze(on(B.stare), 'bertrand'),
		set(L('cta').start - 0.12, {mouth: '', lookX: 0, lookY: 0}, 0.01),
		...sideCTA(),
	];

	const sacha: Key[] = [
		// l02 one tiny step back
		gaze(0, 'nino'),
		emo(on(B.zoom), 'sceptic', 0.01),
		set(on(B.zoom), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		...nod(l02.start + 0.1, 5),
		gaze(W('l02', 'dézoome') - 0.06, 'cam'),
		set(W('l02', 'dézoome') - 0.08, {turn: 0, tilt: -4}, 0.2),
		set(W('l02', 'dézoome') - 0.16, at('r', 170, 104, 'pinchOpen', 4), 0.24, E.back),
		set(W('l02', 'petit') - 0.04, {rHand: 'pinch'}, 0.01),
		set(W('l02', 'petit') - 0.06, {headY: 4, tilt: 3}, 0.14, E.snap),
		emo(W('l02', 'petit') - 0.04, 'smug', 0.18),
		set(W('l02', 'petit') + 0.2, {headY: 0}, 0.24),
		// the reveal: he knew
		arms(B.out + 0.2, 'r', 'desk', 0.3),
		gaze(B.land - 0.5, 'bertrand'),
		set(B.land - 0.5, {turn: 0.35, tilt: 0}, 0.2),
		// l05 one minute: small
		...desk(B.minute),
		gaze(on(B.minute), 'cam'),
		set(on(B.minute), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.minute), 'neutral', 0.01),
		set(W('l05', 'une') - 0.24, at('r', 176, 142, 'pinch', 4), 0.24, E.back),
		...nod(W('l05', 'minute') - 0.02, 5),
		set(W('l05', 'minute') - 0.02, {tilt: 4}, 0.2),
		gaze(W('l05', 'vois') - 0.1, 'down'),
		set(W('l05', 'vois') - 0.06, at('r', 158, 196, 'flat', -76), 0.22), // the hand climbs a wave
		set(W('l05', 'vague') - 0.14, at('r', 192, 104, 'flat', -34), 0.26, E.back),
		gaze(W('l05', 'vague') + 0.02, 'cam'),
		emo(W('l05', 'vague') - 0.04, 'happy', 0.2),
		// l06 one hour: big
		gaze(on(B.hour), 'cam'),
		set(on(B.hour), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(B.hour), 'neutral', 0.01),
		...desk(B.hour),
		set(W('l06', 'une') - 0.22, at('r', 206, 118, 'open', 26), 0.24, E.back),
		set(W('l06', 'une') - 0.14, at('l', -178, 138, 'open', -26), 0.24, E.back),
		...nod(W('l06', 'heure') - 0.02, 6),
		gaze(W('l06', 'vois') - 0.06, 'down'),
		set(W('l06', 'vois') - 0.06, {tilt: 4}, 0.2),
		gaze(W('l06', 'bain') + 0.08, 'cam'),
		emo(W('l06', 'bain') - 0.04, 'sceptic', 0.18),
		// the drain: only his eyes move
		...desk(B.empties),
		gaze(on(B.empties), 'nino'),
		set(on(B.empties), {turn: -0.35, tilt: 0, headY: 0}, 0.01),
		gaze(B.drain + 0.42, 'bertrand'),
		set(B.drain + 0.42, {turn: 0.35}, 0.2),
		// l09 in big first
		gaze(on(B.big), 'cam'),
		set(on(B.big), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.big), 'neutral', 0.01),
		...desk(B.big),
		set(W('l09', 'grand') - 0.26, at('l', -206, 140, 'open', -30), 0.24, E.back),
		set(W('l09', 'grand') - 0.18, at('r', 212, 124, 'open', 30), 0.24, E.back),
		...nod(W('l09', 'grand') - 0.02, 6),
		arms(W('l09', 'bain') - 0.06, 'l', 'desk', 0.24),
		set(W('l09', 'bain') - 0.06, at('r', 178, 178, 'fist', 0), 0.2),
		set(B.up - 0.02, at('r', 182, 88, 'one', 0), 0.22, E.back), // up
		set(B.up, {tilt: -4, headY: -3}, 0.2),
		emo(B.up, 'happy', 0.18),
		set(B.down - 0.02, at('r', 196, 206, 'point', 176), 0.24, E.back), // or down
		set(B.down, {tilt: 4, headY: 3}, 0.2),
		emo(B.down, 'sceptic', 0.18),
		// l10 in small then
		gaze(on(B.small), 'cam'),
		set(on(B.small), {turn: 0, tilt: 0, headY: 0}, 0.01),
		emo(on(B.small), 'neutral', 0.01),
		...desk(B.small),
		set(W('l10', 'petit') - 0.24, at('r', 172, 116, 'pinch', 4), 0.22, E.back),
		...nod(W('l10', 'petit') - 0.02, 5),
		gaze(W('l10', 'tu') - 0.06, 'nino'),
		set(W('l10', 'tu') - 0.06, {turn: -0.3, tilt: -3}, 0.2),
		arms(W('l10', 'tu') - 0.1, 'r', 'desk', 0.22),
		set(W('l10', 'attends') - 0.18, at('l', -138, 150, 'open', 0), 0.2, E.snap), // wait
		...nod(W('l10', 'attends') - 0.02, 6),
		emo(W('l10', 'vague') - 0.08, 'happy', 0.18),
		...desk(wait),
		// l12 the rule
		gaze(on(B.rule), 'cam'),
		set(on(B.rule), {turn: 0, tilt: -3, headY: 0}, 0.01),
		emo(on(B.rule), 'neutral', 0.01),
		set(on(B.rule), {...at('l', -200, 122, 'open', -28), ...at('r', 206, 110, 'open', 28)}, 0.01),
		...nod(W('l12', 'grand') - 0.02, 7),
		arms(W('l12', 'clique') - 0.12, 'l', 'desk', 0.22),
		set(W('l12', 'clique') - 0.16, at('r', 168, 92, 'one', 0), 0.18, E.back),
		set(W('l12', 'clique') + 0.04, at('r', 164, 118, 'one', 0), 0.08, E.snap), // a click
		set(W('l12', 'clique') + 0.14, at('r', 168, 98, 'one', 0), 0.14),
		set(W('l12', 'petit') - 0.1, at('r', 170, 104, 'pinch', 4), 0.18, E.back),
		set(W('l12', 'petit') - 0.08, {tilt: 4}, 0.18),
		emo(W('l12', 'petit') - 0.06, 'happy', 0.18),
		// the soup: he looks up with the others, last
		...desk(B.again),
		gaze(on(B.again), 'nino'),
		set(on(B.again), {turn: -0.3, tilt: 0, headY: 0}, 0.01),
		emo(on(B.again), 'sceptic', 0.01),
		gaze(l14.start + 0.3, 'cam'),
		set(l14.start + 0.3, {turn: 0, lookY: -0.9, headY: -3}, 0.2),
		emo(l14.start + 0.34, 'neutral', 0.2),
		gaze(B.lift + 0.6, 'bertrand'),
		set(B.lift + 0.6, {lookY: -0.15, turn: 0.4, headY: 0}, 0.22),
		emo(B.lift + 0.66, 'smug', 0.2),
		set(on(B.stare), {lookY: 0, turn: 0, tilt: 0}, 0.01),
		...mentorCTA(),
	];

	const bertrand: Key[] = [
		// the reveal: he washes, his eyes shut
		set(on(B.zoom), {tilt: -4, headY: 2}, 0.01),
		set(B.out + 0.3, {...at('r', 136, 74, 'fist'), tilt: 5}, 0.26),
		set(B.out + 0.62, {...at('r', 130, 112, 'fist'), tilt: -5}, 0.26),
		set(B.land - 0.1, {...at('r', 136, 86, 'fist'), tilt: 3}, 0.24),
		// l03 one knocks first
		gaze(on(B.bath), 'nino'),
		emo(on(B.bath), 'stern', 0.01),
		set(on(B.bath), {...at('r', 152, 70, 'fist'), turn: -0.35, tilt: 0, headY: -3}, 0.01),
		set(B.knock - 0.02, at('r', 146, 136, 'fist', -12), 0.09, E.snap), // toc
		set(B.knock + 0.1, at('r', 152, 86, 'fist', 0), 0.1),
		set(B.knock + 0.22, at('r', 146, 136, 'fist', -12), 0.09, E.snap), // toc
		set(B.knock + 0.36, at('r', 152, 76, 'fist', 0), 0.18, E.back),
		gaze(W('l03', 'entrer') + 0.1, 'cam'),
		set(W('l03', 'entrer') + 0.1, {turn: 0, tilt: -4}, 0.2),
		set(W('l03', 'mon') - 0.06, {headY: 5, tilt: 3}, 0.14, E.snap),
		set(l03.end, {headY: 0}, 0.24),
		// the drain: he looks for his water
		gaze(on(B.minute), 'sacha'),
		set(on(B.minute), {...arm('r', 'desk'), turn: -0.2, tilt: 0, headY: 0}, 0.01),
		emo(on(B.minute), 'listen', 0.01),
		gaze(on(B.empties), 'cam'),
		set(on(B.empties), {turn: 0}, 0.01),
		gaze(B.drain + 0.06, 'down'),
		emo(B.drain + 0.08, 'shock', 0.14),
		set(B.drain + 0.06, {headY: 6, tilt: 5}, 0.2),
		// l07 he did it
		gaze(on(B.oops), 'down'),
		emo(on(B.oops), 'tense', 0.01),
		set(on(B.oops), {turn: 0.1, tilt: 4, headY: 4, ...at('r', 176, 190, 'fist', 0)}, 0.01),
		gaze(W('l07', 'moi') - 0.36, 'cam'),
		emo(W('l07', 'moi') - 0.3, 'worried', 0.18),
		set(W('l07', 'moi') - 0.3, {tilt: -5, headY: 0, turn: 0}, 0.2),
		set(B.plug - 0.16, at('r', 174, -30, 'fist', 4), 0.24, E.back), // the plug, next to his face
		set(B.plug - 0.1, {lookX: 0.8, turn: 0.25, tilt: 3}, 0.18),
		set(W('l07', 'bouchon') + 0.34, {lookX: 0, turn: 0, tilt: -4, headY: 4}, 0.2),
		emo(W('l07', 'bouchon') + 0.32, 'happy', 0.2), // sorry
		// l09, l10 his bath fills again
		...desk(B.pipe),
		gaze(on(B.pipe), 'sacha'),
		set(on(B.pipe), {turn: -0.2, tilt: 0, headY: 0, lookX: 0}, 0.01),
		emo(on(B.pipe), 'happy', 0.01),
		gaze(B.dip + 0.1, 'nino'),
		// l11, l12
		gaze(on(B.rule), 'sacha'),
		// the soup
		gaze(on(B.again), 'cam'),
		set(on(B.again), {...at('r', 134, 88, 'fist'), eOpen: 0.05, turn: 0, tilt: -3}, 0.01),
		set(B.again + 0.4, {...at('r', 136, 72, 'fist'), tilt: 4}, 0.26),
		set(B.again + 0.75, {...at('r', 130, 108, 'fist'), tilt: -4}, 0.26),
		gaze(l14.start + 0.2, 'cam'),
		emo(l14.start + 0.2, 'shock', 0.14),
		set(l14.start + 0.2, {lookY: -0.95, tilt: 0, headY: -5, mouth: 'X'}, 0.16),
		arms(B.lift - 0.05, 'r', 'desk', 0.2),
		// the last silence: he feels an eye
		...desk(B.stare),
		gaze(on(B.stare), 'cam'),
		emo(on(B.stare), 'tense', 0.01),
		set(on(B.stare), {lookX: 0, lookY: 0, turn: 0, tilt: 0, headY: 0, mouth: 'X'}, 0.01),
		set(B.stare + 0.26, {lookX: 0.95, lookY: -0.5, turn: 0.3}, 0.12),
		emo(B.stare + 0.4, 'shock', 0.12),
		set(B.stare + 0.62, {lookX: 0, lookY: 0, turn: 0}, 0.12),
		set(L('cta').start - 0.12, {mouth: ''}, 0.01),
		...sideCTA(),
	];
	void l01;
	return {nino, sacha, bertrand};
};
