// Forty trades as forty tiles: a green tick on one side, a toll on the other. First they turn over, later they fall.
import React from 'react';
import {hash, lerp} from '../rig/anim';
import {C, E, GEIST, SAFE, ci, money} from '../ui/kit';
import {Piece} from '../ui/markets';
import {B} from './beats';

const COLS = 10;
const W = 77;
const H = 99;
const GX = (SAFE.width - COLS * W) / (COLS - 1);
const GY = 9;
const TOP = 1050;
const tile = (i: number) => ({x: SAFE.left + (i % COLS) * (W + GX), y: TOP + Math.floor(i / COLS) * (H + GY)});

// The barrier of the toll as a pictogram, 60 px wide.
export const MiniGate: React.FC<{down?: number}> = ({down = 1}) => (
	<g>
		<rect x={-30} y={-12} width={12} height={44} rx={3} fill="#F2B632" stroke={C.ink} strokeWidth={4} />
		<g transform={`rotate(${-70 * (1 - down)} -24 0)`}>
			<rect x={-30} y={-9} width={62} height={17} rx={5} fill="#fff" stroke={C.ink} strokeWidth={4} />
			<path d="M-14,-7 h12 l-4,13 h-12 Z M10,-7 h12 l-4,13 h-12 Z" fill="#E0392E" />
		</g>
	</g>
);
const Tick: React.FC<{s?: number}> = ({s = 1}) => <path d={`M${-19 * s},${1 * s} L${-6 * s},${15 * s} L${20 * s},${-15 * s}`} fill="none" stroke={C.greenText} strokeWidth={10 * s} strokeLinecap="round" strokeLinejoin="round" />;

const Tile: React.FC<{x: number; y: number; face: 'tick' | 'toll'; sx?: number; r?: number; s?: number; hot?: number}> = ({x, y, face, sx = 1, r = 0, s = 1, hot = 0}) => (
	<g transform={`translate(${x + W / 2},${y + H / 2}) rotate(${r}) scale(${s * sx},${s})`}>
		<rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} fill={face === 'tick' ? '#E3F6EC' : '#FDE9E6'} stroke={face === 'tick' ? '#8FD0AE' : '#E9A39C'} strokeWidth={3} />
		{hot > 0 ? <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} fill="#8FDDB6" opacity={hot} /> : null}
		{face === 'tick' ? (
			<Tick />
		) : (
			<g>
				<g transform="translate(0,-20)">
					<MiniGate />
				</g>
				<text y={39} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={29} letterSpacing="-0.02em" fill={C.redText}>
					−3 $
				</text>
			</g>
		)}
	</g>
);

const Svg: React.FC<{children: React.ReactNode; clip?: boolean}> = ({children, clip}) => (
	<svg width={1080} height={clip ? 1490 : 1920} viewBox={`0 0 1080 ${clip ? 1490 : 1920}`} style={{position: 'absolute', left: 0, top: 0}}>
		{children}
	</svg>
);

const Head: React.FC<{title: string; sub: string; label: string; value: string; pulse?: number; icon?: boolean}> = ({title, sub, label, value, pulse = 0, icon}) => (
	<div style={{position: 'absolute', left: SAFE.left, top: 892, width: SAFE.width, height: 140, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 10px 30px rgba(40,30,20,0.12)', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 22, fontFamily: GEIST, whiteSpace: 'nowrap'}}>
		{icon ? (
			<svg width={124} height={92} viewBox="-116 -88 232 176">
				<Piece m="nas" x={0} y={0} />
			</svg>
		) : null}
		<div style={{flex: 1}}>
			<div style={{fontSize: 46, fontWeight: 800, color: C.text, letterSpacing: '-0.01em'}}>{title}</div>
			<div style={{fontSize: 32, fontWeight: 600, color: C.muted}}>{sub}</div>
		</div>
		<div style={{textAlign: 'right'}}>
			<div style={{fontSize: 28, fontWeight: 700, color: C.muted, letterSpacing: '0.06em'}}>{label}</div>
			<div style={{fontSize: 80, lineHeight: 0.98, fontWeight: 800, color: C.redText, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', scale: `${1 + pulse * 0.12}`, transformOrigin: '100% 60%'}}>{value}</div>
		</div>
	</div>
);

// The first shot: forty times right, and an account in the red.
export const FLIP = 0.24;
export const Wins: React.FC<{t: number; lost: number; count: [number, number]}> = ({t, lost, count}) => (
	<>
		<Head icon title="NASDAQ" sub="40 trades, raison 40 fois" label="MON COMPTE" value={money(-40)} pulse={Math.max(0, 1 - Math.abs(t - lost - 0.1) / 0.22)} />
		<Svg>
			{Array.from({length: 40}, (_, i) => {
				const a = B.flip + ((i % COLS) * 0.045 + Math.floor(i / COLS) * 0.05);
				const k = ci(t, a, a + FLIP, 0, 1, E.inOut);
				// « 40 fois » : they light up one after the other
				const pop = Math.max(0, 1 - Math.abs(t - lerp(count[0], count[1], i / 39)) / 0.12);
				return <Tile key={i} {...tile(i)} face={k < 0.5 ? 'tick' : 'toll'} s={1 + pop * 0.1} hot={pop} sx={Math.max(0.03, Math.abs(Math.cos(k * Math.PI)))} />;
			})}
		</Svg>
	</>
);

// Fewer trades: 38 tolls fall, the two that stay get their tick back. The counter above follows the tolls still on the wall.
const KEEP = [13, 16];
const fallAt = (i: number) => B.fall + 0.04 + hash(i * 1.7) * 0.42;
export const Fewer: React.FC<{t: number}> = ({t}) => {
	const few = t >= B.best - 0.1;
	const grow = ci(t, B.best - 0.12, B.best + 0.22, 0, 1, E.back);
	const left = Array.from({length: 40}, (_, i) => i).filter((i) => KEEP.includes(i) || t < fallAt(i)).length;
	return (
		<>
			<Head title={`${left} trades`} sub={`${left} péages`} label="PÉAGE PAYÉ" value={money(-3 * left)} pulse={few ? Math.max(0, 1 - Math.abs(t - B.best) / 0.3) : 0} />
			<Svg clip>
				{Array.from({length: 40}, (_, i) => {
					const {x, y} = tile(i);
					const k = KEEP.indexOf(i);
					if (k >= 0) {
						const tx = SAFE.left + SAFE.width * (0.27 + 0.46 * k) - W / 2;
						const ty = 1265 - H / 2;
						const s = 1 + grow * 2.35;
						return (
							<g key={i} transform={`translate(${(tx - x) * grow},${(ty - y) * grow})`}>
								<g transform={`translate(${x + W / 2},${y + H / 2}) scale(${s})`}>
									<rect x={-W / 2 - 10 * grow} y={-H / 2} width={W + 20 * grow} height={H} rx={14} fill={few ? '#E3F6EC' : '#FDE9E6'} stroke={few ? '#4FB583' : '#E9A39C'} strokeWidth={3} />
									{few ? (
										<g>
											<g transform="translate(0,-19)">
												<Tick s={1.05} />
											</g>
											<g transform="translate(-23,24) scale(0.46)">
												<MiniGate />
											</g>
											<text x={17} y={33} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={19} fill={C.redText}>
												−3 $
											</text>
										</g>
									) : (
										<g>
											<g transform="translate(0,-20)">
												<MiniGate />
											</g>
											<text y={39} textAnchor="middle" fontFamily={GEIST} fontWeight={800} fontSize={29} letterSpacing="-0.02em" fill={C.redText}>
												−3 $
											</text>
										</g>
									)}
								</g>
							</g>
						);
					}
					const u = Math.max(0, t - fallAt(i));
					if (u > 0.9) return null;
					return <Tile key={i} x={x + (hash(i + 3) - 0.5) * 160 * u} y={y - 60 * Math.min(u, 0.12) * 4 * (1 - Math.min(u, 0.24) / 0.24) + 1500 * u * u} face="toll" r={(hash(i + 8) - 0.5) * 260 * u} />;
				})}
			</Svg>
		</>
	);
};
