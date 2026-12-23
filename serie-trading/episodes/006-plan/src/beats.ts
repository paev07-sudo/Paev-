// Episode 006 — un marché, un plan (gold, Bitcoin, Nasdaq). The moments of the episode, once: Panel.tsx, Extra.tsx,
// camera.ts, acting.ts and the sound effects all read them, so a sound can never drift from its picture.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

export const B = {
	// hook: three pieces in the air, then on the floor
	gold: W('l01', 'gold') + 0.1,
	ask: W('l01', 'tu') - 0.05,
	lose: W('l01', 'tout', 'e') + 0.06, // in the silence after the question
	say: W('l01', 'perds') - 0.16,
	crash1: W('l01', 'perds') - 0.04,
	crash2: W('l01', 'perds') + 0.14,
	crash3: W('l01', 'partout') + 0.03,
	// three positions at once
	rows: W('l02', 'achète') - 0.3, // the total stays under "Facile !"
	buy1: W('l02', 'achète') + 0.02,
	buy2: W('l02', 'achète') + 0.48,
	buy3: W('l02', 'trois') + 0.02,
	fallG: L('l03').start + 0.05,
	lowG: L('l04').start + 0.05,
	soldG: L('l04').end - 0.1,
	fallB: W('l05', 'bitcoin') - 0.08,
	lowB: W('l05', 'aussi', 'e') + 0.1,
	fallN: W('l05', 'nasdaq') - 0.16,
	lowN: L('l06').start + 0.5,
	up: L('l06').start - 0.08, // the gold bar leaves by the top of the frame
	bonk: L('l06').end + 0.2, // and comes back
	// the count
	bill: L('l07').start - 0.14,
	n3: W('l07', 'trois') - 0.04,
	n2: W('l07', 'deux') - 0.05,
	n0: W('l07', 'zéro') - 0.05,
	total: W('l07', '−150') - 0.05,
	// three rhythms, one choice
	cards: L('l08').start - 0.12,
	pick: W('l08', 'seul') + 0.04,
	// the plan
	plan: L('l09').start - 0.1,
	lock: W('l09', 'cliquer') - 0.12,
	zones: W('l09', 'écris') - 0.06,
	stop: W('l10', 'tort') - 0.12,
	stopN: W('l10', 'ici') - 0.06,
	goal: W('l11', 'raison') - 0.12,
	goalN: W('l11', 'là') - 0.06,
	click: L('l11').end + 0.42,
	fallP: L('l12').start - 0.06,
	lowP: L('l12').end + 0.06,
	calm: W('l13', 'prévu') - 0.1,
	riseP: L('l14').start - 0.08,
	topP: L('l14').end + 0.04,
	hit: W('l15', 'touché') + 0.12,
	out: W('l15', 'sors') - 0.06,
	what: L('l16').start - 0.05,
	loss: W('l17', '−50') - 0.06,
	ring: W('l17', 'écrit') - 0.1,
	rule: L('l17').end + 0.03, // the old count first, long enough to be seen
	r1: W('l18', 'marché') + 0.04,
	r2: W('l18', 'plan') - 0.08,
	// the other market
	shop: L('l19').start - 0.32,
	open: W('l21', 'noël') - 0.08,
	snow: L('l21').start - 0.06,
};

// Sounds that last while someone speaks stay 8 to 12 dB under the voice.
export const SFX: Cue[] = [
	{at: B.crash1, fx: 'thud', gain: 0.3},
	{at: B.crash2, fx: 'thud', gain: 0.26},
	{at: B.crash3, fx: 'thud', gain: 0.32},
	{at: B.buy1, fx: 'pop:520', gain: 0.14},
	{at: B.buy2, fx: 'pop:620', gain: 0.14},
	{at: B.buy3, fx: 'pop:740', gain: 0.14},
	{at: B.bonk, fx: 'bonk', gain: 0.55},
	{at: B.pick, fx: 'click', gain: 0.4},
	{at: B.click, fx: 'click', gain: 0.45},
	{at: B.hit, fx: 'ding', gain: 0.17},
	{at: B.open, fx: 'jingle', gain: 0.16},
];
