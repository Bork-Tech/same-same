// node render.cjs sheet|full <px> <name...>   sheet: 12 stills across one loop; full: every frame at 30 fps, transparent PNG
const {chromium}=require('/opt/node-tools/node_modules/playwright'),fs=require('fs'),path=require('path');(async()=>{const[,,mode,px,...names]=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
for(const n of names){const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',n,e.message));p.on('console',m=>m.type()==='error'&&console.log(n,m.text()));await p.goto('file://'+__dirname+'/move.html');const L=await p.evaluate(([n,px])=>go(n,px),[n,+px]);
const N=Math.round(L*30),dir=`frames/${mode}-${n}`;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});await p.evaluate(L=>api.step(L-1/120),L);
const every=mode==='sheet'?N/12:1;let next=0,k=0;for(let i=0;i<N;i++){if(i)await p.evaluate(()=>api.step(1/30));if(i>=next-1e-6){next+=every;const u=await p.evaluate(()=>png());fs.writeFileSync(`${dir}/${String(k++).padStart(4,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))}}
console.log(n,N,k);await p.close()}await b.close()})()
