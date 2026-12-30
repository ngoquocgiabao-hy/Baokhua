"""Đọc lời thoại cảnh nói bằng giọng có cảm xúc: hotel/noi/tieng/<mã>.mp3
Bộ giọng Qwen3-TTS 1.7B CustomVoice (Alibaba Qwen, giấy phép Apache 2.0), chạy ngay trên máy dựng, không gửi gì đi đâu.
Mỗi câu có một lời dặn diễn xuất bằng tiếng Trung (LOI_DAN bên dưới), đọc nhiều lần rồi máy chấm của chính cảnh nói chọn lần đúng âm, đúng thanh nhất.
Cài:  python3 -m venv v && v/bin/pip install torch torchaudio qwen-tts soundfile huggingface_hub
      v/bin/python -c "from huggingface_hub import snapshot_download as s; s('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', local_dir='cv')"
Chạy: v/bin/python tools/noi/giong.py <thư mục cv> <thư mục tạm> [--lan 4] [--me 8] [--phan i/n] [mã câu…]     đọc ra <tạm>/<mã>.<lần>.wav
      node tools/noi/chon-giong.js <tạm> [mã câu…]                                       chấm, chọn, ghi mp3
      node tools/noi/mau.js                                                              tính lại khẩu hình, đường giọng mẫu"""
import json, os, subprocess, sys, time

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
DS = json.loads(subprocess.check_output(['node', os.path.join(GOC, 'tools/noi/cau.js')]))
GIONG = {'sep': 'uncle_fu', 'mau': 'serena', 'co': 'vivian', 'lamgia': 'uncle_fu', 'nam': 'dylan', 'namlon': 'uncle_fu', 'nu': 'vivian'}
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
    # cảnh theo nghề: người đối diện, rồi câu mẫu cho người học
    'hn1': '礼貌，略带疑惑，语气平和', 'hn2': '礼貌地请求，尾音上扬', 'hv1': '礼貌，略带疑惑，语气平和', 'hv2': '礼貌地请求，尾音上扬', 'lt-s1': '中年男客人，刚下车，有点累，礼貌自然', 'lt-r1a': '简短，自然，友好',
    'lt-r1b': '不耐烦，提高声音', 'lt-s2': '确认，尾音上扬，带一点期待', 'lt-r2a': '惊喜，开心', 'lt-r2b': '吃惊又生气，提高声音', 'lt-s3': '随口询问，自然', 'lt-r3a': '听明白了，满意',
    'lt-r3b': '疑惑，指着卡片', 'lt-s4': '有点累，请人帮忙，客气', 'lt-r4a': '真诚地感谢，温暖', 'lt-r4b': '无奈，有点不高兴', 'lt-s5': '疲惫但是放松', 'lt-kt': '非常满意，真心夸奖，热情',
    'lt-kv': '很累，无奈，叹气', 'pv-s1': '女经理面试，亲切专业，语速平稳', 'pv-r1a': '有点惊喜，夸奖', 'pv-r1b': '吃惊，反问', 'pv-s2': '专业，平稳地提问', 'pv-r2a': '点头认可，满意',
    'pv-r2b': '疑惑，追问', 'pv-s3': '认真地提问，看着对方', 'pv-r3a': '满意，肯定', 'pv-r3b': '怀疑，反问', 'pv-s4': '客气地试探', 'pv-r4a': '爽快地答应',
    'pv-r4b': '失望，委婉', 'pv-s5': '亲切地询问', 'pv-kt': '开心地宣布好消息，热情', 'pv-kv': '客气，平淡', 'nh-s1': '女客人，自然亲切地询问', 'nh-r1a': '开心，自然',
    'nh-r1b': '不满，嘟囔', 'nh-s2': '好奇，期待', 'nh-r2a': '开心，爽快地点菜', 'nh-r2b': '为难，拿不定主意', 'nh-s3': '有点担心地询问', 'nh-r3a': '放心了，开心',
    'nh-r3b': '吃惊，不相信', 'nh-s4': '不满，着急地抱怨', 'nh-r4a': '语气缓和，客气', 'nh-r4b': '生气，提高声音', 'nh-s5': '轻松地招呼服务员', 'nh-r5b': '大吃一惊，提高声音',
    'nh-kt': '非常满意，开心，热情', 'nh-kv': '客气地提意见', 'kh-s1': '验货员，皱着眉头，严肃地指出问题', 'kh-r1a': '公事公办，语气平稳', 'kh-r1b': '生气，提高嗓门', 'kh-s2': '严肃地询问数字',
    'kh-r2a': '一边写一边说，平稳', 'kh-r2b': '疑惑，不满', 'kh-s3': '严肃地追问原因', 'kh-r3a': '认真地提出要求', 'kh-r3b': '不放心，不满地反问', 'kh-s4': '有点着急地询问',
    'kh-r4a': '满意，语气缓和', 'kh-r4b': '不耐烦，追问', 'kh-s5': '满意，公事公办', 'kh-kt': '爽朗地笑着，热情，握手告别', 'kh-kv': '严肃，冷淡', 'dd-s1': '旅行团领队，热情地打招呼',
    'dd-r1a': '开心，赞叹', 'dd-r1b': '吃惊，请对方等一等', 'dd-s2': '认真地询问', 'dd-r2a': '轻松地解释', 'dd-r2b': '着急，提高声音', 'dd-s3': '认真地询问',
    'dd-r3a': '大声地提醒大家，开朗', 'dd-r3b': '担心，怀疑', 'dd-s4': '着急，担心', 'dd-r4a': '感动，真诚地夸奖', 'dd-r4b': '担心，焦急', 'dd-s5': '随口询问，自然',
    'dd-r5b': '疑惑，反问', 'dd-kt': '兴高采烈地招呼大家', 'dd-kv': '无奈，有点失望',
    'lt-1a': MAU + '热情，礼貌', 'lt-1b': MAU + '平淡', 'lt-2a': MAU + '热情，微笑', 'lt-2b': MAU + '抱歉', 'lt-3a': MAU + '清楚，亲切', 'lt-3b': MAU + '平淡', 'lt-4a': MAU + '热情，爽快', 'lt-4b': MAU + '平淡',
    'lt-5a': MAU + '温柔，亲切', 'lt-5b': MAU + '礼貌', 'pv-1a': MAU + '自信，礼貌', 'pv-1b': MAU + '没有精神', 'pv-2a': MAU + '自信', 'pv-2b': MAU + '平淡', 'pv-3a': MAU + '真诚，有热情', 'pv-3b': MAU + '随意',
    'pv-4a': MAU + '爽快，礼貌', 'pv-4b': MAU + '没有精神', 'pv-5a': MAU + '期待，礼貌', 'pv-5b': MAU + '礼貌', 'nh-1a': MAU + '热情，微笑', 'nh-1b': MAU + '平淡', 'nh-2a': MAU + '热情，微笑', 'nh-2b': MAU + '随意',
    'nh-3a': MAU + '诚恳，清楚', 'nh-3b': MAU + '随意', 'nh-4a': MAU + '诚恳地道歉', 'nh-4b': MAU + '客气', 'nh-5a': MAU + '热情，清楚', 'nh-5b': MAU + '平淡，清楚', 'kh-1a': MAU + '诚恳地道歉', 'kh-1b': MAU + '随意',
    'kh-2a': MAU + '认真地报数字', 'kh-2b': MAU + '认真地报数字', 'kh-3a': MAU + '认真地解释', 'kh-3b': MAU + '犹豫', 'kh-4a': MAU + '肯定，有把握', 'kh-4b': MAU + '客气', 'kh-5a': MAU + '礼貌，微笑', 'kh-5b': MAU + '平淡',
    'dd-1a': MAU + '热情，欢迎', 'dd-1b': MAU + '催促', 'dd-2a': MAU + '认真', 'dd-2b': MAU + '随意', 'dd-3a': MAU + '认真地提醒，清楚', 'dd-3b': MAU + '随意', 'dd-4a': MAU + '果断，关心', 'dd-4b': MAU + '安慰',
    'dd-5a': MAU + '清楚，亲切', 'dd-5b': MAU + '平淡，清楚',
}

if __name__ == '__main__':
    doi = sys.argv[1:]
    def co(k, d):
        if k in doi: i = doi.index(k); v = doi[i + 1]; del doi[i:i + 2]; return v
        return d
    lan = int(co('--lan', '4')); i, n = map(int, co('--phan', '0/1').split('/')); me = int(co('--me', '1')); luong = int(co('--luong', '4'))   # --me: số câu đọc chung một mẻ (nhanh hơn nhiều trên máy không có card đồ hoạ)
    cv, tam, chi = doi[0], doi[1], set(doi[2:]); os.makedirs(tam, exist_ok=True)
    import torch, soundfile as sf
    torch.set_num_threads(luong)
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained(cv, device_map='cpu', dtype=torch.bfloat16)
    for g in ('dylan', 'eric'): m.model.config.talker_config.spk_is_dialect[g] = False   # hai giọng này mặc định nói tiếng địa phương
    ds = sorted([c for q, c in enumerate(c for c in DS if not chi or c['a'] in chi) if q % n == i], key=lambda c: len(c['zh']))
    for k in range(lan):
        viec = [c for c in ds if not os.path.exists(f"{tam}/{c['a']}.{k}.wav")]
        for b in range(0, len(viec), me):
            ks = viec[b:b + me]; t = time.time(); torch.manual_seed(730 + k * 97 + (b if me > 1 else 0))
            w, sr = m.generate_custom_voice(text=[c['zh'] for c in ks], speaker=[GIONG[c['ai']] for c in ks], language=['chinese'] * len(ks), instruct=[LOI_DAN[c['a']] for c in ks], max_new_tokens=160)
            for c, y in zip(ks, w): sf.write(f"{tam}/{c['a']}.{k}.wav", y, sr)
            print(f"lần {k}: {b + len(ks)} / {len(viec)}", round((time.time() - t) / len(ks), 1), 'giây/câu', flush=True)
    print('XONG', flush=True)
