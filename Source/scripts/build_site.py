# Turns Source/site (the editable site) into Website (the finished copy). Run from anywhere: python3 Source/scripts/build_site.py
# Everything the first screens need sits inside index.html, so no other file can stop the page showing.
import base64, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE, OUT = ROOT / 'Source' / 'site', ROOT / 'Website'
TYPES = {'webp': 'image/webp', 'svg': 'image/svg+xml'}
COPIED = ['art/hero.js', 'art/hero-poster.webp', 'mascot/three.min.js', 'mascot/mascot.js', 'mascot/sames-loop.mp4']

page = (SITE / 'index.html').read_text(encoding='utf-8')
for f in sorted(set(re.findall(r'(?:art|mascot|logo)/[\w-]+\.(?:webp|svg)', page))):
    if 'poster' in f:
        continue
    data = base64.b64encode((SITE / f).read_bytes()).decode()
    page = page.replace(f, f"data:{TYPES[f.split('.')[-1]]};base64,{data}")
script = (SITE / 'wordmark.js').read_text(encoding='utf-8')
page = page.replace('<script src="wordmark.js"></script>', '<script>' + script + '</script>')

for f in COPIED:
    (OUT / f).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(SITE / f, OUT / f)
(OUT / 'index.html').write_text(page, encoding='utf-8', newline='\n')
print(f'Website/index.html written, {len(page):,} characters')
