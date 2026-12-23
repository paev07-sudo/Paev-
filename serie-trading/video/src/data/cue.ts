// A sound effect: `at` in seconds (a value of B in episode/beats.ts), fx = click | pop | pop:<hz> | thud | ding | down | rise | rewind | buzz | sniff | fire | bonk | jingle (tools/sfx.py).
export type Cue = {at: number; fx: string; gain?: number};
