// Episode 010 — la tendance. The price is the height on a long escalator: every beat below is read by the panel, the scene and the sounds.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const cut = (id: string) => L(id).start - 0.06; // a shot starts just before the voice
const stop = L('l02').end - 0.1;
const low1 = W('l08', 'retombe') + 0.14;
const low3 = W('l08', 'haut') + 0.1;

export const B = {
	close: cut('l02'),
	stop, // the belt slows down, in his breath
	rest: stop + 0.42, // it stands still
	yes: cut('l03'),
	win: W('l03', 'il') - 0.12, // three steps lower: he throws his arms up
	calm: cut('l04'),
	jolt: L('l04').end + 0.06, // the belt starts again under his feet
	run2: cut('l05'),
	pass: W('l05', 'escargot') + 0.2, // the snail is level with him
	follow: L('l06').start - 0.2, // the view leaves with the snail
	arrow: W('l06', 'il') - 0.12,
	wink: W('l06', 'sens') + 0.02,
	sit: cut('l07'),
	lesson: cut('l08'),
	low1,
	low2: (low1 + low3) / 2,
	low3,
	name: cut('l09'),
	tag1: W('l09', 'creux') - 0.04,
	tag2: W('l09', 'montent') - 0.04,
	tag3: W('l09', 'montent') + 0.36,
	line: W('l09', 'une') - 0.34,
	trend: W('l09', 'tendance') + 0.16, // the line is complete
	when: cut('l10'),
	breathe: W('l11', 'souffle') - 0.06, // the price comes back down, the belt slows
	still: W('l11', 'souffle') + 0.5,
	buy: W('l11', 'et') - 0.02, // both feet on the step
	bar: W('l11', 'stop') - 0.02, // the stop locks
	under: W('l11', 'sous') - 0.04,
	ask: cut('l12'),
	tip: L('l12').end - 0.04, // the coin leans over the edge
	snap: L('l12').end + 0.26, // it breaks the bar, in the silence
	out: L('l13').start - 0.02,
	slide: W('l13', 'tu') - 0.14,
	landed: W('l13', 'descends') + 0.44,
	rule: cut('l14'),
	turn: W('l14', 'trade') - 0.06, // Bertrand turns round
	buttons: W('l14', 'son') - 0.1,
	shop: cut('l15'),
	open: L('l15').start + 0.06, // the shutter goes up
	sign: W('l15', 'tendance') - 0.02,
	look: L('l15').end + 0.1, // Nino, without a word
	mine: L('l15').end + 0.5, // his own hoodie
	us: L('l15').end + 0.98,
};

export const SFX: Cue[] = [
	{at: B.stop, fx: 'slow', gain: 0.4},
	{at: B.jolt, fx: 'clonk', gain: 0.62},
	{at: B.wink, fx: 'pop:1175', gain: 0.24},
	{at: B.low1, fx: 'bounce:520', gain: 0.32},
	{at: B.low2, fx: 'bounce:620', gain: 0.32},
	{at: B.low3, fx: 'bounce:740', gain: 0.32},
	{at: B.trend, fx: 'switch', gain: 0.4},
	{at: B.bar, fx: 'click', gain: 0.5},
	{at: B.snap, fx: 'snap', gain: 0.75},
	{at: B.buttons, fx: 'click', gain: 0.45},
	{at: B.open, fx: 'shutup', gain: 0.34},
	{at: B.mine, fx: 'ding', gain: 0.2, scene: true},
];
