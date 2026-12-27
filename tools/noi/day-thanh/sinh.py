"""Sinh câu tiếng Trung cố ý sai thanh, biết chắc đáp án. Xem README.md"""
import onnxruntime as o,glob,random,json,sys,numpy as np,subprocess
import os
part,N,TOTAL,D,RA=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]+'/',sys.argv[5]; os.makedirs(RA,exist_ok=True); GOC=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
so=o.SessionOptions(); so.intra_op_num_threads=1; S=o.InferenceSession(D+'model.onnx',so)
tok={}
for l in open(D+'tokens.txt',encoding='utf8'):
    a=l.split(); tok[a[0]]=int(a[1])
js="const D=require(process.argv[1]);const o=[];for(const k in D.CANH){const q=D.CANH[k];[...q.luot.flatMap(l=>[l.sep,...l.chon,...l.chon.map(c=>c.dap)]),...(q.ket?Object.values(q.ket):[]),...D.HOI_LAI].filter(Boolean).forEach(c=>o.push([c.zh,D.cauCham(c).map(a=>[a.zh,D.boDau(a.py),a.t])]))}console.log(JSON.stringify(o))"
C=json.loads(subprocess.check_output(['node','-e',js,GOC+'/hotel/noi-data.js']))
from pypinyin import lazy_pinyin,Style
EX='我想喝一杯热水 请问洗手间在哪里 这个房间多少钱 明天早上七点出发 他是我的老师 我们一起吃饭吧 你会说中文吗 今天天气很好 机器坏了请等五分钟 我听不懂你说什么 这件衣服太贵了 请给我看菜单 我要退房谢谢 你的护照在这里 晚上十点关门 二楼右边第三间 这批货有问题 质量没有问题 我们下个星期开会 你家有几口人 我喜欢学习汉语 请慢慢说 电梯在前面 牛肉面不要辣 祝您旅途愉快 他昨天没来上班 请把门打开 多少钱一斤 我们去海边玩 帮我叫出租车'.split()
for z in EX:
    p=lazy_pinyin(z,style=Style.TONE3,neutral_tone_with_five=True); C.append([z,[[c,x[:-1].replace('v','ü'),int(x[-1])%5] for c,x in zip(z,p)]])
INI=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s']
YW={'yi':'i','ya':'ia','ye':'ie','yao':'iao','you':'iou','yan':'ian','yin':'in','yang':'iang','ying':'ing','yong':'iong','wu':'u','wa':'ua','wo':'uo','wai':'uai','wei':'uei','wan':'uan','wen':'uen','wang':'uang','weng':'ueng','yu':'v','yue':'ve','yuan':'van','yun':'vn','yo':'io'}
def ph(b,t):
    t=t or 5
    if b in YW: return ['^',YW[b]+str(t)]
    for i in INI:
        if b.startswith(i):
            f=b[len(i):]
            if i in('zh','ch','sh','r') and f=='i': f='iii'
            elif i in('z','c','s') and f=='i': f='ii'
            elif i in('j','q','x') and f and f[0]=='u': f='v'+f[1:]
            f=f.replace('ü','v'); f={'iu':'iou','ui':'uei','un':'uen'}.get(f,f)
            return [i,f+str(t)]
    return ['^',b+str(t)]
miss=set(); G=[]
for z,A in C:
    ok=all(all(x in tok for x in ph(a[1],a[2])) for a in A)
    if ok: G.append((z,A))
    else: miss.add((z,str([x for a in A for x in ph(a[1],a[2]) if x not in tok])))
if part==0: print(len(G),'cau; thieu',list(miss)[:6],flush=True)
rng=random.Random(900+part); nr=np.random.default_rng(77+part); meta=[]
for n in range(part,TOTAL,N):
    z,A=rng.choice(G); spk=rng.randrange(174); t=[a[2] for a in A]; goc=t[:]; sua=[0]*len(t)
    q=rng.choice([0,.25,.45,.6])
    for i in range(len(t)):
        if t[i] and rng.random()<q:
            w=rng.choice([1,2,3,4]); sua[i]=int(w!=t[i]); t[i]=w
    noi=t[:]
    for i in range(len(t)-1):
        if noi[i]==3 and t[i+1]==3 and rng.random()<.9: noi[i]=2
    ids=[tok['sil']]
    for a,x in zip(A,noi):
        for p in ph(a[1],x):
            if p not in tok: p=p[:-1]+'4'
            ids.append(tok[p])
        ids.append(tok['#0'])
    ids.append(tok['eos'])
    y=S.run(None,{'tokens':np.array([ids],np.int64),'tokens_lens':np.array([len(ids)],np.int64),'noise_scale':np.array([.667],np.float32),'alpha':np.array([rng.uniform(.95,1.35)],np.float32),'noise_scale_dur':np.array([.8],np.float32),'speaker':np.array([spk],np.int64)})[0].reshape(-1)
    y.astype(np.float32).tofile(f'{RA}/{n}.f32'); meta.append({'n':n,'zh':z,'spk':spk,'am':[[a[0],a[1],g,x] for a,g,x in zip(A,goc,noi)]})
json.dump(meta,open(f'{RA}/m{part}.json','w'),ensure_ascii=False); print('xong',part,len(meta),flush=True)
