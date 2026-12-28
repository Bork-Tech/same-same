# makes dist/: everything the first screens need sits inside index.html, so no other file can stop the page showing
import base64,re,shutil,os
shutil.rmtree('dist',ignore_errors=True);os.makedirs('dist/art');os.makedirs('dist/mascot')
s=open('site/index.html').read()
t={'webp':'image/webp','svg':'image/svg+xml'}
for f in sorted(set(re.findall(r'(?:art|mascot|logo)/[\w-]+\.(?:webp|svg)',s))):
    if 'poster' in f: continue
    s=s.replace(f,f"data:{t[f.split('.')[-1]]};base64,"+base64.b64encode(open('site/'+f,'rb').read()).decode())
s=s.replace('<script src="wordmark.js"></script>','<script>'+open('site/wordmark.js').read()+'</script>')
open('dist/index.html','w').write(s)
for f in['art/hero.js','art/hero-poster.webp','mascot/three.min.js','mascot/mascot.js','mascot/sames-loop.mp4']: shutil.copy('site/'+f,'dist/'+f)
print(len(s))
