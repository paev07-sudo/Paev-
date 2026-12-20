// Studio 3D du site « Dans ma ville » : décors, personnages et ambiances en direct, avec three.js (MIT).
// Code original : décors et personnages construits à partir de formes simples, rendu « dessin animé »
// (ombrage en aplats + contour d'encre), visages dessinés sur une texture.
import * as T from 'three';

// ------------------------------------------------------------------ matériaux
const grad = (() => { const t = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new T.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const INK = new T.MeshBasicMaterial({ color: 0x1b1a20, side: T.BackSide });
const V = (x, y, z) => new T.Vector3(x, y, z);

function ink(m, t = 0.025) {
  m.geometry.computeBoundingBox();
  const s = m.geometry.boundingBox.getSize(V());
  const o = new T.Mesh(m.geometry, INK);
  o.scale.set((s.x + 2 * t) / Math.max(s.x, 1e-3), (s.y + 2 * t) / Math.max(s.y, 1e-3), (s.z + 2 * t) / Math.max(s.z, 1e-3));
  o.raycast = () => {};
  m.add(o);
  return m;
}
function part(geo, mat, x = 0, y = 0, z = 0, parent, t = 0.025) {
  const m = new T.Mesh(geo, typeof mat === 'number' || typeof mat === 'string' ? toon(mat) : mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (t) ink(m, t);
  if (parent) parent.add(m);
  return m;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ------------------------------------------------------------------ visages
function drawFace(g, expr, blink, glasses) {
  g.clearRect(0, 0, 256, 256);
  g.save(); g.translate(128, 118); g.scale(1.3, 1.3); g.translate(-128, -128);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1b1a20'; g.fillStyle = '#1b1a20';
  const eyes = [[98, 122], [158, 122]];
  if (expr === 'joie') { g.fillStyle = 'rgba(255,120,130,.45)'; for (const [x] of eyes) { g.beginPath(); g.ellipse(x + (x < 128 ? -16 : 16), 160, 15, 9, 0, 0, 7); g.fill(); } g.fillStyle = '#1b1a20'; }
  for (const [x, y] of eyes) {
    if (blink) { g.lineWidth = 6; g.beginPath(); g.moveTo(x - 12, y + 2); g.quadraticCurveTo(x, y + 8, x + 12, y + 2); g.stroke(); continue; }
    if (expr === 'peur') {
      g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 17, 20, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#1b1a20'; g.beginPath(); g.arc(x, y + 2, 6, 0, 7); g.fill();
    } else if (expr === 'joie') {
      g.lineWidth = 7; g.beginPath(); g.moveTo(x - 13, y + 4); g.quadraticCurveTo(x, y - 14, x + 13, y + 4); g.stroke();
    } else {
      g.beginPath(); g.ellipse(x, y, 11, 15, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, y - 6, 4, 0, 7); g.fill(); g.fillStyle = '#1b1a20';
    }
  }
  g.lineWidth = 7;
  const brow = { joie: [-4, -4], larmes: [10, -8], peur: [-6, -6], calme: [0, 0] }[expr] || [0, 0];
  for (const [x, y] of eyes) {
    const inner = x < 128 ? 1 : -1;
    g.beginPath(); g.moveTo(x - 15 * inner, y - 32 + brow[1] * (expr === 'larmes' ? -0.6 : 1)); g.lineTo(x + 13 * inner, y - 32 - brow[0] + brow[1]); g.stroke();
  }
  g.lineWidth = 6;
  if (expr === 'joie') {
    g.fillStyle = '#7a1f2b'; g.beginPath(); g.moveTo(104, 172); g.quadraticCurveTo(128, 214, 152, 172); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff8a8a'; g.beginPath(); g.ellipse(128, 192, 10, 5, 0, 0, 7); g.fill();
  } else if (expr === 'larmes') {
    g.beginPath(); g.moveTo(112, 190); g.quadraticCurveTo(128, 176, 144, 190); g.stroke();
    g.fillStyle = '#5ab4ff'; g.strokeStyle = '#1b1a20'; g.lineWidth = 3; g.beginPath(); g.moveTo(92, 142); g.quadraticCurveTo(82, 162, 92, 166); g.quadraticCurveTo(102, 162, 92, 142); g.fill(); g.stroke();
  } else if (expr === 'peur') {
    g.beginPath(); g.moveTo(110, 186); for (let i = 1; i <= 6; i++) g.lineTo(110 + i * 6, 186 + (i % 2 ? -5 : 5)); g.stroke();
    g.fillStyle = '#9fd6ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(186, 70); g.quadraticCurveTo(176, 92, 186, 96); g.quadraticCurveTo(196, 92, 186, 70); g.fill(); g.stroke();
  } else { g.beginPath(); g.moveTo(114, 180); g.quadraticCurveTo(128, 190, 142, 180); g.stroke(); }
  if (glasses) { g.lineWidth = 5; for (const [x, y] of eyes) { g.beginPath(); g.arc(x, y, 25, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(123, 120); g.lineTo(133, 120); g.stroke(); }
  g.restore();
}

// ------------------------------------------------------------------ personnages
const SHIRTS = ['#F2C230', '#D9342B', '#2E6F73', '#7b5aa6', '#3a7bd5', '#e07b39', '#4f9d5d', '#f08fb0', '#2b2f3a', '#8a6a4a', '#ffffff', '#5ec2c6'];
const PANTS = ['#2b3a55', '#3a3a42', '#5a4632', '#24485e', '#6b6f78'];
const HAIR = ['#2a1a12', '#5a3a22', '#b5652a', '#e8c26a', '#1b1a20', '#8a4a2a'];
const F = ['Inès', 'Maëlle', 'Rose', 'Jeanne', 'Aya', 'Lina', 'Fatou', 'Nora', 'Zoé', 'Capucine', 'Salomé', 'Louise', 'Yasmine'];
const M = ['Lucien', 'Yanis', 'Malik', 'Théo', 'Sacha', 'Hugo', 'Émile', 'Basile', 'Ilyès', 'Anatole', 'Noé', 'Gabin', 'Omar'];
const OLD = { f: ['mamie Odette', 'madame Colette', 'mamie Huguette', 'madame Simone'], m: ['papi Marcel', 'monsieur Gaston', 'papi Fernand', 'monsieur Albert'] };
const JOBS = { f: ['la boulangère', 'la factrice', 'la maire', 'la pêcheuse', 'l\'institutrice', 'la voisine du dessus', 'la fleuriste', 'la chauffeuse de bus'], m: ['le boulanger', 'le facteur', 'le maire', 'le gardien du phare', 'le voisin du dessus', 'le fleuriste', 'le coiffeur', 'le pêcheur'] };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function randomPerson(force) {
  const r = Math.random(), type = force || (r < 0.38 ? 'enfant' : r < 0.78 ? 'adulte' : 'ancien');
  const p = { type, shirt: pick(SHIRTS), pants: pick(PANTS), hair: type === 'ancien' ? pick(['#d9d6d0', '#efeee9', '#a9a7a2']) : pick(HAIR),
    style: type === 'ancien' ? pick(['chignon', 'chauve', 'court', 'boucles']) : pick(['court', 'chignon', 'queue', 'longs', 'boucles', 'herisse', 'court']),
    glasses: type !== 'enfant' && Math.random() < 0.4, cap: Math.random() < 0.18 ? pick(SHIRTS) : null,
    wide: type === 'enfant' ? 1 : 0.9 + Math.random() * 0.35, tall: type === 'enfant' ? 1 : 0.95 + Math.random() * 0.12 };
  if (p.cap && p.style === 'longs') p.cap = null;
  const sx = Math.random() < 0.5 ? 'f' : 'm';
  if (sx === 'm' && (p.style === 'chignon' || p.style === 'longs' || p.style === 'queue')) p.style = pick(['court', 'herisse', 'boucles']);
  if (type === 'enfant') { p.name = pick(sx === 'f' ? F : M); p.label = `${p.name}, ${7 + Math.floor(Math.random() * 6)} ans`; }
  else if (type === 'ancien') { p.name = pick(OLD[sx]); p.label = p.name; }
  else { p.name = pick(sx === 'f' ? F : M); p.label = `${p.name}, ${pick(JOBS[sx])}`; }
  return p;
}

export function makePerson(p) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const k = p.type === 'enfant' ? 0.78 : 1;
  body.scale.set(k * p.wide, k * p.tall, k);
  const dark = toon(0x1b1a20);
  for (const s of [-1, 1]) {
    part(new T.CylinderGeometry(0.03, 0.03, 0.56, 8), dark, s * 0.09, 0.28, 0, body, 0);
    const shoe = part(new T.SphereGeometry(0.07, 14, 10), dark, s * 0.09, 0.03, 0.035, body, 0); shoe.scale.set(1, 0.6, 1.4);
  }
  part(new T.CylinderGeometry(0.2, 0.205, 0.16, 20), p.pants, 0, 0.6, 0, body, 0.022);
  const torso = part(new T.CapsuleGeometry(0.21, 0.32, 6, 18), p.shirt, 0, 0.86, 0, body, 0.025);
  torso.scale.z = 0.85;
  const arms = [];
  for (const s of [-1, 1]) {
    const piv = new T.Group(); piv.position.set(s * 0.19, 1.07, 0); body.add(piv);
    part(new T.CylinderGeometry(0.026, 0.026, 0.42, 8), dark, 0, -0.21, 0, piv, 0);
    part(new T.SphereGeometry(0.048, 12, 10), dark, 0, -0.43, 0, piv, 0);
    piv.rotation.z = s * 0.28; arms.push(piv);
  }
  const head = new T.Group(); head.position.set(0, 1.42, 0); body.add(head);
  const R = 0.3;
  part(new T.SphereGeometry(R, 32, 24), 0xfff5e6, 0, 0, 0, head, 0.028);
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ftex = new T.CanvasTexture(c); ftex.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(new T.SphereGeometry(R * 1.004, 32, 16, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.85, 1.7), new T.MeshBasicMaterial({ map: ftex, transparent: true }));
  head.add(face);
  const hm = toon(p.hair), hairSide = toon(p.hair, { side: T.DoubleSide });
  const cap = (th) => { const m = new T.Mesh(new T.SphereGeometry(R * 1.06, 32, 16, 0, Math.PI * 2, 0, th), hairSide); m.castShadow = true; head.add(m); return m; };
  if (p.style !== 'chauve' && p.style !== 'boucles' && p.style !== 'herisse') cap(p.style === 'longs' ? 1.0 : 1.1);
  if (p.style === 'chignon') part(new T.SphereGeometry(0.12, 16, 12), hm, 0, R * 0.92, -R * 0.45, head, 0.02);
  if (p.style === 'queue') { const q = part(new T.CapsuleGeometry(0.065, 0.2, 4, 10), hm, 0, -0.02, -R * 1.08, head, 0.02); q.rotation.x = 0.35; }
  if (p.style === 'longs') { const b = new T.Mesh(new T.SphereGeometry(R * 1.09, 32, 16, Math.PI, Math.PI, 0, 2.15), hairSide); b.castShadow = true; head.add(b); }
  if (p.style === 'boucles') for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, e = i % 2 ? 0.55 : 0.9; part(new T.SphereGeometry(0.1, 12, 10), hm, Math.cos(a) * R * Math.sin(e), R * Math.cos(e) * 1.02, Math.sin(a) * R * Math.sin(e) - 0.03, head, 0.018); }
  if (p.style === 'herisse') { cap(0.8); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; const s = part(new T.ConeGeometry(0.07, 0.2, 8), hm, Math.sin(a) * 0.17, R * 0.98, Math.cos(a) * 0.05 - 0.04, head, 0); s.rotation.z = -a * 0.8; } }
  if (p.style === 'chauve') for (const s of [-1, 1]) part(new T.SphereGeometry(0.08, 12, 10), hm, s * R * 0.92, -0.02, -0.05, head, 0.015);
  if (p.cap) { cap(0.95).material = toon(p.cap, { side: T.DoubleSide }); const v = part(new T.CylinderGeometry(0.2, 0.2, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), p.cap, 0, R * 0.42, R * 0.55, head, 0.012); v.rotation.x = 0.12; }
  g.userData = { body, head, arms, face, ftex, ctx: c.getContext('2d'), p, expr: '', blink: false, ph: Math.random() * 10, nextBlink: 1 + Math.random() * 2, wave: 0 };
  setExpr(g, 'calme');
  return g;
}
export function setExpr(g, expr) {
  const u = g.userData; if (u.expr === expr && !u.dirty) return;
  u.expr = expr; u.dirty = false; drawFace(u.ctx, expr, u.blink, u.p.glasses); u.ftex.needsUpdate = true;
}
function animPerson(g, t, dt, mode, camYaw) {
  const u = g.userData;
  u.nextBlink -= dt;
  const bl = u.nextBlink < 0 && u.nextBlink > -0.13;
  if (u.nextBlink < -0.13) u.nextBlink = 1.5 + Math.random() * 2.5;
  if (bl !== u.blink) { u.blink = bl; drawFace(u.ctx, u.expr, bl, u.p.glasses); u.ftex.needsUpdate = true; }
  const b = Math.sin(t * 2.1 + u.ph);
  u.body.position.y = mode === 'rires' ? Math.max(0, Math.sin(t * 5 + u.ph)) * 0.1 : 0;
  u.body.scale.y = (u.p.type === 'enfant' ? 0.78 : u.p.tall) * (1 + b * 0.012);
  u.head.rotation.y = camYaw * 0.5 + Math.sin(t * 0.7 + u.ph) * 0.12;
  u.head.rotation.z = mode === 'larmes' ? -0.08 : Math.sin(t * 0.9 + u.ph) * 0.05;
  u.head.position.y = 1.42 + (mode === 'frissons' ? Math.sin(t * 40) * 0.004 : 0);
  const [l, r] = u.arms;
  if (u.wave > 0) { u.wave -= dt; r.rotation.z = 2.5 + Math.sin(t * 12) * 0.3; }
  else r.rotation.z = 0.28 + Math.sin(t * 1.3 + u.ph) * 0.05 + (mode === 'rires' ? 0.6 : 0);
  l.rotation.z = -0.28 - Math.sin(t * 1.3 + u.ph) * 0.05 - (mode === 'rires' ? 0.6 : 0);
  if (mode === 'frissons') { l.rotation.z = -0.1; r.rotation.z = 0.1; l.rotation.x = r.rotation.x = -0.5; } else l.rotation.x = r.rotation.x = 0;
}

// ------------------------------------------------------------------ décors
function house(x, z, wall, door, roofC, glow) {
  const h = new T.Group(); h.position.set(x, 0, z);
  part(box(3, 2.3, 2.6), wall, 0, 1.15, 0, h, 0.03);
  const sh = new T.Shape(); sh.moveTo(-1.75, 0); sh.lineTo(0, 1.25); sh.lineTo(1.75, 0); sh.lineTo(-1.75, 0);
  const rg = new T.ExtrudeGeometry(sh, { depth: 2.9, bevelEnabled: false }); rg.translate(0, 0, -1.45); rg.computeBoundingBox();
  part(rg, roofC, 0, 2.3, 0, h, 0.03);
  part(box(0.35, 0.7, 0.35), 0x9a5a48, 0.9, 3.1, -0.4, h, 0.02);
  part(box(0.62, 1.15, 0.08), door, -0.55, 0.58, 1.31, h, 0.02);
  part(box(1.4, 0.08, 0.8), 0xffffff, -0.55, 1.42, 1.62, h, 0.02);
  for (const s of [-1, 1]) part(box(0.07, 1.42, 0.07), 0xffffff, -0.55 + s * 0.62, 0.71, 1.95, h, 0.015);
  part(box(1.2, 0.14, 0.7), 0xd8d2c4, -0.55, 0.07, 1.62, h, 0.015);
  for (const [wx, wy] of [[0.75, 0.95], [-0.75, 1.85], [0.75, 1.85]]) {
    part(box(0.72, 0.62, 0.06), 0xffffff, wx, wy, 1.31, h, 0.015);
    const m = new T.MeshBasicMaterial({ color: 0xa9d4ef }); glow.win.push(m);
    const pane = new T.Mesh(box(0.58, 0.48, 0.04), m); pane.position.set(wx, wy, 1.34); h.add(pane);
    part(box(0.04, 0.5, 0.05), 0xffffff, wx, wy, 1.36, h, 0);
  }
  // lampe de perron
  part(box(0.12, 0.18, 0.1), 0x2b2b30, 0.0, 1.15, 1.36, h, 0.012);
  const bm = new T.MeshBasicMaterial({ color: 0xfff1c9 }); glow.bulb.push(bm);
  const bulb = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), bm); bulb.position.set(0, 1.1, 1.43); h.add(bulb);
  const l = new T.PointLight(0xffc870, 0, 3.5, 1.6); l.position.set(0, 1.05, 1.7); h.add(l); glow.lights.push([l, 3.2]);
  return h;
}
function tree(x, z, s = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  part(new T.CylinderGeometry(0.09, 0.13, 1.2, 8), 0x7a5232, 0, 0.6, 0, g, 0.02);
  part(new T.SphereGeometry(0.7, 16, 12), 0x5f9e4f, 0, 1.55, 0, g, 0.03);
  part(new T.SphereGeometry(0.5, 16, 12), 0x6fb35c, 0.35, 1.95, 0.1, g, 0.03);
  return g;
}
function streetLamp(x, z, glow) {
  const g = new T.Group(); g.position.set(x, 0, z);
  part(new T.CylinderGeometry(0.04, 0.06, 2.6, 8), 0x2b2f3a, 0, 1.3, 0, g, 0.015);
  part(new T.CylinderGeometry(0.16, 0.12, 0.22, 8), 0x2b2f3a, 0, 2.66, 0, g, 0.015);
  const bm = new T.MeshBasicMaterial({ color: 0xfff1c9 }); glow.bulb.push(bm);
  const b = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), bm); b.position.y = 2.5; g.add(b);
  const l = new T.PointLight(0xffd08a, 0, 7, 1.5); l.position.y = 2.4; g.add(l); glow.lights.push([l, 9]);
  return g;
}
function signTex(text, bg, fg) {
  return canvasTex(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '800 64px Poppins, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}
function skyline(night) {
  return canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0e1a3e' : '#7cc4f0'); gr.addColorStop(1, night ? '#2a3f7a' : '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0; let s = 7;
    while (x < w) { s = (s * 9301 + 49297) % 233280; const bw = 40 + (s % 50), bh = 60 + (s % 130); g.fillStyle = night ? '#1b2650' : '#9db7cc'; g.fillRect(x, h - bh, bw, bh);
      if (night) for (let yy = h - bh + 10; yy < h - 8; yy += 16) for (let xx = x + 6; xx < x + bw - 8; xx += 12) if ((xx * 7 + yy * 3 + s) % 5 < 2) { g.fillStyle = '#ffd36b'; g.fillRect(xx, yy, 5, 7); }
      x += bw + 4; }
  });
}

const DECORS = {
  rue(glow) {
    const g = new T.Group();
    const ground = part(new T.PlaneGeometry(60, 40), 0x6aa84f, 0, 0, 0, g, 0); ground.rotation.x = -Math.PI / 2;
    const road = part(new T.PlaneGeometry(60, 2.6), 0x3b3f4a, 0, 0.01, 3.6, g, 0); road.rotation.x = -Math.PI / 2;
    for (let i = -14; i < 15; i++) { const d = part(new T.PlaneGeometry(0.9, 0.12), 0xf2e3a0, i * 2, 0.02, 3.6, g, 0); d.rotation.x = -Math.PI / 2; }
    part(box(60, 0.12, 1.3), 0xe4ddd0, 0, 0.06, 1.75, g, 0);
    g.add(house(-3.6, -1.2, 0xf3d1c8, 0x2f5a8a, 0x6b3a2e, glow), house(0, -1.3, 0xcfe3f2, 0xd9342b, 0x4a4f5a, glow), house(3.6, -1.2, 0xf6e3b4, 0x2f6a4a, 0x5a5048, glow));
    g.add(tree(-5.9, -0.2, 1.1), tree(5.8, 0.1, 1), tree(-1.8, -3.5, 1.3), tree(2.2, -3.6, 1.2));
    g.add(streetLamp(-2.4, 2.35, glow), streetLamp(2.4, 2.35, glow));
    const mb = part(box(0.25, 0.22, 0.35), 0x2f6fe0, 1.25, 0.95, 1.4, g, 0.015); part(new T.CylinderGeometry(0.03, 0.03, 0.85, 6), 0x2b2f3a, 0, -0.5, 0, mb, 0);
    return { g, stand: 1.75, target: V(0, 1.2, 0.6), dist: 7.4 };
  },
  salon(glow) {
    const g = new T.Group();
    const floor = part(new T.PlaneGeometry(14, 10), 0xb07a48, 0, 0, 0, g, 0); floor.rotation.x = -Math.PI / 2;
    part(box(14, 4, 0.2), 0xe9d8b8, 0, 2, -2.3, g, 0);
    part(box(0.2, 4, 10), 0xe2cba3, -4.2, 2, 2.4, g, 0);
    part(box(2.6, 1.7, 0.12), 0xffffff, 0.6, 2.05, -2.16, g, 0.02);
    const sky = { day: skyline(false), night: skyline(true) };
    const pm = new T.MeshBasicMaterial({ map: sky.day }); glow.windowMap = [pm, sky];
    const pane = new T.Mesh(new T.PlaneGeometry(2.4, 1.5), pm); pane.position.set(0.6, 2.05, -2.09); g.add(pane);
    part(box(0.05, 1.5, 0.06), 0xffffff, 0.6, 2.05, -2.06, g, 0); part(box(2.4, 0.05, 0.06), 0xffffff, 0.6, 2.05, -2.06, g, 0);
    const sofa = new T.Group(); sofa.position.set(0, 0, -1.3); g.add(sofa);
    part(box(2.8, 0.45, 0.95), 0x3a7bd5, 0, 0.32, 0, sofa, 0.03); part(box(2.8, 0.75, 0.3), 0x3a7bd5, 0, 0.75, -0.4, sofa, 0.03);
    for (const s of [-1, 1]) part(box(0.3, 0.6, 0.95), 0x2f68b8, s * 1.4, 0.45, 0, sofa, 0.03);
    const rug = part(new T.CylinderGeometry(1.8, 1.8, 0.02, 40), 0xd9342b, 0, 0.01, 0.6, g, 0); rug.scale.z = 0.55;
    part(box(1.1, 0.06, 0.6), 0xf4f1ea, 0, 0.42, 0.05, g, 0.02);
    for (const [a, b] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.32], [0.48, 0.32]]) part(box(0.05, 0.4, 0.05), 0x5a4632, a, 0.2, b, g, 0);
    part(box(0.7, 0.85, 0.06), 0x8a6a4a, -2.3, 2.2, -2.17, g, 0.02);
    const art = new T.Mesh(new T.PlaneGeometry(0.56, 0.7), new T.MeshBasicMaterial({ map: canvasTex(128, 160, (c) => { c.fillStyle = '#9fd2a8'; c.fillRect(0, 0, 128, 160); c.fillStyle = '#F2C230'; c.beginPath(); c.arc(64, 62, 26, 0, 7); c.fill(); c.fillStyle = '#D9342B'; c.fillRect(34, 92, 60, 70); }) }));
    art.position.set(-2.3, 2.2, -2.13); g.add(art);
    const pot = part(new T.CylinderGeometry(0.22, 0.17, 0.4, 14), 0xd96b3a, 3.1, 0.2, -1.6, g, 0.02);
    part(new T.SphereGeometry(0.42, 14, 12), 0x4f9d5d, 0, 0.55, 0, pot, 0.025);
    part(new T.CylinderGeometry(0.01, 0.01, 1.2, 4), 0x1b1a20, 0.3, 3.4, 0.3, g, 0);
    part(new T.ConeGeometry(0.35, 0.3, 20, 1, true), toon(0x2E6F73, { side: T.DoubleSide }), 0.3, 2.7, 0.3, g, 0);
    const bm = new T.MeshBasicMaterial({ color: 0xfff1c9 }); glow.bulb.push(bm);
    const bulb = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), bm); bulb.position.set(0.3, 2.56, 0.3); g.add(bulb);
    const l = new T.PointLight(0xffd08a, 0, 9, 1.4); l.position.set(0.3, 2.4, 0.4); g.add(l); glow.lights.push([l, 7, 2]);
    return { g, stand: 0.95, target: V(0, 1.25, 0.2), dist: 6.2, indoor: true };
  },
  port(glow) {
    const g = new T.Group();
    const water = part(new T.PlaneGeometry(80, 40), toon(0x2f7fb8), 0, -0.25, -21, g, 0); water.rotation.x = -Math.PI / 2; glow.water = water;
    part(box(60, 0.5, 6), 0xcfc6b4, 0, -0.25, 2.6, g, 0.03);
    for (let i = -6; i <= 6; i++) part(box(0.7, 0.02, 5.9), i % 2 ? 0xc2b8a4 : 0xd6cdbb, i * 1.6, 0.01, 2.6, g, 0);
    for (const x of [-2.6, -0.6, 2.2, 4.4]) { const b = part(new T.CylinderGeometry(0.12, 0.15, 0.4, 10), 0x2b2f3a, x, 0.2, -0.15, g, 0.015); part(new T.SphereGeometry(0.13, 10, 8), 0x2b2f3a, 0, 0.2, 0, b, 0); }
    glow.boats = [];
    for (const [x, z, c] of [[-3, -2.2, 0xd9342b], [1.5, -3.4, 0xF2C230], [5.2, -2.6, 0xffffff]]) {
      const bt = new T.Group(); bt.position.set(x, -0.2, z); g.add(bt); glow.boats.push(bt);
      const hull = part(new T.CapsuleGeometry(0.45, 1.5, 4, 12), c, 0, 0.15, 0, bt, 0.03); hull.rotation.z = Math.PI / 2; hull.scale.set(0.55, 1, 0.9);
      part(box(0.7, 0.45, 0.6), 0xf4f1ea, -0.2, 0.55, 0, bt, 0.02);
      part(new T.CylinderGeometry(0.03, 0.03, 1.8, 6), 0x5a4632, 0.35, 1.2, 0, bt, 0.01);
    }
    const lh = new T.Group(); lh.position.set(-5.2, 0, -5.5); g.add(lh);
    part(new T.CylinderGeometry(1.4, 1.6, 0.6, 20), 0x9a948a, 0, 0, 0, lh, 0.03);
    for (let i = 0; i < 5; i++) part(new T.CylinderGeometry(0.62 - i * 0.07, 0.69 - i * 0.07, 0.9, 20), i % 2 ? 0xffffff : 0xd9342b, 0, 0.75 + i * 0.9, 0, lh, 0.025);
    part(new T.CylinderGeometry(0.45, 0.45, 0.55, 16), 0x2b2f3a, 0, 5.2, 0, lh, 0.02);
    const bm = new T.MeshBasicMaterial({ color: 0xfff1c9 }); glow.bulb.push(bm);
    const lamp = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.42, 16), bm); lamp.position.y = 5.2; lh.add(lamp);
    part(new T.ConeGeometry(0.55, 0.5, 16), 0xd9342b, 0, 5.7, 0, lh, 0.02);
    const beamM = new T.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const beam = new T.Mesh(new T.ConeGeometry(1.4, 16, 24, 1, true), beamM); beam.geometry.translate(0, -8, 0); beam.rotation.z = Math.PI / 2;
    const rot = new T.Group(); rot.position.y = 5.2; rot.add(beam); lh.add(rot); glow.beam = [rot, beamM];
    const l = new T.PointLight(0xffe0a0, 0, 12, 1.2); l.position.y = 5.2; lh.add(l); glow.lights.push([l, 14]);
    g.add(streetLamp(3.2, 4.6, glow));
    for (const [x, z] of [[4.6, 1.0], [5.0, 1.5]]) part(box(0.55, 0.45, 0.55), 0xa8743e, x, 0.22, z, g, 0.02);
    return { g, stand: 1.6, target: V(0, 1.3, 0.4), dist: 7.6 };
  },
  boulangerie(glow) {
    const g = new T.Group();
    const floor = part(new T.PlaneGeometry(14, 10), new T.MeshToonMaterial({ gradientMap: grad, map: (() => { const t = canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#f4f1ea' : '#3a3f4a'; c.fillRect(i * 32, j * 32, 32, 32); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 5); return t; })() }), 0, 0, 0, g, 0);
    floor.rotation.x = -Math.PI / 2;
    part(box(14, 4.2, 0.2), 0xf3d1c8, 0, 2.1, -2.6, g, 0);
    const sign = new T.Mesh(new T.PlaneGeometry(2.8, 0.7), new T.MeshBasicMaterial({ map: signTex('BOULANGERIE', '#d9342b', '#ffffff') })); sign.position.set(0, 3.2, -2.48); g.add(sign);
    for (const y of [1.3, 2.05]) {
      part(box(5, 0.08, 0.5), 0x8a5a3a, 0, y, -2.25, g, 0.015);
      for (let i = 0; i < 9; i++) { const br = part(new T.CapsuleGeometry(0.09, 0.45, 4, 10), 0xd99a4a, -2.1 + i * 0.52, y + 0.13, -2.25, g, 0.012); br.rotation.z = Math.PI / 2 + (i % 2 ? 0.2 : -0.2); }
    }
    const counter = new T.Group(); counter.position.set(0, 0, -0.9); g.add(counter);
    part(box(3.4, 1.0, 0.8), 0x3a5a8a, 0, 0.5, 0, counter, 0.03);
    part(box(3.4, 0.06, 0.9), 0xf4f1ea, 0, 1.03, 0, counter, 0.015);
    for (let i = 0; i < 5; i++) { const b = part(new T.SphereGeometry(0.16, 14, 10), 0xc8843a, -1.2 + i * 0.6, 1.14, 0.1, counter, 0.015); b.scale.y = 0.6; }
    const cake = part(new T.CylinderGeometry(0.22, 0.22, 0.2, 18), 0xf08fb0, 1.3, 1.17, -0.1, counter, 0.015);
    part(new T.SphereGeometry(0.06, 10, 8), 0xd9342b, 0, 0.14, 0, cake, 0);
    for (const x of [-1.4, 1.4]) {
      part(new T.CylinderGeometry(0.01, 0.01, 1, 4), 0x1b1a20, x, 3.6, 0, g, 0);
      part(new T.ConeGeometry(0.3, 0.26, 18, 1, true), toon(0xF2C230, { side: T.DoubleSide }), x, 3.0, 0, g, 0);
      const bm = new T.MeshBasicMaterial({ color: 0xfff1c9 }); glow.bulb.push(bm);
      const b = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), bm); b.position.set(x, 2.86, 0); g.add(b);
      const l = new T.PointLight(0xffd08a, 0, 7, 1.4); l.position.set(x, 2.7, 0.2); g.add(l); glow.lights.push([l, 5, 1.6]);
    }
    return { g, stand: 0.25, target: V(0, 1.3, -0.2), dist: 6.4, indoor: true };
  },
};

// ------------------------------------------------------------------ ambiances
const MOODS = {
  jour: { sky: ['#6fb6ea', '#d6efff'], hemi: [0xffffff, 0x6b8f5a, 1.6], sun: [0xfff3dc, 2.6, [5, 8, 6]], fog: 0xcfe9fb, night: 0 },
  crepuscule: { sky: ['#4e64b0', '#f7a47c'], hemi: [0xffd6c0, 0x4a3d5a, 1.1], sun: [0xffa66a, 2.0, [-7, 3, 5]], fog: 0xe9a48f, night: 0.6 },
  nuit: { sky: ['#0a1433', '#283d78'], hemi: [0x8fa6e0, 0x1a1f33, 0.55], sun: [0x9fb4ff, 0.55, [-4, 7, 4]], fog: 0x1a2850, night: 1 },
};
const skyTex = (a, b) => canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ------------------------------------------------------------------ studio
export function createStudio(canvas, o = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, o.maxDpr || 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(o.fov || 46, 1, 0.1, 200);
  const hemi = new T.HemisphereLight(0xffffff, 0x666666, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);
  scene.fog = new T.Fog(0xffffff, 16, 48);
  const stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = i % 3, a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.2; return [Math.cos(a) * Math.cos(e) * 60, Math.sin(e) * 60, Math.sin(a) * Math.cos(e) * 60 - 20][k]; }), 3)),
    new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0, fog: false }));
  scene.add(stars);
  const rain = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(600 * 6), 3)), new T.LineBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  const drops = Array.from({ length: 600 }, () => [Math.random() * 14 - 7, Math.random() * 8, Math.random() * 10 - 4]);

  const S = { decor: null, mood: 'nuit', mode: 'rires', cast: [], yaw: 0, drag: null, idle: 0, t: 0, visible: true, platform: null };
  let world = null, glow = null, info = null;

  function applyMood() {
    const m = MOODS[S.mood];
    scene.background = skyTex(m.sky[0], m.sky[1]);
    hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2] * (info?.indoor ? 1.15 : 1);
    sun.color.set(m.sun[0]); sun.intensity = m.sun[1] * (info?.indoor ? 0.7 : 1); sun.position.set(...m.sun[2]);
    scene.fog.color.set(m.fog);
    stars.material.opacity = m.night > 0.9 && !info?.indoor ? 0.9 : 0;
    if (!glow) return;
    const n = m.night;
    for (const w of glow.win) w.color.set(n > 0.5 ? 0xffd27a : 0xa9d4ef);
    for (const b of glow.bulb) b.color.set(n > 0.3 || info?.indoor ? 0xfff0b8 : 0xd8d2c4);
    if (glow.windowMap) { const [pm, sk] = glow.windowMap; pm.map = n > 0.5 ? sk.night : sk.day; pm.needsUpdate = true; }
  }
  function build(decor) {
    if (world) { scene.remove(world); world.traverse((x) => { if (x.isMesh && x.material !== INK) x.material.dispose?.(); }); }
    glow = { win: [], bulb: [], lights: [] };
    info = DECORS[decor](glow); world = info.g; scene.add(world);
    S.decor = decor; placeCast(); applyMood();
  }
  function placeCast() {
    if (!world) return;
    S.cast.forEach((c, i) => {
      world.add(c);
      const n = S.cast.length;
      c.position.set((i - (n - 1) / 2) * 0.95, 0, info.stand + (i % 2 ? -0.15 : 0.1));
    });
  }
  function setCast(people) {
    for (const c of S.cast) c.parent?.remove(c);
    S.cast = people.map(makePerson); placeCast(); setMode(S.mode);
    if (S.cast[0]) S.cast[0].userData.wave = 1.6;
  }
  function setMode(mode) {
    S.mode = mode;
    const e = { rires: 'joie', larmes: 'larmes', frissons: 'peur' }[mode];
    S.cast.forEach((c, i) => setExpr(c, i === 0 ? e : mode === 'rires' ? 'joie' : 'calme'));
    rain.visible = mode === 'larmes' && !info?.indoor;
    scene.fog.near = mode === 'frissons' ? 6 : 16; scene.fog.far = mode === 'frissons' ? 26 : 48;
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([e]) => { S.visible = e.isIntersecting; }).observe(canvas);
  canvas.addEventListener('pointerdown', (e) => { S.drag = [e.clientX, S.yaw]; S.idle = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (S.drag) S.yaw = Math.max(-1.1, Math.min(1.1, S.drag[1] - (e.clientX - S.drag[0]) * 0.006)); });
  const up = () => { S.drag = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('click', () => { const c = S.cast[0]; if (c) c.userData.wave = 1.4; });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.visible || !world) return;
    S.t += reduce ? dt * 0.3 : dt; const t = S.t;
    if (!S.drag) { S.idle += dt; if (S.idle > 2.5 && !reduce) S.yaw += (Math.sin(t * 0.18) * (o.sway ?? 0.35) - S.yaw) * Math.min(1, dt * 0.6); }
    const portrait = cam.aspect < 0.8, d = info.dist * (portrait ? 1.05 : 0.95) * (o.zoom || 1);
    const tg = info.target;
    cam.position.set(tg.x + Math.sin(S.yaw) * d, tg.y + (o.height ?? 0.9) + (portrait ? 0.1 : 0), tg.z + Math.cos(S.yaw) * d);
    cam.lookAt(tg.x, tg.y - (portrait ? 0.15 : 0), tg.z);
    const m = MOODS[S.mood];
    for (const [l, base, inside] of glow.lights) {
      let k = info.indoor && inside ? Math.max(m.night, 0.35) : m.night;
      if (S.mode === 'frissons') k *= 0.55 + 0.45 * (Math.sin(t * 23 + base) * Math.sin(t * 7.3) > -0.2 ? 1 : 0.1);
      l.intensity = base * k * (inside || 1);
    }
    if (glow.beam) { glow.beam[0].rotation.y = t * 0.7; glow.beam[1].opacity = 0.22 * m.night; }
    if (glow.boats) glow.boats.forEach((b, i) => { b.position.y = -0.2 + Math.sin(t * 1.3 + i * 2) * 0.05; b.rotation.z = Math.sin(t * 1.1 + i) * 0.04; });
    if (rain.visible) {
      const p = rain.geometry.attributes.position.array;
      drops.forEach((d0, i) => { d0[1] -= dt * 9; if (d0[1] < 0) d0[1] += 8; const x = d0[0] + cam.position.x * 0.3, z = d0[2]; p.set([x, d0[1], z, x - 0.03, d0[1] + 0.35, z], i * 6); });
      rain.geometry.attributes.position.needsUpdate = true;
    }
    if (S.platform) S.platform.rotation.y = Math.sin(t * 0.35) * 0.45;
    for (const c of S.cast) animPerson(c, t, dt, S.mode, S.yaw);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  return {
    setDecor: build,
    setMood(m) { S.mood = m; applyMood(); },
    setMode,
    setCast,
    get cast() { return S.cast.map((c) => c.userData.p); },
    wave() { const c = S.cast[0]; if (c) c.userData.wave = 1.4; },
    // scène « casting » : un plateau tournant sans décor
    casting(people) {
      glow = { win: [], bulb: [], lights: [] };
      const g = new T.Group(); world = g; scene.add(g);
      const plate = part(new T.CylinderGeometry(3.3, 3.4, 0.25, 48), 0xF2C230, 0, -0.125, 0, g, 0.035);
      plate.receiveShadow = true;
      const ring = new T.Group(); g.add(ring); S.platform = ring;
      info = { g, stand: 0, target: V(0, 0.95, 0.4), dist: 5.6 };
      S.mood = 'jour'; S.mode = 'casting'; applyMood(); scene.background = null; renderer.setClearColor(0x000000, 0); scene.fog = null;
      const set = (list) => {
        for (const c of S.cast) c.parent?.remove(c);
        S.cast = list.map(makePerson);
        S.cast.forEach((c, i) => { const n = S.cast.length, a = (i - (n - 1) / 2) * 0.5; c.position.set(Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6 - 1.7); c.rotation.y = a * 0.6; ring.add(c); setExpr(c, ['joie', 'calme', 'peur', 'joie', 'larmes', 'calme'][i % 6]); });
      };
      set(people);
      return set;
    },
  };
}
