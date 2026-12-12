# Fond de Metz : maquette nettoyée, recadrée à 720 de haut ; sous la ligne du sol, la Moselle
# (c'est ce qu'on voit dans les trous du parcours).
import sys
from PIL import Image, ImageDraw
src, dst = sys.argv[1], sys.argv[2]
decal = int(sys.argv[3]) if len(sys.argv) > 3 else 4  # remonte l'image pour que son sol tombe sur celui du jeu (y = 576)
brut = Image.open(src).convert('RGB')
im = Image.new('RGB', (brut.width, 720)); im.paste(brut.crop((0, decal, brut.width, min(brut.height, decal + 720))), (0, 0))
d = ImageDraw.Draw(im); SOL = 578
haut, bas = (43, 127, 169), (22, 70, 104)
for y in range(SOL, 720):
    k = (y - SOL) / (720 - SOL); c = tuple(round(a + (b - a) * k) for a, b in zip(haut, bas))
    d.rectangle((0, y, im.width, y), fill=c)
for n in range(120):
    x = (n * 397) % im.width // 4 * 4; y = SOL + 8 + (n * 53) % (720 - SOL - 16) // 4 * 4
    d.rectangle((x, y, x + 16 + (n % 3) * 8 - 1, y + 3), fill=(80, 175, 209) if y < 650 else (65, 157, 194))
im.save(dst, 'WEBP', quality=90, method=6)
