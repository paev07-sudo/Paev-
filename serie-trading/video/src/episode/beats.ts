// Episode 008 — le spread (Nasdaq), told as a toll road. The moments of the episode, once: Panel.tsx, Extra.tsx,
// camera.ts, acting.ts and the sound effects all read them, so a sound can never drift from its picture.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const l03 = L('l03'), l11 = L('l11'), l12 = L('l12'), l15 = L('l15');
const cut = l03.end + 0.2;

export const B = {
	// the win that is a loss: forty ticks turn over
	flip: W('l02', 'péages') - 0.1,
	// the toll: the barrier falls on the cut
	cut,
	gate: cut + 0.12,
	coins: [W('l04', '3'), W('l04', '3') + 0.24, W('l04', '3') + 0.48],
	// two prices
	app: L('l05').start - 0.1,
	two: W('l05', 'deux') - 0.06,
	buy: W('l06', 'achètes') - 0.04,
	sell: W('l06', 'revends') - 0.04,
	gap: W('l07', 'écart') - 0.02, // after the cut
	spread: W('l07', 'spread') - 0.04,
	toll: W('l07', 'péage') - 0.04, // the little barrier closes between the two prices
	tap: W('l08', 'commences') - 0.04, // he buys
	red: W('l08', 'rouge') - 0.06,
	// back in the car
	road: L('l09').start - 0.1,
	up1: W('l09', 'montait') + 0.02,
	up2: W('l09', '2') + 0.02,
	short: W('l09', 'fois') - 0.05,
	pay: W('l10', 'paies') - 0.06,
	win: W('l10', 'gagner') - 0.06,
	run: W('l10', '40') - 0.04, // forty tolls in a row
	forty: l11.start - 0.72,
	more: W('l11', '80') - 0.06,
	goggles: W('l11', 'me') - 0.08,
	eighty: l11.end + 0.02,
	idea: l12.start - 0.08,
	// the brake, and the lesson
	brake: l12.end + 0.06, // the tyres first, then « Surtout pas ! »
	fall: W('l13', 'moins') - 0.06,
	best: W('l13', 'mieux') - 0.06,
	rule: L('l14').start - 0.1,
	look: W('l14', 'regarde') - 0.04,
	ten: W('l14', 'dix') - 0.06,
	// the last joke
	job: l15.start - 0.1,
	hire: W('l15', 'embauchent') - 0.06,
	mute: l15.end + 0.1,
	shut: l15.end + 0.72,
};
export const TEN = 0.075; // seconds between two of the ten piles
export const SHUT = 0.2; // the shutter comes down in that time

// Sounds that last while someone speaks stay 8 to 12 dB under the voice.
export const SFX: Cue[] = [
	{at: B.flip, fx: 'flaps', gain: 0.3},
	{at: B.gate, fx: 'gate', gain: 0.5},
	{at: B.coins[0] + 0.2, fx: 'coins3', gain: 0.2},
	{at: B.toll + 0.1, fx: 'gate', gain: 0.22},
	{at: B.tap, fx: 'click', gain: 0.35},
	{at: B.run, fx: `tolls:${(B.forty - B.run).toFixed(2)}`, gain: 0.3},
	{at: B.more, fx: 'vroom', gain: 0.1},
	{at: B.brake, fx: 'skid', gain: 0.34},
	{at: B.brake + 0.62, fx: 'gate', gain: 0.09, scene: true},
	{at: B.ten, fx: 'stack', gain: 0.17},
	{at: B.shut - SHUT, fx: 'shutter', gain: 0.5},
];
