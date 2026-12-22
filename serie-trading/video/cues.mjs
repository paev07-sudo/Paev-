// node cues.mjs : evaluates the episode's beats, camera and captions, and writes what the other tools read:
//   ../sound/sfx.json   sound effects, from SFX in src/episode/beats.ts (left alone if SFX is empty)
//   ../sound/plan.json  shots, sound times and caption pages, for tools/qa.py
import {build} from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const entry = `
import {SFX} from './src/episode/beats';
import {SHOTS} from './src/episode/camera';
import {END} from './src/scene/camera';
import {buildPages} from './src/data/pages';
import {DURATION, LINES} from './src/data/time';
export const plan = {sfx: SFX, shots: SHOTS, end: END, duration: DURATION, pages: buildPages(), lines: LINES.map((l) => ({id: l.id, who: l.who, start: l.start, end: l.end}))};
`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cues-'));
const outfile = path.join(dir, 'plan.mjs');
await build({stdin: {contents: entry, resolveDir: process.cwd(), loader: 'ts'}, bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', outfile, logLevel: 'error', external: ['react', 'react/jsx-runtime', 'remotion']});
// react and remotion are resolved from this project
fs.symlinkSync(fs.realpathSync('node_modules'), path.join(dir, 'node_modules'));
const {plan} = await import(pathToFileURL(outfile).href);
fs.rmSync(dir, {recursive: true, force: true});
if (plan.sfx.length) {
	const r = (x) => Math.round(x * 1000) / 1000;
	fs.writeFileSync('../sound/sfx.json', JSON.stringify(plan.sfx.map((c) => ({t: r(c.at), fx: c.fx, gain: c.gain ?? 0.28})), null, 1) + '\n');
}
fs.writeFileSync('../sound/plan.json', JSON.stringify(plan, null, 1) + '\n');
console.log(`cues: ${plan.sfx.length || 'sfx.json kept'} · shots: ${plan.shots.length} · caption pages: ${plan.pages.length}`);
