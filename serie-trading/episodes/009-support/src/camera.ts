// Camera shots of episode 009 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
// The gold comes out of the desk at x = 706: `wide` or `medium` on Bertrand, never a close-up on the mentor while it stands there.
import {Shot} from '../scene/camera';
import {L, W} from '../data/time';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'nino'}, // his click, the blow, his things jump
	{t: B.noise, size: 'close', on: 'bertrand'},
	{t: L('l03').start - 0.04, size: 'medium', on: 'sacha'},
	{t: W('l03', 'cogne') - 0.3, size: 'wide'}, // the second blow, everybody but the mentor jumps
	{t: B.ceiling - 0.04, size: 'close', on: 'sacha'},
	{t: B.where, size: 'close', on: 'nino'},
	{t: L('l07').start - 0.04, size: 'medium', on: 'sacha'},
	{t: B.low, size: 'wide'},
	{t: L('l09').start - 0.04, size: 'close', on: 'bertrand'}, // eyes shut
	{t: L('l10').start - 0.04, size: 'medium', on: 'bertrand'},
	{t: B.rule, size: 'close', on: 'sacha'},
	{t: B.ask, size: 'close', on: 'nino'}, // his question, then a silence: he looks at the floor
	{t: B.crash - 0.03, size: 'wide', hit: true}, // the desk breaks
	{t: B.hello, size: 'medium', on: 'bertrand'},
];
