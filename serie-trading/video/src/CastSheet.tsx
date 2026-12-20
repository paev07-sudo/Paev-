import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BASE_POSE, Character, EMO, Emo, arm, ArmPose} from './rig/Character';
import {CAST, CastId} from './rig/cast';
import {Desk, DeskProps, DESK_Y, OfficeBack, SEATS} from './scene/Office';
import {Pose} from './rig/anim';
import {Viseme} from './rig/parts';
import {theme} from './theme';

type Who = {id: CastId; pose: Pose; viseme: Viseme};

export const Trio: React.FC<{who: Who[]; blink?: number}> = ({who, blink = 0}) => (
	<svg viewBox="0 0 1080 820" width={1080} height={820} style={{flexShrink: 0}}>
		<defs>
			<clipPath id="aboveDesk">
				<rect x={-200} y={-400} width={1480} height={DESK_Y + 416} />
			</clipPath>
		</defs>
		<OfficeBack />
		{who.map((w) => {
			const s = SEATS[w.id];
			return (
				<g key={w.id + 'b'} transform={`translate(${s.x},${s.y}) scale(${s.s})`}>
					<Character spec={CAST[w.id]} pose={w.pose} viseme={w.viseme} blink={blink} breath={0} layer="body" />
				</g>
			);
		})}
		<Desk />
		<DeskProps />
		<g clipPath="url(#aboveDesk)">
			{who.map((w) => {
				const s = SEATS[w.id];
				return (
					<g key={w.id + 'a'} transform={`translate(${s.x},${s.y}) scale(${s.s})`}>
						<Character spec={CAST[w.id]} pose={w.pose} viseme={w.viseme} blink={blink} breath={0} layer="arms" />
					</g>
				);
			})}
		</g>
	</svg>
);

const Portrait: React.FC<{id: CastId; emo: Emo; l?: ArmPose; r?: ArmPose; v?: Viseme; label: string; look?: number}> = ({id, emo, l = 'desk', r = 'desk', v = 'X', label, look = 0}) => {
	const pose = {...BASE_POSE, ...EMO[emo], ...arm('l', l), ...arm('r', r), lookX: look};
	return (
		<div style={{width: 250, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<svg viewBox="-190 -190 380 560" width={250} height={330} style={{background: '#E4EAE1', borderRadius: 18}}>
				<clipPath id={`pc-${id}-${label}`}>
					<rect x={-190} y={-190} width={380} height={560} />
				</clipPath>
				<g clipPath={`url(#pc-${id}-${label})`}>
					<Character spec={CAST[id]} pose={pose} viseme={v} blink={0} breath={0} layer="body" />
					<rect x={-200} y={365} width={400} height={30} fill={theme.color.deskTop} stroke={theme.color.ink} strokeWidth={5} />
					<Character spec={CAST[id]} pose={pose} viseme={v} blink={0} breath={0} layer="arms" />
				</g>
			</svg>
			<div style={{fontFamily: 'sans-serif', fontWeight: 700, fontSize: 24, marginTop: 8, color: '#222'}}>{label}</div>
		</div>
	);
};

export const CastSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F3F1EC'}}>
		<Trio
			who={[
				{id: 'nino', pose: {...BASE_POSE, ...EMO.proud, ...arm('r', 'phone'), lookX: 0.4}, viseme: 'X'},
				{id: 'sacha', pose: {...BASE_POSE, ...EMO.listen, ...arm('r', 'point')}, viseme: 'C'},
				{id: 'bertrand', pose: {...BASE_POSE, ...EMO.smug, ...arm('l', 'cross'), ...arm('r', 'cross'), lookX: -0.5}, viseme: 'X'},
			]}
		/>
		<div style={{display: 'flex', flexWrap: 'wrap', gap: 14, padding: '12px 16px', justifyContent: 'center'}}>
			<Portrait id="nino" emo="happy" r="phoneUp" label="Nino · fier" />
			<Portrait id="nino" emo="shock" label="Nino · choc" v="X" />
			<Portrait id="nino" emo="tense" l="shrug" r="shrug" label="Nino · gêné" />
			<Portrait id="nino" emo="worried" r="tap" label="Nino · inquiet" />
			<Portrait id="bertrand" emo="smug" l="cross" r="cross" label="Bertrand · sûr de lui" />
			<Portrait id="bertrand" emo="tense" r="count3" label="Bertrand · compte" v="C" />
			<Portrait id="bertrand" emo="worried" r="shrug" label="Bertrand · doute" />
			<Portrait id="bertrand" emo="shock" label="Bertrand · choc" />
			<Portrait id="sacha" emo="stern" r="stop" label="Sacha · stop" v="B" />
			<Portrait id="sacha" emo="sceptic" label="Sacha · sceptique" look={-0.6} />
			<Portrait id="sacha" emo="happy" l="count1" label="Sacha · règle" v="D" />
			<Portrait id="sacha" emo="neutral" l="open" r="open" label="Sacha · explique" v="E" />
		</div>
	</AbsoluteFill>
);
