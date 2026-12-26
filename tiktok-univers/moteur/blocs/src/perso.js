// Personnages en blocs arrondis : corps articulé, cheveux, vêtements, accessoires, poses.
import { THREE, boite, sphere, cyl, tore, capsule, evase, cone, plan, groupe, mat, teinte, lerp, borne, elan, lisse, rad, alea, dessin, image, extrude } from './outils.js';
import { Visage, mimique, melange } from './visage.js';
import { POSES } from './poses.js';

export const TETE = { w: .62, h: .56, d: .56, r: .15 };
const sd = (x, y, z, T) => { const a = Math.abs(x) - T.w / 2 + T.r, b = Math.abs(y) - T.h / 2 + T.r, c = Math.abs(z) - T.d / 2 + T.r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - T.r; };
/** point de la surface de la tête (décalé de e) dans la direction azimut th (0 = devant), angle ph depuis le haut */
export function surTete(th, ph, e = 0, T = TETE) { const s = Math.sin(ph), x = Math.sin(th) * s, y = Math.cos(ph), z = Math.cos(th) * s; let t = 1.4; for (let i = 0; i < 40; i++) { const q = sd(x * t, y * t, z * t, T) - e; t -= q; if (Math.abs(q) < 1e-5) break; } return [x * t, y * t, z * t]; }

/** coque posée sur la tête, coupée le long de ligne(th) : cheveux, bonnets, capuches */
export function coque(ligne, ep, c, o = {}) {
  const T = o.T || TETE, nu = o.nu ?? 96, nv = o.nv ?? 20, pos = [], idx = [], bords = [[.87, .28], [.5, .62], [.0, .8], [-.6, .7]], N = nv + 1 + bords.length;
  const E = typeof ep === 'function' ? ep : () => ep;
  for (let u = 0; u < nu; u++) {
    const th = (u / nu) * Math.PI * 2 - Math.PI, yl = ligne(th), e1 = E(th, 1); let lo = .02, hi = Math.PI - .02;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; surTete(th, m, e1, T)[1] > yl ? lo = m : hi = m; }
    for (let v = 0; v <= nv; v++) { const k = v / nv, ph = Math.max(lo * k ** .85, 1e-3); pos.push(...surTete(th, ph, E(th, k), T)); }
    for (const [h, t] of bords) pos.push(...surTete(th, lo + t * e1 / .3, e1 * h, T));
  }
  for (let u = 0; u < nu; u++) for (let v = 0; v < N - 1; v++) { const a = u * N + v, b = ((u + 1) % nu) * N + v; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, c.isMaterial ? c : mat(c, { rugo: .4, ao: .5, ...o })); m.castShadow = m.receiveShadow = true; if (o.dans) o.dans.add(m); return m;
}
const zone = (th, ...pts) => { const a = Math.abs(th); for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], lisse(a, pts[i - 1][0], pts[i][0])); return pts.at(-1)[1]; };
const boules = (liste, c, o = {}) => { const g = new THREE.SphereGeometry(1, 14, 10), m = new THREE.InstancedMesh(g, mat(c, { rugo: .42, ...o }), liste.length), M = new THREE.Matrix4(); liste.forEach(([x, y, z, r], i) => { M.makeScale(r, r, r).setPosition(x, y, z); m.setMatrixAt(i, M); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };

// ---------------------------------------------------------------- cheveux
export const CHEVEUX = {
  court: (g, c, d) => { coque(th => zone(th, [0, .175], [.3, .165], [.98, -.03], [1.3, -.05], [1.72, .0], [2.15, -.17], [3.2, -.19]), (th, k) => .036 + .012 * Math.cos(th) * (1 - k), c, { dans: g }); if (d.chapeau) return; boite(.36, .085, .16, c, { r: .04, pos: [-.06, .315, .17], rot: [.16, -.12, .1], dans: g, rugo: .4 }); boite(.2, .07, .14, c, { r: .034, pos: [.17, .305, .16], rot: [.16, .2, -.16], dans: g, rugo: .4 }); },
  ras: (g, c) => { coque(th => zone(th, [0, .17], [.4, .16], [.78, .06], [1.05, -.02], [1.6, -.02], [2.1, -.17], [3.2, -.18]), .017, c, { dans: g, rugo: .6 }); },
  frange: (g, c) => { coque(th => zone(th, [0, .1], [.62, .085], [.86, -.02], [1.1, -.09], [1.5, -.08], [2.1, -.2], [3.2, -.21]) + .012 * Math.sin(th * 14), (th, k) => .045 + .01 * k, c, { dans: g }); },
  epis: (g, c, d) => { CHEVEUX.ras(g, c); if (d.chapeau) return; const a = alea(5); for (let i = 0; i < 26; i++) { const th = a() * 6.28, ph = a() * .85, p = surTete(th, ph, .0), q = cone(.075 + a() * .03, .2 + a() * .07, c, { seg: 10, pos: p, dans: g, rugo: .4 }); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(p[0] * 1.1, .55, p[2] * .8 + .12).normalize()); } for (const [x, r] of [[-.2, .35], [-.07, .12], [.07, -.1], [.2, -.3]]) cone(.07, .2, c, { seg: 10, pos: [x, .25, .25], rot: [1.0, 0, r], dans: g, rugo: .4 }); },
  boucles: (g, c, d) => { coque(th => zone(th, [0, .165], [.4, .15], [.8, .06], [1.05, -.02], [1.6, -.02], [2.1, -.16], [3.2, -.18]), .03, c, { dans: g }); const a = alea(d.graine ?? 3), l = []; for (let i = 0; i < 74; i++) { const u = i / 74, th = i * 2.39996, ph = .12 + Math.sqrt(u) * 1.24, p = surTete(th, ph, .022), r = .058 + a() * .022; const lim = zone(((th + Math.PI) % 6.2832) - Math.PI, [0, .17], [.6, .15], [.9, .06], [1.6, .02], [3.2, -.1]); if (p[1] < lim + .015) continue; l.push([p[0], p[1], p[2], r]); } g.add(boules(l, c)); },
  afro: (g, c) => { const bord = th => zone(th, [0, .165], [.45, .15], [.85, .05], [1.3, -.03], [2.1, -.1], [3.2, -.13]); coque(bord, (th, k) => .15 * (1 - .8 * k ** 3) * (.86 + .14 * Math.cos(th + Math.PI)) + .012, c, { dans: g, rugo: .75, nv: 18 }); const a = alea(9), l = []; for (let i = 0; i < 190; i++) { const th = i * 2.39996, ph = Math.sqrt(i / 190) * 1.72, p = surTete(th, ph, .135 * (1 - .55 * lisse(ph, 1.0, 1.7)) - .02 * a()); if (p[2] > .2 && p[1] < .22) continue; if (p[1] < bord(((th + Math.PI) % 6.2832) - Math.PI) + .02) continue; l.push([p[0], p[1], p[2], .042 + a() * .02]); } g.add(boules(l, c, { rugo: .75 })); },
  carre: (g, c) => { coque(th => zone(th, [0, .09], [.6, .075], [.84, -.05], [.98, -.25], [3.2, -.27]), (th, k) => .05 + .012 * k, c, { dans: g }); boite(.72, .3, .3, c, { r: .1, pos: [0, -.18, -.17], dans: g, rugo: .4 }); },
  long: (g, c) => { coque(th => zone(th, [0, .17], [.3, .15], [.78, -.02], [1.0, -.25], [3.2, -.27]), (th, k) => .045 + .012 * k, c, { dans: g }); boite(.7, .66, .24, c, { r: .1, pos: [0, -.3, -.2], dans: g, rugo: .4 }); for (const s of [-1, 1]) boite(.1, .52, .2, c, { r: .048, pos: [s * .325, -.26, .02], dans: g, rugo: .4 }); },
  couettes: (g, c, d) => { CHEVEUX.frange(g, c); for (const s of [-1, 1]) { sphere(.055, d.elastique || '#ff6b8b', { pos: [s * .37, .1, -.06], dans: g }); boite(.17, .36, .18, c, { r: .08, pos: [s * .46, -.07, -.07], rot: [0, 0, s * .22], dans: g, rugo: .4 }); } },
  queue: (g, c, d) => { coque(th => zone(th, [0, .175], [.4, .16], [.8, .03], [1.1, -.06], [2.1, -.16], [3.2, -.18]), .04, c, { dans: g }); sphere(.06, d.elastique || '#ffd34d', { pos: [0, .14, -.36], dans: g }); boite(.2, .46, .18, c, { r: .085, pos: [0, -.08, -.43], rot: [.22, 0, 0], dans: g, rugo: .4 }); },
  chignon: (g, c) => { coque(th => zone(th, [0, .175], [.3, .15], [1.02, -.07], [1.5, -.1], [2.2, -.17], [3.2, -.18]), (th, k) => .045, c, { dans: g }); sphere(.17, c, { pos: [0, .36, -.12], ech: [1, .82, 1], dans: g, rugo: .42 }); tore(.1, .028, teinte(c, -.12), { pos: [0, .275, -.1], rot: [Math.PI / 2, 0, 0], dans: g }); },
  chauve: (g, c) => { for (const s of [-1, 1]) { sphere(.1, c, { pos: [s * .335, .0, -.03], ech: [.55, .9, 1.15], dans: g }); sphere(.085, c, { pos: [s * .3, -.02, -.2], ech: [.8, .9, 1], dans: g }); } boite(.5, .14, .1, c, { r: .049, pos: [0, -.03, -.27], dans: g }); },
  tresses: (g, c, d) => { CHEVEUX.queue.length; coque(th => zone(th, [0, .175], [.4, .16], [.8, .03], [1.1, -.06], [2.1, -.16], [3.2, -.18]), .036, c, { dans: g }); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) sphere(.075 - i * .006, c, { pos: [s * (.36 + i * .012), .0 - i * .095, -.04 + i * .012], ech: [1, .85, 1], dans: g }); sphere(.038, d.elastique || '#6fd0ff', { pos: [s * .415, -.49, .01], dans: g }); } },
  pointe: (g, c, d) => { CHEVEUX.ras(g, c); if (d.chapeau) return; for (let i = 0; i < 5; i++) boite(.12, .2 - i * .012, .15, c, { r: .055, pos: [0, .33 - Math.abs(i - 1) * .018, .2 - i * .115], rot: [-.25 + i * .02, 0, 0], dans: g, rugo: .4 }); },
  houppe: (g, c, d) => { CHEVEUX.ras(g, c); if (d.chapeau) return; boite(.5, .17, .3, c, { r: .08, pos: [.02, .33, .12], rot: [-.22, 0, .05], dans: g, rugo: .38 }); boite(.42, .13, .26, c, { r: .064, pos: [0, .31, -.12], rot: [.05, 0, 0], dans: g, rugo: .38 }); },
  aucun: () => { },
};
// ---------------------------------------------------------------- chapeaux & accessoires de tête
export const TETIERE = {
  toque: g => { cyl(.3, .29, .2, '#fbf7f0', { pos: [0, .34, -.01], dans: g }); sphere(.36, '#fffdf8', { pos: [0, .53, -.01], ech: [1, .6, 1], dans: g }); for (const [x, z] of [[-.2, .12], [.2, .1], [0, -.2], [.05, .24], [-.18, -.12]]) sphere(.17, '#fffdf8', { pos: [x, .55, z], ech: [1, .72, 1], dans: g }); },
  hautdeforme: (g, o) => { const c = o.couleur || '#23202b'; cyl(.5, .5, .045, c, { pos: [0, .25, 0], dans: g, rugo: .3 }); cyl(.36, .325, .5, c, { pos: [0, .49, 0], dans: g, rugo: .3 }); cyl(.337, .334, .1, o.ruban || '#e0b23c', { pos: [0, .32, 0], dans: g }); },
  casquette: (g, o) => { const c = o.couleur || '#e8463c'; coque(th => zone(th, [0, .12], [.8, .11], [1.6, .06], [3.2, -.02]), (t, k) => .05, c, { dans: g }); const v = boite(.5, .035, .3, o.visiere || teinte(c, -.15), { r: .017, pos: [0, .13, .4], rot: [.12, 0, 0], dans: g }); sphere(.035, c, { pos: [0, .335, 0], dans: g }); },
  bonnet: (g, o) => { const c = o.couleur || '#e8463c'; g.position.y = o.y || 0; coque(th => .1, (t, k) => .055 + .05 * (1 - k), c, { dans: g, rugo: .8 }); coque(th => .075, (t, k) => k > .74 ? .085 : .02, o.revers || teinte(c, .25), { dans: g, rugo: .8, nv: 16 }); sphere(.1, o.pompon || '#fff6e6', { pos: [0, .43, 0], dans: g, rugo: .9 }); },
  beret: (g, o) => { const c = o.couleur || '#3d4a7a'; cyl(.34, .33, .07, teinte(c, -.15), { pos: [0, .235, 0], dans: g }); sphere(.42, c, { pos: [-.05, .3, -.02], ech: [1, .34, 1], rot: [0, 0, .1], dans: g, rugo: .7 }); cyl(.015, .02, .07, c, { pos: [-.06, .46, -.02], dans: g }); },
  couronne: (g, o) => { const c = o.couleur || '#ffc93c'; cyl(.3, .29, .12, c, { pos: [0, .3, 0], dans: g, rugo: .22, metal: .35 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; cone(.07, .16, c, { seg: 8, pos: [Math.sin(a) * .26, .42, Math.cos(a) * .26], dans: g, rugo: .22, metal: .35 }); sphere(.026, i % 2 ? '#ff5470' : '#4fc3ff', { pos: [Math.sin(a) * .3, .3, Math.cos(a) * .3], dans: g, rugo: .15 }); } },
  kepi: (g, o) => { const c = o.couleur || '#2f4fa0'; cyl(.33, .32, .18, c, { pos: [0, .3, 0], dans: g }); cyl(.3, .325, .04, teinte(c, .15), { pos: [0, .4, 0], dans: g }); boite(.44, .03, .2, '#1b1b22', { r: .014, pos: [0, .235, .36], rot: [.18, 0, 0], dans: g, rugo: .25 }); cyl(.327, .327, .035, o.galon || '#ffd34d', { pos: [0, .25, 0], dans: g }); },
  paille: (g, o) => { cyl(.62, .64, .035, '#ecc877', { pos: [0, .22, 0], dans: g, rugo: .8 }); cyl(.28, .34, .22, '#ecc877', { pos: [0, .33, 0], dans: g, rugo: .8 }); cyl(.337, .342, .06, o.ruban || '#ff6b8b', { pos: [0, .26, 0], dans: g }); },
  fete: (g, o) => { cone(.2, .42, o.couleur || '#ff6b8b', { pos: [.04, .46, 0], rot: [0, 0, -.1], dans: g }); sphere(.06, '#ffd34d', { pos: [.065, .68, 0], dans: g }); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = .32 + i * .035, r = .2 * (1 - (h - .25) / .42) + .006; sphere(.022, ['#ffd34d', '#6fd0ff', '#fff'][i % 3], { pos: [.03 + Math.sin(a) * r, h, Math.cos(a) * r], dans: g }); } },
  serretete: (g, o) => { tore(.335, .028, o.couleur || '#ff6b8b', { arc: Math.PI, pos: [0, .02, .02], ech: [1, .98, 1], dans: g }); },
  lunettes: (g, o) => { g.position.set(0, -.02, .026); const c = o.couleur || '#2b2430', r = o.r || .1; for (const s of [-1, 1]) { tore(r, .015, c, { pos: [s * .124, .008, .3], dans: g, rugo: .3 }); const v = cyl(r, r, .006, '#eaf6ff', { pos: [s * .124, .008, .298], rot: [Math.PI / 2, 0, 0], dans: g, opacite: .07, rugo: .05, env: .6, b: .002 }); v.castShadow = false; v.renderOrder = 4; v.material.depthWrite = false; boite(.05, .02, .02, c, { r: .008, pos: [s * .243, .02, .292], rot: [0, s * .5, 0], dans: g }); } boite(.045, .018, .018, c, { r: .008, pos: [0, .02, .305], dans: g }); },
  soleil: (g, o) => { for (const s of [-1, 1]) { boite(.235, .15, .035, '#17151d', { r: .017, pos: [s * .135, .01, .305], dans: g, rugo: .12 }); boite(.02, .025, .3, '#17151d', { r: .008, pos: [s * .325, .04, .15], dans: g }); } boite(.6, .028, .03, o.couleur || '#17151d', { r: .012, pos: [0, .07, .307], dans: g, rugo: .2 }); },
  moustache: (g, o) => { const c = o.couleur || '#4a2a18'; for (const s of [-1, 1]) { sphere(.062, c, { pos: [s * .052, -.078, .292], ech: [1.12, .55, .5], rot: [0, 0, s * -.3], dans: g }); sphere(.034, c, { pos: [s * .125, -.076, .29], ech: [1.25, .6, .55], rot: [0, 0, s * .5], dans: g }); } },
  barbe: (g, o) => { const c = o.couleur || '#e9e4dc'; const T = { ...TETE }; const m = coque(th => zone(th, [0, -.05], [.35, -.06], [.8, -.0], [1.15, .1], [1.3, .28]), .04, c, { rugo: .7 }); boite(.5, .24, .13, c, { r: .062, pos: [0, -.24, .26], dans: g, rugo: .7 }); boite(.36, .16, .12, c, { r: .058, pos: [0, -.36, .25], dans: g, rugo: .7 }); for (const s of [-1, 1]) boite(.09, .3, .2, c, { r: .043, pos: [s * .3, -.12, .16], dans: g, rugo: .7 }); },
  /** barbe courte qui laisse voir la bouche */
  barbe_courte: (g, o) => { const c = o.couleur || '#3a2720'; boite(.54, .13, .13, c, { r: .055, seg: 4, pos: [0, -.287, .245], dans: g, rugo: .7 }); boite(.34, .1, .11, c, { r: .045, seg: 4, pos: [0, -.35, .235], dans: g, rugo: .7 }); for (const s of [-1, 1]) boite(.075, .2, .18, c, { r: .035, seg: 4, pos: [s * .298, -.215, .17], dans: g, rugo: .7 }); },
  bouc: (g, o) => { boite(.16, .1, .07, o.couleur || '#2b1a12', { r: .032, pos: [0, -.255, .28], dans: g }); },
  /** écharpe enroulée jusqu'aux yeux ; { couleur, second, y, e } */
  cache_nez: (g, o) => { const c = o.couleur || '#ffd034', y = o.y ?? -.2, e = o.e ?? .025; boite(TETE.w + .06 + e, .19, TETE.d + .06 + e, c, { r: .085, seg: 5, pos: [0, y, 0], dans: g }).material = mat('#fff', { carte: dessin(64, 32, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = o.second || '#ffffff'; x.fillRect(0, h * .38, w, h * .24); }), rugo: .85 }); boite(.15, .34, .06, c, { r: .028, pos: [.2, y - .2, TETE.d / 2 + .06 + e], rot: [.06, 0, .12], dans: g, rugo: .85 }); },
  /** thermomètre dans la bouche */
  thermo: (g, o) => { const q = groupe({ pos: [.05, -.135, .27], rot: [1.15, 0, -.62], dans: g }); cyl(.021, .021, .3, '#ffffff', { pos: [0, .15, 0], dans: q, b: .009, rugo: .2, ombre: false }); cyl(.012, .012, .2, o.couleur || '#ff2f45', { pos: [0, .13, .016], dans: q, b: .004, emis: .4, ombre: false }); sphere(.026, '#c9d2dd', { pos: [0, .3, 0], dans: q, ombre: false }); },
  /** glaçons accrochés aux cheveux et sous le nez */
  glacons: (g, o) => { const c = o.couleur || '#dff3ff'; for (const [x, y, z, l] of [[-.29, .09, .24, .13], [-.2, .13, .3, .17], [-.1, .15, .31, .11], [.15, .14, .31, .15], [.25, .11, .28, .19], [.31, .08, .2, .12]]) cone(.026, l, c, { pos: [x, y - l / 2, z], rot: [Math.PI, 0, 0], dans: g, rugo: .06, opacite: .92, ombre: false }); if (o.nez !== false) for (const s of [-1, 1]) cone(.017, .085 + (s > 0 ? .02 : 0), c, { pos: [s * .035, -.1, .298], rot: [Math.PI, 0, 0], dans: g, rugo: .06, opacite: .92, ombre: false }); },
  scotch: (g, o) => { const c = o.couleur || '#c9d0da'; boite(.36, .13, .02, c, { r: .008, pos: [0, -.13, .293], rot: [0, 0, .04], dans: g, rugo: .35 }); for (const s of [-1, 1]) boite(.05, .13, .012, c, { r: .005, pos: [s * .19, -.13 + s * .007, .282], rot: [0, s * .55, .04], dans: g, rugo: .35 }); for (const y of [-.03, .0, .03]) boite(.34, .004, .004, '#aab3c0', { r: .001, pos: [0, -.13 + y, .304], rot: [0, 0, .04], dans: g, ombre: false }); },
  boucles_oreilles: (g, o) => { for (const s of [-1, 1]) sphere(.032, o.couleur || '#ffd34d', { pos: [s * .335, -.13, .06], dans: g, rugo: .2, metal: .3 }); },
  /** serre-tête avec des bois de renne */
  rennes: (g, o) => { const c = o.couleur || '#9a6540', b = o.bande || '#e8354a'; tore(.338, .026, b, { arc: Math.PI, pos: [0, .02, .02], dans: g }); for (const s of [-1, 1]) { const q = groupe({ pos: [s * .15, .32, .02], rot: [0, 0, s * -.3], dans: g }); capsule(.026, .2, c, { pos: [0, .1, 0], dans: q, rugo: .7 }); capsule(.021, .1, c, { pos: [s * .055, .12, 0], rot: [0, 0, s * -.95], dans: q, rugo: .7 }); capsule(.02, .08, c, { pos: [s * -.045, .2, 0], rot: [0, 0, s * .8], dans: q, rugo: .7 }); sphere(.05, o.pompon || '#5fbf7a', { pos: [s * .02, -.02, .015], dans: q, rugo: .5 }); } },
  noeud_cheveux: (g, o) => { const c = o.couleur || '#ff5c7a'; for (const s of [-1, 1]) sphere(.09, c, { pos: [.16 + s * .075, .33, .12], ech: [1, .72, .5], rot: [0, 0, s * .35], dans: g }); sphere(.04, teinte(c, -.12), { pos: [.16, .33, .15], dans: g }); },
  casque: (g, o) => { const c = o.couleur || '#ff5c7a'; tore(.345, .028, c, { arc: Math.PI, pos: [0, .04, 0], dans: g }); for (const s of [-1, 1]) cyl(.12, .12, .1, c, { pos: [s * .36, .0, 0], rot: [0, 0, Math.PI / 2], dans: g }); },
};

// ---------------------------------------------------------------- textures de vêtements
const tissu = {
  rayures: (a, b, n = 5) => dessin(64, 256, (x, w, h) => { for (let i = 0; i < n * 2; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, i * h / (n * 2), w, h / (n * 2) + 1); } }),
  carreaux: (a, b, n = 4) => dessin(256, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; x.globalAlpha = .55; for (let i = 0; i < n; i++) { x.fillRect(i * w / n, 0, w / n / 2, h); x.fillRect(0, i * h / n, w, h / n / 2); } }),
  pois: (a, b, n = 5) => dessin(256, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.beginPath(); x.arc((i + (j % 2 ? .75 : .25)) * w / n, (j + .5) * h / n, w / n * .17, 0, 7); x.fill(); } }),
  etoiles: (a, b, n = 3) => dessin(256, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const cx = (i + (j % 2 ? .75 : .25)) * w / n, cy = (j + .5) * h / n, r = w / n * (.2 + (i + j) % 2 * .06); x.beginPath(); for (let k = 0; k < 10; k++) { const q = k * Math.PI / 5 - Math.PI / 2 + i, R = k % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); } x.closePath(); x.fill(); } }),
  fleurs: (a, b, n = 4) => dessin(256, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const cx = (i + (j % 2 ? .75 : .25)) * w / n, cy = (j + .5) * h / n, r = w / n * .13; x.fillStyle = b; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + Math.cos(k * 1.257) * r, cy + Math.sin(k * 1.257) * r, r * .72, 0, 7); x.fill(); } x.fillStyle = '#ffd86b'; x.beginPath(); x.arc(cx, cy, r * .6, 0, 7); x.fill(); } }),
};
const etoffe = d => typeof d === 'string' ? d : d.motif ? mat('#ffffff', { carte: tissu[d.motif](d.couleur, d.second || '#fff', d.n), rugo: .6 }) : d.couleur;

export class Perso {
  constructor(id, d) {
    this.id = id; this.d = d; const T = this.T = d.taille ?? 1, K = d.tete ?? 1.08, P = d.peau || '#f0b98d', g = this.g = new THREE.Group(); g.name = id;
    const haut = { type: 'tshirt', couleur: '#5aa7ff', ...(typeof d.haut === 'string' ? { couleur: d.haut } : d.haut) }, bas = { type: 'pantalon', couleur: '#33466e', ...(typeof d.bas === 'string' ? { couleur: d.bas } : d.bas) }, ch = d.chaussures || '#ffffff', big = d.carrure ?? 1;
    const cH = etoffe(haut), cB = etoffe(bas), sat = { rugo: .5 }; const manche = haut.manches || (haut.type === 'tshirt' || haut.type === 'salopette' ? 'courtes' : 'longues');
    const W = .62 * big, HT = .6, D = .34 * (d.epaisseur ?? 1), hj = .30, bw = .235; this.HB = .66; this.L1 = .3; this.L2 = .335;
    const q = this.corps = groupe({ dans: g }), bs = this.bassin = groupe({ pos: [0, this.HB, 0], dans: q });
    boite(W * .97, .17, D * .97, cB, { r: .07, pos: [0, .02, 0], dans: bs, ...sat });
    // jambes
    this.j = {};
    for (const [k, s] of [['g', 1], ['d', -1]]) {
      const h = groupe({ pos: [s * W * .255, 0, 0], dans: bs }), court = bas.type === 'short' || bas.type === 'jupe';
      boite(W * .46, hj + .08, D * .86, court && bas.type === 'jupe' ? P : cB, { r: .06, pos: [0, -hj / 2 + .02, 0], dans: h, ...sat });
      const n = groupe({ pos: [0, -hj + .02, 0], dans: h }); boite(W * .45, hj + .04, D * .84, court ? P : cB, { r: .06, pos: [0, -hj / 2 + .02, 0], dans: n, ...sat });
      const c1 = Array.isArray(ch) ? ch[k === 'g' ? 0 : 1] : ch, pied = groupe({ pos: [0, -hj, 0], dans: n }); if (d.pieds !== false) { boite(W * .47, .13, .4, c1, { r: .055, pos: [0, -.015, .045], dans: pied, rugo: .42 }); boite(W * .485, .045, .42, d.semelle || teinte(c1, c1 === '#ffffff' ? -.16 : .55), { r: .02, pos: [0, -.06, .045], dans: pied }); } if ((d.bottes || '').includes(k)) { boite(W * .5, .21, D * .95, c1, { r: .06, pos: [0, .1, 0], dans: pied, rugo: .3 }); boite(W * .52, .045, D * .99, teinte(c1, .45), { r: .02, pos: [0, .2, 0], dans: pied }); }
      this.j[k] = { h, n, pied };
    }
    if (bas.type === 'jupe') this.jupe = evase(W * 1.0, W * 1.42, .34, D * 1.02, D * 1.75, cB, { pos: [0, -.12, 0], r: .05, dans: bs, ...sat });
    // torse
    const t = this.torse = groupe({ pos: [0, .06, 0], dans: bs }); this.tronc = boite(W, HT, D, cH, { r: .085, seg: 5, pos: [0, HT / 2, 0], dans: t, ...sat });
    this.epH = HT - .13; const colH = teinte(haut.couleur, -.14);
    const devant = (w, h, y, f, o = {}) => image(w, h, f, { pos: [o.x || 0, y, D / 2 + .004], trans: true, dans: t, px: 256, rugo: .6 });
    const ty = haut.type;
    if (ty === 'tshirt' || ty === 'pull') { cyl(.16, .17, .035, colH, { pos: [0, HT + .004, 0], dans: t }); if (ty === 'pull') boite(W * 1.012, .075, D * 1.02, colH, { r: .035, pos: [0, .045, 0], dans: t }); }
    if (ty === 'chemise' || haut.cravate) { for (const s of [-1, 1]) boite(.17, .075, .05, haut.col || '#ffffff', { r: .02, pos: [s * .085, HT - .035, D / 2 - .0], rot: [0, 0, s * .5], dans: t }); if (!haut.cravate) for (let i = 0; i < 3; i++) sphere(.016, teinte(haut.couleur, -.3), { pos: [0, HT - .14 - i * .14, D / 2 + .004], dans: t }); }
    if (haut.cravate) { boite(.075, .07, .045, haut.cravate, { r: .02, pos: [0, HT - .075, D / 2 + .012], dans: t }); boite(.1, .34, .03, haut.cravate, { r: .014, pos: [0, HT - .27, D / 2 + .01], dans: t }); }
    if (ty === 'salopette') { boite(W * .66, .32, .05, cB, { r: .024, pos: [0, .2, D / 2 + .004], dans: t }); for (const s of [-1, 1]) { boite(.075, .36, .035, cB, { r: .015, pos: [s * W * .27, HT - .15, D / 2 + .006], dans: t }); boite(.075, .4, .035, cB, { r: .015, pos: [s * W * .27, HT - .2, -D / 2 - .006], dans: t }); boite(.075, .035, D + .04, cB, { r: .015, pos: [s * W * .27, HT + .004, 0], dans: t }); sphere(.026, '#ffd34d', { pos: [s * W * .27, HT - .27, D / 2 + .026], ech: [1, 1, .5], dans: t }); } boite(.2, .13, .03, teinte(bas.couleur, .12), { r: .014, pos: [0, .2, D / 2 + .026], dans: t }); boite(W * 1.01, .1, D * 1.02, cB, { r: .04, pos: [0, .03, 0], dans: t }); }
    if (['veste', 'manteau', 'blouse', 'costume', 'gilet'].includes(ty)) { // panneaux ouverts sur une chemise
      const cc = cH, dess = haut.dessous || '#fffaf0', e = .035, long = ty === 'manteau' || ty === 'blouse'; this.tronc.material = mat(dess, sat);
      boite(W + e * 2, HT + .01, .1, cc, { r: .048, pos: [0, HT / 2, -D / 2 - .0], dans: t, ...sat }); for (const s of [-1, 1]) { boite(.09, HT + .01, D + .05, cc, { r: .042, pos: [s * (W / 2 - .0), HT / 2, 0], dans: t, ...sat }); boite(W * (ty === 'gilet' ? .33 : .36), HT + .008, .065, cc, { r: .03, pos: [s * W * .33, HT / 2, D / 2 + .005], dans: t, ...sat }); if (ty !== 'gilet' && ty !== 'blouse') boite(.09, .3, .03, colH, { r: .013, pos: [s * W * .2, HT - .18, D / 2 + .042], rot: [0, 0, s * .2], dans: t }); }
      boite(W + .05, .06, D + .06, cc, { r: .028, pos: [0, HT - .006, 0], ech: [.98, 1, .98], dans: t, ...sat });
      if (long) { this.pan = groupe({ dans: bs }); const z = this.pan; boite(W + e * 2, .46, .075, cc, { r: .036, pos: [0, -.15, -D / 2 - .0], dans: z, ...sat }); for (const s of [-1, 1]) { boite(.075, .46, D + .03, cc, { r: .036, pos: [s * (W / 2 + .012), -.15, 0], dans: z, ...sat }); boite(W * .36, .46, .06, cc, { r: .028, pos: [s * W * .335, -.15, D / 2 + .012], dans: z, ...sat }); boite(.13, .035, .03, colH, { r: .012, pos: [s * W * .33, -.06, D / 2 + .046], dans: z }); } }
      for (let i = 0; i < 3; i++) sphere(.022, haut.boutons || colH, { pos: [-W * .19, .14 + i * .14, D / 2 + .04], ech: [1, 1, .5], dans: t });
    }
    if (ty === 'robe') { this.jupe = evase(W * 1.0, W * 1.5, haut.longueur || .46, D * 1.02, D * 1.95, cH, { pos: [0, -.17 - ((haut.longueur || .46) - .46) / 2, 0], r: .06, dans: bs, ...sat }); boite(W * 1.02, .07, D * 1.03, haut.ceinture || colH, { r: .03, pos: [0, .03, 0], dans: t }); cyl(.17, .19, .04, haut.col || '#fff', { pos: [0, HT + .0, 0], dans: t }); }
    if (haut.logo) devant(.3, .3, HT * .56, haut.logo);
    for (const [x, y, r, a] of haut.pieces || []) { image(r, r, (c, w, h) => { c.fillStyle = a || '#d98b5f'; c.beginPath(); c.roundRect(w * .08, h * .08, w * .84, h * .84, w * .12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.setLineDash([w * .08, w * .07]); c.lineWidth = w * .035; c.strokeRect(w * .15, h * .15, w * .7, h * .7); }, { pos: [x, y, D / 2 + .042], rot: [0, 0, (x * 7) % .5], trans: true, dans: y < 0 ? this.pan || t : t, px: 128 }); }
    for (const [x, y, r] of haut.trous || []) image(r, r, (c, w, h) => { const e = (k, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * 6.283, z = w * k * (1 + .17 * Math.sin(q * 2 + x * 31) + .12 * Math.sin(q * 3 + y * 23) + .05 * Math.sin(q * 11)); i ? c.lineTo(w / 2 + Math.cos(q) * z, h / 2 + Math.sin(q) * z * .9) : c.moveTo(w / 2 + z, h / 2); } c.fill(); }; e(.37, teinte(haut.couleur, .42)); e(.31, teinte(haut.couleur, -.35)); e(.285, '#3a2523'); c.save(); c.translate(w * .02, h * .035); e(.24, '#2a1a1a'); c.restore(); }, { pos: [x, y, D / 2 + .044], trans: true, dans: y < 0 ? this.pan || t : t, px: 160 });
    // bras
    this.b = {};
    for (const [k, s] of [['g', 1], ['d', -1]]) {
      const e = groupe({ pos: [s * (W / 2 + bw / 2 + .012), this.epH, 0], dans: t }); boite(bw, .36, .255, cH, { r: .075, seg: 4, pos: [0, -.105, 0], dans: e, ...sat });
      const c = groupe({ pos: [0, -this.L1 + .045, 0], dans: e }), lg = manche === 'longues'; boite(bw * .97, .27, .245, lg ? cH : P, { r: .07, seg: 4, pos: [0, -.095, 0], dans: c, ...(lg ? sat : { rugo: .4 }) }); if (lg) boite(bw * 1.03, .06, .26, haut.poignets || colH, { r: .028, pos: [0, -.215, 0], dans: c });
      const m = groupe({ pos: [0, -.3, 0], dans: c }); boite(bw * .93, .17, .235, (Array.isArray(d.gants) ? d.gants[k === 'g' ? 0 : 1] : d.gants) || P, { r: .065, seg: 4, pos: [0, 0, 0], dans: m, rugo: .4 }); this.b[k] = { e, c, m, s };
      if (manche === 'courtes') boite(bw * 1.04, .05, .265, colH, { r: .024, pos: [0, -.255, 0], dans: e });
    }
    if (manche === 'courtes') for (const k of 'gd') { const e = this.b[k].e; e.children[0].scale.y = .95; }
    // tête
    const c = this.cou = groupe({ pos: [0, HT + .01, 0], dans: t }); cyl(.13, .13, .1, teinte(P, -.08), { pos: [0, .03, 0], dans: c });
    const h = this.tete = groupe({ pos: [0, .045 + TETE.h / 2 * K, 0], ech: K, dans: c }); this.K = K; boite(TETE.w, TETE.h, TETE.d, P, { r: TETE.r, seg: 8, dans: h, rugo: .4, ao: .28, recoit: false }); // visage toujours net : pas d'ombre portée
    const CACHE = ['carre', 'long', 'chignon', 'frange', 'couettes', 'afro']; if (d.oreilles !== false && !CACHE.includes((typeof d.cheveux === 'string' ? d.cheveux : d.cheveux?.type) || 'court')) for (const s of [-1, 1]) { boite(.06, .13, .11, P, { r: .028, pos: [s * .322, -.02, -.01], dans: h, rugo: .4, ao: .4 }); }
    if (d.nez) sphere(.036, teinte(P, -.09), { pos: [0, -.05, .286], ech: [1, .85, .8], dans: h, rugo: .4, ao: .28, recoit: false });
    const cv = { type: 'court', couleur: '#3a2417', ...(typeof d.cheveux === 'string' ? { type: d.cheveux } : d.cheveux) }; this.poils = groupe({ dans: h }); cv.chapeau = (d.access || []).some(a => ['toque', 'casquette', 'bonnet', 'beret', 'kepi', 'paille', 'hautdeforme', 'casque_velo', 'calot'].includes(Array.isArray(a) ? a[0] : a)); CHEVEUX[cv.type](this.poils, cv.couleur, cv);
    this.visage = new Visage(TETE, { sourcils: d.sourcils || teinte(cv.couleur, -.25), rides: d.rides, taches: d.taches, cils: d.cils, sansBouche: d.sansBouche }); h.add(this.visage.m);
    this.acc = {}; for (const a of d.access || []) { const [n, o] = Array.isArray(a) ? a : [a, {}]; if (TETIERE[n]) { const z = this.acc[n] = groupe({ dans: h }); TETIERE[n](z, o); } else if (CORPS[n]) { const z = this.acc[n] = groupe({ dans: t }); CORPS[n](z, o, { W, HT, D, h, P, b: this.b }); } else throw new Error('accessoire inconnu : ' + n); }
    g.scale.setScalar(T); this.graine = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7); this.hauteurTete = () => (this.HB + .06 + HT + .055 + TETE.h / 2 * K) * T;
    const al = alea(this.graine); this.clins = []; for (let x = al() * 2 + .6; x < 400; x += 1.7 + al() * 2.8) this.clins.push(x);
    this.dt = al() * 10; this.tenus = {};
    if (d.seul) g.traverse(m => { if (!m.isMesh) return; let q = m; while (q && q !== this.tete && q !== g) q = q.parent; if ((q === this.tete) !== (d.seul === 'tete')) m.visible = false; }); // seul: 'tete' (une tête posée) ou 'corps' (il a perdu la tête)
  }
  // ------------------------------------------------------------ poses
  _bras(P, k) { // -> quaternion d'épaule + pli du coude ; accepte des angles ou une cible de main
    const cib = P['m' + k]; if (cib) return this._ik(cib, k, P['c' + k]); const a = P['b' + k] || [0, 0, 0, 0], s = k === 'g' ? 1 : -1;
    return { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-rad(a[0]), rad(a[2] || 0) * s, rad(a[1] || 0) * s, 'XZY')), e: a[3] || 0 };
  }
  _ik(c, k, pole) { // cible dans le repère du torse (x vers l'extérieur du bras)
    const s = k === 'g' ? 1 : -1, S = this.b[k].e.position, L1 = this.L1 - .045, L2 = .3, d = new THREE.Vector3(c[0] - S.x, c[1] - S.y, c[2] - S.z), D = borne(d.length(), .1, L1 + L2 - .002);
    const co = (D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), e = Math.acos(borne(co, -1, 1)), H = new THREE.Vector3(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize(), z = new THREE.Vector3(0, 0, -1), V = z.clone().addScaledVector(H, -z.dot(H)).normalize(), w = H.clone().cross(V);
    const U = d.normalize(), p = new THREE.Vector3(...(pole || [s * .55, -1, -.35])), Q = p.clone().addScaledVector(U, -p.dot(U)).normalize(), R = U.clone().cross(Q);
    const A = new THREE.Matrix4().makeBasis(H, V, w), B = new THREE.Matrix4().makeBasis(U, Q, R); return { q: new THREE.Quaternion().setFromRotationMatrix(B.multiply(A.transpose())), e: e * 180 / Math.PI };
  }
  _res(p, t) { // pose nommée, objet, ou fonction du temps
    let v = typeof p === 'string' ? POSES[p] : p; if (!v) throw new Error('pose inconnue : ' + p); if (typeof v === 'function') v = v(t, this); if (v.base) v = { ...this._res(v.base, t).brut, ...v };
    return { brut: v, y: v.y || 0, x: v.x || 0, z: v.z || 0, co: v.corps || [0, 0, 0], to: v.torse || [0, 0, 0], te: v.tete || [0, 0, 0], g: this._bras(v, 'g'), d: this._bras(v, 'd'), jg: v.jg || [0, 0, 0], jd: v.jd || [0, 0, 0] };
  }
  _mel(a, b, u) { const v = (p, q) => p.map((x, i) => lerp(x, q[i] ?? 0, u)); return { y: lerp(a.y, b.y, u), x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), co: v(a.co, b.co), to: v(a.to, b.to), te: v(a.te, b.te), g: { q: a.g.q.clone().slerp(b.g.q, u), e: lerp(a.g.e, b.g.e, u) }, d: { q: a.d.q.clone().slerp(b.d.q, u), e: lerp(a.d.e, b.d.e, u) }, jg: v(a.jg, b.jg), jd: v(a.jd, b.jd) }; }
  /** jeu = {pos, rot, poses:[[t,'pose',duree?]], mimes:[[t,'mimique']], regard, tete, voix(t)->ouverture, vie} ; t = temps dans le plan, T = temps global */
  joue(jeu, t, T, monde, sansVisage) {
    const ks = jeu.poses || [[0, 'repos']]; let r = this._res(ks[0][1], t);
    for (let i = 1; i < ks.length; i++) { const [t0, p, d = .26] = ks[i]; if (t < t0) break; const u = (t - t0) / d; r = u >= 1.6 ? this._res(p, t) : this._mel(r, this._res(p, t), d > .5 ? lisse(u) : elan(u, 1.15)); }
    const vie = jeu.vie ?? 1, a = T + this.dt, res = Math.sin(a * 2.1), bal = Math.sin(a * .93) * vie;
    const mv = jeu.mouv ? jeu.mouv(t, T) : null, pos = mv?.pos || jeu.pos || [0, 0, 0], rot = mv?.rot ?? jeu.rot ?? 0;
    this.g.position.set(pos[0], pos[1] || 0, pos[2]); this.g.rotation.set(0, rad(rot), 0); this.g.scale.setScalar(this.T * (jeu.ech ?? 1)); if (jeu.etire) { const e = typeof jeu.etire === 'function' ? jeu.etire(t) : jeu.etire; this.g.scale.y *= e; this.g.scale.x /= Math.sqrt(e); this.g.scale.z /= Math.sqrt(e); }
    this.corps.position.set(r.x, r.y, r.z); this.corps.rotation.set(rad(r.co[0]), rad(r.co[1]), rad(r.co[2]), 'YXZ');
    this.torse.rotation.set(rad(r.to[0] + res * .35 * vie), rad(r.to[1] + bal * .8), rad(r.to[2] + bal * .5), 'YXZ'); this.tronc.scale.set(1 + res * .004 * vie, 1 + res * .006 * vie, 1 + res * .012 * vie);
    const rt = jeu.tete ? (typeof jeu.tete === 'function' ? jeu.tete(t) : jeu.tete) : [0, 0, 0]; this.cou.rotation.set(rad(r.te[0] + rt[0] + Math.sin(a * 1.31) * .7 * vie), rad(r.te[1] + rt[1] + Math.sin(a * .77) * 1.3 * vie), rad(r.te[2] + rt[2] + bal * .8), 'YXZ');
    let vise = null; if (jeu.vers && monde) { let c = typeof jeu.vers === 'function' ? jeu.vers(t, T) : jeu.vers; if (typeof c === 'string') c = monde.oeil(c, t, T); if (c) { const f = typeof jeu.versF === 'function' ? jeu.versF(t) : jeu.versF ?? 1, h = this.hauteurTete() * (jeu.ech ?? 1) + r.y * this.T, dx = c[0] - pos[0], dy = c[1] - (pos[1] || 0) - h, dz = c[2] - pos[2]; let ya = Math.atan2(dx, dz) * 180 / Math.PI - rot - r.co[1] - r.to[1]; ya = ((ya + 540) % 360) - 180; const pi = -Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI - r.to[0] - r.co[0]; const Y = borne(ya, -62, 62) * f, X = borne(pi, -38, 42) * f; this.cou.rotation.set(rad(X * .82 + Math.sin(a * 1.31) * .7), rad(Y * .82 + Math.sin(a * .77) * 1.3), rad(r.te[2] + rt[2] + bal * .8), 'YXZ'); vise = [borne(Y / 45, -.6, .6), borne(-X / 45, -.6, .6)]; } }
    for (const k of 'gd') { const b = this.b[k], v = r[k]; b.e.quaternion.copy(v.q); b.e.rotateZ(b.s * rad(res * .5 * vie)); b.c.rotation.x = -rad(v.e + res * .5 * vie); const j = this.j[k], w = r['j' + k]; j.h.rotation.set(-rad(w[0]), 0, rad(w[1]) * b.s, 'XZY'); j.n.rotation.x = rad(w[2]); j.pied.rotation.x = rad(w[3] || 0); }
    if (this.pan) this.pan.rotation.x = -rad((r.jg[0] + r.jd[0]) * .25);
    if (this.jupe) this.jupe.rotation.x = -rad((r.jg[0] + r.jd[0]) * .3);
    // visage
    const ms = jeu.mimes || [[0, 'neutre']]; let v = mimique(ms[0][1]), chg = -9; for (let i = 1; i < ms.length; i++) { if (t < ms[i][0]) break; const u = (t - ms[i][0]) / .14; v = u >= 1 ? mimique(ms[i][1]) : melange(v, mimique(ms[i][1]), lisse(u)); chg = ms[i][0]; }
    const rg = typeof jeu.regard === 'function' ? jeu.regard(t) : jeu.regard; if (rg) { v.rg += rg[0]; v.rh += rg[1]; } else if (vise) { v.rg += vise[0]; v.rh += vise[1]; }
    let cl = 0; if (jeu.cligne !== false && v.blanc < .5 && Math.abs(v.arc) < .4) for (const x of this.clins) { const u = (T - x) / .13; if (u > 0 && u < 1) cl = Math.sin(u * Math.PI); if (x > T) break; } if (t - chg < .09 && t >= chg) cl = Math.max(cl, 1 - (t - chg) / .09);
    if (jeu.voix) { const o = borne(jeu.voix(t)); if (o > .06) { v.bo = Math.max(v.bo * .5, .12 + o * .75); v.bl = Math.max(.09, v.bl * (1 - .25 * o)); v.bc *= .6; } else v.bo = Math.min(v.bo, .02); }
    if (!sansVisage) this.visage.dessine(v, cl, T);
  }
  /** point du monde : 'tete', 'yeux', 'torse', 'mainG', 'mainD', 'pieds' */
  point(n = 'tete') { this.g.updateWorldMatrix(true, true); const v = new THREE.Vector3(); const o = { tete: this.tete, yeux: this.tete, torse: this.torse, mainG: this.b.g.m, mainD: this.b.d.m, pieds: this.g }[n]; o.getWorldPosition(v); if (n === 'torse') v.y += .3 * this.T; return v; }
}
// ---------------------------------------------------------------- accessoires de corps
export const CORPS = {
  echarpe: (g, o, { D }) => { const c = o.couleur || '#3fb6a8'; tore(.21, .075, c, { pos: [0, .62, .0], rot: [Math.PI / 2, 0, 0], ech: [1.05, .9, 1], dans: g, rugo: .8 }); boite(.14, .36, .06, c, { r: .028, pos: [.12, .42, D / 2 + .05], rot: [-.05, 0, .1], dans: g, rugo: .8 }); },
  noeud: (g, o, { HT, D }) => { const c = o.couleur || '#e8463c'; for (const s of [-1, 1]) boite(.12, .1, .05, c, { r: .024, pos: [s * .075, HT - .06, D / 2 + .02], rot: [0, 0, s * .12], dans: g }); boite(.05, .06, .06, teinte(c, -.15), { r: .02, pos: [0, HT - .06, D / 2 + .024], dans: g }); },
  tablier: (g, o, { W, D }) => { const c = o.couleur || '#ffffff'; boite(W * .66, .36, .03, c, { r: .014, pos: [0, .27, D / 2 + .012], dans: g }); boite(W * .96, .36, .035, c, { r: .016, pos: [0, -.06, D / 2 + .022], dans: g }); boite(W * 1.03, .05, D + .05, teinte(c, -.1), { r: .02, pos: [0, .11, 0], dans: g }); for (const s of [-1, 1]) boite(.045, .26, .03, teinte(c, -.1), { r: .012, pos: [s * W * .26, .5, D / 2 + .008], rot: [0, 0, s * -.16], dans: g }); },
  echarpe_maire: (g, o, { W, HT, D }) => { const cs = o.couleurs || ['#7a4bd1', '#ffd34d', '#7a4bd1']; const t = dessin(48, 8, (x, w, h) => cs.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / cs.length, 0, w / cs.length + 1, h); })), m = mat('#fff', { carte: t, rugo: .45 }); for (const z of [1, -1]) boite(.15, .82, .02, m, { r: .008, pos: [0, .3, z * (D / 2 + .05)], rot: [0, 0, z * .74], dans: g }); boite(.02, .15, D + .1, m, { r: .008, pos: [W / 2 + .05, .58, 0], rot: [0, 0, .5], dans: g }); sphere(.06, '#ffc93c', { pos: [-.24, .06, D / 2 + .075], ech: [1, 1, .4], dans: g, metal: .4, rugo: .25 }); },
  sac: (g, o, { D }) => { const c = o.couleur || '#ff7a59'; boite(.5, .52, .2, c, { r: .09, pos: [0, .3, -D / 2 - .12], dans: g }); boite(.36, .2, .06, teinte(c, -.14), { r: .03, pos: [0, .2, -D / 2 - .23], dans: g }); for (const s of [-1, 1]) boite(.07, .42, .03, teinte(c, -.14), { r: .014, pos: [s * .2, .38, D / 2 + .012], dans: g }); },
  stethoscope: (g, o, { D }) => { tore(.17, .016, '#3a3f55', { pos: [0, .52, .1], rot: [1.15, 0, 0], ech: [1, 1.5, 1], dans: g }); cyl(.045, .045, .03, '#c9d2dd', { pos: [0, .3, D / 2 + .05], rot: [Math.PI / 2, 0, 0], dans: g, metal: .5, rugo: .25 }); },
  collier: (g, o, { D }) => { for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2.7; sphere(.027, o.couleur || '#fff8ee', { pos: [Math.sin(a) * .2, .57 - Math.cos(a) * .1, D / 2 - .03 + Math.cos(a) * .06], dans: g, rugo: .2 }); } },
  badge: (g, o, { HT, D }) => { image(.17, .1, (x, w, h) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, 0, w, h, h * .2); x.fill(); x.fillStyle = o.couleur || '#e8463c'; x.fillRect(0, 0, w, h * .34); x.fillStyle = '#222'; x.font = `800 ${h * .42}px Poppins`; x.textAlign = 'center'; x.fillText(o.nom || '', w / 2, h * .82, w * .9); }, { pos: [.16, HT - .2, D / 2 + .05], trans: true, dans: g, px: 200 }); },
  cape: (g, o, { W, HT, D }) => { evase(W * .9, W * 1.5, .95, .05, .09, o.couleur || '#d8344f', { pos: [0, HT - .46, -D / 2 - .06], rot: [.1, 0, 0], r: .02, dans: g }); },
  ventre: (g, o, { W, D }) => { sphere(.3, o.couleur || '#ffffff', { pos: [0, .2, D / 2 - .1], ech: [1.0, .85, .8], dans: g }); },
};
