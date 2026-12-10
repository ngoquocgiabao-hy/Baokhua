#!/usr/bin/env python3
"""Tự kiểm tools/song (không cần bản thu thật): dựng nhạc dẫn từ vi-du.json → giả một bản thu điện thoại
(im lặng lệch đầu, ồn phòng, tiếng vỗ tay, không có tiếng đếm) → master.py → mv.py bản soát 540×960.
Đạt khi: tìm đúng tiếng vỗ tay (lệch ≤ 20 ms), âm lượng −14 ± 1 LUFS, đỉnh thật ≤ −0,9 dBTP, MV ra đủ dài.
Dùng: python3 tools/song/selftest.py [thư mục ra]   (mặc định tools/test/out/song)
"""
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
    print("tools/song: " + ("ĐẠT" if ok else "CÓ LỖI"))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
