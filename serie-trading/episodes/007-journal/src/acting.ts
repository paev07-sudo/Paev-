// Episode 007 — le journal de trading, an investigation. Acting keys anchored on the spoken words. The hands that hold the
// lamp, the magnifying glass, the cap and the accusing finger come from Extra.tsx: here are faces, bodies and looks.
import {BASE_POSE, EMO, arm} from '../rig/Character';
import {Key, Pose} from '../rig/anim';
import {L, W} from '../data/time';
import {CastId} from '../rig/cast';
import {reach} from '../rig/reach';
import {theme} from '../theme';
import {MENTOR_BASE, arms, emo, gaze, mentorCTA, set, sideCTA} from '../rig/keys';
import {B, TAP} from './beats';
import {BACK_END} from './Room';

const E = theme.ease;
const at = (side: 'l' | 'r', x: number, y: number, hand: string, wr = 0, bend: 1 | -1 = 1): Pose => {
	const p = reach(side, x, y, bend);
	return {[side + 'Sh']: p.sh, [side + 'El']: p.el, [side + 'Wr']: p.up + wr, [side + 'Hand']: hand};
};

export const BASES: Record<CastId, Pose> = {
	nino: {...BASE_POSE, ...EMO.listen, ...arm('r', 'phone'), gaze: 'phone', mouth: ''},
	sacha: {...MENTOR_BASE, ...arm('l', 'open')}, // one hand already open on the first frame
	bertrand: {...BASE_POSE, ...EMO.stern, gaze: 'cam'},
};

const nod = (t: number, d = 7): Key[] => [set(t, {headY: d}, 0.12, E.snap), set(t + 0.15, {headY: 0}, 0.25)];
const shake = (t: number, a = 0.22): Key[] => [set(t, {turn: -a}, 0.14), set(t + 0.16, {turn: a}, 0.16), set(t + 0.34, {turn: -a * 0.6}, 0.14), set(t + 0.5, {turn: 0}, 0.18)];
const hop = (t: number, d = 8): Key[] => [set(t, {bodyY: d}, 0.1), set(t + 0.1, {bodyY: -d * 0.7}, 0.14, E.back), set(t + 0.26, {bodyY: 0}, 0.2)];

export const buildKeys = (): Record<CastId, Key[]> => {
	const l03 = L('l03'), l04 = L('l04'), l05 = L('l05'), l06 = L('l06'), l07 = L('l07'), l08 = L('l08');
	const l10 = L('l10'), l11 = L('l11'), l12 = L('l12'), l13 = L('l13'), l14 = L('l14'), l15 = L('l15');
	const l16 = L('l16'), l17 = L('l17'), l18 = L('l18');

	const sacha: Key[] = [
		// l01 the loss, a look at the suspect, then the question straight to the viewer
		emo(0, 'stern', 0.1),
		...nod(W('l01', '180') + 0.1, 6),
		gaze(W('l01', 'sur') - 0.05, 'bertrand'),
		set(W('l01', 'sur') - 0.05, {turn: 0.35, lookY: 0.7, tilt: 4}, 0.22),
		gaze(B.ask - 0.05, 'cam'),
		set(B.ask - 0.05, {turn: 0, lookY: 0, tilt: -4}, 0.18),
		emo(B.ask - 0.02, 'sceptic', 0.14),
		arms(B.ask - 0.04, 'l', 'chin', 0.22),
		...nod(W('l01', 'coupable') - 0.02, 6),
		// l02 what is he doing? one look at him, one at the viewer
		arms(B.dark, 'l', 'desk'),
		gaze(B.dark + 0.1, 'bertrand'),
		set(B.dark + 0.1, {turn: 0.45, tilt: 0, headY: 0}, 0.2),
		emo(B.dark + 0.12, 'shock', 0.16),
		set(B.slam, {headY: -7, eOpen: 1.3}, 0.08, E.snap),
		emo(B.slam + 0.18, 'deadpan', 0.16),
		gaze(B.slam + 0.2, 'cam'),
		set(B.slam + 0.2, {turn: 0, tilt: 3, headY: 0}, 0.2),
		// l04 light. the gold bar did nothing
		emo(l04.start - 0.1, 'neutral', 0.14),
		gaze(l04.start - 0.1, 'cam'),
		set(l04.start - 0.1, {turn: 0, tilt: -3, headY: 0}, 0.14),
		arms(l04.start - 0.08, 'l', 'open', 0.24),
		gaze(W('l04', 'gold') - 0.05, 'bertrand'),
		set(W('l04', 'gold') - 0.05, {turn: 0.3, lookY: 0.7}, 0.2),
		gaze(B.free0 - 0.04, 'cam'),
		set(B.free0 - 0.04, {turn: 0, lookY: 0, tilt: 3}, 0.18),
		emo(B.free0, 'happy', 0.2),
		...nod(B.free0 + 0.12, 6),
		arms(B.trades - 0.02, 'r', 'tap', 0.24),
		gaze(B.trades + 0.02, 'down'),
		emo(B.trades + 0.1, 'neutral'),
		gaze(W('l04', 'trades') + 0.1, 'cam'),
		// l05 how much, yes. why, never
		arms(l05.start - 0.05, 'r', 'desk'),
		arms(B.trades - 0.02, 'l', 'desk'),
		set(l05.start - 0.05, {tilt: 0, headY: 0}, 0.2),
		...nod(B.howMuch + 0.04, 8),
		emo(W('l05', 'jamais') - 0.08, 'sceptic', 0.18),
		...shake(W('l05', 'jamais') - 0.02, 0.2),
		set(B.why + 0.12, {tilt: 6, headY: -5}, 0.22, E.back),
		// l06 your job
		gaze(l06.start - 0.04, 'nino'),
		set(l06.start - 0.04, {turn: -0.35, tilt: 0, headY: 0}, 0.2),
		emo(l06.start, 'happy', 0.2),
		arms(W('l06', 'toi') - 0.2, 'l', 'point', 0.22),
		gaze(W('l06', 'écrire') - 0.05, 'cam'),
		set(W('l06', 'écrire') - 0.05, {turn: 0, tilt: 4}, 0.2),
		...nod(W('l06', 'écrire') + 0.04, 7),
		// l07 the light goes over his shoulder: he leans out of the way
		arms(l07.start - 0.05, 'l', 'desk'),
		gaze(l07.start, 'bertrand'),
		set(l07.start, {turn: 0.42, tilt: 0}, 0.2),
		emo(l07.start + 0.1, 'sceptic'),
		set(B.swing, {headY: 14, tilt: -7}, 0.16, E.snap),
		gaze(B.swing + 0.24, 'nino'),
		set(B.swing + 0.26, {headY: 0, tilt: 0, turn: -0.4}, 0.26),
		// l08 listens
		emo(l08.start, 'listen'),
		...nod(l08.end - 0.35, 6),
		// l10 and friday? then he waits
		gaze(l10.start - 0.14, 'nino'),
		set(l10.start - 0.14, {turn: -0.28, tilt: 0, headY: 0}, 0.1),
		emo(l10.start - 0.12, 'sceptic', 0.12),
		arms(l10.start - 0.1, 'l', 'chin', 0.2),
		set(W('l10', 'vendredi') + 0.05, {tilt: -6, headY: 5}, 0.24),
		set(W('l10', 'nino') + 0.1, {eOpen: 0.62}, 0.2),
		arms(B.hush - 0.012, 'l', 'desk', 0.01),
		set(B.hush - 0.012, {tilt: 0, turn: 0, headY: 0}, 0.01), // out of the close shot on nino, from its first frame
		// l12 light. the culprit
		emo(l12.start - 0.1, 'stern', 0.12),
		gaze(l12.start - 0.1, 'cam'),
		set(l12.start - 0.1, {turn: 0, tilt: 0, headY: 0}, 0.12),
		arms(l12.start - 0.1, 'l', 'desk', 0.2),
		arms(B.mark - 0.05, 'r', 'tap', 0.22),
		gaze(B.mark + 0.12, 'down'),
		gaze(W('l12', '−180') + 0.15, 'cam'),
		set(W('l12', '−180') + 0.1, {tilt: -4, headY: 5}, 0.2),
		emo(B.ring - 0.05, 'smug'),
		arms(B.ring - 0.1, 'r', 'desk'),
		set(B.ring - 0.02, {tilt: 0, headY: 0}, 0.01), // out of the close shot on nino
		// l13 watches the ceremony
		arms(l13.start - 0.06, 'l', 'open', 0.01),
		gaze(l13.start - 0.05, 'bertrand'),
		set(l13.start - 0.05, {turn: 0.42, tilt: 0, headY: 0}, 0.2),
		emo(l13.start, 'listen'),
		emo(B.free, 'happy', 0.25),
		set(B.go + 0.1, {lookY: 0.6}, 0.2),
		// l14 the rule, on three fingers
		arms(l14.start - 0.1, 'l', 'desk'),
		gaze(l14.start - 0.1, 'cam'),
		set(l14.start - 0.1, {turn: 0, lookX: 0, lookY: 0, tilt: 0, headY: 0}, 0.12),
		emo(W('l14', 'écris') - 0.05, 'neutral'),
		arms(B.k1 - 0.14, 'r', 'count1', 0.22),
		...nod(B.k1 + 0.02, 5),
		arms(B.k2 - 0.1, 'r', 'count2', 0.18),
		set(B.k2, {tilt: 3}, 0.2),
		arms(B.k3 - 0.1, 'r', 'count3', 0.18),
		set(B.k3, {tilt: -3}, 0.2),
		...nod(B.k3 + 0.05, 6),
		// l15 plays the bored one, then no
		arms(l15.start - 0.05, 'r', 'desk'),
		emo(l15.start - 0.02, 'deadpan', 0.16),
		set(l15.start, {tilt: 10, headY: 6, eOpen: 0.42, lookY: -0.4}, 0.26),
		emo(B.strike - 0.02, 'stern', 0.12),
		set(B.strike - 0.02, {tilt: 0, headY: -3, lookY: 0}, 0.14, E.snap),
		arms(B.strike - 0.08, 'l', 'count1', 0.2),
		...shake(B.strike + 0.02, 0.24),
		...nod(B.stamp + 0.06, 9),
		// l16 - l18 another notebook. he already knows
		arms(l16.start - 0.02, 'l', 'desk'),
		gaze(l16.start, 'bertrand'),
		set(l16.start, {turn: 0.42, tilt: 0, headY: 0}, 0.25),
		emo(l16.start + 0.1, 'happy'),
		emo(l17.end - 0.3, 'sceptic'),
		gaze(W('l18', 'faute') + 0.1, 'cam'),
		set(W('l18', 'faute') + 0.1, {turn: 0}, 0.2),
		emo(l18.end, 'deadpan', 0.1),
		// who is holding the lamp? one look at it, one at the viewer
		gaze(B.twist - 0.02, 'bertrand'),
		set(B.twist - 0.02, {turn: 0.42, lookY: 0.5, tilt: 0, headY: 0}, 0.02),
		emo(B.twist - 0.02, 'shock', 0.02),
		gaze(B.twist + 0.62, 'cam'),
		set(B.twist + 0.62, {turn: 0, lookY: 0, tilt: 4}, 0.18),
		emo(B.twist + 0.62, 'deadpan', 0.16),
		...mentorCTA(),
	];

	const nino: Key[] = [
		// l03 of course it was the gold
		set(0.1, {headY: 3, tilt: 3}, 0.4),
		emo(l03.start - 0.1, 'shock', 0.12),
		gaze(l03.start - 0.1, 'sacha'),
		set(l03.start - 0.08, {turn: 0.35, headY: -8, tilt: -3}, 0.16, E.back),
		...nod(W('l03', 'savais') - 0.02, 8),
		emo(B.finger - 0.02, 'stern', 0.16),
		set(B.finger, {tilt: 4, headY: 0}, 0.18),
		set(B.poke, {headY: 7, turn: 0.5}, 0.1, E.snap),
		set(B.poke + 0.16, {headY: 0, turn: 0.35}, 0.25),
		gaze(W('l03', 'gold') + 0.05, 'cam'),
		set(W('l03', 'gold') + 0.05, {turn: 0.1, tilt: -5}, 0.2),
		// l04 - l06 what trades?
		gaze(l04.start + 0.2, 'sacha'),
		emo(l05.start, 'worried'),
		// l08 writes, squinting a little, rather proud of these two
		emo(l08.start - 0.06, 'tense', 0.1),
		set(l08.start - 0.06, {eOpen: 0.7, sweat: 0.7, headY: 0, turn: 0, tilt: 0}, 0.1),
		arms(l08.start - 0.02, 'l', 'desk'),
		arms(l08.start - 0.02, 'r', 'tap', 0.2),
		gaze(l08.start + 0.1, 'down'),
		emo(W('l08', 'avais') - 0.05, 'proud'),
		gaze(W('l08', 'avais') - 0.05, 'sacha'),
		set(W('l08', 'avais') - 0.05, {turn: 0.4, tilt: 4, sweat: 0}, 0.22),
		...nod(W('l08', 'plan') - 0.02, 7),
		// l09 tuesday, slumped on his fist; a tap; a yawn. wednesday, in bed, the same
		...[B.back1, B.back2].flatMap((t, i): Key[] => [
			gaze(t - 0.01, 'cam'),
			set(t - 0.01, {turn: 0.2, lean: 5, tilt: i ? -13 : -10, headY: i ? 20 : 14, lookX: 0.75, lookY: 0.55, sweat: 0, mouth: 'X', eOpen: i ? 0.34 : 0.46, eLow: 0.28, bIn: 0.15, bOut: -0.35, bFur: 0, bAsym: 0, smile: -0.35, rest: 'flat', ...at('l', -74, 150, 'fist'), ...at('r', 116, 178, 'phone', -8)}, 0.01),
			set(t + TAP - 0.06, {rWr: at('r', 116, 178, 'phone', 6).rWr as number, tilt: i ? -10 : -7}, 0.08),
			set(t + TAP + 0.05, {rWr: at('r', 116, 178, 'phone', -8).rWr as number}, 0.14),
			set(t + 0.46, {mouth: 'D', eOpen: 0.02, headY: i ? 8 : 2, tilt: i ? -16 : -13, bIn: 0.7}, 0.2),
			set(t + 0.9, {mouth: 'X', eOpen: 0.4, headY: i ? 20 : 14, bIn: 0.15}, 0.2),
		]),
		// back in the light: friday
		set(BACK_END, {mouth: '', lean: 0, tilt: 0, headY: 0, lookX: 0, lookY: 0, turn: 0}, 0.01),
		emo(BACK_END, 'tense', 0.01),
		arms(BACK_END, 'l', 'desk', 0.01),
		arms(BACK_END, 'r', 'desk', 0.01),
		gaze(BACK_END, 'cam'),
		set(B.hush, {sweat: 1, lookX: -0.8, headY: 4}, 0.12),
		set(B.hush + 0.24, {lookX: 0.8}, 0.12),
		set(B.hush + 0.48, {lookX: -0.7}, 0.12),
		set(B.hush + 0.7, {lookX: 0, eOpen: 1.15, headY: 8}, 0.14),
		emo(l11.start - 0.06, 'worried', 0.1),
		set(l11.start - 0.04, {eOpen: 0.05, headY: 12, tilt: 0}, 0.14),
		emo(B.crack, 'shock', 0.1),
		set(B.crack, {headY: -12, eOpen: 1.35}, 0.12, E.back),
		arms(B.crack - 0.05, 'l', 'shrug', 0.16),
		arms(B.crack - 0.02, 'r', 'shrug', 0.16),
		emo(W('l11', 'ennuyais') - 0.12, 'sad', 0.2),
		set(W('l11', 'ennuyais') - 0.12, {headY: 6, tilt: 5, sweat: 0.4}, 0.22),
		// l12 the culprit: me?
		arms(B.light2 - 0.02, 'l', 'desk', 0.01),
		arms(B.light2 - 0.02, 'r', 'desk', 0.01),
		emo(B.ring - 0.06, 'shock', 0.06),
		gaze(B.ring - 0.06, 'sacha'),
		set(B.ring - 0.06, {turn: 0.3, tilt: 0, headY: 0, sweat: 0}, 0.06),
		set(B.ring + 0.12, {...at('r', 26, 196, 'point', -18)}, 0.2, E.back), // me?
		gaze(B.ring + 0.5, 'cam'),
		set(B.ring + 0.5, {turn: 0, tilt: -6, headY: 5}, 0.22),
		emo(B.ring + 0.52, 'worried', 0.2),
		// l13 - l17
		arms(l13.start + 0.2, 'r', 'desk'),
		emo(l14.start, 'listen'),
		gaze(l14.start, 'sacha'),
		set(l14.start, {turn: 0.4, tilt: 0, headY: 0}, 0.3),
		gaze(l16.start + 0.1, 'bertrand'),
		emo(l17.start, 'sceptic'),
		// l18 the lamp, again
		emo(B.dark3 - 0.02, 'shock', 0.06),
		gaze(B.dark3 - 0.02, 'cam'),
		set(B.dark3 - 0.02, {turn: 0, headY: -7, tilt: 0, eOpen: 1.4, rest: 'o'}, 0.08, E.back),
		set(B.dark3 - 0.04, {...at('l', -150, 118, 'open', 0, -1), ...at('r', 138, 118, 'open', 0, -1)}, 0.16, E.back), // hands up, inside the frame
		set(l18.end + 0.02, {headY: 0, tilt: 5}, 0.2),
		gaze(B.twist + 0.12, 'sacha'),
		set(B.twist + 0.12, {turn: 0.4, lookY: 0.35, tilt: -4, eOpen: 1.3}, 0.2),
		...sideCTA(),
	];

	const book = at('r', 162, 186, 'fist', 0, -1);
	const bertrand: Key[] = [
		// l02 the investigator leans on his suspect
		gaze(B.dark - 0.02, 'cam'),
		emo(B.dark - 0.02, 'stern', 0.05),
		set(B.dark - 0.02, {turn: -0.3, lookX: -0.6, lookY: 0.65, headY: 2, tilt: 4, lean: 3}, 0.05),
		set(B.him, {headY: 8, tilt: 7}, 0.14, E.snap),
		set(B.fist, {headY: -6, tilt: 3}, 0.14),
		...hop(B.slam - 0.06, 9),
		set(B.slam, {tilt: 3, headY: 12}, 0.1, E.snap),
		emo(B.slam + 0.12, 'sceptic', 0.14),
		gaze(l03.start + 0.1, 'nino'),
		set(l03.start + 0.1, {lean: 0, lookX: 0, lookY: 0, tilt: 0, headY: 0}, 0.3),
		// l04 - l06 but I had him
		emo(l04.start, 'shock', 0.2),
		gaze(l04.start, 'sacha'),
		set(l04.start, {turn: -0.4}, 0.2),
		emo(l05.start, 'sceptic'),
		// l07 next one: the lamp, then the magnifying glass
		gaze(l07.start - 0.08, 'cam'),
		emo(l07.start - 0.08, 'smug', 0.06),
		set(l07.start - 0.08, {turn: -0.3, lookX: -0.6, lookY: 0.3, tilt: 0, headY: 0}, 0.08),
		set(B.swing, {turn: -0.45, lookX: -0.95, lookY: 0, tilt: -5}, 0.2),
		...nod(W('l07', 'nino') + 0.02, 7),
		set(B.loupe, {tilt: 4, headY: -3, turn: -0.2, lookX: -0.7}, 0.2, E.back),
		emo(B.loupe + 0.05, 'sceptic', 0.16),
		// l10 mute: closer
		emo(l10.start, 'stern'),
		set(l10.start, {turn: -0.45, lookX: -0.95, tilt: 0, headY: 0}, 0.2),
		set(B.hush, {lean: -4, headY: 5}, 0.6),
		emo(B.crack + 0.1, 'shock', 0.14),
		set(l12.start - 0.05, {lean: 0, headY: 0, lookX: 0}, 0.2),
		// l13 formal apologies to a gold bar
		emo(l13.start - 0.1, 'worried', 0.08),
		gaze(l13.start - 0.1, 'cam'),
		set(l13.start - 0.1, {turn: -0.32, lookX: -0.6, lookY: 0.7, tilt: 0}, 0.1),
		...nod(W('l13', 'êtes') - 0.02, 5),
		set(B.free - 0.04, {headY: 14, tilt: -8}, 0.24),
		emo(B.free + 0.02, 'happy', 0.2),
		set(B.free + 0.5, {headY: 0, tilt: 0}, 0.3),
		set(B.go + 0.1, {turn: -0.1, lookX: -0.3, lookY: 0.8}, 0.2),
		set(B.go + 0.36, {turn: 0.45, lookX: 0.95, lookY: 0.6, tilt: 5}, 0.4),
		// l16 mine is much better
		gaze(l16.start - 0.1, 'cam'),
		emo(l16.start - 0.1, 'proud', 0.08),
		set(l16.start - 0.1, {turn: 0, lookX: 0, lookY: 0, tilt: 0, headY: 0, ...book}, 0.08),
		...hop(W('l16', 'aussi') - 0.06, 9),
		set(W('l16', 'carnet') - 0.1, {tilt: 6, headY: -6}, 0.2, E.back),
		// l17 reads it, hand on heart, eyes closed on « pas ma faute »
		set(l17.start - 0.06, {turn: 0.25, lookX: 0.85, lookY: 0.35, tilt: 0, headY: 2}, 0.12),
		emo(l17.start - 0.06, 'neutral', 0.12),
		arms(l17.start + 0.05, 'l', 'cross'),
		...[W('l17', 'pas'), W('l17', 'pas', 's', 1)].flatMap((t): Key[] => [set(t - 0.06, {eOpen: 0.04, turn: -0.18, tilt: -6, headY: 5}, 0.14), set(t + 0.16, {turn: 0.16}, 0.18), set(t + 0.36, {turn: -0.05}, 0.16), set(t + 0.56, {eOpen: 0.95, turn: 0.25, tilt: 0, headY: 0}, 0.16)]),
		// l18 a look on each side, then the culprit
		set(l18.start - 0.06, {turn: 0.2, lookX: 0.7, lookY: 0.4, tilt: 3}, 0.1),
		emo(l18.start - 0.04, 'smug', 0.12),
		set(W('l18', 'vendredi') + 0.3, {turn: -0.3, lookX: -0.9, lookY: 0, tilt: -4}, 0.2),
		arms(W('l18', 'faute') - 0.2, 'l', 'point', 0.2),
		emo(W('l18', 'faute') - 0.1, 'proud', 0.16),
		...nod(W('l18', 'faute') + 0.02, 8),
		arms(B.dark3 + 0.05, 'l', 'desk', 0.01), // off screen: calm again for the closing shot
		arms(B.dark3 + 0.05, 'r', 'desk', 0.01),
		...sideCTA(),
	];

	return {sacha, bertrand, nino};
};
