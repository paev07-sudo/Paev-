// Episode 012 — les unités de temps. The water of the bath is the price: every beat below is read by the panel, the scene and the sounds.
import {Cue} from '../data/cue';
import {L, W} from '../data/time';

const cut = (id: string) => L(id).start - 0.06; // a shot starts just before the voice
const out = L('l02').end + 0.05;
const again = L('l13').end - 0.2; // two fingers close, everything goes back

export const B = {
	surf: W('l01', 'surfe') - 0.12, // the wave is at its top, he has bought
	zoom: cut('l02'), // the mentor, close
	peek: W('l02', 'petit') - 0.12, // a tiny step back: the sun has an eye
	out, // everything goes back, above and below
	land: out + 1.15,
	bath: cut('l03'),
	knock: W('l03', 'frappe') - 0.04,
	what: cut('l04'),
	bought: W('l04', 'acheté') - 0.12,
	minute: cut('l05'), // back to one candle = one minute
	min1: W('l05', 'minute') - 0.12,
	min2: W('l05', 'vague') - 0.14, // it goes up
	hour: cut('l06'), // one candle = one hour
	hour1: W('l06', 'heure') - 0.12,
	hour2: W('l06', 'bain') - 0.14, // it goes down
	empties: W('l06', 'et') - 0.08, // the wide shot of the drain
	drain: W('l06', 'vide') - 0.06,
	empty: L('l07').start + 0.12, // 27 920
	oops: cut('l07'),
	plug: W('l07', 'bouchon') - 0.12, // he lifts it out of the water
	pipe: cut('l08'), // the camera goes down with the money
	gone: W('l08', 'partis') - 0.1,
	big: cut('l09'), // back to one hour
	tap: W('l09', 'regarde') - 0.1, // the tap opens
	up: W('l09', 'monte') - 0.1,
	down: W('l09', 'descend') - 0.1,
	small: cut('l10'), // five minutes
	dip: W('l10', 'petit') + 0.1, // the price breathes
	wait: W('l10', 'attends') - 0.14,
	turn: W('l11', 'remplit') + 0.05, // it starts again
	press: W('l11', 'vague') - 0.06,
	stand: W('l11', 'surfe') - 0.22, // he jumps on his feet
	top: W('l11', 'surfe') + 0.34, // 27 995, and he stays up there
	rule: cut('l12'),
	rule1: W('l12', 'grand') - 0.12,
	once: cut('l13'),
	again, // everything goes back once more
	soup: again + 1.2,
	paper: L('l14').start - 0.1, // the newspaper goes down
	spoon: W('l14', 'trader') - 0.1,
	lift: W('l14', 'soupe') - 0.24, // the bath is in the spoon
	stare: L('l14').end + 0.06, // nobody speaks: Bertrand and the eye
};

export const SFX: Cue[] = [
	{at: 0.1, fx: 'wave', gain: 0.16},
	{at: B.out, fx: 'slide', gain: 0.26},
	{at: B.land, fx: 'duck', gain: 0.28},
	{at: B.hour, fx: 'pop:520', gain: 0.18},
	{at: B.drain, fx: 'drain', gain: 0.3},
	{at: B.plug, fx: 'plug', gain: 0.22, scene: true},
	{at: B.tap, fx: 'tap:2.6', gain: 0.1},
	{at: B.press, fx: 'click', gain: 0.32},
	{at: B.stand, fx: 'splash', gain: 0.2},
	{at: B.again, fx: 'slide', gain: 0.26},
	{at: B.lift, fx: 'spoon', gain: 0.2},
	{at: B.stare + 0.62, fx: 'duck', gain: 0.24, scene: true},
];
