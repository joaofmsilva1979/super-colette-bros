# Colette en pixel art : chaque image de assets/colette/ est réduite (pixel de 4 à l'écran),
# avec une palette commune de 28 couleurs pour qu'elle ne change pas de teinte en marchant.
import sys, glob, os
from PIL import Image
src, dst, P = sys.argv[1], sys.argv[2], 4
ECH = {'face_01': 0.95}
os.makedirs(dst, exist_ok=True)
imgs = {}
for f in sorted(glob.glob(f'{src}/colette_*.png')):
    n = os.path.basename(f)[8:-4]; i = Image.open(f).convert('RGBA'); s = ECH.get(n, 0.75)
    imgs[n] = i.resize((max(1, round(i.width * s / P)), max(1, round(i.height * s / P))), Image.LANCZOS)
planche = Image.new('RGB', (sum(i.width for i in imgs.values()), max(i.height for i in imgs.values())))
x = 0
for i in imgs.values():
    fond = Image.new('RGB', i.size, (128, 128, 128)); fond.paste(i, mask=i.split()[3].point(lambda v: 255 if v > 110 else 0))
    planche.paste(fond, (x, 0)); x += i.width
pal = planche.quantize(28, method=Image.MEDIANCUT)
for n, i in imgs.items():
    a = i.split()[3].point(lambda v: 255 if v > 110 else 0)
    rgb = i.convert('RGB').quantize(palette=pal, dither=Image.NONE).convert('RGB')
    Image.merge('RGBA', (*rgb.split(), a)).save(f'{dst}/colette_{n}.png')
print(len(imgs), 'images')
