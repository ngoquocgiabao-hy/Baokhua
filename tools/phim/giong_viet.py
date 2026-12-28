#!/usr/bin/env python3
"""Đưa giọng Việt vào phim "Bức thư phòng 203": lấy tệp đã đọc sẵn (wav, mp3, m4a…; máy đọc hay người thật thu đều được),
cắt khoảng lặng, cân độ to bằng các câu tiếng Trung, tính khẩu hình rồi ghi mp3 vào hotel/phim/giong/ và bảng hotel/phim-giong.js.

Quy tắc: chỉ MỘT người có giọng Việt là bà (vai ba, lúc trẻ là batre). Lời dẫn nào ghi thêm 'ba' trong phim-data.js là bà kể.
  python3 tools/phim/giong_viet.py --in [--tap 1]                 in các câu cần giọng Việt, câu có dấu ✓ là đã có tệp
  python3 tools/phim/giong_viet.py <thư mục>  [--tap 1]           thư mục có 01.wav, 02.wav… theo đúng số thứ tự ở --in
  python3 tools/phim/giong_viet.py 'ba|Thế thì học nhanh lên nhá.' tep.wav
Cần: ffmpeg, numpy, librosa, soundfile (có sẵn trong kho của giong.py)."""
import argparse, glob, hashlib, json, os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from giong import R, RA, bang, ghi_bang, khau_hinh
JS = r"""globalThis.window=globalThis;require(process.argv[1]);const o=[];BKPhim.TAP.forEach((T,i)=>T.buoc.forEach(b=>(b.phim||[]).forEach(l=>{
if(l[0]==='ke'&&l[2])o.push([i+1,l[2],l[1]]);if(l[0]==='viet'&&(l[1]==='ba'||l[1]==='batre'))o.push([i+1,l[1],l[2]]);})));console.log(JSON.stringify(o))"""

def dua(k, tep, b):
    import numpy as np, librosa, soundfile as sf
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tep, '-ac', '1', '-ar', '24000', f.name], check=True); y, sr = sf.read(f.name, dtype='float32')
    y, _ = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256); to = np.abs(y) > .02; rms = np.sqrt(np.mean(y[to] ** 2)) if to.any() else .1
    y = y * min(.115 / rms, 10); y = np.tanh(y / .9) * .9 if np.abs(y).max() > .9 else y
    dem = int(sr * .012); y[:dem] *= np.linspace(0, 1, dem); y[-dem * 3:] *= np.linspace(1, 0, dem * 3); y = np.concatenate([np.zeros(int(sr * .04)), y, np.zeros(int(sr * .12))]).astype(np.float32)
    ten = f"{k.split('|')[0]}-vi-{hashlib.md5(k.encode()).hexdigest()[:7]}.mp3"
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, y, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-ac', '1', '-ar', '24000', '-b:a', '56k', '-map_metadata', '-1', os.path.join(RA, ten)], check=True)
    b[k] = [ten, round(len(y) / sr, 2), khau_hinh(y, sr, k.split('|', 1)[1], viet=True)]; print(f'{k}  {len(y) / sr:.1f} giây')

def main():
    A = argparse.ArgumentParser(); A.add_argument('nguon', nargs='*'); A.add_argument('--tap', type=int); A.add_argument('--in', dest='xem', action='store_true'); a = A.parse_args(); b = bang()
    ds = [f'{v}|{t}' for n, v, t in json.loads(subprocess.run(['node', '-e', JS, os.path.join(R, 'hotel/phim-data.js')], capture_output=True, text=True, check=True).stdout) if not a.tap or n == a.tap]
    if a.xem or not a.nguon: return print('\n'.join(f"{'✓' if k in b else '·'} {i + 1:02d} {k}" for i, k in enumerate(ds)))
    if len(a.nguon) == 2 and '|' in a.nguon[0]:
        if a.nguon[0] not in ds: sys.exit('câu này không có trong kịch bản: ' + a.nguon[0])
        dua(a.nguon[0], a.nguon[1], b)
    else:
        for i, k in enumerate(ds):
            t = glob.glob(os.path.join(a.nguon[0], f'{i + 1:02d}.*'))
            if t: dua(k, t[0], b)
    ghi_bang(b)
if __name__ == '__main__': main()
