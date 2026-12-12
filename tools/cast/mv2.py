#!/usr/bin/env python3
"""MV bài hát kiểu phim ngắn (tools/cast/mv2.html): cắt cảnh theo nhịp, câu chuyện, biểu cảm, chữ hạt sáng,
chữ lời trong cảnh, tiếng hiệu ứng tự tổng hợp – rồi tools/song/mv.py --bare ghép âm thanh, khung mặt anh, móc câu 3 giây.

  python3 tools/cast/mv2.py <bản nhạc.json> --out-dir <thư mục> [--fps 30] [--size 720x1280] [--jobs 3]
          [--only 3,10.5,24.4]       (chỉ chụp vài giây để soát)
          [--audio nhac.m4a --guide | --sync sync.json --face ban_thu.mov ...]   (ghép MV luôn sau khi quay)
Cần: máy chủ tĩnh ở gốc repo cổng 8766 (npx http-server -p 8766 -c-1 -s .), Playwright (Chromium có sẵn), ffmpeg,
phông ở tools/cast/fonts (xem tools/cast/README.md). Ra: scene.mp4 (không tiếng), sfx.wav, cues.json, mv.mp4 (khi có --audio).
"""
import argparse
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "song"))
import songlib  # noqa: E402

LEAD, TAIL = 0.25, 2.2
SR = 48000


def cues_of(tl):
    lines = []
    for ln in tl["lines"]:
        if not ln["syl"]:
            continue
        lines.append({k: ln[k] for k in ("zh", "py", "vi", "sing", "units", "voice", "part")} |
                     {"py_units": [list(x) for x in ln["py_units"]], "syl": [[round(a, 4), round(b, 4)] for a, b in ln["syl"]]})
    return {"lead": LEAD, "dur": round(tl["song_sec"] + LEAD + TAIL, 3), "hits": [h["t"] for h in tl["hits"]], "lines": lines}


# ---------------------------------------------------------------- tiếng hiệu ứng (tự tổng hợp, không dùng AI)
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))
    return e


def noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def lp(x, k):  # lọc thông thấp 1 cực, k 0–1 (nhỏ = tối)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


def sweep(f0, f1, dur, shape=1.0):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    f = f0 + (f1 - f0) * t ** shape
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def sfx_sound(kind, seed=0):
    if kind == "whoosh":
        n = int(0.42 * SR)
        x = noise(n, seed)
        t = np.linspace(0, 1, n)
        k = 0.02 + 0.25 * np.sin(np.pi * t) ** 2
        y = np.empty(n)
        acc = 0.0
        for i in range(n):
            acc += k[i] * (x[i] - acc)
            y[i] = acc
        return y * np.sin(np.pi * t) ** 1.5 * 2.2
    if kind == "hit":
        n = int(0.35 * SR)
        return (sweep(160, 45, 0.35, 0.5) * env(n, 0.002, 0.09) * 0.9 + lp(noise(n, seed), 0.3) * env(n, 0.001, 0.03) * 0.5)
    if kind == "pop":
        n = int(0.16 * SR)
        return sweep(380, 1250, 0.16, 0.6) * env(n, 0.002, 0.05) * 0.7
    if kind == "boom":
        n = int(1.6 * SR)
        x = lp(noise(n, seed), 0.06) * env(n, 0.004, 0.45) * 2.6
        crack = lp(noise(n, seed + 1), 0.5) * env(n, 0.0005, 0.05) * 0.5
        tail = np.zeros(n)
        rng = np.random.default_rng(seed + 2)
        for _ in range(26):  # lách tách
            p = int(rng.uniform(0.25, 1.3) * SR)
            m = int(0.012 * SR)
            if p + m < n:
                tail[p:p + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (0.003 * SR)) * 0.35
        return x + crack + tail
    if kind == "ring":  # chuông điện thoại 叮铃铃: 2 tần số rung nhanh
        n = int(1.0 * SR)
        t = np.arange(n) / SR
        g = (np.sin(2 * np.pi * 22 * t) > 0).astype(float)
        y = (np.sin(2 * np.pi * 1320 * t) + 0.6 * np.sin(2 * np.pi * 1760 * t)) * g
        return y * env(n, 0.01, 0.7) * 0.35
    if kind == "growl":  # bụng réo
        n = int(0.9 * SR)
        t = np.arange(n) / SR
        f = 70 + 25 * np.sin(2 * np.pi * 3.3 * t)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
        return y * np.sin(np.pi * t / 0.9) * 0.8
    if kind == "rumble":  # vali lăn + bước chân dồn dập
        n = int(1.4 * SR)
        y = lp(noise(n, seed), 0.04) * 2.5
        t = np.arange(n) / SR
        steps = (np.sin(2 * np.pi * 7.5 * t) > 0.85).astype(float)
        y += lp(noise(n, seed + 3), 0.2) * steps * 0.8
        return y * np.sin(np.pi * t / 1.4) * 0.8
    if kind == "riser":
        n = int(1.1 * SR)
        t = np.linspace(0, 1, n)
        return (sweep(220, 1100, 1.1, 1.6) * 0.35 + lp(noise(n, seed), 0.15) * 0.5) * t ** 1.5 * 0.8
    if kind == "sparkle":
        n = int(0.9 * SR)
        y = np.zeros(n)
        for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
            p = int(i * 0.06 * SR)
            m = n - p
            y[p:] += np.sin(2 * np.pi * f * np.arange(m) / SR) * env(m, 0.002, 0.18) * 0.22
        return y
    if kind == "chimes":
        n = int(2.2 * SR)
        y = np.zeros(n)
        rng = np.random.default_rng(seed)
        for i in range(14):
            p = int(i * 0.12 * SR)
            f = rng.choice([1047, 1319, 1568, 2093, 2637])
            m = n - p
            y[p:] += np.sin(2 * np.pi * f * np.arange(m) / SR) * env(m, 0.002, 0.35) * 0.16
        return y
    if kind == "thud":
        n = int(0.5 * SR)
        return sweep(120, 40, 0.5, 0.4) * env(n, 0.002, 0.12) * 1.0 + lp(noise(n, seed), 0.1) * env(n, 0.001, 0.06) * 0.8
    return np.zeros(1)


SFX_LEVEL = 0.5  # cả lớp tiếng hiệu ứng: nằm dưới tiếng hát (−6 dB so với mức thử đầu)
GAIN = {"whoosh": 0.22, "hit": 0.28, "pop": 0.2, "boom": 0.24, "ring": 0.16, "growl": 0.3, "rumble": 0.22, "riser": 0.18,
        "sparkle": 0.16, "chimes": 0.2, "thud": 0.3}


def build_sfx(events, dur, path):
    buf = np.zeros(int((dur + 3) * SR))
    seen = set()
    for i, e in enumerate(events):
        key = (e["k"], round(e["t"], 2))
        if key in seen:
            continue
        seen.add(key)
        x = sfx_sound(e["k"], i) * GAIN.get(e["k"], 0.2) * SFX_LEVEL
        p = int(e["t"] * SR)
        if p < 0 or p >= len(buf):
            continue
        m = min(len(x), len(buf) - p)
        buf[p:p + m] += x[:m]
    pk = np.max(np.abs(buf)) or 1
    if pk > 0.9:
        buf *= 0.9 / pk
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())


# ---------------------------------------------------------------- quay
def shot_starts(cues_path, size):
    """giây MV các chỗ cắt cảnh (để chia đoạn cho các tiến trình)"""
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});"
          "const p=await b.newPage({viewport:{width:%d,height:%d}});await p.goto('http://localhost:8766/tools/cast/mv2.html');"
          "await p.waitForFunction(()=>window.__ready,null,{timeout:180000});"
          "await p.evaluate(c=>window.setCues(c),JSON.parse(require('fs').readFileSync(%s,'utf8')));"
          "console.log(JSON.stringify(await p.evaluate(()=>window.shotStarts())));await b.close();})();") % (size[0], size[1], json.dumps(cues_path))
    out = subprocess.run(["node", "-e", js], cwd=ROOT, stdout=subprocess.PIPE, text=True, check=True).stdout.strip().splitlines()[-1]
    return json.loads(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--size", default="720x1280")
    ap.add_argument("--jobs", type=int, default=3)
    ap.add_argument("--only", help="chỉ chụp các giây này (soát), vd 3,10.5")
    ap.add_argument("--skip-render", action="store_true", help="dùng khung đã quay sẵn trong out-dir/frames")
    ap.add_argument("--audio")
    ap.add_argument("--guide", action="store_true")
    ap.add_argument("--sync")
    ap.add_argument("--face")
    ap.add_argument("--max-mb", type=float)
    ap.add_argument("--out")
    a = ap.parse_args()
    od = os.path.abspath(a.out_dir)
    os.makedirs(od, exist_ok=True)
    tl = songlib.load(a.spec)
    cues = cues_of(tl)
    cp = os.path.join(od, "cues.json")
    with open(cp, "w", encoding="utf-8") as f:
        json.dump(cues, f, ensure_ascii=False)
    W, H = map(int, a.size.split("x"))
    r2 = os.path.join(HERE, "render2.js")
    fr = os.path.join(od, "frames")
    if a.only:
        subprocess.run(["node", r2, os.path.join(od, "soat"), str(a.fps), str(W), str(H), "only", a.only, cp], cwd=ROOT, check=True)
        print("Khung soát:", os.path.join(od, "soat"))
        return
    N = round(cues["dur"] * a.fps)
    if not a.skip_render:
        cuts = [s for s in shot_starts(cp, (W, H)) if 0 < s < cues["dur"]]
        # chia N khung thành --jobs đoạn, mỗi chỗ chia rơi vào chỗ cắt cảnh gần nhất
        bounds = [0]
        for j in range(1, a.jobs):
            want = cues["dur"] * j / a.jobs
            c = min(cuts, key=lambda x: abs(x - want))
            bounds.append(round(c * a.fps))
        bounds.append(N)
        bounds = sorted(set(bounds))
        os.makedirs(fr, exist_ok=True)
        procs = []
        for j in range(len(bounds) - 1):
            log = open(os.path.join(od, "render_%d.log" % j), "w")
            procs.append(subprocess.Popen(["node", r2, fr, str(a.fps), str(W), str(H), str(bounds[j]), str(bounds[j + 1]), cp],
                                          cwd=ROOT, stdout=log, stderr=subprocess.STDOUT))
        print("Đang quay %d khung bằng %d tiến trình: %s" % (N, len(procs), bounds), flush=True)
        for p in procs:
            p.wait()
            if p.returncode:
                sys.exit("Một tiến trình quay lỗi – xem render_*.log")
    # tiếng hiệu ứng: gộp danh sách từ các tiến trình (pháo hoa chỉ biết khi quay)
    ev = []
    for fn in os.listdir(fr):
        if fn.startswith("sfx_") and fn.endswith(".json"):
            ev += json.load(open(os.path.join(fr, fn)))
    ev.sort(key=lambda e: e["t"])
    with open(os.path.join(od, "sfx.json"), "w") as f:
        json.dump(ev, f)
    build_sfx(ev, cues["dur"], os.path.join(od, "sfx.wav"))
    scene = os.path.join(od, "scene.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(a.fps), "-i", os.path.join(fr, "f%05d.jpg"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", scene], check=True)
    print("Cảnh:", scene, "· tiếng hiệu ứng:", len(ev), "lần")
    if not a.audio:
        return
    # trộn tiếng hiệu ứng dưới nhạc: giờ MV t ↔ giây (vào bài − LEAD + t) trong tệp âm thanh
    start = tl["count_sec"] if a.guide else float(json.load(open(a.sync))["song_start_sec"])
    mixed = os.path.join(od, "nhac_va_hieu_ung.m4a")
    d0 = max(0, start - LEAD)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.audio, "-i", os.path.join(od, "sfx.wav"), "-filter_complex",
                    "[1:a]aresample=48000,adelay=%d|%d[s];[0:a]aresample=48000[m];[m][s]amix=inputs=2:duration=first:normalize=0,"
                    "alimiter=limit=0.89:level=false[a]" % (d0 * 1000, d0 * 1000), "-map", "[a]", "-c:a", "aac", "-b:a", "192k", mixed], check=True)
    spec2 = os.path.join(od, "spec_mv2.json")
    sp = json.load(open(a.spec, encoding="utf-8"))
    sp["scenes"] = [{"bar": 1, "clip": scene, "from": 0}]
    sp["_base_dir"] = os.path.dirname(os.path.abspath(a.spec))
    with open(spec2, "w", encoding="utf-8") as f:
        json.dump(sp, f, ensure_ascii=False)
    cmd = [sys.executable, os.path.join(ROOT, "tools", "song", "mv.py"), a.spec, "--audio", mixed, "--bare", "--bg", scene,
           "--out", a.out or os.path.join(od, "mv.mp4")]
    if a.guide:
        cmd.append("--guide")
    if a.sync:
        cmd += ["--sync", a.sync]
    if a.face:
        cmd += ["--face", a.face]
    if a.max_mb:
        cmd += ["--max-mb", str(a.max_mb)]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    main()
