#!/usr/bin/env python3
"""Tự kiểm tools/song (không cần bản thu thật): dựng nhạc dẫn từ vi-du.json → giả một bản thu điện thoại
(im lặng lệch đầu, ồn phòng, tiếng vỗ tay, không có tiếng đếm) → master.py → mv.py bản soát 540×960.
Đạt khi: tìm đúng tiếng vỗ tay (lệch ≤ 20 ms), âm lượng −14 ± 1 LUFS, đỉnh thật ≤ −0,9 dBTP, MV ra đủ dài.
Phần 2 (bài nhiều bè): thêm đoạn luân xướng có bè tiếng Việt + chuông vào ví dụ → 2 lượt thu giả lệch giờ khác nhau
+ bản thu chuông → mix.py → mv.py có 2 khung mặt. Đạt khi cả 2 lượt tìm đúng vỗ tay, master −14 ± 1 LUFS.
Dùng: python3 tools/song/selftest.py [thư mục ra]   (mặc định tools/test/out/song)
"""
import copy
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import guide  # noqa: E402
import songlib  # noqa: E402


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "tools/test/out/song")
    os.makedirs(out, exist_ok=True)
    spec = os.path.join(HERE, "vi-du.json")
    tl = songlib.load(spec)
    ok = True
    # 1. bản thu giả
    st = guide.render(tl, melody=True, click="none")
    sr = guide.SR
    st[: int((tl["clap_sec"] - 0.02) * sr)] = 0
    st[int((tl["clap_sec"] + 0.15) * sr): int(tl["count_sec"] * sr)] = 0
    lead = 1.37
    rng = np.random.default_rng(3)
    x = np.concatenate([np.zeros((int(lead * sr), 2)), st]) * 0.45
    x += 10 ** (-52 / 20) * rng.standard_normal(x.shape)
    rec = os.path.join(out, "thu_gia.wav")
    guide.write(x, rec)
    face = os.path.join(out, "thu_gia.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=s=720x1280:r=30",
                    "-i", rec, "-shortest", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "30",
                    "-c:a", "aac", face], check=True)
    # 2. master
    md = os.path.join(out, "master")
    subprocess.run([sys.executable, os.path.join(HERE, "master.py"), face, md, "--spec", spec], check=True,
                   stdout=subprocess.DEVNULL)
    sy = json.load(open(os.path.join(md, "sync.json"), encoding="utf-8"))
    want = lead + tl["clap_sec"]
    err = abs((sy.get("clap_sec") or -9) - want) * 1000
    print("Vỗ tay: tìm %.3f s, đúng %.3f s, lệch %.0f ms → %s" % (sy.get("clap_sec") or -1, want, err,
                                                                   "ĐẠT" if err <= 20 else "LỖI"))
    ok &= err <= 20
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", os.path.join(md, "master.wav"), "-af",
                        "loudnorm=print_format=json", "-f", "null", "-"], stderr=subprocess.PIPE, text=True)
    j = json.loads(p.stderr[p.stderr.rindex("{"):])
    li, tp = float(j["input_i"]), float(j["input_tp"])
    good = abs(li + 14) <= 1 and tp <= -0.9
    print("Master: %.1f LUFS, đỉnh thật %.1f dBTP → %s" % (li, tp, "ĐẠT" if good else "LỖI"))
    ok &= good
    # 3. MV soát
    mv = os.path.join(out, "mv_soat.mp4")
    subprocess.run([sys.executable, os.path.join(HERE, "mv.py"), spec, "--audio", os.path.join(md, "master.m4a"),
                    "--sync", os.path.join(md, "sync.json"), "--face", face, "--out", mv, "--preview"], check=True,
                   stdout=subprocess.DEVNULL)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mv],
                             stdout=subprocess.PIPE, text=True).stdout)
    good = abs(d - (tl["song_sec"] + 2.45)) < 0.3
    print("MV soát: %.1f giây → %s (%s)" % (d, "ĐẠT" if good else "LỖI", mv))
    ok &= good
    ok &= multi(out, spec)
    ok &= memo_test(out, spec)
    print("tools/song: " + ("ĐẠT" if ok else "CÓ LỖI"))
    sys.exit(0 if ok else 1)


ECHO = ["Xin chào xin chào", "Kính chào quý khách", "Mời vào trong", "Mời vào trong",
        "Quý khách đặt phòng trước chưa", "Đây là thẻ phòng quý khách", "Mời lên tầng", "Mời lên tầng"]


def fake_take(tl, out, name, lead, lead_s, pattern):
    sr = guide.SR
    st = guide.render(tl, melody=True, click="none", lead=lead, others=0)
    st[: int((tl["clap_sec"] - 0.02) * sr)] = 0
    st[int((tl["clap_sec"] + 0.15) * sr): int(tl["count_sec"] * sr)] = 0
    rng = np.random.default_rng(len(name))
    x = np.concatenate([np.zeros((int(lead_s * sr), 2)), st]) * 0.45
    x += 10 ** (-52 / 20) * rng.standard_normal(x.shape)
    wav = os.path.join(out, name + ".wav")
    guide.write(x, wav)
    mp4 = os.path.join(out, name + ".mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", pattern + "=s=720x1280:r=30", "-i", wav,
                    "-shortest", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "30", "-c:a", "aac", mp4], check=True)
    return mp4, lead_s + tl["clap_sec"]


def multi(out, spec_path):
    sp = json.load(open(spec_path, encoding="utf-8"))
    verse = sp["form"][1]
    canon = {"part": "Luân xướng", "melody": "A", "lines": verse["lines"],
             "chords": ["C", "Am", "C", "C", "C", "F C"] + ["C:1 G:1 C:2"] * 4,
             "voices": [{"voice": "vi", "delay_bars": 2, "lines": [{"vi": v, "sing": "vi"} for v in ECHO]}],
             "hits": [{"bar": 10, "beat": 4}]}
    sp["form"].insert(2, canon)
    sp["form"][0]["hits"] = [{"bar": 1, "beat": 1}]
    sp["takes"] = [{"id": 1, "lead": "a", "others": 0}, {"id": 2, "lead": "vi", "others": 0.6}]
    path = os.path.join(out, "vi-du-be.json")
    json.dump(sp, open(path, "w", encoding="utf-8"), ensure_ascii=False)
    tl = songlib.load(path)
    t1, c1 = fake_take(tl, out, "lan1", "a", 1.37, "testsrc2")
    t2, c2 = fake_take(tl, out, "lan2", "vi", 2.81, "smptebars")
    sr = guide.SR
    b = np.zeros((int(8 * sr), 2))
    for k in (0.6, 3.6, 6.2):
        guide.add(b[:, 0], k, guide.bell(0.5))
    b[:, 1] = b[:, 0]
    b += 10 ** (-55 / 20) * np.random.default_rng(9).standard_normal(b.shape)
    bell = os.path.join(out, "chuong.wav")
    guide.write(b, bell)
    md = os.path.join(out, "mix")
    subprocess.run([sys.executable, os.path.join(HERE, "mix.py"), path, md, "--take", t1, "--take", t2, "--bell", bell],
                   check=True, stdout=subprocess.DEVNULL)
    sy = json.load(open(os.path.join(md, "sync.json"), encoding="utf-8"))
    ok = True
    for i, (f, want) in enumerate(zip(sy["faces"], (c1, c2))):
        err = abs(f["start_sec"] - (want + tl["count_sec"] - tl["clap_sec"])) * 1000
        print("Nhiều bè – lượt %d: vào bài %.3f s, lệch %.0f ms → %s" % (i + 1, f["start_sec"], err,
                                                                        "ĐẠT" if err <= 20 else "LỖI"))
        ok &= err <= 20
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", os.path.join(md, "master.wav"), "-af",
                        "loudnorm=print_format=json", "-f", "null", "-"], stderr=subprocess.PIPE, text=True)
    j = json.loads(p.stderr[p.stderr.rindex("{"):])
    li, tp = float(j["input_i"]), float(j["input_tp"])
    good = abs(li + 14) <= 1 and tp <= -0.9
    print("Nhiều bè – master: %.1f LUFS, đỉnh thật %.1f dBTP → %s" % (li, tp, "ĐẠT" if good else "LỖI"))
    ok &= good
    mv = os.path.join(out, "mv_be_soat.mp4")
    subprocess.run([sys.executable, os.path.join(HERE, "mv.py"), path, "--audio", os.path.join(md, "master.m4a"),
                    "--sync", os.path.join(md, "sync.json"), "--face", t1, "--face2", t2, "--out", mv, "--preview"],
                   check=True, stdout=subprocess.DEVNULL)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mv],
                             stdout=subprocess.PIPE, text=True).stdout)
    good = abs(d - (tl["song_sec"] + 2.45)) < 0.3
    print("Nhiều bè – MV soát 2 khung mặt: %.1f giây → %s (%s)" % (d, "ĐẠT" if good else "LỖI", mv))
    return ok and good


def memo_test(out, spec_path):
    """Giả voice memo (giọng hát lệch phô 20 cent, rung giọng, ngắt phụ âm) theo vi-du → memo.py phải chép lại đúng nốt."""
    sp = json.load(open(spec_path, encoding="utf-8"))
    tl = songlib.build(sp)
    sr = guide.SR
    lead = 2.2
    n = int((lead + tl["count_sec"] + tl["song_sec"] + 2) * sr)
    x = np.zeros(n)
    guide.add(x, lead + tl["clap_sec"], guide.clap())
    want = []
    for nt in tl["notes"]:
        t = lead + tl["count_sec"] + nt["beat"] * tl["spb"]
        d = nt["beats"] * tl["spb"] * 0.88
        k = np.arange(int(d * sr)) / sr
        f = guide.mtof(nt["midi"] + 0.2) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * k))
        ph = 2 * np.pi * np.cumsum(f) / sr
        v = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.minimum(1, k / 0.04) * np.minimum(1, (d - k) / 0.05)
        guide.add(x, t, 0.25 * v)
        want.append(nt["midi"])
    x += 10 ** (-55 / 20) * np.random.default_rng(5).standard_normal(n)
    memo = os.path.join(out, "memo_gia.wav")
    guide.write(np.stack([x, x], axis=1), memo)
    khung = copy.deepcopy(sp)
    for k, phs in khung["melodies"].items():
        khung["melodies"][k] = [" ".join("x:" + t.split(":")[1] if t.split(":")[0] != "r" else t for t in p.split())
                                for p in phs]
    kp = os.path.join(out, "khung_gia.json")
    json.dump(khung, open(kp, "w", encoding="utf-8"), ensure_ascii=False)
    op = os.path.join(out, "memo_ra.json")
    subprocess.run([sys.executable, os.path.join(HERE, "memo.py"), kp, memo, "--out", op], check=True,
                   stdout=subprocess.DEVNULL)
    got = [nt["midi"] for nt in songlib.load(op)["notes"]]
    hit = sum(1 for a, b in zip(want, got) if a == b)
    good = len(got) == len(want) and hit >= 0.95 * len(want)
    print("Chép memo: %d/%d nốt đúng cao độ → %s" % (hit, len(want), "ĐẠT" if good else "LỖI"))
    return good


if __name__ == "__main__":
    main()
