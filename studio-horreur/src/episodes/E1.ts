// E1 « Vous êtes combien ? » : la mise en scène des douze plans. Les instants viennent du montage, jamais d'un nombre écrit ici.
import * as THREE from 'three';
import type { Reglage, V3 } from '../moteur/moteur';
import { entre, Pose } from '../moteur/personnage';
import { borne, lisse, mel } from '../moteur/dessin';
import { accelere, choc, cles, doux, elan, epaule, freine, levres, mel3, onde, p3, repereOeil, saccade } from '../moteur/jeu';
import type { Montage } from '../moteur/jeu';
import { titreCiel } from '../moteur/accessoires';
import { choix, compteur, EtatHUD, numero, sousTitres } from '../moteur/habillage';
import { Jeu, lunePortee, MiseEnScene, neige, poseLou, posePersonne, poussieres, visageLou } from './plateau';

const JOUR: Partial<Reglage> = { lampe: 1, lune: 1, panneau: 1, expo: 2.6, halo: .006, fond: .004 };
const NUIT: Partial<Reglage> = { lampe: 0, lune: .55, panneau: 0, expo: 4.0, brume: .016, halo: .004, fond: .003, torcheAngle: 17, ombres: [.002, .006, .020] };
const dir = (a: V3, b: V3): V3 => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
/** Torche tenue dans la main droite, un peu plus bas que les yeux. Elle vise avec un léger retard. */
const lampeTorche = (oeil: V3, vers: V3, k = .8): Partial<Reglage> => { const p: V3 = [oeil[0] + .10, oeil[1] - .20, oeil[2]]; return { torche: k * 1.3, torchePos: p, torcheDir: dir(p, vers) }; };
const accroupi = (s: number, x: number, y: number): Pose => posePersonne({ pos: p3(x, y, 0), cap: 180, echelle: s, bassinH: -.86, bassin: [30, 0, 0], dos: [26, 0, 0], buste: [24, 0, 0], cou: [16, 0, 0], tete: [10, 0, 0], piedG: { p: [.15, .07, .06], genou: [.55, .5, 1] }, piedD: { p: [-.15, .07, .06], genou: [-.55, .5, 1] }, mainG: { p: [.09, .20, .50], d: [-.5, -.5, .7], n: [.2, .8, .5], doigts: 30, coude: [.14, -1, .5] }, mainD: { p: [-.09, .24, .52], d: [.5, -.5, .7], n: [-.2, .8, .5], doigts: 30, coude: [-.14, -1, .5] } });

export const E1: MiseEnScene = {
  // ─── le panneau : 2, puis 3. Deux oreilles entrent dans le cadre.
  P01(j, t) {
    const { P, r, d, f, centre } = j; if (centre) { P.panneau({ mode: 'compte', nombre: t < r.bascule ? 2 : 3, ancien: 2, depuis: t < r.bascule ? -1 : Math.min(9, Math.round((t - r.bascule) * 30) / 30), im: 0 }); P.fenetres(t); }
    const k = doux(r.L01 + .75, f - .1, t), c = choc(t, r.bascule, .012); const e = epaule(mel3(p3(.785, .612 - .028 * freine(d, r.bascule, t), 1.395), p3(.99, 1.30, 1.49), k), mel3(p3(.763, 0, 1.332), p3(.85, 0, 1.245), k), t, .5 + .5 * k); e.oeil[1] += c;
    const m = elan(r.L01 + 1.05, r.L02 + .15, t, 1.1); P.lou.groupe.visible = t > r.L01 + .8; P.lou.poser(poseLou(t, { pos: p3(1.00, .43, mel(-.42, .012, m)), cap: 8 + 6 * onde(t * .8, 2), tete: [mel(6, -14, doux(r.L02, f, t)), onde(t * .7, 5) * 7 - 5, mel(0, 7, doux(r.L02 + .4, f, t))], oreilleD: [-4 + 16 * (1 - m) * Math.sin(t * 16) * .5, 0, 6 + onde(t * 1.7, 1) * 4], oreilleG2: [78 - 26 * Math.sin(borne((t - r.L01 - 1.0) / .9) * 9) * (1 - doux(r.L01 + 1.0, f - .2, t)), 0, -62] }));
    if (centre) P.lou.visage(visageLou(t, 1));
    return { ...JOUR, ...e, fov: 50, panneau: 1.25 + .5 * (t > r.bascule ? 1 - lisse(r.bascule, r.bascule + .4, t) : 0), lisere: 1.1, lisereDir: [0, .3, 1], lisereCoul: '#8ff0ee', focus: mel(.60, 1.28, k), ouverture: 10 * k, ombreCible: p3(1, .4, .8), ombreRayon: .9, sous: 2 };
  },
  // ─── chut. Puis les yeux montent l'escalier.
  P02(j, t) {
    const { P, M, r, d, f, centre } = j, k = elan(r.silhouette - .02, r.silhouette + .46, t, .6), l = levres(M, 'L03', t);
    const e = epaule(mel3(p3(1.77, 1.30, 1.03), p3(1.70, 1.38, 1.13), doux(d, f, t)), mel3(p3(1.565, 2.18, .955), p3(.80, 5.2, 2.74), k), t, .9, 3); const non = Math.sin((t - r.L03 - .75) * 15) * lisse(r.L03 + .6, r.L03 + .8, t) * (1 - lisse(r.L03 + 1.3, r.L03 + 1.6, t));
    const leve = elan(d - .25, d + .22, t, 1.2); const bras = entre(poseLou(t).mainD!, { p: [.010, .800 + .004 * Math.sin(t * 5), .198], d: [.24, .97, -.14], n: [-.25, .10, .95], index: 5, doigts: 84, pouce: 44, coude: [-.8, -1, .1] }, leve);
    P.lou.groupe.visible = true; P.lou.poser(poseLou(t, { pos: p3(1.57, 2.18, 0), cap: 11, buste: [5, 0, 0], tete: [-3, non * 7, mel(5, -4, doux(d, f, t))], mainD: bras })); if (centre) { const a = lisse(r.silhouette - .34, r.silhouette - .22, t); P.lou.visage(visageLou(t, 4, { ouv: 1.10, peur: .75, regard: [mel(.05, .55, a), mel(.18, .95, a)], bouche: Math.max(.10, l.bouche), rond: Math.max(l.rond, t < r.L03 + .55 ? 1 : .2), cligne: [r.silhouette - .4] })); P.panneau({ mode: 'compte', nombre: 3, im: 0 }); P.fenetres(t); }
    const s = saccade(t, 12), pen = elan(r.silhouette + .62, r.silhouette + .95, s, 2); P.per.groupe.visible = true; P.per.poser(posePersonne({ pos: p3(.36, 6.42, 2.9), cap: 12, echelle: .60, tete: [8, 0, -22 * pen], cou: [4, 0, -6 * pen], mainG: { p: [.34, 1.02, .28], d: [-.1, -.5, 1], n: [.2, 1, .4], doigts: 40, coude: [1, -.3, -.4] } })); if (centre) P.per.visage({ trace: 0, bouche: 0, im: j.im8 });
    return { ...JOUR, ...e, fov: 50, lisere: .55, lisereDir: [.5, .5, -1], focus: mel(.86, 5.7, k), ouverture: mel(15, 9, k), ombreCible: p3(1.57, 2.18, .7), ombreRayon: .75, craie: .42, craieEp: 1.7, sous: t > r.silhouette - .05 && t < r.silhouette + .5 ? 4 : 2 };
  },
  // ─── la maison, seule. Le titre s'écrit derrière les arbres.
  P03(j, t) {
    const { P, r, d, f, centre } = j, k = (t - d) / (f - d), pa = r.disparait; if (centre) { const c = P.ciel; c.x.drawImage(P.fond, 0, 0); titreCiel(c.x, { mots: ['COMPTE-MOI'], cx: 1032, y: 838, h: 130, interligne: 0, part: borne((t - r.titre) / 1.5), im: j.im8 }); c.t.needsUpdate = true; const la = t > pa - .10 && t < pa + .06 ? .35 : 1; P.fenetreChambre({ ombre: t < pa ? la : 0, x0: .47, tete: .20 * elan(pa - .95, pa - .55, saccade(t, 12), 1.4), im: j.im8 }); }
    const e = epaule(mel3(p3(-.50, -21.4, 1.15), p3(-.15, -19.3, 1.75), k), mel3(p3(.10, 0, 5.15), p3(.12, 0, 4.95), k), t, .8, 6); neige(P, t, 5000, { c: [0, -9.5, -.3], l: [17, 25, 13], vent: .5, amb: .34, vitesse: 1.0, oeil: e.oeil });
    // la balançoire bouge, il n'y a pas de vent
    const a = Math.sin((t - d) * 2.0) * .20; for (const [n, q] of Object.entries(P.dehors.pieces)) if (n.startsWith('balancoire')) { const R0 = q.userData.repos as THREE.Matrix4, c = new THREE.Vector3().setFromMatrixPosition(R0); q.matrix.copy(new THREE.Matrix4().makeTranslation(c.x, c.y, c.z).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z)).multiply(R0)); }
    return { ...e, lampe: t > pa - .10 && t < pa + .06 ? .55 : 1, lune: 1, fov: 48, expo: 2.0, halo: 0, fond: .010, brouillard: ['#22345c', 20, 170], vignette: .70, sat: .90, encre: 1.9, hach: .7, bloom: .14, sous: 4 };
  },
  // ─── « C'est Personne. » Elle le dit comme on dit bonjour.
  P04(j, t) {
    const { P, M, r, d, f, centre } = j, b = doux(d - .1, r.L05 + .95, t), l = levres(M, 'L06', t); const e = epaule(mel3(p3(2.02, 1.50, 1.38), p3(1.96, 1.74 + .05 * doux(r.L06, f, t), .98), b), mel3(p3(1.82, 2.62, .96), p3(1.80, 2.62, .845), b), t, .8, 9);
    const apres = lisse(r.L06 + .72, r.L06 + .95, t), ec = lisse(r.L05 + .55, r.L05 + .75, t) * (1 - lisse(r.L06 - .28, r.L06 - .10, t)); P.lou.groupe.visible = true;
    P.lou.poser(poseLou(t, { pos: p3(1.80, 2.62, 0), cap: 9, buste: [3, 0, 0], tete: [mel(-16, -5, b) - 2 * apres, ec * -12, mel(0, -6, apres) + onde(t * .6, 3) * 2], mainG: { p: [.092, .600, .165], d: [-.88, .12, .38], n: [.05, -1, .2], index: 30, doigts: 36, pouce: 4, coude: [.9, -.7, -.1] }, mainD: { p: [-.105, .575, .160], d: [.86, .14, .42], n: [-.05, -1, .22], index: 26, doigts: 30, pouce: 4, coude: [-.9, -.7, -.1] } }));
    const lp = lunePortee(P, t); if (centre) { P.lou.visage(visageLou(t, 12, { ouv: mel(1.0, .82, lisse(r.L06 - .1, r.L06 + .15, t)), regard: [mel(mel(.02, -.75, ec), .62, apres), mel(mel(.30, .10, ec), .55, apres)], bouche: l.bouche, rond: l.rond, sourire: mel(0, .75, lisse(r.L06 + .5, r.L06 + .75, t)) * (1 - .8 * lisse(f - .3, f, t)), cligne: [r.L06 - .22] })); P.fenetres(t); }
    return { ...JOUR, ...e, fov: 46, lampe: .50, veilleuse: .036, veilleusePos: lp, lisere: .5, lisereDir: [-.6, .3, -1], focus: .88, ouverture: 17, ombreCible: p3(1.8, 2.6, .7), ombreRayon: .75, sous: 2 };
  },
  // ─── la liste. Le troisième nom est barré à la craie, encore fraîche.
  P05(j, t) {
    const { P, r, d, f, centre } = j; const im = Math.floor(t * 30); const e = epaule(mel3(p3(.80, .60, 1.40), p3(.775, .535, 1.385), doux(d, f, t)), mel3(p3(.763, 0, 1.340), p3(.762, 0, 1.326), doux(r.L07, f, t)), t, .9, 13);
    if (centre) P.panneau({ mode: t < d + .17 ? 'compte' : 'liste', nombre: 3, ligne3: borne((t - r.ligne3) / .7), rature: t < r.L07 + .95 ? 0 : borne((t - r.L07 - .95) / .5), im: t < r.L07 + .95 ? im % 97 : j.im8 });
    const a = elan(d - .30, d + .13, t, .5) * (1 - accelere(d + .24, d + .62, t)); if (a > .01) { P.toi.montrer('D', true); P.toi.poserMain('D', repereOeil(e.oeil, e.cible, e.roulis), { p: mel3([.20, -.50, -.40], [.060, -.150, -.500], a), d: [-.20, .95, -.24], n: [.22, .26, .94], bras: [-.30, .88, -.36], index: 5, doigts: 82, pouce: 34 }); }
    return { ...JOUR, ...e, fov: 50, panneau: 1.45, lampe: .8, focus: .56, ouverture: 7, ombreCible: p3(.8, .3, 1.4), ombreRayon: .5, sous: 2 };
  },
  // ─── l'appel. Derrière le téléphone, Lou dit bonjour à quelqu'un, en haut.
  P06(j, t) {
    const { P, M, r, d, f, centre } = j, L10 = M.lignes.find(x => x.id === 'L10')!; const etat = t < r.decroche ? 'appel' : t < r.coupure ? 'ligne' : 'coupe';
    const ici = p3(1.78, 1.72, .86), la = p3(1.20, 3.7, 1.22), haut = p3(1.13, 3.9, 1.38); const cible = cles<V3>(t, [[d, ici], [r.sonnerie + .25, ici], [r.sonnerie + .85, la], [r.L10 + .6, la], [r.L10 + 2.2, haut], [r.coupure, haut], [r.coupure + .28, p3(1.70, 1.78, .98)], [r.noir, p3(1.68, 1.8, 1.0)]]); const e = epaule(mel3(p3(1.98, .80, 1.50), p3(1.90, .98, 1.47), doux(d, r.coupure, t)), cible, t, 1.1, 17), O = repereOeil(e.oeil, e.cible, e.roulis);
    // la lampe baisse d'un cran à chaque mot de la mère
    const n = L10.mots.filter(w => t >= w[1]).length / L10.mots.length, pas = L10.mots.reduce((s, w) => s + (t >= w[1] && t < w[1] + .09 ? 1 : 0), 0); let la1 = mel(1, .24, n) * (pas ? .62 : 1); if (t > r.coupure) la1 = .22 + .05 * onde(t * 22, 3); if (t > r.noir) la1 = t < r.noir + .04 ? .5 : 0;
    const mont = elan(d - .10, d + .42, t, .8); const px = mel(-.03, -.072, doux(r.sonnerie + .2, r.sonnerie + .8, t)); const pt: V3 = [px + onde(t * .9, 21) * .003, mel(-.34, mel(-.030, -.152, doux(r.sonnerie + .25, r.sonnerie + .85, t)) + .108 * doux(r.coupure, r.coupure + .28, t), mont) + onde(t * 1.1, 22) * .003, -.385];
    const g = P.tel.groupe; g.visible = true; g.matrixAutoUpdate = false; const rx = -.20, rz = .10 + .02 * onde(t * .7, 23); g.matrix.copy(O).multiply(new THREE.Matrix4().makeTranslation(...pt)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, .14, rz))); if (centre) P.tel.dessiner({ etat, t: t < r.decroche ? t - r.sonnerie : t - r.decroche, im: j.im8, heure: P.monde.heure }); (P.tel.ecran.material as THREE.ShaderMaterial).uniforms.uEmis.value = t > r.noir + .05 ? .0001 : .30;
    P.toi.montrer('G', true); P.toi.poserMain('G', O, { p: [pt[0] - .012, pt[1] - .118, pt[2] - .020], d: [.30, .94, -.05], n: [-.16, .10, -1], bras: [.34, .80, -.46], index: 34, doigts: 38, pouce: 26, pouceAxe: [.3, 1, 0] });
    const ap = doux(r.sonnerie, r.sonnerie + .6, t), fige = lisse(r.L10 + 1.55, r.L10 + 1.75, t), tour = elan(r.coupure - .42, r.coupure - .02, t, .8), sal = lisse(r.sonnerie + .45, r.sonnerie + .75, t); const w = Math.sin(t * 10.5) * (1 - fige) * sal;
    P.lou.groupe.visible = true; P.lou.poser(poseLou(t, { pos: p3(1.33, 2.86, 0), cap: mel(-168, -112, tour), cou: [-6, tour * 24, 0], tete: [mel(-24, -4, tour), tour * 48, w * 3], buste: [-3, tour * 12, 0], mainD: entre(poseLou(t).mainD!, { p: [-.285 + w * .012, .90, .055], d: [w * .34 - .08, 1, .05], n: [0, .05, -1], doigts: 12, index: 8, pouce: 2, coude: [-1, -.8, -.2] }, sal * (1 - .85 * tour) * mel(1, .9, fige)) }));
    if (centre) { P.lou.visage(visageLou(t, 19, { ouv: 1.12, regard: [.35, .12], peur: .2 })); P.panneau({ mode: 'liste', nombre: 3, ligne3: 1, rature: 1, im: j.im8 }); P.fenetres(t); } const te = new THREE.Vector3().setFromMatrixPosition(g.matrix).add(new THREE.Vector3(.06, .02, .12)); void ap;
    return { ...JOUR, ...e, fov: 54, lampe: la1, lune: mel(1, .75, n), panneau: t > r.noir ? 0 : 1, expo: mel(2.6, 3.7, n), noir: t > r.noir + .12 ? 1 : 0, veilleuse: t > r.noir ? 0 : .010, veilleuseCoul: '#a9c0ff', veilleusePos: te, lisere: .30, lisereDir: [.4, .3, -1], focus: cles(t, [[r.sonnerie + .3, .42], [r.sonnerie + .85, 2.2], [r.coupure, 2.2], [r.coupure + .25, .46]]), ouverture: 9, ombreCible: p3(1.5, 2.2, .7), ombreRayon: 1.3, sous: 2 };
  },
  // ─── noir. Des pas courent à l'étage, la torche court derrière eux.
  P07(j, t) {
    const { P, r, d, f, centre } = j, PAS = 10, tp = (i: number) => r.pas + i * .232 + (i % 2) * .018, lieu = (i: number): V3 => [mel(1.35, 2.15, borne(i / 6)), mel(3.0, 7.5, i / (PAS - 1)), 2.70];
    const x = (t - r.pas - .13) / .232, i = Math.max(0, Math.min(PAS - 1, Math.floor(x))), av = borne(x - i), a = lieu(i), b = lieu(Math.min(PAS - 1, i + 1)); const suit = mel3(a, b, elan(0, .8, av, .5)); const vise = cles<V3>(t, [[r.torche, [1.55, 5.6, 1.25]], [r.L12, [1.50, 5.4, 1.45]], [r.L12 + .45, [1.30, 3.35, 2.55]], [r.pas, [1.35, 3.1, 2.7]]]); const v: V3 = t < r.pas ? vise : suit; const cible = p3(v[0], v[1], v[2]);
    let sec = 0; for (let q = 0; q < PAS; q++) sec += choc(t, tp(q), .011, .2); const oeil = p3(mel(2.05, 2.45, doux(d, f, t)), mel(1.95, 2.35, doux(d, f, t)), 1.50); const e = epaule(oeil, cible, t, 1.5, 23); e.oeil[1] += sec; const vt = p3(v[0] + onde(t * 2.4, 31) * .10, v[1] + onde(t * 2.1, 32) * .14, v[2]);
    poussieres(P, t, 420, [1.9, 4.4, 1.6], [2.6, 5, 2.2], Array.from({ length: PAS }, (_, q) => { const l = lieu(q); return { t: tp(q), x: l[0], y: l[1], z: 2.69, n: 78 }; })); if (centre) { P.fenetres(t); P.panneau({ mode: 'compte', nombre: 3, im: 0 }); }
    const al = t < r.torche ? 0 : t < r.torche + .05 ? .4 : t < r.torche + .10 ? .12 : 1; return { ...NUIT, ...e, fov: 60, ...lampeTorche(e.oeil, vt, .85 * al), lune: .35 + .2 * al, noir: t < r.torche ? 1 - .55 * lisse(d + .1, r.torche, t) : 0, focus: 3.2, ouverture: 4, brume: .022, sous: t > r.pas ? 4 : 2 };
  },
  // ─── une couture dans le papier peint, deux bâtons de craie. Au bout, quelqu'un d'accroupi.
  P08(j, t) {
    const { P, r, d, f, centre } = j; const vise = cles<V3>(t, [[d, [2.15, 7.4, 2.62]], [r.couture + .28, [1.10, 5.02, .88]], [r.L13 + .78, [1.10, 5.32, 1.14]], [r.L13 + 1.62, [2.14, 6.55, .66]], [f, [2.14, 6.55, .60]]]); const e = epaule(p3(2.50, mel(2.35, 2.95, doux(r.L13 + 1.3, f, t)), 1.50), p3(...vise), t, 1.1, 27); const vt = cles<V3>(t - .05, [[d, [2.15, 7.4, 2.62]], [r.couture + .28, [1.10, 5.02, .88]], [r.L13 + .78, [1.10, 5.32, 1.14]], [r.L13 + 1.62, [2.14, 6.55, .72]]]);
    const s = saccade(t, 12), q = elan(r.bouge, r.bouge + .16, s, 1.2); P.per.groupe.visible = true; P.per.poser({ ...accroupi(.56, 2.14, 6.6), tete: [10 - 18 * q, 0, 46 * q], cou: [16 - 14 * q, 0, 26 * q], buste: [24 + 1.5 * Math.sin(s * 2.2), 0, 0] }); if (centre) { P.per.visage({ trace: 0, bouche: 0, im: j.im8 }); P.fenetres(t); }
    poussieres(P, t, 500, [2.0, 4.8, 1.2], [2.2, 5, 2.0]); return { ...NUIT, ...e, fov: cles(t, [[r.L13 + 1.2, 58], [f, 36]]), ...lampeTorche(e.oeil, p3(...vt), .95), focus: cles(t, [[r.L13 + .7, 2.9], [r.L13 + 1.6, 4.0]]), ouverture: 5, brume: .016, craie: mel(.05, .55, q), craieEp: 2.2, sous: t < r.couture + .3 ? 4 : 2 };
  },
  // ─── elle n'a jamais bougé.
  P09(j, t) {
    const { P, M, r, d, f, centre } = j, l = levres(M, 'L14', t), k = elan(r.file - .02, r.file + .17, t, .55); const e = epaule(mel3(p3(2.30, 2.75, 1.50), p3(2.24, 2.66, 1.22), k), mel3(p3(2.14, 6.55, .62), p3(2.86, 3.36, .905), k), t, 1, 31); P.lou.groupe.visible = true;
    P.lou.poser(poseLou(t, { pos: p3(2.88, 3.40, 0), cap: -41, tete: [-13, 0, 6], buste: [-2, 0, 0], mainG: { p: [.092, .600, .165], d: [-.88, .12, .38], n: [.05, -1, .2], index: 30, doigts: 36, pouce: 4, coude: [.9, -.7, -.1] }, mainD: { p: [-.105, .575, .160], d: [.86, .14, .42], n: [-.05, -1, .22], index: 26, doigts: 30, pouce: 4, coude: [-.9, -.7, -.1] } })); const lp = lunePortee(P, t); if (centre) { P.lou.visage(visageLou(t, 33, { ouv: 1.05, peur: .55, regard: [.05, .42], bouche: l.bouche, rond: l.rond, cligne: [r.file + .05] })); P.fenetres(t); }
    const s = saccade(t, 12); P.per.groupe.visible = k < .5; P.per.poser(accroupi(.56, 2.14, 6.6)); void s; poussieres(P, t, 260, [2.4, 3.4, 1.2], [2, 2.4, 1.6]);
    return { ...NUIT, ...e, fov: mel(44, 48, k), ...lampeTorche(e.oeil, mel3(p3(2.14, 6.5, .7), p3(2.60, 4.6, 1.0), k), .5), veilleuse: .046, veilleusePos: lp, expo: 4, lisere: .35, lisereDir: [-.7, .4, -.6], focus: .92, ouverture: 13 * k, brume: .016, sous: k < .98 && t < r.file + .22 ? 9 : 2, obturateur: k < .98 ? .8 : .5 };
  },
  // ─── il se déplie. Le plafond est trop bas.
  P10(j, t) {
    const { P, M, r, d, f, centre } = j, s = saccade(t, 12); const bas = accroupi(.62, 2.12, 5.75);
    const mi: Pose = { ...bas, echelle: .84, bassinH: -.60, bassin: [38, 0, 5], dos: [20, 0, -6], buste: [8, 0, 0], cou: [-34, 0, -16], tete: [-22, 0, 26], piedG: { p: [.24, .07, .05], genou: [.8, .3, 1] }, piedD: { p: [-.24, .07, .05], genou: [-.8, .3, 1] }, mainG: { p: [.60, .07, .52], d: [.35, -.25, .9], n: [.1, 1, .25], doigts: 10, index: 6, coude: [.7, 1, -.3] }, mainD: { p: [-.56, .07, .40], d: [-.45, -.25, .85], n: [-.1, 1, .25], doigts: 10, index: 6, coude: [-.7, 1, -.3] } };
    const L15 = M.lignes.find(x => x.id === 'L15')!.mots, m1 = L15[2][1], m2 = L15[L15.length - 1][1], j1 = elan(m1, m1 + .14, s, 2.4), j2 = elan(m2, m2 + .17, s, 2.4), rampe = Math.sin(s * 5.2) * (1 - j2);
    mi.echelle = .84 + .05 * j1 + .08 * j2; mi.bassinH = -.60 + .05 * j1 + .11 * j2; mi.tete = [-22 + 10 * j1 - 14 * j2, 14 * j1 - 30 * j2, 26 - 56 * j1 + 44 * j2]; mi.cou = [-34 + 8 * j2, 0, -16 + 26 * j1 - 18 * j2]; mi.buste = [8 + 2.5 * Math.sin(s * 2.6), 0, 5 * j1 - 8 * j2]; mi.mainG = { ...mi.mainG!, p: [.60 - .06 * j1, .07 + .05 * Math.max(0, rampe), .52 + .14 * j1] }; mi.mainD = { ...mi.mainD!, p: [-.56, .07 + .05 * Math.max(0, -rampe), .40 + .20 * j2] };
    const haut: Pose = { ...bas, echelle: 1.13, bassinH: -.09, bassin: [6, 0, 0], dos: [8, 0, 4], buste: [12, 0, -4], cou: [10, 0, 30], tete: [4, 0, 34], piedG: { p: [.16, .07, .04], genou: [.2, 0, 1] }, piedD: { p: [-.16, .07, -.06], genou: [-.2, 0, 1] }, mainG: { p: [.40, .66, .20], d: [.05, -1, .15], n: [1, .1, .1], doigts: 16, index: 12, coude: [.8, .1, -1] }, mainD: { p: [-.38, .68, .14], d: [-.05, -1, .15], n: [-1, .1, .1], doigts: 16, index: 12, coude: [-.8, .1, -1] } };
    // la main gauche trouve le mur et ajoute un bâton
    const k1 = elan(r.deplie1 + .30, r.deplie1 + .62, s, 2.2), k2 = elan(r.deplie2, r.deplie2 + .50, s, 1.6), km = elan(r.main - .22, r.main + .06, s, .8), tr = doux(r.main + .27, r.main + 1.02, t); let p = entre(entre(bas, mi, k1), haut, k2); const e10 = p.echelle!; const z = mel(1.74, 1.16, tr);
    p = { ...p, mainG: entre(p.mainG!, { p: [(2.12 - 1.115) / e10, (z + .02) / e10, (-(5.75 - 5.86)) / e10 * -1 - .0], d: [.10, .72, -.68], n: [-1, .05, .12], index: 4, doigts: 16, pouce: 6, coude: [.4, 1, -.5] }, km), tete: [p.tete![0] + Math.sin(s * 7) * 1.4, mel(0, 74, doux(r.main + .3, f + .2, s)), p.tete![2] + Math.sin(s * 9) * 1.2] };
    P.per.groupe.visible = true; P.per.poser(p); if (centre) { P.per.visage({ trace: 0, bouche: 0, im: j.im8 }); P.fenetres(t); } P.batons[2].reveler(tr);
    const rec = doux(d, r.deplie2 + .7, t); let sec = choc(t, r.deplie1 + .36, .010) + choc(t, m1 + .06, .006) + choc(t, m2 + .06, .009) + choc(t, r.deplie2 + .42, .02, .5) + choc(t, r.main + .04, .014); const e = epaule(p3(mel(2.30, 2.36, rec), mel(2.95, 2.45, rec), mel(1.36, 1.02, rec)), cles<V3>(t, [[r.deplie1 + .3, p3(2.12, 5.7, .50)], [r.deplie1 + .75, p3(2.12, 5.7, .74)], [r.deplie2 - .05, p3(2.10, 5.7, .80)], [r.deplie2 + .60, p3(2.02, 5.7, 1.42)], [r.main + .15, p3(1.90, 5.7, 1.42)]]), t, 1.5, 37); e.oeil[1] += sec;
    poussieres(P, t, 420, [2.0, 4.2, 1.4], [2.2, 4, 2.4], [{ t: r.deplie2 + .44, x: 2.12, y: 5.7, z: 2.69, n: 320 }, { t: r.main + .1, x: 1.14, y: 5.84, z: 1.75, n: 60 }]);
    const v = mel3(p3(2.10, 5.7, .8), p3(1.98, 5.7, 1.62), freine(r.deplie1 + .1, r.deplie2 + .9, t)); const tr2 = 1 + .22 * onde(t * 13, 41) * lisse(r.deplie2, r.deplie2 + .3, t); return { ...NUIT, ...e, fov: cles(t, [[r.deplie1 + .2, 40], [r.deplie1 + .7, 50], [r.deplie2, 51], [r.deplie2 + .6, 52]]), ...lampeTorche(e.oeil, [v[0] + onde(t * 3, 42) * .10, v[1] + onde(t * 2.7, 43) * .10, v[2]], .95 * tr2), torcheAngle: 19, focus: 3.2, ouverture: 5, brume: .018, craie: .70, craieEp: 3.4, sous: 3 };
  },
  // ─── un visage se dessine tout seul. Et il a la voix du narrateur.
  P11(j, t) {
    const { P, M, r, d, f, centre } = j, s = saccade(t, 12), a = levres(M, 'L16', t), b = levres(M, 'L17', t), pen = elan(r.L17 - .30, r.L17 + .15, s, 1.2), k = doux(d, f, t);
    P.per.groupe.visible = true; P.per.poser(posePersonne({ pos: p3(2.18, 4.02, 0), cap: 0, echelle: 1.10, bassinH: -.12, bassin: [20, 0, 0], dos: [24, 0, 2], buste: [26, 0, -2], cou: [6 + 1.2 * Math.sin(s * 3), 0, 6 * pen], tete: [mel(-10, -58, elan(d - .30, d + .24, s, .8)) + 3 * a.bouche + 3 * b.bouche, mel(-60, 0, elan(d - .30, d + .24, s, .8)), 20 * pen + 3 * onde(s * .8, 2)], piedG: { p: [.16, .07, .10], genou: [.25, 0, 1] }, piedD: { p: [-.16, .07, -.10], genou: [-.25, 0, 1] },
      mainG: { p: [.965, 1.50 + .02 * Math.sin(s * 2), .46], d: [-.10, .55, .85], n: [-1, 0, -.1], doigts: 14, index: 8, coude: [.2, 1, -.4] }, mainD: { p: [-.955, 1.36, .40], d: [.10, .75, .65], n: [1, 0, -.1], doigts: 14, index: 8, coude: [-.2, 1, -.4] } }));
    if (centre) { P.per.visage({ trace: borne((t - r.visage) / 1.0), bouche: Math.max(a.bouche, b.bouche), sourire: mel(.35, .95, lisse(r.L17 - .2, r.L17 + .9, t)), yeux: .25 * pen, regard: [.0, .10], im: j.im8, fureur: .2 }); P.fenetres(t); } P.batons[2].reveler(1);
    const vis = P.per.point('tete', [0, 2.095, .12]), e = epaule(mel3(p3(2.20, 2.06, 1.46), p3(2.19, 2.22, 1.50), k), mel3([2.18, vis.y - .03, vis.z], [vis.x, vis.y - .03, vis.z], .72), t, 1.0, 43); poussieres(P, t, 460, [2.1, 3.2, 1.6], [1.8, 2.4, 1.6]); const tr = 1 + .10 * onde(t * 11, 47); return { ...NUIT, ...e, fov: mel(46, 39, k), ...lampeTorche(e.oeil, p3(2.16 + onde(t * 1.6, 44) * .05, 3.4, 1.60 + onde(t * 1.4, 45) * .04), .60 * tr), torcheAngle: 21, focus: 1.05, ouverture: 13, brume: .014, craie: .74, craieEp: 3.8, sous: 2 };
  },
  // ─── à toi de compter.
  P12(j, t) {
    const { P, r, d, f, centre } = j, s = saccade(t, 12), ex = r.extinction; P.per.groupe.visible = true; P.per.poser(posePersonne({ pos: p3(2.18, 4.55, 0), cap: 0, echelle: 1.10, bassinH: -.10, bassin: [14, 0, 0], dos: [18, 0, 0], buste: [18, 0, 0], cou: [10, 0, 5 * onde(s * .7, 3)], tete: [-36, 0, 10 + 4 * onde(s * .9, 5)], piedG: { p: [.16, .07, .06], genou: [.25, 0, 1] }, piedD: { p: [-.16, .07, -.06], genou: [-.25, 0, 1] }, mainG: { p: [.965, 1.56, .34], d: [-.10, .65, .75], n: [-1, 0, -.1], doigts: 14, index: 8, coude: [.2, 1, -.4] }, mainD: { p: [-.955, 1.40, .28], d: [.10, .75, .65], n: [1, 0, -.1], doigts: 14, index: 8, coude: [-.2, 1, -.4] } }));
    if (centre) { P.per.visage({ trace: 1, bouche: 0, sourire: .9, yeux: .3, regard: [onde(s * .5, 9) * .3, .1], im: j.im8, fureur: .2 }); P.fenetres(t); } P.batons[2].reveler(1);
    const e = epaule(p3(2.20, mel(2.20, 2.02, doux(d, f, t)), 1.16), p3(2.18, 3.9, 1.44), t, 1.2, 51);
    poussieres(P, t, 460, [2.1, 3.2, 1.5], [1.8, 2.6, 1.8]); const v = t < ex ? 1 + .12 * onde(t * 12, 53) : t < ex + .60 ? (onde(t * 26, 54) > -.1 ? mel(.75, .25, (t - ex) / .6) : .05) : 0; return { ...NUIT, ...e, fov: 54, ...lampeTorche(e.oeil, p3(2.18, 4.0, 1.75), .72 * v), torcheAngle: 20, lune: .30 * (t < ex + .6 ? 1 : 0), focus: 2.1, ouverture: 6, brume: .016, craie: .72 * (t < ex + .6 ? 1 : 0), craieEp: 3.4, noir: t > ex + .62 ? 1 : 0, sous: 2 };
  },
};

// ───────────────────────── l'habillage de E1, calé sur les mêmes repères
export function habillageE1(x: CanvasRenderingContext2D, M: Montage, t: number) {
  const p = Object.fromEntries(M.plans.map(q => [q.id, q])), L = Object.fromEntries(M.lignes.map(q => [q.id, q])), im = Math.floor(t * 8 + 1e-6), trait = (a: number, d = .10) => borne((t - a) / d); const dans = (a: string, b = a, f = .10) => lisse(p[a].debut - .001, p[a].debut + f, t) * (t < p[b].fin - 1e-6 ? 1 : 0);
  const c0 = L.L02.debut + .06, b3 = c0 + .52, fin = t > p.P12.debut ? 1 : 0; const v = Math.max(t >= c0 - .02 && t < p.P02.fin ? lisse(c0 - .02, c0 + .06, t) : 0, dans('P04'), dans('P06', 'P12'));
  const e: EtatHUD = { visible: v, batons: [{ pose: trait(c0) }, { pose: trait(c0 + .14) }, { pose: trait(b3, .14), doute: fin }] }; if (t < p.P12.reperes.extinction + .62) compteur(x, e, t, im);
  numero(x, 'ÉPISODE 1', t < p.P03.fin ? borne((t - p.P03.reperes.titre - 1.35) / .5) : 0, im);
  const r = p.P12.reperes, w = L.L18.mots; if (t >= r.portes) { const s = (a: number) => lisse(a - .03, a + .14, t), vac = (k: number) => 1 + .10 * onde(t * 7, 60 + k), ex = r.extinction; choix(x, M, { p: borne((t - r.portes) / .62), feux: [s(w[0][1]) * vac(0) * .95, s(w[w.length - 1][0] === '?' ? w[w.length - 2][1] : w[w.length - 1][1]) * vac(1) * .95], mots: ['DEUX', 'TROIS'], im, secousse: t > ex + .62 ? 1 - lisse(ex + .62, ex + .95, t) : 0, appel: borne((t - ex - .10) / .55) }); }
  if (t < r.extinction + .05) sousTitres(x, M, t, im);
}
