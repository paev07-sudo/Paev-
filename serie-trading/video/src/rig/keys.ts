// Shared acting helpers + the mentor's fixed moves (identical in every episode).
import {BASE_POSE, EMO, Emo, arm, ArmPose} from './Character';
import {Key, Pose} from './anim';
import {L, W, VOICE_END} from '../data/time';
import {theme} from '../theme';

// One action per beat: anticipate, act fast, hold (stickman-video acting rules).
// `gaze`: auto (looks at whoever speaks) | cam | <cast id> | phone | down
const E = theme.ease;
export const emo = (t: number, e: Emo, d = 0.3): Key => ({t, d, ease: E.inOut, set: {...EMO[e]}});
export const arms = (t: number, side: 'l' | 'r', p: ArmPose, d = 0.28): Key => ({t, d, ease: E.back, at: 0.4, set: arm(side, p)});
export const both = (t: number, p: ArmPose, d = 0.3): Key[] => [arms(t, 'l', p, d), arms(t + 0.07, 'r', p, d)];
export const set = (t: number, s: Pose, d = 0.25, ease = E.inOut): Key => ({t, d, ease, set: s});
export const gaze = (t: number, g: string): Key => ({t, d: 0.01, set: {gaze: g}});

// ---- the mentor (Sacha) -------------------------------------------------------------
export const MENTOR_BASE: Pose = {...BASE_POSE, ...EMO.listen, gaze: 'cam'};

// The closing line is always the fixed audio line with id "cta" (since episode 006):
// "Tu veux rejoindre ma formation ? T'as le lien en bio, avec tous les détails et comment gérer ton argent !"
export const mentorCTA = (): Key[] => {
	const c = L('cta');
	return [
		gaze(c.start - 0.2, 'cam'),
		set(c.start - 0.2, {turn: 0, tilt: -3}, 0.3),
		emo(c.start - 0.15, 'happy'),
		arms(c.start, 'r', 'open'),
		arms(W('cta', 'formation') - 0.1, 'r', 'desk'),
		arms(W('cta', 'lien') - 0.25, 'l', 'tap'),
		set(W('cta', 'lien') - 0.2, {headY: 4}, 0.2),
		gaze(W('cta', 'lien') - 0.2, 'down'),
		gaze(W('cta', 'bio') + 0.3, 'cam'),
		set(W('cta', 'bio') + 0.3, {headY: 0, tilt: 3}, 0.3),
		arms(W('cta', 'détails') - 0.3, 'l', 'desk'),
		arms(W('cta', 'détails') - 0.15, 'r', 'open'),
		set(W('cta', 'gérer') - 0.1, {headY: 5, tilt: -2}, 0.16),
		set(W('cta', 'gérer') + 0.15, {headY: 0}, 0.28),
		arms(VOICE_END + 0.1, 'r', 'desk'),
		arms(VOICE_END + 0.3, 'l', 'thumb'),
		emo(VOICE_END + 0.3, 'proud'),
	];
};

// What the other characters do during the CTA: look at the mentor, then smile to camera.
export const sideCTA = (mentor = 'sacha'): Key[] => {
	const c = L('cta');
	return [gaze(c.start, mentor), ...both(c.start + 0.2, 'desk'), set(c.start + 0.2, {sweat: 0, tilt: 0, headY: 0, turn: 0}, 0.5), emo(W('cta', 'formation'), 'happy'), gaze(VOICE_END + 0.3, 'cam')];
};
