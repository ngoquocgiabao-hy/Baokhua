"""Đọc lời thoại cảnh nói thành mp3: hotel/noi/tieng/<mã>.mp3
Giọng Kokoro v1.0 (Apache 2.0) chạy trên máy bằng sherpa-onnx, không gửi gì đi đâu.
Cài: pip install sherpa-onnx soundfile ; tải kokoro-multi-lang-v1_0 ở github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models ; cần ffmpeg, node.
Chạy: python3 tools/noi/tieng.py <thư mục kokoro> [mã câu…]   rồi   node tools/noi/mau.js
Sếp: giọng nam zm_yunxi (50). Câu mẫu cho người học: giọng nữ zf_xiaoyi (48), đọc chậm hơn một chút."""
import json, os, subprocess, sys, tempfile
import sherpa_onnx, soundfile as sf
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); K = sys.argv[1]; RA = os.path.join(GOC, 'hotel/noi/tieng'); TIN = sys.argv[sys.argv.index('--tin') + 1] if '--tin' in sys.argv else None; CHI = set() if TIN else set(sys.argv[2:])
SEP, MAU = (50, 1.0), (48, .88)
js = "const D=require(process.argv[1]);const o=[];for(const k in D.CANH){const q=D.CANH[k];q.luot.forEach(l=>{if(l.sep)o.push([l.sep.a,l.sep.zh,1]);l.chon.forEach(c=>{o.push([c.id,c.zh,0]);if(c.dap)o.push([c.dap.a,c.dap.zh,1])})});if(q.ket)Object.values(q.ket).forEach(c=>o.push([c.a,c.zh,1]))}D.HOI_LAI.forEach(c=>o.push([c.a,c.zh,1]));console.log(JSON.stringify(o))"
CAU = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(GOC, 'hotel/noi-data.js')]))
C = sherpa_onnx
tts = C.OfflineTts(C.OfflineTtsConfig(model=C.OfflineTtsModelConfig(kokoro=C.OfflineTtsKokoroModelConfig(model=f'{K}/model.onnx', voices=f'{K}/voices.bin', tokens=f'{K}/tokens.txt', lexicon=f'{K}/lexicon-zh.txt', data_dir=f'{K}/espeak-ng-data', dict_dir=f'{K}/dict'), num_threads=4)))
if TIN:   # giọng bản ngữ để đo độ tin (tools/noi/do-tin.js); bỏ giọng 46 vì đọc thanh không chuẩn
    os.makedirs(TIN, exist_ok=True)
    for ma, zh, sep in CAU:
        for v in (45, 47, 48, 49, 50, 51, 52):
            if not sep:
                a = tts.generate(zh, sid=v, speed=.95); sf.write(f'{TIN}/{ma}_{v}.wav', a.samples, a.sample_rate)
    sys.exit()
os.makedirs(RA, exist_ok=True)
for ma, zh, sep in CAU:
    if CHI and ma not in CHI: continue
    sid, toc = SEP if sep else MAU
    a = tts.generate(zh, sid=sid, speed=toc)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, a.samples, a.sample_rate)
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '48k', os.path.join(RA, ma + '.mp3')])
    print(ma, zh, round(len(a.samples) / a.sample_rate, 2), flush=True)
