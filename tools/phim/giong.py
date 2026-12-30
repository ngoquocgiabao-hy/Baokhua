#!/usr/bin/env python3
"""Thu giọng tiếng Trung cho phim "Bức thư phòng 203": đọc lời trong hotel/phim-data.js, diễn theo lời dặn `d` của từng câu,
mỗi câu đọc nhiều lần rồi giữ lần nghe rõ và có diễn cảm nhất, xuất mp3 cùng khẩu hình cho diễn viên 3D.

Giọng: Qwen3-TTS 1.7B (Alibaba, giấy phép Apache 2.0, dùng thương mại được). Đây là giọng máy do người bản xứ thu mẫu, không phải diễn viên thật.
Nghe soát: Whisper large-v3-turbo (MIT). Tất cả chạy trên CPU, không gọi máy chủ nào, không tốn tiền theo lượt.

Cài một lần (khoảng 11 GB):  pip install torch torchaudio "transformers==4.57.3" accelerate librosa soundfile sox onnxruntime einops pypinyin && pip install --no-deps qwen-tts==0.1.1
  tải Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice vào <kho>/m1, Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign vào <kho>/m2, openai/whisper-large-v3-turbo vào <kho>/w
Chạy:  BK_GIONG=<kho> python3 tools/phim/giong.py --tap 1            chỉ thu câu còn thiếu của tập 1 (bỏ --tap: cả phim)
       … --lai 'lam|你好……' [--them 6]                              thu lại một câu, đọc thêm nhiều lần
       … --in                                                       chỉ in danh sách câu
"""
import argparse, hashlib, json, os, re, subprocess, sys, tempfile, time, unicodedata
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); RA = os.path.join(R, 'hotel/phim/giong'); BANG = os.path.join(R, 'hotel/phim-giong.js')
KHO = os.environ.get('BK_GIONG', os.path.expanduser('~/giong'))
# (loại, giọng hoặc mô tả người nói, cách nói mặc định)
VAI = {
  'lam': ('san', 'Dylan', '斯文腼腆的年轻人，说话真诚温和'), 'lamgia': ('san', 'Uncle_Fu', '六十岁的父亲，声音温厚，感慨万千'),
  'co': ('san', 'Vivian', '二十多岁的女孩，自然亲切，不做作'), 'abao': ('san', 'Eric', '二十岁的阳光男生，清楚、热情、自然'), 'dan': ('san', 'Serena', '温柔清楚地念，标准普通话，像老师示范'),
  'ba': ('tke', '七十多岁的老奶奶，声音苍老、慈祥、沙哑，气息弱。', ''), 'be': ('tke', '八岁的中国小男孩，标准普通话，声音稚嫩清脆，活泼调皮。', ''), 'ong': ('tke', '六十多岁的中国大叔游客，标准普通话，声音浑厚爽朗，爱开玩笑。', ''),
  'chiban': ('tke', '四十岁的女摊主，标准普通话，嗓门大，泼辣热情。', ''), 'anhho': ('tke', '三十五岁的男工程师，标准普通话，声音洪亮爽快。', ''),
}
VAI['sep'] = ('san', 'Uncle_Fu', '五十岁的工厂经理，声音洪亮，热情爽朗')   # cùng giọng với cảnh nói (tools/noi/giong.py)
VAI['lamao'] = VAI['lam']; VAI['coao'] = VAI['co']; CUNG = {'lamao': 'lam', 'coao': 'co'}
JS = r"""globalThis.window=globalThis;require(process.argv[1]);const {TAP,THU}=BKPhim,o=[],D=(n,v,z,d)=>o.push([n,v,z,d||'']);
THU.forEach((t,i)=>{D(i+1,'lam',t.zh,t.d||'像给恩人写信一样轻声念出来，语气温暖、感激，语速偏慢');t.tu.forEach(w=>D(i+1,'dan',w[0].replace(/…/g,'，')));});
TAP.forEach((T,i)=>{const n=i+1;T.buoc.forEach(b=>{if(b.tro)D(n,'dan',b.zh);(b.phim||[]).forEach(l=>{const [k,...a]=l,x=a[a.length-1],d=x&&typeof x==='object'&&!Array.isArray(x)?x.d:'';
if(k==='noi'||k==='kin')D(n,a[0],a[1],d);if(k==='chu')D(n,'dan',a[0]);if(k==='cham'&&a[2])D(n,'dan',a[2][0]);if(k==='anh')D(n,'dan',a[1][0]);if(k==='chon')a[1].forEach(c=>D(n,'abao',c[0]));});});});
console.log(JSON.stringify(o))"""

def bang():
    try: return json.loads(re.search(r'BKGiong = (\{.*\});', open(BANG, encoding='utf8').read(), re.S).group(1))
    except (OSError, AttributeError): return {}
def ghi_bang(b):
    dong = ',\n'.join('  ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(b[k], ensure_ascii=False, separators=(',', ':')) for k in sorted(b))
    open(BANG, 'w', encoding='utf8').write('/* Tự sinh bằng tools/phim/giong.py, đừng sửa tay. "vai|câu": [tệp trong phim/giong/, số giây, khẩu hình [[giây, hình]…]] */\nwindow.BKGiong = {\n' + dong + '\n};\n')

def hinh(tu):
    """vần pinyin (không dấu) → chuỗi khẩu hình"""
    m = re.match(r'(zh|ch|sh|[bpmfdtnlgkhjqxzcsryw]?)(.*)', tu); d, v = m.group(1), m.group(2).replace('ü', 'v')
    if d in 'jqxy' and d and v.startswith('u'): v = 'v' + v[1:]
    ds = ['m'] if d and d in 'bpmf' else []
    B = {'ao': 'ao', 'iao': 'iao', 'ai': 'ai', 'uai': 'uai', 'ei': 'ei', 'ui': 'uei', 'ou': 'ou', 'iu': 'iou', 'ia': 'ia', 'ie': 'ie', 'ua': 'ua', 'uo': 'uo', 've': 've', 'er': 'e', 'ong': 'on', 'iong': 'ion'}
    ds += list(B.get(v) or re.sub(r'ng?$', 'n', v)); return [x for x in ds if x in 'aeiouvmn'] or ['e']

def hinh_viet(tu):
    """một chữ tiếng Việt → chuỗi khẩu hình: môi khép ở b, m, p; âm chính; âm cuối"""
    k = ''.join(c for c in unicodedata.normalize('NFD', tu.lower().replace('đ', 'd')) if not unicodedata.combining(c))
    d, v, c = re.match(r'(ngh|ng|nh|ch|gh|gi(?=[aeouy])|kh|ph|qu|th|tr|[bcdghklmnpqrstvx]?)([aeiouy]*)(.*)', k).groups()
    v = ''.join(x for i, x in enumerate(v.replace('y', 'i')) if i == 0 or x != v[i - 1]) or 'i'
    return (['m'] if d in ('b', 'm', 'p') else []) + list(v[:3]) + (['m'] if c[:1] in ('m', 'p') else ['n'] if c else [])

def khau_hinh(y, sr, zh, viet=False):
    """chia tiếng theo khoảng lặng, rải âm tiết theo năng lượng rồi đổi ra khẩu hình"""
    import numpy as np, librosa
    hop = sr // 50; e = librosa.feature.rms(y=y, frame_length=hop * 2, hop_length=hop)[0]; co = e > max(e.max() * .07, .004)
    doan, i = [], 0
    while i < len(co):
        if co[i]:
            j = i
            while j < len(co) and co[j:j + 6].any(): j += 1
            if j - i > 2: doan.append([i, j])
            i = j
        i += 1
    if viet: cum = [c for c in (re.findall(r'\w+', s) for s in re.split(r'[,.!?…:;]+', zh)) if c]
    else:
        from pypinyin import lazy_pinyin
        cum = [c for c in (lazy_pinyin(''.join(re.findall(r'[\u4e00-\u9fff]', s))) for s in re.split(r'[，。！？……、：；,.!?\s]+', zh)) if c]
    tu = sum(cum, [])
    if not doan or not tu: return []
    if len(doan) != len(cum):   # máy ngắt hơi khác dấu câu: chia âm tiết theo độ dài từng đoạn
        dai = [b - a for a, b in doan]; T = sum(dai); cum, k, c = [], 0, 0
        for d in dai: c += d; q = round(len(tu) * c / T); cum.append(tu[k:q]); k = q
    ra = []
    for (a, b), c in zip(doan, cum):
        if not c: continue
        moc = [a + (b - a) * k / len(c) for k in range(len(c) + 1)]
        for k in range(1, len(c)):   # ranh giới âm tiết trượt tới chỗ năng lượng trũng gần nhất
            w = max(1, int((b - a) / len(c) * .3)); lo, hi = int(moc[k]) - w, int(moc[k]) + w + 1; moc[k] = lo + int(np.argmin(e[max(0, lo):hi]))
        for k, t in enumerate(c):
            h = hinh_viet(t) if viet else hinh(t); d = (moc[k + 1] - moc[k]) / len(h); ra += [[round((moc[k] + d * z) / 50, 2), x] for z, x in enumerate(h)]
        ra.append([round(b / 50, 2), 'm'])
    return ra

def main():
    A = argparse.ArgumentParser(); A.add_argument('--tap', type=lambda t: [int(x) for x in t.split(',')], help='một tập hoặc nhiều tập: 2,3,4'); A.add_argument('--lai', action='append', default=[]); A.add_argument('--them', type=int, default=4); A.add_argument('--in', dest='xem', action='store_true'); a = A.parse_args()
    ds = json.loads(subprocess.run(['node', '-e', JS, os.path.join(R, 'hotel/phim-data.js')], capture_output=True, text=True, check=True).stdout); can, b = {}, bang()
    for n, v, z, d in ds:
        if a.tap and n not in a.tap: continue
        k = f"{CUNG.get(v, v)}|{z}"; can.setdefault(k, (v, z, d))
    if a.xem: print('\n'.join(('✓ ' if k in b else '· ') + k for k in can)); return
    if not a.tap and not a.lai: b = {k: x for k, x in b.items() if k in can or not re.search(r'[\u4e00-\u9fff]', k)}   # chạy cả phim: bỏ câu đã xoá khỏi kịch bản (câu Việt do giong_viet.py giữ)
    lam = {k: x for k, x in can.items() if k in a.lai or not a.lai and k not in b}; print(len(lam), 'câu cần thu'); os.makedirs(RA, exist_ok=True)
    if not lam: return ghi_bang(b)
    import warnings; warnings.filterwarnings('ignore'); import numpy as np, torch, librosa, soundfile as sf; from pypinyin import lazy_pinyin, Style
    from qwen_tts import Qwen3TTSModel; from transformers import WhisperForConditionalGeneration, WhisperProcessor
    torch.set_num_threads(len(os.sched_getaffinity(0)) if hasattr(os, 'sched_getaffinity') else os.cpu_count()); nap = lambda m: Qwen3TTSModel.from_pretrained(os.path.join(KHO, m), device_map='cpu', dtype=torch.bfloat16, attn_implementation='sdpa')
    thu = {}
    for loai, m in (('san', 'm1'), ('tke', 'm2')):
        nhom = [(k, x) for k, x in lam.items() if VAI[x[0]][0] == loai]
        if not nhom: continue
        M = nap(m)
        if loai == 'san':
            for g in ('dylan', 'eric'): M.model.config.talker_config.spk_is_dialect[g] = False   # hai giọng này mặc định nói tiếng địa phương; phim dạy tiếng phổ thông
        for k, (v, z, d) in nhom:
            _, g, md = VAI[v]; t0 = time.time(); thu[k] = []
            for i in range(a.them):
                torch.manual_seed(int(hashlib.md5(k.encode()).hexdigest()[:6], 16) + i * 101 + (9000 if a.lai else 0)); xin = dict(text=z, language='Chinese', max_new_tokens=40 + 14 * len(z))
                w, sr = M.generate_custom_voice(speaker=g, instruct=d or md, **xin) if loai == 'san' else M.generate_voice_design(instruct=g + (f'此刻：{d}。' if d else ''), **xin)
                thu[k].append(np.asarray(w[0], dtype=np.float32))
            print(f'  đọc {k}  {time.time() - t0:.0f}s', flush=True)
        del M
    P = WhisperProcessor.from_pretrained(os.path.join(KHO, 'w')); W = WhisperForConditionalGeneration.from_pretrained(os.path.join(KHO, 'w'), dtype=torch.bfloat16).eval()
    am = lambda s: [re.sub(r'\d', '', x) for x in lazy_pinyin(''.join(re.findall(r'[\u4e00-\u9fff]', s)), style=Style.TONE3)]
    for k, (v, z, d) in lam.items():
        tot = None
        for i, y in enumerate(thu[k]):
            y, _ = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256); y16 = librosa.resample(y, orig_sr=sr, target_sr=16000); n = max(1, len(am(z)))
            x = P(np.pad(y16, 3200), sampling_rate=16000, return_tensors='pt').input_features.to(torch.bfloat16)
            with torch.no_grad(): o = W.generate(x, language='zh', task='transcribe', max_new_tokens=60, output_scores=True, return_dict_in_generate=True)
            nghe = P.batch_decode(o.sequences, skip_special_tokens=True)[0]; tin = float(np.mean([torch.log_softmax(s[0].float(), -1).max().item() for s in o.scores])); dung = am(nghe) == am(z)
            f0, _, _ = librosa.pyin(y16, fmin=65, fmax=650, sr=16000, frame_length=1024, hop_length=320); f0 = f0[~np.isnan(f0)]; bd = float(np.subtract(*np.percentile(12 * np.log2(f0), [95, 5]))) if len(f0) > 5 else 0
            nhip = len(y16) / 16000 / n; dam = sum(1 for q in librosa.effects.split(y16, top_db=30) if q[1] - q[0] > 1600)
            diem = (3 if dung else 0) + max(-1.5, tin) * 1.2 + min(bd, 13) / 13 * .9 - max(0, bd - 17) * .1 - max(0, .15 - nhip) * 20 - max(0, nhip - .75) * 2
            if tot is None or diem > tot[0]: tot = (diem, y, dung, nghe, bd, i)
        diem, y, dung, nghe, bd, i = tot; rms = np.sqrt(np.mean(y[np.abs(y) > .02] ** 2)) if (np.abs(y) > .02).any() else .1; y = y * min(.115 / rms, 10); y = np.tanh(y / .9) * .9 if np.abs(y).max() > .9 else y
        dem = int(sr * .012); y[:dem] *= np.linspace(0, 1, dem); y[-dem * 3:] *= np.linspace(1, 0, dem * 3); y = np.concatenate([np.zeros(int(sr * .04)), y, np.zeros(int(sr * .12))]).astype(np.float32)
        ten = f"{k.split('|')[0]}-{hashlib.md5(k.encode()).hexdigest()[:7]}.mp3"
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, y, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-ac', '1', '-ar', '24000', '-b:a', '56k', '-map_metadata', '-1', os.path.join(RA, ten)], check=True)
        b[k] = [ten, round(len(y) / sr, 2), khau_hinh(y, sr, z)]; print(f"{'ĐẠT ' if dung else 'SOÁT'} {k}  nghe ra: {nghe}  dài {len(y) / sr:.1f}s  lên xuống {bd:.0f} nửa cung  (lần {i + 1})", flush=True)
    ghi_bang({**(bang() if a.tap or a.lai else {}), **{k: x for k, x in b.items() if k in lam or not (a.tap or a.lai)}})   # đọc lại bảng: hai lượt chạy song song không ghi đè nhau
if __name__ == '__main__': main()
