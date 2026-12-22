// Lit episode.js et écrit la liste des bruitages (instants absolus) et des ambiances : node sons.mjs <episode> [timings.json]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
// un épisode peut importer des outils 3D du moteur (/src/…), qui n'existent que dans le navigateur : ici on les remplace par du vide
const vide = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : vide, apply: () => vide, construct: () => vide, set: () => true }); globalThis.__vide = vide;
async function charge(f) {
  const src = fs.readFileSync(f, 'utf8'); if (!/from '\/src\//.test(src)) return (await import(pathToFileURL(f))).default;
  const js = src.replace(/^import\s*\{([^}]*)\}\s*from\s*'\/src\/[^']+';?/gm, (_, n) => `const {${n.replace(/\s+as\s+/g, ': ')}} = globalThis.__vide;`);
  return (await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))).default;
}
const ep = path.resolve(process.argv[2]), tim = JSON.parse(fs.readFileSync(path.join(ep, process.argv[3] || 'timings.json'))), E = await charge(path.join(ep, 'episode.js'));
const AMB = (d, o, a) => d === 'plage' ? 'mer' : d === 'espace' ? 'espace' : d === 'place' ? 'neige' : d === 'route_annee' ? 'rue' : d === 'facade' ? (o.nuit ? 'neige' : (o.saison || 'hiver') === 'hiver' ? 'neige' : 'rue') : d === 'salon' || d === 'chambre' && o.nuit ? 'soir' : ['rue', 'ecole', 'chateau', 'piscine'].includes(d) ? (o.neige ? 'neige' : o.nuit || ['nuit', 'crepuscule', 'orage'].includes(a) ? 'nuit' : 'rue') : d === 'studio' ? null : 'piece';
const plans = [], sons = []; let erreurs = 0;
tim.plans.forEach((p, i) => {
  const s = { d: p.fin - p.debut, i, id: p.id, e: (n, def) => { const v = tim.evts?.[n]; if (v == null) { if (def != null) return def; throw new Error('repère inconnu : ' + n); } return v - p.debut; }, voix: () => () => 0, monde: { persos: {}, objets: {} } };
  const f = E.plans[p.id]; if (!f) { console.error('plan sans image :', p.id); erreurs++; return; } const P = typeof f === 'function' ? f(s) : f, [d, o] = Array.isArray(P.decor) ? P.decor : [P.decor, {}];
  const l = E.sons?.[p.id], L = typeof l === 'function' ? l(s) : l || []; let amb = AMB(d, o || {}, P.amb); for (const [n, t = 0, v = 1, op = {}] of L) { if (n[0] === '@') amb = n.slice(1) || null; else sons.push({ n, t: p.debut + t, v, o: op, plan: p.id }); }
  plans.push({ id: p.id, debut: p.debut, fin: p.fin, amb });
});
for (const k in E.sons || {}) if (!tim.plans.some(p => p.id === k)) { console.error('sons pour un plan absent :', k); erreurs++; }
fs.mkdirSync(path.join(ep, 'rendu'), { recursive: true }); fs.writeFileSync(path.join(ep, 'rendu', 'sons.json'), JSON.stringify({ duree: tim.duree, plans, sons })); console.log(`${sons.length} bruitages, ${plans.length} plans`); if (erreurs) process.exit(1);
