// node stills.mjs <outdir> <t1> <t2> ... : renders Episode frames at those seconds (half size, for checking).
// One browser, 4 frames at a time. SCALE=1 for full size.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [out, ...ts] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const scale = Number(process.env.SCALE ?? 0.5);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), enableCaching: true});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id: 'Episode', browserExecutable, puppeteerInstance});
const queue = [...ts];
const worker = async () => {
	while (queue.length) {
		const t = queue.shift();
		const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * 30));
		await renderStill({serveUrl, composition, frame, output: path.join(out, `t${Number(t).toFixed(1).padStart(5, '0')}.png`), browserExecutable, puppeteerInstance, scale});
		console.log('frame', frame);
	}
};
await Promise.all([0, 1, 2, 3].map(worker));
await puppeteerInstance.close({silent: true});
