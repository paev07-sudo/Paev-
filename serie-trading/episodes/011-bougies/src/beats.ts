// Episode 011 — les bougies. The height of the golden bar is the price: every beat below is read by the panel, the scene and the sounds.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const cut = (id: string) => L(id).start - 0.06; // a shot starts just before the voice
const drop = L('l04').end - 0.04;
const bang = drop + 0.26;
const bell2 = L('l12').start - 0.56;

export const B = {
	jerk: 0.36, // the bar leaves his shoulders
	lock: 0.6, // it is above his head
	buy: cut('l02'),
	press: W('l02', 'achète') + 0.1, // Nino's finger on the button
	wait: cut('l03'),
	red: W('l03', 'pas') - 0.06, // the clock turns red
	heavy: cut('l04'),
	drop, // he lets go
	bang, // the bar is on his belly, on the floor
	bell1: bang + 0.42, // end of the first hour
	melt: cut('l05'),
	hour: cut('l06'),
	turn: W('l06', 'bougie') - 0.05, // the big hand goes round once
	open: W('l06', 'ouverture') - 0.04,
	close: W('l06', 'clôture') - 0.04,
	body: cut('l07'),
	part1: W('l07', 'corps') - 0.05, // the body lights up
	held: W('l07', 'tenu') - 0.1,
	wick: cut('l08'),
	part2: W('l08', 'mèche') - 0.05, // the wick lights up
	gone: W('l08', 'lâché') - 0.1,
	you: cut('l09'),
	flame: W('l09', 'mèche') - 0.02,
	face: L('l09').end + 0.04, // Nino, without a word
	lift: L('l10').start - 0.34, // the old lady takes the bar
	want: W('l10', 'cette') - 0.12, // the finger is back
	hold: cut('l11'),
	stop: W('l11', 'attends') + 0.06, // the button is closed
	rule: W('l11', 'une') - 0.1,
	top: W('l11', 'finie') + 0.1, // the bar does not move any more
	hush: L('l11').end + 0.1, // nobody breathes
	bell2,
	read: cut('l12'),
	zero: W('l12', 'zéro') - 0.08,
	full: W('l12', 'corps') - 0.3,
	japan: cut('l13'),
	name: W('l13', 'appelle') - 0.1,
	bald: W('l13', 'crâne') - 0.06,
	alone: L('l13').end + 0.12, // his close-up
	shine: L('l13').end + 0.42,
	what: L('l14').start,
	stare: L('l14').end + 0.04, // the two others look at him
};
export const T1 = {a: B.lock, b: B.bell1}; // the first candle is being made until the bell
export const TICK = B.bell2 - 0.96; // tic, tac, then the bell: one every 0.48 s

export const SFX: Cue[] = [
	{at: B.lock - 0.03, fx: 'clank', gain: 0.2},
	{at: B.press, fx: 'click', gain: 0.32},
	{at: B.bang, fx: 'crash', gain: 0.42},
	{at: B.bell1, fx: 'bell', gain: 0.32},
	{at: B.open, fx: 'pop:660', gain: 0.2},
	{at: B.close, fx: 'pop:880', gain: 0.2},
	{at: B.flame, fx: 'down', gain: 0.24},
	{at: TICK, fx: 'ticks2', gain: 0.2},
	{at: B.bell2, fx: 'bell', gain: 0.32},
	{at: B.japan + 0.1, fx: 'squeak:0.9', gain: 0.1, scene: true},
	{at: B.shine, fx: 'ding', gain: 0.3},
];
