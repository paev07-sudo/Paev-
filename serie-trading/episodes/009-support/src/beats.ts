// Episode 009 — supports et résistances. The gold lives downstairs: every beat below is read by the panel, the scene and the sounds.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const boom1 = W('l01', 'achète', 'e') + 0.06; // in the silence after the comma
const boom2 = L('l03').end + 0.14;
const crash = L('l12').end + 0.86;

export const B = {
	buy: W('l01', 'achète') + 0.02, // Nino's click, 10 $ under the ceiling
	boom1,
	floor1: W('l01', 'redescend') + 0.3,
	noise: L('l02').start - 0.08, // cut: Bertrand
	neighbour: W('l03', 'voisin') - 0.1,
	jump2: boom2 - 0.44,
	boom2,
	floor2: boom2 + 0.52,
	bumps: W('l04', 'trois') - 0.04, // 1, 2, 3 on the ceiling
	price: W('l04', 'même') - 0.06,
	ceiling: L('l05').start,
	res: W('l05', 'résistance') - 0.04,
	where: L('l06').start - 0.04,
	up: W('l07', '10') - 0.06,
	down: W('l07', '50') - 0.06,
	low: L('l08').start - 0.06,
	hop: W('l08', 'rebondit', 'e') - 0.3, // he lands in the breath after the word
	sup: W('l08', 'support') - 0.06,
	buyLow: W('l09', 'achète') - 0.05,
	slide: W('l09', 'plancher') - 0.12,
	blind: W('l09', 'fermés') - 0.12,
	open: W('l10', 'ouverts') - 0.02,
	stop: W('l10', 'stop') - 0.05,
	rule: L('l11').start - 0.06,
	look: W('l11', 'bosses') - 0.1,
	top: W('l11', 'haut') - 0.1,
	bottom: W('l11', 'bas') - 0.1,
	ask: L('l12').start - 0.06,
	helmet: W('l12', 'casse') + 0.1,
	hush: L('l12').end + 0.12, // cut: everybody looks down
	crash,
	land: crash + 0.78,
	turn: W('l13', 'plancher') - 0.06, // résistance becomes support
	hello: L('l14').start - 0.06,
	cup: W('l14', 'petit') - 0.12,
	smile: L('l14').end + 0.22,
};

export const SFX: Cue[] = [
	{at: B.boom1, fx: 'boom', gain: 0.9},
	{at: B.boom2, fx: 'boom', gain: 0.9},
	{at: B.bumps, fx: 'pops3', gain: 0.16},
	{at: B.res, fx: 'switch', gain: 0.4},
	{at: B.down, fx: 'down', gain: 0.26},
	{at: B.hop + 0.36, fx: 'boing', gain: 0.16},
	{at: B.sup, fx: 'switch', gain: 0.4},
	{at: B.stop, fx: 'click', gain: 0.5},
	{at: B.helmet, fx: 'click', gain: 0.5},
	{at: B.crash, fx: 'crack', gain: 0.85, scene: true},
	{at: B.turn, fx: 'switch', gain: 0.4},
	{at: B.smile, fx: 'ding', gain: 0.22, scene: true},
];
