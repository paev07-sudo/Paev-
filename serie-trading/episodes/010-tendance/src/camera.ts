// Camera shots of episode 010 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
import {Shot} from '../scene/camera';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'bertrand'}, // he runs on the spot behind his desk, next to the mentor who tells us why
	{t: B.close, size: 'close', on: 'bertrand'},
	{t: B.yes, size: 'wide'}, // his triumph
	{t: B.calm, size: 'close', on: 'sacha'},
	{t: B.jolt - 0.02, size: 'medium', on: 'bertrand', hit: true}, // it starts again
	{t: B.run2, size: 'medium', on: 'nino'},
	{t: B.follow + 0.14, size: 'medium', on: 'sacha'},
	{t: B.sit, size: 'close', on: 'bertrand'}, // exhausted
	{t: B.lesson, size: 'medium', on: 'sacha'},
	{t: B.name, size: 'close', on: 'sacha'},
	{t: B.when, size: 'close', on: 'nino'},
	{t: B.breathe - 0.2, size: 'wide'},
	{t: B.ask, size: 'medium', on: 'nino'},
	{t: B.out - 0.04, size: 'medium', on: 'sacha'},
	{t: B.rule, size: 'close', on: 'sacha'},
	{t: B.shop, size: 'medium', on: 'bertrand'}, // the outfit
	{t: B.look, size: 'close', on: 'nino'}, // without a word
];
