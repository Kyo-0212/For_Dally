"""Build a self-contained flower card with Python 3."""
from pathlib import Path
from math import sin, cos, pi, hypot
import random
import json
from html import escape

NAME = "Dally"
rng = random.Random(47)
pixels = {}


def dot(x, y, color, light=1):
    pixels[round(x), round(y)] = ''.join(
        f'{min(255, int(c*light)):02x}' for c in color)


def blade(x, y, dx, dy, width, color, bend=0, kind='leaf'):
    length = hypot(dx, dy)
    nx, ny = -dy/length, dx/length
    for i in range(int(length*3)):
        t = i/(length*3)
        w = width*sin(pi*t)**(.55 if kind == 'bud' else .85)
        for j in range(-int(w*2), int(w*2)+1):
            u = j/(2*w+.01)
            offset = bend*sin(pi*t) + j/2
            light = .49 + .41*t + .16*u
            if kind == 'petal':
                light = .43 + .62*t + .21*abs(u) + .15*sin(u*8+t*4)
                if abs(u) < .09 or abs(u) > .89:
                    light += .36
                if .3 < t < .7 and rng.random() < .05:
                    light *= .45
            elif abs(u) < .12:
                light += .28
            dot(x+t*dx+offset*nx, y+t*dy+offset*ny, color, light)


def take_pixels():
    result = [[x,y,c] for (x,y),c in pixels.items()]
    pixels.clear()
    return result


# The first bud is the butterfly's landing point.
flowers = [(82,103,25,.22),(83,32,21,-.22),(54,66,23,.25),
           (108,63,24,-.32),(27,88,17,.25),(139,85,18,-.2),
           (44,111,23,-.16),(117,110,24,.28),
           (43,37,16,-.38),(120,33,16,.33),(24,59,14,-.16),
           (140,60,14,.28),(81,71,14,.12),(68,131,13,-.26),
           (98,130,13,.34)]
buds = [(25,36),(61,26),(98,16),(133,40),(21,72),(142,72)]
layers = {'stems': [], 'flowers': []}
for index,(x,y) in enumerate([f[:2] for f in flowers]+buds):
    bend = rng.uniform(-7,7) if index else 2
    def axis(h):
        t=(176-h)/(176-y)
        return 82+(x-82)*t**1.4+bend*sin(t*pi)
    for h in range(y,177):
        a=axis(h)
        dot(a-1,h,(42,91,46))
        dot(a,h,(116,177,74))
        dot(a+1,h,(61,119,42))
    stalk = take_pixels()
    leaves = []
    for j in range(3):
        h = [155,135,126][j] if not index else round(y+(165-y)*(.2+j*.31)+rng.uniform(-5,5))
        side=(-1)**(index+j+1)
        dx=side*min(rng.uniform(15,33),77-abs(axis(h)-82))
        blade(0,0,dx,-rng.uniform(8,22),rng.uniform(3,6),
              (rng.randrange(65,134),rng.randrange(132,194),73),-side*rng.uniform(2,8))
        leaves.append([axis(h),h,side,take_pixels()])
    if index>=len(flowers):
        dx=(x-82)*.16
        blade(0,0,dx,-15,5,(255,223,133),1,'bud')
        blade(0,0,dx*.9,-11,3,(134,173,71),-1)
    layers['stems'].append([x,y,bend,stalk,leaves,take_pixels()])

# The landing bud opens first, followed by the lower, side and crown lilies.
opening = [8.42, 10.12, 9.38, 9.54, 9.13, 9.24, 8.84, 8.98,
           9.87, 10.01, 9.63, 9.75, 9.46, 8.65, 8.75]
for index,(x,y,r,angle) in enumerate(flowers):
    gold = (255,182,31) if index in (0,1,2,7,9,10,12,13) else (255,241,189)
    petals = []
    for i in [0,2,4,1,5,3]:
        a = (angle+i*pi/3+pi)%(2*pi)-pi
        length = r*rng.uniform(.94,1.07)
        blade(0,0,0,-length,r*(.31 if i%2 else .39),
              gold,rng.uniform(-.11,.11)*r,'petal')
        for j in range(12):
            dot(rng.uniform(-.16,.16)*r,-rng.uniform(.19,.55)*r,(159,77,16))
        petals.append([a, take_pixels()])
    for i in range(6):
        a = i*pi/3+.25
        for j in range(int(r*rng.uniform(.28,.47))):
            u,v=j*sin(a),-j*cos(a)
            dot(u,v,(255,246,164))
        for dx,dy in [(0,0),(1,0),(-1,0),(0,1)]:
            dot(u+dx,v+dy,(217,89,13))
        dot(u,v-1,(255,174,23))
    layers['flowers'].append([x,y,angle,opening[index],petals,take_pixels()])

root = Path(__file__).resolve().parent
out = root/'public'
out.mkdir(exist_ok=True)

page = (root/'card.html').read_text(encoding='utf8')
# Opening the source template forwards to the built card. Only run JS after substitution.
page = page.replace('<meta http-equiv="refresh" content="0;url=public/index.html">', '')
before, source = page.split('<script type="text/template">', 1)
script, after = source.split('</script>', 1)
script = script.replace('BOUQUET_DATA', json.dumps(layers))
script = script.replace('CAT_ANIMATION', (root/'kitten.js').read_text(encoding='utf8'))
(out/'animation.js').write_text(script, encoding='utf8')
page = before + '<script src="animation.js"></script>' + after
(out/'index.html').write_text(page.replace('RECIPIENT', escape(NAME)), encoding='utf8')
