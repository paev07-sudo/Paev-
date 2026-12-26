// node hands.mjs : does a hand or a forearm pass in front of a face or a neck? Reads the acting (src/episode/acting.ts and Extra.tsx)
// at 30 images per second, without rendering: these passes last one or two images, too short for the sheets at 2 images per second.
// The cure for a forearm that crosses the neck is the same angle by the outside: el and wr + 360 (or - 360) on that key.
// Then look at the images themselves: SCALE=1 node stills.mjs <dir> 18.3..18.7
import {build} from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const entry = `
export {BASES, buildKeys} from './src/episode/acting';
export {live} from './src/episode/Extra';
export {SHOTS} from './src/episode/camera';
export {sampleTrack} from './src/rig/anim';
export {wristOf} from './src/rig/reach';
export {SEATS} from './src/scene/Office';
export {viewAt} from './src/scene/camera';
export {DURATION} from './src/data/time';
export {theme} from './src/theme';
`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hands-'));
const outfile = path.join(dir, 'acting.mjs');
await build({stdin: {contents: entry, resolveDir: process.cwd(), loader: 'ts'}, bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', outfile, logLevel: 'error', external: ['react', 'react/jsx-runtime', 'remotion', '@remotion/*']});
fs.symlinkSync(fs.realpathSync('node_modules'), path.join(dir, 'node_modules'));
process.on('unhandledRejection', () => {}); // the fonts cannot be loaded here, and are not needed
const m = await import(pathToFileURL(outfile).href);
fs.rmSync(dir, {recursive: true, force: true});

const FPS = 30;
const SHORT = 8; // images: longer than that, the hand is held there on purpose (a phone, a hand on the head)
const NAME = {nino: 'Nino', sacha: 'Sacha', bertrand: 'Bertrand'};
const rad = (d) => (d * Math.PI) / 180;
const keys = m.buildKeys();
const ids = Object.keys(m.SEATS);
const found = new Map(); // "owner|side|other|zone" -> images
for (let f = 0; f < Math.round(m.DURATION * FPS); f++) {
	const t = f / FPS;
	const v = m.viewAt(m.SHOTS, t);
	const pose = Object.fromEntries(ids.map((id) => [id, m.live(id, m.sampleTrack(m.BASES[id], keys[id], t, m.theme.ease.inOut), t)]));
	const place = (id, x, y) => ({x: m.SEATS[id].x + (id === 'sacha' ? 0 : v.push[id]) + x * m.SEATS[id].s, y: m.SEATS[id].y + y * m.SEATS[id].s});
	for (const id of ids) {
		const p = pose[id];
		for (const side of ['l', 'r']) {
			const k = side === 'r' ? 1 : -1;
			const w = m.wristOf(side, p);
			const e = {x: k * (112 + Math.sin(rad(p[side + 'Sh'])) * 118 * (p.armK ?? 1)), y: 178 + Math.cos(rad(p[side + 'Sh'])) * 118 * (p.armK ?? 1)};
			const along = (u) => ({x: e.x + (w.x - e.x) * u, y: e.y + (w.y - e.y) * u});
			const points = [[along(1.24), 32], [w, 25], [along(0.5), 25]]; // the hand, the wrist, the middle of the forearm
			for (const other of ids) {
				const q = pose[other];
				const zones = [
					['le visage', place(other, q.turn * 10, q.headY + q.bodyY), 88, 100], // eyes, nose, mouth
					['le cou', place(other, 0, 128 + q.bodyY), 30, 26],
				];
				for (const [zone, c, rx, ry] of zones) {
					if (c.x < v.x || c.x > v.x + v.w || c.y < v.y || c.y > v.y + v.h) continue; // not in the shot
					const hides = points.some(([a, r]) => {
						const s = place(id, a.x, a.y + p.bodyY);
						return ((s.x - c.x) / (rx + r * 0.5)) ** 2 + ((s.y - c.y) / (ry + r * 0.5)) ** 2 < 1;
					});
					if (!hides) continue;
					const key = `${id}|${side}|${other}|${zone}`;
					if (!found.has(key)) found.set(key, []);
					found.get(key).push(f);
				}
			}
		}
	}
}
let n = 0;
for (const [key, frames] of found) {
	const [id, side, other, zone] = key.split('|');
	let a = 0;
	for (let i = 1; i <= frames.length; i++) {
		if (i < frames.length && frames[i] - frames[i - 1] <= 2) continue;
		const len = frames[i - 1] - frames[a] + 1;
		console.log(`${len <= SHORT ? 'À VOIR ' : 'tenue  '} ${side === 'l' ? 'bras gauche' : 'bras droit'} (à l'écran) de ${NAME[id]} devant ${zone} de ${NAME[other]} à ${(frames[a] / FPS).toFixed(2)} s, ${len} image${len > 1 ? 's' : ''}`);
		n += len <= SHORT;
		a = i;
	}
}
console.log(n ? `mains : ${n} passage${n > 1 ? 's' : ''} rapide${n > 1 ? 's' : ''} devant un visage ou un cou, à regarder image par image` : 'mains : aucun passage rapide devant un visage ou un cou');
process.exit(0);
