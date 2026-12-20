import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Scene} from './Scene';
import {Captions} from './Captions';
import {Panel} from './episode/Panel';
import {theme} from './theme';

export const Episode: React.FC<{audio: string}> = ({audio}) => (
	<AbsoluteFill style={{background: theme.color.ui}}>
		<Scene />
		<Panel />
		{/* seam shadow between the scene and the app */}
		<div style={{position: 'absolute', left: 0, right: 0, top: 820, height: 18, background: 'linear-gradient(rgba(0,0,0,0.18), rgba(0,0,0,0))'}} />
		<Captions y={642} />
		<Audio src={staticFile(audio)} />
	</AbsoluteFill>
);
