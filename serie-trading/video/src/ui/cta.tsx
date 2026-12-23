// Fixed end card of the series: "Rejoins ma formation · lien en bio". Same look in every episode.
import React from 'react';
import {W} from '../data/time';
import {C, E, GEIST, ci, show} from './kit';

export const CTA_PILL = 'MA FORMATION · LIEN EN BIO';

// Each box is ticked on its word of the closing line.
const BOXES = [
	['Tous les détails', 'détails'],
	['Gérer ton argent', 'gérer'],
] as const;

export const FormationCTA: React.FC<{t: number; start: number; end: number; tapT: number}> = ({t, start, end, tapT}) => {
	if (t < start - 0.1) return null;
	const S = {s5: start, end};
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 940, fontFamily: GEIST, ...show(t, S.s5, S.end)}}>
						<div style={{background: C.card, borderRadius: 30, padding: '44px 40px', boxShadow: '0 10px 30px rgba(40,30,20,0.10)', textAlign: 'center'}}>
							<div style={{fontSize: 34, fontWeight: 700, color: C.greenText, letterSpacing: '0.08em'}}>LA MÉTHODE COMPLÈTE</div>
							<div style={{fontSize: 78, fontWeight: 800, color: C.text, lineHeight: 1.1, marginTop: 10, whiteSpace: 'nowrap', letterSpacing: '-0.02em'}}>Rejoins ma formation</div>
							<div style={{fontSize: 38, fontWeight: 600, color: C.muted, marginTop: 10}}>Stop · Risque · Discipline</div>
							<div style={{display: 'flex', justifyContent: 'center', gap: 26, marginTop: 28}}>
								{BOXES.map(([label, word], i) => {
									const at = W('cta', word) - 0.05;
									const k = ci(t, at, at + 0.22, 0, 1, E.back);
									return (
										<div
											key={label}
											style={{
												display: 'flex',
												alignItems: 'center',
												gap: 14,
												fontSize: 36,
												fontWeight: 700,
												color: C.text,
												background: '#EFEBE3',
												borderRadius: 999,
												padding: '11px 28px 11px 16px',
												opacity: ci(t, S.s5 + 0.25 + i * 0.12, S.s5 + 0.5 + i * 0.12, 0, 1),
												translate: `0 ${ci(t, S.s5 + 0.25 + i * 0.12, S.s5 + 0.5 + i * 0.12, 14, 0, E.out)}px`,
												scale: `${1 + Math.max(0, 1 - Math.abs(t - at - 0.1) / 0.16) * 0.07}`,
											}}
										>
											<svg width={42} height={42} viewBox="0 0 42 42">
												<circle cx={21} cy={21} r={17.5} fill="#fff" stroke="#B9B1A4" strokeWidth={4} />
												<g transform={`translate(21,21) scale(${k})`}>
													<circle r={19.5} fill={C.greenText} />
													<path d="M-8.5,0.5 L-2.5,6.5 L9,-6" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
												</g>
											</svg>
											{label}
										</div>
									);
								})}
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
