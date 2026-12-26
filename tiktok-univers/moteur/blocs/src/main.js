// Chef d'orchestre : charge un épisode, prépare chaque plan, dessine l'image du temps t (accès direct : chaque image est indépendante).
import { THREE, borne, lisse, elan, lerp, rad } from './outils.js';
import { Noyau } from './noyau.js';
import { Lumieres } from './lumiere.js';
import { Perso } from './perso.js';
import { cadre } from './camera.js';
import { DECORS } from './decors.js';
import { OBJETS } from './objets.js';
import './objets2.js';
import './decors2.js';
import './hiver.js';
import './noel.js';
import './portes.js';
import './tailles.js'; import './poignets.js'; import './pause.js'; import './ombres.js'; import './nuits.js'; import './meteo.js'; import './perdus.js'; import './lettres.js'; import './promesses.js';

/** matière invisible qui projette quand même son ombre */
const INVISIBLE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); INVISIBLE.side = THREE.DoubleSide;
const fantome = g => { g.traverse(m => { if (!m.isMesh) return; if (m.material.transparent && m.material.map) m.visible = false; else { m.material = INVISIBLE; m.receiveShadow = false; } }); return g; };
/** allume ou éteint l'ombre d'un groupe (chaque pièce garde son réglage d'origine) */
const projette = (g, oui) => { if (g.userData.projette === oui || (oui && g.userData.projette == null)) return; g.userData.projette = oui; g.traverse(m => { if (!m.isMesh) return; m.userData.co ??= m.castShadow; m.castShadow = oui && m.userData.co; }); };

/** couleurs du monde en pause */
const FIGE = { sat: .3, omb: [.86, .97, 1.2], lum: [.97, 1, 1.05], contr: .2, vign: .42 };

export class Monde {
  constructor(W, H, o = {}) {
    this.W = W; this.H = H; const gl = document.createElement('canvas'); gl.width = W; gl.height = H; this.gl = gl; this.n = new Noyau(gl, W, H, o); this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(35, W / H, .06, 260);
    this.lum = new Lumieres(this.n.r, this.scene); this.lum.dir.shadow.mapSize.set(o.ombre || 2048, o.ombre || 2048); this.out = document.createElement('canvas'); this.out.width = o.sortieW || W; this.out.height = o.sortieH || H; this.x = this.out.getContext('2d', { alpha: false }); this.persos = {}; this.decors = {}; this.objets = {}; this.plan = null; this.groupeObjets = new THREE.Group(); this.scene.add(this.groupeObjets);
  }
  charge(ep, tim) { this.ep = ep; this.tim = tim; this.defs = ep.persos || {}; Object.assign(DECORS, ep.decors || {}); Object.assign(OBJETS, ep.objets || {}); this.plan = null; }
  perso(id) { if (!this.persos[id]) { const d = this.defs[id] || (() => { throw new Error('personnage inconnu : ' + id); })(); this.persos[id] = new Perso(id, d); this.scene.add(this.persos[id].g); } return this.persos[id]; }
  /** double invisible d'un personnage : seule son ombre se voit (option de plan `ombres`) */
  ombreDe(id) { const k = '~' + id; if (!this.persos[k]) { this.perso(id); const p = this.persos[k] = new Perso(id, { ...this.defs[id], ...(this.defs[id].ombre || {}) }); fantome(p.g); this.scene.add(p.g); } return this.persos[k]; }
  actif(id) { const p = this.perso(id); return { K: p.K, T: p.T * (this.jeu[id]?.ech ?? 1), rotG: () => p.g.rotation.y * 180 / Math.PI, pointTete: () => p.point('tete') }; }
  decor(nom, o = {}) { const k = nom + JSON.stringify(o); if (!this.decors[k]) { const f = DECORS[nom]; if (!f) throw new Error('décor inconnu : ' + nom); const g = new THREE.Group(); const r = f(g, o) || {}; g.userData.maj = r.maj; g.userData.infos = r; this.scene.add(g); this.decors[k] = g; } return this.decors[k]; }
  prepare(i) {
    const p = this.tim.plans[i], self = this; const f = this.ep.plans[p.id]; if (!f) throw new Error('plan non défini : ' + p.id); const s = { d: p.fin - p.debut, i, id: p.id, e: (n, def) => { const v = this.tim.evts?.[n]; if (v == null) { if (def != null) return def; throw new Error(`repère inconnu : ${n} (plan ${p.id})`); } return v - p.debut; }, voix: qui => t => this.env(qui, p.debut + t), monde: this };
    const P = this.P = typeof f === 'function' ? f(s) : f; this.s = s; this.plan = i; this.jeu = P.jeu || {};
    for (const g of Object.values(this.decors)) g.visible = false; const [dn, dop] = Array.isArray(P.decor) ? P.decor : [P.decor, {}]; this.dg = dn ? this.decor(dn, dop || {}) : null; if (this.dg) this.dg.visible = true;
    const inf = this.dg?.userData.infos || {}; this.A = this.lum.regle(P.amb || inf.amb || 'jour', { ...(inf.lumiere || {}), ...(P.lumiere || {}), lampes: P.lampes ?? P.lumiere?.lampes ?? inf.lampes?.[P.amb || inf.amb] ?? [] });
    for (const id in this.persos) this.persos[id].g.visible = false; for (const id in this.jeu) { const a = this.perso(id); a.g.visible = true; projette(a.g, !(id in (P.ombres || {}))); } this.omb = P.ombres || {}; for (const id in this.omb) if (this.omb[id]) this.ombreDe(id).g.visible = true;
    this.groupeObjets.clear(); this.objets = {}; for (const [n, d] of Object.entries(P.objets || {})) { const [type, op = {}, pl = {}] = d, F = OBJETS[type]; if (!F) throw new Error('objet inconnu : ' + type); const g = F(op); g.userData.pl = pl; if (pl.fantome) fantome(g); if (pl.ombre === false) projette(g, false); if (pl.pos) g.position.set(...pl.pos); if (pl.rot) g.rotation.set(...pl.rot.map(rad)); if (pl.ech) typeof pl.ech === 'number' ? g.scale.setScalar(pl.ech) : g.scale.set(...pl.ech); this.groupeObjets.add(g); this.objets[n] = g; }
  }
  /** pause d'un plan : { de: instant où tout se fige (0 = déjà figé), a: instant où tout repart, instant: moment figé quand de = 0, vifs: { nom: instant où on le touche (0 = libre) }, gris: 0..1 ou t => }
   *  heure(nom, t) = temps propre d'un personnage ou d'un objet (arrêté s'il est figé) */
  heure(nom, t) { const q = this.P?.pause; if (!q) return t; const de = q.de ?? 0, f = de > 0 ? de : q.instant ?? 0, v = q.vifs?.[nom], fin = q.a ?? 1e9; if (t < de) return t; if (v != null && v <= de) return t; const u = Math.min(t, fin); let x = f; if (v != null && u > v) x += u - v; return x + Math.max(0, t - fin); }
  /** couleurs pendant la pause : [étalonnage, liste des vivants] */
  gel(t, e) {
    const q = this.P.pause; if (!q) return e; const de = q.de ?? 0, k = (de > 0 ? lisse(t, de, de + .16) : 1) * (q.a != null ? 1 - lisse(t, q.a, q.a + .22) : 1) * (typeof q.gris === 'function' ? q.gris(t) : q.gris ?? 1); if (k <= 0) return e;
    const B = { sat: 1.08, omb: [1, 1, 1], lum: [1, 1, 1], contr: .25, vign: .35, ...e }, F = { ...FIGE, ...(q.etal || {}) }, m = (a, b) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], k)) : lerp(a, b, k), o = { ...B }; for (const c in F) o[c] = m(B[c] ?? F[c], F[c]);
    const vifs = []; for (const n in q.vifs || {}) { const v = q.vifs[n], w = v <= de ? 1 : lisse(t, v, v + .3), g = this.jeu[n] ? this.perso(n).g : this.objets[n]; if (g && w > 0 && g.visible) vifs.push([g, w]); } o.vifs = vifs; o.vif = { sat: (B.sat ?? 1.08) * 1.06, omb: B.omb, lum: B.lum }; return o;
  }
  /** point regardé : personnage (ses yeux) ou objet */
  oeil(id, t, T) { const j = this.jeu[id]; if (j) { const a = this.perso(id), tl = this.heure(id, t), m = j.mouv ? j.mouv(tl, T + tl - t) : null, p = m?.pos || j.pos || [0, 0, 0]; return [p[0], (p[1] || 0) + a.hauteurTete() * (j.ech ?? 1) + (j.bas || 0), p[2]]; } if (id === 'camera') return this.cam.position.toArray(); const o = this.objets[id]; if (o) { const v = new THREE.Vector3(); o.getWorldPosition(v); return v.toArray(); } return null; }
  env(qui, T) { const e = this.tim.env?.[qui]; if (!e) return 0; const x = T * this.tim.envHz, i = Math.floor(x), u = x - i; return lerp(e[i] || 0, e[i + 1] || 0, u); }
  indice(T) { const p = this.tim.plans; let i = p.findIndex(q => T < q.fin); return i < 0 ? p.length - 1 : i; }
  /** dessine l'image du temps T (secondes) */
  image(T, { sousTitres = true } = {}) {
    const i = this.indice(T); if (i !== this.plan) this.prepare(i); const p = this.tim.plans[i], P = this.P, S = { t: T - p.debut, T, d: p.fin - p.debut, i, monde: this, o: this.objets, cam: this.cam };
    // quelqu'un regarde un objet ou la caméra : on les place d'abord pour CETTE image, puis on tourne les têtes (sinon le regard aurait une image de retard)
    const vise = Object.values(this.jeu).some(j => j.vers && (typeof j.vers === 'function' || !this.jeu[j.vers])), acteurs = regard => { for (const id in this.jeu) { const tl = this.heure(id, S.t); this.perso(id).joue(this.jeu[id], tl, T + tl - S.t, regard ? this : null, vise && !regard); } for (const id in this.omb) if (this.omb[id]) { const tl = this.heure(id, S.t); this.ombreDe(id).joue({ ...this.jeu[id], vers: null, ...this.omb[id] }, tl, T + tl - S.t, regard ? this : null, true); } };
    this.scene.updateMatrixWorld(true); acteurs(!vise); this.scene.updateMatrixWorld(true);
    for (const n in this.objets) { const g = this.objets[n], pl = g.userData.pl, tl = this.heure(n, S.t), Tl = T + tl - S.t; if (pl.mouv) { const m = pl.mouv(tl, Tl, S); if (m.pos) g.position.set(...m.pos); if (m.rot) g.rotation.set(...m.rot.map(rad)); if (m.ech != null) typeof m.ech === 'number' ? g.scale.setScalar(Math.max(m.ech, 1e-4)) : g.scale.set(...m.ech); if (m.visible != null) g.visible = m.visible; } g.userData.maj?.(tl, Tl, S); if (pl.tenu) this.tenir(g, pl); }
    { const tl = this.heure('decor', S.t); this.dg?.userData.maj?.(tl, T + tl - S.t, S); } P.maj?.(S.t, S); for (const l of this.lum.ext.children) if (l.userData.vacille) l.intensity = (l.userData.i ?? 6) * (1 + Math.sin(T * 9) * .04 + Math.sin(T * 23) * .03);
    this.scene.updateMatrixWorld(true); const place = () => cadre(this.cam, typeof P.cam === 'function' ? P.cam(S.t, S) : P.cam, S, this); let f = place(); if (vise) { acteurs(true); this.scene.updateMatrixWorld(true); f = place(); } this.lum.suit(this.cam); this.lum.dome.position.copy(this.cam.position); this.lum.etoiles.position.copy(this.cam.position);
    const e = this.A.etal, z = typeof P.etal === 'function' ? P.etal(S.t, S) : P.etal || {}; this.n.rendre(this.scene, this.cam, { ...this.gel(S.t, { ...e, ...z }), ...f, t: T });
    this.x.imageSmoothingEnabled = true; this.x.imageSmoothingQuality = 'high'; this.x.drawImage(this.gl, 0, 0, this.out.width, this.out.height); P.dessus?.(this.x, this.out.width, this.out.height, S.t, S); if (sousTitres) this.sousTitre(T); return p.id;
  }
  /** objet tenu : 'nino.d', 'nino.g', 'nino.deux' ou collé à la tête 'nino.tete' ; reste droit sauf droit:false. 'nino.pg' / 'nino.pd' : au pied, dont il suit l'inclinaison (sauf droit:true) */
  tenir(g, pl) {
    const [id, m] = pl.tenu.split('.'), a = this.perso(id), V = THREE.Vector3; a.g.updateWorldMatrix(true, true); const pied = m === 'pg' || m === 'pd', libre = pl.droit === false || (pied && pl.droit !== true), base = m === 'deux' ? a.torse : m === 'tete' ? a.tete : pied ? a.j[m[1]].pied : a.b[m].m, mw = base.matrixWorld, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(mw)), y = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), a.g.rotation.y);
    let c; if (m === 'deux') { const u = new V(), v = new V(); a.b.g.m.getWorldPosition(u); a.b.d.m.getWorldPosition(v); c = u.add(v).multiplyScalar(.5); } else c = new V().setFromMatrixPosition(mw);
    const rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(pl.rot || [0, 0, 0]).map(rad))), base2 = libre ? q : y; g.quaternion.copy(base2).multiply(rq); const d = new V(...(pl.pos || [0, 0, 0])).multiplyScalar(a.T).applyQuaternion(base2); g.position.copy(c).add(d); if (pl.ech) typeof pl.ech === 'number' ? g.scale.setScalar(pl.ech) : g.scale.set(...pl.ech);
  }
  sousTitre(T) {
    const m = this.tim.mots, x = this.x, W = this.out.width, H = this.out.height; let k = -1; for (let i = 0; i < m.length; i++) if (T >= m[i].d - .02) k = i; else break; if (k < 0) return; const w = m[k]; if (T > w.f + .28 || w.f < this.tim.plans[this.plan].debut + .05) return; if (!w.txt) return;
    const u = borne((T - w.d + .02) / .1), e = .86 + .14 * elan(u, 2.2); x.save(); x.translate(W / 2, H * (this.P.st ?? .635)); x.scale(e, e); let t = W * .092; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; do { x.font = `800 ${t}px Poppins`; if (x.measureText(w.txt).width < W * .84) break; t *= .94; } while (t > 20);
    x.shadowColor = 'rgba(20,8,24,.55)'; x.shadowBlur = t * .22; x.shadowOffsetY = t * .06 * 1; x.lineWidth = t * .13; x.strokeStyle = 'rgba(32,18,38,.62)'; x.strokeText(w.txt, 0, 0); x.shadowColor = 'transparent'; x.fillStyle = w.c || '#ffffff'; x.fillText(w.txt, 0, 0); x.restore();
  }
  jpeg(q = .94) { return this.out.toDataURL('image/jpeg', q); }
}
window.Monde = Monde; window.THREE = THREE;
