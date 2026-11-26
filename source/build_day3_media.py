"""Bake original sound cues and journal thumbnails from the game's art."""
import json
import math
import random
import re
import struct
import wave
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
out = root / 'unity/Assets/Resources/Day3'
out.mkdir(parents=True, exist_ok=True)
paths = json.loads((root / 'source/symbol_paths.json').read_text())
for symbol, model in [('wind','PROP_WINDWHEEL'), ('ring','PROP_BELL_SMALL'), ('stop','CHR_STONE_LION')]:
    image = Image.open(root / f'art_day02/renders/{model}.png').convert('RGB')
    image.thumbnail((320, 180))
    card = Image.new('RGB', (420, 180), '#f6ecda')
    card.paste(image, (100, (180-image.height)//2))
    pen = ImageDraw.Draw(card)
    cursor = start = (0, 0)
    for op, args in re.findall(r'([MLCZ])([^MLCZ]*)', paths[symbol]):
        nums = list(map(float, re.findall(r'-?\d+(?:\.\d+)?',args)))
        pts = list(zip(nums[::2], nums[1::2]))
        if op == 'M':
            cursor = start = pts[0]
            continue
        if op == 'C':
            controls = [cursor, *pts]
            line = [tuple(sum(math.comb(3,i)*(1-t)**(3-i)*t**i*p[k] for i,p in enumerate(controls)) for k in (0,1)) for t in [j/30 for j in range(31)]]
        else:
            line = [cursor, start if op == 'Z' else pts[-1]]
        pen.line([(x,y+40) for x,y in line],fill='#293747',width=4)
        cursor = line[-1]
    card.save(out / f'{symbol}.png')

rng = random.Random(3)
rate = 22050
for name,hz,duration,noise in [('draw',190,.13,.30),('build',340,.55,.08),('wake',510,.65,.01),('step',100,.12,.34),('windwheel',320,.9,.35),('bell',780,1.6,0),('morning',165,6,0),('gate',94,.65,.25),('ui',585,.18,0),('air',90,4,1)]:
    samples = bytearray()
    smooth = 0
    for i in range(round(rate*duration)):
        t = i/rate
        smooth = .91*smooth+.09*rng.uniform(-1,1)
        env = min(1,t/.012)*math.exp(-4*t/duration)*min(1,(duration-t)/.04)
        tone = sum(a*math.sin(2*math.pi*hz*f*t) for f,a in [(1,.6),(2.41,.24),(3.78,.12)])
        if name == 'air':
            env = math.sin(math.pi*t/duration)**2 * .2
        samples.extend(struct.pack('<h', int(24000*env*((1-noise)*tone+noise*smooth))))
    with wave.open(str(out/f'{name}.wav'),'wb') as wav:
        wav.setparams((1,2,rate,0,'NONE','not compressed'))
        wav.writeframes(samples)

