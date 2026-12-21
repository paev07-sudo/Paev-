// Briques de base : géométries arrondies, matières plastique, textures dessinées.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geos = new Map(), mats = new Map();
const memo = (m, k, f) => { let v = m.get(k); if (!v) m.set(k, v = f()); return v; };

/** générateur pseudo-aléatoire stable (même graine = même décor) */
export function alea(graine = 1) {
  let a = (graine * 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const lerp = (a, b, u) => a + (b - a) * u;
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lisse = (x, a = 0, b = 1) => { const u = borne((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** arrive avec un petit dépassement (donne du punch) */
export const elan = (u, k = 1.4) => { u = borne(u); const v = u - 1; return 1 + (k + 1) * v * v * v + k * v * v; };
export const sortie = u => { u = borne(u); return 1 - (1 - u) ** 3; };
export const rebond = u => { u = borne(u); const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; };
export const rad = d => d * Math.PI / 180;
export const teinte = (c, f) => { const k = new THREE.Color(c); f >= 0 ? k.lerp(new THREE.Color('#ffffff'), f) : k.multiplyScalar(1 + f); return '#' + k.getHexString(); };

/** matière plastique satinée ; mise en cache par couleur */
export function mat(couleur, o = {}) {
  const { rugo = .46, metal = 0, emis = 0, emisCouleur = null, opacite = 1, double = false, env = 1, carte = null, plat = false, ao = 1 } = o; // ao < 1 : ombres de contact adoucies (peau, cheveux)
  const fab = () => {
    const m = new THREE.MeshStandardMaterial({ color: couleur, roughness: rugo, metalness: metal, transparent: opacite < 1, opacity: opacite, side: double ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: env, flatShading: plat });
    if (emis) { m.emissive = new THREE.Color(emisCouleur || couleur); m.emissiveIntensity = emis; }
    if (carte) { m.map = carte; if (emis) m.emissiveMap = carte; }
    if (ao < 1) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n gl_FragColor.a = ${ao.toFixed(3)};`); }; m.customProgramCacheKey = () => 'ao' + ao; }
    return m;
  };
  if (carte) return fab();
  return memo(mats, [couleur, rugo, metal, emis, emisCouleur, opacite, double, env, plat, ao].join('|'), fab);
}
export function geoBoite(w, h, d, r = .06, seg = 3) {
  r = Math.max(.0005, Math.min(r, w / 2 - .0005, h / 2 - .0005, d / 2 - .0005));
  return memo(geos, `b${w.toFixed(4)}_${h.toFixed(4)}_${d.toFixed(4)}_${r.toFixed(4)}_${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, r));
}
const poser = (m, o) => {
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.ech) typeof o.ech === 'number' ? m.scale.setScalar(o.ech) : m.scale.set(...o.ech);
  m.castShadow = o.ombre !== false; m.receiveShadow = o.recoit !== false;
  if (o.dans) o.dans.add(m);
  return m;
};
const matiere = (c, o) => c && c.isMaterial ? c : mat(c, o);
export const boite = (w, h, d, c, o = {}) => poser(new THREE.Mesh(geoBoite(w, h, d, o.r ?? Math.min(w, h, d) * .16, o.seg ?? 3), matiere(c, o)), o);
export const sphere = (r, c, o = {}) => poser(new THREE.Mesh(memo(geos, `s${r}_${o.seg ?? 20}`, () => new THREE.SphereGeometry(r, o.seg ?? 20, Math.round((o.seg ?? 20) * .7))), matiere(c, o)), o);
/** cylindre aux bords adoucis */
export function cyl(rh, rb, h, c, o = {}) {
  const b = Math.min(o.b ?? .035, h / 2 - .001, Math.max(rh, rb) * .9), seg = o.seg ?? 28;
  const g = memo(geos, `c${rh}_${rb}_${h}_${b}_${seg}`, () => {
    const p = [new THREE.Vector2(0, -h / 2)];
    const arc = (r, y, a0, a1) => { for (let i = 0; i <= 4; i++) { const a = a0 + (a1 - a0) * i / 4; p.push(new THREE.Vector2(Math.max(0, r - b + b * Math.cos(a)), y + b * Math.sin(a))); } };
    arc(Math.max(rb, b), -h / 2 + b, -Math.PI / 2, 0); arc(Math.max(rh, b), h / 2 - b, 0, Math.PI / 2);
    p.push(new THREE.Vector2(0, h / 2));
    return new THREE.LatheGeometry(p, seg);
  });
  return poser(new THREE.Mesh(g, matiere(c, o)), o);
}
export const tore = (r, t, c, o = {}) => poser(new THREE.Mesh(memo(geos, `t${r}_${t}_${o.arc ?? 0}`, () => new THREE.TorusGeometry(r, t, 12, 32, o.arc ?? Math.PI * 2)), matiere(c, o)), o);
export const capsule = (r, l, c, o = {}) => poser(new THREE.Mesh(memo(geos, `k${r}_${l}`, () => new THREE.CapsuleGeometry(r, l, 6, 16)), matiere(c, o)), o);
export const cone = (r, h, c, o = {}) => poser(new THREE.Mesh(memo(geos, `o${r}_${h}_${o.seg ?? 24}`, () => new THREE.ConeGeometry(r, h, o.seg ?? 24)), matiere(c, o)), o);
export const plan = (w, h, c, o = {}) => poser(new THREE.Mesh(memo(geos, `p${w}_${h}`, () => new THREE.PlaneGeometry(w, h)), matiere(c, o)), o);
export function groupe(o = {}, ...enfants) { const g = new THREE.Group(); if (o.pos) g.position.set(...o.pos); if (o.rot) g.rotation.set(...o.rot); if (o.ech) typeof o.ech === 'number' ? g.scale.setScalar(o.ech) : g.scale.set(...o.ech); enfants.forEach(e => e && g.add(e)); if (o.dans) o.dans.add(g); return g; }
/** boîte évasée : largeur/profondeur différentes en haut et en bas (robes, jupes, toits) */
export function evase(wh, wb, h, dh, db, c, o = {}) {
  const g = memo(geos, `e${wh}_${wb}_${h}_${dh}_${db}_${o.r ?? .06}`, () => {
    const q = new RoundedBoxGeometry(1, h, 1, 4, Math.min(o.r ?? .06, h / 2 - .001)).clone(), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getY(i) / h + .5; p.setX(i, p.getX(i) * lerp(wb, wh, u)); p.setZ(i, p.getZ(i) * lerp(db, dh, u)); }
    q.computeVertexNormals(); return q;
  });
  return poser(new THREE.Mesh(g, matiere(c, o)), o);
}
/** forme 2D extrudée (cœur, étoile, toit…) */
export function extrude(points, prof, c, o = {}) {
  const s = new THREE.Shape(); points.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: o.b ?? .02, bevelSize: o.b ?? .02, bevelSegments: 2 }); g.translate(0, 0, -prof / 2);
  return poser(new THREE.Mesh(g, matiere(c, o)), o);
}

/** texture dessinée au canvas : dessin(ctx, w, h) */
export function dessin(w, h, f, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); }
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
/** écrit un texte centré qui rentre dans la largeur donnée */
export function ecrire(x, txt, cx, cy, taille, o = {}) {
  const { police = 'Poppins', gras = 800, couleur = '#111', max = 1e9, align = 'center', contour = 0, contourCouleur = '#000', espace = 0 } = o;
  let t = taille; x.textAlign = align; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = espace + 'px';
  for (; ;) { x.font = `${gras} ${t}px ${police}`; if (x.measureText(txt).width <= max || t < 8) break; t *= .95; }
  if (contour) { x.lineWidth = contour; x.strokeStyle = contourCouleur; x.lineJoin = 'round'; x.strokeText(txt, cx, cy); }
  x.fillStyle = couleur; x.fillText(txt, cx, cy); return t;
}
export function arrondi(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
/** panneau plat avec un dessin (affiche, écran, enseigne, ticket) */
export function image(w, h, f, o = {}) {
  const px = o.px ?? 512, t = dessin(Math.round(px * Math.max(1, w / h)), Math.round(px * Math.max(1, h / w)), f, o);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: o.rugo ?? .6, metalness: 0, transparent: !!o.trans, side: o.double ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: o.env ?? .7 });
  if (o.emis) { m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = o.emis; }
  if (o.trans) { m.alphaTest = o.alphaTest ?? .02; }
  return poser(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), { ombre: false, ...o });
}
/** bruit doux pour salir légèrement une matière */
export function grain(x, w, h, force = .06, n = 900, graine = 3) {
  const a = alea(graine);
  for (let i = 0; i < n; i++) { const s = 2 + a() * 14; x.fillStyle = a() > .5 ? `rgba(255,255,255,${force * a()})` : `rgba(0,0,0,${force * a()})`; x.beginPath(); x.ellipse(a() * w, a() * h, s, s * (.4 + a() * .6), a() * 3, 0, 7); x.fill(); }
}
export { THREE };
