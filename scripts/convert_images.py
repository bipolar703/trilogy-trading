"""
Convert large PNG/JPEG gallery and hero images to WebP.
Keeps originals until code references are updated.
"""
from pathlib import Path
from PIL import Image
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

PYTHON = sys.executable
BASE = Path(__file__).parent.parent / "public"

# (directory, quality, max_dimension)
TARGETS = [
    (BASE / "hero",         82, 2400),
    (BASE / "fertilizers",  82, 2400),
    (BASE / "srf",          82, 2400),
    (BASE / "sulphur",      82, 2400),
    (BASE / "pozzolana",    82, 2400),
    (BASE / "metals",       82, 2400),
]

converted = []
skipped   = []

for folder, quality, max_dim in TARGETS:
    if not folder.exists():
        print(f"  SKIP (not found): {folder}")
        continue
    for src in sorted(folder.iterdir()):
        if src.suffix.lower() not in (".png", ".jpg", ".jpeg"):
            continue
        dst = src.with_suffix(".webp")
        if dst.exists():
            skipped.append(str(dst))
            continue
        try:
            img = Image.open(src).convert("RGBA" if src.suffix.lower() == ".png" else "RGB")
            # Downscale if wider than max_dim (keeps aspect ratio)
            if img.width > max_dim or img.height > max_dim:
                img.thumbnail((max_dim, max_dim), Image.LANCZOS)
            # PNGs with alpha need RGBA; save as WebP preserves transparency
            img.save(dst, "WEBP", quality=quality, method=6)
            ratio = round((1 - dst.stat().st_size / src.stat().st_size) * 100)
            print(f"  OK  {src.name:40s}  {src.stat().st_size//1024:6d} KB -> {dst.stat().st_size//1024:6d} KB  (-{ratio}%)")
            converted.append(str(dst))
        except Exception as e:
            print(f"  ERR {src.name}: {e}")

print(f"\nConverted: {len(converted)}  |  Already WebP (skipped): {len(skipped)}")
