// Fixed end card of the series: "Ma formation · lien en bio". Same look in every episode.
import React from 'react';
import {C, E, GEIST, ci, show} from './kit';

export const CTA_PILL = 'MA FORMATION · LIEN EN BIO';

export const FormationCTA: React.FC<{t: number; start: number; end: number; tapT: number}> = ({t, start, end, tapT}) => {
	if (t < start - 0.1) return null;
	const S = {s5: start, end};
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 940, fontFamily: GEIST, ...show(t, S.s5, S.end)}}>
						<div style={{background: C.card, borderRadius: 30, padding: '44px 40px', boxShadow: '0 10px 30px rgba(40,30,20,0.10)', textAlign: 'center'}}>
							<div style={{fontSize: 34, fontWeight: 700, color: C.green, letterSpacing: '0.08em'}}>MA FORMATION</div>
							<div style={{fontSize: 70, fontWeight: 800, color: C.text, lineHeight: 1.1, marginTop: 10}}>La méthode complète, pas à pas</div>
							<div style={{display: 'flex', justifyContent: 'center', gap: 14, marginTop: 28}}>
								{['Stop', 'Risque', 'Discipline'].map((k, i) => (
									<div
										key={k}
										style={{
											fontSize: 32,
											fontWeight: 700,
											color: C.text,
											background: '#EFEBE3',
											borderRadius: 999,
											padding: '10px 26px',
											opacity: ci(t, S.s5 + 0.25 + i * 0.12, S.s5 + 0.5 + i * 0.12, 0, 1),
											translate: `0 ${ci(t, S.s5 + 0.25 + i * 0.12, S.s5 + 0.5 + i * 0.12, 14, 0, E.out)}px`,
										}}
									>
										✓ {k}
									</div>
								))}
							</div>
							<div style={{display: 'flex', justifyContent: 'center', marginTop: 36, position: 'relative'}}>
								<div
									style={{
										background: t < tapT ? C.green : '#2A2620',
										color: '#fff',
										fontSize: 46,
										fontWeight: 800,
										padding: '24px 64px',
										borderRadius: 999,
										display: 'flex',
										alignItems: 'center',
										gap: 16,
										scale: `${(1 - Math.max(0, 1 - Math.abs(t - tapT) / 0.12) * 0.06) * (1 + 0.03 * Math.sin(t * 6) * (t < tapT ? 1 : 0))}`,
									}}
								>
									<svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round">
										<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
										<path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
									</svg>
									{t < tapT ? 'Lien en bio' : 'Lien en bio ✓'}
								</div>
								{/* tap cursor */}
								<div
									style={{
										position: 'absolute',
										left: '58%',
										top: 40,
										width: 46,
										height: 46,
										borderRadius: 23,
										background: 'rgba(22,19,15,0.25)',
										border: '4px solid rgba(255,255,255,0.9)',
										translate: `${ci(t, S.s5 + 0.3, tapT, 120, 0, E.inOut)}px ${ci(t, S.s5 + 0.3, tapT, 90, 0, E.inOut)}px`,
										opacity: ci(t, S.s5 + 0.2, S.s5 + 0.4, 0, 1) * ci(t, tapT + 0.5, tapT + 0.8, 1, 0),
										scale: `${1 - Math.max(0, 1 - Math.abs(t - tapT) / 0.1) * 0.25}`,
									}}
								/>
							</div>
						</div>
					</div>
	);
};

export const Disclaimer: React.FC = () => (
	<div style={{position: 'absolute', left: 60, right: 60, top: 1812, textAlign: 'center', fontFamily: GEIST, fontSize: 22, fontWeight: 500, color: '#9A9286', lineHeight: 1.35}}>
		Exemple fictif, pas un conseil en investissement.
		<br />
		74 à 89 % des comptes CFD de particuliers perdent de l’argent (ESMA).
	</div>
);
