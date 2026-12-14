import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createPizzaScene } from './scene.js';
import { MENU, ORDER } from './data.js';

gsap.registerPlugin(ScrollTrigger);

const IMG = window.JP_IMG || {};
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// images : une seule copie de chaque photo dans la page
$$('img[data-img]').forEach((img) => { img.src = IMG[img.dataset.img]; });
const MENU_IMG = { pizza: 'pizza', kebab: 'kebab', tacos: 'tacos', drinks: 'boissons' };

// ---------- pizza 3D ----------
let pizza = null;
try {
  pizza = createPizzaScene($('#pizza3d'), IMG, { reduced });
} catch (e) {
  console.warn('WebGL indisponible', e);
}

// ---------- inclinaison 3D au survol des photos ----------
function tilt(el, strength) {
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
  const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
  const host = el.parentElement;
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    rx(((e.clientY - r.top) / r.height - 0.5) * -strength);
    ry(((e.clientX - r.left) / r.width - 0.5) * strength);
  });
  host.addEventListener('pointerleave', () => { rx(0); ry(0); });
}
if (!reduced) $$('.food img').forEach((img) => tilt(img, 16));

// ---------- carte ----------
let active = 'pizza';
const fmt = (p) => (Number.isInteger(p) ? `${p}.–` : p.toFixed(2));

ORDER.forEach((key) => {
  const b = document.createElement('button');
  b.className = 'tab'; b.type = 'button'; b.role = 'tab';
  b.textContent = MENU[key].label;
  b.dataset.key = key;
  b.setAttribute('aria-selected', key === active);
  b.addEventListener('click', () => selectTab(key));
  $('#tabs').appendChild(b);
});

function renderItems(key, animate) {
  const cat = MENU[key];
  $('#items').innerHTML = cat.items.map((it) => `
    <li class="item">
      <div class="item-head"><h3>${it.name}</h3>${it.star ? '<span class="star">Coup de cœur</span>' : ''}<span class="fill"></span><span class="price">${fmt(it.price)}</span></div>
      <p>${it.desc}</p>
    </li>`).join('');
  $('#extras').innerHTML = cat.extras
    ? Object.entries(cat.extras).map(([t, list]) => `<div><h4>${t}</h4><div class="chips">${list.map((x) => `<span class="chip">${x}</span>`).join('')}</div></div>`).join('')
    : '';
  $('#menu-cat').textContent = cat.label;
  $('#menu-tag').textContent = cat.tag;
  if (animate && !reduced) {
    gsap.from('.item', { y: 24, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' });
    if (cat.extras) gsap.from('.chip', { y: 10, opacity: 0, duration: 0.4, stagger: 0.02, ease: 'power2.out', delay: 0.2 });
  }
}

const menuImg = $('#menu-img');
const plate = $('.plate');
// la pizza du menu tourne lentement sur elle-même
const spin = gsap.to(menuImg, { rotation: '+=360', duration: 40, ease: 'none', repeat: -1, paused: reduced });
function setMenuImage(key) {
  menuImg.src = IMG[MENU_IMG[key]];
  menuImg.alt = MENU[key].label;
  menuImg.classList.toggle('round', key === 'pizza');
  if (key === 'pizza' && !reduced) spin.play(); else { spin.pause(); gsap.set(menuImg, { rotation: 0 }); }
}

function selectTab(key) {
  if (key === active) return;
  active = key;
  $$('.tab').forEach((t) => t.setAttribute('aria-selected', t.dataset.key === key));
  renderItems(key, true);
  if (reduced) { setMenuImage(key); return; }
  gsap.timeline()
    .to(plate, { rotationY: 90, scale: 0.85, opacity: 0, duration: 0.35, ease: 'power2.in' })
    .add(() => setMenuImage(key))
    .fromTo(plate, { rotationY: -90, scale: 0.85, opacity: 0 }, { rotationY: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'back.out(1.4)' })
    .add(() => ScrollTrigger.refresh());
}
setMenuImage(active);
renderItems(active, false);
if (!reduced) {
  const host = $('.menu-visual');
  const rx = gsap.quickTo(menuImg, 'rotationX', { duration: 0.6, ease: 'power3' });
  const ry = gsap.quickTo(menuImg, 'rotationY', { duration: 0.6, ease: 'power3' });
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    rx(((e.clientY - r.top) / r.height - 0.5) * -18);
    ry(((e.clientX - r.left) / r.width - 0.5) * 18);
  });
  host.addEventListener('pointerleave', () => { rx(0); ry(0); });
}
$$('[data-tab]').forEach((a) => a.addEventListener('click', () => selectTab(a.dataset.tab)));

// ---------- intro : la pizza se découpe au scroll ----------
let counted = false;
function countUp() {
  if (counted) return;
  counted = true;
  $$('[data-count]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.count, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  });
}

const mm = gsap.matchMedia();
mm.add({ mobile: '(max-width: 860px)', desktop: '(min-width: 861px)' }, (ctx) => {
  const m = ctx.conditions.mobile;
  if (pizza) {
    Object.assign(pizza.rig, m
      ? { x: 0, y: 1.9, lift: 0, scale: 0.5, tilt: 0, explode: 0, camY: 7.6, camZ: 7.2 }
      : { x: 1.6, y: 0, lift: 0, scale: 1, tilt: 0, explode: 0, camY: 6.2, camZ: 8.5 });
  }
  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: '#intro', start: 'top top', end: 'bottom bottom', scrub: 1 },
  });
  tl.to('.hero-copy', { y: -80, opacity: 0, duration: 0.25 }, 0)
    .to('.scroll-hint', { opacity: 0, duration: 0.1 }, 0)
    .to('.big-word', { scale: 1.25, opacity: 0.5, duration: 1 }, 0);
  if (pizza) {
    tl.to(pizza.rig, m
      ? { y: 1.5, camY: 10, camZ: 2.4, lift: 0.3, explode: 0.9, scale: 0.5, duration: 0.45 }
      : { x: -1.8, camY: 10, camZ: 2.6, lift: 0.4, explode: 1, scale: 1, duration: 0.45 }, 0.05);
    tl.to(pizza.rig, { explode: 0, lift: 0, duration: 0.3 }, 0.72);
    tl.to(pizza.rig, m ? { camY: 6.5, camZ: 8, duration: 0.25 } : { camY: 5.4, camZ: 9, x: -1.2, duration: 0.25 }, 0.75);
  }
  tl.to('.story-copy', { autoAlpha: 1, duration: 0.2 }, 0.32)
    .fromTo('.story-copy > *', { y: 40 }, { y: 0, stagger: 0.03, duration: 0.2 }, 0.32)
    .add(() => countUp(), 0.4);
  ScrollTrigger.create({ trigger: '#intro', start: 'top top', end: 'bottom bottom', onUpdate: (s) => pizza?.setVelocity(s.getVelocity()) });
});

// ---------- spécialités : défilement horizontal ----------
const track = $('.h-track');
const hScroll = gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: 'none',
  scrollTrigger: { trigger: '#specialites', pin: true, start: 'top top', end: () => `+=${track.scrollWidth - window.innerWidth}`, scrub: 1, invalidateOnRefresh: true },
});
$$('.panel').forEach((panel) => {
  const img = $('.food img', panel);
  const st = { trigger: panel, containerAnimation: hScroll, start: 'left right', end: 'right left', scrub: true };
  gsap.fromTo($('.panel-word', panel), { xPercent: 25 }, { xPercent: -25, ease: 'none', scrollTrigger: st });
  if (!reduced) gsap.fromTo(img, { rotationZ: -8, y: 60, scale: 0.85 }, { rotationZ: 6, y: -40, scale: 1.05, ease: 'none', scrollTrigger: st });
  gsap.from($('.panel-text', panel).children, {
    y: 50, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: panel, containerAnimation: hScroll, start: 'left 60%' },
  });
});

// ---------- titres qui apparaissent ----------
$$('#menu h2, #infos h2, .info-grid > div').forEach((el) => {
  gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
});

// bandeau défilant, accéléré par le scroll
const marquee = gsap.to('.marquee-track', { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });
ScrollTrigger.create({
  onUpdate: (self) => {
    gsap.to(marquee, { timeScale: self.direction * (1 + Math.min(Math.abs(self.getVelocity()) / 400, 4)), duration: 0.2, overwrite: true });
    gsap.to(marquee, { timeScale: self.direction, duration: 1, delay: 0.3 });
  },
});

ScrollTrigger.create({ start: 40, onToggle: (s) => $('.nav').classList.toggle('scrolled', s.isActive) });

// ---------- entrée ----------
const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1800))]);
Promise.all([fontsReady, new Promise((r) => setTimeout(r, 600))]).then(() => {
  ScrollTrigger.refresh();
  const tl = gsap.timeline();
  tl.to('#loader', { opacity: 0, duration: 0.6, onComplete: () => $('#loader').remove() });
  if (pizza && window.scrollY < 10) {
    const r = pizza.rig;
    const target = { lift: r.lift, scale: r.scale };
    r.lift = 3; r.scale *= 0.7;
    tl.to(r, { lift: target.lift, scale: target.scale, duration: 1.6, ease: 'power3.out' }, 0.1);
  }
  tl.from('.nav', { y: -60, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.2)
    .from('.h-in', { yPercent: 110, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0.3)
    .from('.hero-copy .eyebrow, .lead, .cta', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.7)
    .from('.big-word', { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0.2);
});
