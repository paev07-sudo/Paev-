// Le plateau : tout ce qui est chargé une fois et partagé par les épisodes de « Compte-moi ». Les personnages et les lieux
// sortent toujours d'ici, c'est ce qui garantit qu'ils restent identiques d'un épisode à l'autre.
import * as THREE from 'three';
import { Moteur, Reglage, V3 } from '../moteur/moteur';
import { chargerDecor, chargerDehors, chargerEntree } from '../moteur/decor';
import { chargerLou, chargerPersonne, chargerToi, Main, Pose } from '../moteur/personnage';
import { dessinerFenetreAllumee, dessinerPanneau, dessinerVitre, EtatPanneau, peindreCiel, POLICE, telephone, toile, traitMural, veilleuse } from '../moteur/accessoires';
import { hasard } from '../moteur/dessin';
import { heureA, Montage, onde, paupieres, p3, Plan, respire } from '../moteur/jeu';

export async function monterPlateau(canvas: HTMLCanvasElement, l: number, h: number, base: (p: string) => string) {
  const m = new Moteur(canvas, l, h, base); const f = new FontFace(POLICE, `url(${base('polices/BricolageGrotesque-800.woff2')})`, { weight: '800' }); document.fonts.add(await f.load());
  const [entree, dehors, lou, per, toi] = await Promise.all([chargerEntree(m), chargerDehors(m), chargerLou(m), chargerPersonne(m), chargerToi(m)]);
  m.fixe.add(entree.groupe, dehors.groupe); const lune = veilleuse(m), tel = telephone(m); m.vivants.add(lou.groupe, per.groupe, toi.groupe, lune, tel.groupe);
  const ecran = toile(630, 870), vitre = toile(256, 512), palier = toile(256, 432), fenetre = toile(300, 340); entree.peindre('panneau_ecran', ecran.t); entree.peindre('vitres', vitre.t); entree.peindre('fenetre_palier', palier.t); dehors.peindre('fenetre_1', fenetre.t);
  // le ciel : un tableau de 42 m de large, 40 m derrière la maison
  const ciel = toile(2048, 2240), fond = document.createElement('canvas'); fond.width = 2048; fond.height = 2240; { const x = fond.getContext('2d')!; peindreCiel(x, 2048, 2240); x.fillStyle = 'rgba(0,0,0,.27)'; x.fillRect(0, 0, 2048, 2240); } const gc = new THREE.PlaneGeometry(42, 46); { const u = gc.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } const mc = new THREE.Mesh(gc, m.mat({ map: ciel.t, emis: 1 })); mc.position.set(0, 21, -40); mc.frustumCulled = false; dehors.groupe.add(mc);
  // les bâtons de craie au mur du couloir : la maison tient ses comptes
  const n = new THREE.Vector3(1, 0, 0), baton = (y: number, z0: number, z1: number, g: number) => traitMural(m, [new THREE.Vector3(1.0965, z1, -y), new THREE.Vector3(1.0965, (z0 + z1) / 2, -y - .012), new THREE.Vector3(1.0965, z0, -y + .010)], n, .046, g); const batons = [baton(5.60, 1.20, 1.68, 1), baton(5.72, 1.18, 1.70, 2), baton(5.84, 1.16, 1.74, 3)]; entree.groupe.add(...batons);
  // la porte cachée sous l'escalier : un enfant en a repassé le contour à la craie
  const tr = (a: [number, number], b: [number, number], g: number, ep = .024) => { const p = Array.from({ length: 6 }, (_, i) => new THREE.Vector3(1.0962, a[1] + (b[1] - a[1]) * i / 5 + (hasard(g * 9 + i)() - .5) * .014, -(a[0] + (b[0] - a[0]) * i / 5 + (hasard(g * 5 + i)() - .5) * .014))); return traitMural(m, p, n, ep, g); }; entree.groupe.add(tr([4.735, .03], [4.725, 1.50], 11), tr([4.70, 1.485], [5.41, 1.505], 12), tr([5.395, 1.52], [5.40, .03], 13), tr([5.27, .78], [5.31, .75], 14, .05));
  let der = ''; const monde = { heure: '--:--', porte: 'fermee' }; const panneau = (e0: EtatPanneau) => { const e = { ...monde, ...e0 }, c = JSON.stringify(e); if (c === der) return; der = c; dessinerPanneau(ecran.x, e); ecran.t.needsUpdate = true; };
  return { m, monde, entree, dehors, lou, per, toi, lune, tel, batons, panneau, ciel, fond, mc,
    fenetres(t: number) { dessinerVitre(vitre.x, 256, 512, t, 1); vitre.t.needsUpdate = true; dessinerVitre(palier.x, 256, 432, t, 0, 77); palier.t.needsUpdate = true; },
    fenetreChambre(o: Parameters<typeof dessinerFenetreAllumee>[3]) { dessinerFenetreAllumee(fenetre.x, 300, 340, o); fenetre.t.needsUpdate = true; },
    /** Range tout : chaque plan ne montre que ce qu'il demande. */
    vider(lieu: 'entree' | 'dehors') { entree.groupe.visible = lieu === 'entree'; dehors.groupe.visible = lieu === 'dehors'; for (const x of [lou.groupe, per.groupe, lune, tel.groupe]) x.visible = false; toi.montrer('G', false); toi.montrer('D', false); batons[0].reveler(1); batons[1].reveler(1); batons[2].reveler(0); m.grains('neige', 0, () => { }); m.grains('poussiere', 0, () => { }); },
    /** Accorde les sources visibles (globe, vitres, écran) aux intensités du plan. */
    lumieres(R: Reglage): Reglage { if (entree.groupe.visible) { const l = R.lampe ?? 0, n = R.lune ?? 0; entree.emis('globe', 1.6 * l + .015); for (const k of ['vitres', 'fenetre_palier', 'fenetre_cuisine']) entree.emis(k, .17 * n); entree.emis('panneau_ecran', .34 * (R.panneau ?? 0)); } else { entree.emis('globe', 1); dehors.emis('fenetre_1', 1.15 * (R.lampe ?? 1)); dehors.emis('vitre_porte', .7 * (R.lampe ?? 1)); dehors.emis('fenetre_0', .10); dehors.emis('fenetre_2', .10); } return R; },
  };
}
export type Plateau = Awaited<ReturnType<typeof monterPlateau>>;
export { chargerDecor };

// ───────────────────────── attitudes communes
const OREILLES_LOU = { oreilleG: [-6, 0, -14] as V3, oreilleG2: [78, 0, -62] as V3, oreilleD: [-4, 0, 6] as V3 };
const OREILLES_PER = { oreilleD: [-6, 0, 14] as V3, oreilleD2: [78, 0, 62] as V3, oreilleG: [-4, 0, -6] as V3 };
/** Lou au repos : respire, ajuste son poids, l'oreille pliée suit avec retard. */
export function poseLou(t: number, p: Partial<Pose> = {}): Pose {
  const s = onde(t * .5, 4), r = respire(t, .33); const bras = (k: number): Main => ({ p: [k * .235, .475, .055 + .01 * s], d: [k * .10, -1, .16], n: [k, .1, -.25], doigts: 34, index: 26, pouce: 16, coude: [k * .8, -.2, -.8] });
  return { pos: [0, 0, 0], cap: 0, bassin: [0, s * 1.6, s * 1.2], buste: [r * -1.4, 0, -s * .8], mainG: bras(1), mainD: bras(-1), ...OREILLES_LOU, oreilleG2: [78 + onde(t * 1.3, 8) * 5, 0, -62 + onde(t * 1.1, 6) * 5], oreilleD: [-4 + onde(t * .9, 3) * 3, 0, 6], souffle: r, ...p };
}
/** Personne : tout est tenu sur douze images par seconde, comme un dessin qu'on refait. */
export const posePersonne = (p: Partial<Pose>): Pose => ({ pos: [0, 0, 0], ...OREILLES_PER, ...p });
export const visageLou = (t: number, g: number, o: { bouche?: number; rond?: number } & Record<string, any> = {}) => { const { ouv = .95, regard = [0, 0], cligne = [], ...r } = o as any; return { ouv: ouv * paupieres(t, g, cligne), regard: [regard[0] + onde(t * 1.9, g + 5) * .05, regard[1] + onde(t * 1.6, g + 7) * .04] as [number, number], bouche: 0, ...r }; };
/** Place la veilleuse dans la main gauche de Lou. Rend la position de la lumière. */
export function lunePortee(P: Plateau, t: number, rot = 0) { const c = P.lou.point('G_main', [.335, .435, .03]), q = P.lou.groupe.rotation.y; P.lune.visible = true; P.lune.position.set(c.x, c.y + .070, c.z); P.lune.rotation.set(0, q + rot, Math.sin(t * 1.3) * .05); P.lune.scale.setScalar(1.05); return P.lune.position.clone().add(new THREE.Vector3(Math.sin(q) * .05, .01, Math.cos(q) * .05)); }
/** Neige : flocons dans une boîte autour de l'œil, toujours les mêmes, qui tombent en boucle. */
export function neige(P: Plateau, t: number, n: number, o: { c: V3; l: V3; vent?: number; amb?: number; vitesse?: number; taille?: number; oeil?: V3 }) { const o3 = o.oeil; P.m.grains('neige', n, (i, a, k) => { const r = hasard(i * 3 + 11), u = r(), v = r(), w = r(), z = .6 + .8 * r(), ph = r() * 6.28; const H = o.l[2], y = H - ((u * H + t * (o.vitesse ?? .95) * z) % H), b = p3(o.c[0] - o.l[0] / 2 + ((v * o.l[0] + t * (o.vent ?? .35) + Math.sin(t * .9 + ph) * .25 + 900) % o.l[0]), o.c[1] - o.l[1] / 2 + w * o.l[1] + Math.cos(t * .7 + ph) * .2, o.c[2] + y); a[k] = b[0]; a[k + 1] = b[1]; a[k + 2] = b[2]; a[k + 3] = o3 && Math.hypot(b[0] - o3[0], b[1] - o3[1], b[2] - o3[2]) < 2.2 ? 0 : z * (o.taille ?? 1); }, o.amb ?? .5); }
/** Poussière en suspension dans le faisceau, plus des pluies de plâtre à certains instants. */
export function poussieres(P: Plateau, t: number, n: number, c: V3, l: V3, pluies: { t: number; x: number; y: number; z: number; n: number }[] = []) { const N = pluies.reduce((s, q) => s + q.n, 0); P.m.grains('poussiere', n + N, (i, a, k) => {
  if (i < n) { const r = hasard(i * 5 + 3); a.set(p3(c[0] + (r() - .5) * l[0] + onde(t * .15, i) * .12, c[1] + (r() - .5) * l[1] + onde(t * .13, i + 500) * .12, c[2] + (r() - .5) * l[2] - ((t * .012) % .1) + onde(t * .17, i + 900) * .08), k); a[k + 3] = .5 + r() * 1.1; return; }
  let j = i - n; for (const q of pluies) { if (j < q.n) { const r = hasard(j * 7 + Math.round(q.t * 100)), d = t - q.t - r() * .10; if (d < 0) { a[k + 3] = 0; a[k + 1] = -50; return; } const v = .35 + 1.1 * r(), an = r() * 6.28, e = r() * .20 + d * .10 * r(); a.set(p3(q.x + Math.cos(an) * e, q.y + Math.sin(an) * e, q.z - v * (d - .22 * (1 - Math.exp(-d / .22)))), k); a[k + 3] = (1.6 + 6.5 * r() ** 3) * Math.max(0, 1 - d / 1.9); return; } j -= q.n; } }); }

export interface Jeu { P: Plateau; M: Montage; plan: Plan; r: Record<string, number>; d: number; f: number; u: number; im8: number; im12: number; centre: boolean }
export type MiseEnScene = Record<string, (j: Jeu, t: number) => Reglage>;
/** Rend l'image de l'instant t. Le flou de mouvement ne déborde jamais d'un plan sur l'autre. */
export function jouer(P: Plateau, M: Montage, S: MiseEnScene, t: number) {
  const plan = M.plans.find(p => t < p.fin - 1e-6) ?? M.plans[M.plans.length - 1]; let vu = false; P.monde.heure = heureA(M, plan.debut); P.monde.porte = M.etat.debut.porte;
  P.m.rendre(t, M.ips, (tt, centre) => { const x = Math.min(Math.max(tt, plan.debut), plan.fin); if (centre || !vu) { P.vider(plan.lieu as 'entree'); vu = true; } return P.lumieres(S[plan.id]({ P, M, plan, r: plan.reperes, d: plan.debut, f: plan.fin, u: x - plan.debut, im8: Math.floor(t * 8 + 1e-6), im12: Math.floor(t * 12 + 1e-6), centre }, x)); });
  return plan;
}
