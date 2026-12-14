"""Rebuild the VSB local templates. Python standard library only, no server dependency."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SCRIPTS = ('teams', 'records', 'demos', 'main', 'scenes', 'audio', 'editor',
           'telemetry', 'halo', 'china-map', 'flights')
STYLES = ('style', 'flights', 'editor-extra', 'halo', 'screens', 'demos', 'vsb')
PAGES = ['index.html', 'list.html', 'content.html']


def join(names, suffix):
    return '\n'.join('/* ' + name + suffix + ' */\n' +
                     (ROOT / 'src' / (name + suffix)).read_text(encoding='utf-8') + '\n'
                     for name in names)


def assemble():
    for folder in ('js', 'css'):
        (ROOT / folder).mkdir(exist_ok=True)
    start = """(function(){
'use strict';
const page=document.querySelector('body.ls-home');
if(!page || page.hasAttribute('data-ls-active'))return;
if(!window.IntersectionObserver || !window.ResizeObserver || !window.HTMLDialogElement)return;
page.setAttribute('data-ls-active','');
page.classList.remove('ls-static');
let mountDemo,showTeam,focusTeam,followGraduate,lanshanSoundLevel;
"""
    (ROOT / 'js/lanshan.js').write_text(start + join(SCRIPTS, '.js') + '\n})();\n', encoding='utf-8')
    (ROOT / 'css/lanshan.css').write_text(join(STYLES, '.css'), encoding='utf-8')


class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if 'id' in fields:
            if fields['id'] in self.ids:
                raise ValueError('Duplicate id ' + fields['id'])
            self.ids.add(fields['id'])
        for key in ('src', 'href'):
            url = urlsplit(fields.get(key) or '')
            if url.scheme or url.netloc or url.path.startswith('/') or '..' in url.path.split('/'):
                raise ValueError('Expected relative local path: '+str(url))
            if url.path:
                self.paths.add(url.path)


def check():
    paths = set()
    for page in PAGES:
        parser = Resources()
        parser.feed((ROOT / page).read_text(encoding='utf-8'))
        parser.close()
        paths.update(parser.paths)
    for name in paths:
        if not (ROOT / name).is_file():
            raise FileNotFoundError(name)
    return sorted(paths.union(PAGES))


def pack(name, files):
    with ZipFile(ROOT / name, 'w', ZIP_DEFLATED) as z:
        for rel in files:
            z.write(ROOT / rel, rel)
    with ZipFile(ROOT / name) as z:
        if z.testzip() is not None:
            raise ValueError('Failed ZIP check')
    print(name, len(files), 'files')


if __name__ == '__main__':
    from guide import build_guide
    assemble()
    build_guide(ROOT)
    files = check()
    pack('lanshan-vsb.zip', files)
    extras = ['build.py', 'guide.py', '接入指南.html', 'README.md']
    for folder in ['src', 'components', '导入参考']:
        extras.extend(sorted(str(p.relative_to(ROOT)) for p in (ROOT / folder).glob('*')
                             if p.is_file() and not p.name.startswith('.')))
    if (ROOT / 'README.md').exists():
        pack('lanshan-vsb-source.zip', files + extras)
