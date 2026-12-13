# Tuiles de Metz en pixel art 16×16 (affichées ×4), palette relevée sur la maquette
# « Metz Pixel Adventure ». Sortie : assets/metz/tuiles.png, une tuile par code T (1 à 8).
import sys
from PIL import Image
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
C = {k: H(v) for k, v in dict(
    o='#1a0f0a', h1='#eff93e', h2='#c3e105', h3='#a7d002', h4='#66a105', h5='#306507',
    m='#432825', m2='#552e24', t1='#c46820', t2='#9b4d24', t3='#7c4028', t4='#8b4526',
    b0='#0a0301', b1='#e59024', b2='#a54213', b3='#712a0e', b4='#441909',
    j1='#fbdf62', j2='#fcc501', j3='#be7b0e', or1='#f2873a', or2='#e8641b', or3='#a8430e', iv='#fff6e0',
    v1='#c9a46a', v2='#b08d57', v3='#8c6c3c',
    p1='#e8e419', p2='#95c949', p3='#4f870f', pd1='#cf7e0f', pd2='#c6610e', pd3='#83350d', po='#230f06',
    k1='#f6b45c', k2='#d98a35', k3='#a85c1f', k4='#6e3812',
    n1='#e8cb85', n2='#d76d0b', n3='#a8520a', n4='#63280d', n5='#18151c', n6='#87644b',
).items()}
# Palette d'une autre ville : JSON {clé: couleur} en 2e argument
if len(sys.argv) > 2:
    import json
    C.update({k: H(v) for k, v in json.loads(sys.argv[2]).items()})
def tuile(f):
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); px = im.load()
    for y in range(16):
        for x in range(16):
            c = f(x, y)
            if c: px[x, y] = C[c]
    return im
def terre(x, y):
    # briques arrondies 16×8 décalées d'une demi-brique une rangée sur deux
    ry = y % 8; dx = (x + (8 if (y // 8) % 2 else 0)) % 16
    if ry == 7 or dx == 15: return 'm'
    if (dx in (0, 14)) and ry in (0, 6): return 'm2'
    if ry == 0: return 't1'
    if ry == 6: return 't3'
    if dx == 0: return 't1'
    if dx == 14: return 't3'
    if (x * 7 + y * 13) % 23 == 0: return 't4'
    return 't2'
def sol(x, y):
    pointe = [7, 9, 6, 8, 7, 6, 9, 7, 6, 8, 9, 6, 7, 9, 7, 6][x]
    if y == 0: return 'h1' if x % 5 == 2 else 'h2'
    if y < 3: return 'h2' if (x + y) % 4 else 'h1'
    if y < 5: return 'h3' if (x + y) % 3 else 'h4'
    if y < pointe: return 'h4'
    if y == pointe: return 'h5'
    return terre(x, y + 8)
def brique(x, y):
    if x in (0, 15) or y in (0, 15): return 'b0'
    ry = (y - 1) % 5; dx = (x - 1 + (4 if ((y - 1) // 5) % 2 else 0)) % 7
    if ry == 4 or dx == 6: return 'b4'
    if ry == 0: return 'b1'
    if ry == 3 or dx == 5: return 'b3'
    return 'b2'
FLEUR = ['..j.j.', '.jjjj.', 'jjoojj', 'jjoojj', '.jjjj.', '..j.j.']
def capsule(x, y, vide=False):
    if x in (0, 15) or y in (0, 15): return 'o'
    if (x, y) in ((2, 2), (13, 2), (2, 13), (13, 13)): return 'o' if not vide else 'v3'
    if vide: return 'v1' if y == 1 or x == 1 else 'v3' if y == 14 or x == 14 else 'v2'
    if 5 <= x <= 10 and 5 <= y <= 10:
        k = FLEUR[y - 5][x - 5]
        return {'j': 'j2', 'o': 'or2', '.': 'iv'}[k]
    if (x in (4, 11) and 5 <= y <= 10) or (y in (4, 11) and 5 <= x <= 10): return 'o'
    haut = y < 8
    if y == 1 or x == 1: return 'or1' if haut else 'j1'
    if y == 14 or x == 14: return 'or3' if haut else 'j3'
    return 'or2' if haut else 'j2'
def tonneau(x, y):
    bord = 2 if y in (0, 15) else 1 if y in (1, 14) else 0
    if x < bord or x > 15 - bord: return None
    if x == bord or x == 15 - bord or y in (0, 15): return 'n5'
    if y in (3, 4, 11, 12): return 'n6' if y in (3, 11) else 'n5'
    if x in (5, 10): return 'n4'
    if y == 1: return 'n1'
    return 'n2' if x < 8 else 'n3'
def plateforme(x, y):
    if y == 0: return 'po'
    if y < 3: return 'p1' if (x + y) % 5 else 'p2'
    if y < 5: return 'p2' if (x * 3 + y) % 4 else 'p3'
    pointe = [6, 5, 6, 7, 5, 6, 7, 6, 5, 6, 7, 5, 6, 5, 7, 6][x]
    if y < pointe: return 'p3'
    if y == 15: return 'po'
    dx = x % 8
    if dx == 7 or (y == 14 and dx in (0, 6)): return 'po' if y > pointe else 'p3'
    if y == pointe + 1 or dx == 0: return 'pd1'
    if y == 14 or dx == 6: return 'pd3'
    return 'pd2'
def caisse(x, y):
    # caisse en bois des maquettes : cadre, planches et croix en X
    if x in (0, 15) or y in (0, 15): return 'o'
    if x in (1, 14) or y in (1, 14): return 'k1' if (x == 1 or y == 1) else 'k3'
    if x in (2, 13) or y in (2, 13): return 'k4'
    d = min(abs(x - y), abs(x + y - 15))
    if d <= 1: return 'k1'
    if d == 2: return 'k4'
    return 'k2' if y % 4 != 3 else 'k3'
tuiles = [lambda x, y: None, sol, terre, brique, capsule, lambda x, y: capsule(x, y, True), tonneau, plateforme, caisse]
atlas = Image.new('RGBA', (16 * len(tuiles), 16))
for i, f in enumerate(tuiles): atlas.paste(tuile(f), (16 * i, 0))
atlas.save(sys.argv[1])
