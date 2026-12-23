// Camera shots of episode 006 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
import {Shot} from '../scene/camera';
import {L} from '../data/time';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'sacha'},
	{t: B.ask, size: 'medium', on: 'bertrand'}, // mute: he juggles, delighted
	{t: B.say, size: 'close', on: 'sacha'},
	{t: L('l02').start - 0.02, size: 'medium', on: 'bertrand'},
	{t: L('l03').start, size: 'close', on: 'nino'},
	{t: L('l04').start, size: 'medium', on: 'bertrand'},
	{t: L('l05').start - 0.04, size: 'wide'}, // the alarm on the left, the juggler on the right, the mentor's eyes in between
	{t: L('l06').start - 0.02, size: 'medium', on: 'bertrand', hit: B.bonk}, // then mute: the gold bar comes back
	{t: L('l07').start - 0.08, size: 'close', on: 'sacha'},
	{t: L('l08').start, size: 'medium', on: 'sacha'},
	{t: L('l09').start, size: 'wide', move: 0.6},
	{t: L('l11').start, size: 'medium', on: 'sacha'},
	{t: L('l12').start, size: 'close', on: 'nino'}, // same frame and same words as l03
	{t: L('l13').start, size: 'close', on: 'sacha'},
	{t: L('l14').start, size: 'wide'},
	{t: L('l15').start - 0.02, size: 'medium', on: 'sacha'},
	{t: L('l16').start, size: 'close', on: 'nino'},
	{t: L('l17').start, size: 'medium', on: 'sacha'},
	{t: L('l18').start, size: 'close', on: 'sacha'},
	{t: B.shop, size: 'close', on: 'bertrand'},
	{t: L('l20').start - 0.04, size: 'close', on: 'nino'},
	{t: L('l21').start - 0.06, size: 'medium', on: 'bertrand'}, // the hat arrives on the cut
	{t: L('l21').end + 0.12, size: 'close', on: 'sacha'}, // mute: snow on the mentor
];
