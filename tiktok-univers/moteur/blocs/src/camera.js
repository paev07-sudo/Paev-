// Cadrages pour le 9:16 : on dit quel personnage, quel plan, quel angle ; la caméra se place seule.
import { THREE, rad, lerp, borne, lisse, elan } from './outils.js';
import { TETE } from './perso.js';

// p = part de la hauteur d'image occupée par la tête ; c = hauteur de la tête dans l'image (0 haut, 1 bas)
export const PLANS = { tres_gros: { p: .47, c: .45, fov: 26, ouv: 40 }, gros: { p: .34, c: .4, fov: 28, ouv: 36 }, poitrine: { p: .25, c: .37, fov: 30, ouv: 30 }, moyen: { p: .185, c: .33, fov: 32, ouv: 26 }, plein: { p: .145, c: .33, fov: 34, ouv: 20 }, large: { p: .1, c: .42, fov: 38, ouv: 12 }, tres_large: { p: .06, c: .5, fov: 42, ouv: 6 } };
const bruit = (t, g) => Math.sin(t * 1.7 + g) * .5 + Math.sin(t * 2.9 + g * 2.3) * .3 + Math.sin(t * 5.3 + g * 1.7) * .2;

export function cadre(cam, c, S, monde) {
  const u = S.d ? borne(S.t / S.d) : 0, m = c.mouv || {}, cible = new THREE.Vector3(), pos = new THREE.Vector3(); let fov = c.fov, ouv = c.ouv, foy = null;
  if (c.sur) {
    const a = monde.actif(c.sur), P = { ...PLANS[c.plan || 'poitrine'], ...(c.p ? { p: c.p } : {}), ...(c.c != null ? { c: c.c } : {}) }; fov ??= P.fov; ouv ??= P.ouv;
    const H = c.fixe ? new THREE.Vector3(...c.fixe) : a.pointTete(c.suit === false ? 0 : null), hs = TETE.h * a.K * a.T, Fh = hs / P.p;
    const D = Fh / (2 * Math.tan(rad(fov) / 2)) * (1 - (m.av || 0) * u), az = rad((c.abs ? 0 : a.rotG()) + (c.a || 0) + (m.orb || 0) * (u - .5)), el = rad((c.e || 0) + (m.elev || 0) * (u - .5));
    pos.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(D).add(H); cible.copy(H); foy = H.clone();
    cam.up.set(0, 1, 0); cam.position.copy(pos); cam.lookAt(cible); const X = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), Y = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    const dx = -((c.x ?? .5) - .5) * Fh * cam.aspect + (m.lat || 0) * (u - .5), dy = (P.c - .5) * Fh + (m.haut || 0) * (u - .5); pos.addScaledVector(X, dx).addScaledVector(Y, dy); cible.addScaledVector(X, dx).addScaledVector(Y, dy);
  } else {
    const e = m.doux ? lisse(u) : u, L = (p, q) => q ? p.map((x, i) => lerp(x, q[i], e)) : p; pos.set(...L(c.de, c.de2)); cible.set(...L(c.vers, c.vers2)); if (c.objet) { const o = monde.objets[c.objet]; if (o) { o.getWorldPosition(cible); if (c.dec) cible.add(new THREE.Vector3(...c.dec)); } }
    fov ??= 34; ouv ??= 18;
    if (m.av) pos.lerp(cible, m.av * u); if (m.orb) { const v = pos.clone().sub(cible).applyAxisAngle(new THREE.Vector3(0, 1, 0), rad(m.orb) * (u - .5)); pos.copy(cible).add(v); }
  }
  if (c.fov2) fov = lerp(fov, c.fov2, lisse(u));
  if (c.coup) { const z = c.coup === true ? .12 : c.coup, k = 1 - sortieRapide(S.t / .32); pos.lerp(cible, -z * k * .9); } // petit zoom d'arrivée
  const tr = (c.main ?? .35) * .006 * pos.distanceTo(cible), g = (S.i || 0) * 3.1; pos.x += bruit(S.T, g) * tr; pos.y += bruit(S.T, g + 9) * tr; cible.x += bruit(S.T, g + 4) * tr * .8; cible.y += bruit(S.T, g + 6) * tr * .8;
  for (const [t0, f] of c.secousse || []) { const q = S.t - t0; if (q > 0 && q < .6) { const k = f * .09 * Math.exp(-q * 7) * pos.distanceTo(cible) * .35; cible.x += Math.sin(q * 71) * k; cible.y += Math.sin(q * 93 + 1) * k; } }
  cam.fov = fov; cam.position.copy(pos); cam.up.set(Math.sin(rad(c.roulis || 0)), Math.cos(rad(c.roulis || 0)), 0); cam.lookAt(cible); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (c.foyer != null) { if (typeof c.foyer === 'number') return { ouv, foyer: c.foyer }; foy = Array.isArray(c.foyer) ? new THREE.Vector3(...c.foyer) : monde.persos[c.foyer] ? monde.persos[c.foyer].point('tete') : monde.objets[c.foyer].getWorldPosition(new THREE.Vector3()); if (c.foyer2 && u > 0) { const f2 = monde.persos[c.foyer2] ? monde.persos[c.foyer2].point('tete') : monde.objets[c.foyer2].getWorldPosition(new THREE.Vector3()); foy.lerp(f2, lisse(S.t, c.foyerT ?? S.d * .4, (c.foyerT ?? S.d * .4) + .45)); } }
  foy ||= cible; const dir = cam.getWorldDirection(new THREE.Vector3()); let f = foy.clone().sub(pos).dot(dir); if (c.sur) f -= .2 * monde.actif(c.sur).T; if (typeof c.foyer === 'string' && !c.foyer2 && monde.persos[c.foyer]) f -= .3 * monde.persos[c.foyer].K * monde.persos[c.foyer].T; return { ouv, foyer: Math.max(.2, f) };
}
const sortieRapide = u => { u = borne(u); return 1 - (1 - u) ** 4; };
