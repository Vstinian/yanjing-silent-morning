"""Build a self-contained HTML playtest from the same entry point as preview.html."""
import base64
import json
import mimetypes
import re
import argparse
from pathlib import Path

root = Path(__file__).resolve().parents[1]
media = root / 'unity/Assets/Resources/Day3'

def embedded(path):
    mime = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

def inline_script(match):
    name = match[1]
    code = (root / name).read_text(encoding='utf-8')
    if name.endswith('day3.js'):
        assets = {p.name:embedded(p) for p in media.iterdir() if p.suffix in {'.png','.wav'}}
        code = 'window.DAY3_MEDIA = ' + json.dumps(assets) + ';\n' + code
    if name.endswith('art_backdrops.js'):
        code = re.sub(r'"(art_v[0-9]+/[^"]+\.png)"',lambda m:json.dumps(embedded(root / m[1])),code)
    return '<script>' + code.replace('</script','<\\/script') + '</script>'

html = (root / 'preview.html').read_text(encoding='utf-8')
html = re.sub(r'<a href="index.html">.*?</a>', '', html)
result = re.sub(r'<script src="([^"]+)"></script>',inline_script,html)
parser = argparse.ArgumentParser()
parser.add_argument('--output', type=Path, default=root / 'playable/Day3/神笔绘燕京.html')
target = parser.parse_args().output
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(result,encoding='utf-8')
print(target)

