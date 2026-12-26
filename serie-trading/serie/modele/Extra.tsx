// What an episode adds to the scene. Scene.tsx calls these hooks; as they are here, they add nothing.
//   live   last word on a pose, once the acting keys are applied (an arm that follows an object: see reach() in rig/reach.ts)
//   Hat    drawn on a head and moves with it (origin = middle of the face)
//   Held   in the frame of the body: `body` = behind the desk and the arms, `arms` = in front of them (see wristOf() in rig/reach.ts)
//   Back   on the wall, behind everybody (another room, the light turned off), in scene coordinates (1080 x 820)
//   Air    over everybody, in scene coordinates
//   things optional: the things on the desk (hop = how high they jump, in px; mug = false when Bertrand holds his mug, drawn by Held)
// Never on the mentor: his look is locked. Episode 006 uses Hat, Held and Air (objects juggled, a bump, a hat, snow); 007 uses Back, Hat and
// Air (a dark room with a lamp that swivels, two memories at Nino's, a gold bar with eyes); 009 uses things, live, Held and Air (blows under the
// desk, a gold bar that comes through it).
import React from 'react';
import {Pose} from '../rig/anim';
import {CastId} from '../rig/cast';

export const live = (_id: CastId, pose: Pose, _t: number): Pose => pose;
export const Hat: React.FC<{id: CastId; t: number}> = () => null;
export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = () => null;
export const Air: React.FC<{t: number}> = () => null;
export const Back: React.FC<{t: number}> = () => null;
export const things = (_t: number): {hop?: number; mug?: boolean} => ({});
