#!/usr/bin/env python3
"""Soát pinyin mọi giáo trình mẫu trong lop/index.html (GT_MAU, GT_NGHE) bằng pypinyin.
So từng âm tiết với các cách đọc có trong từ điển, chấp nhận biến điệu 一/不, thanh nhẹ, 儿 hoá; và với cách đọc
theo ngữ cảnh. In: LỖI (âm không có trong từ điển) và XEM LẠI (khác cách đọc theo ngữ cảnh). Có LỖI thì thoát mã 1.
Cài: pip install pypinyin · Chạy: python3 tools/test/lop-soat.py"""
import json, os, re, subprocess, sys, unicodedata
from pypinyin import pinyin, Style

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
JS = r"""
const s=require('fs').readFileSync(process.argv[1],'utf8');
const cut=n=>{const a=s.indexOf('const '+n+' = ['),b=s.indexOf('\n];',a)+3;return s.slice(a,b).replace('const '+n,'globalThis.'+n)};
eval(cut('GT_MAU'));eval(cut('GT_NGHE'));process.stdout.write(JSON.stringify([...GT_MAU,...GT_NGHE]));
"""
sets = json.loads(subprocess.check_output(['node', '-e', JS, os.path.join(ROOT, 'lop/index.html')]))
HAN = re.compile(r'[\u4e00-\u9fff]')
MARK = {'\u0304': '1', '\u0301': '2', '\u030c': '3', '\u0300': '4'}


def plain(p):
    """'Wǒ bú' -> 'wǒbú' : bỏ dấu câu, khoảng trắng, chữ hoa."""
    return re.sub(r"[^a-zà-ỹāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹḿ]", '', unicodedata.normalize('NFC', p.lower()))


def bare(p):
    d = unicodedata.normalize('NFD', p)
    return unicodedata.normalize('NFC', ''.join(c for c in d if c not in MARK))


def match(cands, s):
    """Khớp chuỗi pinyin với từng chữ Hán; trả về danh sách âm đã chọn, hoặc None."""
    if not cands:
        return [] if not s else None
    for c in cands[0]:
        if s.startswith(c):
            r = match(cands[1:], s[len(c):])
            if r is not None:
                return [c] + r
    return None


loi = xem = n = 0
for g in sets:
    if g['ngon_ngu'] != 'zh':
        continue
    seen = {}
    for b in g['bai']:
        for loai in ('tu', 'cau'):
            for it in b[loai]:
                n += 1
                han, py = it['han'], it.get('py', '')
                chars = HAN.findall(han)
                all_ = [r[0] if False else r for r in pinyin(''.join(chars), style=Style.TONE, heteronym=True)]
                ctx = [r[0] for r in pinyin(han, style=Style.TONE) if HAN.search(han) and not re.search(r'[^\w\u0300-\u036f]', r[0]) and r[0] not in ('WiFi',)]
                cands = []
                for i, (ch, rs) in enumerate(zip(chars, all_)):
                    c = list(dict.fromkeys(rs + [bare(r) for r in rs]))   # thanh nhẹ
                    if ch == '一': c = ['yī', 'yí', 'yì', 'yi']
                    if ch == '不': c = ['bù', 'bú', 'bu']
                    if ch == '儿': c += ['r']
                    cands.append(sorted(c, key=len, reverse=True))
                s = plain(re.sub(r'wifi', '', py, flags=re.I))
                got = match(cands, s)
                noi = f"{g['ten'][:28]} · {b['ten'][:24]} · {han} · {py}"
                if got is None:
                    loi += 1; print('LỖI     ', noi, '· từ điển:', ' '.join('/'.join(r) for r in all_)); continue
                # biến điệu 一 / 不
                for i, ch in enumerate(chars):
                    if ch in '一不' and i + 1 < len(chars) and got[i] not in ('yi', 'bu', 'yī'):
                        t4 = any('\u0300' in unicodedata.normalize('NFD', x) for x in [got[i + 1]]) or got[i + 1] == 'ge'
                        want = {'一': 'yí' if t4 else 'yì', '不': 'bú' if t4 else 'bù'}[ch]
                        if got[i] != want: loi += 1; print('LỖI biến điệu', noi)
                if len(ctx) == len(got):
                    diff = [f'{c}:{a}≠{x}' for c, a, x in zip(chars, got, ctx) if a != x and c not in '一不儿']
                    if diff: xem += 1; print('XEM LẠI ', noi, '·', ' '.join(diff))
                hv = it.get('hv')
                if hv and len(hv.split()) != len(chars): loi += 1; print('LỖI Hán Việt thiếu/thừa âm', noi, hv)
                if (han in seen) and seen[han] != (py, it['nghia'], hv): xem += 1; print('XEM LẠI trùng từ khác nghĩa/âm', noi, seen[han])
                seen[han] = (py, it['nghia'], hv)
print(f'{n} mục · {loi} lỗi · {xem} mục xem lại')
sys.exit(1 if loi else 0)
