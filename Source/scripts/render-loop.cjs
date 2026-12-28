// node render-loop.cjs <framesDir> [every] [from] [to]: writes a####.png (on the split ground) and t####.png (transparent)
const {chromium}=require('/opt/node-tools/node_modules/playwright'),fs=require('fs');(async()=>{const [,,dir,every=1,from=0,to=180]=process.argv;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/mascot/build/loop.html');
for(let i=0;i<to;i++){const r=await p.evaluate(({i,go,all})=>{n=i;if(i)duo.step(1/30);if(!go)return null;duo.draw();const a=paint().toDataURL();return[a,all?paint(true).toDataURL():null]},{i,go:i>=from&&i%every==0,all:every==1});
if(r){const f=String(i).padStart(4,'0');fs.writeFileSync(`${dir}/a${f}.png`,Buffer.from(r[0].split(',')[1],'base64'));if(r[1])fs.writeFileSync(`${dir}/t${f}.png`,Buffer.from(r[1].split(',')[1],'base64'))}}await b.close()})()
