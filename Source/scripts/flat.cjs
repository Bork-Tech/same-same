// node flat.cjs : draws the flat Sames from the same proportions as the 3D ones (mascot.js) and writes the SVGs one folder up.
// needs: npm i paper paperjs-offset
const fs=require('fs'),path=require('path'),paper=require('paper'),{PaperOffset}=require('paperjs-offset');
global.window=global;require('../mascot.js');const{shape,profile,edgeFn,LEG}=global.Sames._;
paper.setup(new paper.Size(100,100));const{Path,Point,CompoundPath}=paper;
const G='#9CC93F',P='#FF9DBB',I='#142008',M='#FBFCF4',PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,K=100,C=5.8; // 100 units per world unit; C = contour
const smooth=(pts,closed=true,tol=.25)=>{const p=new Path({segments:pts.map(q=>[q[0]*K,-q[1]*K]),closed});p.simplify(tol);p.closed=closed;return p};
const soften=(p,sig,tol=.06)=>{ // rounds every corner by averaging along the outline
  const n=Math.ceil(p.length/1.2),P=[];for(let i=0;i<n;i++)P.push(p.getPointAt(p.length*i/n));const w=[],k=Math.ceil(sig*2.6/1.2);let sum=0;for(let j=-k;j<=k;j++){const g=Math.exp(-((j*1.2/sig)**2)/2);w.push(g);sum+=g}
  const o=new Path({segments:P.map((_,i)=>{let x=0,y=0;for(let j=-k;j<=k;j++){const q=P[(i+j+n*9)%n];x+=q.x*w[j+k];y+=q.y*w[j+k]}return[x/sum,y/sum]}),closed:true});o.simplify(tol);o.closed=true;return o};
const oval=(x,y,rx,ry,rot=0)=>{const p=new Path.Ellipse({center:[x*K,-y*K],radius:[rx*K,ry*K]});if(rot)p.rotate(rot);return p};
const tube=(pts,r0,r1)=>{ // a round-ended stubby shape along a curve
  const c=smooth(pts,false,.01),n=24,L=[],R=[];for(let i=0;i<=n;i++){const o=(c.length-.002)*i/n+.001,p=c.getPointAt(o),N=c.getNormalAt(o),r=lerp(r0,r1,i/n)*K;L.push(p.add(N.multiply(r)));R.push(p.subtract(N.multiply(r)))}
  const e=c.getPointAt(c.length-.001),T=c.getTangentAt(c.length-.001),cap=[];for(let i=1;i<12;i++){const a=-PI/2+PI*i/12;cap.push(e.add(T.multiply(Math.cos(a)*r1*K)).add(c.getNormalAt(c.length-.001).multiply(-Math.sin(a)*r1*K)))}
  const s=c.getPointAt(.001),T0=c.getTangentAt(.001),cap0=[];for(let i=1;i<12;i++){const a=-PI/2+PI*i/12;cap0.push(s.subtract(T0.multiply(Math.cos(a)*r0*K)).add(c.getNormalAt(.001).multiply(Math.sin(a)*r0*K)))}
  const p=new Path({segments:[...L,...cap,...R.reverse(),...cap0],closed:true});return soften(p,3)};
const line=(p,w)=>PaperOffset.offsetStroke(p,w/2,{cap:'round',join:'round'});

function one(t,capCol,o){ // back to front: [path, colour, contour?]
  const S=shape(t),q=profile(S.R,S.H,S.taper),N=q.r.length-1,at=s=>{const f=Math.min(N-1e-6,Math.max(0,s/q.len*N)),i=f|0,u=f-i,m=k=>lerp(q[k][i],q[k][i+1],u);return{r:m('r'),y:m('y'),nr:m('nr'),ny:m('ny')}},X=o.x,B=LEG+.05,out=[];
  const face=S.face+B,F=lerp(.27,.4,t),sh=S.face-lerp(.16,.1,t)+B,sr=S.R-.1;
  for(const d of[-1,1])out.push([oval(X+d*F,.115,.19,.125),M,1]);
  o.arms.forEach((a,k)=>{const d=k?1:-1,s=[X+d*sr,sh],h=[s[0]+d*(a[0]+.09),s[1]+a[1]];out.push([tube([s,[(s[0]+h[0])/2+d*.04,(s[1]+h[1])/2-.02],h],.135,.14),M,1]);if(a[2])o.hand=h});
  const right=[];for(let i=0;i<=N;i+=2)right.push([q.r[i],q.y[i]+B]);out.push([smooth([...right.map(p=>[X+p[0],p[1]]),...right.slice(1,-1).reverse().map(p=>[X-p[0],p[1]])]),M,1]);
  // cap: the body's own outline grown by the thickness of the pour, cut along the drippy edge, corners rounded, plus the little peak
  const E0=edgeFn(t,q.arcAt(S.face+S.cap)),stop=[lerp(-.98,-1.2,t),lerp(1.07,1.24,t)],E=th=>E0(Math.max(stop[0],Math.min(stop[1],th))),T=.07,pk=.27;
  const crown=(s,d)=>{const p=at(s),f=s<pk?(1-(s/pk)**2)**2:0;return[X+d*(p.r+p.nr*T)+.125*f*f,p.y+p.ny*T+B+.19*f]},top=[],low=[];
  for(let i=0;i<=80;i++)top.push(crown(q.len*.62*(1-i/80),-1));for(let i=1;i<=80;i++)top.push(crown(q.len*.62*i/80,1));
  for(let i=0;i<=120;i++){const th=PI/2-PI*i/120,p=at(E(th));low.push([X+p.r*Math.sin(th),p.y+B])}
  const dome=new Path({segments:top.map(p=>[p[0]*K,-p[1]*K]),closed:true}),cut=new Path({segments:[[X+3,low[0][1]],...low,[X-3,low[120][1]],[X-3,9],[X+3,9]].map(p=>[p[0]*K,-p[1]*K]),closed:true});
  let cap=dome.intersect(cut);if(cap.children)cap=cap.children.slice().sort((a,b)=>Math.abs(b.area)-Math.abs(a.area))[0].clone();cap=soften(cap,4);
  const ex=.275;for(const d of[-1,1])out.push([oval(X+S.R*Math.sin(d*(ex+.115)/S.R),face-.172,.062,.042),P,0,1]);
  out.push([cap,capCol,1]);
  {const g=[];for(let i=0;i<=10;i++){const th=-.86+.0*i,s=lerp(.42,.74,i/10)*lerp(1.12,1,t),p=at(s);g.push([X+p.r*Math.sin(th),p.y+B])}out.push([line(smooth(g,false,.05),.085*K),M,0])} // one gloss mark
  for(const d of[-1,1]){const x=X+S.R*Math.sin(d*ex/S.R);out.push([oval(x,face,.09,.125),I,0],[oval(x-.028,face+.046,.034,.041),M,0])}
  const sm=[];for(let i=0;i<=12;i++){const a=PI*1.07+PI*.86*i/12;sm.push([X+.062*Math.cos(a),face-.072+.062*Math.sin(a)])}out.push([line(smooth(sm,false,.02),.04*K),I,0]);
  return out}
function whisk(h,dir){ // an ink handle, a bulb of tines and the fist round it, drawn upright and then turned into the hand
  const b=[];const bulb=[];for(let i=0;i<=16;i++){const u=i/16,r=lerp(.09,.25,Math.sin(Math.min(1,u*1.3)*PI/2))-.09*Math.max(0,(u-.62)/.38)**2;bulb.push([r,.27+.56*u])}
  const full=[...bulb,...bulb.slice().reverse().map(p=>[-p[0],p[1]])];const bp=new Path({segments:full.map(p=>[p[0]*K,-p[1]*K]),closed:true});b.push([bp,M,1]);
  for(const k of[-.36,.0,.36])b.push([line(smooth(bulb.map(p=>[p[0]*k*1.05,p[1]]),false,.03),.04*K),I,0]);
  b.push([new Path.Rectangle({from:[-.088*K,.33*K],to:[.088*K,-.225*K],radius:.04*K}),M,1]);
  b.push([oval(0,.02,.15,.125,-14),M,1]);
  for(const[p]of b){p.rotate(dir,[0,0]);p.translate([h[0]*K,-h[1]*K])}return b}

const move=(L,x)=>(L.forEach(([p])=>p.translate([x*K,0])),L);
const duo=(xa,xb)=>{const a={x:0,arms:[[.2,-.17],[.36,.05,1]]},b={x:0,arms:[[.2,-.15],[.17,.36]]};const B=one(1,P,b),A=one(0,G,a);return[...move(B,xb),...move([...A,...whisk(a.hand,13)],xa)]};
const contour=p=>{const o=PaperOffset.offset(p,C,{join:'round'});return o};
const fmt=s=>s.replace(/-?\d*\.\d+/g,v=>String(+(+v).toFixed(1)));
const layers=L=>{let s='';for(const[p,c,k]of L){if(k)s+=`<path fill="${I}" d="${fmt(contour(p).pathData)}"/>`;s+=`<path fill="${c}" d="${fmt(p.pathData)}"/>`}return s};
function onecolour(L){let ink=new CompoundPath();for(const[p,c,k,drop]of L){if(drop)continue;if(k)ink=ink.unite(contour(p));ink=c===M?ink.subtract(p):ink.unite(p)}return ink}
const bounds=L=>{let r=null;for(const[p]of L)r=r?r.unite(p.bounds):p.bounds;return r.expand(2*C)};
const svg=(vb,body,title)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v=>+v.toFixed(1)).join(' ')}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>\n`;
const out=(n,s)=>{fs.writeFileSync(path.join(__dirname,'..',n),s);console.log(n,s.length)};
const W=2*(.63+1.05)+.48,L=duo(-W/2+.63,W/2-1.05),b=bounds(L).expand(6);const vb=[b.x,b.y,b.width,b.height],name='The Sames, the Same Same mascots';
out('sames-flat.svg',svg(vb,layers(L),name));
out('sames-flat-ink.svg',svg(vb,`<path fill="${I}" fill-rule="evenodd" d="${fmt(onecolour(L).pathData)}"/>`,name));
// lockup: feet on the letters m
const wm=fs.readFileSync(path.join(__dirname,'../../brand/logo/wordmark-ink.svg'),'utf8').match(/<path[^>]*>(?:<\/path>)?/g),S=21.5,mx=[2666,4488+4950];
const LL=duo(mx[0]/S/K,mx[1]/S/K),lb=bounds(LL),y=34;const g=layers(LL),pad=0,x0=Math.min(0,lb.x*S),x1=Math.max(12298,(lb.x+lb.width)*S),top=lb.y*S+y;
for(const[n,c]of[['sames-lockup.svg',I],['sames-lockup-milk.svg',M]])out(n,svg([x0,top,x1-x0,1130-top],wm.join('').replace(/#142008/g,c)+`<g transform="translate(0 ${y}) scale(${S})">${g}</g>`,'Same Same, with the Sames standing on the wordmark'));
// each one alone
{const a={x:0,arms:[[.2,-.17],[.36,.05,1]]},b1={x:0,arms:[[.2,-.15],[.17,.36]]},A=one(0,G,a),green=[...A,...whisk(a.hand,13)],pink=one(1,P,b1);
for(const[n,L,t]of[['green',green,'The green Same, a Same Same mascot'],['pink',pink,'The pink Same, a Same Same mascot']]){const b=bounds(L).expand(6),v=[b.x,b.y,b.width,b.height];
out(`sames-${n}-flat.svg`,svg(v,layers(L),t));out(`sames-${n}-flat-ink.svg`,svg(v,`<path fill="${I}" fill-rule="evenodd" d="${fmt(onecolour(L).pathData)}"/>`,t))}}
