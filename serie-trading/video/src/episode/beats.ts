// Episode 005 — le FOMO. The moments of the episode, once: Panel.tsx, camera.ts, acting.ts and the sound effects all
// read them, so a sound can never drift from its picture. `produce.sh mix` writes sound/sfx.json from SFX.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const rew = L('l09').start - 0.05;

export const B = {
	top: W('l01', 'tard') + 0.05, // the giant candle reaches 60
	pct: W('l02', '+20') - 0.05,
	msgs: W('l02', 'tout') - 0.1,
	btn: L('l03').start - 0.05,
	buy: L('l04').start - 0.12, // he taps while Bertrand is still talking
	fomo: W('l05', 'fomo') - 0.12,
	fear: W('l05', 'peur') - 0.12,
	zoom: L('l06').start - 0.15,
	base: W('l06', 'acheté') - 0.1,
	sell: W('l06', 'ils') - 0.06, // they sell, so the price falls
	fall: W('l06', 'ils') - 0.02,
	loss: L('l07').start - 0.02,
	exit: W('l07', 'vends') - 0.08,
	hi: W('l08', 'haut') - 0.1,
	lo: W('l08', 'bas') - 0.1,
	bow: W('l08', 'chapeau') - 0.16, // a theatre bow for the artist
	gone: W('l08', 'l\'artiste') + 0.02, // and the price leaves without Nino
	rew,
	rewEnd: rew + 0.95,
	line: W('l09', 'départ') - 0.1,
	lbl: W('l09', 'ici') - 0.08,
	fifty: W('l09', '50') - 0.05,
	missed: W('l10', 'raté') - 0.1,
	run: W('l10', 'cours') - 0.1,
	wait: W('l10', 'attends') - 0.12,
	back: L('l11').start - 0.05,
	hold: W('l11', 'tient') - 0.05,
	enter: W('l11', 'entres') - 0.12,
	stop: W('l11', 'stop') - 0.12,
	ghost: L('l12').start - 0.05,
	rates: L('l13').start - 0.1,
	cost: W('l13', 'coûte') - 0.1,
	zero: W('l13', '0') - 0.04,
	rule: L('l14').start + 0.25, // the 0 $ stays 1.5 s before the rule takes its place
	notif: L('l15').start - 0.12,
	grab: W('l16', 'où') - 0.08,
};

// Sounds that last while someone speaks stay 8 to 12 dB under the voice.
export const SFX: Cue[] = [
	{at: 0.02, fx: 'rise', gain: 0.045},
	{at: B.buy, fx: 'click', gain: 0.45},
	{at: B.fall, fx: 'down', gain: 0.24},
	{at: B.rew, fx: 'rewind', gain: 0.05},
	{at: B.enter, fx: 'pop:988', gain: 0.18},
	{at: B.zero, fx: 'thud', gain: 0.42},
	{at: B.notif + 0.2, fx: 'buzz', gain: 0.075},
	{at: B.grab, fx: 'click', gain: 0.4},
];
