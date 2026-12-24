// Episode 007 — le journal de trading (gold), told as an investigation. The moments of the episode, once: Panel.tsx,
// Extra.tsx, camera.ts, acting.ts and the sound effects all read them, so a sound can never drift from its picture.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const l08 = L('l08'), l09 = L('l09'), l11 = L('l11');

export const TAP = 0.3; // in a memory: his thumb on the phone, then the loss
export const B = {
	// the suspect: his photo, then the lamp
	flash: W('l01', 'perdus') - 0.02,
	ask: W('l01', 'qui') - 0.17,
	dark: l1end(),
	him: W('l02', 'lui') - 0.08,
	fist: W('l02', 'allez') - 0.06, // his fist goes up…
	slam: W('l02', 'parle') + 0.03, // … and down on the desk: the gold bar jumps
	finger: L('l03').start + 0.25,
	poke: W('l03', 'faute') - 0.02,
	light: L('l04').start - 0.06,
	free0: W('l04', 'innocent') - 0.08, // the slate falls
	// what the app knows
	trades: W('l04', 'regarde') - 0.08,
	howMuch: W('l05', 'combien') - 0.06,
	why: W('l05', 'pourquoi') - 0.12,
	// the pad
	book: L('l06').start - 0.02, // it lands 0.14 s later
	dark2: L('l07').start - 0.1,
	swing: W('l07', 'nino') - 0.12, // the lamp leaves the gold bar
	loupe: W('l07', 'pourquoi') - 0.16,
	// the pen writes each reason while he says it
	write: [W('l08', 'lundi') + 0.02, W('l09', 'je') - 0.05, W('l09', 'je', 's', 1) - 0.05, W('l08', 'jeudi') + 0.16, W('l11', 'ennuyais') - 0.3],
	wrote: [W('l08', 'lundi') + 0.72, W('l09', 'ennuyais', 'e') + 0.1, l09.end + 0.08, Math.max(l08.end - 0.1, W('l08', 'jeudi') + 0.85), l11.end - 0.02],
	back1: l08.end + 0.05, // two short scenes at Nino's: tuesday, wednesday
	back2: W('l09', 'mercredi') - 0.06,
	hush: L('l10').end + 0.15, // mute: he sweats
	crack: W('l11', 'avoue') - 0.04,
	// the culprit
	light2: L('l12').start - 0.06,
	mark: W('l12', 'ennui') - 0.02,
	cancel: W('l12', 'ennui') + 0.5,
	name: W('l12', '−180') - 0.25,
	ring: W('l12', 'voilà') - 0.06,
	free: W('l13', 'libre') - 0.06,
	go: W('l13', 'monsieur') + 0.12,
	// the rule
	rule: L('l14').start - 0.1,
	k1: W('l14', 'raison') - 0.06,
	k2: W('l14', 'résultat') - 0.06,
	k3: W('l14', 'émotion') - 0.06,
	page: L('l15').start - 0.1,
	bored: L('l15').start + 0.02,
	strike: W('l15', 'pas') - 0.12,
	stamp: W('l15', 'raison') - 0.02,
	// the other notebook
	cover: L('l16').start - 0.12,
	open: L('l17').start - 0.12,
	r1: W('l17', 'lundi') - 0.04,
	r2: W('l17', 'mardi') - 0.04,
	peel: W('l18', 'faute') - 0.18,
	dark3: W('l18', 'nino') - 0.06,
	twist: W('l18', 'nino') - 0.06 + 1.06, // and look who holds the lamp now
};
function l1end() {
	return L('l01').end + 0.06;
}

// Sounds that last while someone speaks stay 8 to 12 dB under the voice.
export const SFX: Cue[] = [
	{at: B.flash, fx: 'photo', gain: 0.3},
	{at: B.dark, fx: 'switch', gain: 0.45},
	{at: B.dark + 0.06, fx: 'suspense', gain: 0.11},
	{at: B.slam, fx: 'thud', gain: 0.32},
	{at: B.light, fx: 'switch', gain: 0.4},
	{at: B.book + 0.14, fx: 'thud', gain: 0.4},
	{at: B.dark2, fx: 'switch', gain: 0.4},
	{at: B.back1 + TAP, fx: 'click', gain: 0.35},
	{at: B.back2 + TAP, fx: 'click', gain: 0.35},
	{at: B.hush + 0.04, fx: 'tictac', gain: 0.4},
	{at: B.light2, fx: 'switch', gain: 0.35},
	{at: B.ring + 0.1, fx: 'ding', gain: 0.17},
	{at: B.go + 0.06, fx: 'pop:620', gain: 0.16, scene: true},
	{at: B.go + 0.34, fx: 'pop:700', gain: 0.16, scene: true},
	{at: B.stamp, fx: 'thud', gain: 0.45},
	{at: B.dark3, fx: 'switch', gain: 0.45},
	{at: B.twist + 0.02, fx: 'suspense', gain: 0.24},
];
