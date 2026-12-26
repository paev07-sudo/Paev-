// Camera shots of episode 012 (see scene/camera.ts and serie/RUNBOOK.md § 4). The end (cta) is always wide and still.
// Twice, the whole frame goes back while the panel does the same: `move` = 1.15 s, like the views of world.ts.
import {Shot} from '../scene/camera';
import {B} from './beats';

export const SHOTS: Shot[] = [
	{t: 0, size: 'close', on: 'nino'}, // the sea behind him
	{t: B.zoom, size: 'close', on: 'sacha'},
	{t: B.out, size: 'wide', move: 1.15}, // the sea is a shower curtain
	{t: B.bath, size: 'medium', on: 'bertrand'},
	{t: B.what, size: 'medium', on: 'nino'},
	{t: B.minute, size: 'medium', on: 'sacha'},
	{t: B.hour, size: 'close', on: 'sacha'},
	{t: B.empties, size: 'wide'}, // the foam goes down, Nino too
	{t: B.oops, size: 'close', on: 'bertrand'},
	{t: B.pipe, size: 'close', on: 'nino'},
	{t: B.big, size: 'medium', on: 'sacha'},
	{t: B.small, size: 'wide'}, // the mentor speaks, Nino waits
	{t: B.turn - 0.5, size: 'close', on: 'nino'},
	{t: B.rule, size: 'close', on: 'sacha'},
	{t: B.once, size: 'close', on: 'nino'},
	{t: B.again, size: 'wide', move: 1.2, hit: B.lift}, // and the office is in a soup
	{t: B.stare, size: 'close', on: 'bertrand'}, // without a word
];
