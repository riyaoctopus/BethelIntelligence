"""Make a WebP twin (name.jpg.webp / name.png.webp) of every large JPG/PNG under client/public.
The Express server sends the twin to browsers that accept WebP. Re-run after adding photos:  python scripts/optimize-images.py
Needs: pip install pillow"""
import os, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'client', 'public')
MAX_W, MIN_BYTES, Q = 1920, 40_000, 78
done = saved = 0
for base in ('uploads', 'images'):
    for r, ds, fs in os.walk(os.path.join(ROOT, base)):
        ds[:] = [d for d in ds if d != 'orig']
        for f in fs:
            if not f.lower().endswith(('.jpg', '.jpeg', '.png')): continue
            p = os.path.join(r, f); out = p + '.webp'; size = os.path.getsize(p)
            if size < MIN_BYTES or (os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(p)): continue
            try:
                im = Image.open(p); im.load()
                if im.width > MAX_W: im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
                if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'transparency' in im.info or im.mode in ('LA', 'PA') else 'RGB')
                im.save(out, 'WEBP', quality=Q, method=6)
            except Exception as e:
                print('skip', p, e); continue
            if os.path.getsize(out) > size * 0.85: os.remove(out); continue   # not worth it
            done += 1; saved += size - os.path.getsize(out)
print(f'{done} twins written, {saved/1e6:.1f} MB smaller to download')
