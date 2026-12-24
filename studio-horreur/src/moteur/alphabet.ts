// Une écriture d'enfant à la craie : chaque lettre est une suite de gestes, donc elle peut s'écrire sous nos yeux.
// Grille : hauteur 10, y vers le haut. « ~ » = courbe lissée.
import { craie, hasard, P2 } from './dessin';

const O = '~4.2,10 1,8.5 .1,5 1.2,1.4 4.2,0 7.2,1.6 8.2,5 7.1,8.7 4,10 2.8,9.5', E = ['6.2,10 0,10 0,0 6.4,0', '0,5.2 5,5.3'];
export const L: Record<string, [number, ...string[]]> = {
  A: [8, '0,0 4,10 8,0', '1.6,3.6 6.6,3.4'], B: [6.8, '0,0 0,10', '~0,10 5,9.5 5.5,7.3 4,5.5 0,5.2', '~0,5.2 5.4,4.9 6.8,2.6 5,.3 0,0'], C: [7.6, '~7.4,8.3 5,10 1.6,8.8 .2,5 1.6,1.2 5,0 7.6,1.9'], D: [7.4, '0,0 0,10', '~0,10 4.6,9.4 7.4,5 4.6,.6 0,0'],
  E: [6.4, ...E], F: [6.2, '6.2,10 0,10 0,0', '0,5.2 5,5.3'], G: [7.8, '~7.4,8.3 5,10 1.6,8.8 .2,5 1.6,1.2 5,0 7.4,1.6 7.5,4.4', '7.7,4.5 4.6,4.5'], H: [7, '0,10 0,0', '7,10 7,0', '0,5.1 7,5.1'], I: [.6, '.3,10 .3,0'], J: [4.6, '~4.4,10 4.5,2.6 3,0 .4,.8 0,2.4'], K: [6.8, '0,10 0,0', '6.4,10 .2,4.6 6.8,0'], L: [5.8, '0,10 0,0 5.8,0'],
  M: [9.2, '0,0 .8,10 4.6,3.4 8.4,10 9.2,0'], N: [6.8, '0,0 0,10 6.8,0 6.8,10'], O: [8.2, O], P: [6.4, '0,0 0,10', '~0,10 5,9.5 6.2,7.2 4.6,4.9 0,4.7'], Q: [8.4, O, '5,2.6 8.4,-.8'], R: [6.8, '0,0 0,10', '~0,10 5,9.5 6.1,7.2 4.6,4.9 0,4.7', '3,4.7 6.8,0'], S: [6.6, '~6.2,8.6 3.8,10 .8,8.8 .8,6.4 3.4,5.2 6.2,3.8 6.2,1.2 3.2,0 0,1.4'],
  T: [7.4, '0,10 7.4,10', '3.7,10 3.7,0'], U: [7.1, '~0,10 .1,3.4 1.6,.5 3.6,0 5.8,.6 7,3.4 7.1,10'], V: [7.6, '0,10 3.8,0 7.6,10'], W: [10, '0,10 2.4,0 5,7.4 7.6,0 10,10'], X: [7, '0,10 7,0', '7,10 0,0'], Y: [7.2, '0,10 3.6,5 7.2,10', '3.6,5 3.6,0'], Z: [7, '0,10 6.8,10 0,0 7,0'],
  0: [6.8, '~3.4,10 .8,8.4 .1,5 .9,1.5 3.4,0 6,1.6 6.7,5 5.9,8.6 3.2,10 2.4,9.6'], 1: [2.6, '0,7.8 2.4,10 2.4,0'], 2: [6.4, '~.2,8 2,9.9 4.8,9.6 6,7.4 4,4 0,0', '0,0 6.4,0'], 3: [6.2, '~.4,9 3,10 5.6,8.6 5.2,6.2 2.4,5.2', '~2.4,5.2 5.8,4.6 6.2,1.8 3.4,0 0,1.2'], 4: [6.4, '4.6,0 4.6,10 0,3 6.4,3'], 5: [6, '5.8,10 1,10 .6,5.6', '~.6,5.6 3.6,6.2 6,4.2 5.6,1.2 2.8,0 0,1'], 6: [6, '~5.4,9.6 1.8,7.4 .2,3.4 1.6,.4 4.4,.2 6,2.4 5,5 2.4,5.4 .4,3.6'], 7: [6.4, '0,10 6.4,10 2.4,0'], 8: [6, '~3,5.2 .6,7.4 3,10 5.6,7.6 3,5.2 .2,2.6 3,0 6,2.4 3,5.2'], 9: [6, '~5.6,6.4 3.4,4.6 .8,5.6 .2,8 2.4,10 5,9.4 5.8,6.4 4.6,2.4 1.6,0'],
  '-': [3.6, '0,4.6 3.6,4.8'], '?': [5.4, '~0,8 2,10 5,9.2 5.4,6.8 2.8,4.8 2.6,2.8', '2.6,.3 2.8,0'], '!': [.6, '.3,10 .3,3', '.3,.4 .4,0'], '.': [.6, '.3,.3 .4,0'], ':': [.6, '.3,6.6 .4,6.2', '.3,1.3 .4,.9'], '…': [4.6, '.3,.3 .4,0', '2.3,.3 2.4,0', '4.3,.3 4.4,0'], "'": [.8, '.7,10 .1,7.6'], ',': [.8, '.6,.6 0,-1.6'], ' ': [3.6], É: [6.4, ...E, '2.6,11.6 4.8,13.6'], È: [6.4, ...E, '2,13.6 4.2,11.6'], Ê: [6.4, ...E, '1.4,11.6 3.2,13.4 5,11.6'], À: [8, '0,0 4,10 8,0', '1.6,3.6 6.6,3.4', '3,13.6 5,11.6'], Ç: [7.6, '~7.4,8.3 5,10 1.6,8.8 .2,5 1.6,1.2 5,0 7.6,1.9', '~5,0 5.8,-1.4 4,-2.2'],
};

const lisser = (p: P2[]): P2[] => { const q: P2[] = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6, u = t * t, w = u * t; q.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w)) as P2); } } q.push(p[p.length - 1]); return q; };
const pas = (p: P2[], d: number): P2[] => { const q: P2[] = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)); for (let k = 1; k <= n; k++) q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return q; };
const long = (p: P2[]) => p.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - p[i][0], b[1] - p[i][1]), 0);

/** Gestes d'un texte, dans l'ordre d'écriture, en pixels. `forme` : hésitation propre à chaque lettre (fixe d'une image à l'autre). */
export function gestes(texte: string, x: number, y: number, h: number, o: { espace?: number; centre?: boolean; droite?: boolean; forme?: number } = {}) {
  const r = hasard((o.forme ?? 1) * 97 + 5), e = h / 10, S: P2[][] = []; let u = 0; const lettres = [...texte.toUpperCase()].map(c => { const l = L[c] ?? L['?'], x0 = u; u += (l[0] + (o.espace ?? 2.4)) * e; return [l, x0] as const; }); const largeur = u - (o.espace ?? 2.4) * e, dx = x - (o.centre ? largeur / 2 : o.droite ? largeur : 0);
  for (const [l, x0] of lettres) { const an = (r() - .5) * .07, dy = (r() - .5) * h * .05, ec = 1 + (r() - .5) * .07; for (const s of l.slice(1) as string[]) { const c = s[0] === '~'; let p = (c ? s.slice(1) : s).split(' ').map(q => q.split(',').map(Number) as P2); p = p.map(([a, b]) => [a + (r() - .5) * .35, b + (r() - .5) * .35]); if (c) p = lisser(p); S.push(pas(p.map(([a, b]) => [dx + x0 + (a * Math.cos(an) + b * Math.sin(an)) * e * ec, y - (b * Math.cos(an) - a * Math.sin(an)) * e * ec + dy] as P2), Math.max(4, h * .07))); } }
  return { S, largeur, x: dx };
}
/** Écrit à la craie. `part` de 0 à 1 : la main avance lettre après lettre. Rend la position du bout de craie. */
export function ecrire(x: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, texte: string, X: number, Y: number, h: number, graine: number, o: { part?: number; ep?: number; a?: number; coul?: string; espace?: number; centre?: boolean; droite?: boolean; forme?: number; trem?: number } = {}) {
  const { S, largeur } = gestes(texte, X, Y, h, o), tot = S.reduce((s, p) => s + long(p) + h * .12, 0); let reste = (o.part ?? 1) * tot, bout: P2 | null = null;
  S.forEach((p, i) => { const l = long(p); if (reste <= 0) return; const k = Math.min(1, reste / l); craie(x, p, o.ep ?? h * .095, graine * 31 + i, { part: k, a: o.a, coul: o.coul, trem: o.trem ?? h * .022 }); bout = p[Math.min(p.length - 1, Math.round((p.length - 1) * k))]; reste -= l + h * .12; });
  return { bout: bout as P2 | null, largeur };
}
