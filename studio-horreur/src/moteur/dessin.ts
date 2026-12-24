// Dessin 2D animé, plaqué sur la 3D : visage peint de Lou, visage de craie de Personne, écran du panneau, téléphone.
export type P2 = [number, number];
type C = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
export const hasard = (g: number) => { let a = (g * 2654435761) >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mel = (a: number, b: number, t: number) => a + (b - a) * t;
export const lisse = (a: number, b: number, x: number) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bezier = (a: P2, b: P2, c: P2, d: P2, n = 24): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as P2; });

/** Trait de plume : fin aux extrémités, plein au milieu. */
export function plume(x: C, pts: P2[], ep: number, coul: string, pointe = .2, sens = .5) {
  const n = pts.length, G: P2[] = [], D: P2[] = []; for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]), t = i / (n - 1), e = ep / 2 * (pointe + (1 - pointe) * Math.sin(Math.PI * Math.pow(t, sens < .5 ? .7 : sens > .5 ? 1.4 : 1))); G.push([pts[i][0] - Math.sin(a) * e, pts[i][1] + Math.cos(a) * e]); D.push([pts[i][0] + Math.sin(a) * e, pts[i][1] - Math.cos(a) * e]); }
  x.fillStyle = coul; x.beginPath(); G.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); D.reverse().forEach(p => x.lineTo(...p)); x.closePath(); x.fill();
}

let GR: OffscreenCanvas | null = null;
function grainCraie() { if (GR) return GR; GR = new OffscreenCanvas(512, 512); const x = GR.getContext('2d')!, r = hasard(5), im = x.createImageData(512, 512); const b = new Float32Array(130 * 130).map(() => r()); for (let i = 0; i < 512 * 512; i++) { const u = (i % 512) / 4, v = (i >> 9) / 4, a = u | 0, c = v | 0, f = u - a, g = v - c; const s = (b[c * 130 + a] * (1 - f) + b[c * 130 + a + 1] * f) * (1 - g) + (b[(c + 1) * 130 + a] * (1 - f) + b[(c + 1) * 130 + a + 1] * f) * g; const k = s * .55 + r() * .45; im.data[i * 4 + 3] = borne((k - .47) * 5.2) * 255; } x.putImageData(im, 0, 0); return GR; }

/** Trait de craie : tremblé, granuleux, redessiné à chaque graine. `part` dessine le trait progressivement. */
export function craie(x: C, pts: P2[], ep: number, graine: number, o: { a?: number; part?: number; coul?: string; trem?: number; double?: boolean } = {}) {
  const r = hasard(graine), n = pts.length, k = Math.max(0, Math.min(1, o.part ?? 1)); if (k <= 0) return; const tr = o.trem ?? ep * .35; const f1 = r() * 9, f2 = r() * 9;
  for (let pas = 0; pas < (o.double === false ? 1 : 2); pas++) { const dx = (r() - .5) * tr * 1.6 * pas, dy = (r() - .5) * tr * 1.6 * pas; x.strokeStyle = o.coul ?? '#eef2f8'; x.lineCap = 'round'; x.lineJoin = 'round'; x.globalAlpha = (o.a ?? 1) * (pas ? .5 : .95); const m = (n - 1) * k;
    for (let i = 0; i < m; i++) { const t = Math.min(1, m - i), p = pts[i], q = pts[i + 1] ?? p; const j = (u: number) => [Math.sin(u * .9 + f1) * tr * .5 + Math.sin(u * 2.3 + f2) * tr * .3 + dx, Math.cos(u * 1.1 + f2) * tr * .5 + Math.sin(u * 2.9 + f1) * tr * .3 + dy]; const [a, b] = j(i), [c, d] = j(i + 1); x.lineWidth = ep * (pas ? .55 : 1) * (.72 + .5 * r()); x.beginPath(); x.moveTo(p[0] + a, p[1] + b); x.lineTo(p[0] + (q[0] - p[0]) * t + c, p[1] + (q[1] - p[1]) * t + d); x.stroke(); } }
  x.globalAlpha = 1;
}
/** Ronge le dessin déjà posé avec le grain du tableau. */
export function effriter(x: C, l: number, h: number, graine: number, force = 1) { const r = hasard(graine), g = grainCraie(); x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = force; const dx = -r() * 256, dy = -r() * 256; for (let u = dx; u < l; u += 512) for (let v = dy; v < h; v += 512) x.drawImage(g, u, v); x.restore(); }

// ───────────────────────── LOU
export interface VisageLou { ouv: number; regard: P2; pupille?: number; sourcil?: number; peur?: number; bouche: number; large?: number; rond?: number; sourire?: number; joue?: number; louche?: number }
export function dessinerLou(x: C, v: VisageLou) {
  const S = 1024, K = 3200, X = (a: number) => 512 + a * K, Y = (b: number) => 512 - (b - .965) * K; x.clearRect(0, 0, S, S); const encre = '#1c1014';
  const tache = (a: number, b: number, r: number, c: string, al: number) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); x.globalAlpha = al; x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); x.globalAlpha = 1; };
  for (const s of [-1, 1]) { tache(X(s * .078), Y(.921), 118, '#e2705a', .34 * (v.joue ?? 1)); tache(X(s * .052), Y(.944), 92, '#8c5674', .26); }
  { const r = hasard(12); x.fillStyle = '#a8603f'; for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1; x.globalAlpha = .34 + .3 * r(); x.beginPath(); x.arc(X(s * (.028 + r() * .05)), Y(.918 + r() * .022), 3 + r() * 3.6, 0, 7); x.fill(); } x.globalAlpha = 1; }
  const peur = v.peur ?? 0;
  for (const s of [-1, 1]) {
    const cx = X(s * .0535), cy = Y(.973), w = 88, o = borne(v.ouv, 0, 1.25), h = 98 * o; const ex = s * w; // coin externe
    if (o > .08) {
      const haut = bezier([cx - ex, cy + 10], [cx - ex * .72, cy - h * 1.02], [cx + ex * .62, cy - h * 1.10], [cx + ex, cy - 4], 26), bas = bezier([cx + ex, cy - 4], [cx + ex * .66, cy + 64 * Math.min(1, o + .25)], [cx - ex * .60, cy + 62 * Math.min(1, o + .25)], [cx - ex, cy + 10], 26);
      x.save(); x.beginPath(); haut.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); bas.forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = '#f6efe4'; x.fill(); x.clip();
      const gx = cx + v.regard[0] * 34 - s * (v.louche ?? 0) * 10, gy = cy - 6 - v.regard[1] * 30, R = 58, p = (v.pupille ?? .5); const g = x.createRadialGradient(gx, gy + 14, 6, gx, gy, R); g.addColorStop(0, '#c98238'); g.addColorStop(.5, '#8c4f22'); g.addColorStop(.86, '#4e2611'); g.addColorStop(1, '#241009'); x.fillStyle = g; x.beginPath(); x.arc(gx, gy, R, 0, 7); x.fill();
      const r = hasard(3); x.lineWidth = 2.4; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, q = r(); x.strokeStyle = q < .5 ? 'rgba(255,190,110,.32)' : 'rgba(40,16,6,.34)'; x.beginPath(); x.moveTo(gx + Math.cos(a) * R * .42, gy + Math.sin(a) * R * .42); x.lineTo(gx + Math.cos(a) * R * (.72 + q * .2), gy + Math.sin(a) * R * (.72 + q * .2)); x.stroke(); }
      x.fillStyle = '#0c0607'; x.beginPath(); x.arc(gx, gy, mel(16, 38, p), 0, 7); x.fill(); x.fillStyle = 'rgba(255,205,120,.75)'; x.beginPath(); x.ellipse(gx + 10, gy + 34, 22, 8, -.25, 0, 7); x.fill();
      const om = x.createLinearGradient(0, cy - h * .95, 0, cy - h * .95 + 62); om.addColorStop(0, 'rgba(52,34,62,.62)'); om.addColorStop(1, 'rgba(52,34,62,0)'); x.fillStyle = om; x.fillRect(cx - 120, cy - h - 10, 240, 90);
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(gx - 20, gy - 24, 17, 20, .3, 0, 7); x.fill(); x.globalAlpha = .85; x.beginPath(); x.arc(gx + 24, gy + 12, 7, 0, 7); x.fill(); x.globalAlpha = 1; x.restore();
      plume(x, haut, 21, encre, .3, s > 0 ? .7 : .3); plume(x, bas, 6, '#5a3230', .1); for (const [u, l, q] of [[.80, 30, .95], [.90, 34, .6], [.985, 30, .25]] as const) { const p0 = haut[Math.round(26 * u)]; plume(x, bezier(p0, [p0[0] + s * l * .5, p0[1] - l * q * .4], [p0[0] + s * l * .8, p0[1] - l * q * .7], [p0[0] + s * l, p0[1] - l * q], 8), 9, encre, .15, .3); }
      plume(x, haut.slice(4, 23).map(([a, b]) => [a, b - 20 - 6 * o] as P2), 6, 'rgba(120,62,52,.75)', .1);
    } else { const f = bezier([cx - ex, cy + 14], [cx - ex * .5, cy + 44], [cx + ex * .5, cy + 44], [cx + ex, cy + 12], 20); plume(x, f, 16, encre, .3); for (const u of [.68, .82, .94]) { const p0 = f[Math.round(20 * u)]; plume(x, [p0, [p0[0] + s * 12, p0[1] + 13], [p0[0] + s * 20, p0[1] + 22]], 8, encre, .15); } plume(x, f.slice(4, 17).map(([a, b]) => [a, b - 46] as P2), 5, 'rgba(120,62,52,.6)', .1); }
    // sourcil : la peur relève l'intérieur
    const by = Y(1.018) - (v.sourcil ?? 0) * 34 - o * 6, dedans: P2 = [cx - s * 62, by + 14 - peur * 40], dehors: P2 = [cx + s * 78, by + 10 + peur * 16]; plume(x, bezier(dedans, [cx - s * 22, by - 16 - peur * 16], [cx + s * 34, by - 20], dehors, 20), 22, '#3b2116', .28, s > 0 ? .3 : .7);
  }
  // nez : deux touches
  plume(x, bezier([X(-.012), Y(.930)], [X(-.007), Y(.9235)], [X(.007), Y(.9235)], [X(.012), Y(.930)], 14), 7, 'rgba(140,64,52,.85)', .2); x.fillStyle = 'rgba(255,240,225,.55)'; x.beginPath(); x.ellipse(X(.0025), Y(.944), 9, 6, 0, 0, 7); x.fill();
  // bouche
  const o = borne(v.bouche), rond = v.rond ?? 0, lg = mel(74, 104, v.large ?? .4) * (1 - rond * .48), so = v.sourire ?? 0, my = Y(.8915), h = o * mel(74, 88, rond); const L: P2 = [512 - lg, my - so * 20], R: P2 = [512 + lg, my - so * 20];
  if (o < .06) { plume(x, bezier(L, [512 - lg * .45, my + so * 16 - 4], [512 + lg * .45, my + so * 16 - 4], R, 24), 10, '#5a201f', .25); plume(x, bezier([512 - 34, my + 34], [512 - 12, my + 41], [512 + 12, my + 41], [512 + 34, my + 34], 10), 6, 'rgba(160,80,66,.5)', .1); }
  else { const haut = bezier(L, [512 - lg * .55, my - 15 - h * .22 - rond * 14], [512 + lg * .55, my - 15 - h * .22 - rond * 14], R, 22), bas = bezier(R, [512 + lg * .72, my + h * 1.12 + 6], [512 - lg * .72, my + h * 1.12 + 6], L, 22); x.save(); x.beginPath(); haut.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); bas.forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = '#3a0d12'; x.fill(); x.clip(); x.fillStyle = '#c4545a'; x.beginPath(); x.ellipse(512, my + h * .98, lg * .66, h * .46, 0, 0, 7); x.fill();
    // dents de lait, une manquante
    if (rond < .7) { x.fillStyle = '#f4ecdc'; const dy = my - 16 - h * .20; for (const [u, l] of [[-3, 24], [-2, 27], [-1, 30], [1, 27], [2, 24]] as const) { x.beginPath(); (x as any).roundRect(512 + u * 28 - 13.5, dy - 14, l, 26 + h * .10, 7); x.fill(); } } x.restore(); plume(x, haut, 12, '#5a201f', .3); plume(x, bas, 9, '#6d2a28', .25); }
}

// ───────────────────────── PERSONNE
export interface VisageCraie { trace: number; bouche: number; sourire?: number; yeux?: number; regard?: P2; im: number; efface?: number; fureur?: number }
/** im : numéro d'image à 8 i/s. Tout est retracé à chaque fois : le dessin n'est jamais deux fois le même. */
export function dessinerCraie(x: C, v: VisageCraie) {
  const S = 1024; x.clearRect(0, 0, S, S); const g = v.im * 131 + 7, r = hasard(g), T = (a: number, b: number) => borne((v.trace - a) / (b - a)); const rg = v.regard ?? [0, 0], fu = v.fureur ?? 0;
  // traces d'anciens visages, mal effacées
  for (let i = 0; i < 5; i++) { const q = hasard(i * 77 + 3), a = 512 + (q() - .5) * 420, b = 380 + (q() - .5) * 420, l = 80 + q() * 150; craie(x, bezier([a - l, b], [a - l * .3, b - 40 * q()], [a + l * .3, b + 40 * q()], [a + l, b + 20], 10), 26, i, { a: .045 * T(0, .1), double: false }); }
  const cercle = (cx: number, cy: number, rx: number, ry: number, tours: number, k: number): P2[] => { const n = Math.round(26 * tours), f = r() * 6.28, q = hasard(g + k); return Array.from({ length: n + 1 }, (_, i) => { const a = f + i / 26 * 6.283, d = 1 + (q() - .5) * .10 + Math.sin(i * .37) * .05; return [cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d] as P2; }); };
  const yx = 158, yy = 420, R = 62 + 20 * (v.yeux ?? 0);
  for (const [k, s, a, b] of [[1, -1, .0, .34], [2, 1, .28, .62]] as const) { const p = T(a, b); craie(x, cercle(512 + s * yx, yy, R, R * (1.16 + .2 * (v.yeux ?? 0)), 2.15, k), 15, g + k, { part: p }); if (p >= 1) { const q = hasard(g + 40 + k); for (let i = 0; i < 3; i++) craie(x, cercle(512 + s * yx + rg[0] * 24, yy - rg[1] * 24, 12 + 5 * i, 14 + 5 * i, 1.1, k * 9 + i), 13, g + i + k * 5, { a: .95 }); if (q() < .5 + fu) craie(x, bezier([512 + s * yx - 60, yy - 112 + fu * s * -30], [512 + s * yx - 20, yy - 128], [512 + s * yx + 20, yy - 128], [512 + s * yx + 60, yy - 112 + fu * s * 30], 10), 10, g + 70 + k, { a: .55 }); } }
  // la bouche : une ligne d'enfant qui s'ouvre quand il parle
  const p = T(.60, 1), o = borne(v.bouche), my = 690, w = 178, so = (v.sourire ?? .5) * 74, h = o * 96; const haut = bezier([512 - w, my - so * .55], [512 - w * .5, my + so * .52 - h * .30], [512 + w * .5, my + so * .52 - h * .30], [512 + w, my - so * .55], 30), bas = bezier([512 - w, my - so * .55], [512 - w * .5, my + so * .9 + h * 1.25], [512 + w * .5, my + so * .9 + h * 1.25], [512 + w, my - so * .55], 30);
  craie(x, haut, 15, g + 11, { part: p }); if (p >= 1 && o > .04) craie(x, bas, 14, g + 12, {}); if (p >= 1) for (let i = 1; i < 9; i++) { const t = i / 9, a = haut[Math.round(t * 30)], b = o > .04 ? bas[Math.round(t * 30)] : ([a[0], a[1] + 1] as P2), d = 20 + 10 * r(); craie(x, [[a[0], a[1] - (o > .04 ? 0 : d * .7)], [a[0] + (r() - .5) * 8, (a[1] + b[1]) / 2], [b[0], b[1] + (o > .04 ? 0 : d * .7)]], 9, g + 20 + i, { a: .85, double: false }); }
  effriter(x, S, S, g + 90, .8);
  // poussière qui tombe du trait
  x.fillStyle = '#e8edf6'; for (let i = 0; i < 46; i++) { const a = 512 + (r() - .5) * 520, b = 380 + r() * 560; x.globalAlpha = .5 * r() * T(0, .2); x.fillRect(a, b, 2 + r() * 4, 2 + r() * 4); } x.globalAlpha = 1;
  if (v.efface) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = v.efface; x.fillRect(0, 0, S, S); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
}
