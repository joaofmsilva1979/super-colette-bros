# Fond d'une ville à partir de sa maquette déjà nettoyée (nettoie.py) :
# recadrage à 720 de haut (decal remonte l'image pour caler son sol sur y = 578),
# bande de premier plan redessinée au même grain (haie ou eau) là où la maquette avait des éléments de jeu,
# puis l'eau sous le sol, visible dans les trous du parcours.
# usage : fond_ville.py <maquette nettoyée> <sortie.webp> <spec.json>
import sys, json, math
from PIL import Image, ImageDraw
src, dst, spec = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
SOL, G = 578, 4
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
brut = Image.open(src).convert('RGB')
decal = spec.get('decal', 0)
im = Image.new('RGB', (brut.width, 720)); im.paste(brut.crop((0, decal, brut.width, min(brut.height, decal + 720))), (0, 0))
d = ImageDraw.Draw(im)
W = im.width

def bruit(x, k):
    # relief doux et déterministe, au grain des pixels
    return math.sin(x * 0.021 + k) * 0.6 + math.sin(x * 0.057 + k * 2.3) * 0.4

def haie(b):
    v = [H(c) for c in b['verts']]  # du plus foncé au plus clair
    for x in range(b['x0'], b['x1'], G):
        haut = b['y'] + round(bruit(x, 1) * b.get('relief', 14) / G) * G
        for y in range(haut, SOL, G):
            prof = (y - haut) / max(1, SOL - haut)
            n = (x * 7 + y * 13) % 11
            c = v[2] if prof < 0.18 and n < 7 else v[1] if prof < 0.55 else v[0]
            if n == 0 and prof > 0.2: c = v[2]
            d.rectangle((x, y, x + G - 1, y + G - 1), fill=c)
        d.rectangle((x, haut - G, x + G - 1, haut - 1), fill=v[0])
        for f in b.get('fleurs', []):
            if (x // G * 37 + int(f[1:3], 16)) % 29 == 0:
                fy = haut + G * ((x // G) % 3)
                d.rectangle((x, fy, x + 2 * G - 1, fy + 2 * G - 1), fill=H(f))

def eau(b, y0, y1, x0, x1):
    haut, bas = H(b['eau'][0]), H(b['eau'][1])
    for y in range(y0, y1, G):
        k = (y - y0) / max(1, y1 - y0); c = tuple(round(a + (bb - a) * k) for a, bb in zip(haut, bas))
        d.rectangle((x0, y, x1 - 1, y + G - 1), fill=c)
    reflet = H(b['eau'][2])
    for n in range(int((x1 - x0) * (y1 - y0) / 2600)):
        x = x0 + (n * 397) % max(1, x1 - x0) // G * G; y = y0 + G + (n * 53) % max(1, y1 - y0 - 2 * G) // G * G
        d.rectangle((x, y, x + 4 * G + (n % 3) * 2 * G - 1, y + G - 1), fill=reflet)

for b in spec.get('bandes', []):
    if b['type'] == 'haie': haie(b)
    elif b['type'] == 'eau': eau(b, b['y'], SOL, b['x0'], b['x1'])
eau(spec, SOL, 720, 0, W)
im.save(dst, 'WEBP', quality=90, method=6)
