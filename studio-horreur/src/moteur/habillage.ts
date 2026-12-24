// L'habillage : compteur à la craie, sous-titres, titre d'épisode, rappel du choix, portes du choix final.
// Tout est dessiné dans la même matière que l'histoire. Repère fixe de 1080 x 1920, quelle que soit la taille de sortie.
import { ecrire, gestes } from './alphabet';
import { POLICE } from './accessoires';
import { bezier, borne, craie, hasard, lisse, mel, P2 } from './dessin';
import { elan, Ligne, Montage, onde } from './jeu';

type X2 = CanvasRenderingContext2D;
/** Zones que TikTok recouvre : haut 130, bas 480, droite 140, gauche 60. Rien d'important n'y entre. */
export const ZONE = { gauche: 60, droite: 940, haut: 130, bas: 1440, centre: 500 };
const ENCRE = '#070b16';
export interface EtatHUD { visible: number; batons: { pose: number; doute?: number }[] }

/** Le compteur : autant de bâtons que la maison compte d'occupants. */
export function compteur(x: X2, e: EtatHUD, t: number, im: number) {
  if (e.visible <= 0) return; x.save(); x.globalAlpha = 1; const X = ZONE.gauche + 10, Y = 190; const v = e.visible; x.shadowColor = 'rgba(3,6,14,.95)'; x.shadowBlur = 14;
  ecrire(x, 'DANS LA MAISON', X, Y, 25, im % 4 + 1, { a: .92 * v, ep: 4.6, espace: 2.7, forme: 2, trem: .7 });
  e.batons.forEach((b, i) => { if (b.pose <= 0) return; const d = b.doute ?? 0, dx = d * onde(t * 9, i) * 5, x0 = X + 12 + i * 36 + dx, y0 = Y + 24, pts: P2[] = Array.from({ length: 9 }, (_, k) => [x0 + (hasard(i * 9 + k)() - .5) * 5 + (i % 2 ? 3 : -2) * k / 8, y0 + k * 10.5] as P2); craie(x as any, pts, 11.5, im * 5 + i, { part: b.pose, a: v * (1 - d * .55 * (Math.sin(t * 15) * .5 + .5)), coul: d ? '#ffd9a0' : '#f2f5fa', trem: 2.4 + d * 3 }); });
  x.restore();
}

/** Coupe une réplique en groupes lisibles : à la ponctuation forte, ou quand la ligne devient trop longue. */
type Mot = [string, number, number];
/** Le « ? » reste collé à son mot : jamais seul à la ligne. */
const soudes = (l: Ligne): Mot[] => l.mots.reduce<Mot[]>((R, m) => { if (R.length && /^[?!:;»]+$/.test(m[0])) R[R.length - 1] = [R[R.length - 1][0] + '\u00a0' + m[0], R[R.length - 1][1], m[2]]; else R.push([...m] as Mot); return R; }, []);
function groupes(l: Ligne) { const mots = soudes(l); const G: [string, number, number][][] = []; let g: [string, number, number][] = [], n = 0; mots.forEach((m, i) => { const suite = mots.slice(i + 1).reduce((s, w) => s + w[0].length + 1, 0); g.push(m); n += m[0].length + 1; if (/[.?!…]$/.test(m[0]) && suite > 0 && n > 3 || (n >= 15 && /,$/.test(m[0]) && suite > 6) || (n >= 21 && suite > 7)) { G.push(g); g = []; n = 0; } }); if (g.length) G.push(g); return G; }
/** Deux lignes de longueurs proches plutôt qu'une longue et un mot orphelin. */
function lignes(W: { m: Mot; w: number }[], esp: number, maxi: number) { const tot = (a: typeof W) => a.reduce((s, q) => s + q.w, 0) + esp * (a.length - 1); if (tot(W) <= maxi) return [W]; let k = 1, e = 1e9; for (let i = 1; i < W.length; i++) { const v = Math.max(tot(W.slice(0, i)), tot(W.slice(i))); if (v < e) { e = v; k = i; } } return [W.slice(0, k), W.slice(k)]; }

export function sousTitres(x: X2, M: Montage, t: number, im: number) {
  const l = M.lignes.find(l => t >= l.debut - .02 && t < l.fin + .22 && !M.lignes.some(k => k !== l && k.debut > l.debut && t >= k.debut - .02)); if (!l) return; const G = groupes(l); let gi = 0; G.forEach((g, i) => { if (t >= g[0][1] - .06) gi = i; }); const g = G[gi];
  const T = 72, maxi = 800; x.save(); x.font = `800 ${T}px "${POLICE}", sans-serif`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.lineJoin = 'round'; const esp = x.measureText(' ').width * 1.05; const larg = (s: string) => x.measureText(s).width;
  const L = lignes(g.map(m => ({ m, w: larg(m[0]) })), esp, maxi);
  const y0 = 1352 - (L.length - 1) * 40;
  L.forEach((r, k) => { const tot = r.reduce((s, q) => s + q.w, 0) + esp * (r.length - 1); let a = ZONE.centre - tot / 2; const y = y0 + k * 84; for (const { m, w } of r) { const dit = t >= m[1] - .03, pop = dit ? elan(m[1] - .05, m[1] + .16, t, 2.4) : 1, s = dit ? mel(.86, 1, pop) : 1; x.save(); x.translate(a + w / 2, y - T * .34); x.scale(s, s); x.globalAlpha = dit ? 1 : .42; const morphe = l.morphe && m[0] === l.mots[l.mots.length - 1][0];
      x.shadowColor = 'rgba(2,4,10,.75)'; x.shadowBlur = 22; x.strokeStyle = ENCRE; x.lineWidth = 17; x.strokeText(m[0], -w / 2, T * .34); x.shadowBlur = 0; x.fillStyle = l.couleur; x.fillText(m[0], -w / 2, T * .34); x.globalAlpha = 1;
      if (morphe) { // conte → compte : la craie barre le « n » et écrit « mp »
        const k0 = m[1] + .30, av = larg('co'), wn = larg('n'), cx = -w / 2 + av + wn / 2; const p = borne((t - k0) / .14), q = borne((t - k0 - .16) / .30); if (p > 0) craie(x as any, [[cx - wn * .62, T * .06], [cx, -T * .02], [cx + wn * .62, -T * .12]].flatMap((u, i, A) => i ? Array.from({ length: 4 }, (_, j) => [mel(A[i - 1][0], u[0], (j + 1) / 4), mel(A[i - 1][1], u[1], (j + 1) / 4)] as P2) : [u as P2]), 11, im * 3 + 1, { part: p, coul: '#ffb45a' }); if (q > 0) { x.shadowColor = 'rgba(2,4,10,.95)'; x.shadowBlur = 16; ecrire(x, 'MP', cx, -T * .52, 56, im % 5 + 3, { centre: true, part: q, ep: 9.5, coul: '#ffb45a', forme: 6, trem: 1.6 }); } }
      x.restore(); a += w + esp; } }); x.restore();
}

/** Une porte tracée à la craie, qui s'allume. `p` : avancée du tracé, `feu` : lumière. */
function porte(x: X2, X: number, Y: number, L: number, H: number, o: { lettre: string; mot: string; teinte: string; p: number; feu: number; im: number; g: number }) {
  const [r, v, b] = [1, 3, 5].map(i => parseInt(o.teinte.slice(i, i + 2), 16)), c = (a: number) => `rgba(${r},${v},${b},${a})`; const seg = (a: P2, d: P2, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => [mel(a[0], d[0], i / n) + (hasard(o.g * 40 + i)() - .5) * 5, mel(a[1], d[1], i / n) + (hasard(o.g * 60 + i)() - .5) * 5]);
  x.save(); x.fillStyle = `rgba(5,9,20,${.58 * Math.min(1, o.p * 1.5)})`; x.fillRect(X, Y, L, H);
  if (o.feu > 0) { const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, c(.16 * o.feu)); g.addColorStop(.62, c(.42 * o.feu)); g.addColorStop(1, c(.74 * o.feu)); x.fillStyle = g; x.fillRect(X, Y, L, H); const h = x.createRadialGradient(X + L / 2, Y + H * .6, L * .2, X + L / 2, Y + H * .6, L * 1.15); h.addColorStop(0, c(.30 * o.feu)); h.addColorStop(1, c(0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = h; x.fillRect(X - L * .6, Y - H * .3, L * 2.2, H * 1.6); x.beginPath(); x.moveTo(X + 6, Y + H); x.lineTo(X + L - 6, Y + H); x.lineTo(X + L + 60, Y + H + 74); x.lineTo(X - 60, Y + H + 74); x.closePath(); const s = x.createLinearGradient(0, Y + H, 0, Y + H + 74); s.addColorStop(0, c(.5 * o.feu)); s.addColorStop(1, c(0)); x.fillStyle = s; x.fill(); x.globalCompositeOperation = 'source-over'; }
  const T: [P2[], number][] = [[seg([X, Y + H], [X + 3, Y]), 13], [seg([X - 10, Y - 2], [X + L + 9, Y + 4], 10), 13], [seg([X + L, Y - 8], [X + L - 2, Y + H]), 13], [seg([X - 26, Y + H + 2], [X + L + 28, Y + H], 10), 12], [seg([X + 38, Y + H - 44], [X + 40, Y + H - 178], 6), 6.5], [seg([X + 38, Y + H - 178], [X + L - 40, Y + H - 176], 8), 6.5], [seg([X + L - 40, Y + H - 178], [X + L - 38, Y + H - 44], 6), 6.5], [seg([X + 38, Y + H - 44], [X + L - 40, Y + H - 46], 8), 6.5]];
  T.forEach(([p, e], i) => craie(x as any, p, e, o.im * 11 + o.g * 50 + i, { part: borne(o.p * 5 - i * .55), a: i > 3 ? .7 : 1, trem: 3 })); const n = Array.from({ length: 15 }, (_, i) => [X + L - 42 + Math.cos(i * .48) * 13, Y + H * .56 + Math.sin(i * .48) * 13] as P2); craie(x as any, n, 7, o.im * 7 + o.g, { part: borne(o.p * 5 - 3.4), trem: 1.4 });
  const e = borne(o.p * 2.2 - 1.0); x.shadowColor = o.feu > .1 ? c(.95) : 'rgba(3,6,14,.9)'; x.shadowBlur = mel(10, 34, o.feu); ecrire(x, o.lettre, X + L / 2, Y + 104, 50, o.im + o.g * 3, { centre: true, part: e, ep: 6.5, a: .85, forme: o.g + 8, trem: 1.4 }); ecrire(x, o.mot, X + L / 2, Y + H * .46, 64, o.im + o.g * 9, { centre: true, part: e, ep: mel(9, 10.5, o.feu), espace: 2.3, forme: o.g + 3, trem: 2 }); x.restore();
}
/** Les deux portes. `feux` : lumière de chacune, `secousse` : quand la décision se referme. */
export function choix(x: X2, M: Montage, o: { p: number; feux: [number, number]; mots: [string, string]; im: number; secousse?: number; appel?: number }) { const L = 336, H = 540, Y = 672, k = o.secousse ?? 0; x.save(); x.translate(k * 9 * (hasard(o.im * 3)() - .5), k * 12 * (hasard(o.im * 5)() - .5)); [0, 1].forEach(i => porte(x, i ? 566 : 98, Y, L, H, { lettre: M.choix!.options[i].cle, mot: o.mots[i], teinte: i ? '#ffb45a' : '#8db8ff', p: borne(o.p * 1.25 - i * .25), feu: o.feux[i], im: o.im + i * 13, g: i + 1 })); if (o.appel) { x.shadowColor = 'rgba(3,6,14,.95)'; x.shadowBlur = 18; ecrire(x, 'CHOISIS UNE PORTE', ZONE.centre, 1366, 46, o.im % 6 + 2, { centre: true, part: o.appel, ep: 7, espace: 2.6, forme: 4, trem: 1.2 }); } x.restore(); }

/** « ÉPISODE 1 » sous le titre. */
export function numero(x: X2, texte: string, p: number, im: number) { if (p <= 0) return; x.save(); x.shadowColor = 'rgba(3,6,14,.8)'; x.shadowBlur = 12; ecrire(x, texte, ZONE.centre + 40, 262, 34, im % 5 + 1, { centre: true, part: p, ep: 5.4, a: .85, espace: 4, forme: 5, trem: .9 }); x.restore(); }
/** Rappel de la décision qui a mené ici, au début de chaque suite. Dessiné par Episode.tsx, aucun épisode n'a à y penser. */
export function rappel(x: X2, r: NonNullable<Montage['rappel']>, t: number, im: number) { const h = Math.min(52, 52 * 660 / gestes(r.texte, 0, 0, 52).largeur); const a = elan(.1, .45, t, 1.2) * (1 - lisse(1.9, 2.2, t)); if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(ZONE.centre, 400 - 30 * (1 - a)); x.fillStyle = 'rgba(5,9,20,.72)'; x.beginPath(); (x as any).roundRect(-370, -84, 740, 150, 16); x.fill(); ecrire(x, 'TU AS CHOISI', 0, -34, 28, im % 4 + 1, { centre: true, ep: 4.8, a: .8 * a, forme: 7, trem: .8 }); ecrire(x, r.texte, 0, 40, h, im % 5 + 3, { centre: true, ep: h * .154, coul: r.cle === 'A' ? '#8db8ff' : '#ffb45a', forme: 9, trem: 1.4 }); x.restore(); }
export { bezier };
