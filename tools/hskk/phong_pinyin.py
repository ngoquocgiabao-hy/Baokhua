# Cắt phông pinyin: python3 phong_pinyin.py
# Chạy trong thư mục nháp ngoài repo (xem hskk/GHI_CHU.md).
import os; REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
W=set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ ,.?!…'’()-āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈŌÓǑÒ")
ps=[];seen=set()
for k in('latin','latin-ext','vietnamese'):
    t=TTFont(f'node_modules/@fontsource/noto-sans/files/noto-sans-{k}-600-normal.woff2');c=(set(map(chr,t.getBestCmap()))&W)-seen;seen|=c
    if not c: continue
    o=subset.Options();o.hinting=False;o.layout_features=[];o.drop_tables+=['GSUB','GPOS','GDEF','STAT'];s=subset.Subsetter(o);s.populate(text=''.join(c));s.subset(t);t.flavor=None;p=f'n{k}.ttf';t.save(p);ps.append(p)
print('thieu',W-seen);m=Merger().merge(ps);m.flavor='woff2';m.save(REPO+'/hskk/phong/py-600.woff2')
