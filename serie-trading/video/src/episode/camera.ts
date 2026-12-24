// Camera shots of episode 007 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
import {Shot} from '../scene/camera';
import {L} from '../data/time';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'sacha'},
	{t: B.ask, size: 'close', on: 'sacha'},
	{t: B.dark, size: 'medium', on: 'bertrand'}, // lights off: a detective, a lamp, a gold bar
	{t: L('l03').start - 0.02, size: 'close', on: 'nino'},
	{t: B.light, size: 'medium', on: 'sacha'},
	{t: L('l05').start - 0.02, size: 'close', on: 'sacha'},
	{t: L('l06').start - 0.02, size: 'medium', on: 'sacha'},
	{t: B.dark2, size: 'medium', on: 'bertrand'}, // lights off again: the lamp turns
	{t: L('l08').start - 0.04, size: 'medium', on: 'nino'},
	{t: B.back1, size: 'close', on: 'nino'}, // tuesday, then wednesday, at his place
	{t: L('l10').start - 0.1, size: 'wide'}, // and friday? everyone looks at him
	{t: B.hush, size: 'close', on: 'nino', hit: B.crack}, // mute, then he cracks
	{t: B.light2, size: 'medium', on: 'sacha'},
	{t: B.ring, size: 'close', on: 'nino'}, // the culprit
	{t: L('l13').start - 0.06, size: 'medium', on: 'bertrand'},
	{t: L('l14').start - 0.08, size: 'medium', on: 'sacha'}, // the gold bar hops across the frame
	{t: L('l15').start - 0.04, size: 'close', on: 'sacha'},
	{t: L('l16').start - 0.06, size: 'medium', on: 'bertrand'},
	{t: L('l17').start - 0.04, size: 'close', on: 'bertrand'},
	{t: L('l18').start - 0.04, size: 'medium', on: 'bertrand'},
	{t: B.dark3, size: 'close', on: 'nino'}, // the lamp again
	{t: B.twist, size: 'medium', on: 'nino'}, // mute: the gold bar holds it
];
