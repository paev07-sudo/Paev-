// A sound effect: `at` in seconds (a value of B in episode/beats.ts), fx = click | pop | pop:<hz> | thud | ding | down.
export type Cue = {at: number; fx: string; gain?: number};
