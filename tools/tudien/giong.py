"""Đọc câu mẫu và từ của từ điển bằng giọng Qwen3-TTS CustomVoice (Apache 2.0, giọng máy 'serena', cùng giọng mẫu với cảnh nói).
Chạy: <venv>/bin/python tools/tudien/giong.py <thư mục mô hình> <thư mục tạm> [--loai cau|tu] [--lan 0] [--phan i/n] [--luong 2] [khoá…]
Đọc theo mẻ, câu nào có tệp rồi thì bỏ qua (chạy lại là chạy tiếp). Sau đó: node tools/tudien/chon.js <thư mục tạm>"""
import json, os, subprocess, sys, time
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
def co(k, d):
    a = sys.argv
    if k in a: i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
    return d
loai = co('--loai', 'cau'); lan = int(co('--lan', '0')); i, n = map(int, co('--phan', '0/1').split('/')); me = int(co('--me', '8')); luong = int(co('--luong', '4'))
DS = [x for x in json.loads(subprocess.check_output(['node', os.path.join(GOC, 'tools/tudien/ds.js')])) if x['loai'] == loai]
DAN = {'cau': '标准普通话，吐字清楚，声调准确，语速稍慢，自然亲切', 'tu': '标准普通话，像词典录音一样，吐字清楚，声调准确完整，语速稍慢'}[loai]
# chữ nhiều cách đọc: đưa chữ đồng âm chỉ có một cách đọc để máy khỏi đọc nhầm (得 děi không có chữ đồng âm nên đưa pinyin)
THAY = {'还 huán': '环', '教 jiāo': '交', '只 zhī': '知', '间 jiān': '尖', '种 zhǒng': '肿', '地 de': '的', '得 děi': 'děi'}
cv, tam, chi = sys.argv[1], sys.argv[2], set(sys.argv[3:]); os.makedirs(tam, exist_ok=True)
import torch, soundfile as sf
torch.set_num_threads(luong)
from qwen_tts import Qwen3TTSModel
m = Qwen3TTSModel.from_pretrained(cv, device_map='cpu', dtype=torch.bfloat16)
viec = [x for q, x in enumerate(DS) if (not chi or x['k'] in chi) and q % n == i and not os.path.exists(f"{tam}/{x['k']}.{lan}.wav")]
viec.sort(key=lambda x: len(x['zh']))   # câu dài ngang nhau đọc chung một mẻ
for b in range(0, len(viec), me):
    ks = viec[b:b + me]; t = time.time(); torch.manual_seed(730 + lan * 97 + b)
    w, sr = m.generate_custom_voice(text=[THAY.get(x['zh'] + ' ' + x['py'], x['zh']) + ('。' if loai == 'tu' else '') for x in ks], speaker=['serena'] * len(ks), language=['chinese'] * len(ks), instruct=[DAN] * len(ks), max_new_tokens=160 if loai == 'cau' else 60)
    for x, y in zip(ks, w): sf.write(f"{tam}/{x['k']}.{lan}.wav", y, sr)
    print(b + len(ks), '/', len(viec), round((time.time() - t) / len(ks), 1), 'giây/câu', flush=True)
print('XONG', flush=True)
