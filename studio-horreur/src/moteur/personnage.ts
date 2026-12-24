import * as THREE from 'three';
import { Moteur, OptMat, V3 } from './moteur';
import { dessinerCraie, dessinerLou, VisageCraie, VisageLou } from './dessin';

/** Une main se place par sa position, la direction des doigts et le dos de la main, dans le repère du personnage. */
export interface Main { p: V3; d: V3; n: V3; coude?: V3; index?: number; doigts?: number; pouce?: number; pouceAxe?: V3 }
export interface Pied { p: V3; genou?: V3; d?: V3 }
export interface Pose { pos: V3; cap?: number; echelle?: number; bassinH?: number; bassin?: V3; dos?: V3; buste?: V3; cou?: V3; tete?: V3; mainG?: Main; mainD?: Main; piedG?: Pied; piedD?: Pied; oreilleG?: V3; oreilleG2?: V3; oreilleD?: V3; oreilleD2?: V3; queue?: V3; souffle?: number }

/** Mélange deux poses, champ par champ. */
export function entre<T>(a: T, b: T, t: number): T {
  if (a === undefined) return b; if (b === undefined) return a; if (typeof a === 'number') return (a + ((b as any) - a) * t) as any; if (Array.isArray(a)) return a.map((x, i) => entre(x, (b as any)[i], t)) as any;
  if (typeof a === 'object') { const o: any = {}; for (const k of new Set([...Object.keys(a as any), ...Object.keys(b as any)])) o[k] = entre((a as any)[k], (b as any)[k], t); return o; } return t < .5 ? a : b;
}
const v = (p: V3 | number[]) => new THREE.Vector3(p[0], p[1], p[2]); const D = Math.PI / 180;
const repere = (d: THREE.Vector3, n: THREE.Vector3) => { const x = d.clone().normalize(), z = new THREE.Vector3().crossVectors(x, n).normalize(), y = new THREE.Vector3().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };

export class Personnage {
  groupe = new THREE.Group(); os: Record<string, THREE.Bone> = {}; tete: Record<string, THREE.Vector3> = {}; queue: Record<string, THREE.Vector3> = {}; mailles: Record<string, THREE.SkinnedMesh> = {}; private reposMain: Record<string, THREE.Quaternion> = {}; private coteMain: Record<string, THREE.Vector3> = {};
  private monde: Record<string, THREE.Quaternion> = {}; private posM: Record<string, THREE.Vector3> = {}; parents: Record<string, string | null> = {};

  static async charger(m: Moteur, nom: string, mats: (maille: string) => OptMat) {
    const p = new Personnage(), b = await (await fetch(m.base(`modeles/${nom}.perso`))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base = 4 + n;
    const liste: THREE.Bone[] = []; for (const o of h.os) { const x = new THREE.Bone(); x.name = o.nom; p.os[o.nom] = x; p.tete[o.nom] = v(o.tete); p.queue[o.nom] = v(o.queue); p.parents[o.nom] = o.parent; if (o.parent) { p.os[o.parent].add(x); x.position.copy(p.tete[o.nom]).sub(p.tete[o.parent]); } else { p.groupe.add(x); x.position.copy(p.tete[o.nom]); } liste.push(x); }
    p.groupe.updateMatrixWorld(true); const sq = new THREE.Skeleton(liste);
    for (const e of h.mailles) { const g = new THREE.BufferGeometry(), a = e.attributs; const pos = new Float32Array(b, base + a.position[0], e.n * 3), nor = new Int8Array(b, base + a.normal[0], e.n * 4), t8 = new Uint8Array(b, base + a.teinte[0], e.n * 4), t = new Float32Array(e.n * 4); for (let i = 0; i < t.length; i++) t[i] = (t8[i] / 255) ** 2; for (let i = 3; i < t.length; i += 4) t[i] = t8[i] / 255;
      const n3 = new Float32Array(e.n * 3); for (let i = 0; i < e.n; i++) for (let k = 0; k < 3; k++) n3[i * 3 + k] = nor[i * 4 + k] / 127; g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n3, 3)); g.setAttribute('repos', new THREE.BufferAttribute(pos, 3)); g.setAttribute('reposN', new THREE.BufferAttribute(n3, 3)); g.setAttribute('teinte', new THREE.BufferAttribute(t, 4)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(e.n * 2), 2));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b, base + a.skinIndex[0], e.n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(b, base + a.skinWeight[0], e.n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, base + a.index[0], e.t), 1));
      const s = new THREE.SkinnedMesh(g, m.mat({ ...mats(e.nom), sommet: true, pelage: true })); s.name = e.nom; s.frustumCulled = false; s.bind(sq, new THREE.Matrix4()); p.mailles[e.nom] = s; p.groupe.add(s); }
    // repère de chaque main au repos
    for (const S of ['G', 'D']) { const k = S === 'G' ? 1 : -1, d = p.tete[S + '_main'].clone().sub(p.tete['avant' + S]).normalize(); const nn = nom === 'lou' ? new THREE.Vector3(k * .8, .55, 0) : nom === 'toi' ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(k, .25, 0); nn.sub(d.clone().multiplyScalar(nn.dot(d))).normalize(); p.reposMain[S] = repere(d, nn); p.coteMain[S] = new THREE.Vector3().crossVectors(d, nn).multiplyScalar(k); }
    return p;
  }

  regler(o: string, q: THREE.Quaternion) { const pa = this.parents[o], pq = pa ? this.monde[pa] : new THREE.Quaternion(); this.monde[o] = q; this.os[o].quaternion.copy(pq.clone().invert().multiply(q)); const pp = pa ? this.posM[pa] : null; this.posM[o] = pa ? this.os[o].position.clone().applyQuaternion(pq).add(pp!) : this.os[o].position.clone(); }
  private euler(o: string, r?: V3) { const pa = this.parents[o]; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((r?.[0] ?? 0) * D, (r?.[1] ?? 0) * D, (r?.[2] ?? 0) * D, 'YXZ')); this.regler(o, (pa ? this.monde[pa] : new THREE.Quaternion()).clone().multiply(q)); }
  /** Deux os vers une cible, le milieu tiré vers `pole`. */
  private ik(a: string, b: string, bout: THREE.Vector3, cible: THREE.Vector3, pole: THREE.Vector3, poleRepos: THREE.Vector3) {
    const pa = this.parents[a]!, S = this.os[a].position.clone().applyQuaternion(this.monde[pa]).add(this.posM[pa]); const r1 = this.tete[b].clone().sub(this.tete[a]), r2 = bout.clone().sub(this.tete[b]), l1 = r1.length(), l2 = r2.length(); const st = cible.clone().sub(S); let d = st.length(); d = Math.min(d, (l1 + l2) * .9985); d = Math.max(d, Math.abs(l1 - l2) * 1.02); st.normalize(); const e = pole.clone().sub(st.clone().multiplyScalar(pole.dot(st))).normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const E = S.clone().add(st.clone().multiplyScalar(x)).add(e.clone().multiplyScalar(y)), T = S.clone().add(st.multiplyScalar(d));
    const nr = (r: THREE.Vector3) => { const p = poleRepos.clone().sub(r.clone().normalize().multiplyScalar(poleRepos.dot(r.clone().normalize()))); return p.normalize(); }; const da = E.clone().sub(S), db = T.clone().sub(E); const na = e.clone().sub(da.clone().normalize().multiplyScalar(e.dot(da.clone().normalize()))), nb = e.clone().sub(db.clone().normalize().multiplyScalar(e.dot(db.clone().normalize())));
    this.regler(a, repere(da, na).multiply(repere(r1, nr(r1)).invert())); this.regler(b, repere(db, nb).multiply(repere(r2, nr(r2)).invert()));
  }
  /** Position monde d'un point attaché à un os (coordonnées du personnage au repos). */
  point(o: string, repos: V3) { const q = v(repos).sub(this.tete[o]).applyQuaternion(this.monde[o]).add(this.posM[o]); return this.groupe.localToWorld(q); }
  dansTete(repos: V3) { return this.point('tete', repos); }

  private doigts(S: 'G' | 'D', M?: Partial<Main>) {
    const k = S === 'G' ? 1 : -1, ax = this.coteMain[S].clone(), plie = (o: string, a: number, axe = ax, s = k) => { const q = new THREE.Quaternion().setFromAxisAngle(axe, a * D * s); this.regler(o, this.monde[this.parents[o]!].clone().multiply(q)); };
    for (let i = 0; i < 4; i++) { const a = i ? (M?.doigts ?? 22) * (1 + (i - 2) * .10) : (M?.index ?? 18); plie(`${S}_f${i}a`, a); plie(`${S}_f${i}b`, a * 1.2); }
    if (M?.pouceAxe) plie(S + '_pouce', M.pouce ?? 8, v(M.pouceAxe).normalize(), 1); else plie(S + '_pouce', M?.pouce ?? 8);
  }
  /** Mains vues de l'intérieur (toi) : `oeil` est le repère de la caméra, p d n et l'axe du bras s'expriment dedans (x droite, y haut, -z devant). */
  poserMain(S: 'G' | 'D', oeil: THREE.Matrix4, M: Main & { bras: V3 }) {
    const q0 = new THREE.Quaternion().setFromRotationMatrix(oeil), dir = (a: V3) => v(a).normalize().applyQuaternion(q0), P = v(M.p).applyMatrix4(oeil), a = 'avant' + S, r = this.tete[S + '_main'].clone().sub(this.tete[a]), b = dir(M.bras), n = dir(M.n), nr = new THREE.Vector3(0, 0, 1);
    const perp = (x: THREE.Vector3, d: THREE.Vector3) => x.clone().sub(d.clone().multiplyScalar(x.dot(d))).normalize(), rd = r.clone().normalize(); this.os[a].position.copy(P).sub(b.clone().multiplyScalar(r.length())); this.regler(a, repere(b, perp(n, b)).multiply(repere(rd, perp(nr, rd)).invert())); this.regler(S + '_main', repere(dir(M.d), n).multiply(this.reposMain[S].clone().invert())); this.doigts(S, M);
  }

  poser(p: Pose) {
    const g = this.groupe; g.position.set(...p.pos); g.rotation.set(0, (p.cap ?? 0) * D, 0); g.scale.setScalar(p.echelle ?? 1); this.os.bassin.position.copy(this.tete.bassin); this.os.bassin.position.y += p.bassinH ?? 0;
    this.euler('bassin', p.bassin); this.euler('dos', p.dos); this.euler('buste', p.buste); this.euler('cou', p.cou); this.euler('tete', p.tete); const s = p.souffle ?? 0; this.os.buste.scale.set(1 + s * .018, 1 + s * .006, 1 + s * .034); this.os.cou.scale.set(1 / (1 + s * .018), 1 / (1 + s * .006), 1 / (1 + s * .034));
    for (const S of ['G', 'D'] as const) { const k = S === 'G' ? 1 : -1; const M = S === 'G' ? p.mainG : p.mainD, F = S === 'G' ? p.piedG : p.piedD;
      if (M) { this.ik('bras' + S, 'avant' + S, this.tete[S + '_main'], v(M.p), v(M.coude ?? [k * .6, -.6, -.6]), new THREE.Vector3(k * .25, 0, -1)); this.regler(S + '_main', repere(v(M.d), v(M.n)).multiply(this.reposMain[S].clone().invert())); } else { this.euler('bras' + S); this.euler('avant' + S); this.euler(S + '_main'); }
      this.doigts(S, M);
      if (F) { this.ik('cuisse' + S, 'jambe' + S, this.tete['pied' + S], v(F.p), v(F.genou ?? [k * .15, 0, 1]), new THREE.Vector3(0, 0, 1)); const r = this.queue['pied' + S].clone().sub(this.tete['pied' + S]); this.regler('pied' + S, repere(v(F.d ?? r.toArray() as V3), new THREE.Vector3(0, 1, 0)).multiply(repere(r, new THREE.Vector3(0, 1, 0)).invert())); } else { this.euler('cuisse' + S); this.euler('jambe' + S); this.euler('pied' + S); } }
    this.euler('oreilleG1', p.oreilleG); this.euler('oreilleG2', p.oreilleG2); this.euler('oreilleD1', p.oreilleD); this.euler('oreilleD2', p.oreilleD2); if (this.os.queue1) { this.euler('queue1', p.queue); this.euler('queue2', p.queue); } g.updateMatrixWorld(true);
  }
}

function toileTexture(l = 1024, h = 1024) { const c = new OffscreenCanvas(l, h), t = new THREE.CanvasTexture(c as any); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return { x: c.getContext('2d')!, t }; }

export async function chargerLou(m: Moteur) {
  const pilou = await m.texture('textures/pilou.webp'), f = toileTexture(); const p = await Personnage.charger(m, 'lou', n => n === 'pyjama' ? { map: pilou, tuile: [5.2, .62], id: 1, vivant: 1 } : n === 'tete' ? { map: pilou, tuile: [1, 0], id: 2, vivant: 1, visage: f.t, visageCadre: [0, .965, .16, .16] } : n === 'cheveux' ? { map: pilou, tuile: [1, 0], id: 3, vivant: 1 } : { map: pilou, tuile: [1, 0], id: 4, vivant: 1 });
  return Object.assign(p, { visage(v_: VisageLou) { dessinerLou(f.x, v_); f.t.needsUpdate = true; } });
}
export async function chargerPersonne(m: Moteur) {
  const [pilou, ard] = await Promise.all([m.texture('textures/pilou.webp'), m.texture('textures/ardoise.webp')]), f = toileTexture(); const p = await Personnage.charger(m, 'personne', n => n === 'corps' ? { map: pilou, tuile: [3.4, .75], id: 10, ardoise: true, vivant: 1 } : n === 'ardoise' ? { map: ard, tuile: [2.6, 0], id: 11, ardoise: true, visage: f.t, visageCadre: [0, 2.095, .155, .155 * 1.18] } : { map: pilou, tuile: [6, .3], id: 12, ardoise: true, vivant: 1 }); let der = '';
  return Object.assign(p, { visage(v_: VisageCraie) { const c = JSON.stringify(v_); if (c === der) return; der = c; dessinerCraie(f.x, v_); f.t.needsUpdate = true; } });
}
export type Lou = Awaited<ReturnType<typeof chargerLou>>; export type Personne = Awaited<ReturnType<typeof chargerPersonne>>;
/** Tes deux mains, en marinière. */
export async function chargerToi(m: Moteur) { const pilou = await m.texture('textures/pilou.webp'); const p = await Personnage.charger(m, 'toi', n => n.startsWith('manche') ? { map: pilou, tuile: [9, .35], id: 7, vivant: 1 } : { map: pilou, tuile: [1, 0], id: 8, vivant: 1 }); for (const S of ['G', 'D']) for (const q of ['main', 'manche']) p.mailles[q + S].visible = false; return Object.assign(p, { montrer(S: 'G' | 'D', oui: boolean) { p.mailles['main' + S].visible = p.mailles['manche' + S].visible = oui; } }); }
export type Toi = Awaited<ReturnType<typeof chargerToi>>;
