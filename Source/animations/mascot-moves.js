/* The Sames: the Same Same mascots, live in 3D. Needs THREE r160 (three.min.js) loaded first.

   const duo = Sames.mount(canvas, {look:true, idle:true, transparent:true})   // null when WebGL is missing
   duo.play(name)    'hop' | 'wave' | 'whisk' | 'swap' | 'cheer'. Returns the clip length in seconds.
   duo.lookAt(x,y)   point their eyes, in canvas units: -1..1 across, -1..1 up. lookAt() with nothing lets go.
   duo.destroy()

   Options:  look   follow the pointer (default true)        idle   play small moments by themselves (default true)
             transparent  true (default) or false with ground:'#FF9DBB'
             tap    tapping one makes it hop (default true)  zoom   1 fits the duo with room to jump; 1.2 is closer
             shadow soft shadow under the feet (default true)
             caps   ['#6FAE16','#FF749F'] cap colours, tall one first
             poster hand-off: onready() runs after the first frame is drawn
   Frame-by-frame rendering (used for the logo loop): manual:true, then duo.step(seconds) and duo.draw(). */
(()=>{
'use strict';
const PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),
ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},hold=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x)),mod=(a,b)=>((a%b)+b)%b;

/* ---------- the character: one set of proportions, t 0 = tall and narrow, 1 = short and wide ---------- */
const LEG=.125;
function shape(t){const R=lerp(.63,1.05,t),V=lerp(.873,1.367,t);return{R,H:Math.max(.9,V/(R*R)),face:lerp(1.2,.575,t),cap:lerp(.27,.25,t),taper:lerp(.05,.06,t)}}
// drips hanging off the cap: angle round the head, half width and length, each [tall, wide]
const DRIPS=[[[1.07,.77],[.27,.18],[.44,.31]],[[-.98,-.76],[.30,.20],[.24,.17]],[[.0,.0],[.36,.24],[.055,.05]],[[2.0,1.62],[.33,.25],[.16,.13]],[[-1.95,-1.55],[.33,.25],[.36,.25]],[[2.95,2.5],[.33,.25],[.3,.2]],[[-2.7,-2.4],[.25,.22],[.12,.1]]];
const N=170;
function profile(R,H,taper){ // the outline from the crown down to the underside, evenly spaced along its length
  const hb=.32,ht=Math.min(R*1.04,H-hb),raw=[],n=2/2.5,m=2/2.9;
  for(let i=0;i<=60;i++){const a=i/60*PI/2;raw.push([R*Math.sin(a)**n,H-ht+ht*Math.max(0,Math.cos(a))**n])}
  for(let i=1;i<8;i++)raw.push([R,lerp(H-ht,hb,i/8)]);
  for(let i=0;i<=40;i++){const a=i/40*PI/2;raw.push([R*Math.max(0,Math.cos(a))**m,hb-hb*Math.sin(a)**m])}
  for(const p of raw){const k=p[1]/H;p[0]*=1-taper*k*k}
  const L=[0];for(let i=1;i<raw.length;i++)L.push(L[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const len=L[L.length-1],r=new Float32Array(N+1),y=new Float32Array(N+1),nr=new Float32Array(N+1),ny=new Float32Array(N+1);
  for(let i=0,j=0;i<=N;i++){const s=i/N*len;while(j<L.length-2&&L[j+1]<s)j++;const f=cl((s-L[j])/(L[j+1]-L[j]||1));r[i]=lerp(raw[j][0],raw[j+1][0],f);y[i]=lerp(raw[j][1],raw[j+1][1],f)}
  for(let i=0;i<=N;i++){const a=Math.max(0,i-2),b=Math.min(N,i+2),dr=r[b]-r[a],dy=y[b]-y[a],l=Math.hypot(dr,dy)||1;nr[i]=-dy/l;ny[i]=dr/l}
  nr[0]=0;ny[0]=1;nr[N]=0;ny[N]=-1;
  return{len,r,y,nr,ny,arcAt(h){for(let i=1;i<=N;i++)if(y[i]<=h)return(i-1+(y[i-1]-h)/(y[i-1]-y[i]||1))/N*len;return len}};
}
function edgeFn(t,capArc,grow=1){ // how far down the cap reaches at each angle
  const D=DRIPS.map(d=>d.map(v=>lerp(v[0],v[1],t)));
  return th=>{let e=0;for(const d of D){let x=mod(th-d[0]+PI,2*PI)-PI;x=Math.abs(x)/d[1];e+=d[2]*Math.exp(-Math.pow(x,3))}return capArc+e*grow}
}

/* ---------- mesh helpers ---------- */
function grid(T,cols,rows,wrap){const g=new T.BufferGeometry(),w=cols+(wrap?0:1),n=w*(rows+1),ix=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*w+i,b=j*w+(i+1)%w,c=a+w,d=b+w;ix.push(a,c,b,b,c,d)}
  g.setIndex(ix);for(const k of['position','normal'])g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));
  g.userData={w,rows};g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),9);return g}
function gridNormals(g){const{w,rows}=g.userData,p=g.attributes.position.array,n=g.attributes.normal.array;
  for(let j=0;j<=rows;j++)for(let i=0;i<w;i++){
    const l=(j*w+(i+w-1)%w)*3,r=(j*w+(i+1)%w)*3,ja=j?j-1:(j+1),jb=j<rows?j+1:j-1,ia=j?i:(i+(w>>1))%w,ib=j<rows?i:(i+(w>>1))%w,u=(ja*w+ia)*3,d=(jb*w+ib)*3,o=(j*w+i)*3;
    let ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2];
    if(Math.abs(ax)+Math.abs(ay)+Math.abs(az)<1e-5){const q=(w>>2),l2=((j?j-1:1)*w+(i+w-q)%w)*3,r2=((j?j-1:1)*w+(i+q)%w)*3;ax=p[r2]-p[l2];ay=p[r2+1]-p[l2+1];az=p[r2+2]-p[l2+2]}
    const bx=p[d]-p[u],by=p[d+1]-p[u+1],bz=p[d+2]-p[u+2];
    let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax;const k=1/(Math.hypot(x,y,z)||1);n[o]=x*k;n[o+1]=y*k;n[o+2]=z*k}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}

/* ---------- motion ---------- */
const REST={x:0,z:0,y:0,sq:1,lean:0,bend:0,nod:0,yaw:0,fy:0,fp:0,t:0,happy:0,open:0,shut:0,
  Lo:.2,Lu:-.17,Lf:.1,Ro:.2,Ru:-.17,Rf:.1,wx:.3,wy:1,wz:.12,spin:0,roll:0,fl:0,wide:0,oh:0,wt:0,wty:0,wrot:0,gl:0,glx:0,gly:0,glz:0,g:0,gx:0,gy:0,gz:0};
const KEYS=Object.keys(REST);
const HOP=h=>.24+2*Math.sqrt(2*h/13)+.75;
function hop(p,t,h){ // crouch, launch, fly, land, settle
  if(t<0)return;const T=2*Math.sqrt(2*h/13),a=.24;
  if(t<a){p.sq*=1-.2*ss(0,.15,t)+.33*ss(.15,a,t)}
  else if(t<a+T){const u=t-a,k=u/T;p.y+=13*u*(T-u)/2;p.sq*=1+.13*(1-k)**2+.05*k*k}
  else{const u=t-a-T;p.sq*=1+Math.exp(-7*u)*(.05*Math.cos(17*u)-.27*Math.sin(17*u))}
}
const settle=u=>u<=0?0:1-Math.exp(-6.8*u)*(Math.cos(11.5*u)+.59*Math.sin(11.5*u));

// Each clip poses the pair at time t. s is the shape state: 0 when the green one is tall.
const CLIPS={
  hop:{d:1.95,f(t,A,B){hop(A,t,.42);hop(B,t-.16,.5);for(const[p,o]of[[A,0],[B,.16]]){const u=hold(.2+o,.32+o,.75+o,1.05+o,t);p.Lu+=.38*u;p.Ru+=p===A?.12*u:.38*u;p.Lo+=.05*u;p.Ro+=.05*u;p.open+=.75*hold(.2+o,.3+o,1+o,1.3+o,t)}}},
  one:{d:1.75,f(t,A,B,s,i){const p=i?B:A,q=i?A:B,u=hold(.2,.32,.75,1.05,t);hop(p,t,.5);p.Lu+=.38*u;p.Ru+=i?.38*u:.12*u;p.open+=.8*hold(.2,.3,1.05,1.4,t);p.happy+=hold(.24,.25,.95,.96,t);q.fy+=(i?.5:-.5)*hold(.15,.4,1.1,1.5,t);q.fp+=.1*hold(.25,.45,.7,1,t);q.yaw+=(i?.2:-.2)*hold(.15,.5,1.1,1.6,t)}},
  wave:{d:2.7,f(t,A,B){[[A,0,-1],[B,.22,1]].forEach(([p,o,d])=>{const u=hold(.1+o,.42+o,2+o,2.4+o,t),k=d<0?'L':'R',w=Math.sin((t-o-.3)*15)*hold(.3+o,.5+o,1.7+o,2.1+o,t);
    p[k+'u']+=.54*u;p[k+'o']+=(.02+.11*w)*u;p[k+'f']+=.05*u;p.lean+=-d*.07*u+.012*w;p.open+=.8*hold(.25+o,.45+o,1.7+o,2.1+o,t);p.sq*=1+.03*u-.05*hold(o,.12+o,.14+o,.32+o,t)+.012*Math.abs(w);p.fy*=1-u;p.yaw*=1-u*.6;p.happy+=hold(1.2+o,1.21+o,1.72+o,1.73+o,t)})}},
  whisk:{d:3.9,f(t,A,B,s,i,W){const u=hold(.15,.62,3,3.45,t),w=hold(.6,.8,2.75,3,t),a=t*2*PI*3.4,near=1-s;
    // the tines work the other one's cap; when the shapes are traded the green one whisks the air in front instead
    const dir=[lerp(.05,.72,near),lerp(1,-.62,near),lerp(.1,.16,near)],tip=[lerp(A.x+1.02,W.crownX-.36,near)+.105*Math.cos(a)*w,lerp(1.62,W.crownY+.045,near),lerp(.85,.3,near)+.1*Math.sin(a)*w];
    A.wx=lerp(A.wx,dir[0],u);A.wy=lerp(A.wy,dir[1],u);A.wz=lerp(A.wz,dir[2],u);const m=Math.hypot(...dir),L=.66;
    A.g=u;A.gx=tip[0]-dir[0]/m*L;A.gy=tip[1]-dir[1]/m*L+.22*hold(.1,.5,.45,.75,t);A.gz=tip[2]-dir[2]/m*L;
    A.lean+=lerp(.03,.1,near)*u+.008*Math.sin(a)*w;A.bend+=.07*u*near;A.fy+=lerp(.1,.34,near)*u;A.fp-=lerp(-.02,.07,near)*u;A.yaw+=lerp(.04,.16,near)*u;A.open+=.45*hold(.7,.9,2.8,3.1,t);A.Lu+=.16*w+.03*Math.sin(a)*w;A.Lo+=.05*w;
    B.happy+=hold(.78,.79,2.95,2.96,t);B.sq*=1-.055*w*near+.016*Math.sin(2*a)*w*near;B.lean+=(-.03*u+.014*Math.sin(a+1)*w)*near;B.x+=.012*Math.cos(a)*w*near;B.open+=.7*hold(.9,1.05,2.6,2.9,t);B.Lu+=.13*w;B.Ru+=(.13+.03*Math.sin(a))*w;B.fy-=.12*u;
    const e=hold(3.05,3.2,3.6,3.85,t);A.sq*=1+.05*e;A.happy+=hold(3.1,3.11,3.66,3.67,t)}},
  swap:{d:2.7,swap:1,f(t,A,B,s,i,W,quick){const g=hold(.02,.3,.6,.85,t),k=settle(t-.74),a=hold(.36,.62,.66,.76,t);
    A.t=lerp(s,1-s,k);B.t=1-A.t;[[A,1],[B,-1]].forEach(([p,d])=>{const tall=(p===A?s:1-s)<.5;p.fy+=d*.55*g;p.yaw+=d*.22*g;p.fp+=(tall?-.07:.09)*g;p.sq*=1+(tall?.07:-.15)*a;
      const u=t-.74,T=.42;if(u>0&&u<T)p.y+=.26*4*u/T*(1-u/T);
      const f=hold(.72,.82,1.05,1.3,t);p.Lu+=.34*f;p.Ru+=(p===A?.1:.34)*f;p.open+=.9*hold(.74,.82,1.2,1.5,t);
      if(quick)return;const h=t-1.55;p.fy+=d*.5*hold(0,.2,.45,.7,h);p.fp+=(tall?.08:-.06)*hold(0,.2,.45,.7,h);p.happy+=hold(1.86,1.87,2.38,2.39,t);p.sq*=1+.035*Math.sin(PI*cl((t-1.8)/.5))})}},
  cheer:{d:2.75,f(t,A,B){[[A,0],[B,.2]].forEach(([p,o])=>{hop(p,t-o,.4);hop(p,t-o-.98,.52);const u=hold(.14+o,.34+o,1.95+o,2.4+o,t),w=Math.sin((t-o)*13)*u;p.Lu+=.55*u;p.Ru+=(p===A?.36:.55)*u;p.Lo+=.03*u+.04*w;p.Ro+=.03*u-.04*w;p.open+=1*hold(.2+o,.34+o,2+o,2.4+o,t);p.happy+=hold(.3+o,.31+o,2.1+o,2.11+o,t);p.lean+=.05*Math.sin((t-o)*6.4)*u;p.fy*=1-u;p.fp+=.03*u})}},
  // small idle moments
  glance:{d:2.6,f(t,A,B,s){const a=hold(.05,.35,1.7,2.05,t),b=hold(.5,.8,1.9,2.3,t),da=s<.5?-.07:.09;A.fy+=.55*a;A.yaw+=.2*a;A.fp+=da*a;B.fy-=.55*b;B.yaw-=.2*b;B.fp-=da*b;B.sq*=1+.05*Math.sin(PI*cl((t-1.05)/.35));A.happy+=hold(1.35,1.36,1.75,1.76,t);B.happy+=hold(1.25,1.26,1.8,1.81,t)}},
  sway:{d:3,f(t,A,B){const u=hold(0,.4,2.4,3,t),w=Math.sin(t*2*PI/1.0);A.lean+=.055*w*u;B.lean+=.055*w*u;A.bend+=.03*w*u;B.bend+=.03*w*u;const h=Math.abs(w);A.sq*=1-.02*h*u;B.sq*=1-.02*h*u;A.Lu+=.06*w*u;B.Lu+=.06*w*u;B.Ru-=.06*w*u}},
  admire:{d:2.8,f(t,A,B){const u=hold(.1,.5,2,2.5,t);A.fy+=.3*u;A.fp+=.1*u;A.Ru+=.14*u;A.wx-=.35*u*Math.sin(t*5);A.lean-=.04*u;B.fy-=.5*hold(.6,.9,2,2.4,t);B.fp+=.08*hold(.6,.9,2,2.4,t);A.happy+=hold(1.3,1.31,1.9,1.91,t)}}
};

/* ---------- colour: keeps brand colours true, rolls off only the hottest highlights ---------- */
const TONE=`vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;float p=max(c.r,max(c.g,c.b));const float s=.8;if(p<s)return c;float d=1.-s,q=1.-d*d/(p+d-s);c*=q/p;return mix(c,vec3(q),1.-1./(.12*(p-q)+1.));}`;

function studio(T,ren){ // a small photo studio built from light panels, blurred into a reflection map
  const sc=new T.Scene(),add=(w,h,p,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);sc.add(m)};
  sc.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.74,.70,.63),vec3(.62,.63,.63),smoothstep(.2,.9,h)),1.);}'})));
  add(4.6,3.3,[-6,6.5,6.5],'#fffaf0',11);add(1.5,7,[9,2.5,3],'#ffffff',4);add(7,1.7,[-1,10,1.2],'#ffffff',6);add(3,6,[-9,1,-5],'#fff',2);add(3.4,2.4,[4.2,-1,9],'#fff6ee',.8);
  const pm=new T.PMREMGenerator(ren),rt=pm.fromScene(sc,.03);pm.dispose();sc.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});return rt}

function mount(canvas,o={}){
  const T=window.THREE;if(!T||!canvas)return null;
  o={look:true,idle:true,transparent:true,tap:true,zoom:1,shadow:true,caps:['#6FAE16','#FF749F'],...o};
  let ren;try{ren=new T.WebGLRenderer({canvas,alpha:!!o.transparent,antialias:true,preserveDrawingBuffer:!!o.manual})}catch(e){return null}
  if(!ren.getContext())return null;
  if(!T.ShaderChunk.tonemapping_pars_fragment.includes('.12*(p-q)'))T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{[^}]*\}/,TONE);
  ren.toneMapping=T.CustomToneMapping;ren.toneMappingExposure=1;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  if(o.transparent)ren.setClearColor(0,0);else ren.setClearColor(o.ground||'#FF9DBB',1);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(18,1,1,60);let env=studio(T,ren);scene.environment=env.texture;
  const key=new T.DirectionalLight('#fff7ea',1.25);key.position.set(-3.6,6.2,5.2);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0004;key.shadow.normalBias=.06;
  Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:3.4,bottom:-2.6,near:1,far:16});scene.add(key,key.target);scene.add(new T.HemisphereLight('#ffffff','#ffc9a0',.42));
  const mat=(c,x)=>{const m=new T.MeshPhysicalMaterial({color:c,dithering:true,roughness:.38,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:.8,...x});
    // softer reflections at the very edge, so the caps keep their colour right up to the outline
    m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',T.ShaderChunk.lights_physical_fragment.replace('material.clearcoatF90 = 1.0','material.clearcoatF90 = 0.22'))};m.customProgramCacheKey=()=>'sames';return m};
  const milk=mat('#FBF8EC',{vertexColors:true,roughness:.42,clearcoat:.55,clearcoatRoughness:.16}),milkP=mat('#FBF8EC',{roughness:.42,clearcoat:.55,clearcoatRoughness:.2}),
    ink=mat('#142008',{roughness:.3,clearcoat:.5,clearcoatRoughness:.08,envMapIntensity:.2}),inkFlat=mat('#142008',{roughness:.6,clearcoat:0,envMapIntensity:.2}),white=new T.MeshBasicMaterial({color:'#fff',toneMapped:false}),
    blush=mat('#FFA9C1',{roughness:.7,clearcoat:.2,transparent:true,opacity:.7}),tongue=mat('#FF7FA6',{roughness:.5}),bamboo=mat('#E9CB86',{roughness:.5,clearcoat:.35}),band=mat('#142008',{roughness:.5,clearcoat:.2}),tine=mat('#F1D99C',{roughness:.6,clearcoat:.1});
  const mats=[milk,milkP,ink,inkFlat,white,blush,tongue,bamboo,band,tine],geos=[];
  const G=g=>(geos.push(g),g),M=(g,m,sh=true)=>{const x=new T.Mesh(g,m);x.castShadow=sh;x.receiveShadow=sh;return x};

  const gEye=G(new T.SphereGeometry(1,28,18)),gHappy=G(new T.TorusGeometry(.082,.021,10,24,PI)),gSmile=G(new T.TorusGeometry(.058,.0165,10,24,PI*.86)),gTip=G(new T.SphereGeometry(.0165,10,8)),
    gMouth=G(new T.SphereGeometry(1,24,14,0,PI*2,PI/2,PI/2)),gDot=G(new T.SphereGeometry(1,14,10)),gFoot=G(new T.SphereGeometry(1,28,18));
  gSmile.rotateZ(PI+PI*.07);
  const capG=[];{const c=new T.CapsuleGeometry(1,1,1,1);c.dispose()}

  // the whisk: turned handle, thread band, one ring of outer tines curling in at the tip, one inner ring
  function makeWhisk(){const g=new T.Group();
    const h=G(new T.LatheGeometry([[0,-.2],[.05,-.2],[.063,-.188],[.066,-.16],[.066,.13],[.07,.15]].map(p=>new T.Vector2(...p)),24));g.add(M(h,bamboo));
    const b=G(new T.CylinderGeometry(.076,.073,.05,24));const bm=M(b,band);bm.position.y=.17;g.add(bm);
    const pos=[],nor=[],idx=[];const ring=(n,r0,r1,h,curl,w,ph)=>{for(let i=0;i<n;i++){const a=(i+ph)/n*2*PI,cs=Math.cos(a),sn=Math.sin(a),K=14,b0=pos.length/3;
      for(let k=0;k<=K;k++){const u=k/K,r=lerp(r0,r1,Math.sin(Math.min(1,u*1.3)*PI/2))-curl*Math.max(0,(u-.62)/.38)**2,y=.18+h*u,ww=w*(1-.45*u);
        for(let q=0;q<4;q++){const e=q*PI/2,dx=Math.cos(e)*ww,dt=Math.sin(e)*ww*1.25;pos.push((r+dx)*cs-dt*sn,y,(r+dx)*sn+dt*cs);nor.push(Math.cos(e)*cs-Math.sin(e)*sn,.1,Math.cos(e)*sn+Math.sin(e)*cs)}
        if(k<K)for(let q=0;q<4;q++){const A=b0+k*4+q,B=b0+k*4+(q+1)%4;idx.push(A,A+4,B,B,A+4,B+4)}}}};
    ring(26,.066,.165,.42,.06,.0115,0);ring(14,.04,.075,.40,.03,.0125,.5);
    const t=G(new T.BufferGeometry());t.setAttribute('position',new T.Float32BufferAttribute(pos,3));t.setAttribute('normal',new T.Float32BufferAttribute(nor,3));t.setIndex(idx);
    const tm=new T.Mesh(t,tine);tm.castShadow=true;g.add(tm);return g}

  const HQ=!!o.manual,NT=HQ?96:80,NS=HQ?76:58,CT=HQ?208:168,CS=HQ?40:34,AT=18,AS=22;
  const cs=new Float32Array(CT),sn=new Float32Array(CT);for(let i=0;i<CT;i++){cs[i]=Math.cos(i/CT*2*PI);sn[i]=Math.sin(i/CT*2*PI)}
  const v=()=>new T.Vector3();
  class One{
    constructor(i){this.i=i;const g=this.g=new T.Group();scene.add(g);
      this.capCol=new T.Color(o.caps[i]);this.capM=mat(o.caps[i],{roughness:.45,clearcoat:.75,clearcoatRoughness:.05,envMapIntensity:.66,specularIntensity:.35});mats.push(this.capM);
      this.bodyG=G(grid(T,NT,NS,true));this.bodyG.setAttribute('color',new T.BufferAttribute(new Float32Array(NT*(NS+1)*3),3).setUsage(T.DynamicDrawUsage));
      this.capG=G(grid(T,CT,CS,true));this.arms=[0,1].map(()=>G(grid(T,AT,AS,true)));
      g.add(M(this.bodyG,milk),M(this.capG,this.capM));for(const a of this.arms)g.add(M(a,milkP));
      this.face=new T.Group();g.add(this.face);
      const part=(...m)=>{const p=new T.Group();p.add(...m);p.matrixAutoUpdate=false;g.add(p);return p};
      this.eyes=[-1,1].map(()=>{const e=M(gEye,ink,false),h1=new T.Mesh(gDot,white),h2=new T.Mesh(gDot,white),hp=M(gHappy,inkFlat,false);h1.scale.set(.03,.036,.012);h2.scale.set(.0145,.0145,.01);const p=part(e,h1,h2,hp);p.userData={e,h1,h2,hp};return p});
      this.cheeks=[0,1].map(()=>{const m=M(gDot,blush,false);m.scale.set(.07,.044,.007);return part(m)});
      {const s=M(gSmile,inkFlat,false),m=M(gMouth,inkFlat,false),t=M(gDot,tongue,false);for(const a of[PI*1.07,PI*1.93]){const e=new T.Mesh(gTip,inkFlat);e.position.set(.058*Math.cos(a),.058*Math.sin(a),0);s.add(e)}
      for(const p of this.eyes)for(const x of[-1,1]){const e=new T.Mesh(gTip,inkFlat);e.scale.setScalar(.021/.0165);e.position.x=x*.082;p.userData.hp.add(e)}this.mouth=part(s,m,t);this.mouth.userData={s,m,t}}
      this.feet=[0,1].map(()=>{const f=M(gFoot,milkP);f.scale.set(.185,.13,.235);g.add(f);return f});
      if(!i){this.whisk=makeWhisk();g.add(this.whisk);this.thumb=M(gDot,milkP);this.thumb.scale.set(.062,.052,.05);g.add(this.thumb)}
      this.hand=[v(),v()];this.hv=[v(),v()];this.sh=[v(),v()];this.sway=[0,0,0,0];this.drip=[0,0];this.bnd=[0,0];this.foot=[0,0];this.wd=new T.Vector3(.3,1,.1).normalize();this.wv=v();this.top=null;this.tv=v();
    }
    // bend a point of the upright body into its lean, bend and nod
    warp(x,y,z,out){const p=this.p,l=p.lean,b=p.bend+this.bnd[0],k=y/this.H,a=l+b*k,m=l+b*k*.5,c=Math.cos(a),s=Math.sin(a);
      let X=Math.sin(m)*y+x*c,Y=Math.cos(m)*y-x*s;const n=p.nod;out.set(X+p._x,Y*Math.cos(n)-z*Math.sin(n)+this.base,Y*Math.sin(n)+z*Math.cos(n)+p.z);return out}
    surf(th,s,off,out){const q=this.q,f=cl(s/q.len)*N,i=Math.min(N-1,f|0),u=f-i,r=lerp(q.r[i],q.r[i+1],u),y=lerp(q.y[i],q.y[i+1],u),nr=lerp(q.nr[i],q.nr[i+1],u),ny=lerp(q.ny[i],q.ny[i+1],u);
      return this.warp((r+nr*off)*Math.sin(th),y+ny*off,(r+nr*off)*Math.cos(th),out)}
    dims(p){this.p=p;const S=shape(p.t),k=Math.sqrt(p.sq);this.R=S.R/k;this.H=S.H*p.sq;this.faceY=S.face*lerp(1,p.sq,.9);this.S=S;this.base=LEG+p.fl+p.y-.03*(1-p.sq)}
    shoulder(k,out){const h=this.faceY-lerp(.16,.1,this.p.t),y=cl(h/this.H),R=this.R*(1-this.S.taper*y*y);const a=(k?1:-1)*1.32+this.p.yaw;return this.warp((R-.1)*Math.sin(a),h,(R-.1)*Math.cos(a),out)}
    sim(p,dt){this.dims(p);
      // body: top of the head drives the follow-through
      const top=this.warp(0,this.H,0,v());if(!this.top){this.top=top.clone();this.snap=true}
      const vel=top.clone().sub(this.top).divideScalar(dt),acc=this.snap?v():vel.clone().sub(this.tv).divideScalar(dt);this.tv.copy(this.snap?v():vel);this.top.copy(top);
      const ax=cl(acc.x,-40,40),ay=cl(acc.y,-45,45),sp=(a,i,k,c,f)=>{a[i+1]+=(-k*a[i]-c*a[i+1]+f)*dt;a[i]+=a[i+1]*dt};
      sp(this.bnd,0,210,13,-ax*1.1);sp(this.sway,0,190,7.5,-ax*.62);sp(this.sway,2,210,8,-ay*.42);sp(this.drip,0,150,8,ay*1.1);
      for(let k=0;k<2;k++){const s=this.target(k,v()),h=this.hand[k],w=this.hv[k],root=this.shoulder(k,v());if(this.snap){h.copy(s);w.set(0,0,0);this.sh[k].copy(root);continue}
        h.addScaledVector(root.clone().sub(this.sh[k]),.78*(1-(k?p.g:p.gl)));this.sh[k].copy(root); // hands mostly travel with the body, and trail a little
        const g=k?p.g:p.gl,K=lerp(330,1500,g),C=lerp(21,62,g);w.x+=((s.x-h.x)*K-w.x*C)*dt;w.y+=((s.y-h.y)*K-w.y*C)*dt;w.z+=((s.z-h.z)*K-w.z*C)*dt;h.addScaledVector(w,dt)}
      // feet stay planted, then get pulled off the ground a beat late
      const fy=p.y>0?Math.max(0,p.y-.03):0;if(this.snap)this.foot[0]=fy;else{this.foot[1]+=((fy-this.foot[0])*900-this.foot[1]*50)*dt;this.foot[0]=Math.max(0,p.y-.05,Math.min(this.foot[0]+this.foot[1]*dt,p.y))}
      if(this.whisk){const d=new T.Vector3(p.wx+Math.sin(p.lean)*.8,p.wy,p.wz).normalize(),lag=this.hv[1];d.x-=cl(lag.x*.035,-.4,.4)*(1-p.g);d.y-=cl(lag.y*.02,-.2,.2)*(1-p.g);if(this.snap)this.wd.copy(d);else{this.wv.addScaledVector(d.sub(this.wd),420*dt).multiplyScalar(Math.exp(-26*dt));this.wd.addScaledVector(this.wv,dt)}}
      this.snap=false}
    target(k,out){const p=this.p,L=k?'R':'L',s=this.shoulder(k,out),d=k?1:-1,l=p.lean+p.bend*.5,x=d*p[L+'o'],y=p[L+'u'];
      const ya=p.yaw,z=p[L+'f'],X=x*Math.cos(ya)+z*Math.sin(ya),Z=z*Math.cos(ya)-x*Math.sin(ya);
      s.x+=X*Math.cos(l)+y*Math.sin(l);s.y+=y*Math.cos(l)-X*Math.sin(l);s.z+=Z;if(k&&p.g){s.x=lerp(s.x,p.gx,p.g);s.y=lerp(s.y,p.gy,p.g);s.z=lerp(s.z,p.gz,p.g)}if(!k&&p.gl){s.x=lerp(s.x,p.glx,p.gl);s.y=lerp(s.y,p.gly,p.gl);s.z=lerp(s.z,p.glz,p.gl)}return s}
    place(part,fx,fy,off){const p=this.p,a0=this.q.arcAt(this.faceY),s=a0-fy-p.fp,y=this.faceY,R=this.R*(1-this.S.taper*(y/this.H)**2),th=p.yaw+p.fy*lerp(.24,.27,p.t)+fx/R,A=v(),B=v(),C=v(),D=v(),e=.02;
      this.surf(th,s,off,A);this.surf(th+e,s,off,B);this.surf(th,s-e,off,C);const X=B.sub(A).normalize(),Y=C.sub(A),Z=D.crossVectors(X,Y).normalize();Y.crossVectors(Z,X);part.matrix.makeBasis(X,Y,Z).setPosition(A)}
    build(){const p=this.p,q=this.q=profile(this.R,this.H,this.S.taper),out=v(),i=this.i;
      const capArc=q.arcAt(this.faceY+this.S.cap*lerp(1,p.sq,.5)),E=edgeFn(cl(p.t,-.2,1.2),capArc,cl(1+this.drip[0]*.9,.6,1.5));
      const ed=new Float32Array(CT);for(let k=0;k<CT;k++)ed[k]=E(k/CT*2*PI);
      { // body, with soft shading tucked under the cap edge
        const P=this.bodyG.attributes.position.array,C=this.bodyG.attributes.color.array,c=this.capCol;let n=0;
        for(let j=0;j<=NS;j++){const s=j/NS*q.len,f=cl(s/q.len)*N|0,y=q.y[f];for(let k=0;k<NT;k++,n+=3){const th=k/NT*2*PI;this.surf(th+p.yaw,s,0,out);P[n]=out.x;P[n+1]=out.y;P[n+2]=out.z;
          const d=s-ed[(k/NT*CT)|0],a=d<0?.26:.26*Math.exp(-d/.08),b=.13*(1-ss(0,.45,y));const m=(1-a)*(1-b);C[n]=lerp(m,c.r,a*.55);C[n+1]=lerp(m,c.g,a*.55);C[n+2]=lerp(m,c.b,a*.55)}}
        gridNormals(this.bodyG);this.bodyG.attributes.color.needsUpdate=true}
      { // cap: a thick shell with a rounded lip, plus the little pulled peak on top
        const P=this.capG.attributes.position.array,J=18,BW=.36,TH=.07,W=.105,pk=.23,sx=this.sway[0],sy=this.sway[2];
        const sl=new Float32Array(CT),rr=q.r[Math.min(N,q.arcAt(this.faceY+.15)/q.len*N|0)];for(let k=0;k<CT;k++){const d=(ed[(k+1)%CT]-ed[(k+CT-1)%CT])/(4*PI/CT*rr);sl[k]=1/Math.sqrt(1+d*d)}
        for(let j=0;j<=CS;j++)for(let k=0;k<CT;k++){const e=ed[k],b=Math.min(BW,e*.5),u=j<=J?0:(j-J)/(CS-J),s=j<=J?(e-b)*(j/J)**1.5:e-b*(1-Math.sin(u*PI/2)),
          d=(e-s)*sl[k],x=cl(1-d/W),T1=TH*(1+.55*cl((e-capArc)/.3)*ss(.6,.02,e-s)),off=j===CS?-.012:T1*Math.sqrt(1-x*x);
          this.surf(k/CT*2*PI+p.yaw,s,off,out);
          if(s<pk){const f=(1-(s/pk)**2)**2;out.y+=(.165+cl(sy*.3,-.07,.1))*f*lerp(1,p.sq,.6);out.x+=(.12+cl(sx,-.3,.3)*.5)*f*f;out.z+=.02*f}
          const n=(j*CT+k)*3;P[n]=out.x;P[n+1]=out.y;P[n+2]=out.z}
        gridNormals(this.capG)}
      // face
      const ex=.285,bl=cl(p.shut),ha=p.happy>.5;[-1,1].forEach((d,k)=>{const e=this.eyes[k],u=e.userData;this.place(e,d*ex,0,0);const o1=1-bl*.93;u.e.visible=!ha;u.hp.visible=ha;u.h1.visible=u.h2.visible=!ha&&o1>.45;
        const wd=1+.22*p.wide;u.e.scale.set(.088*wd*(1+.12*bl),.122*wd*o1,.042);u.h1.position.set(-.027,.045*o1,.037);u.h2.position.set(.03,-.042*o1,.034);u.hp.position.set(0,-.035,.012)});
      [-1,1].forEach((d,k)=>this.place(this.cheeks[k],d*(ex+.118),-.142,0));
      {this.place(this.mouth,0,-.075,0);const u=this.mouth.userData,k=cl(p.open);u.s.visible=k<.12;u.m.visible=u.t.visible=!u.s.visible;u.s.position.set(0,.045,.008);const w=lerp(.06,.092,k),h=lerp(.03,.135,k);const oh=1-.42*p.oh;u.m.position.set(0,.028,.002);u.m.scale.set(w*oh,h,.026);u.t.position.set(0,.028-h*.72,.012);u.t.scale.set(w*.56,h*.3,.018);u.t.visible=k>.3&&p.oh<.5}
      // arms: a stubby tube with a round mitten end
      for(let k=0;k<2;k++){const S=this.shoulder(k,v()),Hd=this.hand[k],d=k?1:-1,dist=S.distanceTo(Hd),c=S.clone().lerp(Hd,.5);c.x+=d*.05;c.y+=.02-.06*cl(1-dist/.5);c.z+=.05;
        const P=this.arms[k].attributes.position.array,t=v(),X=v(),Y=v(),C=v(),st=cl(.36/Math.max(dist,.2),.62,1.12),up=new T.Vector3(0,0,1);let n=0;
        for(let j=0;j<=AS;j++){const body=AS-9,u=j<=body?j/body:1,r0=j<=body?lerp(.135,.122,ss(0,.6,u))*Math.sqrt(st)+.018*ss(.4,1,u):0,cp=j<=body?0:(j-body)/9*PI/2,re=.122*Math.sqrt(st)+.018,r=j<=body?r0:re*Math.cos(cp);
          const a=1-u;C.set(0,0,0).addScaledVector(S,a*a).addScaledVector(c,2*a*u).addScaledVector(Hd,u*u);t.set(0,0,0).addScaledVector(S,-a).addScaledVector(c,a-u).addScaledVector(Hd,u).normalize();if(cp)C.addScaledVector(t,re*Math.sin(cp));
          X.crossVectors(up,t).normalize();Y.crossVectors(t,X);
          for(let m=0;m<AT;m++,n+=3){const e=-m/AT*2*PI,ca=Math.cos(e)*r,sa=Math.sin(e)*r;P[n]=C.x+X.x*ca+Y.x*sa;P[n+1]=C.y+X.y*ca+Y.y*sa;P[n+2]=C.z+X.z*ca+Y.z*sa}}
        gridNormals(this.arms[k])}
      // feet
      const F=o.feet?o.feet(p.t):lerp(.27,.4,p.t);this.feet.forEach((f,k)=>{const d=k?1:-1,air=this.foot[0];f.position.set(p._x+d*F*(1-.12*cl(air*2))+Math.sin(p.lean)*Math.min(air,.3),p.fl+.115+air,p.z+lerp(.16,.4,cl(p.t)));f.rotation.set(cl(air*1.1,0,.5),d*.22+p.yaw*.5,0)});
      if(this.whisk){const h=this.hand[1],w=this.whisk;w.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),out.copy(this.wd).normalize());w.position.copy(h).addScaledVector(this.wd,.0);w.position.z+=.085;const s=1.18;w.scale.setScalar(s);
        this.thumb.position.copy(h);this.thumb.position.z+=.165;this.thumb.position.x+=.01;this.thumb.quaternion.copy(w.quaternion);w.visible=this.thumb.visible=o.whisk!==false;if(p.wt){w.position.y+=p.wty;w.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),p.wrot))}}
      const cy=this.base+this.H/2,rc=Math.cos(p.roll),rs=Math.sin(p.roll);this.g.rotation.z=p.roll;this.g.position.set(p._x-(p._x*rc-cy*rs),cy-(p._x*rs+cy*rc),0)
    }
  }
  const duo=[new One(0),new One(1)];
  // contact shadows
  const blobs=[];if(o.shadow){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const u=i/10;g.addColorStop(u,`rgb(${[0,0,0].fill(Math.round(255*(1-u*u)**2.2))})`)}x.fillStyle=g;x.fillRect(0,0,128,128);const tx=new T.CanvasTexture(c),pg=G(new T.PlaneGeometry(2,2));
    for(const d of duo)for(const w of[0,1]){const m=new T.MeshBasicMaterial({color:'#142008',alphaMap:tx,transparent:true,depthWrite:false,toneMapped:false});tx.colorSpace=T.NoColorSpace;mats.push(m);const b=new T.Mesh(pg,m);b.rotation.x=-PI/2;b.position.y=.004+w*.002;b.renderOrder=-2+w;scene.add(b);blobs.push([d,b,w])}}

  /* ---- pose: idle layer, then the clip, then blending ---- */
  const GAP=.48;let time=0,state=0,clip=null,ptr=null,gaze=[{x:0,y:0},{x:0,y:0}],off=[{},{}],last=[null,null],nextIdle=2.6,blinkAt=[1.3,2.1],dbl=[0,0],rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(o.seed||4711);
  const cur=[{},{}];
  function pose(dt){const L=o.loop,A={...REST},B={...REST},P=[A,B];A.Ru=.02;A.Ro=.25;A.Rf=.2;A.t=state;B.t=1-state;A.yaw=.1;B.yaw=-.1;
    P.forEach((p,i)=>{const br=Math.sin((L?time/L*2:time/2.7)*2*PI+(i?1.9:0));p.sq=1+.012*br;p.Lu+=.012*br;p.Ru+=.012*br;const w=Math.sin((L?time/L:time/5.3)*2*PI+i*2.2);p.lean=.012*w;
      const e=time-blinkAt[i];p.shut=e<0?0:ss(0,.055,e)*(1-ss(.075,.17,e));if(e>.2&&!L){dbl[i]=!dbl[i]&&rnd()<.22;blinkAt[i]=time+(dbl[i]?.05:1.9+rnd()*3.4)}
      if(L&&o.blinks)for(const b of o.blinks[i]){const e=mod(time,L)-b;p.shut=Math.max(p.shut,e<0?0:ss(0,.055,e)*(1-ss(.075,.17,e)))}
      p._R=shape(p.t).R});
    if(o.script)o.script(L?mod(time,L):time,A,B,CLIPS);
    // clip
    const s=state,X=q=>{const r0=shape(A.t).R,r1=shape(B.t).R,g=o.gap||GAP,w=r0*2+r1*2+g;if(o.placeX){A.x+=o.placeX(0,A.t);B.x+=o.placeX(1,B.t)}else{A.x+=-w/2+r0;B.x+=w/2-r1}};
    let end=false;const ct=clip?clip.t:0;if(clip){const C=CLIPS[clip.n],R0=shape(A.t).R,R1=shape(B.t).R;const w=R0*2+R1*2+(o.gap||GAP),ax=o.placeX?o.placeX(0,A.t):-w/2+R0,bx=o.placeX?o.placeX(1,B.t):w/2-R1;
      const a0=A.x;A.x=ax;C.f(ct,A,B,s,clip.i,{crownX:bx,crownY:LEG+shape(B.t).H-.02});A.x-=ax-a0;clip.t+=dt;if(clip.t>=C.d)end=true}
    X();A.wx-=.34*cl(A.t);B.Lo-=.05*cl(1-B.t);
    // follow the pointer, less while a clip is busy
    P.forEach((p,i)=>{const g=gaze[i],w=ptr&&!still?1:0;let tx=0,ty=0;if(w){tx=cl((ptr.x*cam._w-p.x)/1.9,-1,1);ty=cl((ptr.y*cam._h+cam._cy-(shape(p.t).face+LEG))/1.6,-1,1)}const k=1-Math.exp(-dt*(i?6.5:8.5));g.x+=(tx-g.x)*k;g.y+=(ty-g.y)*k;const m=clip?.35:1;p.fy+=g.x*.62*m;p.yaw+=g.x*.2*m;p.fp+=g.y*.085*m;p.lean+=g.x*.03*m;p.nod-=0});
    P.forEach((p,i)=>{const f=off[i],l=last[i];for(const k of KEYS){if(k==='happy'||k==='shut')continue;if(clip&&clip.fresh&&l)f[k]=l[k]-p[k];else if(f[k])f[k]*=Math.exp(-dt*9);p[k]+=f[k]||0}p._x=p.x;last[i]={...p};p.yaw+=p.fy*lerp(.34,.14,cl(p.t));const c=lerp(.42,.6,cl(p.t));p.yaw=c*Math.tanh(p.yaw/c)+p.spin});if(clip)clip.fresh=false;
    if(end){if(CLIPS[clip.n].swap)state=1-state;clip=null;nextIdle=time+2.2+rnd()*3}
    if(o.idle&&!clip&&!o.manual&&time>nextIdle){const r=rnd();start(r<.34?'glance':r<.55?'sway':r<.7?'admire':r<.8?'one':r<.9?'whisk':'swap',rnd()<.5?0:1)}
    return P}
  function start(n,i=0){if(!CLIPS[n])return 0;if(clip&&CLIPS[clip.n].swap&&clip.t>.74)state=1-state;clip={n,i,t:0,fresh:true};return CLIPS[n].d}
  let acc=0;const DT=1/120;
  function step(dt){acc=Math.min(acc+dt,.1);let any=false;while(acc>=DT-1e-9){acc-=DT;time+=DT;const P=pose(DT);duo.forEach((d,i)=>d.sim(P[i],DT));any=true}return any}
  function draw(){if(lost)return;duo.forEach(d=>d.build());for(const[d,b,w]of blobs){const h=d.p.y+d.p.fl,k=1/(1+h*2.2);b.position.x=d.p._x+(w?0:.1);b.position.z=d.p.z+(w?.06:-.02);b.scale.set(d.R*(w?1.0:1.55)*(1+h*.35),1,1);b.scale.y=(w?.42:.74)*(1+h*.3);b.material.opacity=(w?.5:.26)*k*k}
    if(o.frame)o.frame(o.loop?mod(time,o.loop):time,duo);ren.render(scene,cam)}

  /* ---- framing, input, life cycle ---- */
  function size(){const r=o.pixelRatio||Math.min(2,window.devicePixelRatio||1),w=canvas.clientWidth||canvas.width||300,h=canvas.clientHeight||canvas.height||150;ren.setPixelRatio(r);ren.setSize(w,h,false);cam.aspect=w/h;
    const v=o.view||{},W=v.w||4.95/o.zoom,H=v.h||3.5/o.zoom,cy=v.y||1.45,el=v.tilt===undefined?.13:v.tilt,hh=Math.max(H/2,W/2/cam.aspect),D=hh/Math.tan(cam.fov*PI/360);cam.position.set(v.x||0,cy+Math.sin(el)*D,Math.cos(el)*D);cam.lookAt(v.x||0,cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam._h=hh;cam._w=hh*cam.aspect;cam._cy=cy;if(ready&&!raf)draw()}
  let raf=0,prev=0,seen=true,lost=false,ready=false,dead=false;const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;let still=!o.manual&&!!(mq&&mq.matches);
  function tick(now){raf=0;if(dead)return;const dt=Math.min(.05,(now-prev)/1000||0);prev=now;if(step(dt))draw();run()}
  function run(){if(!raf&&!dead&&!o.manual&&!still&&seen&&!lost&&!document.hidden)raf=requestAnimationFrame(tick)}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
  const wake=()=>{if(document.hidden||!seen||still)stop();else{if(!raf)prev=performance.now();run()}};
  const at=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2}};
  const L=[],on=(t,n,f,x)=>{t.addEventListener(n,f,x);L.push(()=>t.removeEventListener(n,f,x))};
  let down=null;
  const hit=p=>{let best=-1;duo.forEach((d,i)=>{const c=new T.Vector3(d.p._x,d.base,0).project(cam),e=new T.Vector3(d.p._x+d.R+.12,d.base+d.H+.2,0).project(cam);if(Math.abs(p.x-c.x)<e.x-c.x&&p.y>c.y-.08&&p.y<e.y)best=i});return best};
  if(!o.manual){
    if(o.look){on(window,'pointermove',e=>{const p=at(e);ptr={x:cl(p.x,-2.5,2.5),y:cl(p.y,-2.5,2.5)}},{passive:true});on(document.documentElement,'pointerleave',()=>ptr=null);on(window,'pointerup',e=>{if(e.pointerType!=='mouse')setTimeout(()=>ptr=null,900)},{passive:true})}
    if(o.tap){on(canvas,'pointerdown',e=>down=[e.clientX,e.clientY],{passive:true});on(canvas,'click',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>12)return;const i=hit(at(e));if(i>=0&&!still)start('one',i)});on(canvas,'pointermove',e=>{if(e.pointerType==='mouse')canvas.style.cursor=!still&&hit(at(e))>=0?'pointer':''},{passive:true})}
    on(document,'visibilitychange',wake);if(mq&&mq.addEventListener)on(mq,'change',()=>{still=mq.matches;wake()});
    if(window.IntersectionObserver){const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;wake()});io.observe(canvas);L.push(()=>io.disconnect())}
    if(window.ResizeObserver){const ro=new ResizeObserver(()=>size());ro.observe(canvas);L.push(()=>ro.disconnect())}
    on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;stop()});
    on(canvas,'webglcontextrestored',()=>{lost=false;env.dispose();env=studio(T,ren);scene.environment=env.texture;size();draw();wake()});
  }
  size();step(DT);draw();ready=true;if(o.onready)o.onready();wake();
  const api={play(n){if(dead||still||n==='one')return 0;return start(n)},lookAt(x,y){ptr=x===undefined||x===null?null:{x,y}},
    destroy(){if(dead)return;dead=true;stop();L.forEach(f=>f());geos.forEach(g=>g.dispose());mats.forEach(m=>{m.alphaMap&&m.alphaMap.dispose();m.dispose()});env.dispose();key.shadow.map&&key.shadow.map.dispose();ren.dispose()},
    step(s){while(s>1e-6){const d=Math.min(s,.1);step(d);s-=d}},draw,get shape(){return duo.map(d=>d.p.t)},_:{duo,cam,scene,ren,size,mat,o,start,get time(){return time},set time(t){time=t},set ptr(p){ptr=p}}};
  return api}
window.Sames={mount,clips:['hop','wave','whisk','swap','cheer'],_:{shape,profile,edgeFn,LEG,hop,hold,ss,lerp,cl,mod,settle}};
})();
