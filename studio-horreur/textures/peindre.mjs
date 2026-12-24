// node textures/peindre.mjs [nom…] : peint les textures dans public/textures
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ici = path.dirname(fileURLToPath(import.meta.url)); let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node-tools/')('playwright-core'); }
const sortie = path.join(ici, '../public/textures'); fs.mkdirSync(sortie, { recursive: true });
const b = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined) });
const noms = process.argv.slice(2); const p0 = await b.newPage(); await p0.addScriptTag({ path: path.join(ici, 'peindre.js') }); const liste = noms.length ? noms : await p0.evaluate(() => LISTE);
const file = [...liste]; await Promise.all([0, 1, 2].map(async () => { const p = await b.newPage(); p.on('pageerror', e => console.log('ERREUR', e.message)); await p.addScriptTag({ path: path.join(ici, 'peindre.js') }); while (file.length) { const n = file.shift(), t = Date.now(); const [d, w, h] = await p.evaluate(n => peindre(n), n); fs.writeFileSync(path.join(sortie, n + '.webp'), Buffer.from(d, 'base64')); console.log(n, w + 'x' + h, (d.length * .75 / 1024 | 0) + ' Ko', Date.now() - t + ' ms'); } }));
await b.close();
