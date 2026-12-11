#!/usr/bin/env python3
"""Mix/master bản thu tự đàn hát (điện thoại) cho TikTok/Reels/Shorts + tìm tiếng vỗ tay để khớp giờ chữ karaoke.

Chuỗi xử lý (ffmpeg): cắt rền dưới 70 Hz → giảm ồn nhẹ → EQ (−2 dB ở 250 Hz cho bớt đục, +2 dB ở 3 kHz cho rõ lời,
+1,5 dB từ 10 kHz cho sáng) → giảm xì (de-esser) → nén 3:1 từ −18 dB → vang phòng rất nhẹ → chuẩn âm lượng
2 lượt −14 LUFS, đỉnh thật ≤ −1 dBTP (mức các nền tảng video ngắn dùng) → chặn đỉnh an toàn.

Dùng:
  python3 tools/song/master.py <bản thu.mov|.mp4|.m4a|.wav> <thư mục ra> [--spec bản nhạc.json]
          [--clap 3.84] [--denoise 0..3] [--room 0..2] [--no-sync]
Ra: master.wav (48 kHz 24-bit), master.m4a (AAC 256k), sync.json (giây vỗ tay, giây vào bài), bao_cao.txt
(âm lượng trước/sau, đỉnh, có vỡ tiếng không, ồn phòng, nhịp ổn định không – để góp ý buổi thu sau).
Cần: Python 3 + numpy + ffmpeg.
"""
import argparse
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import songlib  # noqa: E402

AR = 48000


def decode(path, sr=AR):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                       stdout=subprocess.PIPE, check=True)
    return np.frombuffer(p.stdout, dtype="<f4").astype(np.float64)


def frames_rms(x, sr, win):
    n = int(win * sr)
    k = len(x) // n
    if k == 0:
        return np.zeros(1)
    return np.sqrt(np.mean(x[: k * n].reshape(k, n) ** 2, axis=1) + 1e-12)


def find_clap(x, sr, window=15.0):
    """Tìm tiếng vỗ tay: tiếng gắt đầu tiên nổi lên từ nền yên lặng và tắt nhanh trong ~150 ms
    (tiếng đàn/hát thì ngân dài). Không thấy thì lấy tiếng gắt mạnh nhất trong cửa sổ."""
    hp = np.diff(x[: int(window * sr)], prepend=0.0)  # nhấn tần cao cho rõ tiếng vỗ
    e = frames_rms(hp, sr, 0.005)
    db = 20 * np.log10(e)
    floor = np.percentile(db, 20)
    best, cands = None, []
    for k in range(20, len(e) - 60):
        prev = np.mean(e[k - 20:k - 2])
        if e[k] > 8 * prev and db[k] > max(floor + 20, -45) and e[k] >= e[k - 1]:
            pk = k + int(np.argmax(e[k:k + 4]))
            tail = np.mean(e[pk + 30:pk + 50])
            ratio = e[pk] / (prev + 1e-12)
            cands.append((pk, ratio, tail / e[pk]))
            if tail < 0.12 * e[pk] and best is None:
                best = pk
    if best is None and cands:
        best = max(cands, key=lambda c: c[1])[0]
    if best is None:
        return None
    # chỉnh về đúng mép đầu tiếng vỗ (mẫu đầu tiên vượt 30% đỉnh trong khung)
    a = best * int(0.005 * sr)
    seg = np.abs(hp[max(0, a - int(0.005 * sr)): a + int(0.01 * sr)])
    i = int(np.argmax(seg > 0.3 * seg.max())) if seg.size else 0
    return (max(0, a - int(0.005 * sr)) + i) / sr


def onset_curve(x, sr):
    hop, n = 256, 1024
    k = (len(x) - n) // hop
    if k <= 0:
        return np.zeros(1), hop / sr, 0.0
    idx = np.arange(n)[None, :] + hop * np.arange(k)[:, None]
    mag = np.abs(np.fft.rfft(x[idx] * np.hanning(n), axis=1))
    flux = np.maximum(0, np.diff(np.log1p(mag * 50), axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    flux -= np.convolve(flux, np.ones(16) / 16, mode="same")
    return np.maximum(flux, 0), hop / sr, n / 2 / sr


def timing_check(x, sr, tl, song_start):
    """Tham khảo: so tiếng gảy/hát mạnh ở phách 1 từng ô nhịp với lưới nhịp của nhạc dẫn."""
    fl, step, lag = onset_curve(x, sr)
    thr = np.percentile(fl, 90)
    devs = []
    for bar in tl["bars"]:
        t = song_start + bar["beat"] * tl["spb"]
        c = int(round((t - lag) / step))  # khung k bắt đầu ở k*step, tâm ở k*step + lag
        w = int(0.12 / step)
        if c - w < 0 or c + w >= len(fl):
            continue
        seg = fl[c - w:c + w + 1]
        j = int(np.argmax(seg))
        if seg[j] >= thr:
            devs.append((t - song_start, (j - w) * step * 1000))
    if len(devs) < 4:
        return None
    ts = np.array([d[0] for d in devs])
    ds = np.array([d[1] for d in devs])
    slope = np.polyfit(ts, ds, 1)[0] if len(ts) > 2 else 0.0
    return {"bars_measured": len(devs), "median_abs_ms": float(np.median(np.abs(ds))),
            "mean_ms": float(np.mean(ds)), "drift_ms_per_10s": float(slope * 10),
            "late_bars": [round(t, 1) for t, d in devs if abs(d) > 70]}


def stats(x, sr):
    peak = float(20 * np.log10(np.abs(x).max() + 1e-12))
    clip = int(np.sum(np.abs(x) > 0.989))
    r = 20 * np.log10(frames_rms(x, sr, 0.05))
    return {"peak_dbfs": round(peak, 1), "clipped_samples": clip,
            "noise_floor_db": round(float(np.percentile(r, 10)), 1), "loud_db": round(float(np.percentile(r, 95)), 1)}


def chain(denoise, room):
    f = ["aformat=sample_rates=48000:channel_layouts=stereo", "highpass=f=70:poles=2"]
    if denoise > 0:
        f.append("afftdn=nr=%d:nf=-42:tn=1" % {1: 6, 2: 10, 3: 16}[min(3, denoise)])
    f += ["equalizer=f=250:t=q:w=1.0:g=-2", "equalizer=f=3000:t=q:w=1.2:g=2", "highshelf=f=10000:g=1.5",
          "deesser=i=0.35:m=0.5:f=0.5",
          "acompressor=threshold=-18dB:ratio=3:attack=8:release=140:makeup=2:knee=4"]
    if room > 0:
        d = {1: ("31|57", "0.10|0.06"), 2: ("37|71|103", "0.16|0.10|0.06")}[min(2, room)]
        f.append("aecho=1.0:0.95:%s:%s" % d)
    return f


def loudnorm_measure(src, pre):
    af = ",".join(pre + ["loudnorm=I=-14:TP=-1:LRA=11:print_format=json"])
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-vn", "-af", af, "-f", "null", "-"],
                       stderr=subprocess.PIPE, text=True, check=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S)
    return json.loads(m.group(0))


def main():
    ap = argparse.ArgumentParser(description="Mix/master bản thu tự đàn hát")
    ap.add_argument("src")
    ap.add_argument("outdir")
    ap.add_argument("--spec", help="bản nhạc JSON (để tính giây vào bài và kiểm nhịp)")
    ap.add_argument("--clap", type=float, help="tự nhập giây vỗ tay nếu máy tìm sai")
    ap.add_argument("--no-sync", action="store_true", help="không tìm vỗ tay (bài không có nhạc dẫn)")
    ap.add_argument("--denoise", type=int, default=1, help="0 tắt · 1 nhẹ (mặc định) · 2 vừa · 3 mạnh (phòng ồn)")
    ap.add_argument("--room", type=int, default=1, help="vang phòng 0 tắt · 1 rất nhẹ (mặc định) · 2 rõ hơn")
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    raw = decode(a.src)
    rep = {"src": os.path.basename(a.src), "duration": round(len(raw) / AR, 2), "raw": stats(raw, AR)}

    tl = songlib.load(a.spec) if a.spec else None
    if not a.no_sync:
        clap_t = a.clap if a.clap is not None else find_clap(raw, AR)
        rep["clap_sec"] = None if clap_t is None else round(clap_t, 3)
        if clap_t is not None and tl:
            song_start = clap_t + (tl["count_sec"] - tl["clap_sec"])
            rep["song_start_sec"] = round(song_start, 3)
            rep["song_sec"] = round(tl["song_sec"], 2)
            rep["timing"] = timing_check(raw, AR, tl, song_start)

    pre = chain(a.denoise, a.room)
    m = loudnorm_measure(a.src, pre)
    ln = ("loudnorm=I=-14:TP=-1:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:"
          "offset=%s:linear=true" % (m["input_i"], m["input_tp"], m["input_lra"], m["input_thresh"], m["target_offset"]))
    af = ",".join(pre + [ln, "alimiter=limit=0.891:level=false:attack=3:release=60", "aresample=48000"])
    wav = os.path.join(a.outdir, "master.wav")
    m4a = os.path.join(a.outdir, "master.m4a")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.src, "-vn", "-af", af, "-c:a", "pcm_s24le", wav], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "256k", m4a], check=True)
    out = decode(wav)
    rep["master"] = stats(out, AR)
    rep["loudness_in_lufs"] = float(m["input_i"])
    m2 = loudnorm_measure(wav, [])
    rep["loudness_out_lufs"] = float(m2["input_i"])
    rep["true_peak_out_dbtp"] = float(m2["input_tp"])

    with open(os.path.join(a.outdir, "sync.json"), "w", encoding="utf-8") as f:
        json.dump({k: rep.get(k) for k in ("clap_sec", "song_start_sec", "song_sec")}, f, ensure_ascii=False, indent=1)
    lines = report_lines(rep)
    with open(os.path.join(a.outdir, "bao_cao.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n\n" + json.dumps(rep, ensure_ascii=False, indent=1) + "\n")
    print("\n".join(lines))


def report_lines(rep):
    r, mm = rep["raw"], rep["master"]
    L = ["BẢN THU: %s · %.1f giây" % (rep["src"], rep["duration"]),
         "Âm lượng: %.1f LUFS → %.1f LUFS (đích −14) · đỉnh thật sau master %.1f dBTP (đích ≤ −1)" % (
             rep["loudness_in_lufs"], rep["loudness_out_lufs"], rep["true_peak_out_dbtp"])]
    if r["clipped_samples"] > 20:
        L.append("⚠ Bản gốc VỠ TIẾNG (%d mẫu chạm 0 dBFS): lần sau đặt điện thoại xa hơn 10 cm hoặc hát nhỏ lại; "
                 "master không cứu được chỗ vỡ." % r["clipped_samples"])
    elif r["peak_dbfs"] < -18:
        L.append("⚠ Bản gốc thu NHỎ (đỉnh %.1f dBFS): lần sau để điện thoại gần hơn (20–30 cm)." % r["peak_dbfs"])
    else:
        L.append("Mức thu ổn (đỉnh %.1f dBFS, không vỡ tiếng)." % r["peak_dbfs"])
    gap = r["loud_db"] - r["noise_floor_db"]
    L.append("Ồn phòng: nền %.0f dB, tiếng hát/đàn %.0f dB (cách %.0f dB) → %s" % (
        r["noise_floor_db"], r["loud_db"], gap,
        "phòng yên, tốt" if gap >= 34 else "hơi ồn, nên tắt quạt/điều hoà hoặc dùng --denoise 2" if gap >= 24
        else "ồn nhiều: thu lại ở phòng yên hơn (rèm, chăn giảm vang) hoặc --denoise 3"))
    if "clap_sec" in rep:
        if rep["clap_sec"] is None:
            L.append("⚠ Không tìm thấy tiếng vỗ tay: nghe lại rồi nhập tay --clap <giây>.")
        else:
            L.append("Vỗ tay ở giây %.2f%s." % (rep["clap_sec"], " → vào bài ở giây %.2f" % rep["song_start_sec"]
                                                     if rep.get("song_start_sec") is not None else ""))
    t = rep.get("timing")
    if t:
        L.append("Nhịp (tham khảo, đo %d ô nhịp): lệch giữa %.0f ms · %s · %s" % (
            t["bars_measured"], t["median_abs_ms"],
            "chậm hơn nhạc dẫn %.0f ms" % t["mean_ms"] if t["mean_ms"] > 25 else
            "nhanh hơn nhạc dẫn %.0f ms" % -t["mean_ms"] if t["mean_ms"] < -25 else "khớp nhạc dẫn",
            "nhanh dần" if t["drift_ms_per_10s"] < -30 else "chậm dần" if t["drift_ms_per_10s"] > 30 else "giữ nhịp đều"))
        if t["late_bars"]:
            L.append("  Ô nhịp lệch > 70 ms ở giây: %s (xem lại chữ karaoke đoạn này)" % ", ".join(map(str, t["late_bars"][:12])))
    return L


if __name__ == "__main__":
    main()
