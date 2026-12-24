#!/usr/bin/env python3
"""Cắt sát viền và nén dáng Ā Bǎo: python3 tools/cast/poses_webp.py <thư mục PNG> <thư mục ra> [cao=420]"""
import glob, os, sys
from PIL import Image, ImageFilter
src, dst = sys.argv[1:3]; H = int(sys.argv[3]) if len(sys.argv) > 3 else 420
os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    im = Image.open(f).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox())
    if f.endswith('phao.png'): im = im.crop((0, 0, im.width, int(im.height * .84)))   # chân chìm dưới nước, trang vẽ sóng che mép
    # viền trắng kiểu nhãn dán: quần, giày đen không chìm vào nền tối
    r = max(3, im.height // 75); k = Image.new('RGBA', (im.width + 4 * r, im.height + 4 * r)); k.paste(im, (2 * r, 2 * r))
    a = k.getchannel('A')
    for _ in range(r): a = a.filter(ImageFilter.MaxFilter(3))
    a = a.filter(ImageFilter.GaussianBlur(.8)); v = Image.new('RGBA', k.size, (255, 255, 255, 0)); v.putalpha(a)
    im = Image.alpha_composite(v, k); im = im.crop(im.getchannel('A').getbbox())
    im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
    o = os.path.join(dst, os.path.basename(f)[:-4] + '.webp'); im.save(o, quality=82, method=6)
    print(o, im.size, os.path.getsize(o) // 1024, 'KB')
