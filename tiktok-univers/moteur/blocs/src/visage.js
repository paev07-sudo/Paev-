// Visages dessinés au canvas : tout est paramétrique, donc une expression se fond dans la suivante.
import { THREE, lerp, borne, alea } from './outils.js';

/** esp écart des yeux · rx/ry taille · blanc œil de surprise · pup pupille · ph/pb paupières haut/bas · pa pente paupière · arc yeux fermés (1 rieur, -1 endormi)
 *  rg/rh regard · sh/sa/sl/sd sourcils (haut, colère +/tristesse -, épaisseur, asymétrie) · bl/bc/bo/bx/by bouche (largeur, courbe, ouverture, position) · dents · jo joues · eau yeux mouillés · lar larmes · sue sueur */
export const NEUTRE = { esp: .4, ey: -.03, rx: .104, ry: .165, blanc: 0, pup: 1, ph: 0, pb: 0, pa: 0, arc: 0, rg: 0, rh: 0, sh: 0, sa: 0, sl: 1, sd: 0, bl: .15, bc: .55, bo: 0, bx: 0, by: -.44, dents: 0, jo: .18, eau: 0, lar: 0, sue: 0 };
export const MIMIQUES = {
  neutre: {},
  content: { bl: .22, bc: 1, jo: .55, sh: .03 },
  joie: { ry: .17, bl: .25, bc: 1, bo: .62, jo: .7, sh: .08, dents: 1 },
  rire: { arc: 1, bl: .28, bc: 1, bo: .85, jo: .8, sh: .08, dents: 1 },
  doux: { arc: 1, bl: .19, bc: .9, jo: .7, sh: .04 },
  surpris: { blanc: .75, pup: .72, sh: .13, bl: .075, bc: 0, bo: .45 },
  choc: { blanc: 1, pup: .5, sh: .18, bl: .1, bc: -.1, bo: .85 },
  triste: { ph: .16, pa: -.35, sa: -.7, sh: .03, bl: .14, bc: -.75, jo: .1 },
  pleure: { ph: .2, pa: -.4, sa: -.9, sh: .04, bl: .17, bc: -.85, bo: .3, eau: 1, lar: 1, jo: .5 },
  emu: { ry: .165, eau: 1, sa: -.55, sh: .06, bl: .17, bc: .8, jo: .6 },
  colere: { ph: .28, pa: .5, sa: .85, sh: -.06, bl: .15, bc: -.6, jo: 0 },
  cri: { ph: .12, pa: .5, sa: .95, sh: -.02, bl: .22, bc: -.35, bo: 1, dents: 1, jo: .4 },
  inquiet: { sa: -.75, sh: .07, bl: .12, bc: -.45, jo: 0 },
  peur: { blanc: 1, pup: .42, sa: -.85, sh: .12, bl: .2, bc: -.45, bo: .32, dents: 2, sue: 1, jo: 0 },
  malin: { ph: .36, sd: .1, sa: .2, bl: .18, bc: .85, bx: .05, jo: .3 },
  blase: { ph: .5, sh: -.03, bl: .14, bc: -.08, jo: 0 },
  dort: { arc: -1, bl: .08, bc: .2, jo: .4 },
  gene: { rg: .5, rh: -.2, sa: -.45, bl: .13, bc: -.25, jo: 1, sue: .7 },
  confus: { sd: .13, sh: .04, bl: .11, bc: -.2, bx: -.05, jo: 0 },
  perdu: { sa: -.4, sh: .09, bl: .09, bc: 0, rh: .15, pup: .92, jo: .05 },
  concentre: { ph: .22, sa: .3, sh: -.04, bl: .1, bc: -.1 },
  parle: { bl: .15, bc: .3, bo: .4 },
};
export const melange = (a, b, u) => { const o = {}; for (const k in NEUTRE) o[k] = lerp(a[k] ?? NEUTRE[k], b[k] ?? NEUTRE[k], u); return o; };
export const mimique = v => ({ ...NEUTRE, ...(typeof v === 'string' ? (MIMIQUES[v] || (() => { throw new Error('mimique inconnue : ' + v); })()) : { ...(MIMIQUES[v.base || 'neutre']), ...v }) });

const PX = 640;
export class Visage {
  /** T = {w,h,d,r} tête ; opt = {sourcils, encre, taches, rides, cils} */
  constructor(T, opt = {}) {
    this.o = { sourcils: '#2b1a12', encre: '#17110f', ...opt };
    const c = this.c = document.createElement('canvas'); c.width = c.height = PX; this.x = c.getContext('2d');
    this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    const n = 30, g = new THREE.PlaneGeometry(T.w, T.h, n, n), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), a = Math.max(Math.abs(x) - T.w / 2 + T.r, 0), b = Math.max(Math.abs(y) - T.h / 2 + T.r, 0);
      p.setZ(i, T.d / 2 - T.r + Math.sqrt(Math.max(T.r * T.r - a * a - b * b, 0)) + .0025);
    }
    g.computeVertexNormals();
    this.m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.t, transparent: true, depthWrite: false, roughness: .38, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: .8, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
    this.m.receiveShadow = false; this.m.renderOrder = 2; this.cle = '';
  }
  /** v = paramètres mélangés, cligne 0..1, t = temps (larmes, tremblement) */
  dessine(v, cligne = 0, t = 0) {
    const q = {}; for (const k in NEUTRE) q[k] = Math.round((v[k] ?? NEUTRE[k]) * 60) / 60;
    const cl = Math.round(cligne * 6) / 6, anim = (q.lar > .05 || q.sue > .05 || q.eau > .05) ? Math.round(t * 15) / 15 : 0;
    const cle = Object.values(q).join() + cl + '_' + anim; if (cle === this.cle) return; this.cle = cle;
    const x = this.x, R = PX / 2, o = this.o; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, PX, PX); x.setTransform(R, 0, 0, -R, R, R); // repère -1..1, y vers le haut
    x.lineCap = x.lineJoin = 'round';
    const E = o.encre;
    // joues
    if (q.jo > .02) for (const s of [-1, 1]) { const g = x.createRadialGradient(s * .6, -.29, 0, s * .6, -.29, .2); g.addColorStop(0, `rgba(255,84,104,${.62 * q.jo})`); g.addColorStop(.55, `rgba(255,84,104,${.36 * q.jo})`); g.addColorStop(1, 'rgba(255,84,104,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(s * .6, -.29, .2, .14, 0, 0, 7); x.fill(); }
    if (o.taches) { const a = alea(7); x.fillStyle = 'rgba(150,80,40,.55)'; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(s * (.42 + a() * .26), -.17 - a() * .12, .013 + a() * .006, 0, 7); x.fill(); } }
    if (o.rides) { x.strokeStyle = 'rgba(90,40,20,.28)'; x.lineWidth = .017; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .3, -.17); x.quadraticCurveTo(s * .42, -.23, s * .54, -.17); x.stroke(); for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(s * .62, .02 + k * .05); x.lineTo(s * .72, .02 + k * .1); x.stroke(); } x.beginPath(); x.moveTo(s * .24, -.3); x.quadraticCurveTo(s * .3, -.4, s * .27, -.5); x.stroke(); } }
    // yeux
    const ferme = Math.max(cl, Math.min(1, Math.abs(q.arc)));
    for (const s of [-1, 1]) {
      const cx = s * q.esp, cy = q.ey;
      x.save(); x.translate(cx, cy);
      if (ferme > .72) {
        const k = Math.abs(q.arc) > .5 ? Math.sign(q.arc) : -.35, w = q.rx * 1.35;
        x.strokeStyle = E; x.lineWidth = .05; x.beginPath(); x.moveTo(-w, -k * .035); x.quadraticCurveTo(0, k * .15, w, -k * .035); x.stroke();
        if (o.cils) { x.lineWidth = .03; x.beginPath(); x.moveTo(s * w, -k * .035); x.lineTo(s * (w + .06), -k * .035 + .04); x.stroke(); }
      } else {
        const ry = q.ry * (1 - ferme * .95), rx = q.rx, B = q.blanc;
        x.beginPath(); // découpe des paupières
        const H = .5, ph = lerp(Math.max(ry, B * ry * 1.35) * 1.05, -ry, q.ph), pb = lerp(-Math.max(ry, B * ry * 1.35) * 1.05, ry, q.pb), pen = s * q.pa * 1.1;
        if (q.ph > .02 || q.pb > .02) { x.moveTo(-H, ph + pen * -H); x.lineTo(H, ph + pen * H); x.lineTo(H, pb); x.lineTo(-H, pb); x.closePath(); x.save(); x.clip(); } else x.save();
        if (B > .05) { x.beginPath(); x.ellipse(0, 0, lerp(rx, rx * 1.85, B), lerp(ry, ry * 1.32, B), 0, 0, 7); x.fillStyle = '#fffdf8'; x.fill(); x.lineWidth = .028; x.strokeStyle = E; x.stroke(); }
        const gx = q.rg * rx * (.35 + .6 * B), gy = q.rh * ry * (.3 + .4 * B), prx = rx * q.pup * (1 + .12 * B), pry = B > .3 ? lerp(ry, rx * 1.15, (B - .3) / .7) * q.pup : ry * q.pup;
        x.beginPath(); x.ellipse(gx, gy, prx, pry, 0, 0, 7); x.fillStyle = E; x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(gx - prx * .3, gy + pry * .4, prx * .36, pry * .28, 0, 0, 7); x.fill();
        x.globalAlpha = .75; x.beginPath(); x.ellipse(gx + prx * .34, gy - pry * .42, prx * .17, pry * .13, 0, 0, 7); x.fill(); x.globalAlpha = 1;
        if (q.eau > .05) { x.fillStyle = `rgba(150,215,255,${.75 * q.eau})`; x.beginPath(); const tr = Math.sin(t * 9 + s) * .008; x.ellipse(gx, gy - pry * .72 + tr, prx * .95, pry * .34, 0, 0, 7); x.save(); x.beginPath(); x.ellipse(gx, gy, prx, pry, 0, 0, 7); x.clip(); x.beginPath(); x.ellipse(gx, gy - pry * .78 + tr, prx * 1.1, pry * .42, 0, 0, 7); x.fill(); x.restore(); x.fillStyle = '#fff'; x.beginPath(); x.arc(gx + prx * .3, gy + pry * .1, prx * .2, 0, 7); x.fill(); }
        x.restore();
        if (q.ph > .1) { x.strokeStyle = E; x.lineWidth = .034; const w = lerp(rx * 1.12, rx * 1.9, B); x.beginPath(); x.moveTo(-w, ph - pen * w); x.lineTo(w, ph + pen * w); x.stroke(); }
        if (o.cils && ferme < .3) { x.strokeStyle = E; x.lineWidth = .026; for (const k of [0, 1]) { const a = .35 + k * .42, w = lerp(rx, rx * 1.85, B), h = lerp(ry, ry * 1.32, B); x.beginPath(); x.moveTo(s * Math.cos(a) * w, Math.sin(a) * h); x.lineTo(s * (Math.cos(a) * w + .055), Math.sin(a) * h + .035 + k * .02); x.stroke(); } }
      }
      x.restore();
      // sourcils
      const by = q.ey + q.ry * lerp(1, 1.3, q.blanc) + .13 + q.sh + (s > 0 ? q.sd : -q.sd * .3), w = .125, pen = s * q.sa * .1;
      x.strokeStyle = o.sourcils; x.lineWidth = .05 * q.sl * (o.sourcilEpais || 1); x.beginPath(); x.moveTo(cx - w, by - pen); x.quadraticCurveTo(cx, by + .028 * (1 - Math.abs(q.sa) * .6), cx + w, by + pen); x.stroke();
      // larmes
      if (q.lar > .05) for (let k = 0; k < 2; k++) { const u = ((t * .85 + k * .5 + (s > 0 ? .23 : 0)) % 1), yy = cy - q.ry * .8 - u * .62, r = .05 * Math.min(1, u * 6) * q.lar; x.fillStyle = `rgba(120,200,255,${.92 * (1 - u * u * .5)})`; x.beginPath(); x.moveTo(cx + s * .05, yy + r * 1.9); x.quadraticCurveTo(cx + s * .05 + r * 1.15, yy, cx + s * .05, yy - r); x.quadraticCurveTo(cx + s * .05 - r * 1.15, yy, cx + s * .05, yy + r * 1.9); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(cx + s * .05 - r * .25, yy, r * .24, 0, 7); x.fill(); }
    }
    if (q.sue > .05) { const u = (t * .5) % 1, yy = .5 - u * .3, r = .055 * q.sue; x.fillStyle = 'rgba(135,210,255,.92)'; x.beginPath(); x.moveTo(.74, yy + r * 2); x.quadraticCurveTo(.74 + r * 1.2, yy, .74, yy - r); x.quadraticCurveTo(.74 - r * 1.2, yy, .74, yy + r * 2); x.fill(); }
    // bouche
    if (!o.sansBouche) {
      const W = q.bl, c = q.bc, O = q.bo; x.save(); x.translate(q.bx, q.by);
      const pli = X => c * W * .62 * ((X / W) ** 2 - .45);
      if (O < .05) { x.strokeStyle = E; x.lineWidth = .044; x.beginPath(); for (let i = 0; i <= 16; i++) { const X = -W + 2 * W * i / 16; i ? x.lineTo(X, pli(X)) : x.moveTo(X, pli(X)); } x.stroke(); }
      else {
        const hT = O * .15 * (1 - .82 * Math.abs(c)), hB = O * (.15 + .09 * Math.max(c, 0) + .02 * (1 - Math.abs(c)));
        const L = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, X = W * Math.cos(a) * (1 - .1 * Math.abs(Math.sin(a))), sn = Math.sin(a), Y = pli(X) + (sn > 0 ? sn * hT : sn * hB) + .012; i ? L.lineTo(X, Y) : L.moveTo(X, Y); } L.closePath();
        x.fillStyle = '#5a1420'; x.fill(L); x.save(); x.clip(L);
        if (q.dents > 1.5) { x.fillStyle = '#fffdf6'; x.fillRect(-W, -1, W * 2, 2); x.strokeStyle = 'rgba(60,30,30,.55)'; x.lineWidth = .014; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * W * .28, -1); x.lineTo(i * W * .28, 1); x.stroke(); } x.beginPath(); x.moveTo(-W, -hB * .35); x.lineTo(W, -hB * .35); x.stroke(); }
        else { x.fillStyle = '#ff7d8f'; x.beginPath(); x.ellipse(0, pli(0) - hB * 1.02, W * .62, hB * (.3 + .24 * Math.max(c, 0)), 0, 0, 7); x.fill(); if (q.dents > .5) { x.fillStyle = '#fffdf6'; x.beginPath(); for (let i = 0; i <= 12; i++) { const X = -W + 2 * W * i / 12; i ? x.lineTo(X, pli(X) + .1) : x.moveTo(X, pli(X) + .1); } for (let i = 12; i >= 0; i--) { const X = -W + 2 * W * i / 12; x.lineTo(X, pli(X) - hB * .22); } x.fill(); } }
        x.restore(); x.strokeStyle = E; x.lineWidth = .024; x.stroke(L);
      }
      x.restore();
    }
    this.t.needsUpdate = true;
  }
}
