// Studio 3D du site « Dans ma ville » : décors, personnages, ambiances et météo en direct, avec three.js (MIT).
// Code original : tout est construit à partir de formes simples, rendu « dessin animé »
// (ombrage en aplats + contour d'encre), visages dessinés sur une texture.
import * as T from 'three';

// ------------------------------------------------------------------ matériaux
const grad = (() => { const t = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new T.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const INK = new T.MeshBasicMaterial({ color: 0x1b1a20, side: T.BackSide });
const V = (x, y, z) => new T.Vector3(x, y, z);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function ink(m, t = 0.025) {
  m.geometry.computeBoundingBox();
  const s = m.geometry.boundingBox.getSize(V());
  const o = new T.Mesh(m.geometry, INK);
  o.scale.set((s.x + 2 * t) / Math.max(s.x, 1e-3), (s.y + 2 * t) / Math.max(s.y, 1e-3), (s.z + 2 * t) / Math.max(s.z, 1e-3));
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
const flat = (w, d, c, x, y, z, parent) => { const m = part(new T.PlaneGeometry(w, d), c, x, y, z, parent, 0); m.rotation.x = -Math.PI / 2; return m; };
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const glowMat = (glow, list = 'bulb') => { const m = new T.MeshBasicMaterial({ color: 0xfff1c9 }); glow[list].push(m); return m; };

// ------------------------------------------------------------------ visages
function drawFace(g, expr, blink, p) {
  g.clearRect(0, 0, 256, 256);
  g.save(); g.translate(128, 118); g.scale(1.3, 1.3); g.translate(-128, -128);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1b1a20'; g.fillStyle = '#1b1a20';
  if (p.beard) { g.fillStyle = p.hair; g.beginPath(); g.moveTo(70, 150); g.quadraticCurveTo(128, 250, 186, 150); g.quadraticCurveTo(128, 196, 70, 150); g.fill(); g.lineWidth = 3; g.stroke(); }
  const eyes = [[98, 122], [158, 122]];
  const happy = expr === 'joie' || expr === 'tendre';
  if (happy) { g.fillStyle = 'rgba(255,120,130,.45)'; for (const [x] of eyes) { g.beginPath(); g.ellipse(x + (x < 128 ? -16 : 16), 160, 15, 9, 0, 0, 7); g.fill(); } }
  g.fillStyle = '#1b1a20';
  for (const [x, y] of eyes) {
    if (blink) { g.lineWidth = 6; g.beginPath(); g.moveTo(x - 12, y + 2); g.quadraticCurveTo(x, y + 8, x + 12, y + 2); g.stroke(); continue; }
    if (expr === 'peur') {
      g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 17, 20, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#1b1a20'; g.beginPath(); g.arc(x, y + 2, 6, 0, 7); g.fill();
    } else if (happy) {
      g.lineWidth = 7; g.beginPath(); g.moveTo(x - 13, y + 4); g.quadraticCurveTo(x, y - 14, x + 13, y + 4); g.stroke();
    } else {
      g.beginPath(); g.ellipse(x, y, 11, 15, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, y - 6, 4, 0, 7); g.fill(); g.fillStyle = '#1b1a20';
    }
  }
  g.lineWidth = 7;
  for (const [x, y] of eyes) {
    const i = x < 128 ? 1 : -1;
    const [a, b] = { joie: [-36, -36], tendre: [-34, -34], larmes: [-30, -40], peur: [-40, -40], calme: [-32, -32] }[expr] || [-32, -32];
    g.beginPath(); g.moveTo(x - 15 * i, y + (expr === 'larmes' ? b + 6 : a)); g.lineTo(x + 13 * i, y + (expr === 'larmes' ? b - 2 : b)); g.stroke();
  }
  g.lineWidth = 6;
  if (expr === 'joie') {
    g.fillStyle = '#7a1f2b'; g.beginPath(); g.moveTo(104, 172); g.quadraticCurveTo(128, 214, 152, 172); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff8a8a'; g.beginPath(); g.ellipse(128, 192, 10, 5, 0, 0, 7); g.fill();
  } else if (expr === 'tendre') { g.beginPath(); g.moveTo(112, 178); g.quadraticCurveTo(128, 194, 144, 178); g.stroke(); }
  else if (expr === 'larmes') {
    g.beginPath(); g.moveTo(112, 190); g.quadraticCurveTo(128, 176, 144, 190); g.stroke();
    g.fillStyle = '#5ab4ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(92, 142); g.quadraticCurveTo(82, 162, 92, 166); g.quadraticCurveTo(102, 162, 92, 142); g.fill(); g.stroke();
  } else if (expr === 'peur') {
    g.beginPath(); g.moveTo(110, 186); for (let i = 1; i <= 6; i++) g.lineTo(110 + i * 6, 186 + (i % 2 ? -5 : 5)); g.stroke();
    g.fillStyle = '#9fd6ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(186, 70); g.quadraticCurveTo(176, 92, 186, 96); g.quadraticCurveTo(196, 92, 186, 70); g.fill(); g.stroke();
  } else { g.beginPath(); g.moveTo(114, 180); g.quadraticCurveTo(128, 190, 142, 180); g.stroke(); }
  if (p.mustache) { g.fillStyle = p.hair; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 162); g.quadraticCurveTo(100, 156, 92, 172); g.quadraticCurveTo(112, 168, 128, 170); g.quadraticCurveTo(144, 168, 164, 172); g.quadraticCurveTo(156, 156, 128, 162); g.fill(); g.stroke(); }
  if (p.glasses) { g.lineWidth = 5; for (const [x, y] of eyes) { g.beginPath(); g.arc(x, y, 25, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(123, 120); g.lineTo(133, 120); g.stroke(); }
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

// distribution prête à l'emploi (vitrine « Personnages »)
export const PRESETS = [
  { label: 'Inès, 10 ans', type: 'enfant', shirt: '#F2C230', pants: '#2b3a55', hair: '#2a1a12', style: 'queue' },
  { label: 'Mamie Odette', type: 'ancien', shirt: '#7b5aa6', pants: '#3a3a42', hair: '#efeee9', style: 'chignon', glasses: true, scarf: '#d9342b' },
  { label: 'Gaston, le facteur', type: 'adulte', shirt: '#3a7bd5', pants: '#24485e', hair: '#5a3a22', style: 'court', cap: '#2b3a55', mustache: true },
  { label: 'Capucine, la boulangère', type: 'adulte', shirt: '#ffffff', pants: '#5a4632', hair: '#b5652a', style: 'chignon', apron: '#f08fb0', wide: 1.15 },
  { label: 'Malik, 9 ans', type: 'enfant', shirt: '#4f9d5d', pants: '#3a3a42', hair: '#1b1a20', style: 'boucles' },
  { label: 'Monsieur le maire', type: 'adulte', shirt: '#2b2f3a', pants: '#2b2f3a', hair: '#6b6f78', style: 'chauve', mustache: true, scarf: '#3a7bd5', wide: 1.25 },
  { label: 'Zoé, 7 ans', type: 'enfant', shirt: '#f08fb0', pants: '#24485e', hair: '#e8c26a', style: 'longs', bow: '#d9342b' },
  { label: 'Anatole, gardien du phare', type: 'ancien', shirt: '#2E6F73', pants: '#2b3a55', hair: '#a9a7a2', style: 'court', beard: true, cap: '#1b2a44' },
  { label: 'Nora, l\'institutrice', type: 'adulte', shirt: '#e07b39', pants: '#3a3a42', hair: '#2a1a12', style: 'longs', glasses: true, tall: 1.06 },
  { label: 'Théo, 15 ans', type: 'adulte', shirt: '#5ec2c6', pants: '#2b3a55', hair: '#5a3a22', style: 'herisse', tall: 0.94, wide: 0.9 },
  { label: 'Fatou, la fleuriste', type: 'adulte', shirt: '#F2C230', pants: '#4f9d5d', hair: '#1b1a20', style: 'boucles', apron: '#4f9d5d' },
  { label: 'Papi Marcel', type: 'ancien', shirt: '#8a6a4a', pants: '#5a4632', hair: '#d9d6d0', style: 'chauve', hat: '#2b2f3a', glasses: true },
].map((p) => ({ wide: 1, tall: 1, ...p, name: p.label.split(',')[0] }));

export function randomPerson(force) {
  const r = Math.random(), type = force || (r < 0.38 ? 'enfant' : r < 0.78 ? 'adulte' : 'ancien');
  const sx = Math.random() < 0.5 ? 'f' : 'm';
  const p = { type, shirt: pick(SHIRTS), pants: pick(PANTS), hair: type === 'ancien' ? pick(['#d9d6d0', '#efeee9', '#a9a7a2']) : pick(HAIR),
    style: type === 'ancien' ? pick(['chignon', 'chauve', 'court', 'boucles']) : pick(['court', 'chignon', 'queue', 'longs', 'boucles', 'herisse', 'court']),
    glasses: type !== 'enfant' && Math.random() < 0.4, cap: Math.random() < 0.15 ? pick(SHIRTS) : null,
    scarf: Math.random() < 0.2 ? pick(SHIRTS) : null, hat: type === 'ancien' && Math.random() < 0.3 ? pick(['#2b2f3a', '#5a4632']) : null,
    mustache: sx === 'm' && type !== 'enfant' && Math.random() < 0.3, beard: sx === 'm' && type !== 'enfant' && Math.random() < 0.15,
    bow: sx === 'f' && type === 'enfant' && Math.random() < 0.4 ? pick(SHIRTS) : null,
    wide: type === 'enfant' ? 1 : 0.9 + Math.random() * 0.35, tall: type === 'enfant' ? 1 : 0.95 + Math.random() * 0.12 };
  if (sx === 'm' && ['chignon', 'longs', 'queue'].includes(p.style)) p.style = pick(['court', 'herisse', 'boucles']);
  if (p.hat || p.style === 'longs') p.cap = null;
  if (type === 'enfant') { p.name = pick(sx === 'f' ? F : M); p.label = `${p.name}, ${7 + Math.floor(Math.random() * 6)} ans`; }
  else if (type === 'ancien') { p.name = pick(OLD[sx]); p.label = p.name; }
  else { p.name = pick(sx === 'f' ? F : M); p.label = `${p.name}, ${pick(JOBS[sx])}`; }
  return p;
}

export function makePerson(p) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const k = p.type === 'enfant' ? 0.78 : 1;
  body.scale.set(k * (p.wide || 1), k * (p.tall || 1), k);
  const dark = toon(0x1b1a20);
  const legs = [];
  for (const s of [-1, 1]) {
    const lp = new T.Group(); lp.position.set(s * 0.09, 0.56, 0); body.add(lp);
    part(new T.CylinderGeometry(0.03, 0.03, 0.56, 8), dark, 0, -0.28, 0, lp, 0);
    const shoe = part(new T.SphereGeometry(0.07, 14, 10), dark, 0, -0.53, 0.035, lp, 0); shoe.scale.set(1, 0.6, 1.4);
    legs.push(lp);
  }
  part(new T.CylinderGeometry(0.2, 0.205, 0.16, 20), p.pants, 0, 0.6, 0, body, 0.022);
  const torso = part(new T.CapsuleGeometry(0.21, 0.32, 6, 18), p.shirt, 0, 0.86, 0, body, 0.025);
  torso.scale.z = 0.85;
  if (p.apron) part(box(0.3, 0.4, 0.03), p.apron, 0, 0.74, 0.18, body, 0.012);
  if (p.scarf) { const sc = part(new T.TorusGeometry(0.15, 0.055, 8, 22), p.scarf, 0, 1.12, 0, body, 0.012); sc.rotation.x = Math.PI / 2; part(box(0.09, 0.22, 0.05), p.scarf, 0.08, 0.98, 0.16, body, 0.01); }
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
  const cap = (th, mat = hairSide) => { const m = new T.Mesh(new T.SphereGeometry(R * 1.06, 32, 16, 0, Math.PI * 2, 0, th), mat); m.castShadow = true; head.add(m); return m; };
  if (!['chauve', 'boucles', 'herisse'].includes(p.style)) cap(p.style === 'longs' ? 1.0 : 1.1);
  if (p.style === 'chignon') part(new T.SphereGeometry(0.12, 16, 12), hm, 0, R * 0.92, -R * 0.45, head, 0.02);
  if (p.style === 'queue') { const q = part(new T.CapsuleGeometry(0.065, 0.2, 4, 10), hm, 0, -0.02, -R * 1.08, head, 0.02); q.rotation.x = 0.35; }
  if (p.style === 'longs') { const b = new T.Mesh(new T.SphereGeometry(R * 1.09, 32, 16, Math.PI, Math.PI, 0, 2.15), hairSide); b.castShadow = true; head.add(b); }
  if (p.style === 'boucles') for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, e = i % 2 ? 0.55 : 0.9; part(new T.SphereGeometry(0.1, 12, 10), hm, Math.cos(a) * R * Math.sin(e), R * Math.cos(e) * 1.02, Math.sin(a) * R * Math.sin(e) - 0.03, head, 0.018); }
  if (p.style === 'herisse') { cap(0.8); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; const s = part(new T.ConeGeometry(0.07, 0.2, 8), hm, Math.sin(a) * 0.17, R * 0.98, Math.cos(a) * 0.05 - 0.04, head, 0); s.rotation.z = -a * 0.8; } }
  if (p.style === 'chauve') for (const s of [-1, 1]) part(new T.SphereGeometry(0.08, 12, 10), hm, s * R * 0.92, -0.02, -0.05, head, 0.015);
  if (p.bow) for (const s of [-1, 1]) part(new T.SphereGeometry(0.06, 10, 8), p.bow, R * 0.55 + s * 0.06, R * 0.8, 0.05, head, 0.01);
  if (p.cap) { cap(0.95, toon(p.cap, { side: T.DoubleSide })); const v = part(new T.CylinderGeometry(0.2, 0.2, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), p.cap, 0, R * 0.42, R * 0.55, head, 0.012); v.rotation.x = 0.12; }
  if (p.hat) { part(new T.CylinderGeometry(0.42, 0.42, 0.03, 28), p.hat, 0, R * 0.72, 0, head, 0.015); part(new T.CylinderGeometry(0.24, 0.26, 0.26, 24), p.hat, 0, R * 0.72 + 0.14, 0, head, 0.018); }
  g.userData = { body, head, arms, legs, ftex, ctx: c.getContext('2d'), p, expr: '', blink: false, ph: Math.random() * 10, nextBlink: 1 + Math.random() * 2, wave: 0, walk: 0 };
  setExpr(g, 'calme');
  return g;
}
export function setExpr(g, expr) {
  const u = g.userData; if (u.expr === expr) return;
  u.expr = expr; drawFace(u.ctx, expr, u.blink, u.p); u.ftex.needsUpdate = true;
}
function animPerson(g, t, dt, mode, camYaw) {
  const u = g.userData;
  u.nextBlink -= dt;
  const bl = u.nextBlink < 0 && u.nextBlink > -0.13;
  if (u.nextBlink < -0.13) u.nextBlink = 1.5 + Math.random() * 2.5;
  if (bl !== u.blink) { u.blink = bl; drawFace(u.ctx, u.expr, bl, u.p); u.ftex.needsUpdate = true; }
  const k = u.p.type === 'enfant' ? 0.78 : 1;
  const [l, r] = u.arms, [la, lb] = u.legs;
  if (u.walk) {
    const s = Math.sin(t * 7 + u.ph);
    la.rotation.x = s * 0.5; lb.rotation.x = -s * 0.5; l.rotation.x = -s * 0.45; r.rotation.x = s * 0.45;
    l.rotation.z = -0.15; r.rotation.z = 0.15;
    u.body.position.y = Math.abs(Math.cos(t * 7 + u.ph)) * 0.04; u.head.rotation.y = 0; return;
  }
  la.rotation.x = lb.rotation.x = 0;
  const b = Math.sin(t * 2.1 + u.ph);
  u.body.position.y = mode === 'rires' ? Math.max(0, Math.sin(t * 5 + u.ph)) * 0.1 : 0;
  u.body.scale.y = k * (u.p.tall || 1) * (1 + b * 0.012);
  u.head.rotation.y = camYaw * 0.5 + Math.sin(t * 0.7 + u.ph) * 0.12;
  u.head.rotation.z = mode === 'larmes' ? -0.08 : mode === 'tendresse' ? 0.16 * Math.sign(Math.sin(u.ph)) : Math.sin(t * 0.9 + u.ph) * 0.05;
  u.head.position.y = 1.42 + (mode === 'frissons' ? Math.sin(t * 40) * 0.004 : 0);
  if (u.wave > 0) { u.wave -= dt; r.rotation.z = 2.5 + Math.sin(t * 12) * 0.3; }
  else r.rotation.z = 0.28 + Math.sin(t * 1.3 + u.ph) * 0.05 + (mode === 'rires' ? 0.6 : 0);
  l.rotation.z = -0.28 - Math.sin(t * 1.3 + u.ph) * 0.05 - (mode === 'rires' ? 0.6 : 0);
  if (mode === 'frissons') { l.rotation.z = -0.1; r.rotation.z = 0.1; l.rotation.x = r.rotation.x = -0.5; } else l.rotation.x = r.rotation.x = 0;
}

// ------------------------------------------------------------------ éléments de décor
function house(x, z, wall, door, roofC, glow, storeys = 1) {
  const h = new T.Group(); h.position.set(x, 0, z);
  const H = storeys === 2 ? 3.6 : 2.3;
  part(box(3, H, 2.6), wall, 0, H / 2, 0, h, 0.03);
  const sh = new T.Shape(); sh.moveTo(-1.75, 0); sh.lineTo(0, 1.25); sh.lineTo(1.75, 0); sh.lineTo(-1.75, 0);
  const rg = new T.ExtrudeGeometry(sh, { depth: 2.9, bevelEnabled: false }); rg.translate(0, 0, -1.45);
  part(rg, roofC, 0, H, 0, h, 0.03);
  part(box(0.35, 0.7, 0.35), 0x9a5a48, 0.9, H + 0.8, -0.4, h, 0.02);
  part(box(0.62, 1.15, 0.08), door, -0.55, 0.58, 1.31, h, 0.02);
  part(box(1.4, 0.08, 0.8), 0xffffff, -0.55, 1.42, 1.62, h, 0.02);
  for (const s of [-1, 1]) part(box(0.07, 1.42, 0.07), 0xffffff, -0.55 + s * 0.62, 0.71, 1.95, h, 0.015);
  part(box(1.2, 0.14, 0.7), 0xd8d2c4, -0.55, 0.07, 1.62, h, 0.015);
  const wins = [[0.75, 0.95], [-0.75, 1.85], [0.75, 1.85]];
  if (storeys === 2) wins.push([-0.75, 3.0], [0.75, 3.0]);
  for (const [wx, wy] of wins) {
    part(box(0.72, 0.62, 0.06), 0xffffff, wx, wy, 1.31, h, 0.015);
    const m = new T.MeshBasicMaterial({ color: 0xa9d4ef }); glow.win.push(m);
    const pane = new T.Mesh(box(0.58, 0.48, 0.04), m); pane.position.set(wx, wy, 1.34); h.add(pane);
    part(box(0.04, 0.5, 0.05), 0xffffff, wx, wy, 1.36, h, 0);
  }
  part(box(0.12, 0.18, 0.1), 0x2b2b30, 0.0, 1.15, 1.36, h, 0.012);
  const bulb = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), glowMat(glow)); bulb.position.set(0, 1.1, 1.43); h.add(bulb);
  const l = new T.PointLight(0xffc870, 0, 3.5, 1.6); l.position.set(0, 1.05, 1.7); h.add(l); glow.lights.push([l, 3.2]);
  return h;
}
function tree(x, z, s = 1, pine = false) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  part(new T.CylinderGeometry(0.09, 0.13, 1.2, 8), 0x7a5232, 0, 0.6, 0, g, 0.02);
  if (pine) { part(new T.ConeGeometry(0.8, 1.4, 10), 0x3f7f4a, 0, 1.5, 0, g, 0.03); part(new T.ConeGeometry(0.6, 1.1, 10), 0x4a9155, 0, 2.2, 0, g, 0.03); }
  else { part(new T.SphereGeometry(0.7, 16, 12), 0x5f9e4f, 0, 1.55, 0, g, 0.03); part(new T.SphereGeometry(0.5, 16, 12), 0x6fb35c, 0.35, 1.95, 0.1, g, 0.03); }
  return g;
}
function streetLamp(x, z, glow) {
  const g = new T.Group(); g.position.set(x, 0, z);
  part(new T.CylinderGeometry(0.04, 0.06, 2.6, 8), 0x2b2f3a, 0, 1.3, 0, g, 0.015);
  part(new T.CylinderGeometry(0.16, 0.12, 0.22, 8), 0x2b2f3a, 0, 2.66, 0, g, 0.015);
  const b = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), glowMat(glow)); b.position.y = 2.5; g.add(b);
  const l = new T.PointLight(0xffd08a, 0, 7, 1.5); l.position.y = 2.4; g.add(l); glow.lights.push([l, 9]);
  return g;
}
function pendant(g, glow, x, y, z, color) {
  part(new T.CylinderGeometry(0.01, 0.01, 1.2, 4), 0x1b1a20, x, y + 0.75, z, g, 0);
  part(new T.ConeGeometry(0.32, 0.28, 20, 1, true), toon(color, { side: T.DoubleSide }), x, y + 0.14, z, g, 0);
  const b = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glowMat(glow)); b.position.set(x, y, z); g.add(b);
  const l = new T.PointLight(0xffd08a, 0, 8, 1.4); l.position.set(x, y - 0.15, z + 0.2); g.add(l); glow.lights.push([l, 6, 1.6]);
}
function textTex(w, h, draw) { return new T.MeshBasicMaterial({ map: canvasTex(w, h, draw) }); }
function skyline(night) {
  return canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0e1a3e' : '#7cc4f0'); gr.addColorStop(1, night ? '#2a3f7a' : '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0, s = 7;
    while (x < w) { s = (s * 9301 + 49297) % 233280; const bw = 40 + (s % 50), bh = 60 + (s % 130); g.fillStyle = night ? '#1b2650' : '#9db7cc'; g.fillRect(x, h - bh, bw, bh);
      if (night) for (let yy = h - bh + 10; yy < h - 8; yy += 16) for (let xx = x + 6; xx < x + bw - 8; xx += 12) if ((xx * 7 + yy * 3 + s) % 5 < 2) { g.fillStyle = '#ffd36b'; g.fillRect(xx, yy, 5, 7); }
      x += bw + 4; }
  });
}
function windowView(g, glow, x, y, z, w, h, rotY = 0) {
  const fr = part(box(w + 0.2, h + 0.2, 0.12), 0xffffff, x, y, z, g, 0.02); fr.rotation.y = rotY;
  const sky = { day: skyline(false), night: skyline(true) };
  const pm = new T.MeshBasicMaterial({ map: sky.day }); glow.views.push([pm, sky]);
  const pane = new T.Mesh(new T.PlaneGeometry(w, h), pm); pane.position.set(0, 0, 0.07); fr.add(pane);
  const bar = part(box(0.05, h, 0.06), 0xffffff, 0, 0, 0.09, fr, 0); bar.castShadow = false;
}
function street(g, glow, xs) {
  flat(80, 50, 0x6aa84f, 0, 0, 0, g);
  flat(80, 2.6, 0x3b3f4a, 0, 0.01, 3.6, g);
  for (let i = -20; i < 21; i++) flat(0.9, 0.12, 0xf2e3a0, i * 2, 0.02, 3.6, g);
  part(box(80, 0.12, 1.3), 0xe4ddd0, 0, 0.06, 1.75, g, 0);
  const walls = [0xf3d1c8, 0xcfe3f2, 0xf6e3b4, 0xd9e8cf, 0xe8dcc0, 0xf0d8e8], doors = [0x2f5a8a, 0xd9342b, 0x2f6a4a, 0x3a3a42, 0xe0a020], roofs = [0x6b3a2e, 0x4a4f5a, 0x5a5048, 0x3a4a5a];
  xs.forEach((x, i) => g.add(house(x, -1.25, walls[i % walls.length], doors[i % doors.length], roofs[i % roofs.length], glow, i % 3 === 1 ? 2 : 1)));
  return g;
}

// ------------------------------------------------------------------ décors
export const DECOR_LIST = [
  ['rue', 'La rue'], ['salon', 'Le salon'], ['port', 'Le port'], ['boulangerie', 'La boulangerie'],
  ['ecole', 'L\'école'], ['plage', 'La plage'], ['foret', 'La forêt'],
  ['parc', 'Le parc'], ['marche', 'Le marché'], ['gare', 'La gare'], ['bibliotheque', 'La bibliothèque'], ['fete', 'La fête foraine'],
];
// guirlande d'ampoules entre deux points
function garland(g, glow, a, b, n = 9, sag = 0.35) {
  for (let i = 0; i <= n; i++) {
    const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * sag;
    const m = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), glowMat(glow)); m.position.copy(p); g.add(m);
  }
  const mid = a.clone().lerp(b, 0.5); mid.y -= sag;
  const l = new T.PointLight(0xffd08a, 0, 6, 1.5); l.position.copy(mid); g.add(l); glow.lights.push([l, 5]);
}
function bench(g, x, z, rotY = 0, c = 0x2f6a4a) {
  const b = new T.Group(); b.position.set(x, 0, z); b.rotation.y = rotY; g.add(b);
  part(box(1.5, 0.08, 0.45), c, 0, 0.45, 0, b, 0.015); part(box(1.5, 0.4, 0.06), c, 0, 0.72, -0.2, b, 0.015);
  for (const s of [-0.65, 0.65]) part(box(0.06, 0.45, 0.4), 0x2b2f3a, s, 0.22, 0, b, 0.01);
  return b;
}
function stripes(c1, c2, n = 8) { return new T.MeshToonMaterial({ gradientMap: grad, map: canvasTex(128, 32, (c, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? c2 : c1; c.fillRect(i * w / n, 0, w / n + 1, h); } }) }); }
const DECORS = {
  rue(glow) {
    const g = street(new T.Group(), glow, [-3.6, 0, 3.6]);
    g.add(tree(-5.9, -0.2, 1.1), tree(5.8, 0.1, 1), tree(-1.8, -3.6, 1.3), tree(2.2, -3.7, 1.2));
    g.add(streetLamp(-2.4, 2.35, glow), streetLamp(2.4, 2.35, glow));
    const mb = part(box(0.25, 0.22, 0.35), 0x2f6fe0, 1.25, 0.95, 1.4, g, 0.015); part(new T.CylinderGeometry(0.03, 0.03, 0.85, 6), 0x2b2f3a, 0, -0.5, 0, mb, 0);
    return { g, stand: 1.75, target: V(0, 1.2, 0.6), dist: 7.4 };
  },
  salon(glow) {
    const g = new T.Group();
    flat(14, 10, 0xb07a48, 0, 0, 0, g);
    part(box(14, 4, 0.2), 0xe9d8b8, 0, 2, -2.3, g, 0);
    part(box(0.2, 4, 10), 0xe2cba3, -4.2, 2, 2.4, g, 0);
    windowView(g, glow, 0.6, 2.05, -2.16, 2.4, 1.5);
    const sofa = new T.Group(); sofa.position.set(0, 0, -1.3); g.add(sofa);
    part(box(2.8, 0.45, 0.95), 0x3a7bd5, 0, 0.32, 0, sofa, 0.03); part(box(2.8, 0.75, 0.3), 0x3a7bd5, 0, 0.75, -0.4, sofa, 0.03);
    for (const s of [-1, 1]) part(box(0.3, 0.6, 0.95), 0x2f68b8, s * 1.4, 0.45, 0, sofa, 0.03);
    const rug = part(new T.CylinderGeometry(1.8, 1.8, 0.02, 40), 0xd9342b, 0, 0.01, 0.6, g, 0); rug.scale.z = 0.55;
    part(box(1.1, 0.06, 0.6), 0xf4f1ea, 0, 0.42, 0.05, g, 0.02);
    for (const [a, b] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.32], [0.48, 0.32]]) part(box(0.05, 0.4, 0.05), 0x5a4632, a, 0.2, b, g, 0);
    part(box(0.7, 0.85, 0.06), 0x8a6a4a, -2.3, 2.2, -2.17, g, 0.02);
    const art = new T.Mesh(new T.PlaneGeometry(0.56, 0.7), textTex(128, 160, (c) => { c.fillStyle = '#9fd2a8'; c.fillRect(0, 0, 128, 160); c.fillStyle = '#F2C230'; c.beginPath(); c.arc(64, 62, 26, 0, 7); c.fill(); c.fillStyle = '#D9342B'; c.fillRect(34, 92, 60, 70); }));
    art.position.set(-2.3, 2.2, -2.13); g.add(art);
    const pot = part(new T.CylinderGeometry(0.22, 0.17, 0.4, 14), 0xd96b3a, 3.1, 0.2, -1.6, g, 0.02);
    part(new T.SphereGeometry(0.42, 14, 12), 0x4f9d5d, 0, 0.55, 0, pot, 0.025);
    pendant(g, glow, 0.3, 2.56, 0.3, 0x2E6F73);
    return { g, stand: 0.95, target: V(0, 1.25, 0.2), dist: 6.2, indoor: true };
  },
  port(glow) {
    const g = new T.Group();
    const water = part(new T.PlaneGeometry(90, 40), toon(0x2f7fb8), 0, -0.25, -21, g, 0); water.rotation.x = -Math.PI / 2;
    part(box(60, 0.5, 6), 0xcfc6b4, 0, -0.25, 2.6, g, 0.03);
    for (let i = -6; i <= 6; i++) part(box(0.7, 0.02, 5.9), i % 2 ? 0xc2b8a4 : 0xd6cdbb, i * 1.6, 0.01, 2.6, g, 0);
    for (const x of [-2.6, -0.6, 2.2, 4.4]) { const b = part(new T.CylinderGeometry(0.12, 0.15, 0.4, 10), 0x2b2f3a, x, 0.2, -0.15, g, 0.015); part(new T.SphereGeometry(0.13, 10, 8), 0x2b2f3a, 0, 0.2, 0, b, 0); }
    for (const [x, z, c] of [[-3, -2.2, 0xd9342b], [1.5, -3.4, 0xF2C230], [5.2, -2.6, 0xffffff]]) {
      const bt = new T.Group(); bt.position.set(x, -0.2, z); g.add(bt); glow.bob.push(bt);
      const hull = part(new T.CapsuleGeometry(0.45, 1.5, 4, 12), c, 0, 0.15, 0, bt, 0.03); hull.rotation.z = Math.PI / 2; hull.scale.set(0.55, 1, 0.9);
      part(box(0.7, 0.45, 0.6), 0xf4f1ea, -0.2, 0.55, 0, bt, 0.02);
      part(new T.CylinderGeometry(0.03, 0.03, 1.8, 6), 0x5a4632, 0.35, 1.2, 0, bt, 0.01);
    }
    const lh = new T.Group(); lh.position.set(-5.2, 0, -5.5); g.add(lh);
    part(new T.CylinderGeometry(1.4, 1.6, 0.6, 20), 0x9a948a, 0, 0, 0, lh, 0.03);
    for (let i = 0; i < 5; i++) part(new T.CylinderGeometry(0.62 - i * 0.07, 0.69 - i * 0.07, 0.9, 20), i % 2 ? 0xffffff : 0xd9342b, 0, 0.75 + i * 0.9, 0, lh, 0.025);
    part(new T.CylinderGeometry(0.45, 0.45, 0.55, 16), 0x2b2f3a, 0, 5.2, 0, lh, 0.02);
    const lamp = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.42, 16), glowMat(glow)); lamp.position.y = 5.2; lh.add(lamp);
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
    const tiles = canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#f4f1ea' : '#3a3f4a'; c.fillRect(i * 32, j * 32, 32, 32); } });
    tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(7, 5);
    flat(14, 10, new T.MeshToonMaterial({ gradientMap: grad, map: tiles }), 0, 0, 0, g);
    part(box(14, 4.2, 0.2), 0xf3d1c8, 0, 2.1, -2.6, g, 0);
    const sign = new T.Mesh(new T.PlaneGeometry(2.8, 0.7), textTex(512, 128, (c, w, h) => { c.fillStyle = '#d9342b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 64px "Plus Jakarta Sans", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOULANGERIE', w / 2, h / 2 + 4); }));
    sign.position.set(0, 3.2, -2.48); g.add(sign);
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
    pendant(g, glow, -1.4, 2.86, 0, 0xF2C230); pendant(g, glow, 1.4, 2.86, 0, 0xF2C230);
    return { g, stand: 0.25, target: V(0, 1.3, -0.2), dist: 6.4, indoor: true };
  },
  ecole(glow) {
    const g = new T.Group();
    flat(14, 10, 0xc89a64, 0, 0, 0, g);
    part(box(14, 4, 0.2), 0xd9e8cf, 0, 2, -2.6, g, 0);
    part(box(0.2, 4, 10), 0xcfe0c4, 4.2, 2, 2.2, g, 0);
    part(box(3.6, 1.6, 0.1), 0x8a6a4a, -0.4, 2.15, -2.48, g, 0.02);
    const board = new T.Mesh(new T.PlaneGeometry(3.4, 1.4), textTex(512, 210, (c, w, h) => { c.fillStyle = '#2f4a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.85)'; c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '600 34px "Comic Sans MS", "Segoe Print", cursive'; c.fillText('Dans ma ville,', 30, 70); c.fillText('les règles sont bizarres.', 30, 120); c.lineWidth = 3; c.beginPath(); c.moveTo(30, 150); c.lineTo(330, 150); c.stroke(); c.font = '600 26px cursive'; c.fillText('2 + 2 = un canard', 300, 190); }));
    board.position.set(-0.4, 2.15, -2.42); g.add(board);
    windowView(g, glow, 4.08, 2.0, 0.4, 2.2, 1.4, -Math.PI / 2);
    const globe = part(new T.SphereGeometry(0.22, 18, 14), 0x3a7bd5, 2.6, 1.38, -1.7, g, 0.015);
    part(new T.CylinderGeometry(0.04, 0.12, 0.3, 10), 0x2b2f3a, 0, -0.32, 0, globe, 0);
    part(box(1.4, 0.8, 0.7), 0x8a5a3a, 2.6, 0.4, -1.7, g, 0.02);
    for (const x of [-2.2, 2.2]) for (const z of [-0.6, 1.2]) {
      part(box(1.1, 0.06, 0.6), 0xe8c48a, x, 0.72, z, g, 0.015);
      for (const [a, b] of [[-0.48, -0.25], [0.48, -0.25], [-0.48, 0.25], [0.48, 0.25]]) part(box(0.05, 0.7, 0.05), 0x5a5f6a, x + a, 0.35, z + b, g, 0);
      part(box(0.42, 0.05, 0.4), 0xd9342b, x, 0.45, z + 0.55, g, 0.01);
    }
    pendant(g, glow, -1.2, 3.0, 0.2, 0xffffff); pendant(g, glow, 1.6, 3.0, 0.2, 0xffffff);
    return { g, stand: 0.3, target: V(0, 1.3, 0), dist: 6.4, indoor: true };
  },
  plage(glow) {
    const g = new T.Group();
    flat(80, 30, 0xf0d9a8, 0, 0, 6, g);
    const sea = part(new T.PlaneGeometry(90, 40), toon(0x3aa0c8), 0, -0.05, -21.5, g, 0); sea.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 3; i++) { const f = flat(90, 0.18, 0xffffff, 0, 0.0 + i * 0.002, -1.6 - i * 1.4, g); glow.bob.push(f); }
    const huts = [0xd9342b, 0x3a7bd5, 0xF2C230, 0x4f9d5d];
    huts.forEach((c, i) => {
      const h = new T.Group(); h.position.set(-5 + i * 1.6, 0, -0.2); g.add(h);
      part(box(1.2, 1.7, 1.1), 0xffffff, 0, 0.85, 0, h, 0.025);
      for (let s = 0; s < 3; s++) part(box(0.2, 1.7, 1.12), c, -0.4 + s * 0.4, 0.85, 0, h, 0);
      const sh = new T.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0, 0.5); sh.lineTo(0.7, 0); sh.lineTo(-0.7, 0);
      const rg = new T.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false }); rg.translate(0, 0, -0.65);
      part(rg, 0x5a5048, 0, 1.7, 0, h, 0.02);
    });
    const um = new T.Group(); um.position.set(2.8, 0, 0.6); g.add(um);
    part(new T.CylinderGeometry(0.03, 0.03, 2.2, 6), 0xffffff, 0, 1.1, 0, um, 0.01);
    part(new T.ConeGeometry(1.2, 0.55, 12), 0xd9342b, 0, 2.25, 0, um, 0.025);
    part(new T.ConeGeometry(0.5, 0.25, 12), 0xffffff, 0, 2.45, 0, um, 0.015);
    flat(0.9, 1.8, 0x3a7bd5, 3.4, 0.01, 1.4, g);
    part(new T.SphereGeometry(0.2, 16, 12), 0xF2C230, 1.6, 0.2, 2.6, g, 0.015);
    const castle = part(box(0.6, 0.3, 0.6), 0xe0c288, -1.8, 0.15, 2.7, g, 0.015);
    for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) part(new T.CylinderGeometry(0.1, 0.12, 0.3, 10), 0xe0c288, a, 0.25, b, castle, 0.01);
    for (const [x, z, s] of [[6, -1, 1], [-7, 0.5, 0.8]]) { const r = part(new T.DodecahedronGeometry(0.6 * s), 0x8a8f96, x, 0.3, z, g, 0.025); r.scale.y = 0.6; }
    g.add(streetLamp(-2.6, 1.0, glow));
    return { g, stand: 1.9, target: V(0, 1.25, 0.8), dist: 7.4 };
  },
  foret(glow) {
    const g = new T.Group();
    flat(80, 50, 0x4f7f3f, 0, 0, 0, g);
    flat(1.6, 12, 0xb08a5a, 0, 0.01, 1, g);
    const spots = [[-3.2, -1.5, 1.3, 1], [-5, 0.5, 1.1, 0], [-2.2, -4, 1.6, 1], [3, -1.8, 1.2, 1], [5, 0.2, 1.4, 0], [1.8, -4.2, 1.5, 1], [-6.5, -3, 1.4, 1], [6.8, -3.4, 1.6, 1], [0, -6, 1.8, 1], [-4, 3, 0.9, 1], [4.2, 3.2, 1, 1]];
    for (const [x, z, s, p] of spots) g.add(tree(x, z, s, !!p));
    const cab = new T.Group(); cab.position.set(-0.4, 0, -2.6); g.add(cab);
    part(box(2.2, 1.6, 1.8), 0x8a5a3a, 0, 0.8, 0, cab, 0.03);
    for (let i = 0; i < 5; i++) part(box(2.24, 0.05, 1.84), 0x6b4428, 0, 0.2 + i * 0.32, 0, cab, 0);
    const sh = new T.Shape(); sh.moveTo(-1.35, 0); sh.lineTo(0, 0.9); sh.lineTo(1.35, 0); sh.lineTo(-1.35, 0);
    const rg = new T.ExtrudeGeometry(sh, { depth: 2.1, bevelEnabled: false }); rg.translate(0, 0, -1.05);
    part(rg, 0x3a4a5a, 0, 1.6, 0, cab, 0.03);
    part(box(0.5, 0.9, 0.06), 0x3a2a1a, 0.4, 0.45, 0.92, cab, 0.015);
    const m = new T.MeshBasicMaterial({ color: 0xa9d4ef }); glow.win.push(m);
    const w = new T.Mesh(box(0.45, 0.4, 0.04), m); w.position.set(-0.5, 0.95, 0.92); cab.add(w);
    for (const [x, z] of [[1.2, 2.2], [-1.4, 2.6], [2.4, 0.8]]) { const st = part(new T.CylinderGeometry(0.04, 0.05, 0.16, 8), 0xf4f1ea, x, 0.08, z, g, 0.008); part(new T.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, 1.5), 0xd9342b, 0, 0.08, 0, st, 0.008); }
    const fire = new T.Group(); fire.position.set(1.6, 0, 1.2); g.add(fire);
    for (let i = 0; i < 4; i++) { const l = part(new T.CylinderGeometry(0.05, 0.05, 0.6, 6), 0x6b4428, 0, 0.06, 0, fire, 0.01); l.rotation.set(Math.PI / 2, 0, i * Math.PI / 4); }
    const flame = new T.Mesh(new T.ConeGeometry(0.16, 0.45, 10), glowMat(glow, 'fire')); flame.position.y = 0.3; fire.add(flame); glow.flame = flame;
    const fl = new T.PointLight(0xff9a40, 0, 6, 1.4); fl.position.y = 0.6; fire.add(fl); glow.lights.push([fl, 7, 0, true]);
    return { g, stand: 2.0, target: V(0, 1.25, 0.9), dist: 7.2 };
  },
  parc(glow) {
    const g = new T.Group();
    flat(80, 50, 0x6aa84f, 0, 0, 0, g);
    const path = part(new T.CylinderGeometry(3.4, 3.4, 0.02, 48), 0xd9c9a3, 0, 0.01, 0.4, g, 0); path.scale.z = 0.6;
    const ft = new T.Group(); ft.position.set(0, 0, -2.4); g.add(ft);
    part(new T.CylinderGeometry(1.3, 1.4, 0.45, 32), 0xbfb8aa, 0, 0.22, 0, ft, 0.03);
    flat(2.3, 2.3, 0x5ab4e0, 0, 0.46, 0, ft).scale.set(1, 1, 1);
    part(new T.CylinderGeometry(0.12, 0.18, 1.1, 12), 0xbfb8aa, 0, 0.8, 0, ft, 0.02);
    part(new T.CylinderGeometry(0.5, 0.35, 0.18, 20), 0xbfb8aa, 0, 1.35, 0, ft, 0.02);
    const jet = part(new T.ConeGeometry(0.16, 0.7, 10), new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.75 }), 0, 1.75, 0, ft, 0); glow.bob.push(jet);
    bench(g, -3, -0.6, 0.5); bench(g, 3, -0.6, -0.5);
    const sw = new T.Group(); sw.position.set(5.2, 0, -2.2); g.add(sw);
    for (const s of [-1, 1]) { const p = part(new T.CylinderGeometry(0.05, 0.05, 2.3, 8), 0xd9342b, s * 1.1, 1.1, 0, sw, 0.012); p.rotation.z = s * 0.12; }
    part(new T.CylinderGeometry(0.05, 0.05, 2.4, 8), 0xd9342b, 0, 2.25, 0, sw, 0.012).rotation.z = Math.PI / 2;
    for (const x of [-0.45, 0.45]) { part(box(0.4, 0.05, 0.25), 0xF2C230, x, 0.55, 0, sw, 0.01); for (const s of [-0.17, 0.17]) part(box(0.015, 1.65, 0.015), 0x2b2f3a, x + s, 1.4, 0, sw, 0); }
    for (const [x, z, s] of [[-6, -1.5, 1.4], [-4.2, -4.5, 1.6], [3.8, -5, 1.5], [7.5, 0.5, 1.2], [-7.5, 1.5, 1.1], [0.8, -6.5, 1.7]]) g.add(tree(x, z, s));
    for (const [x, z] of [[-1.6, 2.4], [1.7, 2.6], [-4.5, 1.8]]) for (let i = 0; i < 5; i++) part(new T.SphereGeometry(0.07, 8, 6), [0xff8fa3, 0xF2C230, 0xffffff][i % 3], x + Math.cos(i * 1.3) * 0.3, 0.07, z + Math.sin(i * 1.3) * 0.2, g, 0);
    g.add(streetLamp(-1.9, -1.2, glow), streetLamp(2.1, -1.2, glow));
    return { g, stand: 1.4, target: V(0, 1.25, 0.4), dist: 7.4 };
  },
  marche(glow) {
    const g = new T.Group();
    const pav = canvasTex(256, 256, (c) => { c.fillStyle = '#b9ad9a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#9d9180'; c.lineWidth = 3; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) c.strokeRect(i * 32 + (j % 2) * 16, j * 32, 32, 32); });
    pav.wrapS = pav.wrapT = T.RepeatWrapping; pav.repeat.set(14, 10);
    flat(80, 50, new T.MeshToonMaterial({ gradientMap: grad, map: pav }), 0, 0, 0, g);
    const walls = [0xf3d1c8, 0xf6e3b4, 0xcfe3f2, 0xe8dcc0];
    [-6.6, -3.2, 3.2, 6.6].forEach((x, i) => g.add(house(x, -6.2, walls[i], 0x2f5a8a, 0x6b3a2e, glow, 2)));
    const fruits = [[0xd9342b, 0xffb020, 0x4f9d5d], [0xF2C230, 0xff8f3a, 0x8a4ab0], [0xe25a5a, 0x6fb35c, 0xffd34d]];
    [[-3.3, '#d9342b'], [0, '#3a7bd5'], [3.3, '#4f9d5d']].forEach(([x, col], k) => {
      const st = new T.Group(); st.position.set(x, 0, -2.2); g.add(st);
      part(box(2.6, 0.9, 1.0), 0x8a5a3a, 0, 0.45, 0, st, 0.025);
      for (const a of [-1.2, 1.2]) for (const b of [-0.45, 0.45]) part(box(0.07, 2.2, 0.07), 0xf4f1ea, a, 1.1, b, st, 0.01);
      const aw = part(box(2.9, 0.08, 1.5), stripes(col, '#ffffff'), 0, 2.25, 0.2, st, 0.02); aw.rotation.x = 0.22;
      for (let c = 0; c < 3; c++) {
        part(box(0.75, 0.22, 0.6), 0xc8a06a, -0.85 + c * 0.85, 1.0, 0.1, st, 0.012);
        for (let i = 0; i < 6; i++) part(new T.SphereGeometry(0.11, 10, 8), fruits[k][c], -1.05 + c * 0.85 + (i % 3) * 0.2, 1.18, i < 3 ? 0 : 0.22, st, 0.008);
      }
    });
    garland(g, glow, V(-5, 2.8, -1.2), V(0, 2.8, -1.2)); garland(g, glow, V(0, 2.8, -1.2), V(5, 2.8, -1.2));
    for (const [x, z] of [[4.8, 0.6], [5.3, 1.1], [-5, 0.9]]) part(box(0.55, 0.4, 0.45), 0xa8743e, x, 0.2, z, g, 0.015);
    g.add(streetLamp(-5.2, -0.6, glow), streetLamp(5.2, -0.6, glow));
    return { g, stand: 1.0, target: V(0, 1.3, 0.2), dist: 7.2 };
  },
  gare(glow) {
    const g = new T.Group();
    flat(80, 8, 0xcfc6b4, 0, 0, 2, g);
    part(box(80, 0.6, 0.4), 0xe4ddd0, 0, -0.3, -1.8, g, 0.02);
    flat(80, 0.25, 0xF2C230, 0, 0.005, -1.45, g);
    flat(80, 6, 0x6b6258, 0, -0.6, -4.5, g);
    for (const z of [-3.6, -4.8]) part(box(80, 0.08, 0.1), 0x9aa0a8, 0, -0.52, z, g, 0);
    for (let i = -20; i < 20; i++) part(box(0.25, 0.05, 1.8), 0x5a4632, i * 1.2, -0.57, -4.2, g, 0);
    const train = new T.Group(); train.position.set(-2, -0.6, -4.2); g.add(train); glow.train = train;
    for (let c = 0; c < 3; c++) {
      const car = new T.Group(); car.position.x = c * 6.4; train.add(car);
      part(box(6, 2.4, 2.2), c === 0 ? 0xd9342b : 0x3a7bd5, 0, 1.6, 0, car, 0.03);
      part(box(6, 0.3, 2.3), 0xf4f1ea, 0, 2.9, 0, car, 0.02);
      for (let w = 0; w < 4; w++) { const m = new T.MeshBasicMaterial({ color: 0xa9d4ef }); glow.win.push(m); const p = new T.Mesh(box(0.9, 0.7, 0.04), m); p.position.set(-2.1 + w * 1.4, 1.9, 1.12); car.add(p); }
      for (const x of [-2.2, 2.2]) part(new T.CylinderGeometry(0.35, 0.35, 2.3, 16), 0x2b2f3a, x, 0.35, 0, car, 0.015).rotation.x = Math.PI / 2;
    }
    for (const x of [-4.5, 0, 4.5]) part(new T.CylinderGeometry(0.1, 0.1, 3.4, 10), 0x2e6f73, x, 1.7, -1.2, g, 0.015);
    const roof = part(box(12, 0.15, 3.2), 0x2e6f73, 0, 3.45, -0.6, g, 0.025); roof.rotation.x = -0.08;
    const clk = new T.Group(); clk.position.set(0, 2.85, -1.05); g.add(clk);
    part(new T.CylinderGeometry(0.42, 0.42, 0.1, 28), 0x2b2f3a, 0, 0, 0, clk, 0.015).rotation.x = Math.PI / 2;
    const face = new T.Mesh(new T.CircleGeometry(0.36, 28), textTex(128, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#1b1a20'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); c.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); c.stroke(); } c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(92, 70); c.stroke(); }));
    face.position.z = 0.06; clk.add(face);
    const sign = new T.Mesh(new T.PlaneGeometry(2.2, 0.5), textTex(512, 116, (c, w, h) => { c.fillStyle = '#1d2b4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 62px "Plus Jakarta Sans", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GARE', w / 2, h / 2 + 4); }));
    sign.position.set(-3.2, 2.9, -1.05); g.add(sign);
    bench(g, 3.4, -0.2, 0, 0x8a5a3a);
    part(box(0.5, 0.6, 0.35), 0xd9342b, -4.6, 0.3, 1.2, g, 0.02); part(box(0.36, 0.08, 0.3), 0x2b2f3a, -4.6, 0.64, 1.2, g, 0.01);
    pendant(g, glow, -2.2, 2.9, -0.2, 0x2e6f73); pendant(g, glow, 2.2, 2.9, -0.2, 0x2e6f73);
    return { g, stand: 1.0, target: V(0, 1.3, 0.2), dist: 7.4 };
  },
  bibliotheque(glow) {
    const g = new T.Group();
    flat(14, 10, 0x8a5a3a, 0, 0, 0, g);
    part(box(14, 4.2, 0.2), 0x6b4a3a, 0, 2.1, -2.6, g, 0);
    part(box(0.2, 4.2, 10), 0x7a5644, -4.4, 2.1, 2.4, g, 0);
    windowView(g, glow, -4.28, 2.1, 0.4, 1.6, 1.8, Math.PI / 2);
    const cols = ['#d9342b', '#3a7bd5', '#F2C230', '#4f9d5d', '#8a4ab0', '#ff8f3a', '#2e6f73', '#f4f1ea'];
    for (const sx of [-2.3, 0, 2.3]) {
      const sh = new T.Group(); sh.position.set(sx, 0, -2.25); g.add(sh);
      part(box(2.1, 3.4, 0.5), 0x5a3a28, 0, 1.7, 0, sh, 0.03);
      for (let r = 0; r < 4; r++) {
        part(box(2.0, 0.06, 0.48), 0x4a2e1e, 0, 0.35 + r * 0.8, 0.02, sh, 0);
        let x = -0.9; let i = (r * 5 + Math.round(sx * 3)) & 7;
        while (x < 0.85) { const w = 0.1 + ((i * 37) % 5) * 0.02, h = 0.5 + ((i * 13) % 4) * 0.05; part(box(w, h, 0.36), cols[i % 8], x + w / 2, 0.39 + r * 0.8 + h / 2, 0.08, sh, 0.006); x += w + 0.015; i++; }
      }
    }
    const lad = new T.Group(); lad.position.set(3.4, 0, -1.8); lad.rotation.x = -0.2; g.add(lad);
    for (const s of [-0.25, 0.25]) part(box(0.06, 3.2, 0.06), 0xc8a06a, s, 1.6, 0, lad, 0.01);
    for (let i = 0; i < 7; i++) part(box(0.5, 0.05, 0.05), 0xc8a06a, 0, 0.3 + i * 0.42, 0, lad, 0);
    const tb = new T.Group(); tb.position.set(-2.6, 0, 0.2); g.add(tb);
    part(box(1.6, 0.08, 0.9), 0xc8843a, 0, 0.76, 0, tb, 0.015);
    for (const [a, b] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) part(box(0.06, 0.74, 0.06), 0x5a3a28, a, 0.37, b, tb, 0);
    for (let i = 0; i < 3; i++) part(box(0.4, 0.08, 0.3), cols[i * 2], -0.3 + i * 0.05, 0.84 + i * 0.08, 0, tb, 0.006);
    const arm = new T.Group(); arm.position.set(2.6, 0, 0.3); arm.rotation.y = -0.6; g.add(arm);
    part(box(1.0, 0.45, 0.9), 0x2e6f73, 0, 0.32, 0, arm, 0.025); part(box(1.0, 0.8, 0.22), 0x2e6f73, 0, 0.8, -0.35, arm, 0.025);
    for (const s of [-1, 1]) part(box(0.2, 0.55, 0.9), 0x25595c, s * 0.5, 0.5, 0, arm, 0.02);
    const rug = part(new T.CylinderGeometry(1.6, 1.6, 0.02, 40), 0x8a4ab0, 0, 0.01, 0.8, g, 0); rug.scale.z = 0.55;
    pendant(g, glow, -1.2, 3.0, 0.3, 0x4f9d5d); pendant(g, glow, 1.4, 3.0, 0.3, 0x4f9d5d);
    return { g, stand: 0.9, target: V(0, 1.3, 0), dist: 6.4, indoor: true };
  },
  fete(glow) {
    const g = new T.Group();
    flat(80, 50, 0x5f9a4a, 0, 0, 0, g);
    flat(14, 6, 0xc8a878, 0, 0.01, 1, g);
    const wh = new T.Group(); wh.position.set(2.6, 0, -5.4); g.add(wh);
    for (const s of [-1, 1]) { const l = part(box(0.14, 5.6, 0.14), 0xf4f1ea, s * 1.3, 2.6, 0.5, wh, 0.015); l.rotation.z = s * 0.25; }
    const rim = new T.Group(); rim.position.y = 5; wh.add(rim); (glow.spin ||= []).push([rim, 0.25]);
    part(new T.TorusGeometry(2.6, 0.06, 8, 48), 0xd9342b, 0, 0, 0, rim, 0.012);
    part(new T.TorusGeometry(1.2, 0.05, 8, 36), 0xd9342b, 0, 0, 0, rim, 0.01);
    const cabins = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      const sp = part(box(0.05, 2.6, 0.05), 0xf4f1ea, Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0, rim, 0); sp.rotation.z = a - Math.PI / 2;
      const b = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), glowMat(glow)); b.position.set(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0.12); rim.add(b);
      const cb = new T.Group(); cb.position.set(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0.35); rim.add(cb); cabins.push(cb);
      part(box(0.5, 0.45, 0.45), ['#F2C230', '#3a7bd5', '#4f9d5d', '#ff8fa3'][i % 4], 0, -0.3, 0, cb, 0.015);
    }
    glow.cabins = cabins;
    part(new T.CylinderGeometry(0.2, 0.2, 0.4, 14), 0xf4f1ea, 0, 5, 0.1, wh, 0.015).rotation.x = Math.PI / 2;
    const tent = new T.Group(); tent.position.set(-3.8, 0, -3); g.add(tent);
    part(new T.CylinderGeometry(1.8, 1.8, 1.8, 16, 1, true), stripes('#d9342b', '#ffffff', 16), 0, 0.9, 0, tent, 0.03);
    part(new T.ConeGeometry(2.1, 1.6, 16), stripes('#d9342b', '#F2C230', 16), 0, 2.6, 0, tent, 0.03);
    part(new T.ConeGeometry(0.12, 0.5, 8), 0x3a7bd5, 0, 3.6, 0, tent, 0.01);
    const kiosk = new T.Group(); kiosk.position.set(0.4, 0, -1.9); g.add(kiosk);
    part(box(1.6, 1.0, 0.8), 0xff8fa3, 0, 0.5, 0, kiosk, 0.025);
    const aw = part(box(1.8, 0.08, 1.0), stripes('#ff8fa3', '#ffffff'), 0, 2.0, 0.15, kiosk, 0.015); aw.rotation.x = 0.2;
    for (const s of [-0.75, 0.75]) part(box(0.06, 1.1, 0.06), 0xf4f1ea, s, 1.5, 0.3, kiosk, 0.008);
    for (const x of [-0.4, 0, 0.4]) { part(new T.CylinderGeometry(0.015, 0.015, 0.3, 6), 0xf4f1ea, x, 1.15, 0.1, kiosk, 0); part(new T.SphereGeometry(0.13, 10, 8), 0xffc4d6, x, 1.35, 0.1, kiosk, 0.008); }
    garland(g, glow, V(-6, 3.0, -1.0), V(-1, 3.0, -1.0), 10); garland(g, glow, V(-1, 3.0, -1.0), V(5.5, 3.0, -1.0), 12);
    for (const s of [-6, -1, 5.5]) part(new T.CylinderGeometry(0.05, 0.05, 3.0, 8), 0x5a4632, s, 1.5, -1.0, g, 0.01);
    for (const [x, z, c] of [[-2, 2.6, 0xd9342b], [2.6, 2.2, 0x3a7bd5]]) { const b = part(new T.SphereGeometry(0.18, 12, 10), c, x, 1.9, z, g, 0.01); glow.bob.push(b); part(box(0.008, 1.6, 0.008), 0x1b1a20, 0, -0.9, 0, b, 0); }
    return { g, stand: 1.2, target: V(0, 1.4, 0.2), dist: 7.6 };
  },
};

// ------------------------------------------------------------------ ambiances, tons, météo
export const MOOD_LIST = [['aube', 'Aube'], ['jour', 'Jour'], ['crepuscule', 'Crépuscule'], ['nuit', 'Nuit']];
export const TONE_LIST = [['rires', 'Rires'], ['larmes', 'Larmes'], ['frissons', 'Frissons'], ['tendresse', 'Tendresse']];
export const WEATHER_LIST = [['clair', 'Ciel clair'], ['pluie', 'Pluie'], ['neige', 'Neige'], ['lucioles', 'Lucioles']];
const MOODS = {
  aube: { sky: ['#8fb0e8', '#ffd1c4'], hemi: [0xfff0f0, 0x6b6a8a, 1.3], sun: [0xffc6b0, 1.8, [6, 2.5, 5]], fog: 0xf2d2d0, night: 0.3 },
  jour: { sky: ['#6fb6ea', '#d6efff'], hemi: [0xffffff, 0x6b8f5a, 1.6], sun: [0xfff3dc, 2.6, [5, 8, 6]], fog: 0xcfe9fb, night: 0 },
  crepuscule: { sky: ['#4e64b0', '#f7a47c'], hemi: [0xffd6c0, 0x4a3d5a, 1.1], sun: [0xffa66a, 2.0, [-7, 3, 5]], fog: 0xe9a48f, night: 0.6 },
  nuit: { sky: ['#0a1433', '#283d78'], hemi: [0x8fa6e0, 0x1a1f33, 0.55], sun: [0x9fb4ff, 0.55, [-4, 7, 4]], fog: 0x1a2850, night: 1 },
};
const EXPR = { rires: 'joie', larmes: 'larmes', frissons: 'peur', tendresse: 'tendre' };
const skyTex = (a, b) => canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

function lights(scene) {
  const hemi = new T.HemisphereLight(0xffffff, 0x666666, 1);
  const sun = new T.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); sun.shadow.bias = -0.0005;
  scene.add(hemi, sun, sun.target);
  return { hemi, sun };
}
function applyMoodTo(scene, L, glow, moodName, indoor) {
  const m = MOODS[moodName];
  scene.background = skyTex(m.sky[0], m.sky[1]);
  L.hemi.color.set(m.hemi[0]); L.hemi.groundColor.set(m.hemi[1]); L.hemi.intensity = m.hemi[2] * (indoor ? 1.15 : 1);
  L.sun.color.set(m.sun[0]); L.sun.intensity = m.sun[1] * (indoor ? 0.7 : 1); L.sun.position.set(...m.sun[2]);
  if (scene.fog) scene.fog.color.set(m.fog);
  const n = m.night;
  for (const w of glow.win) w.color.set(n > 0.5 ? 0xffd27a : 0xa9d4ef);
  for (const b of glow.bulb) b.color.set(n > 0.25 || indoor ? 0xfff0b8 : 0xd8d2c4);
  for (const b of glow.fire) b.color.set(0xffa040);
  for (const [pm, sk] of glow.views) { pm.map = n > 0.5 ? sk.night : sk.day; pm.needsUpdate = true; }
  for (const [l, base, inside] of glow.lights) l.intensity = base * (indoor && inside ? Math.max(n, 0.35) : n) * (inside || 1);
  return m;
}
const newGlow = () => ({ win: [], bulb: [], fire: [], lights: [], views: [], bob: [], spin: [] });

// ------------------------------------------------------------------ studio
export function createStudio(canvas, o = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: !!o.transparent, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, o.maxDpr || 2));
  renderer.shadowMap.enabled = o.shadows !== false; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(o.fov || 46, 1, 0.1, 200);
  const L = lights(scene);
  scene.fog = new T.Fog(0xffffff, 16, 48);
  const starPos = []; for (let i = 0; i < 300; i++) { const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.2; starPos.push(Math.cos(a) * Math.cos(e) * 60, Math.sin(e) * 60, Math.sin(a) * Math.cos(e) * 60 - 20); }
  const stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(starPos, 3)), new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0, fog: false }));
  scene.add(stars);
  // météo : pluie (traits), neige et lucioles (points)
  const NR = 600;
  const rain = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(NR * 6), 3)), new T.LineBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.55 }));
  const flakes = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(NR * 3), 3)), new T.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.95 }));
  const bugs = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(80 * 3), 3)), new T.PointsMaterial({ color: 0xe8ff7a, size: 0.16, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  for (const x of [rain, flakes, bugs]) { x.frustumCulled = false; x.visible = false; scene.add(x); }
  const drops = Array.from({ length: NR }, () => [Math.random() * 16 - 8, Math.random() * 8, Math.random() * 12 - 5, Math.random() * 6]);

  const S = { decor: null, mood: 'nuit', mode: 'rires', weather: 'clair', cast: [], walkers: [], yaw: 0, drag: null, idle: 0, t: 0, visible: true, platform: null };
  let world = null, glow = newGlow(), info = null, m = MOODS.nuit;

  function applyMood() {
    m = applyMoodTo(scene, L, glow, S.mood, info?.indoor);
    stars.material.opacity = m.night > 0.9 && !info?.indoor ? 0.9 : 0;
    if (o.transparent) scene.background = null;
  }
  function clear() {
    if (!world) return; scene.remove(world);
    world.traverse((x) => { if (x.isMesh && x.material !== INK && !S.cast.includes(x)) x.geometry?.dispose(); });
  }
  function build(decor) {
    for (const c of S.cast) c.parent?.remove(c);
    clear(); glow = newGlow();
    info = DECORS[decor](glow); world = info.g; scene.add(world);
    S.decor = decor; placeCast(); applyMood(); setWeather(S.weather);
  }
  function placeCast() {
    if (!world) return;
    S.cast.forEach((c, i) => { world.add(c); const n = S.cast.length; c.position.set((i - (n - 1) / 2) * 0.95, 0, info.stand + (i % 2 ? -0.15 : 0.1)); c.rotation.y = 0; });
  }
  function setCast(people) {
    for (const c of S.cast) c.parent?.remove(c);
    S.cast = people.map(makePerson); placeCast(); setMode(S.mode);
    if (S.cast[0]) S.cast[0].userData.wave = 1.6;
  }
  function setMode(mode) {
    S.mode = mode;
    S.cast.forEach((c, i) => setExpr(c, i === 0 ? EXPR[mode] || 'calme' : mode === 'rires' ? 'joie' : mode === 'tendresse' ? 'tendre' : 'calme'));
    if (scene.fog) { scene.fog.near = mode === 'frissons' ? 6 : 16; scene.fog.far = mode === 'frissons' ? 26 : 48; }
  }
  function setWeather(w) {
    S.weather = w;
    const outside = !info?.indoor;
    rain.visible = w === 'pluie' && outside; flakes.visible = w === 'neige' && outside; bugs.visible = w === 'lucioles';
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([e]) => { S.visible = e.isIntersecting; }).observe(canvas);
  if (o.interactive !== false) {
    canvas.addEventListener('pointerdown', (e) => { S.drag = [e.clientX, S.yaw]; S.idle = 0; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (S.drag) S.yaw = Math.max(-1.1, Math.min(1.1, S.drag[1] - (e.clientX - S.drag[0]) * 0.006)); });
    const up = () => { S.drag = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('click', () => { const c = S.cast[0]; if (c) c.userData.wave = 1.4; });
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.visible || !world || document.hidden) return;
    S.t += reduce ? dt * 0.3 : dt; const t = S.t;
    if (o.ambient) {
      // plan de fond : travelling lent le long de la rue, passants
      const x = Math.sin(t * 0.04) * 7;
      cam.position.set(x, 2.3, 10.5); cam.lookAt(x * 0.85, 1.5, 0);
      for (const w of S.walkers) { const u = w.userData; w.position.x += u.dir * u.speed * dt; if (w.position.x > 22) w.position.x = -22; if (w.position.x < -22) w.position.x = 22; animPerson(w, t, dt, 'rires', 0); }
    } else {
      if (!S.drag) { S.idle += dt; if (S.idle > 2.5 && !reduce) S.yaw += (Math.sin(t * 0.18) * (o.sway ?? 0.35) - S.yaw) * Math.min(1, dt * 0.6); }
      const portrait = cam.aspect < 0.8, d = info.dist * (portrait ? 1.05 : 0.95) * (o.zoom || 1), tg = info.target;
      cam.position.set(tg.x + Math.sin(S.yaw) * d, tg.y + (o.height ?? 0.9) + (portrait ? 0.1 : 0), tg.z + Math.cos(S.yaw) * d);
      cam.lookAt(tg.x, tg.y - (portrait ? 0.15 : 0), tg.z);
    }
    for (const [l, base, inside, fire] of glow.lights) {
      let k = info.indoor && inside ? Math.max(m.night, 0.35) : m.night;
      if (S.mode === 'frissons') k *= Math.sin(t * 23 + base) * Math.sin(t * 7.3) > -0.2 ? 1 : 0.15;
      if (fire) k = Math.max(k, 0.5) * (0.85 + Math.sin(t * 17) * 0.1 + Math.sin(t * 29) * 0.05);
      l.intensity = base * k * (inside || 1);
    }
    if (glow.flame) { glow.flame.scale.set(1, 0.85 + Math.sin(t * 13) * 0.15, 1); }
    if (glow.beam) { glow.beam[0].rotation.y = t * 0.7; glow.beam[1].opacity = 0.22 * m.night; }
    for (const [o, k] of glow.spin) o.rotation.z = t * k;
    if (glow.cabins) for (const c of glow.cabins) c.rotation.z = -t * 0.25;
    if (glow.train) glow.train.position.x = -2 + Math.sin(t * 0.12) * 1.2;
    glow.bob.forEach((b, i) => { if (b.isGroup) { b.position.y = -0.2 + Math.sin(t * 1.3 + i * 2) * 0.05; b.rotation.z = Math.sin(t * 1.1 + i) * 0.04; } else b.position.z += Math.sin(t * 0.9 + i) * 0.002; });
    const cx = cam.position.x;
    if (rain.visible) {
      const p = rain.geometry.attributes.position.array;
      drops.forEach((d0, i) => { d0[1] -= dt * 9; if (d0[1] < 0) d0[1] += 8; const x = d0[0] + cx, z = d0[2]; p.set([x, d0[1], z, x - 0.03, d0[1] + 0.35, z], i * 6); });
      rain.geometry.attributes.position.needsUpdate = true;
    }
    if (flakes.visible) {
      const p = flakes.geometry.attributes.position.array;
      drops.forEach((d0, i) => { d0[1] -= dt * 0.8; if (d0[1] < 0) d0[1] += 8; p.set([d0[0] + cx + Math.sin(t + d0[3]) * 0.3, d0[1], d0[2]], i * 3); });
      flakes.geometry.attributes.position.needsUpdate = true;
    }
    if (bugs.visible) {
      const p = bugs.geometry.attributes.position.array;
      for (let i = 0; i < 80; i++) { const d0 = drops[i]; p.set([d0[0] * 0.7 + cx + Math.sin(t * 0.5 + d0[3]) * 0.8, 0.4 + (d0[1] / 8) * 2.2 + Math.sin(t * 0.8 + i) * 0.3, d0[2] * 0.5 + 0.5 + Math.cos(t * 0.4 + d0[3]) * 0.6], i * 3); }
      bugs.geometry.attributes.position.needsUpdate = true; bugs.material.opacity = 0.55 + 0.45 * Math.sin(t * 3);
    }
    if (S.platform) S.platform.rotation.y = Math.sin(t * 0.35) * 0.45;
    for (const c of S.cast) animPerson(c, t, dt, S.mode, S.yaw);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  return {
    setDecor: build,
    setMood(v) { S.mood = v; applyMood(); },
    setMode, setWeather, setCast,
    setHero(p) { const rest = S.cast.slice(1).map((c) => c.userData.p); setCast([p, ...rest]); },
    get cast() { return S.cast.map((c) => c.userData.p); },
    // fond animé : une longue rue au crépuscule, des passants
    ambient(mood = 'crepuscule') {
      clear(); glow = newGlow();
      const g = street(new T.Group(), glow, [-18, -14.4, -10.8, -7.2, -3.6, 0, 3.6, 7.2, 10.8, 14.4, 18]);
      for (const x of [-16.2, -9, -1.8, 5.4, 12.6]) g.add(streetLamp(x, 2.35, glow));
      for (const x of [-20, -12.6, -5.4, 1.8, 9, 16.2]) g.add(tree(x, -3.4, 1.2));
      world = g; scene.add(g); info = { g, indoor: false };
      S.walkers = [];
      for (let i = 0; i < 7; i++) {
        const w = makePerson(randomPerson()); const u = w.userData; u.walk = 1; u.dir = i % 2 ? 1 : -1; u.speed = 0.6 + Math.random() * 0.5;
        w.position.set(-20 + i * 6.3, 0, u.dir > 0 ? 1.55 : 2.0); w.rotation.y = u.dir * Math.PI / 2; setExpr(w, pick(['joie', 'calme', 'tendre'])); g.add(w); S.walkers.push(w);
      }
      S.mood = mood; applyMood(); setWeather('clair');
    },
    // plateau de casting sans décor
    casting(people) {
      clear(); glow = newGlow();
      const g = new T.Group(); world = g; scene.add(g);
      part(new T.CylinderGeometry(3.3, 3.4, 0.25, 48), 0xff6b4a, 0, -0.125, 0, g, 0.035).receiveShadow = true;
      const ring = new T.Group(); g.add(ring); S.platform = ring;
      info = { g, stand: 0, target: V(0, 0.95, 0.4), dist: 5.6 };
      S.mood = 'jour'; S.mode = 'casting'; applyMood(); scene.background = null; scene.fog = null;
      const set = (list) => {
        for (const c of S.cast) c.parent?.remove(c);
        S.cast = list.map(makePerson);
        S.cast.forEach((c, i) => { const n = S.cast.length, a = (i - (n - 1) / 2) * 0.5; c.position.set(Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6 - 1.7); c.rotation.y = a * 0.6; ring.add(c); setExpr(c, ['joie', 'calme', 'peur', 'tendre', 'larmes', 'calme'][i % 6]); });
      };
      set(people);
      return set;
    },
  };
}

// ------------------------------------------------------------------ vignettes (images fixes pour les bandes de choix)
export async function renderThumbs(items, w = 240, h = 300) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true;
  const out = [];
  for (const it of items) {
    const scene = new T.Scene(), L = lights(scene), cam = new T.PerspectiveCamera(34, w / h, 0.1, 200);
    if (it.person) {
      const c = makePerson(it.person); scene.add(c); setExpr(c, it.expr || 'joie');
      L.hemi.intensity = 1.7; L.sun.intensity = 2.2; L.sun.position.set(3, 5, 6);
      const k = it.person.type === 'enfant' ? 0.78 : 1;
      cam.position.set(0.9, 1.25 * k + 0.2, 3.6); cam.lookAt(0, 0.95 * k, 0);
    } else {
      const glow = newGlow(), info = DECORS[it.decor](glow); scene.add(info.g); scene.fog = new T.Fog(0xffffff, 16, 48);
      applyMoodTo(scene, L, glow, it.mood || 'jour', info.indoor);
      const tg = info.target, d = info.dist * 1.15; cam.fov = 50; cam.updateProjectionMatrix();
      cam.position.set(tg.x + d * 0.25, tg.y + 1.2, tg.z + d); cam.lookAt(tg.x, tg.y - 0.1, tg.z);
    }
    r.render(scene, cam);
    out.push(cv.toDataURL('image/webp', 0.85));
    scene.traverse((x) => { if (x.isMesh) x.geometry.dispose(); });
    await new Promise((ok) => setTimeout(ok, 0));
  }
  r.dispose(); r.forceContextLoss();
  return out;
}
