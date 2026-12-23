// Camera shots of episode 006 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
import {Shot} from '../scene/camera';
import {L, W} from '../data/time';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'sacha'},
	{t: W('l01', 'voilà') - 0.06, size: 'close', on: 'bertrand'}, // mute: he smells the market, eyes closed
	{t: L('l02').start, size: 'medium', on: 'bertrand'},
	{t: L('l03').start, size: 'close', on: 'nino'},
	{t: L('l04').start, size: 'close', on: 'bertrand'},
	{t: L('l05').start - 0.04, size: 'wide'}, // a tennis match: the mentor's eyes go from one to the other
	{t: L('l09').start - 0.12, size: 'close', on: 'sacha'},
	{t: L('l10').start, size: 'medium', on: 'sacha'},
	{t: L('l11').start, size: 'wide', move: 0.6},
	{t: L('l13').start, size: 'medium', on: 'sacha'},
	{t: L('l14').start, size: 'close', on: 'nino'}, // same frame and same words as l03
	{t: L('l15').start, size: 'close', on: 'sacha'},
	{t: L('l16').start, size: 'wide'},
	{t: L('l18').start, size: 'close', on: 'nino'},
	{t: L('l19').start, size: 'medium', on: 'sacha'},
	{t: L('l20').start, size: 'close', on: 'sacha'},
	{t: B.burn, size: 'close', on: 'bertrand'},
	{t: L('l22').start - 0.13, size: 'medium', on: 'nino'},
	{t: L('l22').end + 0.04, size: 'close', on: 'bertrand', hit: true}, // mute: he understands
];
