# Máy nghe lại (paraformer) xem có đúng chữ không, ghi nghe.json: python3 nghe.py 1
# Chạy trong thư mục nháp ngoài repo (xem hskk/GHI_CHU.md).
import os; REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
import json,sys,glob,re,numpy as np,soundfile as sf,sherpa_onnx
from pypinyin import lazy_pinyin
C=json.load(open('cau.json'));r=sherpa_onnx.OfflineRecognizer.from_paraformer(paraformer='pf/model.int8.onnx',tokens='pf/tokens.txt',num_threads=2)
out={}
for lan in sys.argv[1:]:
  for k in C:
    try:w,sr=sf.read(f'raw/{k}_{lan}.wav',dtype='float32')
    except Exception:continue
    s=r.create_stream();s.accept_waveform(sr,w);r.decode_stream(s);t=s.result
    a=''.join(re.findall('[\u4e00-\u9fff]',C[k]));b=''.join(re.findall('[\u4e00-\u9fff]',t.text))
    pa,pb=lazy_pinyin(a),lazy_pinyin(b);ok='OK ' if a==b else 'am ' if pa==pb else 'SAI'
    out[f'{k}_{lan}']={'ok':ok.strip(),'t':[x for x in t.timestamps],'tok':t.tokens,'d':len(w)/sr}
    if ok!='OK ':print(k,lan,ok,a,'|',b)
json.dump(out,open('nghe.json','w'),ensure_ascii=False);print(len(out),out['n6_1'])
