// Episode 011: what the numbers do. One bar, one price: 16 px for 1 $, in the panel's own pixels.
import {E, ci} from '../ui/kit';
import {B} from './beats';

export const FRAME = {x: 120, y: 880, w: 840, h: 600, r: 38} as const;
export const FLOOR = 1436; // the platform
export const PX = 16; // px per dollar
export const Y = (p: number) => 1388 - (p - 3640) * PX;
export const OPEN = 3640, HIGH = 3665, CLOSE = 3645, BUY = 3660;
export const S = 0.47; // scale of the small characters
export const LIFT_X = 290; // where he stands
export const C1 = 506, C2 = 624, CW = 96; // the two candles
export const FALL = 0.26;

const wave = (t: number, f: number, p = 0) => Math.sin(t * f + p);
const shake = (t: number) => 0.55 * wave(t, 37) + 0.45 * wave(t, 53, 1.3);

// how hard it is: 0 calm .. 1 he cannot any more
export const strain = (t: number) => (t < B.drop ? 0.25 * ci(t, B.jerk, B.lock, 0, 1) + 0.35 * ci(t, B.press, B.heavy, 0, 1, E.inOut) + 0.4 * ci(t, B.heavy, B.drop - 0.3, 0, 1, E.inOut) : Math.max(0, 1 - (t - B.drop) / 2.2));

// first candle: the price is where he holds the bar
export const price1 = (t: number): number => {
	if (t < B.drop) {
		const p = 3653.8 - 1.5 * ci(t, B.jerk - 0.17, B.jerk, 0, 1, E.inOut) + 7.7 * ci(t, B.jerk, B.lock, 0, 1, E.back) + 5 * ci(t, B.press + 0.2, B.heavy + 0.1, 0, 1, E.inOut);
		return Math.min(HIGH, p - (t > B.lock ? Math.abs(shake(t)) * 0.16 * (0.4 + strain(t)) : 0));
	}
	const x = (t - B.drop) / FALL;
	if (x < 1) return HIGH - (HIGH - CLOSE) * x * x;
	const u = t - B.bang;
	return CLOSE + 1.1 * Math.exp(-u * 9) * Math.abs(Math.sin(u * 17));
};
export const high1 = (t: number) => (t < B.drop ? price1(t) : HIGH);

// second candle: she takes the bar with one hand, it only goes up, then it holds
export const price2 = (t: number): number => {
	const a = ci(t, B.lift, B.lift + 0.5, 0, 0.3, E.inOut);
	const b = ci(t, B.lift + 0.42, B.hold, 0, 0.27, E.inOut);
	const c = ci(t, B.hold - 0.1, B.top, 0, 0.43, E.inOut);
	return CLOSE + (HIGH - CLOSE) * (a + b + c);
};
export const lifted = (t: number) => t >= B.lift;
export const priceNow = (t: number) => (lifted(t) ? price2(t) : price1(t));

// px between the platform and the bar
export const barH = (t: number) => FLOOR - Y(priceNow(t));
// his hips: he bends, catches the bar low, then straightens up to the tip of his toes
export const hip = (t: number) => 150 - 24 * ci(t, B.jerk - 0.17, B.jerk, 0, 1, E.inOut) - 32 * ci(t, B.jerk, B.lock, 0, 1, E.out) + 78 * ci(t, B.press + 0.2, B.heavy + 0.1, 0, 1, E.inOut);
// the bar in the frame of his body (rig units, 0 = the middle of his face)
export const barBody = (t: number) => 404 - (barH(Math.min(t, B.drop - 0.001)) - hip(t)) / S;

// the clock of the candle, in real seconds
export const left1 = (t: number) => Math.max(0, Math.ceil(B.bell1 - t - 0.02));
export const left2 = (t: number) => Math.max(0, Math.ceil(B.bell2 - t - 0.02));

// 5 ounces: 1 $ = 5 $ on the account
export const gain = (t: number) => (price1(t) - BUY) * 5;

// the old lady: she comes from the left, stops behind him, and leaves with the bar
export const GX = LIFT_X - 14;
export const grannyX = (t: number) => {
	const come = ci(t, B.lift - 1.35, B.lift - 0.2, 0, 1, (x) => 1 - (1 - x) ** 1.6);
	const go = ci(t, B.japan + 0.1, B.japan + 1.9, 0, 1, (x) => x ** 1.5);
	return 40 + (GX - 40) * come - 330 * go;
};
export const walking = (t: number) => (t < B.lift - 0.25 || t > B.japan + 0.1 ? 1 : 0);
