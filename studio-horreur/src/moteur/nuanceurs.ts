// Tous les nuanceurs (GLSL ES 3). Deux mondes dans la même image :
//   ENCRE : les vivants. Lumière posée en aplats de pinceau, hachures dans la pénombre, contours noirs.
//   CRAIE : les effacés. Corps d'ardoise, contours blancs qui tremblent huit fois par seconde.

export const BRUIT = /* glsl */ `
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float bruit3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float bruit2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y); }
`;

export const SOMMET = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
#ifdef CUIT
in vec2 uv1;
#endif
#ifdef PELAGE
in vec3 repos; in vec3 reposN;
out vec3 vRepos; out vec3 vReposN;
#endif
#ifdef TEINTE_SOMMET
in vec4 teinte; out vec4 vTeinte;
#endif
out vec3 vPos; out vec3 vNor; out vec2 vUv; out vec2 vUv1; out float vProf;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w=modelMatrix*vec4(transformed,1.);
  vPos=w.xyz; vNor=normalize(mat3(modelMatrix)*objectNormal); vUv=uv; vUv1=vec2(0.);
  #ifdef CUIT
  vUv1=uv1;
  #endif
  #ifdef PELAGE
  vRepos=repos; vReposN=reposN;
  #endif
  #ifdef TEINTE_SOMMET
  vTeinte=teinte;
  #endif
  vec4 v=viewMatrix*w; vProf=-v.z; gl_Position=projectionMatrix*v;
}`;

// Uniformes partagés par tous les matériaux : une seule mise à jour par image.
const COMMUN = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
uniform vec3 uOeil; uniform float uTemps, uPixels;             // uPixels : pixels pour 1 m à 1 m
uniform vec3 uLampe, uLampePos, uLune, uLuneDir, uPanneau, uPanneauPos, uFond;
uniform vec3 uTorche, uTorchePos, uTorcheDir; uniform vec2 uTorcheCone; uniform mat4 uTorcheMat; uniform sampler2DShadow uTorcheOmbre;
uniform mat4 uLampeMat; uniform sampler2DShadow uLampeOmbre; uniform float uLampeOmbreForce;
uniform vec3 uVeil, uVeilPos;                                   // la veilleuse-lune de Lou
uniform vec3 uLisere, uLisereDir;                               // contre-jour des personnages
uniform float uPeint, uHach, uExpo;
${BRUIT}
float ombre(sampler2DShadow s, mat4 m, vec3 P, float biais, float r){
  vec4 q=m*vec4(P,1.); vec3 c=q.xyz/q.w*.5+.5; if(q.w<=0.||c.x<=0.||c.x>=1.||c.y<=0.||c.y>=1.||c.z>=1.) return 1.;
  c.z-=biais; float a=0.; a+=texture(s,c+vec3(-r,-r*.4,0)); a+=texture(s,c+vec3(r*.4,-r,0)); a+=texture(s,c+vec3(r,r*.4,0)); a+=texture(s,c+vec3(-r*.4,r,0)); a+=texture(s,c); return a*.2; }
vec3 torche(vec3 P, vec3 N, float enveloppe){
  vec3 d=P-uTorchePos; float r2=dot(d,d); float r=sqrt(r2); d/=r; float c=dot(d,uTorcheDir); if(c<uTorcheCone.y) return vec3(0.);
  float an=smoothstep(uTorcheCone.y,uTorcheCone.x,c); float coeur=smoothstep(.982,.9995,c);
  float an2=acos(clamp(c,-1.,1.)); float anneau=1.+.16*sin(an2*96.)*exp(-an2*5.);                // reflets du réflecteur
  float nl=clamp((dot(N,-d)+enveloppe)/(1.+enveloppe),0.,1.);
  if(nl*an<=0.) return vec3(0.);
  return uTorche*(an*.55+coeur*.9)*anneau*nl/(1.2+r2*.55)*ombre(uTorcheOmbre,uTorcheMat,P+N*.012,.0004,.0011); }
`;

export const PEINTURE = /* glsl */ `
// La lumière devient des touches : on la quantifie en valeur (échelle logarithmique), avec un bord irrégulier ancré dans le décor.
float touche(vec3 P, vec3 N){ vec3 q=P*vec3(5.,5.,5.); float a=bruit3(q*vec3(1.,.42,1.)), b=bruit3(q*2.9+7.); return (a-.5)*1.15+(b-.5)*.5; }
vec3 peindre(vec3 L, float t){
  float l=max(L.r,max(L.g,L.b))+1e-5, e=log2(l*uExpo+1e-4), pas=1.25, q=e/pas+t*.42, f=floor(q), s=f+smoothstep(.36,.64,q-f);
  return L*exp2(mix(0.,(s-q+t*.42*.6)*pas,uPeint)); }
// Hachures ancrées au monde, à densité constante à l'écran.
float ligne(float u,float l){ float d=abs(fract(u)-.5)*2.; float w=fwidth(u)*2.; return 1.-smoothstep(l-w,l+w,d); }
float hachures(vec3 P, vec3 N, float prof, float ton){
  vec3 a=abs(N); vec2 uv=a.y>a.x&&a.y>a.z?P.xz:a.x>a.z?P.zy:P.xy;
  float o=log2(max(prof,.05)*13./uPixels), fo=floor(o), k=o-fo; float w=(bruit3(P*9.)-.5)*.9; vec2 d=vec2(.82,.57);
  float u0=dot(uv,d)/exp2(fo)+w, u1=dot(uv,d)/exp2(fo+1.)+w; float ep=mix(.10,.52,ton); float cass=smoothstep(.22,.5,bruit3(P*vec3(7.,16.,7.)+3.));
  float A=mix(ligne(u0,ep),ligne(u1,ep),k)*cass;
  float B=0.; if(ton>.55){ vec2 e=vec2(-.62,.78); B=mix(ligne(dot(uv,e)/exp2(fo)+w,ep*.8),ligne(dot(uv,e)/exp2(fo+1.)+w,ep*.8),k)*smoothstep(.55,.9,ton)*cass; }
  return max(A,B); }
vec2 oct(vec3 n){ n/=abs(n.x)+abs(n.y)+abs(n.z); return n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); }
`;

export const MATIERE = /* glsl */ `
${COMMUN}
${PEINTURE}
in vec3 vPos; in vec3 vNor; in vec2 vUv; in vec2 vUv1; in float vProf;
#ifdef PELAGE
in vec3 vRepos; in vec3 vReposN;
#endif
#ifdef TEINTE_SOMMET
in vec4 vTeinte;
#endif
layout(location=0) out vec4 oCoul; layout(location=1) out vec4 oGeo;
uniform sampler2D uMap, uLum, uAO; uniform vec3 uTeinte, uLumMax; uniform vec2 uTuile; uniform float uId, uBrillant, uEmis, uVivant; uniform mat4 uVue;
#ifdef VISAGE
uniform sampler2D uVisage; uniform vec4 uVisageCadre; // centre x,y (repère de repos) et demi-tailles
#endif
void main(){
  vec3 N=normalize(vNor); if(!gl_FrontFacing) N=-N; vec3 V=normalize(uOeil-vPos);
  // ─── couleur propre
  vec3 alb=uTeinte;
  #ifdef PELAGE
  { vec3 b=pow(abs(vReposN),vec3(4.)); b/=b.x+b.y+b.z; vec3 q=vRepos*uTuile.x; float t=texture(uMap,q.zy).r*b.x+texture(uMap,q.xz).r*b.y+texture(uMap,q.xy).r*b.z; alb*=mix(1.,t*1.32,uTuile.y); }
  #elif defined(AVEC_MAP)
  alb*=texture(uMap,vUv*uTuile).rgb;
  #endif
  #ifdef TEINTE_SOMMET
  alb*=vTeinte.rgb;
  #endif
  float emis=uEmis;
  #ifdef VISAGE
  { vec2 q=(vRepos.xy-uVisageCadre.xy)/uVisageCadre.zw; if(vReposN.z>.05&&abs(q.x)<1.&&abs(q.y)<1.){ vec4 f=texture(uVisage,q*.5+.5); alb=mix(alb,f.rgb/max(f.a,1e-3),f.a); } }
  #endif
  if(uEmis>0.){ oCoul=vec4(alb*uEmis,1.); oGeo=vec4(oct(normalize((uVue*vec4(N,0.)).xyz)),vProf,uId); return; }
  // ─── lumière
  vec3 L=uFond*(.7+.3*N.y); float ao=1.;
  #ifdef CUIT
  { vec3 c=texture(uLum,vUv1).rgb; c=c*c*uLumMax; ao=texture(uAO,vUv1).r; float so=uLampeOmbreForce>0.?mix(1.,ombre(uLampeOmbre,uLampeMat,vPos+N*.01,.0006,.004),uLampeOmbreForce):1.;
    L+=uLampe*c.r*so+uLune*c.g+uPanneau*c.b; L*=mix(.55,1.,ao); }
  #else
  {
    #ifdef TEINTE_SOMMET
    ao=vTeinte.a;
    #endif
    vec3 d=uLampePos-vPos; float r2=dot(d,d); d/=sqrt(r2); float so=uLampeOmbreForce>0.?ombre(uLampeOmbre,uLampeMat,vPos+N*.014,.0008,.004):1.;
    L+=uLampe*(1.39/(r2+.12)*clamp((dot(N,d)+.35)/1.35,0.,1.)*mix(.35,1.,so)+.055*(1.2-N.y*.35));
    L+=uLune*(.03+.085*clamp(dot(N,uLuneDir)*.6+.4,0.,1.));
    vec3 e=uPanneauPos-vPos; float s2=dot(e,e); L+=uPanneau*.085/(s2+.05)*clamp((dot(N,e/sqrt(s2))+.4)/1.4,0.,1.);
    L*=mix(.4,1.,ao); }
  #endif
  { vec3 e=uVeilPos-vPos; float s2=dot(e,e); L+=uVeil/(s2+.03)*clamp((dot(N,e/sqrt(s2+1e-5))+.45)/1.45,0.,1.)*mix(.5,1.,ao); }
  L+=torche(vPos,N,uVivant>0.?.25:0.);
  // ─── pinceau et plume
  float t=touche(vPos,N)*(1.-uVivant*.45); vec3 Lp=peindre(L,t); float l=max(Lp.r,max(Lp.g,Lp.b))*uExpo;
  float ton=1.-smoothstep(.02,.62,l);
  vec3 c=alb*Lp; c*=mix(vec3(1.),vec3(.72,.86,1.18),ton*.8);                                     // l'ombre vire au bleu nuit
  float h=hachures(vPos,N,vProf,ton)*uHach*smoothstep(.10,.42,ton)*(1.-smoothstep(9.,16.,vProf)); c*=1.-h*.42*(1.-uVivant*.35);
  // ─── éclat et contre-jour
  if(uBrillant>0.){ vec3 d=normalize(uLampePos-vPos), H=normalize(d+V); float s=pow(max(dot(N,H),0.),60.); vec3 d2=normalize(uTorchePos-vPos); float s2=pow(max(dot(N,normalize(d2+V)),0.),60.); vec3 lt=torche(vPos,d2,0.); c+=uBrillant*(uLampe*.35*s+lt*s2*.6); }
  if(uVivant>0.){ float f=pow(1.-clamp(dot(N,V),0.,1.),2.6); c+=alb*uLisere*f*clamp(dot(N,uLisereDir)*.8+.2,0.,1.)*mix(.3,1.,ao); }
  oCoul=vec4(c,1.); oGeo=vec4(oct(normalize((uVue*vec4(N,0.)).xyz)),vProf,uId);
}`;

// L'ardoise : le corps de Personne. Presque noir, il ne prend la lumière que par la poussière de craie.
export const ARDOISE = /* glsl */ `
${COMMUN}
${PEINTURE}
in vec3 vPos; in vec3 vNor; in vec2 vUv; in vec2 vUv1; in float vProf; in vec3 vRepos; in vec3 vReposN;
#ifdef TEINTE_SOMMET
in vec4 vTeinte;
#endif
layout(location=0) out vec4 oCoul; layout(location=1) out vec4 oGeo;
uniform sampler2D uMap; uniform vec3 uTeinte; uniform vec2 uTuile; uniform float uId, uPresence; uniform mat4 uVue;
#ifdef VISAGE
uniform sampler2D uVisage; uniform vec4 uVisageCadre;
#endif
void main(){
  vec3 N=normalize(vNor); if(!gl_FrontFacing) N=-N; vec3 V=normalize(uOeil-vPos);
  vec3 b=pow(abs(vReposN),vec3(4.)); b/=b.x+b.y+b.z; vec3 q=vRepos*uTuile.x; float t=texture(uMap,q.zy).r*b.x+texture(uMap,q.xz).r*b.y+texture(uMap,q.xy).r*b.z;
  vec3 alb=uTeinte*mix(1.,t*1.3,uTuile.y); float ao=1.;
  #ifdef TEINTE_SOMMET
  alb*=vTeinte.rgb; ao=vTeinte.a;
  #endif
  vec3 L=uFond*.8; vec3 d=uLampePos-vPos; float r2=dot(d,d); L+=uLampe*(1.39/(r2+.12)*clamp(dot(N,d/sqrt(r2))*.7+.3,0.,1.)+.04)+uLune*(.02+.075*clamp(dot(N,uLuneDir)*.6+.4,0.,1.))+torche(vPos,N,.15);
  vec3 e=uVeilPos-vPos; float s2=dot(e,e); L+=uVeil/(s2+.03)*clamp((dot(N,e/sqrt(s2))+.45)/1.45,0.,1.);
  vec3 c=alb*peindre(L,touche(vPos,N))*mix(.45,1.,ao);
  // poussière de craie accrochée aux arêtes, traits de construction qui bougent huit fois par seconde
  float im=floor(uTemps*8.); float f=pow(1.-clamp(dot(N,V),0.,1.),2.2); float g=smoothstep(.5,.86,bruit3(vRepos*70.+im*3.1));
  float traits=ligne(dot(vRepos,vec3(.55,1.,.3))*34.+(bruit3(vRepos*13.+im*7.)-.5)*3.4,.10)*smoothstep(.52,.80,bruit3(vRepos*7.+im*5.))*smoothstep(.2,.5,bruit3(vRepos*90.+im));
  c+=vec3(.86,.92,1.)*(f*.10*g+traits*.06)*uPresence*(.25+min(1.,dot(L,vec3(.4))));
  c+=alb*uLisere*pow(1.-clamp(dot(N,V),0.,1.),2.4)*clamp(dot(N,uLisereDir)*.8+.25,0.,1.);
  #ifdef VISAGE
  { vec2 k=(vRepos.xy-uVisageCadre.xy)/uVisageCadre.zw; if(vReposN.z>.05&&abs(k.x)<1.&&abs(k.y)<1.){ vec4 v=texture(uVisage,k*.5+.5); c=mix(c,v.rgb/max(v.a,1e-3)*uPresence*(.42+1.1*min(1.2,dot(L,vec3(.4)))),v.a); } }
  #endif
  oCoul=vec4(c,1.); oGeo=vec4(oct(normalize((uVue*vec4(N,0.)).xyz)),vProf,uId);
}`;

export const PROFONDEUR = { sommet: /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
void main(){
  #include <begin_vertex>
  #ifdef USE_SKINNING
  #include <skinbase_vertex>
  #endif
  #include <skinning_vertex>
  gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(transformed,1.); }`, fragment: `precision highp float; out vec4 o; void main(){ o=vec4(1.); }` };

export const PLEIN = /* glsl */ `out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;

// ─── Le trait : contours d'encre pour les vivants, de craie pour les effacés
export const TRAIT = /* glsl */ `
precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o;
uniform sampler2D uCoul, uGeo; uniform vec2 uRes, uTan; uniform float uTemps, uEp, uCraie, uCraieEp; uniform vec3 uEncre; uniform mat4 uCamMonde;
${BRUIT}
vec3 desoct(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return normalize(n); }
vec3 vue(vec2 uv,float d){ return vec3((uv*2.-1.)*uTan*d,-d); }
void main(){
  vec2 px=1./uRes; vec4 g=texture(uGeo,vUv); vec3 c=texture(uCoul,vUv).rgb; float d0=g.z;
  vec3 P=(uCamMonde*vec4(vue(vUv,min(d0,40.)),1.)).xyz;
  float im=floor(uTemps*8.); vec2 trem=vec2(bruit2(vUv*uRes/19.+im*17.3),bruit2(vUv*uRes/19.+im*9.1+40.))-.5;
  float ep=uEp*mix(1.25,.62,smoothstep(1.,7.,d0))*(.72+.62*bruit3(P*5.));
  vec3 N=desoct(g.xy), A=vue(vUv,d0); float enc=0., cr=0.; bool c0=g.w>9.5;
  for(int i=0;i<8;i++){ float a=float(i)*.7853982+.3; vec2 dir=vec2(cos(a),sin(a)); vec4 q=texture(uGeo,vUv+dir*ep*px); float dn=q.z; vec3 B=vue(vUv+dir*ep*px,dn); float dm=min(d0,dn);
    float plan=abs(dot(N,B-A))/dm; float e=smoothstep(.010,.030,plan)*step(dm,60.); float nn=dot(N,desoct(q.xy)); e=max(e,smoothstep(.72,.30,nn)*(1.-smoothstep(2.6,6.5,dm))*.85); if(abs(q.w-g.w)>.5) e=max(e,1.);
    bool c1=q.w>9.5; if(!(c0||c1)) enc=max(enc,e); }
  // la craie déborde, saute et s'effrite : trois passes de trait décalées
  if(uCraie>0.) for(int k=0;k<2;k++){ vec2 dec=(trem*float(k*2+1)*3.4+float(k)*vec2(1.7,-1.3))*px; float r=uCraieEp*(k==0?1.:.55);
    vec4 z=texture(uGeo,vUv+dec); for(int i=0;i<8;i++){ float a=float(i)*.7853982; vec4 q=texture(uGeo,vUv+dec+vec2(cos(a),sin(a))*r*px); bool ca=z.w>9.5, cb=q.w>9.5; if(!(ca||cb)) continue; float e=0.; if(abs(q.w-z.w)>.5) e=1.; else { e=smoothstep(.62,.15,dot(desoct(z.xy),desoct(q.xy)))*.8; e=max(e,smoothstep(.025,.06,abs(q.z-z.z)/z.z)); }
      if(min(q.z,z.z)>d0+.35&&!c0) e=0.; cr=max(cr,e*(k==0?1.:.6)); } }
  float grain=(smoothstep(.22,.66,bruit2(vUv*uRes/2.3+im*3.))*.8+.2)*(.55+.45*smoothstep(.2,.6,bruit2(vUv*uRes/26.+im*11.)));
  c=mix(c,uEncre*(.6+.4*c),enc*.94);
  c=mix(c,vec3(.90,.94,1.)*uCraie,clamp(cr*grain,0.,1.)*.92*step(.0001,uCraie));
  o=vec4(c,1.); }`;

// ─── Air : faisceau de torche avec ombres portées dans la poussière, halo de lampe. Quart de résolution.
export const AIR = /* glsl */ `
${COMMUN}
in vec2 vUv; out vec4 o; uniform sampler2D uGeo; uniform vec2 uTan; uniform mat4 uCamMonde; uniform float uBrume, uHalo, uGraine;
void main(){
  float d=min(texture(uGeo,vUv).z,14.); vec3 v=vec3((vUv*2.-1.)*uTan,-1.); float k=length(v); vec3 D=(uCamMonde*vec4(v/k,0.)).xyz; float tm=d*k; vec3 s=vec3(0.);
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uGraine);
  if(dot(uTorche,vec3(1.))>.001&&uBrume>0.){ float dt=tm/14.; for(int i=0;i<14;i++){ vec3 P=uOeil+D*dt*(float(i)+j); vec3 e=P-uTorchePos; float r2=dot(e,e); float c=dot(e/sqrt(r2),uTorcheDir); if(c<uTorcheCone.y) continue; float an=smoothstep(uTorcheCone.y,uTorcheCone.x,c)*.6+smoothstep(.985,.9995,c);
      float n=.35+1.3*bruit3(P*vec3(1.6,2.2,1.6)+vec3(uTemps*.12,-uTemps*.05,uTemps*.08))*bruit3(P*5.+uTemps*.2); s+=uTorche*an*n/(1.6+r2*.6)*ombre(uTorcheOmbre,uTorcheMat,P,.0002,.002)*dt; } s*=uBrume; }
  if(uHalo>0.){ vec3 e=uOeil-uLampePos; float b=dot(D,e), h=sqrt(max(dot(e,e)-b*b,.0009)); s+=uLampe*uHalo*(atan((tm+b)/h)-atan(b/h))/h; vec3 w=uOeil-uVeilPos; float b2=dot(D,w), h2=sqrt(max(dot(w,w)-b2*b2,.0036)); s+=uVeil*uHalo*.8*(atan((tm+b2)/h2)-atan(b2/h2))/h2; }
  o=vec4(s,1.); }`;

export const COMPOSE = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D uCoul, uAir, uGeo; uniform vec3 uBrouillard; uniform vec2 uBrouillardD; uniform float uPart;
void main(){ vec3 c=texture(uCoul,vUv).rgb; float d=texture(uGeo,vUv).z; float f=clamp((d-uBrouillardD.x)*uBrouillardD.y,0.,1.); c=mix(c,uBrouillard,f*f*(3.-2.*f)); c+=texture(uAir,vUv).rgb; o=vec4(c*uPart,uPart); }`;

// ─── Profondeur de champ : disque à spirale dorée, limité par la mise au point
export const FLOU = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D uCoul, uGeo; uniform vec2 uRes; uniform float uFocus, uOuv, uMax;
float coc(float d){ return clamp(abs(1.-uFocus/max(d,.05))*uOuv,0.,uMax); }
void main(){ vec3 c0=texture(uCoul,vUv).rgb; if(uOuv<=0.){ o=vec4(c0,1.); return; } float d0=texture(uGeo,vUv).z, r0=coc(d0); float R=0.; for(int i=0;i<6;i++){ float a=float(i)*1.0472; float d=texture(uGeo,vUv+vec2(cos(a),sin(a))*uMax*.6/uRes).z; if(d<d0) R=max(R,coc(d)); } R=max(R,r0); if(R<.8){ o=vec4(c0,1.); return; }
  vec3 s=c0; float w=1.; for(int i=0;i<30;i++){ float k=(float(i)+.5)/30.; float r=sqrt(k)*R, a=float(i)*2.3999632; vec2 u=vUv+vec2(cos(a),sin(a))*r/uRes; float d=texture(uGeo,u).z, cr=coc(d); float p=d>d0?min(cr,r0*1.6+.5):cr; float q=smoothstep(r-1.,r+1.,p); vec3 e=texture(uCoul,u).rgb; q*=1.+min(2.,dot(e,vec3(.25))); s+=e*q; w+=q; } o=vec4(s/w,1.); }`;

export const REDUIRE = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D uCoul; uniform vec2 uPas; uniform float uSeuil;
void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i%2==0?-.5:.5,i<2?-.5:.5)*uPas*1.0; vec3 c=min(texture(uCoul,vUv+d*2.).rgb,vec3(12.)); if(uSeuil>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uSeuil*.6,uSeuil*1.6,l); } s+=c; } o=vec4(s*.25,1.); }`;
export const ETENDRE = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D uCoul, uBas; uniform vec2 uPas; uniform float uMel;
void main(){ vec3 s=texture(uBas,vUv).rgb*4.; vec2 p=uPas; s+=(texture(uBas,vUv+vec2(p.x,0)).rgb+texture(uBas,vUv-vec2(p.x,0)).rgb+texture(uBas,vUv+vec2(0,p.y)).rgb+texture(uBas,vUv-vec2(0,p.y)).rgb)*2.; s+=texture(uBas,vUv+p).rgb+texture(uBas,vUv-p).rgb+texture(uBas,vUv+vec2(p.x,-p.y)).rgb+texture(uBas,vUv+vec2(-p.x,p.y)).rgb; o=vec4(texture(uCoul,vUv).rgb+s/16.*uMel,1.); }`;

// ─── Étalonnage : optique, halo, courbe, teintes, grain
export const FINAL = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D uCoul, uHalo; uniform vec2 uRes; uniform float uTemps, uDist, uAber, uVignette, uGrain, uBloom, uExpoF, uNoir, uSat; uniform vec3 uOmbres, uLumieres;
${BRUIT}
vec3 courbe(vec3 x){ x=max(x,0.); vec3 a=x*(x*2.51+.03), b=x*(x*2.43+.59)+.14; return clamp(a/b,0.,1.); }
void main(){
  vec2 q=vUv-.5; float asp=uRes.x/uRes.y; vec2 k=vec2(q.x*asp,q.y); float r2=dot(k,k); vec2 u=.5+q*(1.-uDist*(.36-r2)*.0+uDist*(r2-.3)); vec3 c;
  if(uAber>0.){ vec2 a=q*r2*uAber; c=vec3(texture(uCoul,u+a).r,texture(uCoul,u).g,texture(uCoul,u-a).b); } else c=texture(uCoul,u).rgb;
  c+=texture(uHalo,u).rgb*uBloom; c*=uExpoF; c*=mix(1.,smoothstep(1.02,.18,sqrt(r2)*1.28),uVignette);
  c=courbe(c); float l=dot(c,vec3(.25,.6,.15)); c=mix(vec3(l),c,uSat); c+=uOmbres*(1.-smoothstep(0.,.42,l))*.5; c*=mix(vec3(1.),uLumieres,smoothstep(.25,.9,l));
  c=pow(max(c,0.),vec3(1./2.2)); float im=floor(uTemps*24.); float g=(h12(gl_FragCoord.xy+im*vec2(17.,31.))+h12(gl_FragCoord.xy*.5+im*vec2(5.,11.)))*.5-.5; c+=g*uGrain*(1.-.55*l); c*=1.-uNoir; o=vec4(c+(h12(gl_FragCoord.yx+im)-.5)/255.,1.); }`;

// ─── Poussière et neige : petits disques orientés vers l'œil, testés contre la profondeur du décor
export const GRAIN_S = /* glsl */ `
in vec4 aGrain; out vec2 vC; out vec4 vE; out vec3 vP; out float vI; uniform float uTaille, uFocus, uOuv; uniform vec2 uRes;
void main(){ vec4 v=viewMatrix*vec4(aGrain.xyz,1.); float d=-v.z; float flou=uOuv>0.?clamp(abs(1.-uFocus/max(d,.05))*uOuv,0.,26.):0.; vec4 c=projectionMatrix*v; float r=uTaille*aGrain.w*projectionMatrix[1][1]*uRes.y*.5/max(d,.05); float R=max(r,.7)+flou; vI=min(1.,r*r/(max(r,.7)*max(r,.7)))*max(r,.7)*max(r,.7)/(R*R)*smoothstep(.12,.35,d); vC=position.xy; c.xy+=position.xy*R*2./uRes*c.w; vE=c; vP=aGrain.xyz; gl_Position=d<.05?vec4(2.,2.,2.,1.):c; }`;
export const GRAIN_F = /* glsl */ `${COMMUN}
in vec2 vC; in vec4 vE; in vec3 vP; in float vI; out vec4 o; uniform sampler2D uGeo; uniform vec3 uCouleur, uAmb;
void main(){ float r=dot(vC,vC); if(r>1.) discard; vec2 u=vE.xy/vE.w*.5+.5; float d=texture(uGeo,u).z; if(vE.w>d) discard; vec3 e=vP-uTorchePos; float r2=dot(e,e); float c=dot(e/sqrt(r2),uTorcheDir); vec3 L=uAmb; if(c>uTorcheCone.y) L+=uTorche*(smoothstep(uTorcheCone.y,uTorcheCone.x,c)*.55+smoothstep(.982,.9995,c)*.9)/(1.2+r2*.55)*ombre(uTorcheOmbre,uTorcheMat,vP,.0004,.0011); vec3 f=vP-uLampePos; L+=uLampe*.5/(dot(f,f)+.2); vec3 w=vP-uVeilPos; L+=uVeil*.6/(dot(w,w)+.05); o=vec4(uCouleur*L*vI*(1.-r*r),0.); }`;
