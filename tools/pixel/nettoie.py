# Retire les éléments de jeu peints dans la maquette (pièces, blocs, plateformes flottantes)
import sys, json
from PIL import Image
src, dst, spec = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
im = Image.open(src).convert('RGB'); W, H = im.size; px = im.load()
est_ciel = lambda c: c[2] > 150 and c[2] > c[0] + 60
def ciel_ligne(y, x0, x1, ref=None):
    xs = range(*ref) if ref else list(range(max(0, x0 - 30), x0)) + list(range(x1, min(W, x1 + 30)))
    vals = [px[x, y] for x in xs if est_ciel(px[x, y])]
    if not vals: return None
    vals.sort(key=sum); return vals[len(vals) // 2]
for z in spec:
    x0, y0, x1, y1 = z['box']
    if z['mode'] in ('ciel', 'brun', 'jaune', 'nonvert'):
        dernier = None
        for y in range(y0, y1):
            c = ciel_ligne(y, x0, x1, z.get('ref'))
            if dernier and (not c or sum(abs(a - b) for a, b in zip(c, dernier)) > 24): c = dernier
            dernier = c
            for x in range(x0, x1):
                r, g, b = px[x, y]
                brun = r > g > b and r - b > 50
                jaune = (r > 150 and g > 90 and b < 110) or r + g + b < 260 or abs(r - g) < 20 and abs(g - b) < 20 and r > 200 and y > 137
                nonvert = not (g > r + 12 and g > b)
                m = z['mode']
                if c and (m == 'ciel' or (m == 'brun' and brun) or (m == 'jaune' and (jaune or brun)) or (m == 'nonvert' and nonvert)): px[x, y] = c
    elif z['mode'] == 'motif':
        # répète une bande verticale propre (façade, fenêtres) sur la zone à effacer
        sx0, sx1 = z['src']; bande = im.crop((sx0, y0, sx1, y1)); w = sx1 - sx0
        for x in range(x0, x1, w): im.paste(bande.crop((0, 0, min(w, x1 - x), y1 - y0)), (x, y0))
        px = im.load()
    else:
        dx, dy = z.get('dx', 0), z.get('dy', 0)
        im.paste(im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)), (x0, y0)); px = im.load()
im.save(dst)
