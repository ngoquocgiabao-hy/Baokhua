"""Ghép ảnh rời của tools/cast/ca.js thành khach.webp và do.webp (gọi từ ca.js)."""
import sys
from PIL import Image
src, ng, ni, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
W, H, K = 240, 300, 148
s = Image.new('RGBA', (W * ng, H * 3))
for r in range(3):
    for c in range(ng): s.paste(Image.open(f'{src}/g_{r}_{c}.png').convert('RGBA').resize((W, H), Image.LANCZOS), (c * W, r * H))
s.save(f'{out}/khach.webp', quality=80, method=6)
rows = -(-ni // 6); s = Image.new('RGBA', (K * 6, K * rows))
for i in range(ni): s.paste(Image.open(f'{src}/i_{i}.png').convert('RGBA').resize((K, K), Image.LANCZOS), (i % 6 * K, i // 6 * K))
s.save(f'{out}/do.webp', quality=84, method=6)
