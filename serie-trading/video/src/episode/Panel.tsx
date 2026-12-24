// Bottom panel of episode 007: the suspect's photo, what the app knows, the notebook, the rule, the other notebook.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, W} from '../data/time';
import {END} from '../scene/camera';
import {Notice, Stamp} from '../ui/blocks';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {C, Pill} from '../ui/kit';
import {B} from './beats';
import {AppList, BertrandPad, NinoPad} from './Pad';
import {LineUp} from './Suspect';

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const landed = 0.16; // what lands on something waits for the hit before the thing below is taken away
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < B.trades ? <LineUp t={t} /> : null}
				{t >= B.trades && t < B.book + landed ? <AppList t={t} /> : null}
				{t >= B.book && t < B.cover + landed ? <NinoPad t={t} /> : null}
				{t >= B.stamp - 0.05 && t < B.cover + landed ? <Stamp t={t} at={B.stamp} top={1290} text="PAS DE TRADE" /> : null}
				{t >= B.cover && t < END ? <BertrandPad t={t} /> : null}
				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.trades, text: 'QUI EST LE COUPABLE ?'},
						{a: B.trades, b: B.why, text: '5 TRADES SUR LE GOLD'},
						{a: B.why, b: B.book, text: 'ET POURQUOI ?'},
						{a: B.book, b: B.light2, text: 'LE CARNET DE NINO'},
						{a: B.light2, b: B.rule, text: "COUPABLE : L'ENNUI"},
						{a: B.rule, b: B.cover, text: 'LA RÈGLE DU JOUR'},
						{a: B.cover, b: END, text: 'LE CARNET DE BERTRAND'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
