#!/usr/bin/env python3
"""Dựng hotel/tu-dien-data.js từ hsk1..3.txt (nghĩa, Hán Việt), cau1..3.txt (câu mẫu), de-cuong.tsv (pinyin).
   python3 tools/tudien/dung.py [--in]     (--in: in từng câu kèm pinyin để đọc soát)
   Chữ nhiều nghĩa trong câu mẫu đánh dấu bằng số thứ tự trong đề cương: 花{357} tiêu tiền, 花{358} bông hoa."""
import re, sys, json, os, collections, unicodedata
from pypinyin import pinyin, Style
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
loi = []
W = {}
for l in open(D + '/de-cuong.tsv', encoding='utf-8'):
    if l[0] == '#': continue
    n, lv, zh, py, pos = l.rstrip('\n').split('\t'); W[int(n)] = dict(n=int(n), lv=int(lv), zh=zh, py=py.replace('’', "'"), pos=pos, cau=[])
for L in (1, 2, 3):
    ws = [w for w in W.values() if w['lv'] == L]; ls = [l.rstrip('\n').split('|') for l in open(f'{D}/hsk{L}.txt', encoding='utf-8') if l.strip()]
    if len(ws) != len(ls): loi.append(f'cấp {L}: {len(ls)} dòng, cần {len(ws)}')
    for w, l in zip(ws, ls):
        if l[0] != w['zh'] or len(l) != 3 or len(l[2].split()) != len(l[0]): loi.append(f'lệch: {l} / {w["zh"]}')
        w['vi'], w['hv'] = l[1], l[2]
THEO = collections.defaultdict(list)
for w in W.values(): THEO[w['zh']].append(w)
MAC = {'点': 33, '还': 67, '会': 82, '只': 975, '长': 314, '得': 332, '地': 333, '过': 351, '过去': 350}   # không đánh dấu thì hiểu là
# từ ghép ngoài danh sách (để tách từ và đọc đúng)
THEM = {}
for l in open(D + '/them.tsv', encoding='utf-8'):
    if l.strip() and l[0] != '#': a = l.rstrip('\n').split('\t'); THEM[a[0]] = a[1]
MAXL = max(map(len, list(THEO) + list(THEM)))
TONE = {c: (b, t) for b, s in {'a': 'āáǎà', 'e': 'ēéěè', 'i': 'īíǐì', 'o': 'ōóǒò', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}.items() for t, c in enumerate(s, 1)}
def thanh(py):
    r = [TONE[c][1] for c in unicodedata.normalize('NFC', py) if c in TONE]; return r[0] if r else 0
def bd(py, t):   # đặt lại thanh cho 'bu', 'yi'
    b = {'b': 'bu', 'y': 'yi'}[py[0]]; v = b[1]; return b[0] + ('ūúǔù' if v == 'u' else 'īíǐì')[t - 1]
def tach(s):
    out, i = [], 0
    while i < len(s):
        if s[i] == '{': j = s.index('}', i); out[-1][1] = int(s[i + 1:j]); i = j + 1; continue
        if s[i] == '_': i += 1; continue   # ngắt từ
        if not '\u4e00' <= s[i] <= '\u9fff': out.append([s[i], None]); i += 1; continue
        for k in range(min(MAXL, len(s) - i), 0, -1):
            z = s[i:i + k]
            if z in THEO or z in THEM or k == 1: out.append([z, None]); i += k; break
    return out
def doc(tk):
    """gắn từ và pinyin cho dãy từ đã tách"""
    r = []
    for z, n in tk:
        if not '\u4e00' <= z[0] <= '\u9fff': r.append((z, None, None)); continue
        w = None
        if z in THEO:
            c = THEO[z]
            if n == 0: r.append((z, c[0], 'bu')); continue   # 不 đọc nhẹ: 远不远, 吃不完
            if n: w = W[n]; assert w['zh'] == z, (z, n)
            elif len(c) == 1: w = c[0]
            elif z in MAC: w = W[MAC[z]]
            else: loi.append(f'chưa đánh dấu nghĩa của {z}')
        if z in THEM and (w is None): py = THEM[z]
        elif w: py = w['py']
        else: py = ''.join(x[0] for x in pinyin(z, style=Style.TONE)); loi.append(f'chữ ngoài danh sách, chưa có trong them.tsv: {z} ({py})')
        r.append((z, w, py))
    # biến điệu 不, 一 viết như sách dạy
    for i, (z, w, py) in enumerate(r):
        if z in ('不', '一') and py and py != 'bu':
            nx = next((x[2] for x in r[i + 1:i + 2] if x[2]), None); t = thanh(nx) if nx else 0
            so = i + 1 < len(r) and r[i + 1][0] in ('月', '号', '日', '九', '八', '楼') or (i and r[i - 1][0] in ('第', '十', '零'))
            if z == '不': r[i] = (z, w, bd('b', 2 if t == 4 else 4))
            elif not so and nx: r[i] = (z, w, bd('y', 2 if t == 4 or r[i + 1][0] == '个' else 4) if t else ('yí' if r[i + 1][0] == '个' else 'yī'))
    return r
DAU = {'。': '.', '，': ',', '？': '?', '！': '!', '：': ':', '“': '“', '”': '”', '、': ',', '——': ' – '}
def viet(r):
    s, hoa, tr = '', True, ''
    for z, w, py in r:
        if py is None:
            p = DAU.get(z, z)
            if z == '“': s += ' ' + p; hoa = True; continue
            s = s.rstrip() + p
            if z in '。？！': hoa = True
            continue
        if hoa: py = py[0].upper() + py[1:]; hoa = False
        py = py.split('/')[0]   # 谁 shéi/shuí: câu mẫu dùng shéi
        noi = z == '们' or (z in '十百千万' and tr and tr in '一二三四五六七八九十两几')   # 孩子们 háizimen, 二十 èrshí
        s += ('' if not s or s.endswith('“') or noi else ' ') + py; tr = z
    return s
CAU = []
for L in (1, 2, 3):
    for l in open(f'{D}/cau{L}.txt', encoding='utf-8'):
        if not l.strip(): continue
        zh, vi = l.rstrip('\n').split('|'); r = doc(tach(zh)); sach = re.sub(r'\{\d+\}|_', '', zh)
        ws = [w for _, w, _ in r if w]; muc = max([w['lv'] for w in ws] + [L]); k = len(CAU)
        CAU.append(dict(zh=sach, py=viet(r), vi=vi, lv=muc, n=len(sach)))
        for w in {w['n']: w for w in ws}.values(): w['cau'].append(k)
EP = {403: '超市在酒店后面。', 956: '服务员正在打扫房间。', 992: '桌子和椅子都是新的。'}   # hậu tố: chỉ định câu có từ chứa nó
for n, z in EP.items(): W[n]['cau'].append(next(k for k, c in enumerate(CAU) if c['zh'] == z))
thieu = [f"{w['n']}{w['zh']}" for w in W.values() if not w['cau']]
if thieu: loi.append(f'{len(thieu)} từ chưa có câu: ' + ' '.join(thieu))
tr = [z for z, c in collections.Counter(c['zh'] for c in CAU).items() if c > 1]
if tr: loi.append('câu trùng: ' + ' '.join(tr))
if '--in' in sys.argv:
    for c in CAU: print(c['zh'], '|', c['py'], '|', c['vi'])
for w in W.values(): w['_het'] = list(w['cau'])
for w in W.values():   # mỗi từ 2 câu: dễ trước, ngắn trước; ưu tiên câu soạn ở đúng cấp của từ
    w['cau'] = sorted(w['cau'], key=lambda k: (CAU[k]['lv'] > w['lv'], CAU[k]['n'] < 5, CAU[k]['lv'] != w['lv'], CAU[k]['n']))[:2]
if loi: print('\n'.join(dict.fromkeys(loi)), file=sys.stderr); print(len(loi), 'chỗ cần sửa', file=sys.stderr); sys.exit(1)
# thứ tự học: mỗi bước chọn câu có ít từ mới nhất (ưu tiên từ hay gặp), nên từ mới luôn nằm trong câu mà các từ khác đã biết
TRONG = [sorted({w['n'] for w in W.values() if k in w['_het']}) for k in range(len(CAU))]
GAP = collections.Counter(n for t in TRONG for n in t); biet, HOC = set(), []
# 60 từ đầu xếp tay như người dạy: chào hỏi, tên, người, số đếm, rồi mới để máy xếp theo câu
DAU = '你好 谢谢 不客气 再见 我 你 是 不 中国 人 老师 学生 他 她 叫 什么 名字 吗 您 对不起 没关系 很 好 忙 也 我们 有 没有 朋友 爸爸 妈妈 家 一 二 三 四 五 六 七 八 九 十 这 那 的 个 几 岁 去 来 哪儿 吃 喝 水 茶 想 要 今天 明天 工作'.split()
for z in DAU:
    w = next((w for w in W.values() if w['zh'] == z and w['n'] not in biet), None)
    if not w: print('không có trong đề cương cấp 1–3:', z); continue
    k = min((k for k, t in enumerate(TRONG) if w['n'] in t), key=lambda k: (CAU[k]['lv'] > w['lv'], sum(n not in biet and n != w['n'] for n in TRONG[k]), CAU[k]['n']))
    HOC.append((w['n'], k)); biet.add(w['n']); w['cau'] = [k] + [x for x in w['cau'] if x != k][:1]
for L in (1, 2, 3):
    can = {w['n'] for w in W.values() if w['lv'] == L}
    while can - biet:
        ds = [(CAU[k]['lv'] > L, len(m), -sum(GAP[n] for n in m) / len(m), CAU[k]['n'], k, m) for k, t in enumerate(TRONG) for m in [[n for n in t if n not in biet and W[n]['lv'] <= L]] if m]
        *_, k, m = min(ds)
        if CAU[k]['lv'] > L: print('từ chỉ có câu khó hơn cấp:', [W[n]['zh'] for n in m], CAU[k]['zh'])
        for n in sorted(m, key=lambda n: (-GAP[n], n)): HOC.append((n, k)); biet.add(n); W[n]['cau'] = [k] + [x for x in W[n]['cau'] if x != k][:1]
assert len(HOC) == len(W)
dung = sorted({k for w in W.values() for k in w['cau']}); moi = {k: i for i, k in enumerate(dung)}
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
with open(ROOT + '/hotel/tu-dien-data.js', 'w', encoding='utf-8') as f:
    f.write('/* TỰ SINH bằng tools/tudien/dung.py, đừng sửa tay. 1.000 mục từ HSK 3.0 cấp 1–3 (đề cương 11/2025) và câu mẫu.\n'
            '   TU: [số, cấp, chữ Hán, pinyin, nghĩa Việt, Hán Việt, từ loại, [câu mẫu]] · CAU: [chữ Hán, pinyin, nghĩa] */\n(function (r) {\n'
            "'use strict';\nconst TU = [\n" + ',\n'.join(js([w['n'], w['lv'], w['zh'], w['py'], w['vi'], w['hv'], w['pos'], [moi[k] for k in w['cau']]]) for w in W.values()) +
            '\n];\nconst CAU = [\n' + ',\n'.join(js([CAU[k]['zh'], CAU[k]['py'], CAU[k]['vi']]) for k in dung) + '\n];\n'
            "const HOC = " + js([n for n, _ in HOC]) + ";   // thứ tự học\nconst X = { TU, CAU, HOC };\nif (typeof module !== 'undefined' && module.exports) module.exports = X; else r.BKTuDien = X;\n})(typeof self !== 'undefined' ? self : this);\n")
print(f"{len(W)} từ, {len(CAU)} câu soạn, dùng {len(dung)} câu; {os.path.getsize(ROOT + '/hotel/tu-dien-data.js') // 1024} KB")
