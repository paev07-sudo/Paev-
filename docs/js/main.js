// La Méthode Complète — site de vente
// ---------------------------------------------------------------
// À REMPLIR : colle ici tes liens systeme.io (voir README du dossier docs).
const CONFIG = {
  CHECKOUT_URL: '', // bon de commande systeme.io à 59 € (ex. https://tondomaine.systeme.io/commande)
  CAPTURE_URL: '',  // page de capture « Les 5 règles du débutant »
  CONTACT_EMAIL: '', // adresse de contact affichée dans les mentions légales
  LEAD_DELAY_MS: 25000,
};
// ---------------------------------------------------------------

import * as THREE from './three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = (n, d = 2) => n.toLocaleString('fr-FR', {minimumFractionDigits: d, maximumFractionDigits: d}) + ' €';

/* ---------------- links ---------------- */
$$('[data-checkout]').forEach((a) => {
  if (CONFIG.CHECKOUT_URL) a.href = CONFIG.CHECKOUT_URL;
  else a.addEventListener('click', (e) => { e.preventDefault(); toast('Lien de paiement pas encore branché : ajoute CHECKOUT_URL dans js/main.js.'); });
});
$$('[data-capture]').forEach((a) => {
  if (CONFIG.CAPTURE_URL) a.href = CONFIG.CAPTURE_URL;
  else a.addEventListener('click', (e) => { e.preventDefault(); toast('Page de capture pas encore branchée : ajoute CAPTURE_URL dans js/main.js.'); });
});
$('#year').textContent = new Date().getFullYear();

function toast(msg) {
  let t = $('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    Object.assign(t.style, {position: 'fixed', left: '50%', top: '86px', transform: 'translateX(-50%)', zIndex: 300, background: '#F2B632', color: '#0C1A1F', padding: '12px 18px', borderRadius: '14px', font: '600 14px Geist,sans-serif', boxShadow: '0 20px 40px -10px rgba(0,0,0,.5)', maxWidth: 'calc(100% - 32px)', textAlign: 'center'});
    document.body.append(t);
  }
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.hidden = true), 4200);
}

/* ---------------- nav + buy bar ---------------- */
const nav = $('#nav');
const buybar = $('#buybar');
const priceSec = $('#prix');
let priceVisible = false;
new IntersectionObserver(([e]) => { priceVisible = e.isIntersecting; onScroll(); }, {threshold: 0.15}).observe(priceSec);
function onScroll() {
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 40);
  buybar.classList.toggle('show', y > innerHeight * 0.8 && !priceVisible);
}
addEventListener('scroll', onScroll, {passive: true});
onScroll();

/* ---------------- reveal on scroll ---------------- */
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, {threshold: 0.18, rootMargin: '0px 0px -40px 0px'});
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

/* ---------------- 3D tilt cards ---------------- */
if (finePointer && !reduce) {
  $$('.tilt, .price-card').forEach((el) => {
    const max = el.classList.contains('price-card') ? 6 : 9;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------------- position size calculator ---------------- */
const cal = {cap: $('#c-cap'), risk: $('#c-risk'), entry: $('#c-entry'), stop: $('#c-stop')};
function calc() {
  const cap = +cal.cap.value || 0;
  const risk = +cal.risk.value;
  const entry = +cal.entry.value;
  const stop = +cal.stop.value;
  $('#c-risk-o').textContent = risk.toLocaleString('fr-FR') + ' %';
  cal.risk.style.setProperty('--p', ((risk - 0.25) / 4.75) * 100 + '%');
  const dist = Math.abs(entry - stop);
  const warn = $('#c-warn');
  const budget = (cap * risk) / 100;
  if (!dist || !cap || !entry) {
    $('#c-qty').textContent = '—';
    ['#c-loss', '#c-tp', '#c-gain'].forEach((s) => ($(s).textContent = '—'));
    warn.hidden = false;
    warn.textContent = !dist ? 'Ton stop est collé à ton entrée : place-le là où ton idée de trade devient fausse.' : 'Remplis le capital et le prix d\u2019entrée.';
    return;
  }
  const qty = Math.floor((budget / dist) * 100) / 100;
  const shown = qty >= 10 ? Math.floor(qty) : qty;
  const dir = entry > stop ? 1 : -1;
  const tp = entry + dir * 2 * dist;
  const loss = shown * dist;
  $('#c-qty').textContent = shown.toLocaleString('fr-FR');
  $('#c-loss').textContent = '−' + eur(loss);
  $('#c-tp').textContent = eur(tp);
  $('#c-gain').textContent = '+' + eur(shown * 2 * dist);
  if (risk > 2) {
    const ten = (1 - Math.pow(1 - risk / 100, 10)) * 100;
    warn.hidden = false;
    warn.textContent = `À ${risk.toLocaleString('fr-FR')} % par trade, 10 pertes d\u2019affilée coûtent ${ten.toFixed(0)} % du compte. La méthode : 1 % maximum.`;
  } else warn.hidden = true;
}
Object.values(cal).forEach((i) => i.addEventListener('input', calc));
calc();

/* ---------------- win-rate vs ratio simulator ---------------- */
const SEQ = {7: [1, 1, 0, 1, 1, 0, 1, 1, 0, 1], 4: [0, 1, 0, 0, 1, 0, 1, 0, 0, 1]};
const rows = $$('.sim-row');
rows.forEach((row) => {
  const dots = $('.sim-dots', row);
  for (let i = 0; i < 10; i++) dots.append(document.createElement('i'));
});
let simBusy = false;
$('#sim-run').addEventListener('click', async () => {
  if (simBusy) return;
  simBusy = true;
  $('#sim-note').classList.remove('show');
  rows.forEach((row) => {
    $$('i', row).forEach((d) => { d.className = ''; d.textContent = ''; });
    const t = $('[data-total]', row);
    t.textContent = '0 €';
    t.className = 'sim-total';
  });
  const totals = [0, 0];
  for (let k = 0; k < 10; k++) {
    rows.forEach((row, r) => {
      const wins = +row.dataset.wins;
      const rr = +row.dataset.rr;
      const w = SEQ[wins][k];
      totals[r] += w ? 100 * rr : -100;
      const d = $$('i', row)[k];
      d.className = w ? 'w' : 'l';
      d.textContent = innerWidth < 640 ? (w ? '+' : '−') : w ? '+' + 100 * rr : '−100';
      const t = $('[data-total]', row);
      t.textContent = (totals[r] > 0 ? '+' : totals[r] < 0 ? '−' : '') + Math.abs(totals[r]) + ' €';
      t.className = 'sim-total ' + (totals[r] > 0 ? 'pos' : totals[r] < 0 ? 'neg' : '');
    });
    await new Promise((r) => setTimeout(r, reduce ? 0 : 260));
  }
  $('#sim-note').classList.add('show');
  $('#sim-run').textContent = 'Relancer';
  simBusy = false;
});

/* ---------------- modules ---------------- */
const MODULES = [
  {t: 'Les bases, sans jargon', d: 'Ce qu\u2019est vraiment le trading, les marchés, le vocabulaire minimum et ton compte démo.', l: ['Bienvenue : comment suivre cette formation', 'Ce qu\u2019est vraiment le trading (et ce que ce n\u2019est pas)', 'Les marchés : forex, actions, indices, crypto, CFD', 'Le vocabulaire minimum', 'Choisir un courtier régulé et ouvrir un compte démo']},
  {t: 'Lire un graphique', d: 'Bougies, unités de temps, tendance, supports et résistances. Et pourquoi moins d\u2019indicateurs, c\u2019est mieux.', l: ['Les bougies japonaises', 'Les unités de temps', 'La tendance', 'Supports et résistances', 'Les indicateurs : moins, c\u2019est mieux']},
  {t: 'La gestion du risque', d: 'Le cœur de la méthode : la règle du 1 %, la taille de position, le stop-loss et le levier.', l: ['Pourquoi la plupart des comptes meurent', 'La règle du 1 %', 'Calculer sa taille de position', 'Le stop-loss : où, et pourquoi on n\u2019y touche plus', 'Le levier, sans se faire mal'], core: true},
  {t: 'Ratio et espérance', d: 'Gagner moins souvent, mais gagner : le ratio, le taux de réussite et l\u2019espérance de ta méthode.', l: ['Le ratio risque/rendement', 'Taux de réussite contre ratio', 'L\u2019espérance : savoir si ta méthode tient la route', 'Prendre ses gains']},
  {t: 'Ton plan de trading', d: 'Un plan écrit, un setup simple pour débuter et le test sur l\u2019historique.', l: ['Pourquoi un plan écrit', 'Le plan à remplir (bonus)', 'Un setup simple pour débuter', 'Tester sur l\u2019historique (backtest)']},
  {t: 'La psychologie du trader', d: 'FOMO, revenge trading, surtrading : les pièges, et les limites qui te protègent de toi.', l: ['Le FOMO (la peur de rater)', 'Le revenge trading (vouloir se refaire)', 'Le surtrading', 'Les limites qui te protègent de toi']},
  {t: 'Passer à la pratique', d: 'Le défi des 30 trades en démo, le journal, la revue de la semaine, la checklist et le passage en réel.', l: ['Le défi des 30 trades en démo', 'Le journal de trading', 'La revue de la semaine', 'La checklist avant chaque trade, et le passage en réel']},
];
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const modsEl = $('#mods');
MODULES.forEach((m, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mod reveal' + (m.core ? ' core' : '');
  b.innerHTML = `<span class="mod-n">0${i + 1}</span><h3>${m.t}</h3><p>${m.l.length} leçons${m.core ? ' · le cœur de la méthode' : ''}</p><span class="mod-more">Voir les leçons ${arrow}</span>`;
  b.addEventListener('click', () => openModule(i));
  modsEl.append(b);
  b.style.transitionDelay = (i % 4) * 80 + 'ms';
  io.observe(b);
});
function openModule(i) {
  const m = MODULES[i];
  $('#mod-tag').textContent = `Module ${i + 1} · ${m.l.length} leçons`;
  $('#mod-title').textContent = m.t;
  $('#mod-desc').textContent = m.d;
  const ol = $('#mod-list');
  ol.innerHTML = '';
  m.l.forEach((l, k) => {
    const li = document.createElement('li');
    li.textContent = l;
    li.style.animationDelay = 80 + k * 60 + 'ms';
    ol.append(li);
  });
  openModal($('#mod-modal'));
}

/* ---------------- modals ---------------- */
function openModal(d) {
  $$('dialog[open]').forEach((o) => o.close());
  d.showModal();
}
$$('dialog').forEach((d) => {
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close(); // click on backdrop
    if (e.target.closest('[data-close]')) d.close();
  });
});

/* lead magnet pop-up: once per visit, after a delay or when the mouse leaves the page */
const leadModal = $('#lead-modal');
let leadShown = sessionStorage.getItem('lead') === '1';
function maybeLead() {
  if (leadShown || $('dialog[open]') || priceVisible) return;
  leadShown = true;
  sessionStorage.setItem('lead', '1');
  openModal(leadModal);
}
setTimeout(maybeLead, CONFIG.LEAD_DELAY_MS);
if (finePointer) document.addEventListener('mouseout', (e) => { if (!e.relatedTarget && e.clientY < 8 && scrollY > 600) maybeLead(); });
$$('[data-open-lead]').forEach((b) => b.addEventListener('click', () => { leadShown = true; openModal(leadModal); }));

/* legal pages (templates — complete before selling, see formation/07-juridique.md) */
const who = CONFIG.CONTACT_EMAIL || '[ton email de contact]';
const LEGAL = {
  mentions: ['Mentions légales', `<p><b>Éditeur :</b> [Nom ou raison sociale], [statut, ex. micro-entreprise], SIRET [numéro], [adresse].</p><p><b>Contact :</b> ${who}</p><p><b>Hébergement du site :</b> GitHub Pages, GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. <b>Plateforme de formation et de paiement :</b> systeme.io.</p><p>Le contenu de ce site et de la formation est pédagogique. Il ne constitue pas un conseil en investissement personnalisé.</p>`],
  cgv: ['Conditions générales de vente', `<p><b>Produit :</b> formation en ligne « La Méthode Complète », accès à vie à l\u2019espace membre, 59 € TTC, paiement unique.</p><p><b>Accès :</b> immédiat après paiement, par email.</p><p><b>Garantie :</b> satisfait ou remboursé pendant 14 jours après l\u2019achat, sur simple demande à ${who}.</p><p><b>Droit de rétractation :</b> 14 jours. Pour un contenu numérique fourni immédiatement, il peut être perdu si tu demandes l\u2019accès immédiat et y renonces expressément au moment de la commande ; la garantie de 14 jours reste valable.</p><p><b>Risques :</b> la formation n\u2019est pas un conseil en investissement et ne promet aucun gain. Le trading comporte un risque élevé de perte en capital.</p><p><b>Médiation :</b> [nom et site du médiateur de la consommation].</p>`],
  confidentialite: ['Confidentialité', `<p>Ce site ne dépose aucun cookie de suivi. Tes données (nom, email, paiement) sont collectées uniquement sur les pages systeme.io (capture et commande), pour te donner accès à la formation et t\u2019envoyer les emails auxquels tu t\u2019es inscrit.</p><p>Tu peux te désinscrire à tout moment et demander l\u2019accès, la rectification ou la suppression de tes données à ${who}. Tu peux aussi saisir la CNIL.</p>`],
  contact: ['Contact', `<p>Une question sur la formation ou ta commande ? Écris à <b>${who}</b>. Réponse sous 48 h ouvrées.</p>`],
};
$$('[data-legal]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const [t, h] = LEGAL[a.dataset.legal];
  $('#legal-title').textContent = t;
  $('#legal-body').innerHTML = h;
  openModal($('#legal-modal'));
}));

/* ---------------- 3D candlestick scene ---------------- */
function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
function makeCandles(n, seed, drift) {
  const r = rng(seed);
  const out = [];
  let p = 0;
  for (let i = 0; i < n; i++) {
    const o = p;
    const c = o + (r() - 0.42 + drift) * 1.1;
    const h = Math.max(o, c) + r() * 0.45;
    const l = Math.min(o, c) - r() * 0.45;
    out.push({o, c, h, l});
    p = c;
  }
  return out;
}

function scene3d(canvas, opts) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  } catch (e) {
    canvas.remove();
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c1a1f, 14, 42);
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x0c1a1f, 0.9));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(6, 12, 10);
  scene.add(key);
  const amber = new THREE.PointLight(0xf2b632, 60, 30, 1.6);
  amber.position.set(4, 5, 4);
  scene.add(amber);

  const root = new THREE.Group();
  scene.add(root);

  const data = makeCandles(opts.count, opts.seed, opts.drift);
  const minL = Math.min(...data.map((d) => d.l));
  const maxH = Math.max(...data.map((d) => d.h));
  const ys = 7 / (maxH - minL);
  const Y = (v) => (v - minL) * ys;
  const gap = 0.62;
  const x0 = -((opts.count - 1) * gap) / 2;

  const green = new THREE.MeshStandardMaterial({color: 0x1fa971, roughness: 0.35, metalness: 0.15, emissive: 0x0b4a30, emissiveIntensity: 0.5});
  const red = new THREE.MeshStandardMaterial({color: 0xe0433a, roughness: 0.35, metalness: 0.15, emissive: 0x5a1410, emissiveIntensity: 0.5});
  const wickMat = new THREE.MeshStandardMaterial({color: 0xd9e3e5, roughness: 0.6});
  const box = new THREE.BoxGeometry(1, 1, 1);
  const candles = [];
  data.forEach((d, i) => {
    const g = new THREE.Group();
    const up = d.c >= d.o;
    const bodyH = Math.max(0.06, Math.abs(Y(d.c) - Y(d.o)));
    const body = new THREE.Mesh(box, up ? green : red);
    body.scale.set(0.38, bodyH, 0.38);
    body.position.y = Math.min(Y(d.c), Y(d.o)) + bodyH / 2;
    const wick = new THREE.Mesh(box, wickMat);
    wick.scale.set(0.06, Y(d.h) - Y(d.l), 0.06);
    wick.position.y = (Y(d.h) + Y(d.l)) / 2;
    g.add(wick, body);
    g.position.x = x0 + i * gap;
    g.userData = {delay: i * 0.035, base: wick.position.y};
    g.scale.y = reduce ? 1 : 0.001;
    root.add(g);
    candles.push(g);
  });

  // price path (glowing amber tube)
  const pts = data.map((d, i) => new THREE.Vector3(x0 + i * gap, Y(d.c), 0.45));
  const curve = new THREE.CatmullRomCurve3(pts);
  const tubeGeo = new THREE.TubeGeometry(curve, opts.count * 6, 0.035, 8, false);
  const tube = new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({color: 0xf2b632}));
  const tubeTotal = tubeGeo.index.count;
  tubeGeo.setDrawRange(0, reduce ? tubeTotal : 0);
  root.add(tube);

  // risk / reward zones on the last trade
  let zones = null;
  if (opts.zones) {
    const k = opts.count - 9;
    const entry = Y(data[k].c);
    const risk = 1.1;
    const xa = x0 + k * gap - 0.3;
    const xb = x0 + (opts.count - 1) * gap + 1.4;
    const mk = (color, y0, y1) => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.16, depthWrite: false}));
      m.scale.set(xb - xa, y1 - y0, 1.4);
      m.position.set((xa + xb) / 2, (y0 + y1) / 2, 0);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({color, transparent: true, opacity: 0.7}));
      e.scale.copy(m.scale);
      e.position.copy(m.position);
      return [m, e];
    };
    const zr = mk(0xe0433a, entry - risk, entry);
    const zg = mk(0x1fa971, entry, entry + risk * 2);
    zones = new THREE.Group();
    zones.add(...zr, ...zg);
    const line = new THREE.Mesh(box, new THREE.MeshBasicMaterial({color: 0xf3f1ec}));
    line.scale.set(xb - xa, 0.03, 0.03);
    line.position.set((xa + xb) / 2, entry, 0.72);
    zones.add(line);
    zones.visible = reduce;
    root.add(zones);
  }

  // floor grid + dust
  const grid = new THREE.GridHelper(60, 60, 0x2e6276, 0x1a3842);
  grid.position.y = -0.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);
  const dustN = 260;
  const dustPos = new Float32Array(dustN * 3);
  const r = rng(7);
  for (let i = 0; i < dustN; i++) {
    dustPos[i * 3] = (r() - 0.5) * 40;
    dustPos[i * 3 + 1] = r() * 14 - 1;
    dustPos[i * 3 + 2] = (r() - 0.5) * 24;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({color: 0xf2b632, size: 0.06, transparent: true, opacity: 0.55, depthWrite: false}));
  scene.add(dust);

  // layout + camera
  let w = 0, h = 0, mobile = false;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    mobile = w < 980;
    cam.fov = mobile ? 52 : 38;
    cam.updateProjectionMatrix();
    root.position.set(mobile ? 0 : opts.offsetX, (mobile ? -1.2 : -3.2) + (opts.y || 0), 0);
    root.scale.setScalar(mobile ? 0.62 : 1);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const target = {x: 0, y: 0};
  const cur = {x: 0, y: 0};
  if (!reduce) {
    addEventListener('pointermove', (e) => { target.x = e.clientX / innerWidth - 0.5; target.y = e.clientY / innerHeight - 0.5; }, {passive: true});
    addEventListener('deviceorientation', (e) => { if (e.gamma != null) { target.x = Math.max(-0.5, Math.min(0.5, e.gamma / 60)); target.y = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 90)); } }, {passive: true});
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }, {threshold: 0}).observe(canvas);

  const clock = new THREE.Clock();
  let raf = 0, started = false, t0 = 0;
  function frame() {
    const t = clock.getElapsedTime();
    if (!started) { started = true; t0 = t; }
    const s = t - t0 - (opts.startDelay || 0);
    cur.x += (target.x - cur.x) * 0.04;
    cur.y += (target.y - cur.y) * 0.04;
    const orbit = reduce ? 0.35 : Math.sin(t * 0.12) * 0.22 + 0.32;
    const rad = mobile ? 20 : 17;
    cam.position.set(Math.sin(orbit + cur.x * 0.5) * rad, 5.2 + cur.y * -2.2 + (mobile ? 2 : 0), Math.cos(orbit + cur.x * 0.5) * rad);
    cam.lookAt(mobile ? 0 : opts.offsetX * 0.35, mobile ? 2.4 : 1.4, 0);

    if (!reduce) {
      candles.forEach((g) => {
        const p = Math.min(1, Math.max(0, (s - g.userData.delay) / 0.7));
        const e = 1 - Math.pow(1 - p, 3);
        g.scale.y = Math.max(0.001, e);
        g.position.y = (1 - e) * g.userData.base * 0.6;
      });
      const pt = Math.min(1, Math.max(0, (s - 0.3) / 2.2));
      tubeGeo.setDrawRange(0, Math.floor(tubeTotal * pt / 3) * 3);
      if (zones) {
        const pz = Math.min(1, Math.max(0, (s - 2.4) / 0.8));
        zones.visible = pz > 0;
        zones.scale.y = 1 - Math.pow(1 - pz, 3) || 0.001;
      }
      dust.rotation.y = t * 0.015;
      dustGeo.attributes.position.array.forEach((_, i, a) => { if (i % 3 === 1) { a[i] += 0.004; if (a[i] > 13) a[i] = -1; } });
      dustGeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, cam);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const tick = () => { frame(); if (visible && !reduce) raf = requestAnimationFrame(tick); };
    tick();
  }
  loop();
}

scene3d($('#scene'), {count: 34, seed: 42, drift: 0.12, zones: true, offsetX: 5.5, startDelay: 0.2});
scene3d($('#final-scene'), {count: 44, seed: 9, drift: 0.1, zones: false, offsetX: 0, y: -2.2});
