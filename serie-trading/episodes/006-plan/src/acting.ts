// Episode 006 — un marché, un plan. Acting keys anchored on the spoken words. While Bertrand juggles, his arms come from
// Extra.tsx (they follow the pieces): here are his face, his body, and where he looks (`follow` = eyes on the pieces).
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
	sacha: {...MENTOR_BASE, ...arm('l', 'count1')}, // the first finger is up on the first frame
	bertrand: {...BASE_POSE, ...EMO.proud, follow: 1, gaze: 'cam'},
};

const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];
const shake = (t: number, a = 0.22): Key[] => [set(t, {turn: -a}, 0.14), set(t + 0.16, {turn: a}, 0.16), set(t + 0.34, {turn: -a * 0.6}, 0.14), set(t + 0.5, {turn: 0}, 0.18)];
// Nino's free hand stays inside the frame in the wide shots: elbow folded, hand next to the head.
const up = (t: number, hand: 'one' | 'two' | 'open', d = 0.2): Key => set(t, {lSh: 16, lEl: 192, lWr: 0, lHand: hand}, d, E.back);
// The alert, said twice in the episode with the same words, the same frame and the same face.
const alert = (id: string): Key[] => {
	const l = L(id);
	return [
		arms(l.start - 0.1, 'r', 'phoneUp'),
		emo(l.start - 0.04, 'shock', 0.12),
		set(l.start - 0.02, {turn: 0, headY: -8, tilt: -4, eOpen: 1.4}, 0.18, E.back),
		gaze(l.start - 0.02, 'phone'),
		gaze(W(id, 'baisse') - 0.12, 'cam'),
		set(W(id, 'baisse') - 0.1, {headY: 5, tilt: 3}, 0.2),
	];
};

export const buildKeys = (): Record<CastId, Key[]> => {
	const l02 = L('l02'), l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07'), l08 = L('l08');
	const l09 = L('l09'), l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l13 = L('l13'), l14 = L('l14'), l15 = L('l15');
	const l16 = L('l16'), l17 = L('l17'), l18 = L('l18'), l19 = L('l19'), l20 = L('l20'), l21 = L('l21');

	const sacha: Key[] = [
		// l01 to the viewer: one finger per market, then the verdict
		emo(0, 'neutral', 0.1),
		arms(W('l01', 'bitcoin') - 0.08, 'l', 'count2', 0.18),
		arms(W('l01', 'nasdaq') - 0.08, 'l', 'count3', 0.18),
		...nod(W('l01', 'gold') + 0.05, 4),
		...nod(W('l01', 'nasdaq') + 0.05, 5),
		emo(B.ask - 0.02, 'sceptic'),
		arms(B.ask - 0.02, 'l', 'desk'),
		set(B.ask, {tilt: 4}, 0.2),
		emo(B.say, 'stern', 0.14),
		set(B.say, {tilt: -3, headY: -3}, 0.12),
		...nod(W('l01', 'perds') + 0.02, 8),
		...shake(W('l01', 'partout') - 0.02, 0.16),
		// l02 - l04 sits next to a juggler: the eyes go round with the pieces
		gaze(l02.start, 'bertrand'),
		set(l02.start, {turn: 0.4, tilt: 2, headY: 0, lookY: -0.45}, 0.3),
		emo(l02.start + 0.3, 'sceptic'),
		...[0.5, 1.0, 1.5, 2.0].map((d, i) => set(l02.start + d, {lookY: i % 2 ? -0.6 : -0.1, tilt: i % 2 ? 4 : 0}, 0.4)),
		gaze(l03.start + 0.1, 'nino'),
		set(l03.start + 0.1, {turn: -0.4, tilt: 0, lookY: 0}, 0.25),
		emo(l03.start + 0.2, 'listen'),
		gaze(l04.start - 0.05, 'bertrand'),
		set(l04.start - 0.05, {turn: 0.42, lookY: -0.4}, 0.25),
		emo(l04.start + 0.2, 'deadpan'),
		// l05 a tennis match
		gaze(l05.start, 'nino'),
		set(l05.start, {turn: -0.5, tilt: 2, lookY: 0}, 0.2),
		gaze(W('l05', 'aussi') + 0.05, 'bertrand'),
		set(W('l05', 'aussi') + 0.05, {turn: 0.5, tilt: -2, lookY: -0.4}, 0.2),
		// l06 watches the bar leave, counts, and closes his eyes before it lands
		set(B.up + 0.1, {turn: 0.3, tilt: -5, lookY: -1}, 0.22),
		emo(l06.start + 0.35, 'worried'),
		set(B.bonk - 0.16, {eOpen: 0.05, headY: 7, tilt: 3, lookY: 0}, 0.14, E.snap),
		// l07 the bill, eyes in the camera
		gaze(l07.start - 0.12, 'cam'),
		set(l07.start - 0.12, {turn: 0, tilt: 0, headY: 0, eOpen: 0.75}, 0.12),
		emo(l07.start - 0.1, 'deadpan', 0.12),
		arms(l07.start - 0.08, 'l', 'count3', 0.2),
		arms(B.n2 - 0.06, 'l', 'count2', 0.2),
		arms(B.n0 - 0.06, 'l', 'chin', 0.24),
		emo(B.n0, 'sceptic'),
		...shake(B.n0 + 0.02, 0.16),
		emo(B.total - 0.02, 'stern'),
		set(B.total, {tilt: -4, headY: 5}, 0.18),
		// l08 three rhythms with one hand, then one finger
		set(l08.start - 0.1, {tilt: 0, headY: 0}, 0.25),
		arms(l08.start - 0.05, 'l', 'desk'),
		emo(l08.start, 'neutral'),
		arms(l08.start + 0.05, 'r', 'open'),
		set(W('l08', 'rythme') - 0.1, {tilt: 4}, 0.22),
		emo(W('l08', 'choisis') - 0.1, 'happy'),
		arms(W('l08', 'choisis') - 0.12, 'r', 'count1'),
		...nod(W('l08', 'choisis') + 0.02, 6),
		gaze(B.pick - 0.22, 'down'),
		arms(B.pick - 0.24, 'r', 'tap', 0.22),
		// l09 one hand stops the click, the other one draws
		gaze(l09.start - 0.05, 'cam'),
		emo(l09.start, 'stern'),
		arms(l09.start + 0.05, 'r', 'desk'),
		arms(W('l09', 'avant') - 0.02, 'l', 'stop'),
		set(W('l09', 'avant'), {tilt: -3, headY: 0}, 0.2),
		arms(W('l09', 'écris') - 0.12, 'l', 'desk'),
		emo(W('l09', 'écris') - 0.05, 'happy'),
		...nod(W('l09', 'plan') - 0.02, 7),
		// l10 the bad case first
		gaze(l10.start - 0.02, 'cam'),
		emo(l10.start, 'worried'),
		arms(l10.start, 'l', 'open'),
		set(l10.start, {tilt: 4}, 0.22),
		gaze(B.stop + 0.1, 'down'),
		arms(B.stop - 0.05, 'r', 'tap', 0.22),
		arms(B.stop + 0.05, 'l', 'desk'),
		emo(B.stopN - 0.02, 'stern'),
		set(B.stopN - 0.06, {tilt: 0, headY: 7}, 0.14, E.snap),
		// l11 then the good one
		gaze(l11.start - 0.04, 'cam'),
		set(l11.start - 0.04, {headY: 0, tilt: -3}, 0.2),
		emo(l11.start, 'happy'),
		gaze(B.goal + 0.12, 'down'),
		arms(B.goal, 'r', 'point', 0.24),
		emo(B.goalN, 'proud'),
		set(B.goalN - 0.04, {headY: -5, tilt: 0}, 0.16, E.back),
		arms(B.click - 0.3, 'r', 'tap', 0.24),
		set(B.click - 0.04, {headY: 7}, 0.1, E.snap),
		set(B.click + 0.12, {headY: 0}, 0.25),
		// l12 - l13 nothing moves on that face
		...both(l12.start - 0.05, 'cross', 0.3),
		gaze(l12.start + 0.1, 'nino'),
		set(l12.start + 0.1, {turn: -0.3}, 0.3),
		gaze(l13.start - 0.05, 'cam'),
		set(l13.start - 0.05, {turn: 0, tilt: 3, eOpen: 0.75}, 0.2),
		emo(l13.start - 0.05, 'smug'),
		set(B.calm, {eOpen: 0.1, headY: 5}, 0.16),
		set(B.calm + 0.34, {eOpen: 0.75, headY: 0}, 0.2),
		// l14 same calm the other way
		gaze(l14.start + 0.05, 'nino'),
		set(l14.start + 0.05, {turn: -0.42, tilt: 0}, 0.25),
		emo(l14.start + 0.2, 'deadpan'),
		// l15 out, on the written number
		gaze(l15.start - 0.05, 'cam'),
		set(l15.start - 0.05, {turn: 0, tilt: -3}, 0.22),
		emo(l15.start - 0.05, 'happy'),
		arms(l15.start - 0.02, 'l', 'desk'),
		...nod(B.hit, 6),
		arms(B.out - 0.22, 'r', 'tap', 0.2),
		gaze(B.out - 0.2, 'down'),
		set(B.out, {headY: 7, tilt: 0}, 0.1, E.snap),
		emo(B.out + 0.02, 'proud'),
		set(B.out + 0.16, {headY: 0}, 0.25),
		gaze(B.out + 0.3, 'cam'),
		// l16 - l17 the bad ending is written too
		arms(l16.start - 0.05, 'r', 'desk'),
		gaze(l16.start, 'nino'),
		set(l16.start, {turn: -0.42, tilt: 3}, 0.3),
		emo(l16.start + 0.1, 'listen'),
		gaze(l17.start - 0.06, 'cam'),
		set(l17.start - 0.06, {turn: 0, tilt: 0}, 0.2),
		emo(l17.start - 0.04, 'neutral'),
		arms(l17.start + 0.02, 'l', 'shrug', 0.22), // not before the cut: the hand would enter Nino's frame
		set(B.loss, {tilt: 4}, 0.2),
		arms(B.ring - 0.08, 'l', 'desk'),
		arms(B.ring - 0.12, 'r', 'tap'),
		gaze(B.ring - 0.05, 'down'),
		emo(B.ring, 'proud'),
		set(B.ring, {tilt: 0, headY: 5}, 0.18),
		// l18 the rule, one finger, eyes in the camera
		gaze(l18.start - 0.12, 'cam'),
		set(l18.start - 0.12, {headY: 0, tilt: -3}, 0.22),
		emo(l18.start - 0.08, 'stern'),
		arms(l18.start - 0.1, 'r', 'desk'),
		arms(B.r1 - 0.12, 'l', 'count1', 0.22),
		...nod(B.r1 + 0.02, 6),
		emo(B.r2 - 0.02, 'smug'),
		set(B.r2 - 0.02, {tilt: 4}, 0.2),
		...nod(B.r2 + 0.04, 7),
		// l19 - l21 he knows that voice
		arms(B.shop, 'l', 'desk'),
		gaze(l19.start, 'bertrand'),
		set(l19.start, {turn: 0.42, tilt: 0}, 0.3),
		emo(l19.start + 0.2, 'sceptic'),
		// mute close-up: snow, in the office
		gaze(l21.end - 0.05, 'cam'),
		set(l21.end - 0.05, {turn: 0, tilt: 0, headY: 0, lookY: 0}, 0.1),
		emo(l21.end - 0.05, 'deadpan', 0.1),
		set(l21.end + 0.3, {lookY: -0.9, headY: -4, tilt: -3}, 0.16),
		set(l21.end + 0.72, {lookY: 0, headY: 0, tilt: 0}, 0.14),
		set(l21.end + 0.84, {eOpen: 0.05}, 0.12),
		set(l21.end + 1.0, {eOpen: 0.6}, 0.12),
		...mentorCTA(),
	];

	const nino: Key[] = [
		// l01 on his phone; l02 what is that?
		set(0.1, {headY: 3, tilt: 3}, 0.4),
		gaze(l02.start + 0.1, 'bertrand'),
		set(l02.start + 0.1, {turn: 0.45, headY: 0, lookY: -0.3}, 0.3),
		emo(l02.start + 0.3, 'happy'),
		gaze(W('l02', 'jongle') - 0.1, 'phone'),
		set(W('l02', 'jongle') - 0.1, {turn: 0, headY: 4, lookY: 0}, 0.25),
		...alert('l03'),
		// l04 checks the two others
		gaze(l04.start + 0.05, 'phone'),
		emo(l04.start + 0.2, 'worried'),
		set(l04.start + 0.05, {tilt: 0, headY: 3}, 0.3),
		// l05 two fingers, two more alarms
		emo(l05.start - 0.05, 'shock', 0.12),
		up(l05.start - 0.02, 'one'),
		set(l05.start - 0.02, {headY: -8, tilt: 3}, 0.18, E.back),
		gaze(W('l05', 'aussi') - 0.05, 'bertrand'),
		set(W('l05', 'aussi') - 0.05, {turn: 0.45, headY: 0}, 0.2),
		up(W('l05', 'nasdaq') - 0.2, 'two', 0.18),
		set(W('l05', 'nasdaq') - 0.16, {headY: -9, tilt: -3, sweat: 0.7}, 0.16, E.back),
		// l06 follows the bar up, and down
		set(B.up + 0.12, {turn: 0.3, lookY: -0.8, tilt: -5}, 0.24),
		arms(l06.start + 0.3, 'l', 'desk'),
		emo(B.bonk, 'shock', 0.1),
		set(B.bonk, {headY: 6, tilt: 0, lookY: 0, sweat: 0}, 0.14, E.snap),
		// l07 - l08 sorry for him, then listens
		arms(l07.start, 'r', 'phone'),
		emo(l08.start - 0.1, 'listen'),
		gaze(l08.start - 0.1, 'sacha'),
		set(l08.start - 0.1, {turn: 0.4, headY: 0, tilt: 0}, 0.3),
		// l09 - l11 follows the drawing
		gaze(l09.start + 0.2, 'down'),
		set(l09.start + 0.2, {turn: 0.15, headY: 4, tilt: 3}, 0.3),
		...nod(W('l09', 'plan') + 0.05, 7),
		emo(B.stop, 'tense'),
		set(B.stop, {tilt: -3}, 0.25),
		emo(B.stopN + 0.3, 'listen'),
		emo(B.goalN, 'happy'),
		set(B.goalN, {headY: -4, tilt: 3}, 0.2, E.back),
		gaze(B.click - 0.1, 'phone'),
		set(B.click - 0.1, {turn: 0, headY: 3, tilt: 0}, 0.25),
		...alert('l12'),
		// l13 no reaction? he looks at the mentor
		gaze(l13.start - 0.02, 'sacha'),
		set(l13.start - 0.02, {turn: 0.42, tilt: -3, headY: 0}, 0.25),
		emo(l13.start + 0.15, 'sceptic'),
		// l14 up again
		gaze(l14.start - 0.1, 'phone'),
		emo(l14.start - 0.05, 'shock', 0.12),
		up(l14.start - 0.02, 'one'),
		set(l14.start - 0.02, {turn: 0, headY: -8, tilt: 3}, 0.18, E.back),
		gaze(W('l14', 'remonte') - 0.02, 'sacha'),
		set(W('l14', 'remonte') - 0.02, {turn: 0.42, headY: 0}, 0.22),
		arms(l15.start + 0.05, 'l', 'desk'),
		arms(l15.start + 0.05, 'r', 'phone'),
		emo(B.hit + 0.05, 'happy'),
		// l16 one more question
		emo(l16.start - 0.14, 'sceptic', 0.14),
		arms(l16.start - 0.16, 'l', 'chin', 0.18),
		gaze(l16.start - 0.1, 'sacha'),
		set(l16.start - 0.1, {turn: 0.3, tilt: 5}, 0.2),
		gaze(W('l16', 'perds') - 0.1, 'cam'),
		set(W('l16', 'perds') - 0.1, {turn: 0.05, tilt: -4, headY: 4}, 0.22),
		emo(W('l16', 'perds') - 0.05, 'worried'),
		// l17 - l18 convinced
		gaze(l17.start + 0.1, 'sacha'),
		set(l17.start + 0.1, {turn: 0.4, tilt: 0, headY: 0}, 0.3),
		emo(B.ring + 0.1, 'happy'),
		...nod(B.ring + 0.2, 7),
		arms(l18.start, 'l', 'desk'),
		// l19 - l20 curious
		gaze(l19.start + 0.1, 'bertrand'),
		set(l19.start + 0.1, {turn: 0.45, headY: 0, tilt: 0}, 0.3),
		emo(l20.start - 0.06, 'happy', 0.12),
		set(l20.start - 0.06, {turn: 0.4, headY: -6, tilt: 4}, 0.18, E.back),
		emo(W('l20', 'lequel') - 0.1, 'sceptic', 0.2),
		set(W('l20', 'lequel') - 0.1, {headY: 4, tilt: -4}, 0.2),
		// l21 not that one
		emo(l21.start + 0.4, 'shock', 0.14),
		set(l21.start + 0.4, {headY: -5, tilt: 0}, 0.2, E.back),
		...sideCTA(),
	];

	const hop = (t: number, d = 8): Key[] => [set(t, {bodyY: d}, 0.1), set(t + 0.1, {bodyY: -d * 0.7}, 0.14, E.back), set(t + 0.26, {bodyY: 0}, 0.2)];
	const bertrand: Key[] = [
		// l01 the mute shot: look what I can do
		emo(0, 'proud', 0.1),
		emo(B.ask, 'happy', 0.16),
		set(B.ask, {eOpen: 1}, 0.1),
		...hop(B.ask + 0.12),
		set(W('l01', 'touches') - 0.06, {follow: 0, tilt: -4}, 0.16),
		emo(W('l01', 'touches') - 0.04, 'proud', 0.16),
		set(W('l01', 'tout') + 0.2, {follow: 1, tilt: 0}, 0.16),
		// l02 easy: to the camera, then eyes on his three buys
		set(l02.start - 0.05, {follow: 0, headY: -4}, 0.14),
		emo(l02.start - 0.04, 'smug', 0.14),
		...hop(W('l02', 'facile') + 0.05),
		set(W('l02', 'achète') - 0.12, {follow: 0.9, headY: 0}, 0.2),
		emo(W('l02', 'achète') - 0.1, 'happy'),
		...hop(B.buy3 - 0.04, 6),
		set(W('l02', 'jongle') - 0.1, {follow: 0.15, tilt: 5}, 0.18),
		emo(W('l02', 'jongle') - 0.06, 'proud'),
		// l04 one eye on the gold, the hands never stop
		gaze(l03.start + 0.3, 'nino'),
		set(l03.start + 0.3, {follow: 0.3, turn: -0.3}, 0.2),
		emo(l04.start - 0.1, 'tense', 0.14),
		gaze(l04.start - 0.05, 'cam'),
		set(l04.start - 0.05, {turn: 0, follow: 0.8, sweat: 0.8, headY: 2}, 0.16),
		...hop(l04.start + 0.1, 9),
		...hop(W('l04', 'gère') + 0.5, 9),
		// l05 the two others
		emo(l05.start + 0.1, 'worried', 0.16),
		set(l05.start + 0.1, {follow: 1, sweat: 1}, 0.16),
		emo(W('l05', 'nasdaq') - 0.1, 'shock', 0.14),
		...hop(W('l05', 'nasdaq') - 0.05, 9),
		// l06 the bar goes up without him
		emo(l06.start - 0.04, 'shock', 0.12),
		set(l06.start - 0.04, {eOpen: 1.4, headY: -5}, 0.14, E.back),
		set(W('l06', 'deux') - 0.2, {follow: 0, headY: 3}, 0.14),
		emo(W('l06', 'deux') - 0.18, 'worried', 0.14),
		set(W('l06', 'deux') - 0.05, {turn: -0.2}, 0.14),
		set(W('l06', 'mains') - 0.05, {turn: 0.2}, 0.14),
		set(l06.end - 0.02, {turn: 0, follow: 0.7, headY: 0}, 0.12),
		emo(l06.end, 'tense', 0.12),
		// the bar comes back: down, eyes shut, then the head turns round with the stars
		set(B.bonk, {follow: 0, headY: 26, bodyY: 14, tilt: 0, eOpen: 0.02, eLow: 0.6, bIn: 0.8, bOut: -0.3, bFur: 0.7, smile: -0.4, rest: 'grimace', sweat: 0}, 0.07, E.snap),
		arms(B.bonk, 'l', 'desk', 0.3),
		arms(B.bonk, 'r', 'desk', 0.34),
		set(B.bonk + 0.12, {headY: -4, bodyY: 0}, 0.2, E.back),
		set(B.bonk + 0.22, {tilt: 9, eOpen: 0.55, rest: 'o'}, 0.22),
		set(B.bonk + 0.46, {tilt: -8}, 0.26),
		// l07 - l11 hurt, then curious
		emo(l07.start + 0.3, 'sad'),
		set(l07.start + 0.3, {tilt: 4, headY: 3}, 0.3),
		gaze(l08.start + 0.2, 'sacha'),
		set(l08.start + 0.2, {turn: -0.4, headY: 0}, 0.3),
		emo(l09.start - 0.1, 'sceptic'),
		arms(l09.start + 0.05, 'r', 'chin'),
		gaze(B.zones + 0.1, 'down'),
		set(B.zones + 0.1, {turn: -0.2, headY: 4}, 0.25),
		emo(B.stopN + 0.1, 'listen'),
		...nod(B.stopN + 0.4, 6),
		emo(B.goalN, 'happy'),
		// l12 - l15 waits for the panic. There is none
		arms(l12.start, 'r', 'cross'),
		arms(l12.start, 'l', 'cross'),
		emo(l12.start + 0.2, 'tense'),
		gaze(l13.start, 'sacha'),
		set(l13.start, {turn: -0.42, tilt: 0}, 0.25),
		emo(l14.start + 0.1, 'shock', 0.2),
		set(l14.start + 0.1, {headY: -5}, 0.2, E.back),
		gaze(B.hit - 0.2, 'down'),
		emo(B.hit + 0.12, 'proud', 0.2),
		set(B.hit + 0.12, {headY: 0, tilt: 4}, 0.25),
		gaze(l17.start, 'sacha'),
		emo(l17.start + 0.2, 'listen'),
		...nod(B.ring + 0.3, 6),
		// l19 he has understood
		gaze(B.shop - 0.02, 'cam'),
		emo(B.shop - 0.02, 'proud', 0.1),
		set(B.shop - 0.02, {turn: 0, tilt: 0, headY: 0}, 0.1),
		arms(B.shop + 0.1, 'l', 'desk'),
		arms(l19.start - 0.05, 'r', 'point', 0.22),
		set(W('l19', 'choisi') - 0.1, {tilt: 5, headY: -4}, 0.2, E.back),
		...nod(W('l19', 'marché') - 0.04, 8),
		// l21 the other market: both arms, hat, candy cane
		emo(l21.start - 0.1, 'happy', 0.08),
		set(l21.start - 0.1, {tilt: 0, headY: 0, eOpen: 1, smile: 1, lSh: 34, lEl: -128, lWr: 0, lHand: 'fist', rSh: 40, rEl: -128, rWr: -12, rHand: 'open'}, 0.06),
		...hop(l21.start - 0.02, 12),
		set(W('l21', 'noël') - 0.12, {tilt: 6, headY: -8, lSh: 44, rSh: 52}, 0.18, E.back),
		...hop(W('l21', 'noël') - 0.02, 14),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
