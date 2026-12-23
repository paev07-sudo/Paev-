// What an episode adds to the scene. Scene.tsx calls these four hooks; as they are here, they add nothing.
//   live   last word on a pose, once the acting keys are applied (an arm that follows an object: see reach() in rig/reach.ts)
//   Hat    drawn on a head and moves with it (origin = middle of the face)
//   Held   in the frame of the body: `body` = behind the desk and the arms, `arms` = in front of them (see wristOf() in rig/reach.ts)
//   Air    over everybody, in scene coordinates (1080 x 820)
// Never on the mentor: his look is locked. Episode 006 uses all four (three objects juggled, a bump, a hat, snow).
import React from 'react';
import {Pose} from '../rig/anim';
import {CastId} from '../rig/cast';

export const live = (_id: CastId, pose: Pose, _t: number): Pose => pose;
export const Hat: React.FC<{id: CastId; t: number}> = () => null;
export const Held: React.FC<{id: CastId; t: number; pose: Pose; layer: 'body' | 'arms'}> = () => null;
export const Air: React.FC<{t: number}> = () => null;
