import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {CAPTION_FONT} from './fonts';
import {LINES, Word} from './data/time';
import {theme} from './theme';

const fontFamily = CAPTION_FONT;

// caption-styles: active word colour captions, "Yellow outline" preset.
// Pages of 2-4 words, break on punctuation and on silences over 0.4 s; active word switches 1 frame early.
type Page = {words: Word[]; s: number; e: number};

const buildPages = (): Page[] => {
	const pages: Page[] = [];
	for (const l of LINES) {
		let cur: Word[] = [];
		const flush = () => {
			if (cur.length) pages.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e});
			cur = [];
		};
		l.words.forEach((w, i) => {
			const prev = l.words[i - 1];
			if (cur.length && (cur.length >= 4 || cur.map((c) => c.w).join(' ').length + w.w.length + 1 > 17 || /,$/.test(prev?.w ?? '') || (prev && w.s - prev.e > 0.4) || /[.?!]$/.test(prev?.w ?? ''))) flush();
			cur.push(w);
		});
		flush();
	}
	// each page stays until the next one starts (no flicker in short gaps), at most 0.5 s after its last word
	return pages.map((p, i) => ({...p, e: Math.min(p.e + 0.5, pages[i + 1]?.s ?? p.e + 0.5)}));
};
const PAGES = buildPages();

export const Captions: React.FC<{y: number}> = ({y}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const lead = 1 / fps;
	const page = PAGES.find((p) => t >= p.s - lead && t < p.e);
	if (!page) return null;
	const age = t - (page.s - lead);
	return (
		<div
			style={{
				position: 'absolute',
				left: 120,
				right: 120,
				top: y,
				display: 'flex',
				justifyContent: 'center',
				flexWrap: 'wrap',
				columnGap: 18,
				fontFamily,
				fontWeight: 800,
				fontSize: 74,
				lineHeight: 1.05,
				color: theme.color.capFill,
				WebkitTextStroke: '10px #000',
				paintOrder: 'stroke fill',
				textShadow: '0 4px 0 rgba(0,0,0,0.55)',
				translate: `0 ${interpolate(age, [0, 0.12], [8, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: theme.ease.out})}px`,
				opacity: interpolate(age, [0, 0.07], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			}}
		>
			{page.words.map((w, i) => {
				const next = page.words[i + 1];
				const active = t >= w.s - lead && (next ? t < next.s - lead : true);
				return (
					<span key={i} style={{color: active ? '#FFE600' : theme.color.capFill, whiteSpace: 'pre'}}>
						{w.w}
					</span>
				);
			})}
		</div>
	);
};
