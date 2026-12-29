# Đọc 40 câu bằng Qwen3-TTS (máy, Apache 2.0): python3 giong.py 1 [mã câu …] → raw/<mã>_1.wav
# Chạy trong thư mục nháp ngoài repo (xem hskk/GHI_CHU.md).
import os; REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
import json,sys,time,torch,soundfile as sf,os
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
C=json.load(open('cau.json')); lan=int(sys.argv[1]); only=sys.argv[2:] 
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",device_map="cpu",dtype=torch.float32)
print(m.get_supported_speakers(),flush=True); os.makedirs('raw',exist_ok=True)
def ai(k):
  if k in('h1','h2'): return 'serena'
  if k[0]=='n': return 'serena' if int(k[1])%2 else 'uncle_fu'
  if k[0]=='t': return 'uncle_fu' if int(k[1])%2 else 'serena'
  return 'uncle_fu' if k[2]=='a' and k[1]=='1' else 'serena'
for k in (only or C):
  f=f'raw/{k}_{lan}.wav'
  if os.path.exists(f): continue
  t=time.time(); w,sr=m.generate_custom_voice(text=C[k],language='Chinese',speaker=ai(k),instruct='像中文老师示范朗读一样，标准普通话，吐字清楚，语速稍慢，语气自然亲切。')
  sf.write(f,w[0],sr); print(k,round(len(w[0])/sr,1),round(time.time()-t),flush=True)
