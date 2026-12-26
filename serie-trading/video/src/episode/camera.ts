// Camera shots of episode 011 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
import {Shot} from '../scene/camera';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'bertrand'}, // the bar goes up behind his desk
	{t: B.buy, size: 'medium', on: 'nino'},
	{t: B.wait, size: 'close', on: 'sacha'},
	{t: B.heavy, size: 'close', on: 'bertrand'}, // red, shaking
	{t: B.bang, size: 'wide', hit: true}, // nobody behind the desk any more
	{t: B.melt, size: 'medium', on: 'nino'},
	{t: B.hour, size: 'medium', on: 'sacha'},
	{t: B.body, size: 'medium', on: 'bertrand'}, // a thumb, then nothing
	{t: B.you, size: 'close', on: 'sacha'},
	{t: B.face, size: 'close', on: 'nino'}, // without a word, then he sees the next one
	{t: B.hold, size: 'medium', on: 'sacha'},
	{t: B.hush, size: 'wide'}, // nobody breathes
	{t: B.read, size: 'medium', on: 'nino'},
	{t: B.japan, size: 'medium', on: 'bertrand'}, // the mentor talks, he polishes
	{t: B.alone, size: 'close', on: 'bertrand'},
	{t: B.stare, size: 'medium', on: 'nino'}, // two looks
];
