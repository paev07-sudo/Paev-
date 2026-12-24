import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as S from './nuanceurs';

/** Repère du plan (x largeur, y profondeur, z hauteur, comme dans Blender) vers le repère three.js. */
export const B = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);
export type V3 = [number, number, number];
const U = <T>(value: T) => ({ value });
type Unif = Record<string, { value: any }>;

/** Tout ce qu'un plan peut régler. Les valeurs absentes gardent la valeur par défaut. */
export interface Reglage {
  oeil: V3; cible: V3; fov: number; roulis?: number;
  sous?: number; obturateur?: number;                       // sous-images et ouverture de l'obturateur (0 à 1)
  lampe?: number; lune?: number; panneau?: number; fond?: number;   // intensités
  torche?: number; torcheDir?: V3; torchePos?: V3; torcheAngle?: number;
  veilleuse?: number; veilleusePos?: THREE.Vector3; veilleuseCoul?: string;
  lisere?: number; lisereDir?: V3; lisereCoul?: string;
  focus?: number; ouverture?: number;
  expo?: number; noir?: number; bloom?: number; brume?: number; halo?: number; dist?: number; aber?: number; vignette?: number; grain?: number; sat?: number;
  ombreCible?: V3; ombreRayon?: number;                      // où la lampe porte les ombres des personnages
  encre?: number; craie?: number; craieEp?: number; hach?: number; peint?: number;
  brouillard?: [string, number, number]; poussiere?: number; neige?: number;
  ombres?: V3; lumieres?: V3;
}

export interface OptMat { map?: THREE.Texture | null; tuile?: [number, number]; teinte?: string; brillant?: number; emis?: number; id?: number; vivant?: number; cuit?: boolean; pelage?: boolean; ardoise?: boolean; sommet?: boolean; visage?: THREE.Texture; visageCadre?: [number, number, number, number]; double?: boolean }

export class Moteur {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.03, 90);
  fixe = new THREE.Group(); vivants = new THREE.Group();
  G: Unif; private camT = new THREE.PerspectiveCamera(50, 1, 0.06, 14); private camL = new THREE.PerspectiveCamera(130, 1, 0.15, 6);
  private rt: Record<string, THREE.WebGLRenderTarget> = {}; private q: THREE.Mesh; private camQ = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private M: Record<string, THREE.ShaderMaterial> = {};
  private prof: THREE.ShaderMaterial; private scP = new THREE.Scene(); private poussiere!: THREE.Mesh; private neige!: THREE.Mesh; private geoN!: Float32Array; private geoP!: Float32Array;
  L: number; H: number; chargeur = new GLTFLoader(); private images = new THREE.ImageBitmapLoader();

  constructor(public canvas: HTMLCanvasElement, l: number, h: number, public base: (p: string) => string) {
    this.L = l; this.H = h;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' });
    this.r.setPixelRatio(1); this.r.setSize(l, h, false); this.r.autoClear = false; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.toneMapping = THREE.NoToneMapping; this.r.info.autoReset = false;
    this.images.setOptions({ colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); this.cam.aspect = l / h; this.scene.add(this.fixe, this.vivants);
    const omb = (n: number) => { const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(n, n, { depthTexture: d, depthBuffer: true }); };
    this.rt.torche = omb(1024); this.rt.lampe = omb(1024); for (const k of ['torche', 'lampe']) { this.r.setRenderTarget(this.rt[k]); this.r.clear(true, true, false); } // sinon WebGL refuse de dessiner tant qu'une lumière n'a pas servi
    this.G = { uOeil: U(new THREE.Vector3()), uTemps: U(0), uPixels: U(1000), uLampe: U(new THREE.Vector3()), uLampePos: U(B(2.2, 1.6, 2.17)), uLune: U(new THREE.Vector3()), uLuneDir: U(new THREE.Vector3(0, .35, 1).normalize()), uPanneau: U(new THREE.Vector3()), uPanneauPos: U(B(.76, .05, 1.4)), uFond: U(new THREE.Vector3()),
      uTorche: U(new THREE.Vector3()), uTorchePos: U(new THREE.Vector3()), uTorcheDir: U(new THREE.Vector3(0, 0, -1)), uTorcheCone: U(new THREE.Vector2(.96, .9)), uTorcheMat: U(new THREE.Matrix4()), uTorcheOmbre: U(this.rt.torche.depthTexture), uLampeMat: U(new THREE.Matrix4()), uLampeOmbre: U(this.rt.lampe.depthTexture), uLampeOmbreForce: U(1),
      uVeil: U(new THREE.Vector3()), uVeilPos: U(new THREE.Vector3(0, -50, 0)), uLisere: U(new THREE.Vector3()), uLisereDir: U(new THREE.Vector3(0, .3, -1)), uPeint: U(.85), uHach: U(1), uExpo: U(1), uVue: U(new THREE.Matrix4()) };
    const mk = (w: number, hh: number, o: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(w, hh, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.rt.geo = mk(l, h, { count: 2, depthBuffer: true }); this.rt.geo.textures[1].minFilter = this.rt.geo.textures[1].magFilter = THREE.NearestFilter; this.rt.geo.textures[1].type = THREE.FloatType;
    this.rt.trait = mk(l, h); this.rt.acc = mk(l, h); this.rt.dof = mk(l, h); this.rt.air = mk(Math.ceil(l / 4), Math.ceil(h / 4));
    for (let i = 1; i <= 5; i++) { this.rt['b' + i] = mk(Math.ceil(l / 2 ** i), Math.ceil(h / 2 ** i)); this.rt['h' + i] = mk(Math.ceil(l / 2 ** i), Math.ceil(h / 2 ** i)); }
    this.q = new THREE.Mesh(new THREE.BufferGeometry(), undefined as any); (this.q.geometry as THREE.BufferGeometry).setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.q.frustumCulled = false;
    const res = U(new THREE.Vector2(l, h)), tan = U(new THREE.Vector2()), cm = U(new THREE.Matrix4()), geo = U(this.rt.geo.textures[1]);
    const P = (n: string, f: string, u: Unif, o: any = {}) => (this.M[n] = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.PLEIN, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...o }));
    P('trait', S.TRAIT, { uCoul: U(this.rt.geo.textures[0]), uGeo: geo, uRes: res, uTan: tan, uCamMonde: cm, uTemps: this.G.uTemps, uEp: U(2.1), uCraie: U(1), uCraieEp: U(3.2), uEncre: U(new THREE.Vector3(.004, .006, .016)) });
    P('air', S.AIR, { ...this.G, uGeo: geo, uTan: tan, uCamMonde: cm, uBrume: U(.2), uHalo: U(.02), uGraine: U(0) });
    P('compose', S.COMPOSE, { uCoul: U(this.rt.trait.texture), uAir: U(this.rt.air.texture), uGeo: geo, uBrouillard: U(new THREE.Color('#0a1020')), uBrouillardD: U(new THREE.Vector2(100, .01)), uPart: U(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    P('flou', S.FLOU, { uCoul: U(this.rt.acc.texture), uGeo: geo, uRes: res, uFocus: U(2), uOuv: U(0), uMax: U(22 * l / 1080) });
    P('reduire', S.REDUIRE, { uCoul: U(null), uPas: U(new THREE.Vector2()), uSeuil: U(0) }); P('etendre', S.ETENDRE, { uCoul: U(null), uBas: U(null), uPas: U(new THREE.Vector2()), uMel: U(1) });
    P('final', S.FINAL, { uCoul: U(this.rt.dof.texture), uHalo: U(this.rt.h1.texture), uRes: res, uTemps: this.G.uTemps, uDist: U(0), uAber: U(0), uVignette: U(.8), uGrain: U(.05), uBloom: U(.35), uExpoF: U(1), uNoir: U(0), uSat: U(1.05), uOmbres: U(new THREE.Vector3()), uLumieres: U(new THREE.Vector3(1, 1, 1)) });
    this.prof = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.PROFONDEUR.sommet, fragmentShader: S.PROFONDEUR.fragment, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
    this.particules();
  }

  /** n grains dans une boîte, positions reproductibles. */
  private particules() {
    const nuage = (n: number, coul: string, taille: number) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); g.setAttribute('aGrain', new THREE.InstancedBufferAttribute(a, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
      const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.GRAIN_S, fragmentShader: S.GRAIN_F, uniforms: { ...this.G, uGeo: U(this.rt.geo.textures[1]), uRes: U(new THREE.Vector2(this.L, this.H)), uTaille: U(taille), uCouleur: U(new THREE.Color(coul)), uAmb: U(new THREE.Vector3()), uFocus: U(2), uOuv: U(0) }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
      const x = new THREE.Mesh(g, m); x.frustumCulled = false; this.scP.add(x); return [x, a] as const; };
    [this.poussiere, this.geoP] = nuage(1400, '#ffffff', .0016); [this.neige, this.geoN] = nuage(5200, '#ffffff', .011);
  }
  /** Remplit un nuage : f(i, sortie) écrit x, y, z, taille. */
  grains(quoi: 'poussiere' | 'neige', n: number, f: (i: number, o: Float32Array, k: number) => void, amb = 0) {
    const m = this[quoi], a = quoi === 'neige' ? this.geoN : this.geoP; n = Math.min(n, a.length / 4); for (let i = 0; i < n; i++) f(i, a, i * 4);
    const g = m.geometry as THREE.InstancedBufferGeometry; g.instanceCount = n; g.attributes.aGrain.needsUpdate = true; ((m.material as THREE.ShaderMaterial).uniforms.uAmb.value as THREE.Vector3).setScalar(amb);
  }

  async texture(nom: string, o: { srgb?: boolean; repete?: boolean; ext?: string } = {}) {
    const im = await this.images.loadAsync(this.base(nom)); const t = new THREE.Texture(im as any); t.flipY = false; t.colorSpace = o.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = o.repete === false ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
  }

  mat(o: OptMat): THREE.ShaderMaterial {
    const d: Record<string, any> = {}; if (o.cuit) d.CUIT = 1; if (o.pelage || o.ardoise) d.PELAGE = 1; else if (o.map) d.AVEC_MAP = 1; if (o.sommet) d.TEINTE_SOMMET = 1; if (o.visage) d.VISAGE = 1;
    return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.SOMMET, fragmentShader: o.ardoise ? S.ARDOISE : S.MATIERE, defines: d, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
      uniforms: { ...this.G, uMap: U(o.map ?? null), uTuile: U(new THREE.Vector2(...(o.tuile ?? [1, 1]))), uTeinte: U(new THREE.Color(o.teinte ?? '#ffffff')), uId: U(o.id ?? 0), uBrillant: U(o.brillant ?? 0), uEmis: U(o.emis ?? 0), uVivant: U(o.vivant ?? 0), uLum: U(null), uAO: U(null), uLumMax: U(new THREE.Vector3(1, 1, 1)), uVisage: U(o.visage ?? null), uVisageCadre: U(new THREE.Vector4(...(o.visageCadre ?? [0, 0, 1, 1]))), uPresence: U(1) } });
  }

  private passe(m: THREE.ShaderMaterial, cible: THREE.WebGLRenderTarget | null, efface = false) { this.q.material = m; this.r.setRenderTarget(cible); if (efface) { this.r.setClearColor(0, 0); this.r.clear(true, false, false); } this.r.render(this.q, this.camQ); }

  /** Rend l'instant t. `poser` place caméra, personnages et lumières pour un instant donné : il est rappelé à chaque sous-image. */
  rendre(t: number, ips: number, poser: (t: number, centre: boolean) => Reglage) {
    const r = this.r, g = this.G, m = this.M, R0 = poser(t, true), n = Math.max(1, R0.sous ?? 2), ob = (R0.obturateur ?? .5) / ips; const v3 = (u: any, c: string, k: number) => { const x = new THREE.Color(c); (u.value as THREE.Vector3).set(x.r * k, x.g * k, x.b * k); };
    let R = R0;
    for (let i = 0; i < n; i++) {
      const tt = t + ((i + .5) / n - .5) * ob; R = n > 1 ? poser(tt, false) : R0; g.uTemps.value = t;
      const c = this.cam; c.position.set(...R.oeil); c.up.set(0, 1, 0); c.lookAt(...R.cible); if (R.roulis) c.rotateZ(R.roulis); c.fov = R.fov; c.clearViewOffset(); c.updateProjectionMatrix();
      const ty = Math.tan(THREE.MathUtils.degToRad(R.fov / 2)); (m.trait.uniforms.uTan.value as THREE.Vector2).set(ty * c.aspect, ty); g.uPixels.value = this.H * .5 / ty;
      const hx = [.5, .25, .75, .125, .625, .375, .875, .0625][i % 8] - .5, hy = [.333, .667, .111, .444, .778, .222, .556, .889][i % 8] - .5; if (n > 1) c.setViewOffset(this.L, this.H, hx, hy, this.L, this.H);
      c.updateMatrixWorld(true); this.scene.updateMatrixWorld(true); (m.trait.uniforms.uCamMonde.value as THREE.Matrix4).copy(c.matrixWorld); (g.uVue.value as THREE.Matrix4).copy(c.matrixWorldInverse); (g.uOeil.value as THREE.Vector3).copy(c.position);
      v3(g.uLampe, '#ffb870', R.lampe ?? 0); v3(g.uLune, '#8db8ff', R.lune ?? 0); v3(g.uPanneau, '#8ff0ee', R.panneau ?? 0); v3(g.uFond, '#5b7bc4', R.fond ?? .006); v3(g.uTorche, '#fff3df', R.torche ?? 0); v3(g.uVeil, R.veilleuseCoul ?? '#ffc46a', R.veilleuse ?? 0); v3(g.uLisere, R.lisereCoul ?? '#9cc4ff', R.lisere ?? 0);
      (g.uLisereDir.value as THREE.Vector3).set(...(R.lisereDir ?? [0, .35, -1])).normalize(); if (R.veilleusePos) (g.uVeilPos.value as THREE.Vector3).copy(R.veilleusePos);
      g.uPeint.value = R.peint ?? .85; g.uHach.value = R.hach ?? 1; g.uExpo.value = R.expo ?? 1;
      // ombres
      const ombre = (cam: THREE.PerspectiveCamera, rt: THREE.WebGLRenderTarget, mat: THREE.Matrix4) => { cam.updateMatrixWorld(true); mat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.scene.overrideMaterial = this.prof; r.setRenderTarget(rt); r.clear(true, true, false); r.render(this.scene, cam); this.scene.overrideMaterial = null; };
      if ((R.torche ?? 0) > 0) { const dir = new THREE.Vector3(...(R.torcheDir ?? [0, 0, -1])).normalize(), pos = new THREE.Vector3(...(R.torchePos ?? R.oeil)); (g.uTorcheDir.value as THREE.Vector3).copy(dir); (g.uTorchePos.value as THREE.Vector3).copy(pos); const a = THREE.MathUtils.degToRad(R.torcheAngle ?? 19); (g.uTorcheCone.value as THREE.Vector2).set(Math.cos(a * .72), Math.cos(a)); this.camT.fov = (R.torcheAngle ?? 19) * 2 + 3; this.camT.updateProjectionMatrix(); this.camT.position.copy(pos); this.camT.lookAt(pos.clone().add(dir)); ombre(this.camT, this.rt.torche, g.uTorcheMat.value as THREE.Matrix4); }
      g.uLampeOmbreForce.value = (R.lampe ?? 0) > .01 ? 1 : 0; if (g.uLampeOmbreForce.value) { this.fixe.visible = false; this.camL.position.copy(g.uLampePos.value as THREE.Vector3); this.camL.up.set(0, 0, -1); { const o = g.uLampePos.value as THREE.Vector3, ci = new THREE.Vector3(...(R.ombreCible ?? [o.x, .7, o.z])), di = ci.distanceTo(o); this.camL.fov = Math.min(140, 2 * Math.atan((R.ombreRayon ?? 1.2) / di) / Math.PI * 180); this.camL.updateProjectionMatrix(); this.camL.lookAt(ci); } ombre(this.camL, this.rt.lampe, g.uLampeMat.value as THREE.Matrix4); this.fixe.visible = true; }
      // image
      r.setRenderTarget(this.rt.geo); r.setClearColor(0x000000, 1); r.clear(true, true, false); (r.getContext() as WebGL2RenderingContext).clearBufferfv(0x1800, 1, [0, 0, 80, 0]); r.render(this.scene, c);
      m.trait.uniforms.uEp.value = (R.encre ?? 2.1) * this.L / 1080; m.trait.uniforms.uCraie.value = (R.craie ?? .62) / Math.max(1, R.expo ?? 1); m.trait.uniforms.uCraieEp.value = (R.craieEp ?? 3.2) * this.L / 1080; this.passe(m.trait, this.rt.trait);
      for (const x of [this.poussiere, this.neige]) { const u = (x.material as THREE.ShaderMaterial).uniforms; u.uFocus.value = R.focus ?? 2; u.uOuv.value = (R.ouverture ?? 0) * this.L / 1080; }
      if ((this.poussiere.geometry as any).instanceCount || (this.neige.geometry as any).instanceCount) { r.setRenderTarget(this.rt.trait); r.render(this.scP, c); }
      m.air.uniforms.uBrume.value = R.brume ?? .2; m.air.uniforms.uHalo.value = R.halo ?? .02; m.air.uniforms.uGraine.value = i / n; this.passe(m.air, this.rt.air);
      const bf = R.brouillard; if (bf) { (m.compose.uniforms.uBrouillard.value as THREE.Color).set(bf[0]); (m.compose.uniforms.uBrouillardD.value as THREE.Vector2).set(bf[1], 1 / (bf[2] - bf[1])); } else (m.compose.uniforms.uBrouillardD.value as THREE.Vector2).set(1000, .001);
      m.compose.uniforms.uPart.value = 1 / n; this.passe(m.compose, this.rt.acc, i === 0);
    }
    R = R0; m.flou.uniforms.uFocus.value = R.focus ?? 2; m.flou.uniforms.uOuv.value = (R.ouverture ?? 0) * this.L / 1080; this.passe(m.flou, this.rt.dof);
    // halo lumineux en cinq étages
    let src = this.rt.dof.texture; for (let i = 1; i <= 5; i++) { const d = this.rt['b' + i]; m.reduire.uniforms.uCoul.value = src; (m.reduire.uniforms.uPas.value as THREE.Vector2).set(2 ** (i - 1) / this.L, 2 ** (i - 1) / this.H); m.reduire.uniforms.uSeuil.value = i === 1 ? .55 : 0; this.passe(m.reduire, d); src = d.texture; }
    let bas = this.rt.b5.texture; for (let i = 4; i >= 1; i--) { const d = this.rt['h' + i]; m.etendre.uniforms.uCoul.value = this.rt['b' + i].texture; m.etendre.uniforms.uBas.value = bas; (m.etendre.uniforms.uPas.value as THREE.Vector2).set(2 ** (i + 1) / this.L, 2 ** (i + 1) / this.H); this.passe(m.etendre, d); bas = d.texture; }
    const f = m.final.uniforms; f.uHalo.value = bas; f.uDist.value = R.dist ?? .03; f.uAber.value = R.aber ?? .004; f.uVignette.value = R.vignette ?? .75; f.uGrain.value = R.grain ?? .055; f.uBloom.value = R.bloom ?? .22; f.uExpoF.value = R.expo ?? 1; f.uNoir.value = R.noir ?? 0; f.uSat.value = R.sat ?? 1.06; (f.uOmbres.value as THREE.Vector3).set(...(R.ombres ?? [.004, .010, .030])); (f.uLumieres.value as THREE.Vector3).set(...(R.lumieres ?? [1.02, 1, .97]));
    this.passe(m.final, null); r.setRenderTarget(null);
  }
}
