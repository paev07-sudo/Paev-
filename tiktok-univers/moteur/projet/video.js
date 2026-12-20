// Réalisateur automatique : construit toute la vidéo à partir de story.json + audio/vo.words.json.
// Aucun code à écrire par épisode : on décrit l'histoire, les personnages, les décors et les plans en JSON.
// S'appuie sur le moteur 3d-video-studio (servi sous /_engine/src/ par film.mjs).
import { THREE, V3, clamp, lerp, ease, smooth, run } from 'engine/core.js';
import { makeStage, MOODS, lamp } from 'engine/stage.js';
import { addRoom } from 'engine/sets/room.js';
import { addHouse } from 'engine/sets/house.js';
import { lacquer } from 'engine/materials.js';
import { makeChar, exprAt, talkAt, stand, sitOn } from 'engine/chars.js';
import * as P from 'engine/props.js';
import STORY from './story.json' with { type: 'json' };
import WORDS from './audio/vo.words.json' with { type: 'json' };

// ------------------------------------------------------------------ look
const LOOK = {
  indoor: { ink: 1.0, inkWidth: [3.6, 1.6], inkCrease: [48, 62], inkId: 0.6, ao: 0.7, aoRadius: 0.4, bloom: 0.9, vignette: [0.2, 0.42] },
  outdoor: { ink: 0.95, inkWidth: [3.0, 1.4], inkCrease: null, vignette: [0.16, 0.45] },
};
const withLook = (mood, where) => ({ ...MOODS[mood], name: mood, paint: { ...MOODS[mood].paint, ...LOOK[where] } });
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const hex = (c) => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);

// ------------------------------------------------------------------ timings
// Les mots portent l'indice de leur phrase (champ p), écrit par voix.py.
const NPH = STORY.phrases.length;
const phStart = [], phEnd = [];
for (const w of WORDS) { if (phStart[w.p] === undefined) phStart[w.p] = w.s; phEnd[w.p] = w.e; }
const END = (STORY.fin ?? (WORDS[WORDS.length - 1].e + (STORY.carton ? 3.5 : 1.6)));

// ------------------------------------------------------------------ décors (une scène 3D par décor, réutilisée)
const decors = {};
function buildDecor(id) {
  if (decors[id]) return decors[id];
  const D = STORY.decors[id];
  const outdoor = D.type === 'rue';
  const mood = D.ambiance || 'day';
  const st = makeStage({ mood: withLook(mood, outdoor ? 'outdoor' : 'indoor'), fov: 40 });
  const night = mood === 'night';
  let set, anchors;
  if (outdoor) {
    set = addHouse(st.scene, clean({ seed: D.seed ?? 3, storeys: D.etages ?? 2, lights: night || mood === 'dusk', siding: D.facade ? hex(D.facade) : undefined, doorColor: D.porte ? hex(D.porte) : undefined }));
    const a = set.at;
    if (Object.values(D.objets || {}).some((o) => o.type === 'lampe')) {
      const rm = []; set.group.traverse((o) => { if ((o.isPointLight || o.isSprite) && Math.abs(o.position.y - 1.75) < 0.01 && Math.abs(o.position.z - 0.25) < 0.01) rm.push(o); });
      for (const o of rm) o.parent.remove(o);
    }
    anchors = { centre: a.sidewalk.clone().setZ(5.6), porte: a.porch.clone(), pelouse: a.lawn.clone(), rue: a.sidewalk.clone(), boite: a.mailbox.clone(), dir: 1 };
    if (night) for (const x of [-6, 6]) { const l = P.streetLamp({ on: true }); l.position.set(x, 0, 7.0); st.scene.add(l); lamp(st.scene, x, 3.6, 7.0, { intensity: 40, range: 12 }); }
  } else {
    set = addRoom(st.scene, clean({ kind: D.piece || 'living', w: D.largeur ?? 7, d: D.profondeur ?? 5, h: 3, wall: D.mur ? hex(D.mur) : undefined,
      floor: D.sol || 'wood', view: D.vue || (night ? 'skylineNight' : 'street'), night, seed: D.seed ?? 4, sign: D.panneau, tvText: D.tele }));
    lacquer(set.group);
    const d = D.profondeur ?? 5;
    const kind = D.piece || 'living';
    anchors = { centre: V3(0, 0, -d * 0.45 + 0.8), fond: V3(0, 0, -d * 0.75), avant: V3(0, 0, -d * 0.2), dir: 1 };
    if (kind === 'shop' && set.at.behindDesk) anchors.centre = set.at.behindDesk.clone();
    if (kind === 'living' && set.at.sofaSeat) { anchors.assise = set.at.sofaSeat.clone().setY(0); anchors.siege = set.at.sofaSeat.y; }
    else if (kind === 'office' && set.at.behindDesk) { anchors.assise = set.at.behindDesk.clone(); anchors.siege = 0.45; }
    else if (kind === 'kitchen') { anchors.assise = V3(0, 0, -d * 0.4 - 0.6); anchors.siege = 0.45; }
    if (set.at.sofaSeat) anchors.canape = set.at.sofaSeat.clone();
    if (set.at.behindDesk) anchors.bureau = set.at.behindDesk.clone();
    const pd = P.pendant({ on: true }); pd.position.set(0.4, 3, -d * 0.45); st.scene.add(pd);
  }
  // accessoires posés dans le décor : [{ objet, x, z, texte }]
  const props = {};
  for (const [pid, pr] of Object.entries(D.objets || {})) {
    let o;
    switch (pr.type) {
      case 'lettre': o = P.paper(pr.lignes || ['']); break;
      case 'colis': o = P.parcel({ label: pr.texte || '' }); break;
      case 'panneau': o = P.sign(pr.lignes || pr.texte || '', { w: pr.l ?? 1.2, h: pr.h ?? 0.6 }); break;
      case 'lit': o = P.hospitalBed(); break;
      case 'table': o = P.table(); break;
      case 'chaise': o = P.chair(); break;
      case 'plante': o = P.plant(); break;
      case 'boite': o = P.mailbox(); break;
      case 'lampadaire': o = P.streetLamp({ on: true }); break;
      case 'canard': o = P.duck(); break;
      case 'tele': o = P.tv({ lines: pr.lignes || [''] }); break;
      case 'telephone': o = P.deskPhone(); break;
      case 'cadre': o = P.frame({}); break;
      case 'lampe': o = lampe(pr); break;
      default: o = P.parcel({ label: pr.texte || '?' });
    }
    o.position.set(pr.x ?? 0, pr.y ?? 0, pr.z ?? -1.5);
    if (pr.ancre && set.at[pr.ancre]) o.position.copy(set.at[pr.ancre]).add(V3(pr.x ?? 0, pr.y ?? 0, pr.z ?? 0)); if (pr.rot) o.rotation.y = pr.rot; if (pr.echelle && pr.type !== 'lampe') o.scale.setScalar(pr.echelle);
    st.scene.add(o); props[pid] = o;
  }
  return (decors[id] = { st, set, anchors, outdoor, chars: {}, props, D });
}
// lampe de perron animable : états 'allumee' | 'tremble' | 'faible' | 'eteinte' | 'eblouit'
function lampe(pr) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x23252b, roughness: 0.5, metalness: 0.3 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.03), dark); plate.position.z = 0.015; g.add(plate);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.07, 4), dark); cap.position.set(0, 0.06, 0.11); cap.rotation.y = Math.PI / 4; g.add(cap);
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), glassMat); glass.position.set(0, -0.03, 0.11); g.add(glass);
  const { light, sprite } = lamp(g, 0, -0.03, 0.2, { intensity: 4, range: 4, glow: 0.55 });
  g.userData.setEtat = (etat, t) => {
    let k = 1;
    if (etat === 'tremble') k = 0.5 + 0.5 * Math.max(0, Math.sin(t * 23) * Math.sin(t * 7.3 + 1) + (Math.sin(t * 3.1) > 0.6 ? -0.9 : 0));
    else if (etat === 'faible') k = 0.3; else if (etat === 'eteinte') k = 0; else if (etat === 'eblouit') k = 3.5;
    k = Math.max(0, k);
    const c = 0.22 + 0.9 * Math.min(k, 1.3);
    glassMat.color.setRGB(c, 0.85 * c, 0.5 * c);
    light.intensity = 4 * k; sprite.material.opacity = Math.min(0.95, 0.85 * k); sprite.scale.setScalar(0.25 + 0.4 * Math.min(k, 3.5)); sprite.visible = k > 0.02;
  };
  g.userData.setEtat(pr.etat || 'allumee', 0);
  g.scale.setScalar(pr.echelle ?? 1.7);
  return g;
}
function charIn(dec, id) {
  if (dec.chars[id]) return dec.chars[id];
  const c = STORY.personnages[id];
  const ch = makeChar(clean({ R: c.R ?? (c.age === 'enfant' ? 0.19 : 0.21), shirt: hex(c.haut), shirt2: c.haut2 ? hex(c.haut2) : undefined, pants: c.bas ? hex(c.bas) : undefined,
    hair: c.cheveux, hair2: c.cheveux2 || c.cheveux, style: c.coiffure, glasses: !!c.lunettes, acc: c.accessoires,
    outfit: c.tenue, build: c.age === 'enfant' ? 'kid' : c.silhouette, girth: c.carrure }));
  const holder = new THREE.Group(); holder.add(ch); dec.st.scene.add(holder);
  holder.visible = false;
  return (dec.chars[id] = { ch, holder });
}

// ------------------------------------------------------------------ cadrage automatique
// Champ horizontal pour fov vertical 40° en 9:16 -> largeur de cadre = K * distance.
const K = (fov) => 2 * Math.tan(Math.atan(Math.tan((fov * Math.PI) / 360) * (1080 / 1920)));
const RATIO = { large: 0.085, duo: 0.2, plan: 0.3, gros: 0.42, tresgros: 0.62 };
const TYPE = { large: 'wide', duo: 'twoshot', plan: 'interior', gros: 'talker', tresgros: 'device', decor: 'wide', objet: 'pov' };
const SLOT = { gauche: -0.45, centre: 0, droite: 0.45, loin_gauche: -1.6, loin_droite: 1.6 };

function hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; }

const shots = [];
const caps = [];
const sounds = [];
let prevDecor = null;
STORY.plans.forEach((pl, i) => {
  const dec = buildDecor(pl.decor);
  const { st, anchors } = dec;
  const p0 = pl.phrases[0], p1 = pl.phrases[pl.phrases.length - 1];
  const start = i === 0 ? 0 : phStart[p0] - 0.12;
  const nx = STORY.plans[i + 1];
  const end = nx ? phStart[nx.phrases[0]] - 0.12 : END;
  const dur = end - start;
  const base = (anchors[pl.lieu || 'centre'] || anchors.centre).clone();
  const cast = (pl.persos || []).map((pp, k) => {
    const { ch, holder } = charIn(dec, pp.id);
    const off = SLOT[pp.pos || (pl.persos.length === 1 ? 'centre' : (k ? 'droite' : 'gauche'))] ?? 0;
    const b = pp.pose === 'assis' && !pl.lieu && anchors.assise ? anchors.assise : base;
    return { pp, ch, holder, x: b.x + off + (pp.dx || 0), z: b.z + (pp.dz || 0) };
  });
  // centre d'intérêt du cadrage
  const cadre = pl.cadre || (cast.length > 1 ? 'duo' : cast.length ? 'plan' : 'decor');
  const focusChars = pl.focus ? cast.filter((c) => c.pp.id === pl.focus) : cast;
  const fc = focusChars.length ? focusChars : cast;
  const R = fc.length ? fc[0].ch.R : 0.2;
  let cx = fc.length ? fc.reduce((a, c) => a + c.x, 0) / fc.length : base.x;
  let cz = fc.length ? fc.reduce((a, c) => a + c.z, 0) / fc.length : base.z;
  const kid = fc.length && STORY.personnages[fc[0].pp.id].age === 'enfant';
  let headY = fc.length ? (kid ? 1.05 : 1.42) * (R / 0.2) : 1.3;
  if (fc.some((c) => c.pp.pose === 'assis')) headY *= 0.72;
  const fov = cadre === 'large' || cadre === 'decor' ? 46 : 38;
  let dist;
  if (cadre === 'decor') dist = dec.outdoor ? 13 : 5.2;
  else if (cadre === 'objet') dist = pl.distance ?? 4.2;
  else dist = (2 * R) / (RATIO[cadre] * K(fov));
  if (cadre === 'duo' && cast.length > 1) { const span = Math.abs(cast[0].x - cast[cast.length - 1].x) + 0.6; dist = Math.max(dist, span / (K(fov) * 0.9)); }
  dist = Math.min(dist, dec.outdoor ? 16 : 6.0 + Math.abs(cz));
  let target = V3(cx, headY, cz);
  if (cadre === 'objet' && pl.objet && dec.props[pl.objet]) { const o = dec.props[pl.objet]; o.updateMatrixWorld(true); target = o.getWorldPosition(V3()).add(V3(pl.objetDx ?? (o.userData.setEtat ? -0.3 : 0), pl.objetHauteur ?? -0.35, 0)); cx = target.x; cz = target.z; }
  // angle de prise de vue (légère variation déterministe par plan)
  const side = pl.angle ?? (cadre === 'objet' ? 0 : (hash(i + STORY.titre) - 0.5) * 0.7);
  const high = pl.plongee ?? (cadre === 'decor' ? 0.32 : cadre === 'large' ? 0.18 : cadre === 'objet' ? -0.04 : fc.some((c) => c.pp.pose === 'assis') && !dec.outdoor && (dec.D.piece === 'office' || dec.D.piece === 'kitchen') ? 0.25 : 0.02);
  const mv = pl.camera || ['avance', 'glisse_d', 'avance', 'glisse_g', 'recule'][i % 5];
  // position de la tête à 36 % du haut de l'image (au-dessus des sous-titres)
  const vf = (fov * Math.PI) / 180, lift = Math.atan(0.28 * Math.tan(vf / 2));
  const camAt = (lt) => {
    const u = clamp(lt / Math.max(dur, 0.1));
    let d = dist, sx = 0;
    if (mv === 'avance') d = dist * (1 - 0.075 * lt);
    if (mv === 'recule') d = dist * (0.86 + 0.07 * lt);
    if (mv === 'glisse_d' || mv === 'glisse_g') { sx = (mv === 'glisse_d' ? 1 : -1) * 0.055 * dist * K(fov) * (lt - dur / 2); d = dist * (1 - 0.03 * lt); }
    d = Math.max(d, 0.5);
    const dir = V3(Math.sin(side), Math.sin(high), Math.cos(side)).normalize();
    const pos = target.clone().addScaledVector(dir, d); pos.x += sx;
    if (!dec.outdoor) pos.z = Math.min(pos.z, 4.5);
    const look = target.clone(); look.x += sx; look.y -= Math.tan(lift) * d * (cadre === 'objet' || cadre === 'decor' ? 0 : 1);
    return { pos, look };
  };
  // expressions et paroles
  const exprKeys = (pp) => {
    const e = pp.expr || 'calm';
    if (typeof e === 'string') return [[start, e]];
    return e.map(([name, f]) => [start + (f ?? 0) * dur, name]);
  };
  const speaker = pl.parle;
  const lineWords = WORDS.filter((w) => w.p >= p0 && w.p <= p1).map((w) => ({ ...w }));
  const etats = Object.assign({}, ...Object.entries(dec.props).map(([k, o]) => ({ [k]: (dec.D.objets[k].etat) })), pl.etats || {});
  const update = (t) => {
    const lt = t - start;
    for (const [k, o] of Object.entries(dec.props)) if (o.userData.setEtat) {
      let e = etats[k] || 'allumee';
      if (Array.isArray(e)) { let cur = e[0][0]; for (const [nm, f] of e) if (lt >= f * dur) cur = nm; e = cur; }
      o.userData.setEtat(e, t);
    }
    for (const c of Object.values(dec.chars)) c.holder.visible = false;
    const { pos, look } = camAt(lt);
    const cam = st.camera; cam.fov = fov; cam.near = 0.05; cam.updateProjectionMatrix();
    cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.updateMatrixWorld(true);
    st.frame(); st.follow(cx, 0, cz);
    for (const c of cast) {
      const { pp, ch, holder } = c;
      holder.visible = true;
      // marche : déplacement le long de x pendant le plan
      let x = c.x, walkPh;
      if (pp.marche) { const k = ease(0, dur, lt); x = c.x + pp.marche * (k - 0.5); walkPh = lt * 9; }
      holder.position.set(x, 0, c.z);
      // orientation : vers la caméra, tournée vers l'autre personnage si dialogue
      let yaw = -Math.PI / 2;
      const other = cast.find((o) => o !== c);
      if (pp.regarde === 'autre' && other) yaw += Math.sign(other.x - c.x) * 0.75;
      else if (pp.regarde === 'gauche') yaw -= 0.7; else if (pp.regarde === 'droite') yaw += 0.7;
      else if (pp.regarde === 'dos') yaw += Math.PI;
      if (pp.marche) yaw = pp.marche > 0 ? 0 : Math.PI;
      holder.rotation.y = yaw;
      let ex = exprAt(exprKeys(pp), t);
      if (speaker === pp.id && lineWords.length) ex = talkAt(ex, lineWords, t);
      const o = { x: 0, z: 0, arms: pp.bras || 'down', expr: ex, walk: walkPh, lean: pp.penche || 0 };
      const pose = pp.pose === 'assis' ? sitOn(ch, { ...o, seat: anchors.siege ?? 0.45 }) : stand(ch, o);
      if (pp.saute) pose.hip.y += Math.abs(Math.sin(lt * 6)) * 0.12, pose.neck.y += Math.abs(Math.sin(lt * 6)) * 0.12;
      ch.pose(pose, cam);
    }
  };
  const marks = {};
  for (const c of cast) marks[c.pp.id] = { get: () => c.ch.headWorld(), R: c.ch.R, hero: c.pp.id === (pl.focus || fc[0]?.pp.id) };
  const shot = { start, end, stage: st, update: (t) => { update(t); update(t); }, type: TYPE[cadre], grade: st.grade, marks,
    dof: cadre === 'gros' || cadre === 'tresgros' ? { cInf: 12, focus: fc[0]?.pp.id } : cadre === 'duo' || cadre === 'plan' ? { cInf: 8 } : undefined,
    bed: dec.outdoor ? undefined : 'room' };
  if (pl.transition === 'fondu' || (prevDecor && prevDecor !== pl.decor && pl.transition !== 'coupe')) shot.in = { type: 'dissolve', frames: 9 };
  shots.push(shot);
  prevDecor = pl.decor;
  for (const s of pl.sons || []) sounds.push([start + (s.t ?? 0) * dur, s.nom, { gain: s.gain ?? 0 }]);
});

// ------------------------------------------------------------------ sous-titres (1 à 3 mots, mots de liaison collés)
const GLUE = new Set(['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'au', 'aux', 'à', 'et', 'ma', 'mon', 'mes', 'ta', 'ton', 'tes', 'sa', 'son', 'ses', 'il', 'elle', 'on', 'je', 'tu', 'ne', 'en', 'y', 'qui', 'que', 'dans', 'sur', 'pour', 'par', 'se', 'ce', 'me', 'te', "c'est", "j'ai", 'nous', 'vous', 'ils', 'pas', 'plus', 'si', 'est', 'a']);
{
  let i = 0;
  while (i < WORDS.length) {
    let text = WORDS[i].w; const s = WORDS[i].s; let j = i + 1, n = 1;
    while (j < WORDS.length && n < 3 && WORDS[j].p === WORDS[i].p && !/[.,!?;:…]$/.test(WORDS[j - 1].w) && GLUE.has(WORDS[j - 1].w.toLowerCase().replace(/[«»"]/g, ''))) { text += ' ' + WORDS[j].w; j++; n++; }
    caps.push([caps.length ? s : 0, text]);
    const last = WORDS[j - 1];
    const nxt = WORDS[j];
    if (!nxt || nxt.s - last.e > 0.45) caps.push([last.e + 0.15, '']);
    i = j;
  }
}
const KEY = new Set((STORY.motsCles || []).map((w) => w.toLowerCase()));
function drawCaps(ctx, t) {
  let s = ''; for (const [ct, w] of caps) if (t >= ct) s = w;
  if (!s) return;
  const W = ctx.canvas.width, y = 1330;
  ctx.save(); ctx.font = '800 74px Cap'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const words = s.split(' '); const total = ctx.measureText(s).width; let x = W / 2 - total / 2;
  for (let k = 0; k < words.length; k++) {
    const w = words[k] + (k < words.length - 1 ? ' ' : ''), ww = ctx.measureText(w).width, clean = words[k].toLowerCase().replace(/[^a-zàâçéèêëîïôûùüÿœ'-]/g, '');
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(10,20,40,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.strokeStyle = '#13203a'; ctx.lineWidth = 14; ctx.strokeText(w, x, y);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = KEY.has(clean) ? '#F2C230' : '#ffffff'; ctx.fillText(w, x, y);
    x += ww;
  }
  ctx.restore();
}
// carton de fin (numéros d'aide ou signature)
function overlay(ctx, t) {
  drawCaps(ctx, t);
  const last = WORDS[WORDS.length - 1].e;
  if (STORY.carton && t > last + 0.2) {
    const a = clamp((t - last - 0.2) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,38,0.88)'; ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '800 64px Cap';
    STORY.carton.forEach((l, k) => { ctx.font = (k === 0 ? '800 72px' : '600 50px') + ' Cap'; ctx.fillText(l, 540, 820 + k * 90); });
    ctx.restore();
  }
}

window.__dbg = { decors };
run({ shots, captions: [], overlay, samples: () => 1, sound: sounds,
  music: { on: false } });
