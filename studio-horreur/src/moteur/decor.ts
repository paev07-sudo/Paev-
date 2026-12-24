import * as THREE from 'three';
import { Moteur, OptMat } from './moteur';

/** Matières de tous les décors : une texture peinte, une teinte, un brillant. */
const MATIERES: Record<string, OptMat & { tex?: string; eclat?: number }> = {
  papier: { tex: 'papier' }, papier_cache: { tex: 'papier' }, papier_clair: { tex: 'papier', eclat: 1.75 },
  parquet: { tex: 'parquet', tuile: [.5, .5], brillant: .22 }, platre: { tex: 'platre', tuile: [.5, .5] }, boiserie: { tex: 'boiserie' }, bois: { tex: 'bois', brillant: .22 }, porte: { tex: 'boiserie', teinte: '#4f8174', brillant: .12 },
  laiton: { teinte: '#c4954a', brillant: 1.6 }, tapis: { tex: 'tapis' }, tapis_marche: { teinte: '#7d2331' }, carrelage: { teinte: '#8d8f8a' }, noir: { teinte: '#0c0d12', brillant: .2 }, ceramique: { teinte: '#d3cbb8', brillant: .5 }, carton: { teinte: '#a08058' }, toile: { teinte: '#e8dfc8' }, cadre: { teinte: '#47301f', brillant: .3 },
  neige: { tex: 'neige', tuile: [.35, .35] }, trace: { teinte: '#93a8c6' }, bardage: { tex: 'bardage', tuile: [.5, .5] }, pierre: { teinte: '#5d5a5c' }, volet: { teinte: '#2c5a50' }, bardeau: { teinte: '#2f2c36' }, nuit: { teinte: '#0b0f1a', brillant: .3 }, glace: { teinte: '#d4e6f6', brillant: 1.2 }, sapin: { teinte: '#214842' }, ecorce: { teinte: '#3f312d' }, corde: { teinte: '#a08a64' },
  images: { tex: 'images' }, manteau_a: { teinte: '#3c4256' }, manteau_b: { teinte: '#70502f' }, manteau_c: { teinte: '#b23a3c' }, poussiere: { teinte: '#6f6b66' }, plastique: { teinte: '#8b9499', brillant: .4 },
};

const LUMINEUX = ['globe', 'vitre', 'vitre_lune', 'ecran'];

/** Charge un décor : maillage, lumière précalculée, matières. Les pièces lumineuses ou mobiles sont rendues à part, par leur nom. */
export async function chargerDecor(m: Moteur, nomDecor: string, mobiles: string[] = []) {
  const [g, lum, ao, infos] = await Promise.all([m.chargeur.loadAsync(m.base(`modeles/${nomDecor}.glb`)), m.texture(`lumiere/${nomDecor}_lum.png`, { srgb: false, repete: false }), m.texture(`lumiere/${nomDecor}_ao.png`, { srgb: false, repete: false }), fetch(m.base(`lumiere/${nomDecor}.json`)).then(r => r.json())]);
  for (const t of [lum, ao]) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  const groupe = new THREE.Group(), pieces: Record<string, THREE.Mesh> = {}, T: Record<string, Promise<THREE.Texture>> = {}, tex = (n: string) => (T[n] ??= m.texture(`textures/${n}.webp`, { repete: n !== 'images' && !n.startsWith('vitre') })), attente: Promise<void>[] = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { const x = o as THREE.Mesh; if (!x.isMesh) return; attente.push((async () => {
    const nom = (x.material as THREE.Material).name.replace(/\.\d+$/, ''), hote = [x.name, x.parent?.name ?? ''].map(n => n.replace(/_\d+$/, '')).find(n => mobiles.includes(n)), seul = LUMINEUX.includes(nom) || nom.startsWith('carreau'), cle = seul ? x.name || x.parent!.name : ''; let mat: THREE.ShaderMaterial;
    if (nom === 'globe') mat = m.mat({ teinte: '#ffd9a0', emis: 1 }); else if (nom === 'ecran' || nom.startsWith('carreau')) mat = m.mat({ teinte: ({ ecran: '#7fe3e0', carreau_porte: '#ffc98a', carreau_allumee: '#ffb45a' } as any)[nom] ?? '#1b2844', emis: 1 }); else if (seul) mat = m.mat({ map: await tex(nom), emis: 1 });
    else { const d = MATIERES[nom]; if (!d) throw new Error('matière inconnue : ' + nom); mat = m.mat({ ...d, map: d.tex ? await tex(d.tex) : null, cuit: !hote && !!x.geometry.attributes.uv1 }); if (d.eclat) (mat.uniforms.uTeinte.value as THREE.Color).multiplyScalar(d.eclat); mat.uniforms.uLum.value = lum; mat.uniforms.uAO.value = ao; (mat.uniforms.uLumMax.value as THREE.Vector3).set(...(infos.max as [number, number, number])); }
    const y = new THREE.Mesh(x.geometry, mat); y.matrixAutoUpdate = false; y.matrix.copy(x.matrixWorld); y.name = cle || (hote ? hote + ':' + nom : nom); y.frustumCulled = false; if (cle || hote) { pieces[y.name] = y; y.userData.repos = x.matrixWorld.clone(); } groupe.add(y); })()); });
  await Promise.all(attente); return { groupe, pieces, emis(n: string, k: number) { const u = (pieces[n].material as THREE.ShaderMaterial).uniforms.uEmis; u.value = Math.max(1e-4, k); }, peindre(n: string, t: THREE.Texture) { const q = pieces[n].material as THREE.ShaderMaterial; if (!q.defines.AVEC_MAP) { q.defines.AVEC_MAP = 1; q.needsUpdate = true; } q.uniforms.uMap.value = t; (q.uniforms.uTeinte.value as THREE.Color).set('#ffffff'); } };
}
export type Decor = Awaited<ReturnType<typeof chargerDecor>>;
export const chargerEntree = (m: Moteur) => chargerDecor(m, 'entree');
export const chargerDehors = (m: Moteur) => chargerDecor(m, 'dehors', ['balancoire']);
