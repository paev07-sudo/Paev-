import * as THREE from 'three';

// Pizza 3D réaliste : la photo détourée sert de dessus, la croûte de la photo sert de bord.
const R = 2, H = 0.15, N = 8;

function loadTex(src, onLoad) {
  const t = new THREE.TextureLoader().load(src, onLoad);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function cutFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 64, 0, 0);
  gr.addColorStop(0, '#d7a86a'); gr.addColorStop(0.15, '#f1dcb2'); gr.addColorStop(0.62, '#f3e2bf');
  gr.addColorStop(0.68, '#c8341d'); gr.addColorStop(0.82, '#b8301b'); gr.addColorStop(0.86, '#f6e7c4'); gr.addColorStop(1, '#f2d9a0');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(${200 + Math.random() * 40},${170 + Math.random() * 30},${120 + Math.random() * 30},.6)`;
    g.beginPath(); g.ellipse(Math.random() * 512, 18 + Math.random() * 22, 2 + Math.random() * 5, 1 + Math.random() * 3, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shadowBlob() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(40,25,10,.55)'); gr.addColorStop(0.55, 'rgba(40,25,10,.22)'); gr.addColorStop(1, 'rgba(40,25,10,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makePizza(images) {
  const group = new THREE.Group();
  const photo = loadTex(images.pizza);
  photo.repeat.set(1 / (2 * R), 1 / (2 * R));
  photo.offset.set(0.5, 0.5);
  const crust = loadTex(images.crust);
  const wallMat = new THREE.MeshStandardMaterial({ map: crust, roughness: 0.75 });
  crust.wrapS = THREE.RepeatWrapping;

  const topMat = new THREE.MeshStandardMaterial({ map: photo, roughness: 0.62, metalness: 0 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: '#d9a865', roughness: 0.9, side: THREE.BackSide });
  const cutMat = new THREE.MeshStandardMaterial({ map: cutFaceTexture(), roughness: 0.8, side: THREE.DoubleSide });

  const slices = [];
  const step = (Math.PI * 2) / N;
  for (let i = 0; i < N; i++) {
    const a0 = i * step, a1 = (i + 1) * step, len = a1 - a0;
    const s = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.absarc(0, 0, R, a0, a1, false); shape.lineTo(0, 0);

    const top = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24).rotateX(-Math.PI / 2).translate(0, H, 0), topMat);
    const bottom = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24).rotateX(-Math.PI / 2), bottomMat);

    const wallGeo = new THREE.CylinderGeometry(R, R * 0.985, H, 24, 1, true, a0 + Math.PI / 2, len).translate(0, H / 2, 0);
    const uv = wallGeo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (a0 + uv.getX(k) * len) / (Math.PI * 2));
    const wall = new THREE.Mesh(wallGeo, wallMat);
    const faceGeo = () => new THREE.PlaneGeometry(R, H).translate(R / 2, H / 2, 0);
    const f0 = new THREE.Mesh(faceGeo(), cutMat); f0.rotation.y = a0;
    const f1 = new THREE.Mesh(faceGeo(), cutMat); f1.rotation.y = a1;

    for (const m of [top, bottom, wall, f0, f1]) { m.castShadow = true; m.receiveShadow = true; s.add(m); }
    s.userData = { mid: (a0 + a1) / 2 };
    slices.push(s);
    group.add(s);
  }
  return { group, slices };
}

export function createPizzaScene(canvas, images, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight('#ffffff', '#e9dccb', 1.6));
  const sun = new THREE.DirectionalLight('#fff4e6', 2.2);
  sun.position.set(-3, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  sun.shadow.radius = 14; sun.shadow.blurSamples = 20; sun.shadow.bias = -0.0005;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#ffe2c2', 0.8);
  rim.position.set(5, 2, -4);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.6; floor.receiveShadow = true;
  scene.add(floor);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: shadowBlob(), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -0.59;
  scene.add(blob);

  const holder = new THREE.Group();   // position / inclinaison pilotées par le scroll
  const spinner = new THREE.Group();  // rotation continue
  const { group: pizza, slices } = makePizza(images);
  spinner.add(pizza);
  holder.add(spinner);
  scene.add(holder);

  // une seule source de vérité, animée par GSAP et lue dans la boucle
  const rig = { x: 0, y: 0, lift: 0, scale: 1, tilt: 0.0, explode: 0, camY: 6.2, camZ: 8.5, spin: 1 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  const timer = new THREE.Timer();
  let angle = 0, velocity = 0;
  renderer.setAnimationLoop((now) => {
    timer.update(now);
    if (!visible) return;
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    pointer.sx += (pointer.x - pointer.sx) * 0.06;
    pointer.sy += (pointer.y - pointer.sy) * 0.06;
    velocity *= 0.9;

    camera.position.set(pointer.sx * 0.5, rig.camY - pointer.sy * 0.3, rig.camZ);
    camera.lookAt(0, 0, 0);

    angle += dt * ((reduced ? 0.05 : 0.22) * rig.spin + Math.min(Math.abs(velocity) / 2500, 1.5));
    spinner.rotation.y = angle;
    holder.position.set(rig.x, rig.y + rig.lift + Math.sin(t * 1.2) * 0.04, 0);
    holder.rotation.x = rig.tilt + pointer.sy * 0.06;
    holder.rotation.z = -pointer.sx * 0.06;
    holder.scale.setScalar(rig.scale);
    blob.position.x = rig.x; blob.scale.setScalar(rig.scale * (1 - rig.lift * 0.15));
    blob.material.opacity = 1 - Math.min(rig.lift * 0.35, 0.6);

    slices.forEach((s, i) => {
      const e = rig.explode;
      const d = e * (0.55 + (i % 2) * 0.25);
      s.position.set(Math.cos(s.userData.mid) * d, e * (0.35 + 0.12 * Math.sin(t * 1.5 + i)), -Math.sin(s.userData.mid) * d);
      s.rotation.set(-Math.sin(s.userData.mid) * e * 0.18, 0, -Math.cos(s.userData.mid) * e * 0.18);
    });

    renderer.render(scene, camera);
  });

  return { rig, setVelocity: (v) => { velocity = v; } };
}
