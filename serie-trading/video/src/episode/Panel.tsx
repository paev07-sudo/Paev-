// Bottom panel of episode 008: forty ticks, the toll machine, the order screen, the climb, the two piles, the rule, the job.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, L, W} from '../data/time';
import {END} from '../scene/camera';
import {Notice} from '../ui/blocks';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {C, Pill} from '../ui/kit';
import {B, TEN} from './beats';
import {Fewer, Wins} from './Cells';
import {Climb} from './Climb';
import {Count} from './Count';
import {Job} from './Job';
import {Order, RuleCard} from './Order';
import {Terminal} from './Terminal';

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	const sum = L('l10').start - 0.06;
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < B.cut ? <Wins t={t} lost={W('l02', '40')} count={[W('l01', '40') - 0.1, W('l01', 'nasdaq')]} /> : null}
				{t >= B.cut && t < B.app ? <Terminal t={t} /> : null}
				{t >= B.app && t < B.road ? <Order t={t} /> : null}
				{t >= B.road && t < sum ? <Climb t={t} /> : null}
				{t >= sum && t < B.brake ? <Count t={t} /> : null}
				{t >= B.brake && t < B.rule ? <Fewer t={t} /> : null}
				{t >= B.rule && t < B.job ? <RuleCard t={t} step={TEN} /> : null}
				{t >= B.job && t < END ? <Job t={t} /> : null}
				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: B.cut, text: '40 FOIS RAISON, −40 $ ?'},
						{a: B.cut, b: B.app, text: 'LE PÉAGE INVISIBLE'},
						{a: B.app, b: B.spread, text: 'DEUX PRIX, UN ÉCART'},
						{a: B.spread, b: B.tap, text: 'LE SPREAD = UN PÉAGE'},
						{a: B.tap, b: B.road, text: 'DANS LE ROUGE TOUT DE SUITE'},
						{a: B.road, b: sum, text: 'IL AVAIT RAISON…'},
						{a: sum, b: B.more, text: 'UN TRADE = UN PÉAGE'},
						{a: B.more, b: B.brake, text: '80 TRADES = 80 PÉAGES'},
						{a: B.brake, b: B.rule, text: 'MOINS DE PÉAGES'},
						{a: B.rule, b: B.job, text: 'LA RÈGLE DU JOUR'},
						{a: B.job, b: END, text: 'BERTRAND A UNE IDÉE'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
