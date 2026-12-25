// Épisode 012 — Les ombres ne savent pas mentir
import { projete } from '/src/ombres.js';

const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lisse = (x, a = 0, b = 1) => { const u = borne((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
const S = (t, f, p = 0) => Math.sin(t * f * Math.PI * 2 + p), elan = (u, k = 1.4) => { u = borne(u); const v = u - 1; return 1 + (k + 1) * v * v * v + k * v * v; };
const saut = (t, t0, h = .14, d = .34) => { const u = (t - t0) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * h : 0; };

// ---- personnages
const enfant = o => ({ taille: .78, tete: 1.22, bas: '#4a5578', chaussures: '#ffffff', ...o }), adulte = o => ({ taille: 1, tete: 1.08, ...o });
const ROUX = '#c9552a';
const moi = enfant({ peau: '#f6caa4', taches: true, cheveux: { type: 'epis', couleur: ROUX }, haut: { type: 'pull', couleur: '#3f7fd6' }, bas: '#46506f', chaussures: '#ffd34d' });
const mamie = adulte({ taille: .95, peau: '#f3c09a', rides: true, cils: true, sourcils: '#b9b3c9', cheveux: { type: 'chignon', couleur: '#e9e6f2' }, haut: { type: 'gilet', couleur: '#9b7fd4', dessous: '#fff3dc', boutons: '#ffd34d' }, bas: { type: 'jupe', couleur: '#4a4a86' }, chaussures: '#e8784f', access: [['lunettes', { couleur: '#c8923a' }], 'aiguilles'], ombre: { access: [['lunettes', {}], 'aiguilles', 'profil'] } });
const oncle = adulte({ taille: 1.04, carrure: 1.1, peau: '#eeb48c', cheveux: { type: 'court', couleur: ROUX }, haut: { type: 'gilet', couleur: '#6f8f4a', dessous: '#fff3dc', boutons: '#ffd34d' }, bas: '#5b6b7c', chaussures: '#e8b53a', access: [['bob', {}], ['barbe_courte', { couleur: ROUX }]] });

// ---- poses des ombres (sur un mur, seuls comptent la hauteur et les côtés : de profil, ou les bras écartés)
const BOXE = (v, p = 0) => t => { const a = .5 + .5 * S(t, v, p), b = 1 - a; return { bg: [96 + 8 * a, 2, 0, 96 * a], bd: [96 + 8 * b, 2, 0, 96 * b], torse: [12 + 5 * S(t, v * 2, p), 0, 0], tete: [-4 + 5 * S(t, v * 2, p), 0, 0], jg: [22, 3, 12], jd: [-18, 3, 8], y: Math.abs(S(t, v, p)) * .05 }; };
const EPEE = (v, p = 0) => t => ({ bd: [98 + 26 * S(t, v, p), 2, 0, 6], bg: [-30, 6, 0, 30], torse: [10 + 7 * S(t, v, p), 0, 0], tete: [-6 + 5 * S(t, v * 2, p), 0, 0], jg: [30, 3, 16], jd: [-22, 3, 8] });
const POUCES = { base: 'repos', mg: [.36, .4, .4], md: [-.36, .4, .4], cg: [1, -.6, -.2], cd: [-1, -.6, -.2] };
const NON = (a, v = 1.6, k = 15) => t => t < a ? [0, 0, 0] : [2, k * Math.sin((t - a) * v * Math.PI * 2) * lisse(t, a, a + .12), 0];
const TABLE = { base: 'assis_table', mg: [.2, .24, .42], md: [-.2, .24, .42], torse: [3, 0, 0] };
const TIRE = t0 => t => lisse(t, t0 - .3, t0 - .02) * (1 - lisse(t, t0 + .1, t0 + .35));

// ---- la cuisine de mamie : lumière allumée, éteinte, ou éclair
const RA = 58, AY = .305, MY = .265, HY = 1.4, HM = 1.54; // hauteurs d'assise et des têtes (moi, mamie)
const LUM = {
  on: { dir: 4.5, dc: '#ffd09a', hemi: .32, hc: '#a78fe6', hs: '#8a6070', env: .2, face: .3, fc: '#ffe2c0', lampe: .8, et: { expo: 1.0, omb: [1, .9, 1.08], lum: [1.06, 1, .9], sat: 1.08, contr: .28, vign: .42, halo: .45 } },
  off: { dir: .12, dc: '#8fa8ff', hemi: .72, hc: '#7f95f2', hs: '#2c2f6a', env: .16, face: .42, fc: '#a9bcff', lampe: 0, et: { expo: 1.06, omb: [.72, .86, 1.34], lum: [.84, .95, 1.16], sat: .92, contr: .32, vign: .6, halo: .4 } },
  eclair: { dir: 5.6, dc: '#eaf1ff', hemi: .42, hc: '#7f95f2', hs: '#2c2f6a', env: .14, face: .3, fc: '#c4d2ff', lampe: 0, et: { expo: 1.04, omb: [.66, .82, 1.36], lum: [.98, 1.01, 1.08], sat: .86, contr: .4, vign: .5, halo: .5 } },
};
const col = {}; const couleur = (a, b, k, C) => { const q = h => col[h] ||= new window.THREE.Color(h); C.copy(q(a)).lerp(q(b), k); };
/** mélange deux états de lumière : a, b, k = t => 0..1 */
const melange = (a, b, k) => ({
  maj: (t, s) => { const u = k(t), A = LUM[a], B = LUM[b], L = s.monde.lum, m = n => lerp(A[n], B[n], u); L.dir.intensity = m('dir'); couleur(A.dc, B.dc, u, L.dir.color); L.hemi.intensity = m('hemi'); couleur(A.hc, B.hc, u, L.hemi.color); couleur(A.hs, B.hs, u, L.hemi.groundColor); s.monde.scene.environmentIntensity = m('env'); L.face.intensity = m('face'); couleur(A.fc, B.fc, u, L.face.color); for (const p of L.ext.children) if (p.isLight) p.intensity = m('lampe'); },
  etal: t => { const u = k(t), A = LUM[a].et, B = LUM[b].et, o = {}; for (const n in A) o[n] = Array.isArray(A[n]) ? A[n].map((x, i) => lerp(x, B[n][i], u)) : lerp(A[n], B[n], u); return o; },
});
/** un plan dans la cuisine ; etats : [a, b, t => k] ; clics : instants où l'on tire le cordon */
const CUISINE = (s, o) => { const [a, b = a, k = () => 0] = o.etats || ['on'], L = melange(a, b, k), { objets, etats, clics, on, tire, dec, sans, lx = .02, ly = .13, reste, px = -.12, rayon = 2.5, ...r } = o; return PROPRE({ decor: ['cuisine_mamie', dec || {}], amb: 'interieur_soir', lumiere: { centre: [0, 1.5, -.6], rayon, plus: { soleil: { d: [lx, ly, 1] } } }, lampes: [{ pos: [0, 2.3, .1], c: '#ffbf7c', i: 4.5, d: 6 }], st: .8, ...L, ...r, etal: o.etal || L.etal,
  objets: { ...(sans ? {} : { table: ['table', { w: .95, d: .8, h: .74, couleur: '#c98a4f', nappe: '#e8784f' }, { pos: [0, 0, 0] }], ca: ['chaise', { couleur: '#8ccfc0' }, { pos: [-.8, 0, -.04], rot: [0, RA, 0] }], cm: ['chaise', { couleur: '#8ccfc0' }, { pos: [.8, 0, -.04], rot: [0, -RA, 0] }], plat: ['montagne', { reste }, { pos: [px, .752, .02], ech: .92 }], verre: ['verre_eau', {}, { pos: [.36, .752, .2] }] }), lampe: ['suspension', { on, clics, tire }, { pos: [0, 2.72, -.1] }], ...objets } }); };
const PROPRE = r => { for (const k in r.objets) if (!r.objets[k]) delete r.objets[k]; return r; };
const A_TABLE = (o = {}) => ({ pos: [-.78, AY, 0], rot: RA, versF: .4, poses: [[0, TABLE]], ...o }), M_TABLE = (o = {}) => ({ pos: [.78, MY, 0], rot: -RA, versF: .4, poses: [[0, TABLE]], ...o });
/** les ombres assises, un peu plus grandes que leurs propriétaires */
const OA = (o = {}) => ({ pos: [-.82, AY * 1.2, -.55], rot: 90, ech: 1.2, ...o }), OM = (o = {}) => ({ pos: [.82, MY * 1.2, -.55], rot: -90, ech: 1.2, ...o });

const LARGE = t => ({ bg: [12, 84 + 2 * S(t, 2), 0, 2], bd: [12, 84 - 2 * S(t, 2), 0, 2], torse: [-5, 0, 0], tete: [-6, 0, 0] }), PETIT = t => ({ bg: [0, 118 + 3 * S(t, 2.2), 0, 2], md: [-.36, .1, .1], cd: [-1, .1, -.6], torse: [0, 0, 4], tete: [0, 0, -5] });
const MAIN_COEUR = { base: 'repos', md: [-.02, .36, .27], cd: [-1, -.7, .1], bg: [6, 8, 0, 12] };
/** deux voisins tout sourire ; leurs ombres se tirent la langue et se battent */
const VOISINS = (s, dt = 0) => ({ jeu: { voisin: { pos: [-.62, 0, .5], rot: 30, poses: [[0, t => ({ base: 'salue', bg: null, mg: [.3, .16, .3] })]], mimes: [[0, 'joie']] }, voisine: { pos: [.62, 0, .5], rot: -30, poses: [[0, 'salue']], mimes: [[0, 'joie']] } },
  ombres: { voisin: { pos: [-1.05, .62, -.72], rot: 90, ech: 1.36, poses: [[0, t => EPEE(1.6)(t + dt)]] }, voisine: { pos: [1.0, .62, -.72], rot: -90, ech: 1.42, poses: [[0, t => BOXE(1.9)(t + dt)]] } },
  objets: { b: ['baguette', {}, { tenu: 'voisin.g', rot: [0, 0, 74], pos: [.02, .06, .1], ombre: false }], o: ['baguette', {}, { tenu: '~voisin.d', rot: [90, 0, 90], pos: [0, 0, .3], droit: false, ech: 1.75, fantome: true }] } });
const PUBLIC = Object.fromEntries([[-1.35, 2.2, 3], [-.45, 2.5, 8], [.5, 2.35, 12], [1.35, 2.15, 21]].map(([x, z, g], i) => ['q' + i, ['spectateur', { graine: g }, { pos: [x, 0, z] }]]));

// ---- dentiste, parc
const ALLONGE = { y: -.3, torse: [-24, 0, 0], tete: [10, 0, 0], jg: [88, 3, 46], jd: [88, 3, 46], bg: [18, 8, 0, 40], bd: [18, 8, 0, 40] }, POSE_COURT = { torse: [15, 0, 0], tete: [-8, 0, 0], bg: [60, 6, 0, 82], bd: [-40, 6, 0, 82], jg: [46, 0, 30], jd: [-30, 0, 60] };
const OUTIL = t => ({ base: 'repos', mg: [.3, .5 + .01 * S(t, 6), .44], cg: [1, -.6, 0], md: [-.3, .24, .3], cd: [-1, -.6, 0], torse: [6, 0, 0], tete: [6, 0, 0] });
const FAUTEUIL = (s, m) => ({ lumiere: projete(-.25, .13, { c: '#fff6e2', i: 3.7, f: .34, centre: [0, 1.4, -.4] }), jeu: { moi: { pos: [.4, .4, .1], rot: -56, poses: [[0, ALLONGE]], mimes: (m || [[0, 'fier_f']]).map(([t, n]) => [t, n === 'fier_f' ? { base: 'malin', ph: .1, bc: 1 } : n]), regard: t => m && t > 1.25 ? [-.7, .6] : [0, 0] }, dentiste: { pos: [-.62, 0, -.02], rot: 48, vers: 'moi', versF: .5, poses: [[0, OUTIL]], mimes: m ? [[0, 'content'], [.7, 'surpris']] : [[0, 'content']], regard: t => m && t > .55 && t < 1.5 ? [-.6, .8] : [0, 0] } },
  objets: { f: ['fauteuil_dentiste', {}, { pos: [.4, 0, .1], rot: [0, -56, 0] }], fr: ['fraise', {}, { tenu: 'dentiste.g', rot: [0, 0, 0], pos: [0, .1, .06], ombre: false }] } });
const PENCHE_BISOU = { base: 'assis', torse: [18, 0, 0], tete: [-20, 0, 0], bg: [30, 2, 0, 40], bd: [30, 2, 0, 40] };
const TIMIDES = s => ({ jeu: { lui: { pos: [-.5, .1, -.35], rot: -8, poses: [[0, GENE_ASSIS]], mimes: [[0, TIMIDE]], regard: t => [S(t, .45) > 0 ? .9 : -.7, -.2] }, elle: { pos: [.5, .11, -.35], rot: 8, poses: [[0, GENE_ASSIS]], mimes: [[0, TIMIDE]], regard: t => [S(t, .45, 1.4) > 0 ? -.9 : .7, -.2] } }, objets: { b: BANC } });
const TIMIDE = { base: 'gene', sue: 0, bc: .7, bl: .12, sa: -.35, rg: 0, rh: 0 }, BANC = ['banc', { couleur: '#b9713f' }, { pos: [0, 0, -.35], ech: [1.12, .7, 1] }];
const GENE_ASSIS = { base: 'assis', mg: [.08, .16, .34], md: [-.08, .16, .34], cg: [1, -.7, 0], cd: [-1, -.7, 0], tete: [8, 0, 0], torse: [4, 0, 0] };
// ---- cuisine
const CORDON = { de: [.35, 2.05, 2.6], vers: [.1, 2.42, 0], de2: [.35, 2.05, 2.45], vers2: [.1, 2.42, 0], fov: 36, ouv: 0 };
const TIRE_MAIN = (t0, x) => t => { const a = lisse(t, t0 - .42, t0 - .24), b = lisse(t, t0 - .2, t0 - .02), c = lisse(t, t0 + .16, t0 + .5); return { pos: [x + .1 * (1 - a) + .16 * c, 1.94 - .5 * (1 - a) - .07 * b * (1 - c) - .5 * c, .14] }; };
const MAIN_M = t0 => ['main', { peau: '#f3c09a', manche: '#9b7fd4', pouce: -1 }, { pos: [.17, 1.9, .14], rot: [0, 0, -8], ech: .95, mouv: TIRE_MAIN(t0, .2) }], MAIN_A = t0 => ['main', { peau: '#f6caa4', manche: '#3f7fd6', pouce: 1 }, { pos: [.17, 1.9, .14], rot: [0, 0, 10], ech: .76, mouv: TIRE_MAIN(t0, .13) }];
const LUEUR = t0 => ['lueur_ciel', { t0 }, { pos: [.9, 2.9, 6.7] }];
const CADRE = ['cadre_fenetre', { w: 2.15, h: 1.95, y: 2.05, x: .12, by: .28 }, { fantome: true, pos: [0, 0, 2.4] }];
/** l'éclair dure une seconde, mais on a le temps de tout voir : il claque (n = 0), il tient (1), il s'éteint à la fin (2) */
const ECLAIRE = (n, d = 9) => ({ on: false, lx: 0, ly: .06, etats: ['off', 'eclair', t => { const f = 1 - .1 * Math.abs(S(t, 4.3)) - .06 * Math.abs(S(t, 9.1)); if (n === 0) return t < .06 ? 1.25 : t < .12 ? .25 : f; if (n === 2) return f * (1 - lisse(t, d - .75, d - .5) * .75) * (1 - lisse(t, d - .4, d - .1)); return f; }] });
const FACE = (t1 = 9) => ({ jeu: { moi: A_TABLE({ mimes: [[0, 'emu'], [t1, 'doux']], vers: 'mamie' }), mamie: M_TABLE({ mimes: [[0, 'emu'], [t1, 'doux']], vers: 'moi' }) } });
const SERRE_A = t => ({ base: 'repos', bg: [82, -4, 0, 12], bd: [96, -4, 0, 12], torse: [5, 0, 0], tete: [-4, 0, 0], y: .01 * S(t, .8) }), SERRE_M = t => ({ base: 'repos', bg: [62, -4, 0, 14], bd: [74, -4, 0, 14], torse: [8, 0, 0], tete: [12 + 1.5 * S(t, .8), 0, 0] });
const HAUTE = ['suspension', { on: true }, { pos: [0, 3.3, -.1] }];
const MANGE = (v, p, c) => t => { const u = .5 + .5 * S(t, v, p); return { ...TABLE, [c]: [c === 'md' ? -.1 : .1, lerp(.22, .56, u), lerp(.52, .38, u)], torse: [lerp(12, 3, u), 0, 0], tete: [lerp(10, 0, u), 0, 0] }; };
const MANGENT = (s, dt = 0) => ({ jeu: { moi: A_TABLE({ mimes: [[0, { base: 'joie', jo: 1 }]], vers: 'mamie', poses: [[0, t => MANGE(1.1, 0, 'md')(t + dt)]] }), mamie: M_TABLE({ mimes: [[0, { base: 'joie', jo: .8 }]], vers: 'moi', poses: [[0, t => MANGE(1.1, 3.1, 'mg')(t + dt)]] }) },
  ombres: { moi: OA({ poses: [[0, t => MANGE(1.1, 0, 'md')(t + dt)]] }), mamie: OM({ poses: [[0, t => MANGE(1.1, 3.1, 'mg')(t + dt)]] }) }, objets: { f: ['fourchette', {}, { tenu: 'moi.d', rot: [-50, 90, 0], pos: [.05, .05, 0] }], f2: ['fourchette', {}, { tenu: 'mamie.g', rot: [-50, -90, 0], pos: [-.05, .05, 0] }] } });
/** barque de nuit ; tp = instant où le faisceau du phare passe */
const BARQUE = (s, tp = 99) => { const k = t => Math.exp(-(((t - tp - .75) / .62) ** 4)); return { decor: 'mer_nuit', amb: 'nuit', st: .8, lumiere: { centre: [0, 2.4, 0], rayon: 2.8, plus: { soleil: { c: '#ffe9b0', i: 0, d: [.06, .05, 1] }, hemi: { i: .5 }, envF: .26, face: { c: '#a9bcff', i: .5 } } }, lampes: [{ pos: [-.95, 1.25, .5], c: '#ffb45e', i: 1.6, d: 2.2 }],
  maj: (t, S0) => { S0.monde.lum.dir.intensity = 4.2 * k(t); S0.monde.lum.hemi.intensity = lerp(.5, .3, k(t)); }, etal: t => ({ expo: 1.12 - .12 * k(t) }),
  jeu: { oncle: { pos: [.05, .62, .12], rot: 0, ech: .92, poses: [[0, LARGE]], mimes: tp < 9 ? [[0, 'joie'], [tp + .55, 'choc'], [tp + 1.15, 'gene']] : [[0, 'joie']], regard: t => t > tp + .6 && t < tp + 1.15 ? [.5, .9] : [0, 0] } },
  ombres: { oncle: { pos: [-.2, 1.46, -.2], ech: 1.0, poses: [[0, PETIT]] } },
  objets: { b: ['barque', {}, { pos: [0, 0, 0], mouv: (t, T) => ({ rot: [0, 0, 1.2 * S(T, .22)], pos: [0, .02 * S(T, .3), 0] }) }], ph: ['phare', { a: t => tp < 9 ? lerp(10, -170, (t - tp + .25) / 1.9) : 150 - T0(t) * .4 }, { pos: [4.6, .2, -19], ech: 1.25 }], ln: ['lanterne', {}, { pos: [-.98, .62, .42] }], p: ['poisson', { l: .3 }, { fantome: true, tenu: '~oncle.g', pos: [0, -.24, 0], rot: [0, 0, -90], ech: 1.1 }] } }; };
const T0 = t => t * 78;

export default {
  titre: 'Les ombres ne savent pas mentir',
  persos: {
    moi, mamie, oncle,
    voisin: adulte({ taille: 1.04, peau: '#e9b48c', cheveux: { type: 'court', couleur: '#5a3a24' }, haut: { type: 'chemise', couleur: '#ffffff' }, bas: '#3d5a94', chaussures: '#8a5a3a', access: [['beret', { couleur: '#d8344a' }], ['moustache', { couleur: '#4a2f1d' }]], ombre: { access: [['beret', {}], 'langue'] } }),
    voisine: adulte({ taille: .95, carrure: 1.12, cils: true, peau: '#8f5b3c', cheveux: { type: 'afro', couleur: '#2a1814' }, haut: { type: 'robe', couleur: '#1fae9b', ceinture: '#ffd34d', col: '#fff3dc' }, bas: '#e8c9a8', chaussures: '#e8463c', access: [['boucles_oreilles', {}]], ombre: { access: ['langue'] } }),
    ado: adulte({ taille: .96, peau: '#f0b98d', cheveux: { type: 'houppe', couleur: '#2b2036' }, haut: { type: 'pull', couleur: '#c43c78' }, bas: '#3a4468', access: ['pull_affreux'] }),
    tata: adulte({ taille: .97, carrure: 1.06, cils: true, peau: '#f0b98d', cheveux: { type: 'boucles', couleur: '#8a3f2a' }, haut: { type: 'robe', couleur: '#f2a93b', ceinture: '#fff3dc', col: '#ffffff' }, bas: '#e8c9a8', chaussures: '#c43c78', access: [['collier', {}]] }),
    voleur: adulte({ taille: 1.0, peau: '#e6b088', sourcils: '#1d1a26', cheveux: { type: 'ras', couleur: '#2a2736' }, haut: { type: 'pull', motif: 'rayures', couleur: '#ffffff', second: '#2a2736', n: 6 }, bas: '#2a2736', chaussures: '#e8463c', access: ['loup', ['casquette', { couleur: '#2a2736' }]] }),
    maire: adulte({ carrure: 1.18, peau: '#e8b48c', cheveux: { type: 'chauve', couleur: '#f2efe8' }, haut: { type: 'costume', couleur: '#2b2f5a', dessous: '#ffffff', cravate: '#e8463c' }, bas: '#2b2f5a', access: ['echarpe_maire'], sansBouche: true }),
    dentiste: adulte({ taille: 1.02, cils: true, peau: '#c98956', cheveux: { type: 'queue', couleur: '#2b1a12', elastique: '#ff8aa0' }, haut: { type: 'blouse', couleur: '#ffffff', dessous: '#7fd0c4' }, bas: '#7fd0c4', access: ['masque_soin'] }),
    lui: adulte({ taille: .98, peau: '#f3c6a0', cheveux: { type: 'houppe', couleur: '#6b4226' }, haut: { type: 'pull', couleur: '#ffcf4a' }, bas: '#5a6ea8', access: [['lunettes', { couleur: '#2b2430' }]], ombre: { access: [['profil', { bisou: true }]] } }),
    elle: adulte({ taille: .94, cils: true, peau: '#a86a44', cheveux: { type: 'couettes', couleur: '#2a1814', elastique: '#ffd34d' }, haut: { type: 'robe', couleur: '#ff7d8f', ceinture: '#fff3dc', col: '#ffffff' }, bas: '#a86a44', chaussures: '#ffffff', ombre: { access: [['profil', { bisou: true }]] } }),
  },
  plans: {
    // ------------------------------------------------ la règle
    ville: s => ({ decor: 'mur_rue', lumiere: projete(-.1, .1, { i: 4 }), st: .8, cam: { de: [0, 1.75, 8.2], vers: [0, 1.95, 0], de2: [0, 1.85, 7.5], vers2: [0, 2.08, 0], fov: 34, ouv: 0 }, ...VOISINS(s) }),
    mentir: s => ({ decor: 'mur_rue', lumiere: projete(-.1, .1, { i: 4 }), st: .66, cam: { de: [0, 2.5, 5.6], vers: [0, 2.78, 0], de2: [0, 2.5, 5.2], vers2: [0, 2.84, 0], fov: 34, ouv: 0, coup: .1 }, ...VOISINS(s, s.i ? 1.52 : 0) }),
    pull: s => ({ decor: 'salon_nu', lumiere: projete(-.3, .1, { c: '#ffe9c6', i: 3.7 }), st: .8, cam: { de: [.1, 1.6, 6.6], vers: [.08, 1.72, 0], de2: [.1, 1.6, 6.2], vers2: [.06, 1.72, 0], fov: 34, ouv: 0 },
      jeu: { ado: { pos: [-.42, 0, .5], rot: 10, poses: [[0, POUCES]], mimes: [[0, { base: 'joie', sue: .8 }]], regard: () => [.3, 0] }, tata: { pos: [.62, 0, .35], rot: -30, vers: 'ado', versF: .5, poses: [[0, 'joues']], mimes: [[0, 'joie']] } },
      ombres: { ado: { pos: [-.12, .5, -.72], rot: 0, ech: 1.36, poses: [[0, POUCES]] }, tata: { pos: [.85, .2, -.8], rot: -30, ech: 1.2, vers: null, poses: [[0, 'joues']] } } }),
    evanouie: s => ({ decor: 'salon_nu', lumiere: projete(-.5, .1, { c: '#ffe9c6', i: 3.8 }), st: .8, cam: { de: [.1, 1.5, 6.0], vers: [.05, 1.62, 0], fov: 34, ouv: 0, secousse: [[1.12, .06]] },
      jeu: { ado: { pos: [-.44, 0, .5], rot: 10, poses: [[0, POUCES]], mimes: [[0, { base: 'joie', sue: .8 }], [1.2, { base: 'gene', bo: 0, bl: .24, bc: 1 }]], regard: t => t > 1.05 ? [.9, 0] : [.3, 0] } },
      ombres: { ado: { pos: [.3, 0, -.72], rot: 0, ech: 1.3, poses: [[0, { ...POUCES }], [.12, t => { const u = borne((t - .62) / .5), a = 86 * u ** 3 - (t > 1.12 ? 9 * Math.abs(Math.sin((t - 1.12) * 10)) * Math.exp(-(t - 1.12) * 6) : 0), v = lisse(t, .15, .45) * (1 - u); return { corps: [0, 0, -a + 7 * S(t, 1.7) * v], bg: [0, 20 + 50 * u, 0, 4], bd: [0, 128 - 60 * u, 0, 118 * (1 - u)], tete: [0, 0, 10 - 16 * u], y: .02 }; }, .2]] } } }),
    peche: s => ({ decor: 'cabane', st: .8, lumiere: projete(.28, .12, { c: '#fff0d2', i: 3.9 }), cam: { de: [.1, 1.6, 6.6], vers: [0, 1.75, 0], de2: [.1, 1.6, 6.2], vers2: [0, 1.78, 0], fov: 34, ouv: 0 },
      jeu: { oncle: { pos: [.1, 0, .5], rot: -4, poses: [[0, 'fier']], mimes: [[0, 'joie']] } }, ombres: { oncle: { pos: [.1, .45, -.72], ech: 1.36, poses: [[0, 'fier']] } }, objets: { canne: ['canne_peche', {}, { pos: [1.0, 0, .1], rot: [0, 0, -7] }] } }),
    geste: s => ({ decor: 'cabane', st: .8, lumiere: projete(.28, .12, { c: '#fff0d2', i: 3.9 }), cam: { de: [.05, 1.7, 5.4], vers: [0, 1.95, 0], fov: 34, ouv: 0, coup: .1 },
      jeu: { oncle: { pos: [-.2, 0, .5], rot: 4, poses: [[0, 'fier'], [.05, LARGE]], mimes: [[0, 'joie']] } }, ombres: { oncle: { pos: [-.42, .62, -.72], ech: 1.26, poses: [[0, 'fier'], [.05, LARGE]] } }, objets: { canne: ['canne_peche', {}, { pos: [1.15, 0, .1], rot: [0, 0, -7] }] } }),
    sardine: s => ({ decor: 'cabane', st: .8, lumiere: projete(.28, .12, { c: '#fff0d2', i: 3.9 }), cam: { de: [0, 1.75, 6.0], vers: [0, 2.02, 0], de2: [.12, 1.95, 5.4], vers2: [.14, 2.22, 0], fov: 34, ouv: 0 },
      jeu: { oncle: { pos: [-.2, 0, .5], rot: 4, poses: [[0, LARGE]], mimes: [[0, 'joie'], [1.0, 'gene']], regard: t => t > 1 ? [.7, .7] : [0, 0] } }, ombres: { oncle: { pos: [-.42, .62, -.72], ech: 1.26, poses: [[0, LARGE], [.35, PETIT, .35]] } },
      objets: { canne: ['canne_peche', {}, { pos: [1.15, 0, .1], rot: [0, 0, -7] }], p: ['poisson', { l: .3 }, { fantome: true, tenu: '~oncle.g', pos: [.0, -.24, 0], mouv: t => ({ ech: Math.max(.001, 1.25 * elan((t - .62) / .2, 2)) }), rot: [0, 0, -90] }] } }),
    voleur: s => ({ decor: 'police', st: .8, cam: { de: [0, 1.6, 6.0], vers: [.1, 1.7, 0], de2: [0, 1.6, 5.6], vers2: [.1, 1.72, 0], fov: 34, ouv: 0 }, lumiere: projete(-.5, .14, { c: '#fff4dc', centre: [0, 1.5, -.4], i: 3.8 }),
      jeu: { voleur: { pos: [-.42, .12, .2], rot: 6, poses: [[0, MAIN_COEUR]], mimes: [[0, 'inquiet']], tete: NON(.1, 1.5, 17) } }, ombres: { voleur: { pos: [-.1, .12, -.5], ech: 1.18, rot: 0, tete: () => [0, 0, 0], poses: [[0, 'repos']] } } }),
    main: s => ({ decor: 'police', st: .8, cam: { de: [0, 1.6, 6.0], vers: [.1, 1.72, 0], de2: [.05, 1.7, 5.5], vers2: [.16, 1.86, 0], fov: 34, ouv: 0, coup: .08 }, lumiere: projete(-.5, .14, { c: '#fff4dc', centre: [0, 1.5, -.4], i: 3.8 }),
      jeu: { voleur: { pos: [-.42, .12, .2], rot: 6, poses: [[0, MAIN_COEUR]], mimes: [[0, 'inquiet'], [.85, 'peur']], tete: t => t < .8 ? NON(0, 1.5, 17)(t) : [0, 0, 0], regard: t => t > .85 ? [.9, .3] : [0, 0] } }, ombres: { voleur: { pos: [-.1, .12, -.5], ech: 1.18, rot: 0, tete: () => [0, 0, 0], poses: [[0, 'repos'], [.18, t => ({ bg: [0, 142 + 7 * S(t, 2.6), 0, 2], bd: [0, 6, 0, 4], y: saut(t % .5, .05, .13, .4), torse: [0, 0, -4] }), .16]] } } }),
    maire: s => ({ decor: 'noir', st: .8, cam: { de: [0, 1.75, 6.2], vers: [0, 1.75, 0], de2: [0, 1.75, 5.4], vers2: [0, 1.8, 0], fov: 34, ouv: 0 }, etal: { expo: 1.25 },
      jeu: { maire: { pos: [0, .46, 0], poses: [[0, 'parle']], mimes: [[0, 'joie']], cligne: false, tete: () => [0, 0, 0], vie: .3 } }, objets: { e: ['estrade', {}, { pos: [0, 0, 0] }], m: ['micro_pied', { h: 1.12 }, { pos: [.0, .46, .42] }], y: ['yeux', { k: 1, sourire: 1, clin: false, regard: t => [.5 * S(t, .7), 0] }, { pos: [0, 2.12, .345] }], ...PUBLIC } }),
    noir: s => ({ decor: 'noir', st: .8, cam: { de: [0, 2.05, 2.6], vers: [0, 2.0, 0], de2: [0, 2.05, 2.3], vers2: [0, 2.0, 0], fov: 34, ouv: 0 }, etal: { expo: .32, halo: .1 },
      jeu: { maire: { pos: [0, .46, 0], poses: [[0, 'repos']], mimes: [[0, 'joie']], cligne: false, vie: 0 } }, objets: { y: ['yeux', { k: 1, sourire: 1, clin: false, regard: t => t < .5 ? [-.9, 0] : t < 1.05 ? [.9, 0] : [0, 0] }, { pos: [0, 2.12, .345] }] } }),
    // ------------------------------------------------ chez le dentiste, au parc
    dentiste: s => ({ decor: 'dentiste', st: .8, cam: { de: [0, 1.6, 6.0], vers: [0, 1.6, 0], de2: [0, 1.6, 5.6], vers2: [0, 1.6, 0], fov: 34, ouv: 0 }, ...FAUTEUIL(s), ombres: { moi: { pos: [.5, .62, -.55], rot: -90, ech: 1.22, poses: [[0, ALLONGE]] }, dentiste: { pos: [-.7, .1, -.6], rot: 90, ech: 1.15, poses: [[0, OUTIL]] } } }),
    partie: s => { const v = s.e('vide', 1.5); return { decor: 'dentiste', st: .8, cam: { de: [0, 1.7, 5.7], vers: [0, 1.76, 0], fov: 34, ouv: 0, coup: .08 }, ...FAUTEUIL(s, [[0, 'fier_f'], [1.25, 'gene']]),
      ombres: { moi: { pos: null, rot: -90, ech: 1.22, mouv: t => { const u = borne((t - .42) / .95), k = lisse(t, .08, .4); return { pos: [.5 - 3.1 * u ** 1.5, lerp(.62, 1.02, k) + saut(t, .1, .14, .3), -.55], rot: -90 }; }, poses: [[0, ALLONGE], [.08, POSE_COURT, .2], [.38, 'court', .1]] }, dentiste: { pos: [-.7, .1, -.6], rot: 90, ech: 1.15, poses: [[0, OUTIL]] } } }; },
    banc: s => ({ decor: 'mur_parc', st: .8, cam: { de: [0, 1.7, 6.3], vers: [0, 1.72, 0], de2: [0, 1.7, 5.8], vers2: [0, 1.72, 0], fov: 34, ouv: 0 }, ...TIMIDES(s), ombres: { lui: { pos: [-.52, .62, -.55], rot: 10, ech: 1.22 }, elle: { pos: [.52, .62, -.55], rot: -10, ech: 1.24 } } }),
    bisou: s => ({ decor: 'mur_parc', st: .8, cam: { de: [0, 1.7, 5.7], vers: [0, 1.74, 0], de2: [0, 1.85, 5.0], vers2: [0, 2.0, 0], fov: 34, ouv: 0 }, ...TIMIDES(s), ombres: { lui: { pos: null, ech: 1.22, mouv: t => ({ pos: [lerp(-.52, -.665, lisse(t, .1, .6)), .62, -.55], rot: lerp(10, 90, lisse(t, 0, .35)) }), poses: [[0, GENE_ASSIS], [.15, PENCHE_BISOU, .45]] }, elle: { pos: null, ech: 1.24, mouv: t => ({ pos: [lerp(.52, .665, lisse(t, .1, .6)), .62, -.55], rot: -lerp(10, 90, lisse(t, 0, .35)) }), poses: [[0, GENE_ASSIS], [.15, PENCHE_BISOU, .45]] } },
      objets: { b: BANC, c: ['coeur_plein', { k: .56 }, { fantome: true, pos: [0, 2.82, -.55], mouv: t => ({ ech: Math.max(.001, elan((t - .62) / .22, 2.4)) * (1 + .06 * S(t, 2.4)) }) }] } }),
    // ------------------------------------------------ chez mamie
    mamie: s => CUISINE(s, { cam: { de: [-.12, 1.7, 6.1], vers: [-.12, 1.62, 0], de2: [-.12, 1.68, 5.6], vers2: [-.12, 1.6, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ rot: 30, mimes: [[0, 'joie']] }), mamie: { pos: [.0, 0, -.42], rot: -16, poses: [[0, t => ({ base: 'repos', bg: null, bd: null, md: [-.52, .4 + .03 * S(t, 2.4), .3], cd: [-1, -.2, 0], mg: [.3, .14, .16], torse: [2, 0, 3], tete: [2, 0, 7] })]], mimes: [[0, 'joie']] } }, objets: { plat: null, verre: null } }),
    assiette: s => CUISINE(s, { cam: { de: [.1, 1.7, 5.6], vers: [.05, 1.62, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ rot: 46, mimes: [[0, 'content'], [.5, 'surpris']], vers: 'plat', versF: .3 }), mamie: { pos: null, rot: -64, versF: .3, mouv: t => ({ pos: [lerp(1.5, .9, lisse(t, 0, .8)), 0, -.12], rot: -64 }), poses: [[0, t => ({ base: 'marche_porte', bg: null, bd: null, mg: [.3, .3, .46], md: [-.3, .3, .46] })], [.75, { base: 'penche', mg: [.3, .24, .56], md: [-.3, .24, .56], torse: [20, 0, 0] }, .3]], mimes: [[0, 'joie']], vers: 'moi' } }, objets: { plat: ['montagne', {}, { mouv: t => ({ pos: [lerp(.82, .05, lisse(t, 0, .95)) , lerp(.98, .752, lisse(t, .75, .98)), .02] }), pos: [0, 0, 0], ech: .92 }], verre: null } }),
    montagne: s => CUISINE(s, { px: 0, cam: { de: [1.55, 1.12, .55], vers: [-.5, 1.12, .0], de2: [1.4, 1.1, .5], vers2: [-.5, 1.14, 0], fov: 38, ouv: 9, foyer: 'moi' }, jeu: { moi: A_TABLE({ mimes: [[0, 'surpris']], vers: null, poses: [[0, { ...TABLE, tete: [2, 0, 0] }]] }) }, objets: { verre: null } }),
    eteint: s => CUISINE(s, { etats: ['on', 'off', t => lisse(t, .52, .56)], clics: [.52], tire: TIRE(.52), cam: CORDON, jeu: {}, objets: { m: MAIN_M(.52) } }),
    economies: s => CUISINE(s, { etats: ['off'], on: false, cam: { de: [0, 1.6, 5.2], vers: [0, 1.4, 0], de2: [0, 1.58, 4.9], vers2: [0, 1.38, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ mimes: [[0, 'neutre']], vers: 'mamie' }), mamie: M_TABLE({ mimes: [[0, 'doux']], vers: 'moi' }) } }),
    toi: s => CUISINE(s, { etats: ['off'], on: false, cam: { sur: 'moi', plan: 'gros', a: -38, e: 4, x: .5, c: .4, ouv: 8 }, jeu: { moi: A_TABLE({ mimes: [[0, { base: 'neutre', jo: .7 }]], vers: 'mamie', voix: s.voix('moi'), poses: [[0, { ...TABLE, md: [-.14, .4, .46] }]] }), mamie: M_TABLE() }, objets: { f: ['fourchette', {}, { tenu: 'moi.d', rot: [-40, 0, 10], pos: [0, .06, .08] }] } }),
    deja: s => CUISINE(s, { etats: ['off'], on: false, cam: { sur: 'mamie', plan: 'gros', a: 36, e: 3, x: .5, c: .4, ouv: 8 }, jeu: { mamie: M_TABLE({ mimes: [[0, 'content'], [s.d - .55, 'doux']], vers: 'moi', voix: s.voix('mamie'), poses: [[0, { ...TABLE, mg: [.1, .34, .36], md: [-.1, .34, .36] }]] }), moi: A_TABLE() }, objets: { verre: ['verre_eau', {}, { tenu: 'mamie.deux', pos: [0, .02, .06], ech: 1.2 }] } }),
    // ------------------------------------------------ l'orage
    orage: s => CUISINE(s, { dec: { devant: true }, etats: ['off'], on: false, sans: true, cam: { de: [0, 1.62, -.6], vers: [0, 1.72, 3.6], de2: [0, 1.62, -.2], vers2: [0, 1.74, 3.6], fov: 44, ouv: 0 }, jeu: {}, objets: { lampe: null, p: ['pluie', { zone: [4.6, 5, 1.2], n: 170 }, { pos: [0, -.3, 4.9] }], l: LUEUR(.9) } }),
    eclair: s => CUISINE(s, { dec: { devant: true }, etats: ['off'], on: false, sans: true, cam: { de: [0, 1.62, .4], vers: [0, 1.82, 3.6], fov: 44, ouv: 0, coup: .15 }, etal: t => ({ ...LUM.off.et, expo: 1.06 + 1.3 * Math.exp(-t * 7) * (t > .05 ? 1 : 0), flash: .55 * Math.exp(-Math.max(0, t - .05) * 11) * (t > .05 ? 1 : 0) }), jeu: {}, objets: { lampe: null, p: ['pluie', { zone: [4.6, 5, 1.2], n: 170 }, { pos: [0, -.3, 4.9] }], e: ['eclair_ciel', { t0: .05, d: .6 }, { pos: [-.2, 3.75, 6.6], rot: [0, 180, 0], ech: .72 }] } }),
    seconde: s => CUISINE(s, { ...ECLAIRE(0), cam: { de: [0, 1.66, 6.3], vers: [0, 1.62, 0], de2: [.06, 1.7, 5.6], vers2: [.08, 1.7, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ mimes: [[0, 'surpris']], vers: 'mamie', poses: [[0, TABLE], [.05, { ...TABLE, bg: null, torse: [-9, 0, 0] }, .14]] }), mamie: M_TABLE({ mimes: [[0, 'doux']], vers: 'moi' }) }, ombres: { moi: OA(), mamie: OM({ vers: null }) }, objets: { cadre: CADRE } }),
    ombre: s => CUISINE(s, { ...ECLAIRE(1), cam: { de: [.1, 1.72, 4.0], vers: [.42, 1.84, 0], de2: [.1, 1.76, 3.6], vers2: [.4, 1.88, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ mimes: [[0, 'surpris']] }), mamie: M_TABLE({ rot: -30, mimes: [[0, 'content']], regard: () => [-.7, 0] }) }, ombres: { moi: OA({ pos: [-1.05, AY * 1.2, -.55] }), mamie: OM({ pos: null, mouv: t => ({ pos: [lerp(.8, .68, lisse(t, 1.0, 2.0)), MY * 1.2, -.55], rot: -90 }), poses: [[0, TABLE], [1.1, { ...TABLE, torse: [10, 0, 0], tete: [8, 0, 0] }, .7]] }) }, objets: { cadre: CADRE, lampe: null } }),
    regarde: s => CUISINE(s, { ...ECLAIRE(2, s.d), cam: { de: [.02, 1.78, 3.5], vers: [.3, 1.84, 0], de2: [-.02, 1.78, 3.1], vers2: [.2, 1.84, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ mimes: [[0, 'surpris']] }), mamie: M_TABLE({ rot: -30, mimes: [[0, 'content']], regard: () => [-.7, 0] }) }, ombres: { moi: OA({ pos: [-1.05, AY * 1.2, -.55] }), mamie: OM({ pos: null, mouv: t => ({ pos: [lerp(.68, .56, lisse(t, .1, 1.0)), MY * 1.2, -.55], rot: -90 }), poses: [[0, { ...TABLE, torse: [10, 0, 0], tete: [8, 0, 0] }], [.15, t => ({ ...TABLE, torse: [15 + 1.5 * S(t, .5), 0, 0], tete: [7 + 2.5 * S(t, .5, 1), 0, 0] }), .7]] }) }, objets: { cadre: CADRE, lampe: null, lg: ['bout_langue', {}, { fantome: true, tenu: '~mamie.tete', droit: false, pos: [0, -.17, .36], rot: [12, 0, 0], mouv: t => ({ ech: [1, 1, Math.max(.001, lisse(t, .55, .8) * (.86 + .22 * S(t, 1.7)))] }) }] } }),
    compris: s => CUISINE(s, { etats: ['off'], on: false, sans: true, etal: { ...LUM.off.et, expo: 1.4 }, cam: { de: [-2.4, 2.55, -.32], vers: [-2.43, 1.0, -.8], de2: [-2.4, 2.3, -.36], vers2: [-2.43, 1.0, -.8], fov: 34, ouv: 0 }, jeu: {}, objets: { k: ['casserole_vide', {}, { pos: [-2.44, .97, -.8], rot: [0, 20, 0], ech: .84 }] } }),
    compris2: s => CUISINE(s, { etats: ['off'], on: false, cam: { sur: 'moi', plan: 'gros', a: -8, e: 2, x: .49, c: .42, ouv: 9, mouv: { av: .14 } }, jeu: { moi: A_TABLE({ mimes: [[0, { base: 'surpris', bo: .25 }], [.5, { base: 'triste', eau: 1, bc: -.35 }]], vers: 'mamie', cligne: false }), mamie: M_TABLE() } }),
    // ------------------------------------------------ le lendemain
    lendemain: s => CUISINE(s, { etats: ['on', 'off', t => lisse(t, 1.35, 1.39)], clics: [1.35], tire: TIRE(1.35), cam: { de: [.35, 1.35, 4.3], vers: [-.12, 1.72, 0], de2: [.3, 1.35, 4.0], vers2: [-.12, 1.76, 0], fov: 34, ouv: 0 },
      jeu: { moi: { pos: [-.44, .475, -.02], rot: 14, vers: t => [.0, 2.15, .5], versF: .8, poses: [[0, t => { const u = lisse(t, .45, 1.1), b = lisse(t, 1.15, 1.33) - lisse(t, 1.5, 1.8); return { base: 'repos', bd: null, bg: null, md: [-.36, .16, .1], mg: [lerp(.4, .62, u), lerp(.14, .98 - .1 * b, u), lerp(.14, .16, u)], y: .05 * u - .03 * b, torse: [2, 0, -8 * u] }; }]], mimes: [[0, 'concentre'], [1.4, 'malin']] }, mamie: M_TABLE({ mimes: [[0, 'doux'], [.9, 'surpris']], vers: 'moi' }) }, objets: { lampe: ['suspension', { on: true, clics: [1.35], tire: TIRE(1.35) }, { pos: [-.16, 2.5, .02] }] } }),
    pousse: s => CUISINE(s, { etats: ['off'], on: false, cam: { de: [0, 1.95, 4.3], vers: [0, 1.28, 0], de2: [.08, 1.95, 4.0], vers2: [.05, 1.26, 0], fov: 34, ouv: 0 }, jeu: { moi: A_TABLE({ rot: 46, vers: 'plat', versF: .3, mimes: [[0, 'neutre'], [.9, 'doux']], poses: [[0, t => ({ ...TABLE, mg: [.2, .2, lerp(.34, .56, lisse(t, .25, 1.1))], md: [-.2, .2, lerp(.34, .56, lisse(t, .25, 1.1))], torse: [lerp(4, 18, lisse(t, .25, 1.1)), 0, 0], tete: [-8, 0, 0] })]] }), mamie: M_TABLE({ rot: -46, mimes: [[0, 'content'], [.8, 'surpris']], vers: 'plat', versF: .35 }) }, objets: { plat: ['montagne', {}, { pos: [-.12, .752, .02], ech: .92, mouv: t => ({ pos: [lerp(-.12, .16, lisse(t, .25, 1.1)), .752, .02] }) }], verre: null } }),
    plusfaim: s => CUISINE(s, { etats: ['off'], on: false, px: .16, cam: { sur: 'moi', plan: 'gros', a: -34, e: 3, x: .5, c: .4, ouv: 8 }, jeu: { moi: A_TABLE({ mimes: [[0, 'content'], [s.d - .3, { base: 'content', eau: .7 }]], vers: 'mamie', voix: s.voix('moi') }), mamie: M_TABLE() } }),
    regard: s => CUISINE(s, { etats: ['off'], on: false, px: .16, cam: { sur: 'mamie', plan: 'gros', a: 34, e: 3, x: .5, c: .4, ouv: 8, mouv: { av: .06 } }, jeu: { mamie: M_TABLE({ mimes: [[0, 'surpris'], [.4, 'emu']], vers: t => t < .5 ? [.1, .9, 0] : [-.78, HY, 0] }), moi: A_TABLE({ mimes: [[0, 'content']] }) } }),
    rallume: s => CUISINE(s, { etats: ['off', 'on', t => lisse(t, .55, .59)], on: false, clics: [.55], tire: TIRE(.55), cam: CORDON, jeu: {}, objets: { m: MAIN_M(.55) } }),
    bouge: s => CUISINE(s, { px: .1, cam: { de: [0, 1.85, 6.2], vers: [0, 1.75, 0], fov: 34, ouv: 0 }, ...FACE(), ombres: { moi: OA(), mamie: OM() }, objets: { lampe: HAUTE } }),
    ombres: s => CUISINE(s, { px: .1, cam: { de: [0, 1.85, 6.2], vers: [0, 1.75, 0], de2: [0, 2.0, 4.9], vers2: [0, 1.98, 0], fov: 34, ouv: 0 }, ...FACE(1.9), objets: { lampe: HAUTE }, ombres: {
      moi: { pos: null, rot: 90, mouv: t => { const u = lisse(t, .3, 1.15); return { pos: [lerp(-.82, -.4, u), lerp(AY * 1.2, .52, u), -.55], rot: 90, ech: lerp(1.2, 1.26, u) }; }, poses: [[0, TABLE], [.25, { base: 'repos', bg: [70, 6, 0, 10], bd: [70, 6, 0, 10], torse: [6, 0, 0] }, .4], [.95, SERRE_A, .4]] },
      mamie: { pos: null, rot: -90, mouv: t => { const u = lisse(t, .35, 1.25); return { pos: [lerp(.82, .37, u), lerp(MY * 1.2, .44, u), -.55], rot: -90, ech: lerp(1.2, 1.24, u) }; }, poses: [[0, TABLE], [.3, { base: 'repos', bg: [64, 6, 0, 10], bd: [64, 6, 0, 10], torse: [6, 0, 0] }, .4], [1.0, SERRE_M, .5]] } } }),
    depuis: s => CUISINE(s, { px: 0, cam: { de: [0, 1.75, 4.6], vers: [0, 1.38, 0], fov: 34, ouv: 0, coup: .1 }, ...MANGENT(s) }),
    allumee: s => CUISINE(s, { px: 0, dec: { facade: true }, cam: { de: [0, 1.8, 7.0], vers: [0, 1.72, 0], de2: [0, 2.0, 10.2], vers2: [0, 1.95, 0], fov: 34, ouv: 0 }, ...MANGENT(s, .4) }),
    // ------------------------------------------------ la chute
    oncle2: s => ({ ...BARQUE(s), cam: { de: [.1, 1.9, 9.6], vers: [.05, 2.2, 0], de2: [.1, 1.95, 9.0], vers2: [.05, 2.2, 0], fov: 34, ouv: 0 } }),
    barque: s => ({ ...BARQUE(s), cam: { de: [.05, 2.05, 6.6], vers: [.05, 2.3, 0], fov: 34, ouv: 0 } }),
    fin: s => ({ ...BARQUE(s, .35), cam: { de: [.05, 2.05, 6.6], vers: [.05, 2.3, 0], de2: [.05, 2.25, 6.0], vers2: [.05, 2.55, 0], fov: 34, ouv: 0 } }),
  },
  sons: {
    ville: s => [['@rue'], ['impact', 0, .4], ...[.2, .52, .84, 1.16].map((u, i) => ['toc', u, i % 2 ? .3 : .38]), ['souffle', .3, .18]],
    mentir: s => [['@rue'], ...[.08, .4, .72].map((u, i) => ['toc', u, i % 2 ? .3 : .38]), ['boing', .42, .14]],
    pull: s => [['@piece'], ['tissu', .08, .4], ['pop', .36, .22]],
    evanouie: s => [['@piece'], ['souffle', .66, .4], ['chute', 1.12, .8]],
    peche: s => [['@mer'], ['mouette', .15, .28]],
    geste: s => [['@mer'], ['souffle', .02, .45]],
    sardine: s => [['@mer'], ['descend', .32, .2], ['pop', .66, .55, { f: 620 }], ['goutte', .86, .35]],
    voleur: s => [['@piece'], ['photo', .06, .35]],
    main: s => [['@piece'], ['souffle', .16, .3], ['pling', .3, .4]],
    maire: s => [['@nuit'], ['larsen', .04, .16, { d: .4 }]],
    noir: s => [['@nuit'], ['pop', .5, .3, { f: 300 }], ['pop', 1.05, .3, { f: 380 }]],
    dentiste: s => [['@piece'], ['roulette', .12, .2, { d: 1.3 }]],
    partie: s => [['@piece'], ['roulette', 0, .14, { d: .5 }], ['souffle', .4, .4], ...[.44, .57, .7, .83, .96, 1.09].map((u, i) => ['pas_carrelage', u, .5 - i * .05]), ['porte', 1.36, .42]],
    banc: s => [['@rue']],
    bisou: s => [['@rue'], ['bisou', .56, .75], ['pling', .68, .35], ['harpe', .66, .2]],
    mamie: s => [['@soir'], ['tissu', .2, .25]],
    assiette: s => [['@soir'], ['pas_carrelage', .06, .35], ['pas_carrelage', .4, .35], ['assiette', .97, .6]],
    montagne: s => [['@soir'], ['impact', .02, .42]],
    eteint: s => [['@soir'], ['clic_lampe', .47, .9]],
    economies: s => [['@nuit']],
    toi: s => [['@nuit'], ['assiette', .04, .16]],
    deja: s => [['@nuit'], ['gargouillis', s.d - .62, .42, { d: .7 }]],
    orage: s => [['@pluie'], ['tonnerre', .95, .4, { d: 2.4, pres: 0 }]],
    eclair: s => [['@pluie'], ['tonnerre', .05, .9]],
    seconde: s => [['@pluie']],
    ombre: s => [['@'], ['coeur', .25, .5], ['coeur', 1.2, .55]],
    regarde: s => [['@'], ['coeur', .1, .5], ['gargouillis', s.d - 1.05, .75, { d: .95 }]],
    compris: s => [['@pluie'], ['metal', .08, .3]],
    compris2: s => [['@pluie'], ['goutte', s.d - .55, .4]],
    lendemain: s => [['@soir'], ['pas_bois', .12, .35], ['tissu', .5, .3], ['clic_lampe', 1.3, .9]],
    pousse: s => [['@nuit'], ['tissu', .28, .35], ['assiette', 1.02, .4]],
    plusfaim: s => [['@nuit'], ['gargouillis', s.d - .34, .4, { d: .7 }]],
    regard: s => [['@nuit'], ['coeur', .55, .4]],
    rallume: s => [['@nuit'], ['clic_lampe', .5, .9]],
    bouge: s => [['@soir']],
    ombres: s => [['@soir'], ['souffle', .3, .18, { d: .9 }], ['harpe', 1.05, .3], ['coeur', 1.7, .45], ['coeur', 2.65, .45]],
    depuis: s => [['@soir'], ['assiette', .12, .4], ['assiette', .5, .3]],
    allumee: s => [['@nuit'], ['assiette', .35, .16], ['assiette', 1.25, .12]],
    oncle2: s => [['@mer'], ['corne', .02, .16, { d: 1.7 }]],
    barque: s => [['@mer'], ['goutte', .2, .25]],
    fin: s => [['@mer'], ['souffle', .3, .35, { d: .8 }], ['pling', .62, .35], ['boing', .92, .5], ['mouette', 1.55, .5]],
  },
};
