#!/usr/bin/env python3
"""Dựng cảnh sảnh khách sạn (Ā Bǎo sơ mi trắng) khớp từng câu của một bài hát, làm nền cho tools/song/mv.py.

  python3 tools/cast/mv_lobby.py <bản nhạc.json> <thư mục ra> [--fps 30] [--w 720] [--h 1280]
Ra: cues.json (mốc giờ từng câu, tiếng chuông), lobby.mp4 (không tiếng, dài bằng MV), spec_sanh.json (bản nhạc
có thêm "scenes" trỏ tới lobby.mp4) – dùng spec_sanh.json thay bản nhạc gốc khi chạy mv.py:
  python3 tools/song/mv.py <thư mục ra>/spec_sanh.json --audio ... --out mv.mp4
Cần máy chủ tĩnh ở gốc repo cổng 8766 (npx http-server -p 8766 -c-1 -s .), Node + Playwright, ffmpeg.
Câu → động tác: bảng ACT trong tools/cast/lobby.html (theo chữ Hán có trong câu). Ā Bǎo không hát thay anh.
"""
import argparse, json, os, subprocess, sys, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "song"))
import songlib  # noqa: E402

LEAD, TAIL = 0.25, 2.2   # như tools/song/mv.py


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec"); ap.add_argument("out")
    ap.add_argument("--fps", type=int, default=30); ap.add_argument("--w", type=int, default=720); ap.add_argument("--h", type=int, default=1280)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    tl = songlib.load(a.spec)
    dur = tl["song_sec"] + LEAD + TAIL
    cues = {"lead": LEAD, "dur": round(dur, 3), "ding": False, "hits": [round(h["t"], 3) for h in tl["hits"]],
            "lines": [{"t0": round(ln["syl"][0][0], 3), "t1": round(ln["syl"][-1][0] + ln["syl"][-1][1], 3),
                       "zh": ln.get("zh", ""), "voice": ln["voice"]} for ln in tl["lines"] if ln["syl"]]}
    cp = os.path.join(a.out, "cues.json")
    json.dump(cues, open(cp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    fr = tempfile.mkdtemp(prefix="sanh_")
    env = dict(os.environ, CAST_PAGE="lobby.html", CAST_CUES=cp)
    subprocess.run(["node", os.path.join(HERE, "render.js"), fr, str(a.fps), str(a.w), str(a.h)], check=True, env=env)
    mp4 = os.path.join(a.out, "lobby.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(a.fps), "-i", os.path.join(fr, "f%04d.jpg"),
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", mp4], check=True)
    shutil.rmtree(fr, ignore_errors=True)
    spec = json.load(open(a.spec, encoding="utf-8"))
    spec["scenes"] = [{"bar": 1, "clip": mp4, "from": 0}]
    json.dump(spec, open(os.path.join(a.out, "spec_sanh.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("xong:", mp4, "%.2f giây" % dur, len(cues["lines"]), "câu", len(cues["hits"]), "tiếng chuông")


if __name__ == "__main__":
    main()
