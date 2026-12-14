"""Build index.html for local use or static hosting. Only the Python standard library is required."""
from base64 import b64encode
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent

def read(name):
    return (ROOT / name).read_text(encoding='utf-8')

def bundle():
    html = read('source.html')
    html = re.sub(r'<link rel="stylesheet" href="([\w.-]+\.css)">',
                  lambda m: '<style>\n' + read(m[1]) + '\n</style>', html)
    html = re.sub(r'<script src="([\w.-]+\.js)"></script>',
                  lambda m: '<script>\n' + read(m[1]) + '\n</script>', html)
    formats = {'.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml'}
    for path in sorted((ROOT / 'assets').iterdir()):
        if path.suffix in formats and 'assets/' + path.name in html:
            data = 'data:' + formats[path.suffix] + ';base64,' + b64encode(path.read_bytes()).decode()
            html = html.replace('assets/' + path.name, data)
    if 'assets/' in html or '<script src=' in html or '<link rel="stylesheet"' in html:
        raise ValueError('Unresolved local resource in source.html')
    output = ROOT / 'index.html'
    output.write_text(html, encoding='utf-8')
    print('Built', output, output.stat().st_size, 'bytes')

if __name__ == '__main__':
    bundle()
