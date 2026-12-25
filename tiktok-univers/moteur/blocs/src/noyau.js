// Rendu : scène HDR -> occlusion ambiante + flou de profondeur + halo -> étalonnage. Pensé pour un rendu logiciel (sans carte graphique).
import * as THREE from 'three';

const VS = `out vec2 vUv; void main(){ vUv = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(vUv*2.-1.,0.,1.); }`;
const passe = (fs, u, def = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float;in vec2 vUv;out vec4 o;\n' + fs, uniforms: u, defines: def, depthTest: false, depthWrite: false });

export class Noyau {
  constructor(canvas, W, H, { msaa = 4, ao = true } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = true;
    this.W = W; this.H = H; const w2 = W >> 1, h2 = H >> 1; this.ao = ao;
    const rt = (w, h, t = THREE.HalfFloatType, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: t, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
    const dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.scn = rt(W, H, THREE.HalfFloatType, { depthBuffer: true, samples: msaa, depthTexture: dt });
    this.aoT = rt(w2, h2, THREE.UnsignedByteType); this.aoB = rt(w2, h2, THREE.UnsignedByteType);
    this.pre = rt(w2, h2); this.dof = rt(w2, h2); this.dof2 = rt(w2, h2);
    this.msq = rt(w2, h2, THREE.UnsignedByteType, { depthBuffer: true }); // pause : ce qui reste en couleurs (blanc) dans un monde gris
    this.b1 = rt(w2 >> 1, h2 >> 1); this.b2 = rt(w2 >> 2, h2 >> 2); this.b3 = rt(w2 >> 3, h2 >> 3); this.b4 = rt(w2 >> 4, h2 >> 4); this.u3 = rt(w2 >> 3, h2 >> 3); this.u2 = rt(w2 >> 2, h2 >> 2); this.u1 = rt(w2 >> 1, h2 >> 1);
    const cam = this.uCam = { near: { value: .1 }, far: { value: 200 }, px: { value: new THREE.Vector2() }, inv: { value: new THREE.Vector2(1 / W, 1 / H) } };
    const LIN = `uniform float near, far; float lin(float d){ return near*far/(far-d*(far-near)); }\n`;
    this.mAO = passe(LIN + `uniform sampler2D prof; uniform vec2 px, inv; uniform float rayon, force;
      vec3 P(vec2 u){ u=(floor(u/inv)+.5)*inv; float z=lin(textureLod(prof,u,0.).r); return vec3((u*2.-1.)*px*z,-z); }
      void main(){ vec3 c=P(vUv); if(-c.z>far*.6){ o=vec4(1.); return; }
        vec3 dx1=P(vUv+vec2(inv.x*3.,0.))-c, dx2=c-P(vUv-vec2(inv.x*3.,0.)); vec3 dy1=P(vUv+vec2(0.,inv.y*3.))-c, dy2=c-P(vUv-vec2(0.,inv.y*3.));
        vec3 dx=abs(dx1.z)<abs(dx2.z)?dx1:dx2, dy=abs(dy1.z)<abs(dy2.z)?dy1:dy2; vec3 n=normalize(cross(dx,dy));
        ivec2 ip=ivec2(gl_FragCoord.xy)&3; int by=ip.x^ip.y; int idx=((by&1)<<3)|((ip.y&1)<<2)|((by&2))|((ip.y&2)>>1); float br=(float(idx)+.5)/16.; float a0=br*6.2831;
        float R=rayon, rs=min(R/(px.y*-c.z)*.5,.095), s=0.;
        for(int i=0;i<N;i++){ float k=(float(i)+br)/float(N); float a=a0+float(i)*2.39996323; vec3 q=P(vUv+vec2(cos(a)*inv.x/inv.y,sin(a))*k*rs)-c; float vv=dot(q,q), vn=dot(q,n)-.018-.0035*-c.z; float f=max(R*R-vv,0.); s+=f*f*f*max(vn/(.012+vv),0.); }
        float A=max(0.,1.-s*force*5./(pow(R,6.)*float(N))); o=vec4(A,0.,0.,1.); }`, { prof: { value: dt }, rayon: { value: .5 }, force: { value: .8 }, ...cam }, { N: 14 });
    this.mFlouAO = passe(LIN + `uniform sampler2D ao, prof; uniform vec2 inv; void main(){ float d=lin(texture(prof,vUv).r), s=0., w=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){ vec2 u=vUv+(vec2(x,y)+.5)*inv*2.; float e=lin(texture(prof,u).r); float k=max(0.,1.-abs(e-d)*4./(1.+d*.1))+.001; s+=texture(ao,u).r*k; w+=k; } o=vec4(s/w); }`, { ao: { value: this.aoT.texture }, prof: { value: dt }, ...cam });
    this.mMsq = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D prof; uniform vec2 inv; uniform float w; void main(){ if(gl_FragCoord.z>texture2D(prof,gl_FragCoord.xy*inv).r+6e-5) discard; gl_FragColor=vec4(w,w,w,1.); }', uniforms: { prof: { value: dt }, inv: { value: new THREE.Vector2(1 / w2, 1 / h2) }, w: { value: 1 } } });
    // couleur*AO, alpha = cercle de confusion signé (px demi-résolution)
    this.mPre = passe(LIN + `uniform sampler2D img, prof, ao; uniform float foyer, ouv, maxi; uniform vec2 inv; uniform vec3 aoC;
      void main(){ vec3 c=vec3(0.); float w=0., m=0.; for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec4 z=texture(img,vUv+(vec2(x,y)-.5)*inv); m+=z.a*.25; vec3 q=min(z.rgb,vec3(24.)); float k=1./(1.+max(q.r,max(q.g,q.b))); c+=q*k; w+=k; } c/=w;
        c*=mix(aoC,vec3(1.),mix(1.,texture(ao,vUv).r,min(m,1.))); float d=lin(texture(prof,vUv).r); float k=clamp((1./foyer-1./d)*ouv,-maxi,maxi); o=vec4(c,k); }`, { img: { value: this.scn.texture }, prof: { value: dt }, ao: { value: this.aoB.texture }, foyer: { value: 5 }, ouv: { value: 30 }, maxi: { value: 15 }, aoC: { value: new THREE.Color(.25, .2, .3) }, ...cam });
    this.mDof = passe(`uniform sampler2D img; uniform vec2 pas; uniform float maxi;
      void main(){ vec4 c=texture(img,vUv); float cs=abs(c.a), tot=1., fg=0.; vec3 col=c.rgb; float r=PAS; float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;
        for(int i=0;i<200;i++){ if(r>maxi) break; vec2 u=vUv+vec2(cos(a),sin(a))*pas*r; vec4 s=textureLod(img,u,0.); float ss=abs(s.a); if(s.a>c.a) ss=min(ss,cs*2.); float m=smoothstep(r-.75,r+.75,ss); col+=mix(col/tot,s.rgb,m); if(s.a<-1. && s.a<c.a-1.) fg+=m; tot+=1.; a+=2.39996323; r+=PAS/r; }
        o=vec4(col/tot, max(smoothstep(.55,2.2,cs), clamp(fg/tot*2.6,0.,1.))); }`, { img: { value: this.pre.texture }, pas: { value: new THREE.Vector2(1 / w2, 1 / h2) }, maxi: { value: 15 } }, { PAS: '2.6' });
    // lisse le grain du flou (les zones nettes voisines ne bavent pas)
    this.mLisse = passe(`uniform sampler2D img; uniform vec2 pas; void main(){ vec4 c=texture(img,vUv); vec3 s=vec3(0.); float w=0.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec4 q=texture(img,vUv+vec2(x,y)*pas*1.15); float k=(x==0?2.:1.)*(y==0?2.:1.)*(q.a+.015); s+=q.rgb*k; w+=k; } o=vec4(mix(c.rgb,s/w,min(c.a*1.5,1.)),c.a); }`, { img: { value: this.dof.texture }, pas: { value: new THREE.Vector2(1 / w2, 1 / h2) } });
    this.mBas = passe(`uniform sampler2D img; uniform vec2 pas; uniform float seuil; void main(){ vec3 c=vec3(0.); for(int y=-1;y<2;y+=2)for(int x=-1;x<2;x+=2) c+=texture(img,vUv+vec2(x,y)*pas*.5).rgb; c*=.25; if(seuil>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(seuil,seuil*2.2,l); } o=vec4(c,1.); }`, { img: { value: null }, pas: { value: new THREE.Vector2() }, seuil: { value: 0 } });
    this.mHaut = passe(`uniform sampler2D img, plus; uniform vec2 pas; uniform float k; void main(){ vec3 c=texture(img,vUv).rgb*4.; c+=(texture(img,vUv+vec2(pas.x,0.)).rgb+texture(img,vUv-vec2(pas.x,0.)).rgb+texture(img,vUv+vec2(0.,pas.y)).rgb+texture(img,vUv-vec2(0.,pas.y)).rgb)*2.; c+=texture(img,vUv+pas).rgb+texture(img,vUv-pas).rgb+texture(img,vUv+vec2(pas.x,-pas.y)).rgb+texture(img,vUv+vec2(-pas.x,pas.y)).rgb; o=vec4(c/16.*k+texture(plus,vUv).rgb,1.); }`, { img: { value: null }, plus: { value: null }, pas: { value: new THREE.Vector2() }, k: { value: 1 } });
    this.mFin = passe(`uniform sampler2D img, dof, ao, halo, msq; uniform float expo, sat, satV, pse, contr, vign, haloF, t, fondu, flash; uniform vec3 omb, lum, ombV, lumV, aoC, fonduC;
      vec3 neutre(vec3 c){ float x=min(c.r,min(c.g,c.b)); float off=x<.08?x-6.25*x*x:.04; c-=off; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float d=1.-.76, np=1.-d*d/(p+d-.76); c*=np/p; float g=1.-1./(.15*(p-np)+1.); return mix(c,vec3(np),g); }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec4 d=texture(dof,vUv); vec4 im=texture(img,vUv); vec3 c=im.rgb*mix(aoC,vec3(1.),mix(1.,texture(ao,vUv).r,min(im.a,1.))); c=mix(c,d.rgb,d.a); c+=texture(halo,vUv).rgb*haloF; c*=expo;
        float viv=pse>0.?texture(msq,vUv).r:0.; float l0=dot(c,vec3(.2126,.7152,.0722)); c*=mix(mix(omb,ombV,viv),mix(lum,lumV,viv),smoothstep(.02,.75,l0)); c=neutre(c);
        c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),contr); float l=dot(c,vec3(.299,.587,.114)); c=max(mix(vec3(l),c,mix(sat,satV,viv)),0.);
        vec2 q=vUv-.5; float v=1.-vign*smoothstep(.28,.86,length(q*vec2(.86,1.))); c*=v; c=mix(c,vec3(1.),flash); c=mix(c,fonduC,fondu); c+=(h(gl_FragCoord.xy+t)-.5)*.014; o=vec4(c,1.); }`,
      { img: { value: this.scn.texture }, dof: { value: this.dof2.texture }, ao: { value: this.aoB.texture }, halo: { value: this.u1.texture }, msq: { value: this.msq.texture }, pse: { value: 0 }, satV: { value: 1.08 }, ombV: { value: new THREE.Color(1, 1, 1) }, lumV: { value: new THREE.Color(1, 1, 1) }, expo: { value: 1 }, sat: { value: 1.08 }, contr: { value: .25 }, vign: { value: .35 }, haloF: { value: .5 }, t: { value: 0 }, fondu: { value: 0 }, flash: { value: 0 }, fonduC: { value: new THREE.Color(0, 0, 0) }, omb: { value: new THREE.Color(1, 1, 1) }, lum: { value: new THREE.Color(1, 1, 1) }, aoC: { value: new THREE.Color(.25, .2, .3) } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setDrawRange(0, 3);
    this.q = new THREE.Mesh(g, null); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q); this.qc = new THREE.Camera();
  }
  _p(m, dst) { this.q.material = m; this.r.setRenderTarget(dst); this.r.render(this.qs, this.qc); }
  /** pause : dessine en blanc ceux qui restent en couleurs ; liste = [[objet3D, 0..1], …] */
  masque(scene, cam, liste) {
    const { r } = this, k = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(), au = r.shadowMap.autoUpdate, ac = r.autoClear; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.msq); r.setClearColor(0, 0); r.clear(); r.autoClear = false; scene.overrideMaterial = this.mMsq; const fd = scene.fog; scene.fog = null; cam.layers.set(1);
    for (const [o, w] of liste) { const l = []; o.traverse(m => { if (m.isMesh && !(m.material.transparent && m.material.map)) { m.layers.enable(1); l.push(m); } }); this.mMsq.uniforms.w.value = w; this.mMsq.uniformsNeedUpdate = true; r.render(scene, cam); for (const m of l) m.layers.disable(1); }
    cam.layers.set(0); scene.overrideMaterial = null; scene.fog = fd; r.autoClear = ac; r.shadowMap.autoUpdate = au; r.setClearColor(k, a);
  }
  rendre(scene, cam, f = {}) {
    const { r, uCam } = this;
    uCam.near.value = cam.near; uCam.far.value = cam.far; const th = Math.tan(cam.fov * Math.PI / 360); uCam.px.value.set(th * cam.aspect, th);
    r.setRenderTarget(this.scn); r.clear(); r.render(scene, cam); if (f.vifs) this.masque(scene, cam, f.vifs);
    if (this.ao) { this.mAO.uniforms.rayon.value = Math.min(.5, Math.max(.1, .15 * (f.foyer ?? 4))); this._p(this.mAO, this.aoT); this._p(this.mFlouAO, this.aoB); }
    const net = !(f.ouv > 0); // pas de flou
    this.mPre.uniforms.foyer.value = f.foyer ?? 5; this.mPre.uniforms.ouv.value = f.ouv ?? 0;
    this._p(this.mPre, this.pre);
    if (net) { const k = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(); r.setRenderTarget(this.dof2); r.setClearColor(0, 0); r.clear(); r.setClearColor(k, a); } else { this._p(this.mDof, this.dof); this._p(this.mLisse, this.dof2); }
    const bas = (s, d, seuil = 0) => { const u = this.mBas.uniforms; u.img.value = s.texture; u.pas.value.set(1 / s.width, 1 / s.height); u.seuil.value = seuil; this._p(this.mBas, d); };
    bas(this.pre, this.b1, f.seuil ?? 1.05); bas(this.b1, this.b2); bas(this.b2, this.b3); bas(this.b3, this.b4);
    const haut = (s, plus, d, k) => { const u = this.mHaut.uniforms; u.img.value = s.texture; u.plus.value = plus.texture; u.pas.value.set(1 / s.width, 1 / s.height); u.k.value = k; this._p(this.mHaut, d); };
    haut(this.b4, this.b3, this.u3, 1); haut(this.u3, this.b2, this.u2, 1); haut(this.u2, this.b1, this.u1, .9);
    const u = this.mFin.uniforms; u.expo.value = f.expo ?? 1; u.sat.value = f.sat ?? 1.08; u.contr.value = f.contr ?? .25; u.vign.value = f.vign ?? .35; u.haloF.value = f.halo ?? .4; u.t.value = (f.t ?? 0) * 13.7 % 100; u.fondu.value = f.fondu ?? 0; u.flash.value = f.flash ?? 0;
    u.omb.value.set(...(f.omb ?? [1, 1, 1])); u.lum.value.set(...(f.lum ?? [1, 1, 1]));
    u.pse.value = f.vifs ? 1 : 0; const V = f.vif || {}; u.satV.value = V.sat ?? f.sat ?? 1.08; u.ombV.value.set(...(V.omb ?? f.omb ?? [1, 1, 1])); u.lumV.value.set(...(V.lum ?? f.lum ?? [1, 1, 1]));
    this._p(this.mFin, null); r.setRenderTarget(null);
  }
}

/** reflets doux : petit studio (dégradé + boîtes à lumière) converti en carte d'environnement */
export function environnement(r, h) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 16);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(h.ciel) }, b: { value: new THREE.Color(h.horizon) }, c: { value: new THREE.Color(h.sol) } }, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a,b,c; void main(){ float y=normalize(p).y; vec3 k=y>0.?mix(b,a,smoothstep(0.,.7,y)):mix(b,c,smoothstep(0.,.35,-y)); gl_FragColor=vec4(k,1.); }' });
  s.add(new THREE.Mesh(g, m));
  const lum = (x, y, z, w, hh, c, i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); };
  lum(-7, 9, 8, 7, 5, h.cle, 5); lum(9, 6, 5, 3, 7, h.cle, 2.2); lum(0, 5, -10, 10, 2.5, h.contre ?? h.ciel, 2.5);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .035).texture; p.dispose(); return t;
}
