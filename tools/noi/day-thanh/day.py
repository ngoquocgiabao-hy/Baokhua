"""Dạy hai lớp nghe thanh rồi ghi hotel/noi/thanh.bin. python3 day.py <thư mục> <số phần>. Xem README.md
Cách tả đường cao độ (feats) phải khớp taCaoDo() trong hotel/noi-core.js: đổi một bên thì đổi cả bên kia."""
import json, os, sys, warnings, numpy as np
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
warnings.filterwarnings('ignore'); DIR, N = sys.argv[1], int(sys.argv[2]); GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
NP=8
def feats(f,med,k0,k):
    if not med: return None
    f=np.array(f,float); s=np.full(len(f),np.nan); v=f>0; s[v]=12*np.log2(f[v]/med)
    n=len(k); K0=[x*4-30 for x in k0]; K=[x*4-30 for x in k]; segs=[]
    for i in range(n):
        a=K0[0]-16 if i==0 else (K[i-1]+K0[i])/2; b=(K[i]+K0[i+1])/2 if i+1<n else K[i]+20
        a=int(max(0,a)); b=int(min(len(s),max(b,a+1))); g=s[a:b]; w=np.where(~np.isnan(g))[0]
        if len(w)<4: segs.append(None); continue
        y=g[w]; p=np.linspace(0,len(y)-1,NP); segs.append((np.interp(p,range(len(y)),y),len(y),len(y)/max(1,b-a),b-a))
    allv=s[v]; sd=max(1.5,np.std(allv)); hi=np.percentile(allv,90); lo=np.percentile(allv,10); X=[]
    for i,g in enumerate(segs):
        if g is None: X.append(None); continue
        y,L,fr,du=g; pr=segs[i-1] if i else None; nx=segs[i+1] if i+1<n else None
        X.append(np.concatenate([y,(y-lo)/(hi-lo+1),np.diff(y),[y.mean(),y.max()-y.min(),L/20,fr,du/20,sd,hi,lo],pr[0][-3:] if pr else [0]*3,nx[0][:3] if nx else [0]*3,[float(pr is None),float(nx is None),float(i==0),float(i==n-1),i/n]]))
    return X

R, A, F, P = [], [], [], []
for p in range(N):
    B = np.fromfile(f'{DIR}/e{p}.bin', np.float32).reshape(-1, 6, 320); o = 0
    for r in json.load(open(f'{DIR}/f{p}.json')):
        x = feats(r['f'], r['med'], r['k0'], r['k']); n = len(r['k'])
        for i in range(n):
            g, t, nx = r['goc'][i], r['noi'][i], r['goc'][i + 1] if i + 1 < n else 0
            if g: R.append((t, g, nx, r['spk'], int(t != g and not (g == 3 and t == 2 and nx == 3)))); A.append(B[o + i, 2]); F.append(np.zeros(42) if x is None or x[i] is None else x[i]); P.append(r['pt'][i][1:])
        o += n
R, A, F, P = np.array(R), np.array(A, np.float32), np.array(F, np.float32), np.array(P); te = R[:, 3] % 6 == 0; y = R[:, 0]; rng = np.random.default_rng(2); print(len(R), 'âm tiết,', te.sum(), 'của người nói để riêng')
def day(X, H, al, nz, vong=16):
    sc = StandardScaler().fit(X[~te]); Z = np.clip(sc.transform(X), -4, 4).astype(np.float32); m = MLPClassifier((H,), alpha=al, learning_rate_init=1.5e-3, batch_size=256, random_state=2); T, Y = Z[~te], y[~te]
    for _ in range(vong):
        p = rng.permutation(len(T))
        for i in range(0, len(p), 256): q = p[i:i + 256]; m.partial_fit(T[q] + nz * rng.standard_normal((len(q), T.shape[1]), dtype=np.float32), Y[q], classes=[1, 2, 3, 4])
    return sc, m, m.predict_proba(Z[te])
a, b = day(A, 64, .03, .3), day(F, 32, .01, .1); ch = lambda c: c / c.sum(1, keepdims=True)
g = ch(np.exp(.7 * np.log(a[2] + 1e-3) + .3 * np.log(b[2] + 1e-3))); g = ch(np.exp(.8 * np.log(g + 1e-3) + .2 * np.log(P[te] + 1e-3))); t, go, nx, _, sua = R[te].T
ok = lambda v: v[np.arange(len(go)), go - 1] + np.where((go == 3) & (nx == 3), v[:, 1], 0)
print('đoán đúng thanh %.1f%%' % (100 * (g.argmax(1) + 1 == t).mean()))
for ten, v in (('chỉ bộ nghe chính', P[te]), ('có hai lớp nghe thanh', g)):
    c = ok(v); print(ten, ' | '.join('báo nhầm %.0f%% thì bắt được %.0f%% lỗi' % (100 * q, 100 * (c[sua == 1] < np.quantile(c[sua == 0], q)).mean()) for q in (.02, .05, .1)))
np.concatenate([x for sc, m, _ in (a, b) for x in (sc.mean_, sc.scale_, m.coefs_[0].T.ravel(), m.intercepts_[0], m.coefs_[1].T.ravel(), m.intercepts_[1])]).astype('<f4').tofile(f'{GOC}/hotel/noi/thanh.bin')
