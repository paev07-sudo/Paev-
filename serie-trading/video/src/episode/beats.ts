// The moments of this episode, once: Panel.tsx and the sound effects both read them, so a sound can never
// drift from its picture. `produce.sh mix` writes sound/sfx.json from SFX. Example: serie/modele/beats.ts.
import {Cue} from '../data/cue';

export const B = {};

// Empty list = keep sound/sfx.json as it is.
export const SFX: Cue[] = [];
