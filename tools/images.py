"""Prepares the site pictures: photos (scratch/gen), app screens (scratch/app), scene views for the 'close your eyes' block.
Run: python -I tools/images.py"""
import glob, os
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = lambda n: os.path.join(ROOT, 'scratch', 'gen', n)
out = os.path.join(ROOT, 'public', 'img')
for d in ('', 'app', 'scene'): os.makedirs(os.path.join(out, d), exist_ok=True)

def save(im, name, w, q=84):
    im = im.convert('RGB')
    if im.width > w: im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name), quality=q, optimize=True, progressive=True)
    print(name, im.size, os.path.getsize(os.path.join(out, name)) // 1024, 'KB')

hero = Image.open(G('hero.png'))
save(hero, 'hero.jpg', 2200)
w, h = hero.size
save(hero.crop((int(w * .24), 0, int(w * .80), h)), 'hero-m.jpg', 1000)   # the man and the lamp post, for phones
for n in ('read', 'hear', 'speak'): save(Image.open(G(n + '.png')), n + '.jpg', 1600)
for n in ('bazaar', 'label', 'table', 'street'): save(Image.open(G(n + '.jpg')), 'scene/' + n + '.jpg', 1000, 86)

def edge(shot, y):
    row = shot.crop((0, y, shot.width, y + 1)); px = list(row.getdata())
    med = tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))
    row.putdata([c if max(abs(c[i] - med[i]) for i in range(3)) < 14 else med for c in px])
    return row.filter(ImageFilter.BoxBlur(12))

for p in glob.glob(os.path.join(ROOT, 'scratch', 'app', '*-*.png')):
    shot = Image.open(p).convert('RGB').resize((780, 1688), Image.LANCZOS)
    TOP, BOTTOM = 88, 48   # room for the phone frame's status bar and home bar
    im = Image.new('RGB', (780, TOP + 1688 + BOTTOM))
    im.paste(edge(shot, 3).resize((780, TOP)), (0, 0)); im.paste(shot, (0, TOP)); im.paste(edge(shot, 1684).resize((780, BOTTOM)), (0, TOP + 1688))
    im.save(os.path.join(out, 'app', os.path.basename(p)[:-4] + '.webp'), quality=88, method=6)
print('app screens done')
