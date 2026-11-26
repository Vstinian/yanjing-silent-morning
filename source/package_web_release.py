"""Package the tested offline build, its matching source snapshot and handoff files."""
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
output = root / 'playable/WebRelease'
build = output / 'Build/神笔绘燕京.html'
sources = output / 'Sources'
docs = root / 'docs/web-release'
sources.mkdir(parents=True, exist_ok=True)
for required in [build, output/'Capture/演示.mp4', output/'Capture/钟庭.png']:
    if not required.is_file():
        raise SystemExit(f'Missing release artifact: {required}')

# Ensure docs and source are packaged with exactly the build that was exercised.
with TemporaryDirectory() as temp:
    rebuilt = Path(temp)/'rebuilt.html'
    subprocess.run([sys.executable,str(root/'source/build_day3_web.py'),'--output',str(rebuilt)],check=True)
    if rebuilt.read_bytes() != build.read_bytes():
        raise SystemExit('Source changed since browser verification. Rebuild and retest first.')

for name in ['README','KnownIssues','Playtest','Verification']:
    shutil.copyfile(docs/(name+'.txt'),output/(name+'.txt'))
shutil.copyfile(docs/'Sources.txt',sources/'Sources.txt')
for name in ['art_v5/source/generation_prompts.json','art_v4/README.txt','source/build_day3_media.py']:
    shutil.copyfile(root/name,sources/Path(name).name)
files = {'preview.html','source/build_day3_web.py','source/build_day3_media.py','source/symbol_paths.json','source/check_web_release.cjs'}
files.update(re.findall(r'<script src="([^"]+)"',(root/'preview.html').read_text(encoding='utf-8')))
for pattern in ['art_v5/backgrounds/*.png','art_v5/textures/*.png','unity/Assets/Resources/Day3/*.png','unity/Assets/Resources/Day3/*.wav']:
    files.update(p.relative_to(root).as_posix() for p in root.glob(pattern))
files.update('art_day02/renders/'+name+'.png' for name in ['PROP_WINDWHEEL','PROP_BELL_SMALL','CHR_STONE_LION'])
with ZipFile(sources/'WebSource.zip','w',ZIP_DEFLATED,compresslevel=6) as archive:
    for name in sorted(files):
        archive.write(root/name,name)
manifest = output/'SHA256.json'
payload = sorted(p for p in output.rglob('*') if p.is_file() and p != manifest)
checks = {p.relative_to(output).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in payload}
manifest.write_text(json.dumps(checks,indent=2,ensure_ascii=False),encoding='utf-8')
target = output.parent/'神笔绘燕京-网页交付版.zip'
with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=6) as archive:
    for p in [*payload,manifest]:
        archive.write(p,p.relative_to(output))
with ZipFile(target) as archive:
    assert archive.testzip() is None
    for name,digest in checks.items():
        assert hashlib.sha256(archive.read(name)).hexdigest() == digest
print(target)
