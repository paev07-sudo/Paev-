// Bottom panel of episode 009: one flat, seen in section under the office, from the first image to the last (see Flat.tsx).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION, L, W} from '../data/time';
import {END} from '../scene/camera';
import {Notice, Rule} from '../ui/blocks';
import {CTA_PILL, FormationCTA} from '../ui/cta';
import {C, Pill, ci} from '../ui/kit';
import {B} from './beats';
import {Flat, Front} from './Flat';
import {Click, Money} from './Money';

export const Panel: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const end = DURATION + 1;
	return (
		<div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 1100, background: C.ui}}>
			<div style={{position: 'absolute', left: 0, top: -820, width: 1080, height: 1920}}>
				{t < END ? (
					<>
						<Flat t={t} />
						<Click t={t} />
						<Front t={t} />
						<Money t={t} />
						{t >= B.rule && t < B.ask ? (
							<div style={{opacity: ci(t, B.ask - 0.16, B.ask, 1, 0)}}>
								<Rule t={t} at={B.rule} top={1086} size={58}>
									AVANT DE CLIQUER,
									<br />
									CHERCHE LES BOSSES
								</Rule>
							</div>
						) : null}
					</>
				) : null}
				<FormationCTA t={t} start={END} end={end} tapT={W('cta', 'bio')} />
				<Pill
					t={t}
					items={[
						{a: -1, b: L('l03').start - 0.05, text: 'J’ACHÈTE, ÇA BAISSE !'},
						{a: L('l03').start - 0.05, b: B.bumps, text: 'LE VOISIN DU DESSOUS'},
						{a: B.bumps, b: B.ceiling, text: '3 BOSSES, 1 PRIX'},
						{a: B.ceiling, b: B.where, text: 'PLAFOND = RÉSISTANCE'},
						{a: B.where, b: B.low, text: 'TROP PRÈS DU PLAFOND'},
						{a: B.low, b: B.buyLow, text: 'PLANCHER = SUPPORT'},
						{a: B.buyLow, b: B.stop - 0.1, text: 'ACHETER AU PLANCHER ?'},
						{a: B.stop - 0.1, b: B.rule, text: 'OUI, AVEC UN STOP'},
						{a: B.rule, b: B.ask, text: 'LA RÈGLE DU JOUR'},
						{a: B.ask, b: B.crash, text: 'ET S’IL CASSE ?'},
						{a: B.crash, b: L('l13').start, text: 'IL A CASSÉ LE PLAFOND !'},
						{a: L('l13').start, b: B.hello, text: 'SOUVENT, LE NOUVEAU PLANCHER'},
						{a: B.hello, b: END, text: 'LE VOISIN DU DESSUS'},
						{a: END, b: end, text: CTA_PILL},
					]}
				/>
				<Notice />
			</div>
		</div>
	);
};
