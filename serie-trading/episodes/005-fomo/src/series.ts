// The market of episode 005 (fictional). The price hits 50 three times, leaves in one giant candle, comes back
// to 50, holds, and leaves again. Nino and Sacha live through the same candles.
import {Candle} from '../ui/kit';

const k = (o: number, h: number, l: number, c: number): Candle => ({o, h, l, c});

export const DATA: Candle[] = [
	k(48.0, 48.9, 47.6, 48.6),
	k(48.6, 50.0, 48.4, 49.6),
	k(49.6, 49.9, 48.7, 49.0),
	k(49.0, 49.3, 47.6, 47.9),
	k(47.9, 48.5, 47.1, 47.4),
	k(47.4, 49.2, 47.2, 49.0),
	k(49.0, 50.0, 48.6, 49.5),
	k(49.5, 49.8, 48.3, 48.6),
	k(48.6, 50.0, 48.4, 50.0),
	k(50.0, 60.4, 49.7, 60.0), // 9: the giant green candle, +20 %
	k(60.0, 60.3, 57.0, 57.4),
	k(57.4, 57.8, 54.2, 54.6),
	k(54.6, 55.0, 51.6, 52.0),
	k(52.0, 52.3, 49.3, 50.0), // 13: back to 50, and it holds
	k(50.0, 53.6, 49.8, 53.2),
	k(53.2, 57.0, 52.8, 56.6),
	k(56.6, 60.4, 56.2, 60.0),
	k(60.0, 63.4, 59.7, 63.0), // 17
];

// What if it never comes back? Same start, another end (hypothetical).
export const GHOST: Candle[] = [
	...DATA.slice(0, 10),
	k(60.0, 63.4, 59.6, 63.0),
	k(63.0, 63.8, 61.6, 62.2),
	k(62.2, 66.4, 62.0, 66.0),
	k(66.0, 70.4, 65.7, 70.0),
	k(70.0, 71.0, 68.4, 69.0),
	k(69.0, 74.2, 68.8, 73.6),
];
