// Construit un seul fichier HTML autonome (three.js et GSAP inclus) : dist/index.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const uri = (f) => `data:image/webp;base64,${readFileSync(`media/web/${f}.webp`).toString('base64')}`;
const IMG = Object.fromEntries(['pizza', 'crust', 'kebab', 'tacos', 'boissons'].map((k) => [k, uri(k)]));

const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  write: false,
  legalComments: 'none',
});
const css = readFileSync('src/style.css', 'utf8');
const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.html', 'utf8')
  .replace('/*CSS*/', () => css)
  .replace('/*IMG*/', () => `window.JP_IMG=${JSON.stringify(IMG)};`)
  .replace('/*JS*/', () => code);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
console.log(`dist/index.html : ${(html.length / 1024).toFixed(0)} Ko`);
