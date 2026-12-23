from pathlib import Path
from base64 import b64encode
import re
root=Path(__file__).parent
src=root/'src'
html=(src/'template.html').read_text().replace('/* CUSTOM_CSS */',(src/'gift.css').read_text())
def inline(m):
 js=(src/m[1]).read_text()
 assert '</script' not in js.lower()
 return '<script>\n'+js+'\n</script>'
html=re.sub(r'<script src="([\w.]+)"></script>',inline,html).replace('<script>','<script data-noel>')
for f,m in [('sky.otf','font/otf'),('han.ttf','font/ttf'),('script.ttf','font/ttf'),('music.m4a','audio/mp4')]:
 html=html.replace(f,'data:'+m+';base64,'+b64encode((src/f).read_bytes()).decode())
licenses=''.join('<!-- '+f.name+'\n'+f.read_text().replace('--','- -')+' -->' for f in sorted(src.glob('*license.txt')))
(root/'index.html').write_text(html.replace('</head>',licenses+'</head>'))
