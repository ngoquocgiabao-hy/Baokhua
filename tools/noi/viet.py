#!/usr/bin/env python3
"""Giọng Việt của bà (phim "Bức thư phòng 203") và người kể (cảnh nói): giọng Bắc vùng biển, lớn tuổi, ấm, hơi khàn, nói chậm.

Bộ giọng: VieNeu-TTS v3 Turbo (Phạm Nguyễn Ngọc Bảo, giấy phép Apache 2.0; tác giả ghi rõ người cho giọng đã đồng ý và được dùng để bán).
Cách làm: giọng có sẵn "Quỳnh Anh" (nữ, Bắc, đọc truyện) đọc câu mẫu → hạ cao độ, cộng hưởng, thêm hơi và run nhẹ cho già đi (WORLD) → VieNeu đọc lời theo giọng đã già.
Mỗi câu đọc nhiều lượt; máy nghe tiếng Việt chép lại, giữ lượt đúng từng chữ, giữ chất giọng Bắc, có lên xuống mà không vội.
Đây là giọng máy, đừng ghi là người thật. Chạy trên CPU, không gọi máy chủ nào.

Cài: python3 -m venv <v> && <v>/bin/pip install vieneu librosa soundfile pyworld "setuptools<80" sherpa-onnx
     tải csukuangfj/sherpa-onnx-zipformer-vi-int8-2025-04-20 (huggingface) vào <kho>/asr
Chạy (hai tiến trình một lúc thì ghim nhân: taskset -c 0,1 … --phan 0/2 và taskset -c 2,3 … --phan 1/2):
      BK_VIET=<kho> <v>/bin/python tools/noi/viet.py doc [--luot 8] [--phan 0/2] [--chi b1,t2]   đọc các lượt vào <kho>/luot
      BK_VIET=<kho> <v>/bin/python tools/noi/viet.py chon [--chi …]                             chấm, giữ lượt hay nhất vào <kho>/chon và in bảng
      BK_VIET=<kho> <v>/bin/python tools/noi/viet.py xuat                                       ghi hotel/noi/tieng/v-*.mp3 và hotel/noi/viet.js
      Việc bà nhờ ngoài phố: doc, chon, xuat đều thêm --chi pho/ → hotel/phim/ba/*.mp3 (lời ở hotel/pho.js)
      Câu của phim: --chi phim2/ lấy cả tập 2; nằm ở <kho>/chon/phim2/01.wav… → python3 tools/phim/giong_viet.py <kho>/chon/phim2 --tap 2
"""
import argparse, glob, hashlib, json, os, re, subprocess, sys, tempfile, unicodedata
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); KHO = os.environ.get('BK_VIET', os.path.expanduser('~/viet')); GOC = 'Quỳnh Anh'
MAU = {   # câu mẫu theo tâm trạng: giọng đọc ra sao thì lời đọc theo như vậy
  'ke': 'Dạo ấy nhà bà ở ngay sát bến. Đêm nào cũng nghe tiếng sóng, nghe quen rồi thì ngủ mới ngon.',
  'buon': 'Bà nhớ nó lắm. Bao nhiêu năm rồi, mà cứ chiều đến là bà lại ra bến ngồi.',
  'vui': 'Ôi giời ơi, cháu bà giỏi quá! Lại đây bà xem nào, ăn cơm chưa hả cháu?',
}
KIEU = {'t1': 'ke', 't2': 'ke', 't3': 'ke', 't4': 'ke', 'mo': 'ke', 'hoi': 'vui', 'luoi': 'ke', 'van': 'vui', 'cham': 'ke', 'tot': 'vui', 'vua': 'vui',
        'b1': 'buon', 'b2': 'vui', 'b3': 'vui', 'b4': 'buon', 'b5': 'buon', 'b6': 'buon', 'b7': 'buon', 'b8': 'buon'}
# tâm trạng từng câu của bà theo tập (số thứ tự như `giong_viet.py --in --tap n`); câu không ghi thì 'ke'
PHIM = {1: {2: 'vui', 4: 'buon', 5: 'vui', 6: 'vui', 7: 'buon', 10: 'buon'}, 2: {3: 'buon'}, 3: {2: 'buon'}, 4: {1: 'vui', 2: 'vui', 4: 'vui', 5: 'vui'}, 5: {2: 'vui', 4: 'vui'}, 6: {2: 'buon'},
        7: {1: 'vui', 5: 'vui', 6: 'vui', 7: 'vui', 8: 'vui'}, 8: {1: 'vui', 2: 'vui', 4: 'vui', 5: 'buon', 7: 'buon'}, 9: {2: 'buon'}, 10: {1: 'buon', 2: 'buon', 3: 'buon', 4: 'buon', 5: 'buon', 7: 'vui', 9: 'buon'}, 11: {}, 12: {1: 'buon'}}

def cau():
    """→ [(mã, lời, kiểu, trẻ?)]"""
    v = json.loads(subprocess.run(['node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).VIET))', os.path.join(R, 'hotel/noi-data.js')], capture_output=True, text=True, check=True).stdout)
    ds = [(k, t, KIEU.get(k, 'ke'), False) for k, t in v.items()]
    for tap, kieu in PHIM.items():
        ra = subprocess.run([sys.executable, os.path.join(R, 'tools/phim/giong_viet.py'), '--in', '--tap', str(tap)], capture_output=True, text=True, check=True).stdout
        for m in re.finditer(r'^[✓·] (\d+) (\w+)\|(.+)$', ra, re.M): ds.append((f'phim{tap}/{m[1]}', m[3], kieu.get(int(m[1]), 'ke'), m[2] == 'batre'))
    # việc bà nhờ ngoài phố (hotel/pho.js): --chi pho/ → hotel/phim/ba/*.mp3
    q = json.loads(subprocess.run(['node', '-e', 'global.window={};require(process.argv[1]);const p=window.BKPho;console.log(JSON.stringify(Object.assign({},p.LOI,Object.fromEntries(Object.entries(p.VIEC).map(([n,v])=>["v"+n,v.loi])))))', os.path.join(R, 'hotel/pho.js')], capture_output=True, text=True, check=True).stdout)
    return ds + [(f'pho/{k}', t, 'vui' if k in ('mo', 'xong', 'v2', 'v10') else 'ke', False) for k, t in q.items()]

hop = lambda a, k: not a.chi or any(k == x or x.endswith('/') and k.startswith(x) for x in a.chi.split(','))

def gia_di(y, sr, p=.83, fm=.95, hoi=.16, run=.011, cham=1.08):
    import numpy as np, pyworld as pw
    y = y.astype(np.float64); f0, t = pw.harvest(y, sr, f0_floor=70, f0_ceil=450); sp = pw.cheaptrick(y, f0, t, sr); a = pw.d4c(y, f0, t, sr); n = sp.shape[1]
    sp = np.array([np.interp(np.arange(n) / fm, np.arange(n), s) for s in sp]); a = np.clip(a + hoi * np.clip(np.linspace(0, sr / 2, n) / 3000, 0, 1), 0, 1); tm = np.arange(len(f0)) * .005
    f0 = f0 * p * (1 + run * np.sin(2 * np.pi * 5.2 * tm + 1.5 * np.sin(2 * np.pi * .7 * tm)) + np.convolve(np.random.default_rng(3).normal(0, .012, len(f0)), np.ones(3) / 3, 'same'))
    z = pw.synthesize(f0, sp, a, sr, 5.0 * cham); return (z / np.abs(z).max() * .8).astype(np.float32)

def doc(a):
    import librosa, numpy as np, soundfile as sf; from vieneu import Vieneu
    T = Vieneu(); os.makedirs(f'{KHO}/mau', exist_ok=True)
    for k, t in MAU.items():
        if not os.path.exists(f'{KHO}/mau/{k}.wav'):
            np.random.seed(5); y = np.asarray(T.infer(t, voice=GOC, temperature=.8), dtype=np.float32); y = librosa.resample(y, orig_sr=48000, target_sr=24000); sf.write(f'{KHO}/mau/{k}-tre.wav', y, 24000); sf.write(f'{KHO}/mau/{k}.wav', gia_di(y, 24000), 24000)
    for k in MAU:
        for d in ('', '-tre'): T.add_voice(f'bk-{k}{d}', f'{KHO}/mau/{k}{d}.wav', denoise=False)
    i, n = map(int, a.phan.split('/')); ds = [c for q, c in enumerate(c for c in cau() if hop(a, c[0])) if q % n == i]
    for k, t, kieu, tre in ds:
        d = f'{KHO}/luot/{k}'; os.makedirs(d, exist_ok=True); co = len(glob.glob(d + '/*.wav'))
        for q in range(co, a.luot if not a.them else co + a.them):
            np.random.seed(1000 + q * 17); y = T.infer(t.replace('…?', '?').replace('"', ''), voice=f"bk-{kieu}{'-tre' if tre else ''}", temperature=[.7, .8, .9][q % 3]); T.save(y, f'{d}/{q:02d}.wav')
        print(k, 'xong', flush=True)

chuan = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^\w\s]', ' ', unicodedata.normalize('NFC', s).lower())).strip()
def chon(a):
    import librosa, numpy as np, sherpa_onnx, shutil
    D = f'{KHO}/asr/'; N = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D + 'encoder-epoch-12-avg-8.int8.onnx', decoder=D + 'decoder-epoch-12-avg-8.onnx', joiner=D + 'joiner-epoch-12-avg-8.int8.onnx', tokens=D + 'tokens.txt', num_threads=2)
    def nghe(y): s = N.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), y, np.zeros(6000, np.float32)])); N.decode_stream(s); return chuan(s.result.text)
    am = lambda y: librosa.feature.mfcc(y=y, sr=16000, n_mfcc=20)[1:].mean(1)
    goc = {k: am(librosa.load(f'{KHO}/mau/{k}.wav', sr=16000)[0]) for k in list(MAU) + [f'{x}-tre' for x in MAU]}; bang = {}
    for k, t, kieu, tre in cau():
        if not hop(a, k): continue
        tot = None; muc = chuan(t).split()
        for f in sorted(glob.glob(f'{KHO}/luot/{k}/*.wav')):
            y, _ = librosa.load(f, sr=16000); y, _ = librosa.effects.trim(y, top_db=38); ra = nghe(y).split(); H = np.zeros((len(muc) + 1, len(ra) + 1)); H[0] = range(len(ra) + 1); H[:, 0] = range(len(muc) + 1)
            for i, u in enumerate(muc):
                for j, v in enumerate(ra): H[i + 1, j + 1] = min(H[i, j + 1] + 1, H[i + 1, j] + 1, H[i, j] + (0 if u == v else .15 if u[:2] == 'nh' and v[:2] == 'nh' else 1))
            f0, _, _ = librosa.pyin(y, fmin=80, fmax=480, sr=16000, frame_length=1024, hop_length=320); f0 = f0[~np.isnan(f0)]; bd = float(np.subtract(*np.percentile(12 * np.log2(f0), [95, 5]))) if len(f0) > 8 else 0
            nhip = len(muc) / (len(y) / 16000); xa = float(np.linalg.norm(am(y) - goc[kieu + ('-tre' if tre else '')])) / 40; diem = -H[-1, -1] * 1.2 + min(bd, 13) / 13 - max(0, bd - 17) * .12 - max(0, nhip - 4.3) * .9 - max(0, 2.4 - nhip) * .8 - xa * .5
            if tot is None or diem > tot[0]: tot = (diem, f, H[-1, -1], ' '.join(ra), round(float(np.median(f0))), round(bd), round(nhip, 1), round(len(y) / 16000, 1))
        if not tot: continue
        os.makedirs(os.path.dirname(f'{KHO}/chon/{k}.wav'), exist_ok=True); shutil.copy(tot[1], f'{KHO}/chon/{k}.wav'); print(('ĐẠT ' if tot[2] < .5 else 'SOÁT'), k, '|', tot[3], '| cao', tot[4], 'lên xuống', tot[5], 'nhịp', tot[6], 'dài', tot[7], os.path.basename(tot[1]), flush=True)

def xuat(a):
    """cắt lặng, thêm ấm, cân độ to như giọng Trung (-16 LUFS), ghi mp3 và khẩu hình"""
    import librosa, numpy as np, soundfile as sf
    sys.path.insert(0, os.path.join(R, 'tools/phim')); from giong import khau_hinh
    b = {}
    for k, t, *_ in cau():
        pho = k.startswith('pho/')
        if k.startswith('phim') or bool(a.chi) != pho or not os.path.exists(f'{KHO}/chon/{k}.wav'): continue
        y, sr = librosa.load(f'{KHO}/chon/{k}.wav', sr=24000); y, _ = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256); m = int(sr * .012); y[:m] *= np.linspace(0, 1, m); y[-m * 3:] *= np.linspace(1, 0, m * 3); y = np.concatenate([np.zeros(int(sr * .04)), y, np.zeros(int(sr * .12))]).astype(np.float32)
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, y, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9', '-ac', '1', '-ar', '24000', '-b:a', '56k', '-map_metadata', '-1', os.path.join(R, f'hotel/phim/ba/{k[4:]}.mp3' if pho else f'hotel/noi/tieng/v-{k}.mp3')], check=True)
        if pho: print(k, round(len(y) / sr, 1)); continue
        b[k] = [round(len(y) / sr, 2), khau_hinh(y, sr, t, viet=True)]
    if a.chi: return
    open(os.path.join(R, 'hotel/noi/viet.js'), 'w', encoding='utf8').write('/* Tự sinh bằng tools/noi/viet.py xuat, đừng sửa tay. mã câu Việt: [số giây, khẩu hình [[giây, hình]…]] */\nwindow.BKNoiViet = {\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, separators=(',', ':')) for k, v in b.items()) + '\n};\n'); print(len(b), 'câu')

if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('viec', choices=['doc', 'chon', 'xuat']); A.add_argument('--luot', type=int, default=8); A.add_argument('--them', type=int, default=0); A.add_argument('--phan', default='0/1'); A.add_argument('--chi', default=''); a = A.parse_args(); globals()[a.viec](a)
