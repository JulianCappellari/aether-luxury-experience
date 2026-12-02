"""Generate an AVIF twin for every WebP under public/assets/aether (idempotent).

Run: python scripts/make-avif.py
<picture> sources in ResponsivePicture point at the same name with .avif, so
every .webp rendition must have its .avif twin; this script guarantees it.
Source is the shipped WebP (the PNG originals are not needed for AVIF at this quality).
"""
import os
import sys
from PIL import Image

ROOT = os.path.join('public', 'assets', 'aether')
QUALITY = 58
made = skipped = saved_webp = saved_avif = 0

for base, _dirs, files in os.walk(ROOT):
    for name in files:
        if not name.endswith('.webp'):
            continue
        src = os.path.join(base, name)
        dst = src[:-5] + '.avif'
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            skipped += 1
            continue
        im = Image.open(src)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA') else 'RGB')
        im.save(dst, 'AVIF', quality=QUALITY, speed=6)
        made += 1
        saved_webp += os.path.getsize(src)
        saved_avif += os.path.getsize(dst)

print(f'AVIF made={made} skipped={skipped} webp={saved_webp // 1024} KB -> avif={saved_avif // 1024} KB')
sys.exit(0)
