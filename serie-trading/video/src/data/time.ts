import tl from './timeline.json';
import {CastId} from '../rig/cast';

export type Word = {w: string; s: number; e: number};
export type Cue = {s: number; e: number; v: string};
// `mamie` speaks from the panel (episode 012, serie/cast/mamie.md): she has a voice, but no seat in the office
export type Speaker = CastId | 'mamie';
export type Line = {id: string; who: Speaker; text: string; start: number; end: number; words: Word[]; mouth: Cue[]};

export const LINES = tl.lines as Line[];
export const VOICE_END = tl.duration;
export const OUTRO = 1.9; // CTA hold after the last word
export const DURATION = VOICE_END + OUTRO;

const byId = Object.fromEntries(LINES.map((l) => [l.id, l]));
export const L = (id: string) => {
	const l = byId[id];
	if (!l) throw new Error('no line ' + id);
	return l;
};
// Start time of the first displayed word containing `needle` (case-insensitive) in a line; `nth` = 1 for its second appearance.
export const W = (id: string, needle: string, which: 's' | 'e' = 's', nth = 0) => {
	const l = L(id);
	const n = needle.toLowerCase();
	const w = l.words.filter((x) => x.w.toLowerCase().includes(n))[nth];
	if (!w) throw new Error(`no word "${needle}" in ${id}: ${l.text}`);
	return w[which];
};

export const speakingAt = (t: number): Line | undefined => LINES.find((l) => t >= l.start && t < l.end);

export const visemeAt = (who: Speaker, t: number) => {
	for (const l of LINES) {
		if (l.who !== who || t < l.start - 0.05 || t > l.end + 0.05) continue;
		const c = l.mouth.find((m) => t >= m.s && t < m.e);
		return (c?.v ?? 'X') as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';
	}
	return 'X' as const;
};

// 0..1 "how open is the mouth" around t, used to bob the head with the speech.
const OPEN: Record<string, number> = {A: 0, B: 0.3, C: 0.6, D: 1, E: 0.7, F: 0.4, G: 0.3, H: 0.7, X: 0};
export const energyAt = (who: Speaker, t: number) => {
	let s = 0;
	for (let k = -3; k <= 0; k++) s += OPEN[visemeAt(who, t + k / 30)] ?? 0;
	return s / 4;
};
