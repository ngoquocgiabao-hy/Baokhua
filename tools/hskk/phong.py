# Cắt phông Hán và Việt chỉ còn chữ đang dùng: python3 phong.py. PHẢI chạy lại khi thêm chữ Hán mới
# Chạy trong thư mục nháp ngoài repo (xem hskk/GHI_CHU.md).
import os; REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
import glob,re,json,subprocess
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
src=open(REPO+'/hskk/bai.js').read()+open(REPO+'/hskk/app.js').read()+open(REPO+'/hskk/canh.js').read()+open(REPO+'/hskk/index.html').read()
han=set(re.findall('[\u4e00-\u9fff，。？！…、“”]',src))
css=open('node_modules/lxgw-wenkai-webfont/lxgwwenkai-regular.css').read()
parts=[];con=set(han)
for i,m in enumerate(re.finditer(r"url\(['\"]?([^)'\"]+\.woff2).*?unicode-range:\s*([^;}]+)",css,re.S)):
    f='node_modules/lxgw-wenkai-webfont/'+m[1].lstrip('./')
    try: t=TTFont(f)
    except Exception as e: print(f,e);continue
    c=set(map(chr,t.getBestCmap()))&con
    if not c: continue
    con-=c
    o=subset.Options();o.hinting=False;o.layout_features=[];o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx','meta','STAT']
    s=subset.Subsetter(o);s.populate(text=''.join(c));s.subset(t);t.flavor=None;p=f'p{i}.ttf';t.save(p);parts.append(p)
print(len(han),len(parts),'thieu',con)
m=Merger().merge(parts);m.flavor='woff2';m.save(REPO+'/hskk/phong/kai.woff2')
viet=''.join(chr(c) for c in list(range(32,127))+list(range(0xa0,0x180))+[0x1a0,0x1a1,0x1af,0x1b0]+list(range(0x1cd,0x1dd))+list(range(0x1ea0,0x1efa))+[0x2013,0x2018,0x2019,0x201c,0x201d,0x2026,0xb7,0x1f8,0x1f9])
for w in(500,700):
    ps=[]
    seen=set()
    for k in('latin','latin-ext','vietnamese'):
        t=TTFont(f'node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-{k}-{w}-normal.woff2');c=(set(map(chr,t.getBestCmap()))&set(viet))-seen;seen|=c
        o=subset.Options();o.hinting=False;o.layout_features=['kern'];o.drop_tables+=['GSUB','GDEF','STAT'];s=subset.Subsetter(o);s.populate(text=''.join(c));s.subset(t);t.flavor=None;p=f'b{w}{k}.ttf';t.save(p);ps.append(p)
    print(w,'thieu',set(viet)-seen)
    m=Merger().merge(ps);m.flavor='woff2';m.save(REPO+f'/hskk/phong/bvp-{w}.woff2')
