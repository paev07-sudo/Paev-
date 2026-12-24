// Banc d'essai : rend des images isolées sans passer par Remotion. Utilisé pour régler l'image et vérifier les plans.
import * as THREE from 'three';
import { Moteur, B, Reglage } from '../src/moteur/moteur';
import { chargerEntree } from '../src/moteur/decor';
const W = window as any; const q = new URLSearchParams(location.search); const L = +(q.get('l') || 1080), H = +(q.get('h') || 1920);
const c = document.createElement('canvas'); c.width = L; c.height = H; document.body.append(c); document.body.style.margin = '0';
W.charger = async () => { const m = (W.m = new Moteur(c, L, H, p => '/' + p)); const d = (W.d = await chargerEntree(m)); m.fixe.add(d.groupe); W.THREE = THREE; W.B = B; return true; };
W.vue = (o: any) => { const m: Moteur = W.m, d = W.d; const e = B(...(o.oeil as [number, number, number])).toArray() as any, ci = B(...(o.cible as [number, number, number])).toArray() as any; const R: Reglage = { sous: 2, lampe: 1, lune: 1, panneau: 1, fond: .004, fov: 60, ...o, oeil: e, cible: ci };
  if (o.torche) { const dir = new THREE.Vector3(...(o.torcheVers ? B(...(o.torcheVers as [number, number, number])).toArray() : ci)).sub(new THREE.Vector3(...e)).normalize(); R.torcheDir = dir.toArray() as any; R.torchePos = new THREE.Vector3(...e).add(new THREE.Vector3(.12, -.2, 0)).toArray() as any; }
  d.pieces.globe.material.uniforms.uEmis.value = 1.6 * (R.lampe ?? 0) + .02; for (const k of ['vitres', 'fenetre_palier', 'fenetre_cuisine']) d.pieces[k].material.uniforms.uEmis.value = .16 * (R.lune ?? 0); d.pieces.panneau_ecran.material.uniforms.uEmis.value = .3 * (R.panneau ?? 0);
  const t0 = performance.now(); m.rendre(o.t ?? 0, 30, () => R); const gl = m.r.getContext(); const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Math.round(performance.now() - t0); };
// ─── personnages
import { chargerLou, chargerPersonne } from '../src/moteur/personnage';
W.acteurs = async () => { const m: Moteur = W.m; W.lou = await chargerLou(m); W.per = await chargerPersonne(m); m.vivants.add(W.lou.groupe, W.per.groupe); W.lou.groupe.visible = W.per.groupe.visible = false; };
const ch = W.charger; W.charger = async () => { await ch(); await W.acteurs(); return true; };
W.scene = (o: any) => { for (const [k, q] of [['lou', W.lou], ['per', W.per]] as const) { q.groupe.visible = !!o[k]; if (o[k]) { q.poser(o[k].pose); q.visage(o[k].visage); } } return W.vue(o); };
// ─── un instant d'un épisode, tel que Remotion le rendra : { t, nom }
import { monterPlateau, jouer } from '../src/episodes/plateau';
import { E1, habillageE1 } from '../src/episodes/E1';
import { rappel } from '../src/moteur/habillage';
import type { Montage } from '../src/moteur/jeu';
const EP: Record<string, any> = { E1 }, HA: Record<string, any> = { E1: habillageE1 }; const calque = document.createElement('canvas'), sortie = document.createElement('canvas'); calque.width = sortie.width = L; calque.height = sortie.height = H;
W.image = async (o: any) => { if (!W.P) { W.P = await monterPlateau(c, L, H, p => '/' + p); W.M = await (await fetch('/' + (o.montage ?? 'compte-moi/E1/montage.json'))).json(); } const M = W.M as Montage; const t0 = performance.now(); jouer(W.P, M, EP[M.id], o.t); const gl = W.P.m.r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const t1 = performance.now(); const x = calque.getContext('2d')!; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L, H); x.scale(L / 1080, H / 1920); HA[M.id](x, M, o.t); if (M.rappel) rappel(x, M.rappel, o.t, Math.floor(o.t * 8 + 1e-6)); const s = sortie.getContext('2d')!; s.drawImage(c, 0, 0); if (!o.nu) s.drawImage(calque, 0, 0); W.sortie = sortie; return Math.round(t1 - t0); };
