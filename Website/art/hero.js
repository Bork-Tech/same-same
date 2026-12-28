/* Same Same hero: two identical tumblers, two different pours. Plain WebGL1, no libraries.
   Load brand/wordmark.js first.

   const h = Hero.mount(canvas, {split:.36, second:'#FF9DBB', flavor:'#A80F35', tea:'#95592C', layout:{top,wordH}})
   h.setSplit(x)                  0..1, call it as often as you like
   h.setFlavor({second, flavor, tea, foam})  blends the right glass over 600ms. All hex colours.
                                  flavor = the layer at the bottom, foam = a cold foam cap; leave either out for none.
                                  tea = the tea itself, matcha green when left out. Any mix of the three works.
                                  mount with none of the four gives the cherry hojicha.
   h.setLayout({top, wordH, bottom, gutter})   CSS px; anything left out uses a default
   h.getLayout()                  -> {top, wordH, gutter, glasses:[{x,top,bottom,width}]} in CSS px
   h.destroy()
   Hero.still({flavor:'cherry', foam:'#hex' (optional), seed, width, height}) -> canvas with a transparent background
   mount and still return null when WebGL is missing. */
(()=>{
const MATCHA='#9CC93F', INK='#142008', TEA='#6F9A22', ROAST='#95592C', FOAM='#F3EADB';
const FLAVORS={
  classic:{flavor:null,seed:3.1},
  cherry:{flavor:'#A80F35',tea:ROAST,seed:7.7},
  sesame:{flavor:null,foam:FOAM,seed:31.3},
  ube:{flavor:'#7B4FD6',seed:12.4},
  mango:{flavor:'#F28A00',seed:21.9}
};
const TILT=.2, WALL=.095; // camera tilt in radians, glass wall thickness in radii

const VERT='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG=`
precision highp float;
uniform vec2 uRes;            // CSS px
uniform float uDpr,uSplit,uTime,uAA,uStill,uHt;
uniform vec3 uColA,uColB,uInk;
uniform vec4 uG0,uG1;         // centre x, base y, radius (CSS px), seed
uniform vec3 uTea0,uTea1;
uniform vec4 uFl0,uFl1;       // flavour rgb, amount
uniform vec4 uFo0,uFo1;       // foam rgb, amount
uniform vec4 uStir0,uStir1;   // x, y in glass units, push x, twist
uniform vec4 uWord;           // y top, height of the word texture band (CSS px)
uniform sampler2D uTex;
uniform vec3 uIP[6];
uniform mat3 uIR[6];

const float CA=${Math.cos(TILT).toFixed(5)},SA=${Math.sin(TILT).toFixed(5)};
const float RI=${(1-WALL).toFixed(4)},BASE=.24,N=1.5;
const vec3 ICE=vec3(.325,.30,.325);
const float IR=.085;

vec4 G,Fl,Fo,St; vec3 Tea,Field; vec3 IP[3]; mat3 IM[3]; float LV;

float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float gn(vec3 p){
  vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
                 mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
             mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
                 mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);
}

// ---------- flat world behind the glass
float shadowOf(vec2 P,vec4 g){
  vec2 s=vec2(P.x-g.x,g.y-P.y)/g.z;
  if(s.x<-1.9||s.x>4.2||s.y>1.1||s.y<-1.1)return 0.;
  vec2 q=vec2(s.x,s.y/SA);                       // onto the ground plane
  vec2 dir=vec2(.955,-.296);
  float along=clamp(dot(q,dir),0.,2.7);
  float d=length(q-dir*along)-1.;
  float soft=.10+along*.42;
  float fall=(1.-smoothstep(-soft,soft,d))*(1.-smoothstep(.1,2.7,along))*.62;
  float light=exp(-pow(dot(q,vec2(.296,.955))*2.6,2.))*smoothstep(1.1,1.6,dot(q,dir))*(1.-smoothstep(1.7,3.,dot(q,dir)));
  fall*=1.-.3*light;                            // light gathered by the glass
  float dc=length(q)-1.;
  float contact=exp(-max(dc,0.)*4.2)*.62;
  return 1.-(1.-fall)*(1.-contact);
}
vec3 deepen(vec3 c,float k){return pow(c,vec3(1.+.95*k))*(1.-.16*k);}
float inkAt(vec2 P){
  float v=(P.y-uWord.x)/uWord.y;
  if(v<0.||v>1.)return 0.;
  return texture2D(uTex,vec2(P.x/uRes.x,v)).a;
}
vec3 fieldAt(float x){return mix(uColA,uColB,clamp((x-uSplit*uRes.x)*uDpr+.5,0.,1.));}
vec3 flatWorld(vec2 P){
  vec3 c=fieldAt(P.x);
  float k=1.-(1.-shadowOf(P,uG0))*(1.-shadowOf(P,uG1));
  if(k>.001)c=deepen(c,k)+(hash(vec3(P*7.,1.))-.5)/255.;
  return mix(c,uInk,inkAt(P));
}

// ---------- studio
float bar(float a,float y,float c,float w,float lo,float hi,float s){
  vec2 q=abs(vec2(a-c,(y-(lo+hi)*.5)*1.7))-vec2(w,(hi-lo)*.85)+.09;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.09;
  return 1.-smoothstep(-s,s,d);
}
vec3 studio(vec3 p,vec3 r){
  float a=atan(r.x,r.z),y=(p.y+r.y*.8)/uHt;
  float key=bar(a,y,-1.40,.20,.10,.93,.075)*(.45+.55*smoothstep(-1.12,-1.62,a))*(.55+.45*smoothstep(.0,.8,y));
  float rimL=bar(a,y,1.80,.05,.16,.9,.05)*(.5+.5*smoothstep(.1,.8,y));
  float fill=bar(a,y,1.15,.3,.2,1.1,.3)*.16;
  float top=smoothstep(.55,.9,r.y)*1.1;
  return Field*.8+vec3(1.,.995,.97)*(key*6.2+rimL*6.+fill*3.+top*2.5);
}
float fres(float c){float x=1.-clamp(c,0.,1.);float x2=x*x;return .04+.96*x2*x2*x;}

// ---------- the pour
const float DOME=.17;                               // how far the foam mounds up
float foamDeep(){return Fo.w*.72;}
vec3 pour(vec3 p,float shade){
  float h=(p.y-BASE)/(LV-foamDeep()*.55-BASE);      // under foam the tea sits lower
  float t=uTime,sd=G.w;
  // stir: a twist round the axis plus a local push under the pointer
  float tw=St.w*(.35+.65*h);
  float g=exp(-(pow(p.x-St.x,2.)+pow(p.y-St.y,2.))*1.6);
  p.y+=g*St.z*.10*sin(p.x*3.+p.y*2.);
  tw+=g*St.z*.45;
  float c=cos(tw),s=sin(tw);p.xz=mat2(c,-s,s,c)*p.xz;
  vec3 q=vec3(p.x,p.y*.80+t*.035,p.z)*1.05+vec3(sd*1.7,sd*.9,sd*2.3);
  vec3 w=vec3(gn(q+vec3(0,0,t*.03)),gn(q*1.1+vec3(17.3,4.1,-t*.025)),gn(q+vec3(-9.2,t*.03,21.7)));
  vec3 q2=q+w*vec3(1.05,.75,1.05);
  vec3 w2=vec3(gn(q2*2.+vec3(5.1,t*.04,8.2)),gn(q2*2.+vec3(-3.4,2.2,t*.04)),0.);
  vec3 q3=q2+vec3(w2.x,w2.y*.8,-w2.x)*.62;
  float v2=w2.x;
  float v=gn(q3*1.6)+.34*gn(q3*3.4+3.7);
  // slow plumes: broad, round-headed, narrower at the neck
  float plume=gn(vec3(q2.x*2.1,q2.y*.55-t*.01,q2.z*2.1)+31.);
  float low=gn(vec3(q.x*1.3,q.y*.5,q.z*1.3)+w*.5+77.);
  float x=(h-.47)*3.3+v*1.05+plume*1.75*smoothstep(.0,.35,h);
  // thin streamers sinking out of the plumes, curling as they go
  vec2 sw=vec2(gn(vec3(q.x*1.1,q.y*1.9,q.z*1.1)+w*.6+11.),gn(vec3(q.x*1.1,q.y*1.9,q.z*1.1)+w*.6+41.));
  float st=gn(vec3(p.x*2.5+sw.x*2.1,sd*3.+t*.03+h*.5,p.z*2.5+sw.y*2.1));
  float st2=gn(vec3(p.x*5.2+sw.y*3.4,sd*5.-t*.03+h*.8,p.z*5.2-sw.x*3.4));
  float sink=clamp((.66-h)/.58,0.,1.);               // 0 at the front, 1 near the bottom
  float wisp=(smoothstep(-.05,.45,st-.22*sink)*.80+smoothstep(.0,.42,st2-.16*sink)*.55)*pow(1.-sink,.8);
  float m=smoothstep(-.62,.78,x);
  float veil=smoothstep(-1.5,.1,x)*.22;
  float lam=.5+.5*sin((v*1.1+h*.7+w2.y*.5)*17.);   // folded sheets
  float body=m*m*(3.-2.*m);
  vec3 milk=vec3(.985,.965,.905);
  vec3 pale=mix(milk,Tea*1.28+.05,.50);
  vec3 deep=Tea*(.90+.10*v2);
  float k=clamp(1.-(1.-body)*(1.-clamp(wisp,0.,.85))+veil+(lam-.5)*.26*body*(1.-body)*4.-.13*smoothstep(.62,1.,lam)*body*(1.-smoothstep(.55,.95,h)),0.,1.);
  vec3 col=k<.45?mix(milk,pale,k/.45):mix(pale,deep,(k-.45)/.55);
  // flavour settles at the bottom, and smokes up into the milk
  if(Fl.w>.001){
    float f=(.23-h)*5.6+low*1.5+v*.35;
    float fm=smoothstep(-.95,.75,f);
    vec3 fp=mix(milk,Fl.rgb,.50);
    vec3 fc=fm<.5?mix(milk,fp,fm*2.):mix(fp,Fl.rgb*(.95+.07*v),fm*2.-1.);
    col=mix(col,fc,fm*Fl.w*(1.-.82*smoothstep(.25,.6,k)));
  }
  return pow(max(col,0.),vec3(1.+(1.-shade)*.95))*mix(.80,1.03,shade);
}
// ---------- cold foam
float specks(vec3 p){                               // sesame, ground fine: a few flecks, no two the same
  float m=0.;
  for(int i=0;i<2;i++){
    float g=i==0?10.:19.;vec3 q=p*g+float(i)*7.3+G.w,c=floor(q),f=q-c-.5;
    vec3 r=h3(c);float z=hash(c+4.7);
    f-=r*.26;f.x*=1.+.5*r.y;
    float s=(i==0?.075:.12)*(.5+z);
    m=max(m,(1.-smoothstep(s*.55,s,length(f)))*step(i==0?.74:.70,hash(c+19.1))*(.35+.65*z));
  }
  return m;
}
vec3 foamTone(vec3 p,float shade,float bump){
  float fine=gn(p*vec3(27.,31.,27.)+G.w);           // microfoam: the faintest grain
  vec3 c=Fo.rgb*(1.02+.03*bump+.014*fine);
  c*=mix(vec3(.80,.745,.665),vec3(1.035),shade);    // shade in foam stays warm, light gets inside it
  return mix(c,c*vec3(.50,.43,.35),specks(p)*.55);
}
vec3 foamWall(vec3 p,vec3 under,float sh){
  vec3 w=vec3(p.x,p.y*.7-uTime*.012,p.z)+G.w;
  float a=gn(w*1.5),b=gn(w*vec3(3.3,2.2,3.3)+a*1.4+9.);
  float e=p.y-(LV-foamDeep())+a*.34+b*.16;          // above the wandering edge
  float st=gn(vec3(p.x*4.6+a*1.6,p.y*.7-uTime*.015,p.z*4.6)+G.w*3.);
  float drip=smoothstep(-.02,.42,st)*smoothstep(-.72,.0,e)*(1.-smoothstep(.0,.2,e));
  float body=smoothstep(-.17,.17,e+b*.08);
  float m=max(body,max(smoothstep(-.42,.08,e)*.34,drip*.72));
  // foam and tea meet in a creamy green, never in a line
  vec3 f=foamTone(p,sh,a*1.4+b);
  vec3 blend=mix(under,f*mix(vec3(1.),Tea*1.25+.18,.42*(1.-body)),m);
  return mix(under,blend,min(1.,Fo.w*1.6));
}
vec3 foamTop(vec3 p,vec3 under){
  // spooned on: a low mound with soft folds, lit from the upper left
  vec2 q=p.xz*1.05+G.w;vec2 w=vec2(gn(vec3(q,1.7)),gn(vec3(q,8.1)));
  vec3 u=vec3(q+w*1.5,G.w);float e=.09;
  float h0=gn(u),hx=gn(u+vec3(e,0,0))-h0,hz=gn(u+vec3(0,e,0))-h0;
  float r=length(p.xz)/RI;
  vec3 n=normalize(vec3(p.x*2.*DOME/(RI*RI)-hx/e*.20,1.,p.z*2.*DOME/(RI*RI)-hz/e*.20));
  float l=.22+.78*smoothstep(.36,.90,dot(n,normalize(vec3(-.62,.72,.30))));
  vec3 c=foamTone(vec3(p.x,LV,p.z),l,h0);
  c*=1.-vec3(.10,.13,.17)*smoothstep(.84,.97,r)*(1.-smoothstep(.975,1.,r)); // tucks in at the glass
  return mix(under,c,min(1.,Fo.w*1.6));
}
float iceSd(vec3 p,int i){
  vec3 q;
  if(i==0)q=IM[0]*(p-IP[0]);else if(i==1)q=IM[1]*(p-IP[1]);else q=IM[2]*(p-IP[2]);
  q=abs(q)-ICE+IR;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-IR;
}
float iceAll(vec3 p){return min(iceSd(p,0),min(iceSd(p,1),iceSd(p,2)));}

vec3 wallLiquid(vec3 p){
  vec3 n=vec3(p.x,0.,p.z)/RI;
  float sh=.5+.5*dot(n,normalize(vec3(-.62,.0,.78)));
  sh=smoothstep(.05,.95,sh);
  float up=(p.y-BASE)/(LV-BASE);
  sh*=.90+.10*smoothstep(0.,.35,up);
  vec3 c=pour(p,sh);
  if(p.y>LV-1.1){                                  // ice leaning on the wall
    float d=iceAll(p);
    float a=(1.-smoothstep(-.02,.15,d))*(1.-Fo.w);
    c=mix(c,mix(c,vec3(.95,.97,.86),.42),a);
    c+=.10*(1.-Fo.w)*exp(-pow((d-.045)*28.,2.))*sh;
  }
  if(Fo.w>.001)c=foamWall(p,c,sh);
  float men=LV-p.y;                                // bright meniscus, thin dark line below it
  c=mix(c,c*(1.18-.12*Fo.w)+.07,exp(-men*men*2600.));
  c*=1.-(.13-.08*Fo.w)*exp(-pow((men-.05)*32.,2.));
  return mix(c,Field*.9,.16*pow(1.-abs(n.z),3.));
}
vec3 topLiquid(vec3 p){
  float r=length(p.xz)/RI;
  float f=gn(vec3(p.xz*3.2,G.w+uTime*.05)),f2=gn(vec3(p.xz*11.,G.w*2.));
  vec3 c=mix(Tea*1.02,mix(Tea,vec3(.93,.95,.80),.26),clamp(.42+f*.9+f2*.35,0.,1.));
  c=mix(c,mix(Tea,vec3(.95,.96,.84),.45),smoothstep(.88,.98,r)*.8);       // foam at the wall
  float d=iceAll(p);
  c*=1.-.22*exp(-max(d,0.)*9.);
  c+=.16*exp(-pow((d-.02)*34.,2.));
  c*=.86+.16*smoothstep(.9,-.9,p.x);
  return Fo.w>.001?foamTop(p,c):c;
}

vec2 cyl(vec3 o,vec3 d,float r){
  float a=dot(d.xz,d.xz),b=dot(o.xz,d.xz),c=dot(o.xz,o.xz)-r*r,h=b*b-a*c;
  if(h<0.)return vec2(-1.);h=sqrt(h);return vec2(-b-h,-b+h)/a;
}
vec2 slab(vec3 o,vec3 d,vec3 b){
  vec3 m=1./d,n=m*o,k=abs(m)*b,a=-n-k,z=-n+k;
  float tn=max(max(a.x,a.y),a.z),tf=min(min(z.x,z.y),z.z);
  return tn>tf?vec2(-1.):vec2(tn,tf);
}
vec3 iceN(vec3 q){vec3 e=max(abs(q)-ICE+IR,0.0001);return normalize(sign(q)*e);}

// Traces one view ray. S: light gathered on the way, T: what is left of the backdrop, off: where it is seen.
void trace(vec2 s,out vec3 S,out vec3 T,out vec2 off){
  vec3 F=vec3(0.,-SA,-CA),U=vec3(0.,CA,-SA);
  vec3 o=vec3(s.x,0.,0.)+U*s.y-F*8.,d=F,p,n;
  S=vec3(0.);T=vec3(1.);off=vec2(0.);
  float H=uHt;int med=0;                            // 0 in the glass, 1 in the empty part
  vec2 e=cyl(o,d,1.);
  float tt=(H-o.y)/d.y;
  if(tt>e.x){
    p=o+d*tt;float r=length(p.xz);
    if(r<RI){med=1;o=p+d*.0005;}
    else{
      float x=(r-(1.+RI)*.5)/((1.-RI)*.5);          // rolled lip
            n=normalize(vec3(p.x/r*x*1.1,sqrt(max(1.-x*x,0.))+.25,p.z/r*x*1.1));
      float f=fres(-dot(d,n));
      vec3 rr=reflect(d,n);
      S+=f*Field+vec3(.9)*pow(max(dot(rr,normalize(vec3(-.62,.62,.35))),0.),14.)+vec3(.5)*pow(max(dot(rr,normalize(vec3(.8,.5,-.1))),0.),18.)+.10;
      T*=.80*(1.-f);d=refract(d,n,1./N);o=p+d*.0005;
    }
  }else{
    p=o+d*e.x;n=vec3(p.x,0.,p.z);
    float heel=smoothstep(.13,0.,p.y),lip=smoothstep(H-.05,H,p.y);
    n=normalize(vec3(p.x,lip*.8-heel*.9,p.z));
    float f=fres(-dot(d,n));vec3 rr=reflect(d,n);
    S+=f*studio(p,rr)*(1.-heel*.6);
    S+=lip*.22*smoothstep(.3,-.9,p.x);
    T*=1.-f;d=refract(d,n,1./N);o=p+d*.0005;
  }
  float lit=1.;
  for(int i=0;i<11;i++){
    if(med==0){
      vec2 a=cyl(o,d,1.),b=cyl(o,d,RI);
      float t=a.y;int k=0;
      if(b.x>.0005&&o.y+d.y*b.x>BASE&&b.x<t){t=b.x;k=1;}
      if(d.y>0.){
        float f=(BASE-o.y)/d.y;vec3 q=o+d*f;
        if(f>0.&&f<t&&dot(q.xz,q.xz)<RI*RI){t=f;k=2;}
        f=(H-o.y)/d.y;if(f>0.&&f<t){t=f;k=4;}
      }else{
        float f=(0.-o.y)/d.y;if(f<t){t=f;k=3;}
      }
      p=o+d*t;
      T*=exp(-t*vec3(.085,.045,.095));
      if(k==1){
        if(p.y<LV){S+=T*wallLiquid(p);T=vec3(0.);return;}
        n=vec3(p.x,0.,p.z)/RI;
        float f=fres(-dot(d,n));
        S+=T*f*studio(p,reflect(d,n))*.55;T*=1.-f;
        vec3 r=refract(d,n,N);
        if(dot(r,r)<.5)r=reflect(d,n);else med=1;lit*=.9;
        d=r;
      }else if(k==2){
        float r2=length(p.xz);
        vec3 c=pour(vec3(p.x,BASE+.03,p.z),.62-.25*p.x);
        S+=T*c*(.93-.3*smoothstep(.55,.92,r2));T=vec3(0.);return;
      }else if(k==3){                              // the foot: mostly a mirror from inside
        n=normalize(vec3(p.x*.30,1.,p.z*.30));
        d=reflect(d,n);d.y=abs(d.y);T*=.93;lit=.55;
      }else{
        n=k==4?vec3(0.,1.,0.):vec3(p.x,0.,p.z);
        if(k==0&&p.y<.13)n=normalize(vec3(p.x,-.8*smoothstep(.15,0.,p.y),p.z));
        vec3 r=refract(d,-n,N);
        if(dot(r,r)<.5)d=reflect(d,-n);
        else{
          float f=fres(dot(r,n));
          S+=T*f*studio(p,reflect(d,-n))*.35*lit;T*=1.-f*.6*lit;d=r;break;
        }
      }
    }else{
      float t=cyl(o,d,RI).y;int k=0;
      if(d.y<0.){
        float f=(LV-o.y)/d.y,D=DOME*Fo.w/(RI*RI);
        if(D>.0001){
          float qa=D*dot(d.xz,d.xz),qb=.5*d.y+D*dot(o.xz,d.xz),qc=o.y-LV-D*(RI*RI-dot(o.xz,o.xz)),h=qb*qb-qa*qc;
          f=h<0.?1e4:qc/(-qb+sqrt(h));if(f<0.)f=1e4;
        }
        if(f<t){t=f;k=1;}
      }
      else{float f=(H-o.y)/d.y;if(f<t){t=f;k=2;}}
      vec3 iq=vec3(0.),id=vec3(0.);float ix=0.;mat3 im=IM[0];
      if(o.y<LV+1.15||d.y<0.){
        for(int j=0;j<3;j++){
          vec3 q=IM[j]*(o-IP[j]),dd=IM[j]*d;
          vec2 b=slab(q,dd,ICE);
          if(b.y>0.&&b.x<t&&b.x>-.02){
            float u=max(b.x,0.);float sd=1.;
            for(int m=0;m<9;m++){
              vec3 z=abs(q+dd*u)-ICE+IR;sd=length(max(z,0.))+min(max(z.x,max(z.y,z.z)),0.)-IR;
              u+=sd;if(sd<.002)break;
            }
            if(sd<.02&&u<t&&u<b.y&&u>.001){t=u;k=3;iq=q+dd*u;id=dd;im=IM[j];ix=float(j);}
          }
        }
      }
      p=o+d*t;
      if(k==1){float f=fres(-d.y)*.6;S+=T*mix(topLiquid(p),Field,f*(1.-.9*Fo.w));T=vec3(0.);return;}
      if(k==2){d=normalize(d);break;}
      if(k==3){
        vec3 ln=iceN(iq);
        ln=normalize(ln+.10*vec3(gn(iq*4.+ix*7.),gn(iq*4.+9.+ix),gn(iq*4.-5.)));
        float f=fres(-dot(id,ln));
        vec3 wn=ln*im;                             // transpose multiply
        vec3 rr=reflect(d,wn);
        float key=pow(max(dot(rr,normalize(vec3(-.75,.45,.48))),0.),30.)*.22+pow(max(dot(rr,normalize(vec3(-.75,.45,.48))),0.),5.)*.10;
        S+=T*(f*Field*.9+vec3(1.)*key);
        T*=1.-f;
        id=refract(id,ln,1./1.31);
        vec2 b=slab(iq,id,ICE);
        vec3 q=iq+id*b.y,mid=iq+id*b.y*.5;
        float ed=length(max(abs(iq)-ICE+IR*1.6,0.))/IR;
        float cloud=exp(-dot(mid,mid)*13.)*(.62+.9*gn(mid*9.+ix*3.))*b.y;
        float haze=clamp(cloud*.95+.07+.13*smoothstep(.75,1.6,ed),0.,.8);
        S+=T*vec3(.97,.99,.95)*haze;T*=(1.-haze)*vec3(.965,.985,.975);
        vec3 wp=q*im;
        // back in glass space
        vec3 c0=ix<.5?IP[0]:ix<1.5?IP[1]:IP[2];
        p=c0+wp;
        vec3 xn=-iceN(q);
        vec3 r=refract(id,xn,1.31);
        if(dot(r,r)<.5){r=reflect(id,xn);r=normalize(r+id*1.2);S+=T*.10;T*=.84;}
        d=normalize(r*im);
        float wet=smoothstep(LV+.02,LV-.10,p.y);
        if(wet>0.){S+=T*wet*(Tea*1.10+.13);T*=1.-wet;}
        if(wet>.99)return;
        o=p+d*.002;
        if(dot(o.xz,o.xz)>RI*RI*.998)o.xz*=RI*.998/length(o.xz);
        continue;
      }
      n=vec3(p.x,0.,p.z)/RI;
      float f=fres(dot(d,n));
      S+=T*f*studio(p,reflect(d,-n))*.6;T*=1.-f;
      d=refract(d,-n,1./N);med=0;
    }
    o=p+d*.0005;
  }
  float z=max(dot(d,F),.12);
  vec3 q=p+d*((3.5-dot(p,F))/z);
  off=vec2(q.x,dot(q,U))-s;
  float bend=1.-dot(d,F);
  T*=1.-.52*smoothstep(.03,.62,bend)*(.4+.6*lit);               // light bent far out finds the dark edge of the set
}

void main(){
  vec2 P=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  bool right=uStill<.5&&P.x>uSplit*uRes.x;
  if(right){G=uG1;Tea=uTea1;Fl=uFl1;Fo=uFo1;St=uStir1;Field=uColB;}
  else{G=uG0;Tea=uTea0;Fl=uFl0;Fo=uFo0;St=uStir0;Field=uColA;}
  vec2 s=vec2(P.x-G.x,G.y-P.y)/G.z;
  vec4 back;
  if(uStill>.5){
    float k=shadowOf(P,G)*.55*(1.-smoothstep(1.,1.085,abs(s.x)))*smoothstep(-.29,-.2,s.y);
    back=vec4(vec3(.08,.10,.03)*k,k);
  }else back=vec4(flatWorld(P),1.);
  float bow=sqrt(max(1.-s.x*s.x,0.))*SA,px=1./(G.z*uDpr);
  float sl=sqrt(1.+pow(SA*s.x/max(sqrt(max(1.-s.x*s.x,0.)),.05),2.));
  float dist=min(1.-abs(s.x),min(uHt*CA+bow-s.y,s.y+bow)/sl);
  float cov=clamp(dist/px+.5,0.,1.);
  if(cov<=0.){gl_FragColor=back;return;}
  if(right){for(int i=0;i<3;i++){IP[i]=uIP[i+3];IM[i]=uIR[i+3];}}
  else{for(int i=0;i<3;i++){IP[i]=uIP[i];IM[i]=uIR[i];}}
  LV=uHt*.665+Fo.w*.26;
  vec4 sum=vec4(0.);float cnt=0.;
  for(int i=0;i<4;i++){
    if(float(i)>=uAA)break;
    vec2 j=uAA<1.5?vec2(0.):uAA<2.5?(i==0?vec2(.25,.25):vec2(-.25)):
      i==0?vec2(-.125,-.375):i==1?vec2(.375,-.125):i==2?vec2(-.375,.125):vec2(.125,.375);
    vec2 u=s+j*px;
    u.x=clamp(u.x,-.9985,.9985);
    float bw=sqrt(1.-u.x*u.x)*SA;
    u.y=clamp(u.y,-bw+.002,uHt*CA+bw-.002);
    vec3 S,T;vec2 off;trace(u,S,T,off);
    if(uStill>.5){
      float a=1.-min(T.r,min(T.g,T.b));
      vec3 c=S+(1.-T)*vec3(0.)+vec3(.02,.03,.01)*a*step(.001,T.g);
      a=clamp(max(a,max(c.r,max(c.g,c.b))),0.,1.);
      sum+=vec4(min(c,1.),a);
    }else{
      vec3 c=S;
      if(T.g>.002){
        off=clamp(off,-3.,3.);
        vec2 A=P+j/uDpr,O=vec2(off.x,-off.y)*G.z;
        vec3 ink=vec3(inkAt(A+O*.965),inkAt(A+O),inkAt(A+O*1.035));
        vec3 bg=mix(uColA,uColB,vec3(step(uSplit*uRes.x,A.x+O.x)));
        float k=shadowOf(A+O,G);bg=deepen(bg,k);
        c+=T*mix(bg,uInk,ink);
      }
      sum+=vec4(min(c,1.)+(hash(vec3(P*9.,3.))-.5)/200.,1.);
    }
    cnt+=1.;
  }
  gl_FragColor=mix(back,sum/cnt,cov);
}`;

const hex=h=>{h=h.replace('#','');if(h.length==3)h=h.replace(/./g,'$&$&');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)};

function rng(seed){let a=Math.floor(seed*7919)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// three cubes per glass, jumbled a little differently for each seed
function makeIce(seed,ht){
  const r=rng(seed),L=ht*.665,a0=r()*6.28,out=[];
  for(let i=0;i<3;i++){
    const a=a0+i*2.094+(r()-.5)*.5,rad=.40+r()*.03;
    out.push({x:Math.cos(a)*rad,z:Math.sin(a)*rad,y:L+[.13,-.02,.24][i]+(r()-.5)*.08,rx:(r()-.5)*.9,ry:r()*6.28,rz:(r()-.5)*.9,ph:r()*6.28});
  }
  return out;
}
function iceUniforms(cubes,time,P,M,o,sink=0){      // sink: foam covers the ice
  cubes.forEach((c,i)=>{
    const k=(o+i)*3,j=(o+i)*9;
    P[k]=c.x;P[k+1]=c.y+Math.sin(time*.55+c.ph)*.014-sink*.62;P[k+2]=c.z;
    const x=c.rx+Math.sin(time*.4+c.ph)*.03,y=c.ry+Math.sin(time*.13+c.ph)*.06,z=c.rz+Math.cos(time*.35+c.ph)*.03;
    const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
    M.set([cy*cz,sx*sy*cz-cx*sz,cx*sy*cz+sx*sz, cy*sz,sx*sy*sz+cx*cz,cx*sy*sz-sx*cz, -sy,sx*cy,cx*cy],j);
  });
}

function build(canvas,alpha){
  const opt={alpha,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:alpha};
  let gl;try{gl=canvas.getContext('webgl',opt)||canvas.getContext('experimental-webgl',opt)}catch(e){}
  if(!gl)return null;
  const init=()=>{
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
    const v=sh(gl.VERTEX_SHADER,VERT),f=sh(gl.FRAGMENT_SHADER,FRAG);
    const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    const par=gl.getExtension('KHR_parallel_shader_compile');
    let state=0;                                    // 0 compiling, 1 ready, -1 failed
    // the first compile can take a moment on some drivers, so let it finish off the main thread
    R.ready=wait=>{
      if(state)return state>0;
      if(!wait&&par&&!gl.isContextLost()&&!gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR))return false;
      state=-1;
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(!gl.isContextLost())console.error(gl.getShaderInfoLog(f),gl.getProgramInfoLog(p));return false}
      setup(p);state=1;return true;
    };
  };
  const setup=p=>{
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    const loc={};R.u=n=>n in loc?loc[n]:loc[n]=gl.getUniformLocation(p,n);
  };
  const R={gl,init,ready:null,u:null,
    flat(a,b,x){                                    // plain fields until the shader is ready
      const w=canvas.width,h=canvas.height,m=Math.round(x*w);gl.enable(gl.SCISSOR_TEST);
      for(const[c,l,n]of[[a,0,m],[b,m,w-m]]){gl.scissor(l,0,n,h);gl.clearColor(...c,1);gl.clear(gl.COLOR_BUFFER_BIT)}
      gl.disable(gl.SCISSOR_TEST);
    },
    draw(s){
      const u=R.u,w=canvas.width,h=canvas.height;
      gl.viewport(0,0,w,h);
      gl.uniform2f(u('uRes'),w/s.dpr,h/s.dpr);
      gl.uniform1f(u('uDpr'),s.dpr);gl.uniform1f(u('uSplit'),s.split);gl.uniform1f(u('uTime'),s.time);
      gl.uniform1f(u('uAA'),s.aa);gl.uniform1f(u('uStill'),s.still?1:0);gl.uniform1f(u('uHt'),s.ht);
      gl.uniform3fv(u('uColA'),s.a);gl.uniform3fv(u('uColB'),s.b);gl.uniform3fv(u('uInk'),hex(INK));
      gl.uniform4fv(u('uG0'),s.g0);gl.uniform4fv(u('uG1'),s.g1);
      gl.uniform3fv(u('uTea0'),s.tea0);gl.uniform3fv(u('uTea1'),s.tea1);
      gl.uniform4fv(u('uFo0'),s.fo0);gl.uniform4fv(u('uFo1'),s.fo1);
      gl.uniform4fv(u('uFl0'),s.fl0);gl.uniform4fv(u('uFl1'),s.fl1);
      gl.uniform4fv(u('uStir0'),s.st0);gl.uniform4fv(u('uStir1'),s.st1);
      gl.uniform4fv(u('uWord'),s.word);
      gl.uniform3fv(u('uIP[0]'),s.ip);gl.uniformMatrix3fv(u('uIR[0]'),false,s.ir);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }};
  init();return R;
}

function mount(canvas,opts={}){
  const R=canvas&&build(canvas,false);if(!R)return null;
  const gl=R.gl,mqs=matchMedia('(prefers-reduced-motion: reduce)');
  let split=opts.split==null?.36:opts.split,layout={...opts.layout},W=1,H=1,level=0,still=mqs.matches,slow=false;
  let drawn=false,raf=0,visible=true,dead=false,lost=false,dirty=true,texKey='',time=opts.time==null?14:opts.time,last=0,settle=0,fine=true;
  const seeds=opts.seeds||[3.1,7.7];
  const phone=()=>Math.min(W,H)<620;
  // quality steps: resolution and samples per glass pixel. It drops only if frames run long.
  const steps=()=>phone()?[[1.5,2],[1.5,1],[1.2,1],[1,1],[.75,1]]:[[1.5,2],[1.25,2],[1.25,1],[1,1],[.75,1]];
  const look=o=>{
    return{b:hex(o.second||'#FF9DBB'),tea:hex(o.tea||TEA),fl:o.flavor?hex(o.flavor):null,fo:o.foam?hex(o.foam):null};
  };
  const first=look(['second','flavor','tea','foam'].some(k=>opts[k])?opts:FLAVORS.cherry);
  let cur={b:first.b,tea:first.tea,fl:first.fl||hex(FLAVORS.cherry.flavor),amt:first.fl?1:0,fo:first.fo||hex(FOAM),foam:first.fo?1:0},from=null,to=null,t0=0;
  const stir=[{x:0,y:0,p:0,w:0,v:0,tp:0},{x:0,y:0,p:0,w:0,v:0,tp:0}];
  const tc=document.createElement('canvas'),tx=tc.getContext('2d');
  const ip=new Float32Array(18),ir=new Float32Array(54);let ice=null,iceHt=0;

  function geo(){
    const top=layout.top!=null?layout.top:Math.round(Math.max(72,H*.11));
    const wordH=layout.wordH!=null?layout.wordH:Math.round(Math.min(H*.27,W*.165+38));
    const gutter=layout.gutter!=null?layout.gutter:Math.max(10,Math.min(28,W*.018));
    const bottom=layout.bottom!=null?layout.bottom:H-Math.max(26,H*.065);
    // proportions come from the viewport, never from the split, so the pair stays one glass
    const rim=top+wordH*.62,tall=Math.max(60,bottom-rim),sa=Math.sin(TILT),ca=Math.cos(TILT);
    const refR=Math.min(W*.36*.43,tall/(3.7*ca+2*sa));
    const ht=Math.max(3.7,Math.min(4.6,(tall/refR-2*sa)/ca));
    const full=Math.min(refR,tall/(ht*ca+2*sa));
    const narrow=Math.min(split,1-split)*W;
    const r=Math.max(2,Math.min(full,narrow*.43));
    const base=rim+r*(ht*ca+sa);
    return{top,wordH,gutter,ht,r,base,rim,cx:[split*W/2,(1+split)*W/2]};
  }
  function word(g,dpr){
    const key=[split,W,H,dpr,g.top,g.wordH,g.gutter].join();if(key==texKey)return;texKey=key;
    const w=canvas.width,h=Math.ceil((g.wordH+4)*dpr);
    if(tc.width!=w||tc.height!=h){tc.width=w;tc.height=h}else{tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,w,h)}
    const S=window.SS;if(S)for(const[x0,x1]of[[0,split*W],[split*W,W]]){
      const ww=x1-x0-2*g.gutter;if(ww<4)continue;
      const f=S.fit(ww,g.wordH);
      tx.setTransform(f.sx*dpr,0,0,f.sy*dpr,(x0+g.gutter)*dpr,(2-S.top*f.sy)*dpr);
      tx.fill(new Path2D(S.d(f.t)));
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);
  }
  function paint(best){
    if(lost||dead)return;
    const st=steps(),q=opts.quality||(best?st[0]:st[Math.min(level,st.length-1)]);
    const dpr=Math.min(q[0],Math.max(window.devicePixelRatio||1,best&&phone()?1:0),1.5);
    const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));
    if(canvas.width!=w||canvas.height!=h){canvas.width=w;canvas.height=h}
    if(!R.ready()){R.flat(hex(MATCHA),cur.b,split);dirty=true;return}
    const g=geo();word(g,dpr);
    if(!ice||iceHt!=g.ht){iceHt=g.ht;ice=seeds.map(s=>makeIce(s,g.ht))}
    iceUniforms(ice[0],time,ip,ir,0);iceUniforms(ice[1],time+9,ip,ir,3,cur.foam);
    R.draw({dpr,split,time,aa:opts.quality?q[1]:still||(q[1]==2&&dpr<1.25)?4:q[1],ht:g.ht,a:hex(MATCHA),b:cur.b,
      g0:[g.cx[0],g.base,g.r,seeds[0]],g1:[g.cx[1],g.base,g.r,seeds[1]],
      tea0:hex(TEA),tea1:cur.tea,fl0:[0,0,0,0],fl1:[...cur.fl,cur.amt],fo0:[0,0,0,0],fo1:[...cur.fo,cur.foam],
      st0:[stir[0].x,stir[0].y,stir[0].p,stir[0].w],st1:[stir[1].x,stir[1].y,stir[1].p,stir[1].w],
      word:[g.top-2,tc.height/dpr,0,0],ip,ir});
    fine=!!best;drawn=true;
  }
  let acc=0,cnt=0;
  function frame(now){
    raf=0;if(dead||lost||!visible||document.hidden){last=0;return}
    const dt=last?Math.min((now-last)/1000,.1):1/60,raw=now-last;
    if(!R.ready()){paint();last=0;setTimeout(ask,30);return}
    const gap=last?raw:0;last=now;
    if(to){
      const k=Math.min(1,(now-t0)/600),e=k*k*(3-2*k),m=(a,b)=>a.map((x,i)=>x+(b[i]-x)*e);
      cur={b:m(from.b,to.b),tea:m(from.tea,to.tea),fl:m(from.fl,to.fl),amt:from.amt+(to.amt-from.amt)*e,fo:m(from.fo,to.fo),foam:from.foam+(to.foam-from.foam)*e};
      if(k==1)to=null;dirty=true;
    }
    if(still||slow){                                // draw on change only, then once at full quality
      if(dirty){dirty=false;paint(still&&!slow&&!to);settle=now+220}
      else if(!fine&&now>settle)paint(true);
      if(to||!fine||dirty)ask();else last=0;
      return;
    }
    time+=dt;
    for(const s of stir){
      s.p+=(s.tp-s.p)*Math.min(1,dt*5);s.tp*=Math.exp(-dt*1.6);
      s.v+=(-s.w*1.5-s.v*1.1)*dt;s.w+=s.v*dt;
    }
    dirty=false;paint(false);
    // step quality down when frames keep running long
    if(gap>0&&gap<1000){acc+=gap;cnt++;if(cnt>=(level?24:36)||acc>1600){
      const avg=acc/cnt;acc=cnt=0;
      if(avg>23){if(level<steps().length-1)level+=avg>60?2:1;else if(avg>90){slow=true;dirty=true}}
    }}
    ask();
  }
  const ask=()=>{if(!raf&&!dead&&!lost&&visible&&!document.hidden)raf=requestAnimationFrame(frame)};
  const touch=()=>{dirty=true;ask()};
  function size(){
    const r=canvas.getBoundingClientRect(),w=r.width||canvas.clientWidth,h=r.height||canvas.clientHeight;
    if(!w||!h||(w==W&&h==H))return;W=w;H=h;dirty=true;
    paint(still);ask();                             // no blank frame while resizing
  }
  let px=0,py=0,pt=0;
  function move(e){
    if(still||slow)return;
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,now=e.timeStamp;
    const dt=now-pt,dx=x-px;px=x;py=y;pt=now;if(dt>120||dt<=0||y<0||y>H)return;
    const g=geo();
    g.cx.forEach((c,i)=>{
      const s=stir[i],gx=(x-c)/g.r,gy=(g.base-y)/g.r;
      const near=Math.exp(-Math.pow(Math.max(0,Math.abs(gx)-1),2)*2);if(near<.05)return;
      const v=Math.max(-3,Math.min(3,dx/dt*1.4))*near;
      s.x+=(gx-s.x)*.4;s.y+=(gy-s.y)*.4;
      s.tp=Math.max(-1.6,Math.min(1.6,s.tp+v*.22));s.v=Math.max(-1.3,Math.min(1.3,s.v+v*.05));
    });
  }
  const onLost=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0};
  const onBack=()=>{lost=false;texKey='';R.init();last=0;touch()};
  const onVis=()=>{last=0;acc=cnt=0;ask()};
  const onMq=()=>{still=mqs.matches;touch()};
  const ro=window.ResizeObserver?new ResizeObserver(size):null;
  const io=window.IntersectionObserver?new IntersectionObserver(s=>{visible=s[s.length-1].isIntersecting;last=0;acc=cnt=0;ask()}):null;
  canvas.addEventListener('webglcontextlost',onLost);canvas.addEventListener('webglcontextrestored',onBack);
  document.addEventListener('visibilitychange',onVis);window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('resize',size);
  if(mqs.addEventListener)mqs.addEventListener('change',onMq);
  ro&&ro.observe(canvas);io&&io.observe(canvas);
  size();ask();
  return{
    get drawn(){return drawn&&!lost},
    setSplit(x){x=Math.max(.02,Math.min(.98,+x));if(x!==split&&x===x){split=x;touch()}},
    setFlavor(o={}){
      const n=look(o);from={...cur};if(!cur.amt&&n.fl)from.fl=n.fl;if(!cur.foam&&n.fo)from.fo=n.fo;
      to={b:o.second?n.b:cur.b,tea:n.tea,fl:n.fl||cur.fl,amt:n.fl?1:0,fo:n.fo||cur.fo,foam:n.fo?1:0};t0=performance.now();touch();
    },
    setLayout(l){layout={...layout,...l};touch()},
    getLayout(){const g=geo();return{top:g.top,wordH:g.wordH,gutter:g.gutter,glasses:g.cx.map(x=>({x,top:g.rim,bottom:g.base+g.r*Math.sin(TILT),width:2*g.r}))}},
    destroy(){
      dead=true;cancelAnimationFrame(raf);ro&&ro.disconnect();io&&io.disconnect();
      canvas.removeEventListener('webglcontextlost',onLost);canvas.removeEventListener('webglcontextrestored',onBack);
      document.removeEventListener('visibilitychange',onVis);window.removeEventListener('pointermove',move);window.removeEventListener('resize',size);
      if(mqs.removeEventListener)mqs.removeEventListener('change',onMq);
      const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext();
    }
  };
}

let sc=null,sr=null;
function stillShot(o={}){
  const f=FLAVORS[o.flavor]||FLAVORS.classic,w=o.width||600,h=o.height||1100,ss=o.ss||2;
  if(!sc||sr.gl.isContextLost()){sc=document.createElement('canvas');sr=build(sc,true);if(!sr||!sr.ready(true)){sc=sr=null;return null}}
  sc.width=w*ss;sc.height=h*ss;
  const sa=Math.sin(TILT),ca=Math.cos(TILT),m=w*.045,r=w/2-m;
  const ht=Math.max(1.6,((h-2.4*m)/r-2*sa)/ca),seed=o.seed==null?f.seed:o.seed;
  const ip=new Float32Array(18),ir=new Float32Array(54),time=o.time==null?14:o.time;
  const cap=o.foam||f.foam,fo=cap?[...hex(cap),1]:[0,0,0,0];
  iceUniforms(makeIce(seed,ht),time,ip,ir,0,fo[3]);
  const g=[w/2,m+r*(ht*ca+sa),r,seed],tea=hex(f.tea||TEA),fl=f.flavor?[...hex(f.flavor),1]:[0,0,0,0];
  sr.draw({dpr:ss,split:1,time,aa:4,still:true,ht,a:[.86,.9,.8],b:[.86,.9,.8],g0:g,g1:[-1e5,0,1,0],tea0:tea,tea1:tea,fl0:fl,fl1:fl,fo0:fo,fo1:fo,
    st0:[0,0,0,0],st1:[0,0,0,0],word:[-10,1,0,0],ip,ir});
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(sc,0,0,w,h);
  return c;
}
window.Hero={mount,still:stillShot};
})();
