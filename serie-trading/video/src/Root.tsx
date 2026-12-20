import React from 'react';
import {Composition, Still} from 'remotion';
import {CastSheet} from './CastSheet';
import {SitePortrait} from './SitePortrait';
import {Episode} from './Episode';
import {DURATION} from './data/time';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="Episode"
				component={Episode}
				durationInFrames={Math.ceil(DURATION * 30)}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{audio: 'audio/mix.wav'}}
			/>
			<Still id="CastSheet" component={CastSheet} width={1080} height={1920} />
			<Still id="SitePortrait" component={SitePortrait} width={920} height={1120} defaultProps={{pose: 'explain' as const}} />
		</>
	);
};
