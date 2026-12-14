"""把静态页面打包为独立的离线 HTML，保留站群可直接上传的单文件形式。"""
import base64
from pathlib import Path
import re
from sys import argv

base = Path(__file__).resolve().parent
dist = base / 'dist'
html = (dist / 'index.html').read_text(encoding='utf8')
css = (dist / 'style.css').read_text(encoding='utf8')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n'+css+'\n</style>')
html = re.sub(r'<script src="([\w.-]+\.js)"></script>', lambda m: '<script>\n' + (dist / m[1]).read_text(encoding='utf8') + '\n</script>', html)
for asset in (dist / 'assets').iterdir():
    if asset.suffix in ('.webp', '.svg', '.jpg'):
        mime = {'.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg'}[asset.suffix]
        src = 'data:'+mime+';base64,'+base64.b64encode(asset.read_bytes()).decode()
        html = html.replace('assets/'+asset.name, src)
assert 'assets/' not in html and 'script src=' not in html
file = Path(argv[1]) if len(argv)>1 else base.parent / 'index.htm'
file.write_text(html, encoding='utf8')
print(file.resolve(), file.stat().st_size)

