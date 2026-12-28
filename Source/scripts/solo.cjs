// node solo.cjs : each character alone, 3D and PNG copies of the flat SVGs. Needs the local server on :8123.
const {chromium}=require('/opt/node-tools/node_modules/playwright'),fs=require('fs'),D=require('path').join(__dirname,'..')+'/';(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
let p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/mascot/build/still.html');
const shot=(w,h,o)=>p.evaluate(({w,h,o})=>{const c=document.createElement('canvas');c.style.cssText=`width:${w}px;height:${h}px;display:block`;document.body.append(c);const d=Sames.mount(c,{manual:true,pixelRatio:1,...eval('('+o+')')});d.step(1);d.draw();const r=c.toDataURL();d.destroy();c.remove();return r},{w,h,o});
const save=(n,u)=>fs.writeFileSync(D+n,Buffer.from(u.split(',')[1],'base64'));
save('sames-green-3d.png',await shot(1600,2000,"{placeX:i=>i?60:0,script:(t,A,B)=>{A.yaw=0;A.lean+=.02},view:{tilt:.1,w:2.56,h:3.2,y:1.4,x:.16}}"));
save('sames-pink-3d.png',await shot(2000,1400,"{placeX:i=>i?0:60,script:(t,A,B)=>{B.yaw=0;B.Ru+=.5;B.Ro+=.02;B.lean-=.05},view:{tilt:.1,w:3.4,h:2.38,y:.92,x:.05}}"));
await Promise.all(['green-flat','green-flat-ink','pink-flat','pink-flat-ink'].map(async n=>{const p=await b.newPage(),s=fs.readFileSync(D+`sames-${n}.svg`,'utf8'),v=s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),k=2000/Math.max(v[2],v[3]),w=Math.round(v[2]*k),h=Math.round(v[3]*k);await p.setViewportSize({width:w,height:h});await p.setContent(`<style>body{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${s}`);await p.screenshot({path:D+`sames-${n}.png`,omitBackground:true})}));
await b.close()})()
