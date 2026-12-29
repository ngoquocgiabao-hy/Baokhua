# Cắt lặng, xuất hskk/tieng/*.mp3 và hskk/moc.js (mốc từng chữ), in cao độ để so thanh: python3 xuat.py
# Chạy trong thư mục nháp ngoài repo (xem hskk/GHI_CHU.md).
import os; REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
import json,re,subprocess,numpy as np,soundfile as sf,parselmouth
C=json.load(open('cau.json'));N=json.load(open('nghe.json'));L=json.load(open('chon.json')) if __import__('os').path.exists('chon.json') else {}
TH={'n1':'1 1 1 4 2 3','n2':'3 0 4 4 2 4 0','n3':'3 4 4 4 3 2 2 0','n4':'2 3 1 3 0 1 2 3 2','n5':'1 4 1 1 2 4 1 4 1','n6':'4 0 2 1 3 4 0 2 1 1 4','n7':'1 4 4 3 2 3 3 0 2 4 2 1','n8':'1 4 2 3 4 1 2 0 4 3 4 3 1'}
O=REPO+'/hskk/tieng/';M={}
for k in C:
  l=L.get(k,1);w,sr=sf.read(f'raw/{k}_{l}.wav');n=N[f'{k}_{l}'];e=np.array([np.sqrt(np.mean(w[i:i+240]**2)) for i in range(0,len(w)-240,240)]);vo=np.where(e>e.max()*.04)[0];a=max(0,vo[0]*.01-.08);b=min(len(w)/sr,vo[-1]*.01+.22)
  x=w[int(a*sr):int(b*sr)];x=x/np.abs(x).max()*.86;f=int(.03*sr);x[-f:]*=np.linspace(1,0,f);sf.write('t.wav',x,sr)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i','t.wav','-ac','1','-ar','24000','-b:a','48k','-map_metadata','-1',O+k+'.mp3'],check=True)
  g={'d':round(len(x)/sr,2)}
  if k in TH:
    T=[t-a for t in n['t']];T[0]=min(T[0],vo[0]*.01-a);m=[];z=[c for c in C[k] if '\u4e00'<=c<='\u9fff'];assert len(T)==len(z)
    for i,t in enumerate(T):
      en=T[i+1] if i+1<len(T) else vo[-1]*.01-a+.05
      q=[j for j in vo if t<=j*.01-a<en]
      if q:en=min(en,q[-1]*.01-a+.02)
      m.append([round(max(0,t),2),round(en,2)])
    g['m']=m
    p=parselmouth.Sound(x,sr).to_pitch(.01,75,450);s=[]
    for (u,v),h,c in zip(m,TH[k].split(),z):
      f0=[p.get_value_at_time(q) for q in np.linspace(u,v,9)];f0=[y for y in f0 if y==y]
      s.append(f"{c}{h}:"+('/'.join(str(int(np.mean(q))) for q in np.array_split(np.array(f0),3)) if len(f0)>2 else '-'))
    print(k,' '.join(s))
  M[k]=g
open(REPO+'/hskk/moc.js','w').write('/* máy tạo, đừng sửa tay: d là độ dài tệp giọng (giây), m là mốc [bắt đầu, hết] từng chữ */\nexport const MOC = '+json.dumps(M,separators=(',',':')).replace('},"','},\n"')+';\n')
