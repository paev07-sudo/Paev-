import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

// ---------- utilitaires ----------
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function blob(g, x, y, r, inner, outer) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

function speckle(g, w, h, n, colors, rmin, rmax, rand) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(rand() * colors.length) | 0];
    g.beginPath();
    g.arc(rand() * w, rand() * h, rmin + rand() * (rmax - rmin), 0, Math.PI * 2);
    g.fill();
  }
}

// ---------- textures ----------
function toppingTexture() {
  const r = rng(7);
  return canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#a92a18'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) blob(g, r() * w, r() * w, 20 + r() * 60, 'rgba(200,60,30,.35)', 'rgba(200,60,30,0)');
    for (let i = 0; i < 150; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * w * 0.42;
      blob(g, w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 30 + r() * 70, 'rgba(255,222,140,.95)', 'rgba(245,200,100,0)');
    }
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * w * 0.4;
      blob(g, w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 6 + r() * 16, 'rgba(190,120,45,.55)', 'rgba(190,120,45,0)');
    }
    speckle(g, w, w, 500, ['rgba(60,110,40,.7)', 'rgba(40,80,30,.7)'], 1, 3, r);
  });
}

function crustTexture() {
  const r = rng(11);
  const t = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#d99a52'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) blob(g, r() * w, r() * h, 8 + r() * 30, 'rgba(240,195,120,.6)', 'rgba(240,195,120,0)');
    for (let i = 0; i < 70; i++) blob(g, r() * w, r() * h * 0.6, 5 + r() * 18, 'rgba(120,55,20,.55)', 'rgba(120,55,20,0)');
    speckle(g, w, h, 300, ['rgba(250,230,190,.5)', 'rgba(140,80,30,.4)'], 0.5, 2, r);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function pepperoniTexture() {
  const r = rng(3);
  return canvasTex(128, 128, (g, w) => {
    g.fillStyle = '#9b2116'; g.fillRect(0, 0, w, w);
    blob(g, w / 2, w / 2, w / 2, 'rgba(170,40,25,1)', 'rgba(110,20,12,1)');
    speckle(g, w, w, 40, ['rgba(240,170,150,.6)', 'rgba(90,15,10,.6)'], 1.5, 4, r);
  });
}

function meatTexture() {
  const r = rng(5);
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#8a4b22'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6 + r() * 10) {
      g.fillStyle = `rgba(${150 + r() * 60},${80 + r() * 40},${30 + r() * 20},.55)`;
      g.fillRect(0, y, w, 2 + r() * 6);
    }
    for (let i = 0; i < 140; i++) blob(g, r() * w, r() * h, 6 + r() * 22, 'rgba(60,25,10,.6)', 'rgba(60,25,10,0)');
    for (let i = 0; i < 90; i++) blob(g, r() * w, r() * h, 4 + r() * 14, 'rgba(230,160,90,.5)', 'rgba(230,160,90,0)');
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function tortillaTexture() {
  const r = rng(9);
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#e3b56a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) blob(g, r() * w, r() * h, 8 + r() * 30, 'rgba(245,210,140,.5)', 'rgba(245,210,140,0)');
    for (let i = 0; i < 60; i++) blob(g, r() * w, r() * h, 6 + r() * 20, 'rgba(160,90,35,.45)', 'rgba(160,90,35,0)');
    g.lineCap = 'round';
    for (let x = -h; x < w + h; x += 128) {
      g.strokeStyle = 'rgba(95,48,18,.55)'; g.lineWidth = 16;
      g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke();
      g.strokeStyle = 'rgba(60,28,10,.35)'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke();
    }
    speckle(g, w, h, 250, ['rgba(120,70,30,.45)'], 1, 3, r);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.45, 0.45);
  return t;
}

function fillingTexture(w, hh) {
  // coupe du tacos : bord de galette, frites, viande, sauce fromagère
  const r = rng(21);
  const t = canvasTex(1024, 512, (g, W, H) => {
    g.fillStyle = '#e9c88a'; g.fillRect(0, 0, W, H);
    const pad = 26;
    g.save();
    g.beginPath();
    g.roundRect(pad, pad, W - pad * 2, H - pad * 2, H * 0.4);
    g.clip();
    g.fillStyle = '#f0b43c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) blob(g, r() * W, r() * H, 30 + r() * 60, 'rgba(255,214,100,.85)', 'rgba(255,214,100,0)');
    for (let i = 0; i < 38; i++) {
      g.save(); g.translate(r() * W, r() * H); g.rotate((r() - 0.5) * 0.9);
      g.fillStyle = ['#7a3d1a', '#8f4a20', '#6a3315'][(r() * 3) | 0];
      g.beginPath(); g.ellipse(0, 0, 30 + r() * 40, 12 + r() * 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(200,120,60,.5)'; g.fillRect(-20, -3, 40, 3);
      g.restore();
    }
    for (let i = 0; i < 34; i++) {
      g.save(); g.translate(r() * W, r() * H); g.rotate(r() * Math.PI);
      g.fillStyle = '#f9de85'; g.strokeStyle = 'rgba(190,130,40,.7)'; g.lineWidth = 3;
      g.beginPath(); g.rect(-45, -11, 90 + r() * 40, 22); g.fill(); g.stroke();
      g.restore();
    }
    for (let i = 0; i < 30; i++) blob(g, r() * W, r() * H, 14 + r() * 34, 'rgba(255,196,70,.9)', 'rgba(255,196,70,0)');
    g.restore();
  });
  t.repeat.set(1 / w, 1 / hh);
  t.offset.set(0.5, 0.5);
  return t;
}

function grooveTexture() {
  return canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#0c0a10'; g.fillRect(0, 0, w, w);
    const c = w / 2;
    for (let rad = 120; rad < c - 6; rad += 2.2) {
      g.strokeStyle = `rgba(${40 + Math.random() * 30},${36 + Math.random() * 25},${50 + Math.random() * 30},${0.5 + Math.random() * 0.5})`;
      g.lineWidth = 1;
      g.beginPath(); g.arc(c, c, rad, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(c, c, 115, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2b134'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center';
    g.fillText('JAZZ PIZZA', c, c - 30);
    g.font = '24px Georgia, serif'; g.fillText('33 ⅓ · Montreux', c, c + 50);
  });
}

function canLabelTexture() {
  return canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#e2452f'); gr.addColorStop(1, '#8e1f17');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2b134'; g.fillRect(0, h * 0.72, w, 16); g.fillRect(0, h * 0.2, w, 6);
    g.fillStyle = '#f6ecd9'; g.font = 'italic 900 150px Georgia, serif'; g.textAlign = 'center';
    g.fillText('Jazz', w * 0.25, h * 0.6); g.fillText('Jazz', w * 0.75, h * 0.6);
    g.font = 'bold 40px Impact, sans-serif'; g.fillStyle = '#f2b134';
    g.fillText('SODA · 33 cl', w * 0.25, h * 0.88); g.fillText('SODA · 33 cl', w * 0.75, h * 0.88);
  });
}

// ---------- modèles ----------
const crustTex = crustTexture();

function makePizza() {
  const R = 2.1, N = 8, H = 0.14;
  const root = new THREE.Group();     // pizza + disque vinyle
  const pizza = new THREE.Group();
  pizza.rotation.x = -Math.PI / 2;    // espace "forme" : z = haut
  const r = rng(42);

  const topTex = toppingTexture();
  topTex.repeat.set(1 / (2 * R), 1 / (2 * R));
  topTex.offset.set(0.5, 0.5);
  const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.55 });
  const doughMat = new THREE.MeshStandardMaterial({ color: '#e8bf7f', roughness: 0.9 });
  const crustMat = new THREE.MeshStandardMaterial({ map: crustTex, roughness: 0.75 });
  const pepMat = new THREE.MeshStandardMaterial({ map: pepperoniTexture(), roughness: 0.45 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: '#141014', roughness: 0.25, metalness: 0.1 });
  const basilMat = new THREE.MeshStandardMaterial({ color: '#2f7d3a', roughness: 0.5, side: THREE.DoubleSide });
  const mushMat = new THREE.MeshStandardMaterial({ color: '#e7dccb', roughness: 0.8, side: THREE.DoubleSide });

  const pepGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.05, 28).rotateX(Math.PI / 2);
  const oliveGeo = new THREE.TorusGeometry(0.085, 0.05, 10, 20);
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.18, 0.18, 0, 0.46); leaf.quadraticCurveTo(-0.18, 0.18, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leaf, 8);
  const mush = new THREE.Shape();
  mush.absarc(0, 0, 0.2, 0, Math.PI, false); mush.lineTo(-0.06, 0); mush.lineTo(-0.06, -0.18); mush.lineTo(0.06, -0.18); mush.lineTo(0.06, 0);
  const mushGeo = new THREE.ShapeGeometry(mush, 10);

  const slices = [];
  const step = (Math.PI * 2) / N;
  for (let i = 0; i < N; i++) {
    const a0 = i * step + 0.004, a1 = (i + 1) * step - 0.004;
    const s = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, R - 0.08, a0, a1, false);
    shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: H, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 18 });
    const base = new THREE.Mesh(geo, [topMat, doughMat]);
    base.castShadow = true; base.receiveShadow = true;
    s.add(base);

    const crust = new THREE.Mesh(new THREE.TorusGeometry(R - 0.1, 0.19, 14, 18, a1 - a0), crustMat);
    crust.rotation.z = a0; crust.position.z = H * 0.65; crust.scale.z = 0.85;
    crust.castShadow = true;
    s.add(crust);
    for (const a of [a0, a1]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), crustMat);
      cap.position.set(Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1), H * 0.65);
      cap.scale.z = 0.85;
      s.add(cap);
    }
    s.userData = { mid: (a0 + a1) / 2, a0, a1 };
    slices.push(s);
    pizza.add(s);
  }

  // garnitures réparties sans chevaucher les coupes
  const sliceOf = (x, y, rad) => {
    let a = Math.atan2(y, x); if (a < 0) a += Math.PI * 2;
    const d = Math.hypot(x, y);
    const i = Math.floor(a / step);
    const s = slices[i];
    const margin = (rad + 0.04) / d;
    if (a - s.userData.a0 < margin || s.userData.a1 - a < margin) return null;
    return s;
  };
  const placed = [];
  const place = (geo, mat, count, rad, rmin, rmax, z, rot) => {
    let tries = 0;
    while (count > 0 && tries++ < 600) {
      const a = r() * Math.PI * 2, d = rmin + r() * (rmax - rmin);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (placed.some((p) => Math.hypot(p[0] - x, p[1] - y) < p[2] + rad)) continue;
      const s = sliceOf(x, y, rad);
      if (!s) continue;
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rot) m.rotation.z = r() * Math.PI * 2;
      m.castShadow = true;
      s.add(m); placed.push([x, y, rad]); count--;
    }
  };
  place(pepGeo, pepMat, 12, 0.29, 0.35, R - 0.5, H + 0.04, false);
  place(mushGeo, mushMat, 7, 0.21, 0.4, R - 0.5, H + 0.035, true);
  place(oliveGeo, oliveMat, 9, 0.13, 0.3, R - 0.45, H + 0.05, false);
  place(leafGeo, basilMat, 7, 0.25, 0.4, R - 0.55, H + 0.07, true);

  // disque vinyle et platine
  const vinyl = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.75, 0.06, 96),
    [new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: grooveTexture(), roughness: 0.32, metalness: 0.25 }),
      new THREE.MeshStandardMaterial({ color: '#111' })],
  );
  vinyl.position.y = -0.1;
  vinyl.receiveShadow = true;

  const spinner = new THREE.Group(); // ce qui tourne à 33 tours
  spinner.add(vinyl, pizza);

  const brass = new THREE.MeshStandardMaterial({ color: '#f2b134', metalness: 0.9, roughness: 0.25 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 3.05, 0.22, 96), new THREE.MeshStandardMaterial({ color: '#1d1626', roughness: 0.5, metalness: 0.3 }));
  plinth.position.y = -0.25; plinth.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.03, 8, 120), brass);
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.14;

  const arm = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 24), brass);
  post.position.y = 0.05;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.8, 12), brass);
  rod.rotation.z = Math.PI / 2; rod.position.set(-1.4, 0.3, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.22), new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.6, roughness: 0.3 }));
  head.position.set(-2.85, 0.26, 0);
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 20), brass);
  weight.rotation.z = Math.PI / 2; weight.position.set(0.3, 0.3, 0);
  arm.add(post, rod, head, weight);
  arm.position.set(3.25, -0.1, -1.6);
  arm.rotation.y = -0.55;

  root.add(plinth, rim, spinner, arm);
  root.userData = { spinner, slices, kind: 'pizza' };
  return root;
}

function makeKebab() {
  const root = new THREE.Group();
  const spinner = new THREE.Group();
  const pts = [];
  const Hh = 3.2;
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, y = -Hh / 2 + t * Hh;
    const rad = 0.62 + t * 0.55 + Math.sin(t * 40) * 0.025 + Math.sin(t * 9) * 0.03;
    pts.push(new THREE.Vector2(rad, y));
  }
  pts.unshift(new THREE.Vector2(0.001, -Hh / 2));
  const mt = meatTexture(); mt.repeat.set(3, 1);
  const meat = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.6 }));
  meat.castShadow = true;
  const cap = new THREE.Mesh(new THREE.CircleGeometry(pts[pts.length - 1].x, 64), new THREE.MeshStandardMaterial({ color: '#6e3a1a', roughness: 0.7 }));
  cap.rotation.x = -Math.PI / 2; cap.position.y = Hh / 2;
  const steel = new THREE.MeshStandardMaterial({ color: '#cfd3da', metalness: 1, roughness: 0.25 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.8, 16), steel);
  const plateTop = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 32), steel);
  plateTop.position.y = Hh / 2 + 0.05;
  const plateBot = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.08, 48), steel);
  plateBot.position.y = -Hh / 2 - 0.08;
  spinner.add(meat, cap, rod, plateTop);
  spinner.position.y = 0.6;
  plateBot.position.y += 0.6;

  // pita posée devant
  const pita = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: crustTex, color: '#f3d9a6', roughness: 0.85, side: THREE.DoubleSide }));
  pita.scale.set(1.1, 0.35, 0.75);
  pita.position.set(1.8, -1.05, 0.9);
  pita.rotation.set(0.1, -0.5, 0.15);
  const flame = new THREE.PointLight('#ff7a2a', 6, 5, 2);
  flame.position.set(-1.3, 0.4, -0.6);
  root.add(spinner, plateBot, pita, flame);
  root.userData = { spinner, kind: 'kebab' };
  return root;
}

function makeTacos() {
  const root = new THREE.Group();
  const spinner = new THREE.Group();
  const w = 2.6, h = 0.8;
  const shape = new THREE.Shape();
  shape.roundRect ? shape.roundRect(-w / 2, -h / 2, w, h, 0.36) : null;
  if (!shape.curves.length) {
    const r = 0.36, x = -w / 2, y = -h / 2;
    shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4, curveSegments: 16 });
  const capMat = new THREE.MeshStandardMaterial({ map: fillingTexture(w, h), roughness: 0.5 });
  const sideMat = new THREE.MeshStandardMaterial({ map: tortillaTexture(), roughness: 0.75 });
  const a = new THREE.Mesh(geo, [capMat, sideMat]);
  const b = new THREE.Mesh(geo, [capMat, sideMat]);
  a.position.set(-0.15, 0, 0.12); a.rotation.set(0, 0.25, 0.05);
  b.position.set(0.35, -0.45, -1.45); b.rotation.set(0.15, -0.35, -0.12);
  a.castShadow = b.castShadow = true;
  const holder = new THREE.Group();
  holder.add(a, b);
  holder.rotation.x = 0.15;
  spinner.add(holder);

  // quelques frites qui s'échappent
  const fryMat = new THREE.MeshStandardMaterial({ color: '#f4cf5d', roughness: 0.6 });
  const fryGeo = new THREE.BoxGeometry(0.1, 0.1, 0.9);
  const r = rng(13);
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(fryGeo, fryMat);
    f.position.set(-1.2 + r() * 2.6, -0.55 - r() * 0.3, 1.1 + r() * 0.6);
    f.rotation.set(r() * 0.3, r() * Math.PI, r() * 0.3);
    spinner.add(f);
  }
  root.add(spinner);
  root.userData = { spinner, kind: 'tacos' };
  return root;
}

function makeDrinks() {
  const root = new THREE.Group();
  const spinner = new THREE.Group();
  const alu = new THREE.MeshStandardMaterial({ color: '#d9dde3', metalness: 1, roughness: 0.22 });
  const label = new THREE.MeshStandardMaterial({ map: canLabelTexture(), metalness: 0.55, roughness: 0.3 });
  const can = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.0, 64, 1, true), label);
  const prof = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  const top = new THREE.Mesh(prof([[0.66, 1.0], [0.6, 1.12], [0.55, 1.18], [0.56, 1.2], [0.52, 1.2], [0.5, 1.15], [0.0, 1.15]]), alu);
  const bot = new THREE.Mesh(prof([[0.0, -1.12], [0.45, -1.12], [0.5, -1.17], [0.6, -1.12], [0.66, -1.0]]), alu);
  const tab = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), alu);
  tab.rotation.x = Math.PI / 2; tab.position.set(0.12, 1.17, 0); tab.scale.set(1.4, 1, 1);
  can.add(body, top, bot, tab);
  can.position.set(-0.9, 0.15, 0);
  can.rotation.z = 0.12;
  can.traverse((o) => (o.castShadow = true));

  // tiramisu en couches
  const tira = new THREE.Group();
  const layers = ['#5a3a22', '#f3e6cc', '#6b4528', '#f6ead3', '#4a2e1a'];
  layers.forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, i === layers.length - 1 ? 0.05 : 0.22, 1.5), new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
    m.position.y = -0.6 + i * 0.22;
    m.castShadow = true;
    tira.add(m);
  });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.2, 0.08, 48), new THREE.MeshStandardMaterial({ color: '#f6ecd9', roughness: 0.3 }));
  plate.position.y = -0.76;
  tira.add(plate);
  const mint = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshStandardMaterial({ color: '#3a8f46' }));
  mint.scale.set(1.4, 0.4, 0.8); mint.position.set(0.2, 0.33, 0.1);
  tira.add(mint);
  tira.position.set(1.0, -0.5, 0.4);
  tira.rotation.y = 0.5;

  spinner.add(can, tira);
  root.add(spinner);
  root.userData = { spinner, kind: 'drinks' };
  return root;
}

function makeNote(mat) {
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.22, 0.15, 0, Math.PI * 2, false, -0.4);
  const head = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  const stem = new THREE.BoxGeometry(0.05, 0.85, 0.07); stem.translate(0.19, 0.42, 0.03);
  const f = new THREE.Shape();
  f.moveTo(0.17, 0.85); f.quadraticCurveTo(0.45, 0.65, 0.4, 0.35); f.quadraticCurveTo(0.38, 0.6, 0.17, 0.62);
  const flag = new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(head, mat), new THREE.Mesh(stem, mat), new THREE.Mesh(flag, mat));
  return g;
}

// ---------- scène ----------
export function createScene(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 2.4, 12);

  scene.add(new THREE.HemisphereLight('#ffe6c4', '#1a1030', 0.7));
  const key = new THREE.DirectionalLight('#ffd6a8', 2.6);
  key.position.set(4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  key.shadow.bias = -0.0004; key.shadow.radius = 4;
  scene.add(key);
  const rimL = new THREE.SpotLight('#8b6cff', 60, 30, 0.6, 0.6, 1.5);
  rimL.position.set(-7, 4, -5);
  scene.add(rimL);
  const fill = new THREE.PointLight('#3fa9ff', 18, 25, 1.6);
  fill.position.set(6, -2, 4);
  scene.add(fill);

  // scène principale : groupe "stage" piloté par le scroll
  const stage = new THREE.Group();
  scene.add(stage);
  const models = { pizza: makePizza(), kebab: makeKebab(), tacos: makeTacos(), drinks: makeDrinks() };
  for (const [k, m] of Object.entries(models)) {
    const holder = new THREE.Group();   // l'animation de transition agit sur holder
    holder.add(m);
    holder.visible = k === 'pizza';
    if (k !== 'pizza') holder.scale.setScalar(0.001);
    models[k] = holder;
    holder.userData = m.userData;
    stage.add(holder);
  }

  // notes de musique et ingrédients flottants
  const gold = new THREE.MeshStandardMaterial({ color: '#f2b134', metalness: 0.85, roughness: 0.25, emissive: '#3a2200', emissiveIntensity: 0.3 });
  const floaters = new THREE.Group();
  scene.add(floaters);
  const fr = rng(99);
  const tomatoMat = new THREE.MeshStandardMaterial({ color: '#d63a24', roughness: 0.4 });
  const tomatoIn = new THREE.MeshStandardMaterial({ color: '#f07a5a', roughness: 0.5 });
  const basil = new THREE.MeshStandardMaterial({ color: '#2f7d3a', roughness: 0.5, side: THREE.DoubleSide });
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.25, 0.25, 0, 0.65); leaf.quadraticCurveTo(-0.25, 0.25, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leaf, 8);
  const pep = new THREE.MeshStandardMaterial({ map: pepperoniTexture(), roughness: 0.45 });
  for (let i = 0; i < 26; i++) {
    let o;
    const t = i % 4;
    if (t < 2) { o = makeNote(gold); o.scale.setScalar(0.9 + fr() * 0.8); }
    else if (t === 2) {
      o = new THREE.Group();
      o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 28), [tomatoMat, tomatoIn, tomatoIn]));
      if (fr() > 0.5) { o.children[0].material = pep; }
    } else { o = new THREE.Mesh(leafGeo, basil); o.scale.setScalar(1.2); }
    const a = fr() * Math.PI * 2;
    const rad = 5 + fr() * 6;
    o.position.set(Math.cos(a) * rad, -3 + fr() * 8, -6 + Math.sin(a) * 4 - fr() * 4);
    o.rotation.set(fr() * 6, fr() * 6, fr() * 6);
    o.userData = { base: o.position.clone(), sp: 0.3 + fr() * 0.7, ph: fr() * 10, rot: new THREE.Vector3(fr() - 0.5, fr() - 0.5, fr() - 0.5) };
    floaters.add(o);
  }

  // poussière dorée
  const pc = 500;
  const pos = new Float32Array(pc * 3);
  const col = new Float32Array(pc * 3);
  const pal = [new THREE.Color('#f2b134'), new THREE.Color('#e2452f'), new THREE.Color('#8b6cff'), new THREE.Color('#f6ecd9')];
  for (let i = 0; i < pc; i++) {
    pos[i * 3] = (fr() - 0.5) * 30; pos[i * 3 + 1] = (fr() - 0.5) * 18; pos[i * 3 + 2] = -14 + fr() * 18;
    const c = pal[(fr() * pal.length) | 0];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const sprite = canvasTex(64, 64, (g, w) => blob(g, w / 2, w / 2, w / 2, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.12, map: sprite, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // état piloté par GSAP (une seule source de vérité, lue dans la boucle)
  const rig = { x: 2.2, y: -0.2, z: 0, scale: 1, tilt: 0.25, turn: 0, explode: 0, floatersY: 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let velocity = 0;
  let current = 'pizza';
  let introDone = false;

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  function show(key) {
    if (key === current || !models[key]) return;
    const prev = models[current];
    const next = models[key];
    current = key;
    gsap.killTweensOf([prev.scale, prev.rotation, next.scale, next.rotation]);
    gsap.to(prev.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: 'back.in(1.8)', onComplete: () => { prev.visible = false; } });
    gsap.to(prev.rotation, { y: '+=' + Math.PI, duration: 0.45, ease: 'power2.in' });
    next.visible = true;
    next.rotation.y = -Math.PI;
    gsap.fromTo(next.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 1, delay: 0.3, ease: 'back.out(1.7)' });
    gsap.to(next.rotation, { y: 0, duration: 1.2, delay: 0.3, ease: 'expo.out' });
  }

  function intro() {
    const p = models.pizza;
    p.position.y = 6; p.rotation.y = -2;
    gsap.to(p.position, { y: 0, duration: 1.6, ease: 'bounce.out', delay: 0.1 });
    gsap.to(p.rotation, { y: 0, duration: 2, ease: 'expo.out', delay: 0.1, onComplete: () => { introDone = true; } });
    gsap.from(floaters.position, { y: -8, duration: 2.2, ease: 'expo.out' });
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', resize);

  const timer = new THREE.Timer();
  let spinAngle = 0;
  function frame(now) {
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    velocity *= 0.92;

    camera.position.x = pointer.sx * 0.6;
    camera.position.y = 2.4 - pointer.sy * 0.4;
    camera.lookAt(0, 0, 0);

    stage.position.set(rig.x, rig.y + Math.sin(t * 1.1) * 0.08, rig.z);
    stage.scale.setScalar(rig.scale);
    stage.rotation.x = rig.tilt;
    stage.rotation.y = rig.turn + pointer.sx * 0.15;

    // 33 tours/min + boost selon la vitesse de scroll
    const speed = (reduced ? 0.15 : 0.55) + Math.min(Math.abs(velocity) / 600, 4);
    spinAngle += dt * speed;
    for (const k in models) {
      const m = models[k];
      if (!m.visible) continue;
      const sp = m.userData.spinner;
      if (sp) sp.rotation.y = k === 'pizza' ? spinAngle : spinAngle * 0.8;
    }

    // éclatement des parts de pizza
    const slices = models.pizza.userData.slices;
    slices.forEach((s, i) => {
      const e = rig.explode;
      const d = e * (0.75 + (i % 2) * 0.35);
      s.position.set(Math.cos(s.userData.mid) * d, Math.sin(s.userData.mid) * d, e * (0.5 + Math.sin(t * 2 + i) * 0.15));
      s.rotation.set(Math.sin(s.userData.mid) * e * 0.25, -Math.cos(s.userData.mid) * e * 0.25, 0);
    });

    floaters.position.y = rig.floatersY;
    floaters.children.forEach((o) => {
      const u = o.userData;
      o.position.y = u.base.y + Math.sin(t * u.sp + u.ph) * 0.4;
      o.position.x = u.base.x + Math.cos(t * u.sp * 0.7 + u.ph) * 0.25;
      o.rotation.x += u.rot.x * dt * 0.8;
      o.rotation.y += u.rot.y * dt * 0.8;
    });
    dust.rotation.y = t * 0.01;
    dust.position.y = (t * 0.15) % 2;

    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);

  return {
    rig, show, intro,
    setVelocity: (v) => { velocity = v; },
    get current() { return current; },
    isReady: () => introDone,
  };
}
