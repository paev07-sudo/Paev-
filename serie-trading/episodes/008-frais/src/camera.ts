// Camera shots of episode 008 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
// In the car, never `medium` on the mentor: the driver would wait outside the frame and the seat would be empty.
import {Shot} from '../scene/camera';
import {L, W} from '../data/time';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'bertrand'}, // his cup
	{t: L('l02').start - 0.04, size: 'medium', on: 'sacha'},
	{t: W('l02', 'payé') - 0.24, size: 'close', on: 'sacha'},
	{t: L('l03').start - 0.04, size: 'close', on: 'bertrand'},
	{t: B.cut, size: 'wide'}, // clac: a toll
	{t: B.app, size: 'medium', on: 'sacha'},
	{t: L('l06').start - 0.04, size: 'close', on: 'sacha'},
	{t: L('l07').start - 0.04, size: 'medium', on: 'sacha'},
	{t: L('l08').start - 0.04, size: 'wide'},
	{t: B.road, size: 'medium', on: 'bertrand'}, // the two of them in the car
	{t: L('l10').start - 0.06, size: 'close', on: 'sacha'},
	{t: B.run, size: 'wide'}, // mute: forty tolls
	{t: L('l11').start - 0.06, size: 'close', on: 'bertrand'},
	{t: B.idea, size: 'close', on: 'nino'},
	{t: B.brake, size: 'medium', on: 'bertrand', hit: true},
	{t: B.rule, size: 'close', on: 'sacha'},
	{t: B.job, size: 'medium', on: 'bertrand'},
	{t: B.mute, size: 'close', on: 'nino'}, // mute: the shutter
];
