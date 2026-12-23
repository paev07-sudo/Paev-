// Camera shots of episode 005 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
import {Shot} from '../scene/camera';
import {L, W} from '../data/time';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'sacha'},
	{t: W('l01', 'c\'est') - 0.05, size: 'close', on: 'nino'}, // mute: hypnotised by the candle
	{t: L('l02').start, size: 'medium', on: 'nino'},
	{t: L('l03').start, size: 'close', on: 'bertrand'},
	{t: W('l03', 'réfléchit') - 0.05, size: 'close', on: 'nino'}, // mute: he does not listen, he taps
	{t: L('l05').start - 0.05, size: 'medium', on: 'sacha'},
	{t: L('l06').start, size: 'wide', move: 0.6},
	{t: B.loss, size: 'close', on: 'nino', hit: true},
	{t: L('l08').start, size: 'medium', on: 'bertrand'},
	{t: B.gone + 0.05, size: 'close', on: 'nino'}, // mute: the price leaves without him
	{t: B.rew, size: 'wide'},
	{t: L('l10').start, size: 'close', on: 'sacha'},
	{t: L('l11').start, size: 'wide', move: 0.6},
	{t: L('l12').start, size: 'close', on: 'nino'},
	{t: L('l13').start, size: 'medium', on: 'sacha'},
	{t: L('l14').start, size: 'close', on: 'bertrand'},
	{t: L('l15').start, size: 'medium', on: 'nino'},
	{t: L('l16').start - 0.03, size: 'close', on: 'bertrand'}, // same frame as l14, opposite man
];
