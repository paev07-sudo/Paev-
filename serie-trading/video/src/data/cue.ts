// A sound effect: `at` in seconds (a value of B in episode/beats.ts), fx = click | pop | pop:<hz> | thud | ding | down | rise | rewind | buzz | sniff | fire | bonk | jingle | photo | switch | suspense | tictac | flaps | gate | coins3 | tolls:<s> | vroom | skid | stack | shutter | boom | boing | crack | pops3 | clank | crash | bell | ticks2 | squeak:<s> (tools/sfx.py).
// scene: the thing that makes the sound moves in the top scene, not in the panel (tools/qa.py then looks there).
export type Cue = {at: number; fx: string; gain?: number; scene?: boolean};
