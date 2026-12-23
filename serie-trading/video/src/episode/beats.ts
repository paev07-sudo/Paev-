// Episode 006 — le plan de trading. The moments of the episode, once: Panel.tsx, camera.ts, acting.ts and the sound
// effects all read them, so a sound can never drift from its picture. `produce.sh mix` writes sound/sfx.json from SFX.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

export const B = {
	bill: W('l01', 'voilà') - 0.08, // the nose stops searching, the bill comes
	total0: W('l01', 'facture') - 0.06,
	small: L('l02').start - 0.12,
	nez: W('l02', 'nez') - 0.1,
	hausse: W('l02', 'hausse') - 0.08,
	c1: W('l02', 'hausse', 'e') - 0.02, // four clicks: buys at 100, sells at 97, buys at 104, sells at 99
	fall1: L('l03').start - 0.06,
	low1: L('l03').end + 0.08,
	mauvais: W('l04', 'mauvais') - 0.12,
	c2: W('l04', 'vends') - 0.02,
	rise1: L('l05').start - 0.08,
	top: L('l05').end + 0.04,
	vite: L('l06').start - 0.04,
	c3: W('l06', 'rachète') + 0.02,
	fall2: L('l07').start - 0.06,
	low2: L('l07').end + 0.04,
	c4: W('l08', 'revends') + 0.02,
	till: L('l09').start - 0.22,
	rows: W('l09', 'quatre') - 0.02,
	zero: W('l09', 'zéro') - 0.06,
	total: W('l09', '−80') - 0.05,
	sheet: L('l10').start - 0.12,
	btn: W('l10', 'cliquer') - 0.12,
	three: W('l10', 'trois') - 0.1,
	buy: L('l11').start - 0.05,
	buyN: W('l11', '100') - 0.06,
	stop: W('l12', 'tort') - 0.12,
	stopN: W('l12', '95') - 0.06,
	goal: W('l13', 'raison') - 0.12,
	goalN: W('l13', '110') - 0.06,
	click: L('l13').end + 0.42, // three lines are written, and only then the click
	fallP: L('l14').start - 0.06,
	lowP: L('l14').end + 0.08,
	mark: W('l15', 'prévu') - 0.1,
	riseP: L('l16').start - 0.08,
	topP: L('l16').end + 0.04,
	dip: L('l17').start + 0.05,
	hit: W('l17', '110') + 0.14, // the price touches 110 on the word
	out: W('l17', 'sors') - 0.06,
	what: L('l18').start - 0.05,
	loss: W('l19', '−50') - 0.06,
	ring: W('l19', 'écrit') - 0.1,
	rule: L('l20').start - 0.14,
	then: W('l20', 'clique') - 0.12,
	push: W('l20', 'après') + 0.06,
	burn: L('l21').start - 0.4,
	smell: W('l21', 'sent') - 0.05,
	fire: W('l22', 'compte') - 0.1,
};

// Sounds that last while someone speaks stay 8 to 12 dB under the voice.
export const SFX: Cue[] = [
	{at: 0.02, fx: 'sniff', gain: 0.16},
	{at: B.c1, fx: 'click', gain: 0.42},
	{at: B.c2, fx: 'click', gain: 0.42},
	{at: B.c3, fx: 'click', gain: 0.42},
	{at: B.c4, fx: 'click', gain: 0.42},
	{at: B.click, fx: 'click', gain: 0.45},
	{at: B.hit, fx: 'ding', gain: 0.23},
	{at: B.burn + 0.06, fx: 'sniff', gain: 0.11},
	{at: B.fire, fx: 'fire', gain: 0.12},
];
