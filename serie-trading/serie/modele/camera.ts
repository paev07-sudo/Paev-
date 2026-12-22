// MODÈLE DE CODE (pas un épisode) : à copier dans video/src/episode/ puis à réécrire pour le thème du jour.
import {Shot} from '../scene/camera';
import {L, W} from '../data/time';
export const SHOTS: Shot[] = [
	{t: 0, size: 'medium', on: 'sacha'},
	{t: W('l01', 'sans') - 0.05, size: 'close', on: 'nino'},
	{t: L('l02').start, size: 'medium', on: 'nino'},
	{t: L('l03').start, size: 'close', on: 'bertrand'},
	{t: L('l04').start, size: 'close', on: 'nino'},
	{t: L('l05').start, size: 'medium', on: 'sacha'},
	{t: L('l06').start, size: 'wide', move: 0.6},
	{t: L('l07').start, size: 'close', on: 'nino', hit: true},
	{t: L('l08').start, size: 'close', on: 'sacha'},
	{t: L('l09').start, size: 'wide', move: 0.7},
	{t: L('l10').start, size: 'medium', on: 'bertrand'},
	{t: L('l11').start, size: 'medium', on: 'sacha'},
	{t: L('l12').start, size: 'close', on: 'sacha'},
	{t: L('l13').start, size: 'close', on: 'bertrand'},
	{t: L('l14').start, size: 'medium', on: 'nino'},
	{t: W('l14', 'rond') - 0.05, size: 'close', on: 'sacha'},
];
