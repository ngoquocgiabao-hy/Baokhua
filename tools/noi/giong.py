"""Đọc lời thoại cảnh nói bằng giọng có cảm xúc: hotel/noi/tieng/<mã>.mp3
Bộ giọng Qwen3-TTS 1.7B CustomVoice (Alibaba Qwen, giấy phép Apache 2.0), chạy ngay trên máy dựng, không gửi gì đi đâu.
Mỗi câu có một lời dặn diễn xuất bằng tiếng Trung (LOI_DAN bên dưới), đọc nhiều lần rồi máy chấm của chính cảnh nói chọn lần đúng âm, đúng thanh nhất.
Cài:  python3 -m venv v && v/bin/pip install torch torchaudio qwen-tts soundfile huggingface_hub
      v/bin/python -c "from huggingface_hub import snapshot_download as s; s('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', local_dir='cv')"
Chạy: v/bin/python tools/noi/giong.py <thư mục cv> <thư mục tạm> [--lan 4] [mã câu…]     đọc ra <tạm>/<mã>.<lần>.wav
      node tools/noi/chon-giong.js <tạm> [mã câu…]                                       chấm, chọn, ghi mp3
      node tools/noi/mau.js                                                              tính lại khẩu hình, đường giọng mẫu"""
import json, os, subprocess, sys, time

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
DS = json.loads(subprocess.check_output(['node', os.path.join(GOC, 'tools/noi/cau.js')]))
GIONG = {'sep': 'uncle_fu', 'mau': 'serena', 'co': 'vivian', 'lamgia': 'uncle_fu'}
MAU = '标准普通话，吐字清楚，声调准确，语速稍慢，'
LOI_DAN = {
    's1': '工厂经理早上给下属打电话，语气自然干脆，带一点关心', 'r1a': '满意，简短，沉稳', 'r1b': '大吃一惊，不敢相信，提高嗓门',
    's2': '着急又不满，皱着眉头追问，语速偏快', 'r2a': '吃惊，疑问，尾音上扬', 'r2b': '非常生气，提高嗓门训斥下属',
    's3': '压着火气，急切地追问', 'r3a': '松了一口气，确认时间，语气缓和', 'r3b': '生气，斩钉截铁地拒绝，语气强硬',
    's4': '公事公办，一边看单子一边问，语速平稳', 'r4a': '核对数字，满意地确认', 'r4b': '不耐烦，怀疑，让对方重新看',
    's5': '焦急，压力很大，叹着气问', 'r5a': '放下心来，爽快地催促', 'r5b': '急了，提高声音，不满',
    's6': '语气放松，信任下属，沉稳地交代', 'kt': '开心，笑着夸奖，热情温暖', 'kv': '有点失望但是克制，语重心长地提醒',
    'h1': '没听清楚，疑惑又有点急，提高声音', 'h2': '耐心，放慢语速',
    'rc1': '初次见面，甜甜地笑着打招呼，声音明亮亲切', 'rc2': '开心地道别，声音轻快', 'rv1': '六十多岁的男人，隔了二十多年回到恩人面前，哽咽，声音发颤，很轻，很深情',
    '1a': MAU + '礼貌，有精神', '1b': MAU + '刚睡醒，迷迷糊糊', '2a': MAU + '诚恳地道歉', '2b': MAU + '有点心虚', '3a': MAU + '肯定，有把握', '3b': MAU + '犹豫，没有把握',
    '4a': MAU + '认真地报数字', '4b': MAU + '认真地报数字', '5a': MAU + '主动，果断', '5b': MAU + '客气', '6a': MAU + '让人安心，亲切', '6b': MAU + '礼貌地道别',
    'c1': MAU + '热情，微笑', 'c2': MAU + '热情，微笑', 'q1': MAU + '坚定地许下承诺，充满感情，最后一个字“来”读清楚第二声，尾音上扬', 'q2': MAU + '温柔，充满感情', 'v1': MAU + '温暖，充满感情',
}

if __name__ == '__main__':
    doi = sys.argv[1:]; lan = 4
    if '--lan' in doi: i = doi.index('--lan'); lan = int(doi[i + 1]); del doi[i:i + 2]
    cv, tam, chi = doi[0], doi[1], set(doi[2:]); os.makedirs(tam, exist_ok=True)
    import torch, soundfile as sf
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained(cv, device_map='cpu', dtype=torch.bfloat16)
    for c in DS:
        if chi and c['a'] not in chi: continue
        t = time.time(); d = LOI_DAN[c['a']]; s = GIONG[c['ai']]
        for k in range(lan):
            f = f"{tam}/{c['a']}.{k}.wav"
            if os.path.exists(f): continue
            torch.manual_seed(730 + k * 97); w, sr = m.generate_custom_voice(text=c['zh'], speaker=s, language='chinese', instruct=d); sf.write(f, w[0], sr)
        print(c['a'], c['zh'], round(time.time() - t, 1), 'giây', flush=True)
    print('XONG', flush=True)
