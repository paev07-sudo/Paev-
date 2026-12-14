import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createScene } from './scene.js';
import { MENU, ORDER } from './data.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- 3D ----------
let scene = null;
try {
  scene = createScene($('#scene'), { reduced });
} catch (e) {
  console.warn('WebGL indisponible', e);
  document.body.classList.add('no-webgl');
}

// ---------- carte ----------
let active = 'pizza';
const tabs = $('#tabs');
const cards = $('#cards');
const extras = $('#extras');
const fmt = (p) => (Number.isInteger(p) ? `${p}.–` : p.toFixed(2));

ORDER.forEach((key) => {
  const b = document.createElement('button');
  b.className = 'tab';
  b.type = 'button';
  b.role = 'tab';
  b.textContent = MENU[key].label;
  b.dataset.key = key;
  b.setAttribute('aria-selected', key === active);
  b.addEventListener('click', () => selectTab(key));
  tabs.appendChild(b);
});

function renderCards(key) {
  const cat = MENU[key];
  cards.innerHTML = cat.items.map((it) => `
    <article class="card${it.star ? ' star' : ''}">
      ${it.star ? '<span class="badge">Coup de cœur</span>' : ''}
      <div class="card-head"><h3>${it.name}</h3><span class="price">${fmt(it.price)}</span></div>
      <p>${it.desc}</p>
    </article>`).join('');
  extras.innerHTML = cat.extras
    ? Object.entries(cat.extras).map(([t, list]) => `<div><h4>${t}</h4><div class="chips">${list.map((x) => `<span class="chip">${x}</span>`).join('')}</div></div>`).join('')
    : '';
  $('#stage-label').textContent = cat.label;
  $('#stage-tag').textContent = cat.tag;
  bindTilt();
  if (!reduced) {
    gsap.from('.card', { y: 40, opacity: 0, rotateX: -25, duration: 0.7, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
    if (cat.extras) gsap.from('.chip', { scale: 0.6, opacity: 0, duration: 0.4, stagger: 0.03, ease: 'back.out(2)', delay: 0.2 });
    gsap.from('.stage-caption', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' });
  }
}

function selectTab(key) {
  if (key === active) return;
  active = key;
  $$('.tab').forEach((t) => t.setAttribute('aria-selected', t.dataset.key === key));
  renderCards(key);
  scene?.show(key);
}

function bindTilt() {
  $$('.card').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotateX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotateY', { duration: 0.5, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
      if (!reduced) { rx((0.5 - py) * 14); ry((px - 0.5) * 14); }
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}
renderCards(active);

// ---------- titre découpé en lettres ----------
$$('[data-split]').forEach((el) => {
  el.innerHTML = [...el.textContent].map((c) => `<span class="ch">${c}</span>`).join('');
});

// ---------- chorégraphie au scroll ----------
function rigStates(mobile) {
  return mobile
    ? [
      { x: 0, y: 2.0, scale: 0.46, tilt: 0.35, turn: 0, explode: 0, floatersY: 0 },
      { x: 0, y: 2.1, scale: 0.4, tilt: 0.85, turn: 0.6, explode: 0.8, floatersY: 2 },
      { x: 0, y: 2.0, scale: 0.44, tilt: 0.3, turn: 0, explode: 0, floatersY: 4 },
      { x: 0, y: 3.0, scale: 0.3, tilt: 0.2, turn: 0, explode: 0, floatersY: 6 },
    ]
    : [
      { x: 2.6, y: -0.3, scale: 1, tilt: 0.28, turn: 0, explode: 0, floatersY: 0 },
      { x: -3.2, y: -0.3, scale: 0.8, tilt: 0.75, turn: 0.6, explode: 0.85, floatersY: 2 },
      { x: -3.0, y: -0.35, scale: 0.95, tilt: 0.3, turn: 0, explode: 0, floatersY: 4 },
      { x: 0, y: 1.7, scale: 0.6, tilt: 0.2, turn: 0, explode: 0, floatersY: 6 },
    ];
}

if (scene) {
  const mm = gsap.matchMedia();
  mm.add({ mobile: '(max-width: 860px)', desktop: '(min-width: 861px)' }, (ctx) => {
    const S = rigStates(ctx.conditions.mobile);
    Object.assign(scene.rig, S[0]);
    const seg = (from, to, trigger, start, end) => gsap.fromTo(scene.rig, { ...from }, {
      ...to, ease: 'power1.inOut', immediateRender: false,
      scrollTrigger: { trigger, start, end, scrub: 1.2 },
    });
    seg(S[0], S[1], '#histoire', 'top bottom', 'center center');
    seg(S[1], S[2], '#menu', 'top bottom', 'top 20%');
    seg(S[2], S[3], '#infos', 'top bottom', 'center center');
  });

  ScrollTrigger.create({
    trigger: '#menu', start: 'top 60%', end: 'bottom 40%',
    onEnter: () => scene.show(active),
    onEnterBack: () => scene.show(active),
    onLeaveBack: () => scene.show('pizza'),
  });

  ScrollTrigger.create({ onUpdate: (self) => scene.setVelocity(self.getVelocity()) });
}

// textes qui apparaissent
$$('.reveal').forEach((el) => {
  gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
});
$$('[data-count]').forEach((el) => {
  const o = { v: 0 };
  gsap.to(o, {
    v: +el.dataset.count, duration: 1.6, ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 90%' },
    onUpdate: () => { el.textContent = Math.round(o.v); },
  });
});

// bandeau défilant, accéléré par le scroll
const marquee = gsap.to('.marquee-track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
let mDir = 1;
ScrollTrigger.create({
  onUpdate: (self) => {
    mDir = self.direction;
    gsap.to(marquee, { timeScale: mDir * (1 + Math.min(Math.abs(self.getVelocity()) / 300, 5)), duration: 0.2, overwrite: true });
    gsap.to(marquee, { timeScale: mDir, duration: 1.2, delay: 0.25 });
  },
});

// barre de navigation
ScrollTrigger.create({
  start: 60,
  onToggle: (self) => $('.nav').classList.toggle('scrolled', self.isActive),
});

// ---------- entrée en scène ----------
const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1800))]);
Promise.all([fontsReady, new Promise((r) => setTimeout(r, 700))]).then(() => {
  ScrollTrigger.refresh();
  const tl = gsap.timeline();
  tl.to('#loader', { opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: () => $('#loader').remove() });
  tl.add(() => scene?.intro(), 0.1);
  tl.from('.nav', { y: -80, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.3);
  tl.from('.t-jazz .ch', { yPercent: 110, rotate: 12, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.4);
  tl.from('.t-pizza .ch', { yPercent: 110, rotate: -8, opacity: 0, duration: 1.1, stagger: 0.06, ease: 'expo.out' }, 0.55);
  tl.from('.hero-copy .eyebrow, .lead, .cta, .scroll-hint', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.9);
});
