import {Easing} from 'remotion';

// One theme object for the whole film (remotion-motion-graphics rule 9).
export const theme = {
	size: {w: 1080, h: 1920, sceneH: 820},
	color: {
		ink: '#24170F', // outline of everything drawn
		inkSoft: 'rgba(36,23,15,0.18)',
		wall: '#DCE3DA',
		wallShade: '#C9D2C7',
		desk: '#C89A68',
		deskTop: '#DDB283',
		deskShade: '#A97C4F',
		ui: '#F3F1EC', // app background (bottom half)
		card: '#FFFFFF',
		text: '#16130F',
		muted: '#857D72',
		red: '#E0433A',
		green: '#1FA971',
		blue: '#2F55D4', // bullish candle
		amber: '#F2B632', // bearish candle
		capFill: '#FFFFFF',
		capActive: '#FFD23F',
		pill: '#16130F',
	},
	font: {
		ui: 'Geist',
		caption: 'Rubik',
	},
	ease: {
		out: Easing.bezier(0.16, 1, 0.3, 1),
		inOut: Easing.bezier(0.65, 0, 0.35, 1),
		snap: Easing.bezier(0.2, 0.9, 0.1, 1),
		back: Easing.bezier(0.34, 1.56, 0.64, 1),
		enter: Easing.bezier(0.05, 0.7, 0.1, 1),
		exit: Easing.bezier(0.3, 0, 0.8, 0.15),
	},
} as const;
