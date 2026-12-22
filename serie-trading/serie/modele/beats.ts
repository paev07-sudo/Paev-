// MODÈLE DE CODE (pas un épisode) : à copier dans video/src/episode/ puis à réécrire pour le thème du jour.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';
export const B = {
	gauge: 0.25,
	lot: W('l02', 'lot') - 0.1,
	ask: W('l03', 'combien') - 0.1,
	pip: W('l05', 'lot') - 0.1,
	pipVal: W('l05', '10') - 0.1,
	stop: W('l06', 'stop') - 0.1,
	risk: W('l06', 'fait') - 0.1,
	stamp: W('l07', 'mais') - 0.05,
	r1: W('l08', 'risques') - 0.1,
	r2: W('l09', 'divisé') - 0.1,
	r3: W('l09', '0,1') - 0.15,
	c1: L('l10').start + 0.15,
	c2: W('l11', 'alors') - 0.15,
	rule: W('l12', 'taille') - 0.15,
	k1: L('l13').start + 0.1,
	k2: W('l13', 'calcule') - 0.15,
};
export const SFX: Cue[] = [
	{at: B.lot, fx: 'click'},
	{at: B.risk, fx: 'down', gain: 0.3},
	{at: B.stamp, fx: 'thud', gain: 0.5},
	{at: B.r3, fx: 'pop:1175', gain: 0.26},
	{at: B.c2, fx: 'pop:988', gain: 0.22},
	{at: B.k2, fx: 'ding', gain: 0.25},
];
