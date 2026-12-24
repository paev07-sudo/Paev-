#!/usr/bin/env node
/**
 * Rend un épisode plan par plan, puis assemble image et son en un fichier prêt pour TikTok.
 * Les plans restent en qualité maître dans out/segments/ : on peut réassembler à un autre débit sans rien redessiner.
 *
 *   node outils/rendre.mjs E1                       tous les plans qui manquent, puis l'assemblage
 *   node outils/rendre.mjs E1 --refaire P05 P10     seulement ces plans, puis l'assemblage
 *   node outils/rendre.mjs E1 --assembler           assemblage seul (après un nouveau mixage)
 *   node outils/rendre.mjs E1 --echelle .5          brouillon à moitié de taille
 *   node outils/rendre.mjs E1 --assembler --debit 10   débit final en Mb/s
 * Options : --navigateurs 4   (sans carte graphique, un navigateur occupe un cœur : un par cœur)   CHROMIUM=/chemin   (sinon Remotion fournit le sien)
 */
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [id, ...reste] = process.argv.slice(2);
const opt = (n) => { const i = reste.indexOf('--' + n); if (i < 0) return null; const v = []; for (let k = i + 1; k < reste.length && !reste[k].startsWith('--'); k++) v.push(reste[k]); return v; };
const echelle = Number(opt('echelle')?.[0] ?? 1), refaire = opt('refaire'), fils = Number(opt('navigateurs')?.[0] ?? Math.max(1, Math.min(4, os.cpus().length))), histoire = opt('histoire')?.[0] ?? 'compte-moi', debit = Number(opt('debit')?.[0] ?? 7.2);
const M = JSON.parse(fs.readFileSync(path.join(R, 'public', histoire, id, 'montage.json'), 'utf8'));
const dossier = path.join(R, 'out', 'segments', id + (echelle === 1 ? '' : `-x${echelle}`)); fs.mkdirSync(dossier, { recursive: true });
const seg = (p) => path.join(dossier, `${p.id}.mp4`), image = (t) => Math.round(t * M.ips);
const navigateur = process.env.CHROMIUM || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : null);
const chromium = { gl: 'swangle', enableMultiProcessOnLinux: true };

if (!opt('assembler')) {
  const file = M.plans.filter((p) => (refaire?.length ? refaire.includes(p.id) : refaire || !fs.existsSync(seg(p)))).sort((a, b) => (b.fin - b.debut) - (a.fin - a.debut));
  if (file.length) {
    const t0 = Date.now(); const serveUrl = await bundle({ entryPoint: path.join(R, 'src/index.ts'), publicDir: path.join(R, 'public') }); console.log(`paquet ${((Date.now() - t0) / 1000).toFixed(0)} s, ${file.length} plans`);
    await Promise.all(Array.from({ length: Math.min(fils, file.length) }, async () => {
      const b = await openBrowser('chrome', { browserExecutable: navigateur, chromiumOptions: chromium, logLevel: 'error' }); const inputProps = { histoire, id, montage: null, son: false, finesse: echelle };
      const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: b, chromiumOptions: chromium, browserExecutable: navigateur, logLevel: 'error' });
      for (let p; (p = file.shift());) {
        const t1 = Date.now(), n = image(p.fin) - image(p.debut), tmp = seg(p).replace('.mp4', '.tmp.mp4');
        await renderMedia({ serveUrl, composition, inputProps, puppeteerInstance: b, browserExecutable: navigateur, chromiumOptions: chromium, codec: 'h264', crf: 15, x264Preset: 'medium', pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'png', scale: echelle, muted: true, concurrency: 1, timeoutInMilliseconds: 240000, frameRange: [image(p.debut), image(p.fin) - 1], outputLocation: tmp, overwrite: true, logLevel: 'error' });
        fs.renameSync(tmp, seg(p)); console.log(`${p.id} ${n} images, ${((Date.now() - t1) / n / 1000).toFixed(2)} s/image`);
      }
      await b.close({ silent: true });
    }));
    fs.rmSync(serveUrl, { recursive: true, force: true });
  }
}
const manque = M.plans.filter((p) => !fs.existsSync(seg(p))); if (manque.length) { console.log('plans manquants :', manque.map((p) => p.id).join(' ')); process.exit(1); }
const liste = path.join(dossier, 'liste.txt'); fs.writeFileSync(liste, M.plans.map((p) => `file '${seg(p)}'`).join('\n')); const mix = path.join(R, 'public', histoire, id, 'mixage.flac'), final = path.join(R, 'out', `${histoire}-${id}${echelle === 1 ? '' : '-brouillon'}.mp4`), son = fs.existsSync(mix);
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' }), entree = ['-f', 'concat', '-safe', '0', '-i', liste], couleurs = ['-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv'];
const piste = son ? ['-i', mix, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000'] : [];
if (echelle !== 1) ff(...entree, ...piste, '-c:v', 'copy', '-movflags', '+faststart', final);
else { // deux passes : l'encodeur garde ses bits pour les plans qui bougent. L'image encodée est gardée : si seul le son change, l'assemblage est immédiat
  const muet = path.join(dossier, `image-${debit}.mp4`), frais = fs.existsSync(muet) && M.plans.every((p) => fs.statSync(seg(p)).mtimeMs < fs.statSync(muet).mtimeMs);
  const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-b:v', `${debit}M`, '-maxrate', `${debit * 2}M`, '-bufsize', `${debit * 3}M`, '-g', '60', '-aq-mode', '3', ...couleurs, '-passlogfile', path.join(dossier, 'passe')];
  if (!frais) { ff(...entree, ...x264, '-pass', '1', '-an', '-f', 'null', '-'); ff(...entree, ...x264, '-pass', '2', '-an', muet + '.tmp.mp4'); fs.renameSync(muet + '.tmp.mp4', muet); }
  ff('-i', muet, ...piste, '-c:v', 'copy', '-movflags', '+faststart', final);
}
console.log(final, son ? '' : '(sans son : lance audio/mixer.py)');
