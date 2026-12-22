import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {CAPTION_FONT} from './fonts';
import {buildPages} from './data/pages';
import {theme} from './theme';

const fontFamily = CAPTION_FONT;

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
