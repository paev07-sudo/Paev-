import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BASE_POSE, Character, EMO, arm} from './rig/Character';
import {CAST} from './rig/cast';

// Transparent portraits of the mentor for the sales website (does not change the locked look).
export const SitePortrait: React.FC<{pose: 'explain' | 'rule'}> = ({pose}) => {
	const p =
		pose === 'explain'
			? {...BASE_POSE, ...EMO.happy, ...arm('l', 'open'), ...arm('r', 'open')}
			: {...BASE_POSE, ...EMO.happy, ...arm('l', 'count1'), lookX: -0.3};
	return (
		<AbsoluteFill style={{background: 'transparent'}}>
			<svg viewBox="-230 -200 460 560" width={920} height={1120}>
				<defs>
					<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0.78" stopColor="#fff" />
						<stop offset="1" stopColor="#000" />
					</linearGradient>
					<mask id="m">
						<rect x={-300} y={-300} width={600} height={700} fill="url(#fade)" />
					</mask>
				</defs>
				<g mask="url(#m)">
					<Character spec={CAST.sacha} pose={p} viseme="E" blink={0} breath={0} layer="body" />
					<Character spec={CAST.sacha} pose={p} viseme="E" blink={0} breath={0} layer="arms" />
				</g>
			</svg>
		</AbsoluteFill>
	);
};
