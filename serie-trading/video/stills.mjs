// node stills.mjs <outdir> <t1> <t2> ... : renders Episode frames at those seconds (half size, for checking)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [out, ...ts] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), enableCaching: true});
const composition = await selectComposition({serveUrl, id: 'Episode', browserExecutable});
for (const t of ts) {
	const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * 30));
	await renderStill({serveUrl, composition, frame, output: path.join(out, `t${Number(t).toFixed(1).padStart(5, '0')}.png`), browserExecutable, scale: 0.5});
	console.log('frame', frame);
}
