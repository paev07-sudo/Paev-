import {SHOTS} from '../episode/camera';
import {LINES, Word} from './time';

// caption-styles: active word colour captions, "Yellow outline" preset; active word switches 1 frame early.
// Pages of 1-4 words on one line. Hard breaks: punctuation, silences over 0.4 s. Inside a phrase the breaks are
// chosen all together (lowest cost): never between a number and its unit, never after a small word
// ("le", "de", "à"...), no page too short to read.
export type Page = {words: Word[]; s: number; e: number};
const MAX_CHARS = 19;
const SMALL = /^(le|la|les|un|une|des|du|de|d'|à|a|au|aux|en|et|ou|où|ton|ta|tes|mon|ma|mes|son|sa|ses|ce|cet|cette|ces|que|qu'|qui|si|ne|pas|plus|par|pour|sur|sous|dans|avec|sans|je|tu|il|elle|on|nous|vous|ils|elles|c'est|j'ai|est|très|trop|se|te|me|lui|y|mais|donc|car|alors)$/i;
const UNIT = /^(pips?|lots?|euros?|dollars?|points?|fois|jours?|semaines?|mois|ans?|heures?|minutes?|secondes?|bougies?|trades?|actions?|règles?|erreurs?|étapes?)\b/i;
const bare = (w: string) => w.replace(/[\s\u00a0\u202f]+[?!:;.…]+$/, '').replace(/[.,…?!:;»]+$/, '');
const numeric = (w: string) => /\d$/.test(bare(w));

export const buildPages = (): Page[] => {
	const pages: Page[] = [];
	for (const l of LINES) {
		const chunks: Word[][] = [];
		l.words.forEach((w, i) => {
			const prev = l.words[i - 1];
			if (!prev || /[,.?!:;…]$/.test(prev.w) || w.s - prev.e > 0.4) chunks.push([]);
			chunks[chunks.length - 1].push(w);
		});
		// a first word that flashes by ("Moi,") is read with what follows it
		for (let i = 0; i + 1 < chunks.length; i++) {
			const both = [...chunks[i], ...chunks[i + 1]];
			if (chunks[i + 1][0].s - chunks[i][0].s < 0.35 && both.length <= 4 && both.map((w) => w.w).join(' ').length <= MAX_CHARS) chunks.splice(i, 2, both);
		}
		for (const ws of chunks) {
			const n = ws.length;
			const best: {cost: number; from: number}[] = [{cost: 0, from: 0}];
			for (let j = 1; j <= n; j++) {
				best[j] = {cost: Infinity, from: j - 1};
				for (let i = Math.max(0, j - 4); i < j; i++) {
					const len = ws.slice(i, j).reduce((a, w) => a + w.w.length + 1, -1);
					if (len > MAX_CHARS && j - i > 1) continue;
					let c = best[i].cost + 1;
					const last = ws[j - 1];
					if (j < n && SMALL.test(bare(last.w))) c += 3;
					if (j < n && numeric(last.w) && UNIT.test(ws[j].w)) c += 20;
					if (ws[j - 1].e - ws[i].s < 0.35 && n > 1) c += 2;
					c += Math.abs(len - 12) * 0.05;
					if (c < best[j].cost) best[j] = {cost: c, from: i};
				}
			}
			const cuts: number[] = [];
			for (let j = n; j > 0; j = best[j].from) cuts.unshift(best[j].from);
			cuts.forEach((from, k) => {
				const words = ws.slice(from, cuts[k + 1] ?? n);
				pages.push({words, s: words[0].s, e: words[words.length - 1].e});
			});
		}
	}
	// each page stays until the next one starts (no flicker in short gaps), at most 0.5 s after its last word, and it
	// leaves with the shot: once the words are said, a cut to another face must not make that face say them
	return pages.map((p, i) => {
		const cut = SHOTS.find((s) => !s.move && s.t >= p.e - 0.02)?.t ?? Infinity;
		return {...p, e: Math.min(p.e + 0.5, pages[i + 1]?.s ?? Infinity, cut)};
	});
};
