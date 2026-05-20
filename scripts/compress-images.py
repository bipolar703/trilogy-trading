import sys, os
sys.stdout.reconfigure(encoding='utf-8')
from PIL import Image

PUBLIC = "c:/Users/zexc/Desktop/trilogy-starter/public"

TARGETS = [
    ("sulphur/sulphur-6.webp",      1920, 72),
    ("sulphur.jpg",                  1920, 75),
    ("world-map.jpg",                1920, 75),
    ("product-fertilizers.jpg",      1200, 78),
    ("product-metals.jpg",           1200, 78),
    ("product-construction.jpg",     1200, 78),
    ("product-energy.jpg",           1200, 78),
    ("product-petrochemicals.jpg",   1200, 78),
    ("product-srf.jpg",              1200, 78),
]

for rel, max_w, quality in TARGETS:
    src = os.path.join(PUBLIC, rel)
    if not os.path.exists(src):
        print(f"SKIP: {rel}")
        continue
    before = os.path.getsize(src) / 1024
    img = Image.open(src)
    if img.width > max_w:
        ratio = max_w / img.width
        img = img.resize((max_w, int(img.height * ratio)), Image.LANCZOS)
    out = src if rel.endswith('.webp') else src.rsplit('.', 1)[0] + '.webp'
    img.save(out, 'WEBP', quality=quality, method=6)
    after = os.path.getsize(out) / 1024
    if out != src:
        os.remove(src)
        print(f"CONVERTED {rel} -> .webp  {before:.0f}KB -> {after:.0f}KB  ({100*(1-after/before):.0f}% saved)")
    else:
        print(f"COMPRESSED {rel}  {before:.0f}KB -> {after:.0f}KB  ({100*(1-after/before):.0f}% saved)")
