#!/usr/bin/env python3
"""Ghép nhiều lượt thu của cùng một bài (bài nhiều bè: luân xướng, bè đáp, chuông thật) rồi master −14 LUFS.

Mỗi lượt anh thu với nhạc dẫn của lượt đó (guide.py --take N) và vỗ tay theo tiếng vỗ tay mẫu, nên mỗi tệp
tự khớp giờ bằng tiếng vỗ tay của chính nó. Lượt chuông thì không cần nhạc dẫn: anh bấm chuông vài lần rời
nhau, máy lấy tiếng chuông rõ nhất rồi đặt vào đúng các chỗ "hits" trong bản nhạc.

Dùng:
  python3 tools/song/mix.py <bản nhạc.json> <thư mục ra> --take lan1.mov --take lan2.mov[:gain=-1:pan=0.3]
          [--bell chuong.m4a] [--denoise 1] [--room 1]
  Lượt đầu tiên là lượt chính (đàn + giọng chính, có khung mặt chính trong MV).
  Lượt thứ hai trở đi: chỉ giữ tiếng ở những đoạn bè của lượt đó hát (bè lấy từ "takes" trong bản nhạc,
  hoặc ghi :voice=vi), còn lại tắt để khỏi lọt ồn và tiếng thở. :clap=4.12 nếu máy tìm vỗ tay sai.
Ra: master.wav, master.m4a, sync.json (giây vào bài của tệp master và của từng video – mv.py dùng),
bao_cao.txt (góp ý từng lượt). Cần: Python 3 + numpy + ffmpeg.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import master  # noqa: E402
import songlib  # noqa: E402

AR = master.AR
PRE = 1.0     # giây im trước ô nhịp 1 trong tệp master
POST = 3.0    # đuôi sau ô nhịp cuối


def parse_take(s):
    parts = s.split(":")
    path, opt = parts[0], {}
    for p in parts[1:]:
        if "=" in p:
            k, v = p.split("=", 1)
            opt[k.strip()] = v.strip()
    return path, opt


def processed(src, start, length, denoise, room):
    """Cắt đoạn [start, start+length] của bản thu rồi chạy chuỗi xử lý giọng/đàn của master.py (chưa chuẩn âm lượng)."""
    fd, tmp = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    pad = max(0.0, -start)
    af = ",".join(master.chain(denoise, room) + ["adelay=%d:all=1" % int(pad * 1000), "apad",
                                                 "atrim=0:%.3f" % length])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "%.3f" % max(0.0, start), "-i", src, "-vn", "-af", af,
                    "-ac", "1", "-ar", str(AR), "-c:a", "pcm_f32le", tmp], check=True)
    x = master.decode(tmp)
    os.remove(tmp)
    n = int(length * AR)
    return np.pad(x, (0, max(0, n - len(x))))[:n]


def voice_mask(tl, voice, n):
    """1 ở những đoạn bè này hát (lùi 0,35 giây trước chữ đầu, kéo 0,7 giây sau chữ cuối), mép mềm 60 ms."""
    m = np.zeros(n)
    for ln in tl["lines"]:
        if ln["voice"] != voice or not ln["syl"]:
            continue
        a = PRE + ln["syl"][0][0] - 0.35
        b = PRE + ln["syl"][-1][0] + ln["syl"][-1][1] + 0.7
        m[max(0, int(a * AR)):min(n, int(b * AR))] = 1.0
    k = int(0.06 * AR)
    return np.clip(np.convolve(m, np.ones(k) / k, mode="same"), 0, 1)


def rms_db(x, mask=None):
    if mask is not None:
        x = x[mask > 0.5]
    if not len(x):
        return -90.0
    fr = master.frames_rms(x, AR, 0.05)
    loud = fr[fr > np.percentile(fr, 60)] if len(fr) > 4 else fr
    return float(20 * np.log10(np.mean(loud) + 1e-12))


def pan(x, p):
    """p −1 trái … +1 phải, giữ công suất."""
    th = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], axis=1) * np.sqrt(2)


def bell_sample(path):
    """Lấy tiếng chuông rõ nhất (mạnh nhất, ngân sạch) trong bản thu chuông."""
    x = master.decode(path)
    hp = np.diff(x, prepend=0.0)
    e = master.frames_rms(hp, AR, 0.005)
    order = np.argsort(e)[::-1]
    for k in order[:40]:
        a = max(0, k * int(0.005 * AR) - int(0.01 * AR))
        seg = x[a:a + int(1.8 * AR)]
        if len(seg) < int(0.8 * AR):
            continue
        # bỏ đoạn có tiếng gõ thứ hai chen vào (ngân không sạch)
        tail = master.frames_rms(seg[int(0.15 * AR):], AR, 0.05)
        if len(tail) > 3 and np.max(np.diff(tail)) < 0.5 * tail[0] + 1e-6:
            on = int(np.argmax(np.abs(seg) > 0.3 * np.abs(seg).max()))
            seg = seg[max(0, on - int(0.004 * AR)):]
            fade = np.ones(len(seg))
            nf = int(0.4 * AR)
            fade[-nf:] = np.linspace(1, 0, nf)
            return seg * fade
    return None


def main():
    ap = argparse.ArgumentParser(description="Ghép nhiều lượt thu + master")
    ap.add_argument("spec")
    ap.add_argument("outdir")
    ap.add_argument("--take", action="append", required=True, help="tệp lượt thu (lượt đầu = lượt chính)")
    ap.add_argument("--bell", help="bản thu chuông lễ tân (bấm vài lần rời nhau)")
    ap.add_argument("--bell-gain", type=float, default=-4.0, help="độ to chuông so với giọng chính (dB)")
    ap.add_argument("--denoise", type=int, default=1)
    ap.add_argument("--room", type=int, default=1)
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    tl = songlib.load(a.spec)
    length = PRE + tl["song_sec"] + POST
    n = int(length * AR)
    takes_cfg = tl["takes"]
    mix = np.zeros((n, 2))
    rep = {"takes": [], "song_start_sec": PRE, "song_sec": round(tl["song_sec"], 2)}
    lines = ["GHÉP %d LƯỢT · bài %.1f giây" % (len(a.take), tl["song_sec"])]
    ref_db = None
    for i, t in enumerate(a.take):
        path, opt = parse_take(t)
        raw = master.decode(path)
        clap = float(opt["clap"]) if "clap" in opt else master.find_clap(raw, AR)
        if clap is None:
            sys.exit("Lượt %d (%s): không tìm thấy tiếng vỗ tay – nghe lại rồi ghi :clap=<giây>" % (i + 1, path))
        start = clap + (tl["count_sec"] - tl["clap_sec"])
        cfg = takes_cfg[i] if i < len(takes_cfg) else {}
        voice = opt.get("voice") or cfg.get("lead") or ("a" if i == 0 else None)
        x = processed(path, start - PRE, length, a.denoise, a.room + (1 if i > 0 else 0))
        st = master.stats(raw, AR)
        info = {"file": os.path.basename(path), "clap_sec": round(clap, 3), "start_sec": round(start, 3),
                "voice": voice, "raw": st}
        if i == 0:
            ref_db = rms_db(x)
            info["timing"] = master.timing_check(raw, AR, tl, start)
            g = float(opt.get("gain", 0))
            p = float(opt.get("pan", 0))
        else:
            mask = voice_mask(tl, voice, n) if voice else np.ones(n)
            if voice and mask.max() == 0:
                print("⚠ Lượt %d: bè %r không có dòng nào trong bản nhạc – giữ cả lượt" % (i + 1, voice))
                mask = np.ones(n)
            x = x * mask
            # cân bằng: bè phụ nhỏ hơn giọng chính 2 dB (cộng gain anh chọn)
            g = ref_db - rms_db(x, mask) - 2.0 + float(opt.get("gain", 0))
            p = float(opt.get("pan", 0.3))
        mix += pan(x * 10 ** (g / 20), p)
        info.update(gain_db=round(g, 1), pan=p)
        rep["takes"].append(info)
        lines.append("Lượt %d %s: vỗ tay %.2f s → vào bài %.2f s · bè %s · %+.1f dB · đặt %s" % (
            i + 1, info["file"], clap, start, voice or "cả lượt", g,
            "giữa" if abs(p) < 0.05 else ("phải %.0f%%" % (p * 100) if p > 0 else "trái %.0f%%" % (-p * 100))))
        gap = st["loud_db"] - st["noise_floor_db"]
        if st["clipped_samples"] > 20:
            lines.append("  ⚠ vỡ tiếng (%d mẫu chạm 0 dBFS) – lượt này nên thu lại xa điện thoại hơn" % st["clipped_samples"])
        if gap < 24:
            lines.append("  ⚠ phòng ồn (nền cách tiếng hát %.0f dB) – tắt quạt, điều hoà khi thu lượt này" % gap)
    if a.bell:
        smp = bell_sample(a.bell)
        if smp is None:
            lines.append("⚠ Không tách được tiếng chuông sạch – thu lại: bấm 1 lần, đợi tắt hẳn rồi mới bấm tiếp")
        elif not tl["hits"]:
            lines.append("Bản nhạc không có \"hits\" – bỏ qua chuông")
        else:
            peak = np.abs(mix).max() + 1e-9
            smp = smp / (np.abs(smp).max() + 1e-9) * peak * 10 ** (a.bell_gain / 20)
            for h in tl["hits"]:
                k = int((PRE + h["t"]) * AR)
                j = min(n, k + len(smp))
                mix[k:j] += pan(smp[: j - k], -0.25)
            lines.append("Chuông: lấy 1 tiếng rõ nhất trong %s, đặt %d chỗ (%s)" % (
                os.path.basename(a.bell), len(tl["hits"]), ", ".join("%.1f s" % h["t"] for h in tl["hits"])))
        rep["bell"] = os.path.basename(a.bell)
    # master: chuẩn âm lượng 2 lượt như master.py
    fd, pre = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    mix *= 0.7 / (np.abs(mix).max() + 1e-9)
    pcm = (np.clip(mix, -1, 1) * 8388607).astype("<i4")
    import wave
    with wave.open(pre, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(4)
        w.setframerate(AR)
        w.writeframes(pcm.tobytes())
    m = master.loudnorm_measure(pre, [])
    ln = ("loudnorm=I=-14:TP=-1:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:"
          "offset=%s:linear=true" % (m["input_i"], m["input_tp"], m["input_lra"], m["input_thresh"], m["target_offset"]))
    wav = os.path.join(a.outdir, "master.wav")
    m4a = os.path.join(a.outdir, "master.m4a")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af",
                    ln + ",alimiter=limit=0.891:level=false:attack=3:release=60,aresample=48000",
                    "-c:a", "pcm_s24le", wav], check=True)
    os.remove(pre)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "256k", m4a], check=True)
    m2 = master.loudnorm_measure(wav, [])
    rep["loudness_out_lufs"] = float(m2["input_i"])
    rep["true_peak_out_dbtp"] = float(m2["input_tp"])
    lines.append("Master: %.1f LUFS (đích −14) · đỉnh thật %.1f dBTP (đích ≤ −1)" % (
        rep["loudness_out_lufs"], rep["true_peak_out_dbtp"]))
    t0 = rep["takes"][0].get("timing")
    if t0:
        lines.append("Nhịp lượt chính (tham khảo): lệch giữa %.0f ms%s" % (
            t0["median_abs_ms"], " · ô lệch > 70 ms ở giây " + ", ".join(map(str, t0["late_bars"][:10]))
            if t0["late_bars"] else ""))
    sync = {"song_start_sec": PRE, "song_sec": rep["song_sec"], "clap_sec": None,
            "face_start_sec": rep["takes"][0]["start_sec"],
            "faces": [{"file": tk["file"], "start_sec": tk["start_sec"], "voice": tk["voice"]} for tk in rep["takes"]]}
    with open(os.path.join(a.outdir, "sync.json"), "w", encoding="utf-8") as f:
        json.dump(sync, f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.outdir, "bao_cao.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n\n" + json.dumps(rep, ensure_ascii=False, indent=1) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
