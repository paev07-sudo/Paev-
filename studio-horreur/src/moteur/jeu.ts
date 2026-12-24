// Le jeu : tout ce qui rend un plan vivant sans qu'on le remarque. Tout est fonction du temps, rien n'est mémorisé.
import * as THREE from 'three';
import { borne, hasard, lisse, mel } from './dessin';
import type { V3 } from './moteur';

/** Coordonnées du plan (largeur, profondeur, hauteur) vers three.js. */
export const p3 = (x: number, y: number, z: number): V3 => [x, z, -y];
export const versB = (p: V3): V3 => [p[0], -p[2], p[1]];
/** Bruit lisse à une dimension, entre -1 et 1. */
export const onde = (t: number, g = 0) => { const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f), h = (n: number) => hasard(n * 7 + g * 1013 + 3)() * 2 - 1; return h(i) + (h(i + 1) - h(i)) * s; };
export const doux = (a: number, b: number, t: number) => lisse(a, b, t);
export const freine = (a: number, b: number, t: number) => 1 - (1 - borne((t - a) / (b - a))) ** 3;
export const accelere = (a: number, b: number, t: number) => borne((t - a) / (b - a)) ** 3;
/** Arrive, dépasse, revient. */
export const elan = (a: number, b: number, t: number, k = 1.7) => { const x = borne((t - a) / (b - a)) - 1; return x <= -1 ? 0 : 1 + (k + 1) * x ** 3 + k * x * x; };
/** Animation à la main : tient chaque pose 1/f seconde. */
export const saccade = (t: number, f: number) => Math.floor(t * f + 1e-6) / f;
export const mel3 = (a: V3, b: V3, t: number): V3 => [mel(a[0], b[0], t), mel(a[1], b[1], t), mel(a[2], b[2], t)];
/** Suite de repères [temps, valeur] adoucis. */
export function cles<T extends number | V3>(t: number, k: [number, T][], e: (a: number, b: number, t: number) => number = doux): T { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const u = e(k[i - 1][0], k[i][0], t), a = k[i - 1][1], b = k[i][1]; return (typeof a === 'number' ? mel(a, b as number, u) : mel3(a as V3, b as V3, u)) as T; } return k[k.length - 1][1]; }

/** Paupières : une ouverture de 0 à 1, battement toutes les 2 à 4 secondes. */
export function paupieres(t: number, g = 0, forces: number[] = []) { let o = 1; const bat = (c: number) => { const d = t - c; if (d > -.05 && d < .20) o = Math.min(o, d < .03 ? 1 - lisse(-.05, .03, d) : lisse(.05, .20, d)); }; let c = .6 + hasard(g * 31 + 1)() * 2; for (let i = 0; c < t + 1 && i < 60; i++) { bat(c); c += 1.7 + hasard(g * 31 + i * 5 + 2)() * 2.6; } forces.forEach(bat); return o; }
export const respire = (t: number, f = .28, g = 0) => Math.sin(t * Math.PI * 2 * f + g) * .5 + .5;
/** Caméra tenue par quelqu'un : respiration, micro-corrections, jamais de tremblement mécanique. */
export function epaule(oeil: V3, cible: V3, t: number, force = 1, g = 0): { oeil: V3; cible: V3; roulis: number } {
  const n = (k: number, f: number) => onde(t * f + k * 17, g + k) * .7 + onde(t * f * 2.3 + k * 5, g + k + 9) * .3, r = Math.sin(t * 1.7 + g) * .5; const a = .010 * force, d = Math.hypot(cible[0] - oeil[0], cible[1] - oeil[1], cible[2] - oeil[2]) * .011 * force;
  return { oeil: [oeil[0] + n(1, .8) * a, oeil[1] + (n(2, .7) + r) * a, oeil[2] + n(3, .6) * a], cible: [cible[0] + n(4, .9) * d, cible[1] + (n(5, .8) + r * .5) * d, cible[2] + n(6, .9) * d], roulis: n(7, .5) * .009 * force };
}
/** Secousse qui s'éteint, déclenchée à l'instant c. */
export const choc = (t: number, c: number, force = 1, duree = .35) => { const d = t - c; return d < 0 || d > duree ? 0 : Math.sin(d * 70) * (1 - d / duree) ** 2 * force; };
/** Matrice monde de l'œil, pour attacher des objets à la caméra (x droite, y haut, -z devant). */
export function repereOeil(oeil: V3, cible: V3, roulis = 0) { const o = new THREE.Vector3(...oeil), m = new THREE.Matrix4().lookAt(o, new THREE.Vector3(...cible), new THREE.Vector3(0, 1, 0)); if (roulis) m.multiply(new THREE.Matrix4().makeRotationZ(roulis)); return m.setPosition(o); }

export interface Ligne { id: string; plan: string; qui: string; nom: string; couleur: string; texte: string; morphe?: string | null; voix_off: boolean; effet?: string | null; debut: number; fin: number; mots: [string, number, number][]; bouche: number[]; rond: number[] }
export interface Plan { id: string; titre: string; lieu: string; debut: number; fin: number; reperes: Record<string, number>; ambiances: string[] }
/** L'état du monde, calculé par l'arbre narratif : l'image le lit, elle ne l'invente jamais. */
export interface Etat { heure: string; porte: string; compteur: number | string; taille_personne: number; occupants: string[]; lumiere: string; reseau: boolean | string; [k: string]: unknown }
export interface Montage { etat: { debut: Etat; fin: Etat }; histoire: string; id: string; titre: string; histoire_titre: string; ips: number; images: number; duree: number; rappel: null | { cle: string; texte: string }; choix: null | { question: string; voix?: string; options: { cle: string; texte: string; vers: string }[] }; plans: Plan[]; lignes: Ligne[] }
/** L'heure qu'il est dans la maison à l'instant t : de l'heure de départ à l'heure de fin de l'épisode. */
export function heureA(M: Montage, t: number) { const m = (h: string) => { const [a, b] = h.split(':').map(Number); return a * 60 + b + (a < 12 ? 1440 : 0); }, a = m(M.etat.debut.heure), b = m(M.etat.fin.heure), v = Math.floor(a + (b - a) * Math.min(1, t / M.duree) + 1e-6) % 1440; return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; }
/** Forme de la bouche à l'instant t pour une réplique. */
export function levres(M: Montage, id: string, t: number) { const l = M.lignes.find(x => x.id === id)!; const u = (t - l.debut) * M.ips; if (u < -1 || u > l.bouche.length) return { bouche: 0, rond: 0, parle: false }; const i = Math.floor(u), f = u - i, v = (a: number[]) => mel(a[i] ?? 0, a[i + 1] ?? 0, f); return { bouche: v(l.bouche), rond: v(l.rond), parle: true }; }
