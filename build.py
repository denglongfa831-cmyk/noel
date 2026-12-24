from pathlib import Path
from base64 import b64encode
import re
import argparse
import hashlib
import json
import math
import subprocess

root=Path(__file__).parent
src=root/"src"
parser = argparse.ArgumentParser()
parser.add_argument('--audio', type=Path)
parser.add_argument('--markers', type=Path)
args = parser.parse_args()
if not args.audio and not args.markers:
    args.audio=src/'music.mp3'
    args.markers=src/'markers.json'
if bool(args.audio) != bool(args.markers):
    parser.error('音频和标记必须一起提供')
if args.audio:
    mime = {'.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.wav':'audio/wav',
            '.flac':'audio/flac'}.get(args.audio.suffix.lower())
    raw = args.audio.read_bytes()
    data = json.loads(args.markers.read_text())
    if not mime or data['sha256'] != hashlib.sha256(raw).hexdigest():
        parser.error('音频格式或文件指纹与标记不符')
    duration = float(subprocess.check_output([
        'ffprobe','-v','error','-show_entries','format=duration',
        '-of','csv=p=0',str(args.audio.resolve())]))
    points = data['points']
    if (len(points)<3 or points[0]!=[0,0] or points[-1][1]!=30.6
        or any(len(p)!=2 or any(type(v) not in (int,float) or not math.isfinite(v)
                                 for v in p) for p in points)
        or any(x>=u or y>=v for (x,y),(u,v) in zip(points,points[1:]))
        or abs(points[-1][0]-duration)>.1):
        parser.error('请核对双轴标记、顺序和音频终点')
    track = 'data:'+mime+';base64,'+b64encode(raw).decode()
html=(src/'template.html').read_text().replace('/* CUSTOM_CSS */',(src/'gift.css').read_text())
def inline(m):
 js=(src/m[1]).read_text()
 if m[1]=='config.js' and args.audio:
  js+='\nNOEL.music='+json.dumps(track)+';NOEL.points='+json.dumps(points)+';'
 assert '</script' not in js.lower()
 return '<script>\n'+js+'\n</script>'
html=re.sub(r'<script src="([\w.]+)"></script>',inline,html).replace('<script>','<script data-noel>')
for f,m in [('sky.otf','font/otf'),('han.ttf','font/ttf'),('script.ttf','font/ttf')]:
 html=html.replace(f,'data:'+m+';base64,'+b64encode((src/f).read_bytes()).decode())
licenses=''.join('<!-- '+f.name+'\n'+f.read_text().replace('--','- -')+' -->' for f in sorted(src.glob('*license.txt')))
(root/'index.html').write_text(html.replace('</head>',licenses+'</head>'))
