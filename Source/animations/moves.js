/* Extra moves for the Sames. Each move: L loop length in seconds, view framing, script(t,A,B) posing Sam (A) and Sammy (B),
   and optional props(kit) that returns a function run on every frame. Everything repeats exactly after L. */
(()=>{
const {hop,hold,ss,lerp,cl,mod,shape,LEG}=Sames._,PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
const AWAY=60,R=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)}; // steady pseudo-random
const V=(...a)=>new THREE.Vector3(...a);

/* ---- props ---- */
function kit(api){const T=THREE,{scene,mat}=api._,M=(g,m,sh=true)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=sh;return x},add=o=>(scene.add(o),o);
  const lathe=(p,n=48)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
  function cup(top,bottom){ // a clear cup with two layers of drink and a straw. fill(0..1)
    const g=new T.Group(),h=.62,r0=.17,r1=.225,rad=y=>lerp(r0,r1,y/h)-.018;
    const wall=M(lathe([[0,0],[r0,0],[r0+.012,.02],[r1,h],[r1+.018,h+.01],[r1+.006,h+.028]]),new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.3,roughness:.08,clearcoat:1,side:T.DoubleSide,depthWrite:false}),false);wall.renderOrder=5;
    const a=M(new T.BufferGeometry(),mat(bottom,{roughness:.4}),false),b=M(new T.BufferGeometry(),mat(top,{roughness:.4}),false),st=M(new T.CylinderGeometry(0.026,.026,.7,14),mat('#142008',{roughness:.4}));
    st.position.set(.03,.41,0);st.rotation.z=-.1;g.add(a,b,wall,st);
    const layer=(m,y0,y1)=>{m.geometry.dispose();m.visible=y1-y0>.004;if(m.visible)m.geometry=lathe([[0,y0],[rad(y0),y0],[rad(y1),y1],[0,y1]],32)};
    g.fill=k=>{const H=.03+.5*k,mid=Math.min(H,.23);layer(a,.025,mid);layer(b,mid,H)};g.fill(1);return add(g)}
  const cherry=()=>{const g=new T.Group(),red=mat('#C4123F',{roughness:.3,clearcoat:1}),stem=mat('#3E5B14',{roughness:.6});
    for(const d of[-1,1]){const s=M(new T.SphereGeometry(.17,28,20),red);s.position.set(d*.165,.16,0);g.add(s);g.add(M(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(d*.165,.3,0),V(d*.12,.5,0),V(.03,.66,0)),12,.017,8),stem))}
    const lf=M(new T.SphereGeometry(1,20,12),mat('#6FAE16'));lf.scale.set(.15,.026,.075);lf.position.set(.16,.68,0);lf.rotation.z=.25;g.add(lf);return add(g)};
  const drops=(n,c,r)=>{const m=mat(c,{roughness:.3});return Array.from({length:n},(_,i)=>{const s=M(new T.SphereGeometry(1,14,10),m,false);s.userData.r=r*(.6+.8*R(i+9));return add(s)})};
  return{T,scene,mat,M,add,lathe,cup,cherry,drops}}
const holdCup=(c,h,tilt=0)=>{c.position.set(h.x+.32*sin(tilt),h.y-.3*cos(tilt),h.z+.17);c.rotation.z=tilt};

const bg={sam:'cherry',sammy:'matcha',both:'split'};
const beat=(t,b)=>abs(sin(t/b*PI)); // 0 on the beat, 1 between
const M={};

/* ---------------- Sam ---------------- */
M.whisk={who:'sam',L:3.6,view:{w:3.6,h:3.6,y:1.3},script(t,A,B){B.x=AWAY;A.x=-.12;A.z=-.22;A.yaw=0;
  const w=hold(.15,.4,2.25,2.45,t),d=1-hold(2.3,2.55,3.2,3.5,t),e=1-hold(2.38,2.6,3.08,3.36,t),a=t*TAU*4.5; // d: whisk down in the bowl, e: pointing down (turns only when clear of the rim)
  A.g=1;A.gx=lerp(.72,.31+.1*sin(a)*w,d);A.gy=lerp(1.5,.94+.025*cos(2*a)*w,d);A.gz=lerp(.45,1.06+.05*sin(a*2)*w,d);
  A.wx=lerp(.25,-.34+.08*cos(a)*w,e)+.7*sin(PI*Math.min(1,e*1.12))**2;A.wy=lerp(1,-1,e);A.wz=lerp(.1,.12,e);
  A.gl=1;A.glx=lerp(-.52,-.64,d);A.gly=lerp(.95,.52,d);A.glz=lerp(.45,1.3,d);
  A.fp-=.1*d;A.nod+=.05*d;A.lean+=.02*sin(a)*w;A.sq*=1+.012*sin(a*2)*w;A.shut=Math.max(A.shut,.35*w);
  const j=1-d;A.open+=.9*j;A.happy+=j>.5?1:0;hop(A,t-2.25,.12)},
 props(k){const bowl=k.M(k.lathe([[0,.05],[.2,.05],[.21,0],[.25,0],[.26,.07],[.44,.2],[.52,.46],[.5,.48],[.47,.46],[.4,.24],[0,.16]]),k.mat('#142008',{roughness:.35,side:2})),tea=k.M(new THREE.CylinderGeometry(.455,.43,.03,40),k.mat('#9CC93F',{roughness:.4}));
  k.add(bowl);k.add(tea);bowl.scale.set(1.12,1,1.12);tea.scale.set(1.12,1,1.12);bowl.position.set(.02,0,1.22);const foam=k.drops(16,'#CBE58D',.05),up=k.drops(9,'#B7DB6A',.055);
  return t=>{const w=hold(.15,.4,2.3,2.6,t),a=t*TAU*4.5;bowl.rotation.z=.025*sin(a)*w;tea.position.set(.02,.4,1.22);tea.rotation.z=-.03*sin(a)*w;
   foam.forEach((s,i)=>{const e=ss(.3+i*.1,.6+i*.1,t)*(1-ss(3.2,3.5,t)),q=i*2.4+t*w*.0,r=.12+.28*R(i);s.position.set(.02+r*cos(q),.415,1.22+r*sin(q));s.scale.setScalar(Math.max(.0001,s.userData.r*e));s.scale.y*=.6});
   up.forEach((s,i)=>{const u=(t-.6-i*.19)/.8,on=u>0&&u<1;s.visible=on;s.position.set(-.13+(R(i+3)-.5)*.5+.04*sin(u*9+i),.45+u*(.32+.3*R(i)),1.2+.2*R(i+7));s.scale.setScalar(s.userData.r*Math.sin(PI*cl(u)**.6)+.0001)})}}};

M.twirl={who:'sam',L:3.6,view:{w:4.3,h:4.3,y:1.92},script(t,A,B){B.x=AWAY;A.yaw=.0;const t0=.62,t1=1.72,fly=t>t0&&t<t1; // the flight itself is in props
  A.sq*=1-.2*hold(.2,.48,.5,.64,t)+.09*hold(.56,.68,.72,.95,t);A.Ru+=-.2*hold(.2,.48,.5,.62,t)+.5*hold(.56,.66,1.1,1.3,t)+.5*hold(1.4,1.62,1.7,1.85,t);A.Ro+=.1*hold(.56,.7,1.6,1.9,t);
  
  const look=hold(.6,.75,1.55,1.75,t);A.fp+=.08*look;A.fy+=.35*look;A.nod-=.09*look;A.wide+=look;A.open+=.55*look;A.oh+=look;A.Lu+=.3*look;
  hop(A,t-1.62+.24,.0001);const s=ss(1.98,2.68,t);A.spin=-TAU*s;A.y+=.3*sin(PI*cl((t-1.98)/.62))**1;A.sq*=1-.14*hold(1.82,1.95,1.97,2.08,t)+.06*hold(2,2.2,2.4,2.6,t)-.15*hold(2.58,2.66,2.67,2.85,t);
  const f=hold(1.95,2.15,3.1,3.45,t);A.Ru+=.42*f;A.Lu+=.12*f;A.Lo+=.12*f;A.lean+=.07*hold(2.7,2.85,3.1,3.4,t);A.open+=.95*hold(2.6,2.75,3.05,3.3,t);A.happy+=hold(2.6,2.61,3.14,3.15,t)},
 // in the air the whisk keeps its own path, from the hand that threw it to the hand that catches it, turning about its middle
 props(){const P0=V(0.7715,1.1663,0.4043),P1=V(0.8999,1.5714,0.3883),D0=V(0.297,0.9478,0.116),D1=V(0.3074,0.9442,0.1186),c=V(),d=V(),up=V(0,1,0),z=V(0,0,1),q1=V(),m=.2,t0=.62,t1=1.72;
  return(t,[A])=>{if(t<=t0||t>=t1)return;const u=(t-t0)/(t1-t0);d.lerpVectors(D0,D1,u).normalize();c.copy(P0).addScaledVector(D0,m).lerp(q1.copy(P1).addScaledVector(D1,m),u);
   c.x+=.44*sin(PI*u)**.7;c.y+=1.5*4*u*(1-u);c.z+=.12*sin(PI*u);d.applyAxisAngle(z,-TAU*3*u);
   A.whisk.quaternion.setFromUnitVectors(up,d);A.whisk.position.copy(c).addScaledVector(d,-m)}}};

M.sneeze={who:'sam',L:4.2,view:{w:4,h:4,y:1.62},script(t,A,B){B.x=AWAY;A.yaw=0;
  const up=hold(.25,.5,1.1,1.35,t);A.fp+=.08*up;A.nod-=.07*up;
  const tw=hold(1.3,1.4,1.75,1.85,t);A.fp+=.02*sin(t*40)*tw;A.lean+=.012*sin(t*45)*tw;A.shut=Math.max(A.shut,.55*tw);
  const inh=ss(1.7,2.28,t)*(1-ss(2.3,2.36,t));A.nod-=.2*inh;A.sq*=1+.12*inh;A.open+=.85*inh;A.oh+=inh;A.shut=Math.max(A.shut,inh);A.Lu+=.32*inh;A.Lo+=.1*inh;A.Ru+=.2*inh;A.fp+=.08*inh;
  const x=t-2.32,b=x>0?Math.exp(-4.2*x)*ss(0,.05,x):0;A.nod+=.42*b*cos(8*x);A.sq*=1-.42*b*cos(11*x);A.open+=1.4*b;A.shut=Math.max(A.shut,hold(2.3,2.31,2.75,2.85,t));A.Lo+=.3*b;A.Ro+=.25*b;A.y+=.12*sin(PI*cl(x/.3));A.lean+=.1*b*sin(9*x);
  const s=hold(2.8,2.9,3.2,3.4,t);A.wide+=s;A.fy+=.45*sin((t-2.85)*7)*s;A.happy+=hold(3.35,3.36,3.95,3.96,t);A.open+=.5*hold(3.3,3.4,3.7,3.9,t);A.Lu+=.45*hold(3.3,3.5,3.8,4.05,t);A.Lo+=.17*hold(3.3,3.5,3.8,4.05,t)},
 props(k){const m=[k.mat('#F6EBD2',{roughness:.5}),k.mat('#142008',{roughness:.5})],g=new THREE.SphereGeometry(1,14,10),n=46,S=Array.from({length:n},(_,i)=>{const s=k.M(g,m[i%3?0:1]);s.scale.set(.034,.056,.022);s.userData.from=V();return k.add(s)}),o=V(),nrm=V(),z=V(0,0,1),ax=V(),q=new THREE.Quaternion();
  return(t,[A])=>S.forEach((s,i)=>{const th=(R(i)-.5)*2.6,arc=.25+.44*R(i+50),tl=.45+1.0*R(i+20),f=s.userData.from;s.visible=true;
   if(t<2.32){A.surf(th,arc,.085,o);A.surf(th,arc,.185,nrm).sub(o).normalize();f.copy(o);const u=Math.max(0,tl-t); // lies flat on the cap once landed
    s.quaternion.setFromUnitVectors(z,nrm).multiply(q.setFromAxisAngle(z,i*2)).multiply(q.setFromAxisAngle(ax.set(1,.6,0).normalize(),u*8));
    s.position.copy(o);s.position.y+=u?4.2*u:.12*abs(sin((t-tl)*14))*Math.exp(-(t-tl)*9)}
   else{const u=t-2.32,d=R(i+80),side=f.x<0?-1:1; // blown up and out to both sides, clear of the face
    s.position.set(f.x+side*((.3+1.6*R(i+5))*u+1.6*u*u),f.y+(2.8+2.6*d)*u-5.5*u*u,f.z+(1+1.6*R(i+6))*u);s.rotation.set(u*15+i,u*11,i);s.visible=u<1.6&&s.position.y>-1.6}})}};

/* ---------------- Sammy ---------------- */
M.flip={who:'sammy',L:4,view:{w:4.7,h:4.7,y:2},script(t,A,B){A.x=AWAY;B.yaw=0;if(t<.6)B.shut=0; // no blink on the first take-off
  hop(B,t-.05,.18);hop(B,t-.62,.4);
  const t0=1.4,h=1.35,T=2*Math.sqrt(2*h/13);hop(B,t-t0,h);const u=cl((t-t0-.24)/T);B.sq*=1-.12*hold(t0-.02,t0+.12,t0+.14,t0+.26,t);B.roll=-TAU*ss(.06,.94,u);
  const air=hold(t0+.22,t0+.34,t0+T+.1,t0+T+.24,t);B.Lu+=.5*air;B.Ru+=.5*air;B.wide+=hold(1.45,1.6,1.7,1.8,t);B.happy+=air>.5?1:0;B.open+=.9*air;
  for(const o of[.29,.86]){const v=hold(o,o+.1,o+.25,o+.4,t);B.Lu+=.3*v;B.Ru+=.3*v;B.open+=.5*v}
  const e=t0+.24+T,x=t-e;if(x>0){B.sq*=1-.16*Math.exp(-5*x)*sin(17*x)}
  const f=hold(e+.3,e+.5,3.55,3.9,t);B.Lu+=.62*f;B.Ru+=.62*f;B.Lo+=.1*f;B.Ro+=.1*f;B.open+=f;B.happy+=f>.5?1:0;B.lean+=.05*sin((t-e)*9)*f}};

M.sip={who:'sammy',L:4.8,view:{w:3.7,h:3.7,y:1.12},cup:t=>[1-hold(2.8,3.0,4.33,4.6,t),1-hold(2.96,3.2,4.15,4.42,t)], // how far the cup is in: across, and down. It slides out low, then lifts, so it stays off the face
 script(t,A,B){A.x=AWAY;B.yaw=0;
  const[s,d]=M.sip.cup(t),g=hold(.35,.55,2.5,2.65,t); // g: gulping
  B.g=1;B.gx=lerp(1.02,.25,s);B.gy=lerp(1.12,.37,d);B.gz=lerp(.85,1.3,s);B.gl=s;B.glx=-.29;B.gly=.37;B.glz=1.3;
  const p=sin(t*TAU*2.2)*g;B.sq*=1+.022*p-.07*ss(.5,2.5,t)*(1-ss(2.8,3.1,t));B.fp+=.03*hold(2.5,2.62,2.95,3.1,t);if(t>4)B.shut=0;B.shut=Math.max(B.shut,.5*g);
  {const q=hold(.06,.12,2.76,2.82,t);B.open+=.3*q;B.oh+=q}B.wide+=.9*hold(2.5,2.6,2.75,2.95,t);B.open+=1.0*hold(2.95,3.1,3.7,4,t);B.happy+=hold(3.0,3.01,4.05,4.06,t);hop(B,t-2.8,.28);B.gy+=B.y*(1-d);B.Lu+=.55*hold(2.95,3.15,3.7,4.1,t);B.lean+=.04*sin(t*9)*hold(3.3,3.5,3.8,4.1,t)},
 props(k){const c=k.cup('#8DBB35','#FBF6E6');c.children[0].rotation.y=c.children[1].rotation.y=PI;c.children[2].material=k.mat('#ffffff',{transparent:true,opacity:.3,roughness:.08,clearcoat:1,side:2,depthWrite:false}); // k.mat: no dark specks along the rim
  return(t,[,B])=>{const h=B.hand[1],[s,d]=M.sip.cup(t),a=1.14*s;c.fill(t<4.2?1-.96*ss(.5,2.5,t):.04+.96*ss(4.2,4.7,t));
   c.position.set(h.x-.3*sin(a),h.y-lerp(.25,.35,d),h.z+.3*cos(a));c.scale.setScalar(lerp(1,.86,s));c.rotation.z=lerp(-.12+.1*sin(t*9),.05,s);
   B.arms.forEach(g=>{const p=g.attributes.position,n=18;for(let j=0;j<2;j++){let x=0,y=0,z=0;for(let i=0;i<n;i++){const o=j*n+i;x+=p.getX(o)/n;y+=p.getY(o)/n;z+=p.getZ(o)/n}for(let i=0;i<n;i++){const o=j*n+i;p.setXYZ(o,lerp(x,p.getX(o),.5+.3*j),lerp(y,p.getY(o),.5+.3*j),lerp(z,p.getZ(o),.5+.3*j))}}})}}}; // narrow the arm roots so they stay inside the body

M.nap={who:'sammy',L:5.6,view:{w:3.9,h:3.9,y:1.3},script(t,A,B){A.x=AWAY;B.yaw=0;const wk=hold(4.05,4.12,4.75,5.1,t),br=sin(t/1.4*TAU-PI/2),z=1-wk;
  B.shut=z;B.sq*=1+(.055*br-.05)*z;B.lean+=.07*z;B.nod+=.05*z;B.fp-=.05*z;B.Lu-=.1*z;B.Ru-=.1*z;B.open+=(.2+.12*br)*z*0;
  hop(B,t-3.86,.16);B.wide+=wk;B.fy+=.7*sin((t-4.12)*9)*hold(4.15,4.25,4.6,4.8,t);B.open+=.6*hold(4.05,4.1,4.3,4.5,t);B.oh+=wk;B.Lu+=.5*hold(4.05,4.12,4.3,4.6,t);B.Ru+=.5*hold(4.05,4.12,4.3,4.6,t)},
 props(k){const T=THREE,b=k.M(new T.SphereGeometry(1,32,22),k.mat('#A9DDF2',{transparent:true,opacity:.72,roughness:.05,clearcoat:1}),false);k.add(b);
  const sh=new T.Shape([[-.5,.62],[.5,.62],[.5,.4],[-.17,-.4],[.5,-.4],[.5,-.62],[-.5,-.62],[-.5,-.4],[.17,.4],[-.5,.4]].map(p=>new T.Vector2(...p))),zg=new T.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4}),zm=k.mat('#142008',{roughness:.35}),Z=[0,1,2].map(()=>k.add(k.M(zg,zm))),o=V(),pop=k.drops(8,'#A9DDF2',.05);
  return(t,[,B])=>{B.mouth.userData.t.visible=false; // the gasp is too small for a tongue
   B.surf(B.p.yaw*0+.14,B.q.arcAt(B.faceY)+.1,.0,o);const br=sin(t/1.4*TAU-PI/2),r=(.07+.24*ss(0,4,t))*(1+.3*br);b.visible=t<4.05&&t>.1;b.scale.setScalar(Math.max(.001,r*ss(.1,.5,t)));b.position.set(o.x+r*.8,o.y-r*.25,o.z+r*.75);
   pop.forEach((s,i)=>{const u=(t-4.05)/.35,a=i/8*TAU;s.visible=u>0&&u<1;const f=cos(a-2.5)>.3?3.5:1; // drops heading for the face vanish first
     s.position.set(o.x+.2+cos(a)*(.25+.35*u),o.y-.05+sin(a)*(.25+.35*u),o.z+.35);s.scale.setScalar(s.userData.r*(1-cl(u*f))+.0001)});
   Z.forEach((z,i)=>{const u=(t-.3-i*.72)/2.2,q=cl(u);z.visible=u>0&&u<1&&t<4.05;z.position.set(0.7+.85*q+.06*sin(u*7),1.5+1.2*q,.5);z.rotation.z=-.1+.14*sin(u*6);z.scale.setScalar((.12+.18*q)*ss(0,.15,u)*(1-ss(.8,1,u))+.0001)})}}};

/* ---------------- together ---------------- */
M.highfive={who:'both',L:4.4,whisk:false,view:{w:5.8,h:5.8,y:2,x:.06},script(t,A,B){A.x=-1.35;B.x=1.4;A.yaw=.25;B.yaw=-.25;A.Ru=-.1;A.Ro=.2;
  const X=.02,Y=2.02,up=hold(.2,.45,2.35,2.6,t);A.g=up;A.gx=X-.1;A.gy=Y;A.gz=.35;A.fy+=.26*up;B.fy-=.5*hold(.1,.4,2.3,2.7,t);B.fp+=.1*hold(.3,.5,1.3,1.6,t);
  const T1=2*Math.sqrt(2*.42/13);hop(B,t-.42,.42);const r1=hold(.62,.78,1.0,1.2,t);B.Lu+=.6*r1;B.Lo+=.1*r1; // first try: too low
  const mid=hold(1.25,1.4,1.55,1.72,t);A.fp-=.1*mid;A.happy+=0;B.fy+=.0;B.wide+=.6*mid;
  const h=1.25,t0=1.58,T=2*Math.sqrt(2*h/13);hop(B,t-t0,h);const pk=t0+.24+T/2;B.sq*=1-.1*hold(t0,t0+.13,t0+.15,t0+.25,t);B.x-=.04*hold(t0+.2,pk,pk+.05,t0+.24+T,t);
  const wd=hold(t0+.2,t0+.36,pk-.12,pk+.05,t);B.Lu+=.32*wd;B.x+=.22*hold(t0+.05,t0+.34,pk-.17,pk,t); // wind up, then slap exactly at the top
  const r2=hold(pk-.15,pk-.03,pk+.08,pk+.4,t);B.gl=r2;B.glx=X+.12;B.gly=Y;B.glz=.35;B.open+=.8*hold(t0+.2,t0+.3,pk+.7,pk+1,t);
  const x=t-pk;if(x>0){A.lean-=.13*Math.exp(-4*x)*sin(12*x);A.sq*=1-.07*Math.exp(-5*x)*sin(16*x)}
  const f=hold(pk+.1,pk+.2,3.75,4.1,t);A.happy+=f>.5?1:0;B.happy+=f>.5?1:0;A.open+=.9*f;B.open+=.9*hold(2.9,3,3.7,4,t);const c=hold(2.75,2.95,3.6,4,t);hop(A,t-2.75,.28);hop(B,t-2.9,.28);A.Lu+=.5*c;A.Ru+=.6*c;B.Lu+=.55*c;B.Ru+=.55*c},
 props(k){const pk=1.58+.24+Math.sqrt(2*1.25/13),m=k.mat('#FBFCF4',{roughness:.4}),G=[56,79,102,125,147,254,281].map(d=>d/180*PI),S=G.map(()=>k.add(k.M(new THREE.CapsuleGeometry(.05,.24,6,12),m,false))); // fanned so no line crosses a character
  return t=>S.forEach((s,i)=>{const u=(t-pk)/.42,a=G[i],e=1-(1-cl(u))**3;s.visible=u>0&&u<1;s.position.set(.03+cos(a)*(.32+.55*e),2.05+sin(a)*(.32+.55*e),.6);s.rotation.z=a-PI/2;s.scale.set(1-.6*cl(u),Math.max(.05,1.2*sin(PI*cl(u)**.7)),1-.6*cl(u))})}};

M.stack={who:'both',L:5.6,view:{w:6.3,h:6.3,y:2.45,x:.1},script(t,A,B){A.yaw=.05;B.yaw=-.05;
  const u1=cl((t-.55)/.72),u2=cl((t-4.1)/.7),on=t>=1.27&&t<4.1,side=1.72;A.x=lerp(-.95,0,ss(.7,1.22,t)*(1-ss(4.08,4.66,t)));
  const x=t-1.27,im=x>0?Math.exp(-3.6*x):0,ring=f=>x<=0?0:x<.1?sin(x/.1*PI/2):cos(f*(x-.1)),load=x>0?sin(cl(x/.1)*PI/2)*(1-ss(3.96,4.1,t)):0,wob=hold(1.35,1.9,3.5,4.0,t),w=sin((t-1.3)*5.2)*wob;
  A.sq*=1-.2*im*ring(13)-.05*load-.1*hold(3.85,4,4.06,4.14,t);A.lean+=.085*w;A.bend+=.05*w;
  const SA=shape(A.t),H=SA.H*A.sq,top=H-.03*(1-A.sq)+.03,tx=A.x+sin(A.lean+A.bend*.5)*H;
  let k=ss(.12,1,t<1.27?u1:1-u2); // up first, then across, so they clear each other
  const gx=lerp(side,tx,k);B.x=gx;B.fl=top*(on?1:0);
  if(!on){const u=t<1.27?u1:u2,peak=3.05,a=t<1.27?0:top,b=t<1.27?top:0;if(u>0&&u<1){const c=Math.max(a,b)+.55;const p=t<1.27?u:1-u,H0=Math.min(a,b),H1=Math.max(a,b),m=.7;B.y+=p<m?H0+(c-H0)*(1-(1-p/m)**2):c-(c-H1)*((p-m)/(1-m))**2;B.sq*=1+.08*sin(PI*u)}}
  B.sq*=1-.24*hold(.2,.48,.5,.6,t)-.16*im*ring(14)-.14*hold(3.85,4.02,4.06,4.14,t);const y=t-4.8;if(y>0)B.sq*=1-.24*Math.exp(-6*y)*sin(16*y);
  if(on)B.lean+=-.1*w+.06*sin((t-1.3)*5.2-.6)*wob;
  const ar=hold(.55,.75,4.6,4.95,t);B.Lu+=(.38+.16*w)*ar;B.Ru+=(.38-.16*w)*ar;B.Lo+=.12*ar;B.Ro+=.12*ar;A.Lu+=(.3-.14*w)*wob;A.Lo+=.14*wob;A.Ru+=.1*wob*w;
  A.fp+=.03*hold(1.5,1.7,2.3,2.6,t);A.fy+=.3*hold(.2,.4,.8,1,t);A.wide+=hold(1.27,1.32,1.9,2.1,t);A.open+=.6*hold(1.27,1.32,1.8,2,t);A.oh+=1;A.shut=Math.max(A.shut,hold(1.27,1.29,1.36,1.42,t));
  B.happy+=hold(2.3,2.31,3.7,3.71,t);B.open+=.9*hold(.6,.75,3.75,4,t);A.happy+=hold(2.9,2.91,3.7,3.71,t)}};

M.dance={who:'both',L:4,view:{w:5.8,h:5.8,y:1.5,x:.08},split:t=>.03*sin(t*PI),script(t,A,B){const b=.5;A.x=-1.18;B.x=1.25;A.yaw=B.yaw=0;
  [[A,1],[B,-1]].forEach(([p,d],i)=>{const g=1-hold(2.85,3,3.85,4,t),w=sin(t*PI/ (2*b)*2/2)*1; // one sway every two beats
   const s=sin(t*TAU/(2*b)),bob=beat(t+b/2,b);p.sq*=1-.085*(1-bob)+.04*bob;p.lean+=.13*s*g;p.bend-=.07*s*g;p.x+=.1*s*g;p.y+=.07*bob*g;
   p.Lu+=(.34+.34*s)*g;p.Ru+=(i?.34:.22)*(1-s)*g;p.Lo+=.06;p.Ro+=.04;p.fy+=.3*s*g;
   const z=ss(2.95,3.6,t);p.spin=d*TAU*z;p.y+=.34*sin(PI*cl((t-2.95)/.62));const k=hold(2.95,3.1,3.7,3.95,t);p.Lu+=.35*k;p.Ru+=.3*k;p.Lo+=(i?.05:.14)*k;p.Ro+=(i?.03:.1)*k;if(!i)p.Ro+=.05*(1-s)*g;
   // hands trail behind a fast turn: aim them ahead by the same angle so they stay at the sides
   const v=cl((t-2.95)/.65),dl=d*TAU*6*v*(1-v)/.65*.036,rs=shape(p.t).R-.1,sx=rs*sin(1.32),sz=rs*cos(1.32);
   for(const[a,e]of[['L',-1],['R',1]]){const x=e*(sx+p[a+'o']),z=sz+p[a+'f'];p[a+'o']=e*(x*cos(dl)+z*sin(dl))-sx;p[a+'f']=z*cos(dl)-x*sin(dl)-sz}
   p.open+=.75*hold(1.9,2.0,3.85,3.98,t);p.happy+=hold(2,2.01,3.9,3.91,t)})}};

M.cheers={who:'both',L:4,whisk:false,view:{w:5.6,h:5.6,y:1.45,x:.08},script(t,A,B){A.x=-1.3;B.x=1.36;A.yaw=.18;B.yaw=-.18;const c=hold(.75,1.0,1.12,1.45,t),w=hold(.2,.5,.6,.95,t),sx=hold(1.86,2.1,2.8,3.02,t),sy=hold(1.7,1.9,2.98,3.15,t),s=hold(1.75,2.05,2.85,3.1,t); // sips: the cup drops first, then slides in, so it never crosses an eye
  A.g=1;A.gx=lerp(lerp(-.46,-.52,w),-.24,c);A.gy=1.12+.5*c-.08*w;A.gz=.62;B.gl=1;B.glx=lerp(lerp(.33,.42,w),.24,c);B.gly=.98+.64*c-.08*w;B.glz=.75;
  const mv=4*sx*(1-sx);A.gx=lerp(A.gx,-1.24,sx);A.gy=lerp(A.gy,.94,sy)-.16*mv;A.gz=lerp(A.gz,.72,sy);B.glx=lerp(B.glx,1.3,sx);B.gly=lerp(B.gly,.38,sy);B.glz=lerp(B.glz,1.2,sy);B.fp+=.05*mv;
  A.lean+=-.05*w+.09*c;B.lean+=.05*w-.09*c;hop(B,t-.62,.3);A.fy+=.2*(1-s);B.fy-=.28*(1-s);const x=t-1.05;if(x>0){const e=Math.exp(-5*x)*sin(15*x);A.sq*=1-.06*e;B.sq*=1-.06*e}
  A.happy+=hold(1,1.01,1.6,1.61,t);B.happy+=hold(1,1.01,1.6,1.61,t);A.open+=.9*hold(.7,.85,1.5,1.75,t);B.open+=.9*hold(.7,.85,1.5,1.75,t);
  const g=sin(t*TAU*2.4)*hold(2,2.1,2.75,2.85,t);A.sq*=1+.015*g;B.sq*=1+.02*g;A.shut=Math.max(A.shut,.5*s);B.shut=Math.max(B.shut,.5*s);A.yaw-=.15*s;B.yaw+=.15*s;
  const f=hold(3.05,3.2,3.6,3.85,t);A.happy+=f>.5?1:0;B.happy+=f>.5?1:0;A.open+=.8*f;B.open+=.8*f;A.Lu+=.45*f;B.Ru+=.5*f},
 props(k){const a=k.cup('#8DBB35','#FBF6E6'),b=k.cup('#B98254','#A80F35'),da=k.drops(9,'#8DBB35',.045),db=k.drops(9,'#B98254',.045);
  return(t,[A,B])=>{const c=hold(.8,1.0,1.1,1.4,t),lv=t<3?1-.4*ss(2.05,2.8,t):.6+.4*ss(3.2,3.9,t);a.fill(lv);b.fill(lv);const s=hold(1.75,2.05,2.85,3.1,t);holdCup(a,A.hand[1],-.24*c);holdCup(b,B.hand[0],.24*c);a.scale.setScalar(1-.14*s);b.scale.setScalar(1-.14*s);
   [[da,1],[db,-1]].forEach(([D,d])=>D.forEach((p,i)=>{const u=t-1.03;p.visible=u>0&&u<.64;p.position.set(-d*.12+(R(i+40)-.5)*.2+d*(.3+1.2*R(i+(d>0?0:30)))*u*1.35*(i%3?1:-1),1.84+(1.5+2*R(i+11))*u-6*u*u,.8+.4*R(i+2)*u);p.scale.setScalar(p.userData.r*ss(0,.09,u)*(1-ss(.38,.62,u))+.0001)}))}}};

M.peekaboo={who:'both',L:6,view:{w:5.5,h:5.5,y:1.8,x:.15},script(t,A,B){A.x=0;A.z=.45;A.yaw=0;const pk=hold(2.35,2.65,3.1,3.35,t);B.z=-1.25;B.yaw=0;
  B.x=.0+1.42*pk;B.lean+=.12*pk;B.Ru+=.62*hold(2.5,2.7,3.05,3.25,t)+.12*sin(t*16)*hold(2.6,2.7,3.05,3.2,t);B.fy+=-.2*pk;B.open+=.8*pk;
  // looks the wrong way each time
  const l=hold(.4,.65,1.05,1.3,t),r=hold(1.3,1.55,1.95,2.2,t),l2=hold(2.45,2.65,3.2,3.4,t);A.fy+=-.75*l+.75*r-.8*l2;A.x-=.2*pk;A.yaw+=-.35*l+.35*r-.4*l2;A.lean+=-.06*l+.06*r-.05*l2;A.Lu+=.5*l;A.Lo+=.14*l;
  B.sq*=1+.03*sin(t*22)*hold(.7,.9,2,2.2,t); // giggling
  const j=t-3.75;B.y+=j>0&&j<1.1?2.7*4*(j/1.1)*(1-j/1.1):0;B.sq*=1-.25*hold(3.5,3.7,3.73,3.82,t)+.1*hold(3.75,3.85,4.1,4.4,t)-.2*hold(4.81,4.89,4.91,5.1,t);const up=hold(3.76,3.9,4.62,4.9,t);B.Lu+=.6*up;B.Ru+=.6*up;B.open+=up;B.happy+=up>.5?1:0;
  hop(A,t-3.9,.2);const s=hold(4.05,4.12,4.75,5,t);A.wide+=s;A.open+=.9*s;A.oh+=s;A.Lu+=.6*s;A.Lo+=.15*s;A.Ru+=.45*s;A.Ro+=.1*s;A.nod+=.0;
  const f=hold(5,5.1,5.6,5.8,t);A.happy+=f>.5?1:0;A.open+=.7*f},
 props(){let off=0;return(t,[A])=>{if(!off){off=1;A.whisk.traverse(m=>{m.castShadow=false})}}}}; // the whisk's shadow scribbled over Sammy's face

M.cherry={who:'both',L:4.4,view:{w:5.7,h:5.7,y:1.8,x:.05},script(t,A,B){A.x=-1.45;A.yaw=.1;B.yaw=-.05;const run=ss(.55,1.2,t)*(1-ss(3.75,4.3,t));B.x=lerp(1.55,1.0,run);
  const look=hold(.25,.5,1.3,1.5,t);[A,B].forEach(p=>{p.fp+=.07*look;p.nod-=.07*look;p.open+=.5*look;p.oh+=look;p.wide+=.7*look});A.fy+=.4*look;B.fy-=.3*look;B.Lu+=.5*look;B.Ru+=.5*look;B.y+=.07*abs(sin(t*18))*hold(.55,.62,1.1,1.2,t);
  const x=t-1.42;if(x>0){B.sq*=1-.3*Math.exp(-4.5*x)*sin(15*x)}B.shut=Math.max(B.shut,hold(1.4,1.42,1.55,1.65,t));
  const f=hold(1.75,1.95,3,3.2,t);B.happy+=f>.5?1:0;B.open+=.95*f;B.lean+=.09*sin((t-1.8)*TAU/.62)*f;B.Lu+=(.4+.1*sin(t*20))*f;B.Ru+=(.4-.1*sin(t*20))*f;
  A.fy+=.35*hold(1.5,1.7,3.1,3.5,t);A.happy+=f>.5?1:0;A.open+=.8*f;hop(A,t-1.75,.22);hop(A,t-2.5,.22);A.Lu+=.45*f;A.Lo+=.1*f;A.Ru+=.2*f;
  B.sq*=1-.2*hold(3.1,3.28,3.3,3.4,t)+.12*hold(3.3,3.4,3.45,3.7,t);const g=hold(3.3,3.45,3.8,4.1,t);B.fp+=.08*g;A.fp+=.08*g;B.nod-=.05*g;A.nod-=.05*g},
 props(k){const c=k.cherry(),o=V();return(t,[,B])=>{B.warp(0,B.H,0,o);const y0=o.y+.13;c.visible=t>.35&&t<4.25;let y=y0,x=o.x,a=-B.p.lean*.0;
   if(t<1.42){const u=1.42-t;y=y0+1.2*u+5*u*u;a=u*2.2;x=1.02}else if(t<3.36){const u=t-1.42;y=y0+.34*abs(sin(u*8.5))*Math.exp(-u*4.2);a=-(B.p.lean+B.bnd[0])*1.2}else{const u=t-3.36;y=y0+7.5*u-1*u*u;a=-u*5}
   c.position.set(x,y,0);c.rotation.z=a;c.scale.setScalar(1.15)}}};

M.swap={who:'both',L:5,view:{w:5.3,h:5.3,y:1.4},track:1,script(t,A,B,C){if(t<2.5){C.swap.f(t-.05,A,B,0,0,0)}else{C.swap.f(t-2.55,A,B,1,0,0)}
  const G=.78,ra=shape(A.t).R,rb=shape(B.t).R,w=ra*2+rb*2+G;A.x+=-w/2+ra;B.x+=w/2-rb}};

window.MOVES=M;
window.mountMove=(name,canvas,px)=>{const m=M[name];let up=null;
  const api=Sames.mount(canvas,{manual:true,pixelRatio:1,loop:m.L,script:m.script,whisk:m.whisk!==false,placeX:()=>0,blinks:[[m.L*.03,m.L*.93],[m.L*.06,m.L*.9]],view:{tilt:.1,...m.view},frame:(t,d)=>up&&up(t,d)});
  if(m.props)up=m.props(kit(api));api.draw();return api};
})();
