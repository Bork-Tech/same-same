import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from pathops import Path,LineCap,LineJoin,OpBuilder,PathOp
from fontTools.pens.svgPathPen import SVGPathPen
def raw(f):
    F=TTFont(f);gs=F.getGlyphSet();c=F.getBestCmap();x=0;r=DecomposingRecordingPen(gs)
    for ch in 'same':
        g=c[ord(ch)];gs[g].draw(TransformPen(r,(1,0,0,-1,x,0)));x+=gs[g].width
    return r.value
N,W=raw('fonts/gsf-25.ttf'),raw('fonts/gsf-151.ttf')
def flat(v):
    # normalise qCurveTo runs into explicit quads so both widths interpolate
    out=[]
    for o,a in v:
        if o=='qCurveTo':
            a=list(a)
            for i in range(len(a)-1):
                c=a[i];e=a[i+1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2)
                out.append(('Q',[*c,*e]))
        elif o=='closePath': out.append(('Z',[]))
        else: out.append(({'moveTo':'M','lineTo':'L','curveTo':'C'}[o],[k for p in a for k in p]))
    return out
def path(v):
    p=Path();pen=p.getPen()
    for o,a in v: getattr(pen,o)(*a)
    p.simplify(fix_winding=True,keep_starting_points=False);return p
def norm(v):
    b=path(v).bounds;return b
bn,bw=norm(N),norm(W)
fn,fw=flat(N),flat(W);assert [o for o,_ in fn]==[o for o,_ in fw]
sh=lambda f,b:[[round(k-(b[0] if i%2==0 else 0),1) for i,k in enumerate(a)] for _,a in f]
top=round(min(bn[1],bw[1]));bot=round(max(bn[3],bw[3]));wn=round(bn[2]-bn[0]);ww=round(bw[2]-bw[0])
print(bn,bw,wn,ww,top,bot)
js=f'''/* Same Same wordmark engine. The word "same" is stored at its narrowest and widest cut; every width between is a point-by-point blend.
   SS.d(t)          -> SVG path string at t 0 (narrow) .. 1 (wide). Left ink edge x=0, baseline y=0, y down.
   SS.width(t)      -> ink width in the same units.  SS.top / SS.bottom -> vertical ink extents.
   SS.fit(w,h)      -> {{t,sx,sy}} : the cut and scale that make the word's ink exactly w x h px. */
(()=>{{const O="{''.join(o for o,_ in fn)}",N={json.dumps(sh(fn,bn),separators=(',',':'))},W={json.dumps(sh(fw,bw),separators=(',',':'))};
const top={top},bottom={bot},wn={wn},ww={ww},H=bottom-top;
const d=t=>{{let s='';for(let i=0;i<O.length;i++){{s+=O[i];const a=N[i],b=W[i];for(let j=0;j<a.length;j++)s+=(j?' ':'')+(a[j]+(b[j]-a[j])*t).toFixed(1)}}return s}};
const width=t=>wn+(ww-wn)*t;
const fit=(w,h)=>{{const sy=h/H,t=Math.max(0,Math.min(1,(w/sy-wn)/(ww-wn)));return{{t,sx:w/width(t),sy}}}};
window.SS={{d,width,top,bottom,H,fit}}}})();
'''
open('brand/wordmark.js','w').write(js)
# ---- logo files
C=dict(matcha='#9CC93F',strawberry='#FF9DBB',ink='#142008',milk='#FBFCF4')
H=bot-top;G=300 # gap between words
def dstr(p):
    s=SVGPathPen(None);p.draw(s);return s.getCommands()
def place(v,b,x,y,sx,sy):
    p=path(v);q=Path();p.draw(TransformPen(q.getPen(),(sx,0,0,sy,x-b[0]*sx,y-top*sy)));return dstr(q)
def svg(name,w,h,body,title='Same Same'): open(f'brand/logo/{name}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>')
line=lambda c,x=0,y=0,s=1:f'<path fill="{c}" d="{place(N,bn,x,y,s,s)}"/><path fill="{c}" d="{place(W,bw,x+(wn+G)*s,y,s,s)}"/>'
LW=wn+G+ww
for n in('ink','milk'): svg(f'wordmark-{n}',LW,H,line(C[n]))
P=300;split=P+wn+P*0+G/2+0
pn=wn+2*230
svg('wordmark-split',pn+ww+2*230,H+2*P,f'<path fill="{C["matcha"]}" d="M0 0H{pn}V{H+2*P}H0z"/><path fill="{C["strawberry"]}" d="M{pn} 0H{pn+ww+460}V{H+2*P}H{pn}z"/><path fill="{C["ink"]}" d="{place(N,bn,230,P,1,1)}"/><path fill="{C["ink"]}" d="{place(W,bw,pn+230,P,1,1)}"/>')
k=ww/wn;gs=170;sh_=H+gs+H*k
stack=lambda c,x=0,y=0,s=1:f'<path fill="{c}" d="{place(W,bw,x,y,s,s)}"/><path fill="{c}" d="{place(N,bn,x,y+(H+gs)*s,k*s,k*s)}"/>'
for n in('ink','milk'): svg(f'stacked-{n}',ww,sh_,stack(C[n]))
# symbol: one flat pour, one wavy pour (same, same but different)
def strokes(ox,oy,s):
    out=[]
    for wave in(0,1):
        p=Path();q=p.getPen();T=lambda x,y:(ox+x*s,oy+y*s)
        if not wave: q.moveTo(T(90,150));q.lineTo(T(510,150))
        else:
            q.moveTo(T(90,405));q.curveTo(T(150,315),T(230,315),T(300,392));q.curveTo(T(370,470),T(450,470),T(510,380))
        q.endPath();p.stroke(130*s,LineCap.ROUND_CAP,LineJoin.ROUND_JOIN,4);p.convertConicsToQuads();p.simplify();out.append(dstr(p))
    return out
sym=lambda c,x=0,y=0,s=1:''.join(f'<path fill="{c}" d="{d}"/>' for d in strokes(x,y,s))
for n in('ink','milk'): svg(f'symbol-{n}',600,560,sym(C[n]))
open('brand/symbol.json','w').write(json.dumps(strokes(0,0,1)))
svg('avatar',1000,1000,f'<path fill="{C["matcha"]}" d="M0 0h1000v1000H0z"/>'+sym(C['ink'],110,160,1.3),'Same Same symbol')
svg('avatar-split',1000,1000,f'<path fill="{C["matcha"]}" d="M0 0h1000v475H0z"/><path fill="{C["strawberry"]}" d="M0 475h1000v525H0z"/>'+sym(C['ink'],110,157,1.3),'Same Same symbol')
