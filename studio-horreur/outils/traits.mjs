#!/usr/bin/env node
/**
 * Exporte l'alphabet de craie (outils/alphabet.json, pour la page de l'arbre), puis l'ordre et la durée des traits
 * de chaque texte écrit à l'écran, pour que le son suive la main.
 *   node outils/traits.mjs  →  audio/traits.json   { "COMPTE-MOI": [[départ, durée], …] }  (fractions de l'écriture)
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), req = createRequire(createRequire(import.meta.url).resolve('@remotion/bundler'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'traits-')), sortie = path.join(tmp, 'a.cjs');
await req('esbuild').build({ entryPoints: [path.join(R, 'src/moteur/alphabet.ts')], bundle: true, platform: 'node', outfile: sortie, logLevel: 'error' });
const { gestes, L } = createRequire(import.meta.url)(sortie); fs.rmSync(tmp, { recursive: true });
const TEXTES = ['COMPTE-MOI', 'DANS LA MAISON', 'CHOISIS UNE PORTE', 'TU AS CHOISI', 'ÉPISODE 1', 'DEUX', 'TROIS', ...process.argv.slice(2)];
const long = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), h = 100, out = {};
for (const t of TEXTES) { const { S } = gestes(t, 0, 0, h, { espace: 2.7 }), tot = S.reduce((s, p) => s + long(p) + h * .12, 0); let a = 0; out[t] = S.map((p) => { const l = long(p), r = [+(a / tot).toFixed(4), +(l / tot).toFixed(4)]; a += l + h * .12; return r; }); }
fs.writeFileSync(path.join(R, 'audio/traits.json'), JSON.stringify(out)); fs.writeFileSync(path.join(R, 'outils/alphabet.json'), JSON.stringify(L)); console.log(Object.entries(out).map(([k, v]) => `${k} ${v.length}`).join(' | '));
