"""Trộn giọng thật trong clip + nhạc thương hiệu + hiệu ứng âm thanh cho video dựng từ clip nói (series/clip_viral.mjs).
Giọng: lọc ù (highpass), giảm ồn gió nhẹ, nén, đưa về −16 LUFS; đặt từng đoạn vào đúng mốc (có thể đọc chậm lại, giữ cao độ).
Nhạc: tự hạ 11 dB khi có giọng (bắt theo đường bao giọng, vào 15 ms, nhả 300 ms). Cả bài về −14 LUFS, đỉnh ≤ −1,5 dBTP.
Chạy:  python3 series/clip_mix.py <plan.json> <ra.wav>
plan.json: { raw, music, dur, voice:[{a,b,at,rate}], sfx:[{kind:'whoosh'|'pop'|'boom'|'ding', at, g}] }
"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np
from scipy.signal import lfilter

P = json.load(open(sys.argv[1])); OUT = sys.argv[2]
SR = 44100; N = int(P['dur'] * SR)
TMP = tempfile.mkdtemp(prefix='clipmix_')
rng = np.random.default_rng(7)


def ff(*a):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)


def read(p, ch=1):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
        x = x.reshape(-1, w.getnchannels())
        return x.mean(1) if ch == 1 else x


# ---- giọng sạch toàn clip, −16 LUFS ----
clean = os.path.join(TMP, 'clean.wav')
ff('-i', P['raw'], '-vn', '-ac', '1', '-ar', str(SR), '-af',
   'highpass=f=90,afftdn=nr=8:nf=-32,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=9', clean)
V = read(clean)
voice = np.zeros(N, np.float32)
for k, v in enumerate(P['voice']):
    a, b, at, rate = v['a'], v['b'], v['at'], v.get('rate', 1.0)
    if rate == 1.0:
        seg = V[int(a * SR):int(b * SR)].copy()
    else:
        tmp = os.path.join(TMP, f'r{k}.wav')
        ff('-ss', str(a), '-t', str(b - a), '-i', clean, '-af', f'atempo={rate}', '-ar', str(SR), tmp)
        seg = read(tmp)
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    i = int(at * SR); seg = seg[:max(0, N - i)]
    voice[i:i + len(seg)] += seg


# ---- hiệu ứng âm thanh tự tổng hợp ----
def t_(d):
    return np.arange(int(d * SR)) / SR


def bandnoise(L, lo, hi):
    x = rng.standard_normal(int(L * SR)); X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(X, len(x)); return y / (np.max(np.abs(y)) + 1e-9)


def sfx(kind):
    if kind == 'whoosh':
        L = 0.42; t = t_(L); e = np.sin(np.pi * t / L) ** 2
        return bandnoise(L, 500, 7000) * e * 0.35
    if kind == 'pop':
        t = t_(0.09); f = 900 + 1400 * np.exp(-t * 60)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * 0.32
    if kind == 'ding':
        t = t_(1.1)
        return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2349 * t) + 0.25 * np.sin(2 * np.pi * 3136 * t)) * np.exp(-t * 4) * 0.16
    if kind == 'boom':
        t = t_(1.2); f = 42 + 90 * np.exp(-t * 14)
        b = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2) * 2.4) * 0.5
        return b + bandnoise(1.2, 2500, 9000) * np.exp(-t * 9) * 0.12
    return np.zeros(1)


fx = np.zeros(N, np.float32)
for s in P.get('sfx', []):
    y = sfx(s['kind']) * s.get('g', 1.0); i = int(s['at'] * SR); y = y[:max(0, N - i)]
    fx[i:i + len(y)] += y

# ---- nhạc: tự hạ khi có giọng ----
M = read(P['music'], 2)[:N]
if len(M) < N:
    M = np.vstack([M, np.zeros((N - len(M), 2), np.float32)])
env = np.abs(voice)
att, rel = np.exp(-1 / (0.015 * SR)), np.exp(-1 / (0.30 * SR))
# đường bao: lên nhanh, xuống chậm (lọc một chiều theo khối 5 ms cho nhanh)
blk = int(0.005 * SR); nb = N // blk + 1
pk = np.array([env[i * blk:(i + 1) * blk].max() if i * blk < N else 0 for i in range(nb)])
e = np.zeros(nb); a_b, r_b = att ** blk, rel ** blk
for i in range(nb):
    prev = e[i - 1] if i else 0
    e[i] = (a_b * prev + (1 - a_b) * pk[i]) if pk[i] > prev else (r_b * prev + (1 - r_b) * pk[i])
e = np.interp(np.arange(N), np.arange(nb) * blk, e)
thr = np.percentile(pk[pk > 0], 60) if (pk > 0).any() else 1
duck_db = P.get('duck', 11.0)
gain = 10 ** (-duck_db * np.clip(e / (thr + 1e-9), 0, 1) / 20)
mix = M * gain[:, None] * 10 ** (P.get('music_db', 0) / 20) + voice[:, None] * 1.0 + fx[:, None]
mix -= mix.mean(0)
mix *= 0.89 / (np.max(np.abs(mix)) + 1e-9)
raw = os.path.join(TMP, 'mix.wav')
with wave.open(raw, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
      f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
ff('-i', raw, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT)
print('đã trộn', OUT, f"{P['dur']:.2f}s · giọng {len(P['voice'])} đoạn · hiệu ứng {len(P.get('sfx', []))}")
