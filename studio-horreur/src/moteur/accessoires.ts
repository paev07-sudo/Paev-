// Les objets qui racontent : panneau d'alarme, téléphone, veilleuse-lune, vitres où il neige, ciel où s'écrit le titre.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ecrire } from './alphabet';
import { bezier, borne, craie, effriter, hasard, lisse, P2, plume } from './dessin';
import { Moteur } from './moteur';

export type X2 = CanvasRenderingContext2D;
export function toile(l: number, h: number) { const c = document.createElement('canvas'); c.width = l; c.height = h; const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; return { x: c.getContext('2d')!, t, l, h }; }
export const POLICE = 'Bricolage Grotesque';
const txt = (x: X2, s: string, a: number, b: number, t: number, c: string, al: CanvasTextAlign = 'left', esp = 0) => { x.font = `800 ${t}px "${POLICE}", sans-serif`; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'alphabetic'; (x as any).letterSpacing = esp + 'px'; x.fillText(s, a, b); (x as any).letterSpacing = '0px'; };
const rr = (x: X2, a: number, b: number, l: number, h: number, r: number) => { x.beginPath(); (x as any).roundRect(a, b, l, h, r); };

// ───────────────────────── le panneau (630 x 870)
export interface EtatPanneau { mode: 'compte' | 'liste'; nombre: number; ancien?: number; depuis?: number; ligne3?: number; rature?: number; im: number; heure?: string; porte?: string }
const PORTES: Record<string, string> = { fermee: 'PORTES FERMÉES', verrouillee: 'PORTES VERROUILLÉES', ouverte: 'PORTE OUVERTE' };
export function dessinerPanneau(x: X2, e: EtatPanneau) {
  const L = 630, H = 870, C = '#8ff3ec', F = '#2f7f80', dep = e.depuis ?? 9; x.fillStyle = '#051416'; x.fillRect(0, 0, L, H); const g = x.createRadialGradient(L / 2, H * .46, 20, L / 2, H * .46, 560); g.addColorStop(0, 'rgba(60,170,168,.26)'); g.addColorStop(1, 'rgba(60,170,168,0)'); x.fillStyle = g; x.fillRect(0, 0, L, H);
  txt(x, 'MAISON', 44, 78, 34, F, 'left', 3); txt(x, e.heure ?? '--:--', L - 44, 78, 34, F, 'right', 2); x.fillStyle = F; x.globalAlpha = .5; x.fillRect(44, 100, L - 88, 4); x.globalAlpha = 1;
  if (e.mode === 'compte') {
    const saut = dep >= 0 && dep < .10, casse = dep >= 0 && dep < .42; const r = hasard(Math.floor(dep * 30) + 9);
    if (saut) { x.fillStyle = C; x.fillRect(0, 108, L, 560); }
    const n = String(dep < 0 ? e.ancien ?? e.nombre : e.nombre), c = saut ? '#051416' : dep >= 0 && dep < 9 ? '#ffd08a' : C; x.save(); x.shadowColor = c; x.shadowBlur = saut ? 0 : 46;
    if (casse) for (let i = 0; i < 9; i++) { const y0 = 120 + i * 62, dx = (r() - .5) * 90 * (1 - dep / .42); x.save(); x.beginPath(); x.rect(0, y0, L, 62); x.clip(); txt(x, n, L / 2 + dx, 566, 560, c, 'center'); x.restore(); } else txt(x, n, L / 2, 566, 560, c, 'center'); x.restore();
    txt(x, 'OCCUPANTS', L / 2, 696, 62, saut ? C : c, 'center', 7); x.fillStyle = '#0d3335'; rr(x, 44, 752, L - 88, 74, 18); x.fill(); txt(x, PORTES[e.porte ?? 'fermee'] ?? '', L / 2, 802, 32, '#6fd0cc', 'center', 2);
  } else {
    txt(x, 'OCCUPANTS', 44, 186, 54, C, 'left', 4); txt(x, '3', L - 44, 186, 62, '#ffd08a', 'right');
    ['LOU', 'INVITÉ'].forEach((n, i) => { const y = 236 + i * 172; x.fillStyle = '#0b2b2d'; rr(x, 34, y, L - 68, 148, 22); x.fill(); x.fillStyle = C; x.beginPath(); x.arc(108, y + 58, 24, 0, 7); x.fill(); x.beginPath(); x.ellipse(108, y + 122, 42, 32, 0, Math.PI, 0); x.fill(); txt(x, n, 178, y + 96, 66, C); });
    const k = e.ligne3 ?? 0, y = 580; if (k > 0) { const cl = k < .5 && Math.floor(k * 16) % 2 ? .35 : 1; x.globalAlpha = cl; x.fillStyle = '#3a2410'; rr(x, 34, y, L - 68, 210, 22); x.fill(); x.strokeStyle = '#ffb45a'; x.lineWidth = 6; x.stroke(); const r = hasard(e.im); x.fillStyle = '#ffb45a'; for (let i = 0; i < 190; i++) { const a = 176 + r() * 380, b = y + 34 + r() * 62; x.globalAlpha = cl * r() * .8; x.fillRect(a, b, 6 + r() * 30, 7); } x.globalAlpha = cl; txt(x, 'NOM SUPPRIMÉ', 178, y + 172, 46, '#ffb45a', 'left', 1); x.beginPath(); x.arc(108, y + 84, 28, 0, 7); x.lineWidth = 7; x.stroke(); x.beginPath(); x.moveTo(108, y + 70); x.lineTo(108, y + 90); x.moveTo(108, y + 100); x.lineTo(108, y + 102); x.stroke(); x.globalAlpha = 1; }
    if ((e.rature ?? 0) > 0) { const p = e.rature!; const A = bezier([24, 676], [190, 600], [380, 664], [612, 596], 30), B2 = bezier([604, 640], [420, 640], [210, 700], [30, 640], 30); craie(x as any, A, 24, e.im, { part: borne(p * 1.7) }); craie(x as any, B2, 20, e.im + 3, { part: borne(p * 1.7 - .7) }); }
  }
  // trame de l'écran et reflet
  x.globalAlpha = .13; x.fillStyle = '#000'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, L, 2); x.globalAlpha = 1; const s = x.createLinearGradient(0, 0, L, H); s.addColorStop(0, 'rgba(255,255,255,.07)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, L, H);
}

// ───────────────────────── le téléphone (540 x 1170)
export interface EtatTel { etat: 'appel' | 'ligne' | 'coupe' | 'noir'; t: number; im: number; heure?: string }
export function dessinerTelephone(x: X2, e: EtatTel) {
  const L = 540, H = 1170; if (e.etat === 'noir') { x.fillStyle = '#020306'; x.fillRect(0, 0, L, H); return; }
  const g = x.createLinearGradient(0, 0, 0, H); const mort = e.etat === 'coupe'; g.addColorStop(0, mort ? '#1b1d26' : '#24365c'); g.addColorStop(1, mort ? '#0b0c12' : '#0b1020'); x.fillStyle = g; x.fillRect(0, 0, L, H); const c = '#f3e6cc';
  txt(x, e.heure ?? '--:--', 44, 74, 34, c); for (let i = 0; i < 4; i++) { x.fillStyle = c; x.globalAlpha = e.etat === 'ligne' && i < 1 || e.etat === 'appel' && i < 2 ? 1 : .25; x.fillRect(404 + i * 18, 72 - 10 - i * 7, 11, 10 + i * 7); } x.globalAlpha = 1; x.strokeStyle = c; x.lineWidth = 4; rr(x, 484, 48, 0, 0, 0); 
  const p = e.etat === 'appel' ? (e.t * 1.05) % 1 : 0; if (e.etat === 'appel') for (let i = 0; i < 2; i++) { const q = (p + i * .5) % 1; x.globalAlpha = (1 - q) * .5; x.strokeStyle = '#ffb45a'; x.lineWidth = 7; x.beginPath(); x.arc(L / 2, 390, 122 + q * 96, 0, 7); x.stroke(); } x.globalAlpha = 1;
  x.fillStyle = mort ? '#33343d' : '#ffb45a'; x.beginPath(); x.arc(L / 2, 390, 120, 0, 7); x.fill(); txt(x, 'M', L / 2, 440, 146, mort ? '#6b6c76' : '#3a2410', 'center'); txt(x, 'Maman de Lou', L / 2, 610, 64, c, 'center');
  const s = Math.floor(e.t); txt(x, mort ? 'Appel interrompu' : e.etat === 'appel' ? 'Appel en cours' : `00:${String(s).padStart(2, '0')}`, L / 2, 678, 44, mort ? '#ff8f6b' : '#b9c4e0', 'center'); if (mort) txt(x, 'Aucun réseau', L / 2, 742, 40, '#8b90a6', 'center');
  const b = (a: number, y: number, r: number, f: string) => { x.fillStyle = f; x.beginPath(); x.arc(a, y, r, 0, 7); x.fill(); }; for (const a of [120, 270, 420]) b(a, 880, 50, 'rgba(243,230,204,.14)'); b(L / 2, 1030, 62, mort ? '#3a3b44' : '#d8503f'); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(242, 1036); x.quadraticCurveTo(270, 1016, 298, 1036); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(108, 864); x.lineTo(108, 892); x.moveTo(132, 864); x.lineTo(132, 892); x.moveTo(258, 868); x.lineTo(258, 890); x.moveTo(282, 860); x.lineTo(282, 898); x.moveTo(406, 880); x.lineTo(434, 880); x.moveTo(420, 866); x.lineTo(420, 894); x.stroke();
}

// ───────────────────────── vitres et ciel
/** Fenêtre de nuit : dégradé, neige qui passe, givre dans les coins. */
export function dessinerVitre(x: X2, L: number, H: number, t: number, clair: number, g0 = 0) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, clair ? '#5f86c4' : '#4a6ba6'); g.addColorStop(.72, clair ? '#a9c8ee' : '#8fb0dc'); g.addColorStop(1, '#d4e4f6'); x.fillStyle = g; x.fillRect(0, 0, L, H);
  for (let i = 0; i < 90; i++) { const r = hasard(i * 13 + g0), a = r(), v = .10 + .16 * r(), s = (1.2 + 3.4 * r()) * L / 256, y = ((r() + t * v) % 1.06 - .03) * H, u = ((a + Math.sin(t * (.4 + r()) + i) * .03 + t * .012) % 1) * L; x.globalAlpha = .45 + .55 * r(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(u, y, s, 0, 7); x.fill(); } x.globalAlpha = 1;
  for (const [a, b] of [[0, H], [L, H], [0, 0], [L, 0]]) { const f = x.createRadialGradient(a, b, 0, a, b, L * (b ? .62 : .34)); f.addColorStop(0, 'rgba(240,247,255,.95)'); f.addColorStop(.55, 'rgba(230,241,255,.45)'); f.addColorStop(1, 'rgba(230,241,255,0)'); x.fillStyle = f; x.fillRect(0, 0, L, H); }
}
/** La fenêtre allumée de la chambre. `ombre` : présence de la silhouette, `x0` : où elle se tient. */
export function dessinerFenetreAllumee(x: X2, L: number, H: number, o: { ombre: number; x0: number; tete: number; im: number }) {
  const g = x.createRadialGradient(L * .5, H * .55, 10, L * .5, H * .55, H * .8); g.addColorStop(0, '#ffe2a6'); g.addColorStop(.55, '#ffb45a'); g.addColorStop(1, '#c86a2a'); x.fillStyle = g; x.fillRect(0, 0, L, H);
  if (o.ombre > 0) { x.save(); x.globalAlpha = o.ombre; x.fillStyle = '#120a10'; const c = L * o.x0, y = H * .30, r = L * .135; x.beginPath(); x.moveTo(c - r * 1.9, H); x.quadraticCurveTo(c - r * 1.7, y + r * 2.0, c - r * .55, y + r * 1.15); x.lineTo(c + r * .55, y + r * 1.15); x.quadraticCurveTo(c + r * 1.7, y + r * 2.0, c + r * 1.9, H); x.fill(); x.translate(c, y); x.rotate(o.tete); x.beginPath(); x.ellipse(0, 0, r, r * 1.18, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(r * .22, -r * .9); x.lineTo(r * .92, -r * 2.5); x.lineTo(r * .98, -r * .35); x.fill(); x.beginPath(); x.moveTo(-r * .22, -r * .9); x.lineTo(-r * .85, -r * 1.75); x.lineTo(-r * 1.75, -r * 1.2); x.lineTo(-r * .98, -r * .3); x.fill(); x.restore(); }
  const rid = (a: number, b: number, s: number) => { x.fillStyle = '#b8572a'; x.beginPath(); x.moveTo(a, 0); x.lineTo(b, 0); x.quadraticCurveTo(b - s * L * .03, H * .5, b + s * L * .05, H); x.lineTo(a, H); x.fill(); x.strokeStyle = 'rgba(70,24,14,.6)'; x.lineWidth = L * .012; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(a + (b - a) * i / 4, 0); x.quadraticCurveTo(a + (b - a) * i / 4 - s * L * .02, H * .5, a + (b - a) * i / 4 + s * L * .03, H); x.stroke(); } }; rid(0, L * .17, -1); rid(L, L * .83, 1);
}
/** Ciel de nuit peint. Le titre s'y écrit à la craie, derrière les arbres et le toit. */
export function peindreCiel(x: X2, L: number, H: number) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#080d1e'); g.addColorStop(.45, '#16213f'); g.addColorStop(.80, '#2c4068'); g.addColorStop(1, '#5f7ba6'); x.fillStyle = g; x.fillRect(0, 0, L, H); const r = hasard(21);
  for (let i = 0; i < 260; i++) { const a = r() * L, b = r() * H * .62, s = 1 + r() * r() * 4.5; x.globalAlpha = .25 + .7 * r(); x.fillStyle = r() < .2 ? '#ffe2b0' : '#dfe9ff'; x.beginPath(); x.arc(a, b, s, 0, 7); x.fill(); } x.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const a = r() * L, b = H * (.30 + .62 * r()), l = L * (.10 + .24 * r()), e = 10 + r() * 44; const P: P2[] = bezier([a - l, b + r() * 40], [a - l * .4, b - 60 * r()], [a + l * .4, b + 50 * r()], [a + l, b - 20 * r()], 26); x.globalAlpha = .05 + .08 * r(); plume(x as any, P, e * 2, r() < .5 ? '#7f9cc9' : '#0c1430', .05); } x.globalAlpha = 1;
}
/** Assombrit le ciel peint pour que la craie du titre soit la seule chose claire. */
export function titreCiel(x: X2, o: { mots: string[]; cx: number; y: number; h: number; interligne: number; part: number; im: number }) { const n = o.mots.reduce((s, m) => s + m.length, 0); let d = 0; o.mots.forEach((m, i) => { const a = d / n, b = (d + m.length) / n; d += m.length; ecrire(x, m, o.cx, o.y + i * o.interligne, o.h, o.im + i * 7, { centre: true, part: borne((o.part - a) / (b - a)), ep: o.h * .135, coul: '#c3ccda', espace: 2.7, forme: i + 3 }); }); }

// ───────────────────────── objets 3D
export function veilleuse(m: Moteur) {
  const s = new THREE.Shape(), R = .062, r = .052, d = .030; const a = Math.acos((d * d + R * R - r * r) / (2 * d * R)), b = Math.acos((d * d + r * r - R * R) / (2 * d * r)); s.absarc(0, 0, R, a, Math.PI * 2 - a, false); s.absarc(d, 0, r, Math.PI + b, Math.PI - b, true); const g = new THREE.ExtrudeGeometry(s, { depth: .016, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 4, curveSegments: 40 }); g.translate(-.004, 0, -.008);
  const t = toile(256, 256); { const x = t.x; const q = x.createRadialGradient(120, 128, 10, 128, 128, 170); q.addColorStop(0, '#fff3cf'); q.addColorStop(1, '#ffc766'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); plume(x as any, bezier([46, 120], [54, 136], [70, 138], [80, 124], 12), 7, '#7a3d18', .3); x.fillStyle = 'rgba(232,120,70,.55)'; x.beginPath(); x.arc(56, 156, 13, 0, 7); x.fill(); plume(x as any, bezier([74, 168], [80, 176], [90, 176], [96, 168], 8), 5, '#7a3d18', .3); }
  { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / .136 + .5; u[i * 2 + 1] = .5 - p.getY(i) / .136; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); }
  const x = new THREE.Mesh(g, m.mat({ map: t.t, emis: .42, id: 5 })); x.frustumCulled = false; x.name = 'veilleuse'; return x;
}
export function telephone(m: Moteur) {
  const g = new THREE.Group(), corps = new THREE.Mesh(new RoundedBoxGeometry(.076, .158, .009, 4, .0044), m.mat({ teinte: '#1c1f28', brillant: 1.2, id: 6, vivant: 1 })), e = toile(540, 1170); corps.frustumCulled = false; const p = new THREE.PlaneGeometry(.069, .1495); { const u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); }
  const ec = new THREE.Mesh(p, m.mat({ map: e.t, emis: 1, id: 6 })); ec.position.z = .0047; ec.frustumCulled = false; g.add(corps, ec); return { groupe: g, ecran: ec, dessiner(s: EtatTel) { dessinerTelephone(e.x, s); e.t.needsUpdate = true; } };
}
/** Trait de craie posé sur un mur : ruban effrité dont on révèle la longueur. Points dans le repère three.js, `n` normale au mur. */
export function traitMural(m: Moteur, pts: THREE.Vector3[], n: THREE.Vector3, ep: number, graine = 1) {
  const r = hasard(graine), c = new THREE.CatmullRomCurve3(pts), N = 90, P: number[] = [], I: number[] = []; let k = 0;
  for (let i = 0; i < N; i++) { const a = c.getPoint(i / N), b = c.getPoint((i + 1) / N), d = b.clone().sub(a).normalize(), cote = new THREE.Vector3().crossVectors(n, d).normalize(); for (let j = 0; j < 7; j++) { if (r() < .16 + .5 * Math.abs(j - 3) / 3 * r()) continue; const u0 = (j - 3.5) / 3.5 * ep / 2 + (r() - .5) * ep * .10, u1 = u0 + ep / 7 * (.8 + .5 * r()); for (const [q, u] of [[a, u0], [b, u0], [b, u1], [a, u1]] as const) { const p = q.clone().addScaledVector(cote, u).addScaledVector(n, .003); P.push(p.x, p.y, p.z); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); const no = new Float32Array(P.length); for (let i = 0; i < no.length; i += 3) no.set([n.x, n.y, n.z], i); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); const x = new THREE.Mesh(g, m.mat({ teinte: '#f2f5fa', id: 0, double: true })); (x.material as THREE.ShaderMaterial).uniforms.uTeinte.value.multiplyScalar(1.5); x.frustumCulled = false; x.name = 'trait_mural';
  return Object.assign(x, { reveler(part: number) { g.setDrawRange(0, Math.floor(borne(part) * I.length / 6) * 6); x.visible = part > 0; } });
}
export { effriter, lisse };
