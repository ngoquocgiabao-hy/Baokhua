#!/usr/bin/env python3
"""Bộ dựng tập chuỗi "Trượt khắp Hạ Long" của kênh chị (Na 黑糖娜娜 Hēitáng Nàna) – KE_HOACH_CHUOI_NA_6_VIDEO_11-12
mục 3, 9, 13 (anh Bảo duyệt 11/12).

Đọc danh sách tập (JSON tuần, để trong Drive 03_VIDEO/KENH_NA/<tuần>, KHÔNG để trong repo công khai), mỗi đoạn ứng với
1 tệp giọng thật của chị theo mã N<ngày>-<dạng>-<câu> trong thư mục GIONG. Độ dài từng đoạn theo tệp giọng; chưa có tệp
thì dùng thời lượng ước tính để dựng thử (KHÔNG tạo giọng AI). 3 giây đầu: khung tròn "Na thật" (clip NA_THAT_xx;
chưa có thì khung trống ghi "Na thật"). Chữ Hán + pinyin + nghĩa, chỗ hay sai, đố 3 nghĩa (dạng 6), lời mời cuối,
nhạc nền tự soạn của game (hotel/bk-audio.js) rất nhỏ, tự hạ khi chị nói. Xuất mp4 1080×1920 ≤ 7 MB + tệp chú thích.

  python3 tools/cast/na_ep.py <tuần.json> --out-dir <ra> [--giong <GIONG>] [--na-that <NA_THAT>] [--only N1-2,N1-6]
          [--size 1080x1920] [--jobs 3] [--max-mb 7] [--giong-gia]   (--giong-gia: tệp giọng lặng đúng độ dài ước tính, để thử)
          [--soat 1.5,12]   (chỉ chụp vài giây để soát, không ghép)
Cần: máy chủ tĩnh ở gốc repo cổng 8766 (npx http-server -p 8766 -c-1 -s .), Playwright, ffmpeg, phông ở tools/cast/fonts.
Định dạng JSON tuần: xem tools/cast/na-vi-du.json.
"""
import argparse
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from mv2 import build_sfx  # noqa: E402  (tiếng hiệu ứng tự tổng hợp dùng chung với MV)

EXTS = (".m4a", ".mp3", ".wav", ".aac", ".ogg", ".mp4", ".mov", ".caf", ".amr", ".3gp", ".webm")
MUSIC = {"beach": "song", "bridge": "chieu", "market": "tra", "wheel": "trang"}
NA_THAT = {2: [2, 1, 3], 6: [11, 10, 9]}   # clip "Na thật" ưu tiên theo dạng (02 chỉ tay 跟我来, 11 "听！" nghe này)
HASHTAG = "#tiengtrungdulich #huongdanvien #halong #vinhhalong #hoctiengtrung #baokhua"


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         stdout=subprocess.PIPE, text=True).stdout.strip()
    try:
        return float(out)
    except ValueError:
        return None


def find(d, stem):
    if not d or not stem:
        return None
    for fn in sorted(os.listdir(d)):
        b, e = os.path.splitext(fn)
        if b.upper() == stem.upper() and e.lower() in EXTS:
            return os.path.join(d, fn)
    return None


def est(seg):
    """thời lượng ước tính (giây) khi chưa có tệp giọng: câu Trung đọc chậm 2 lần, lời Việt ~2,8 chữ/giây"""
    if seg["type"] in ("zh", "quiz"):
        n = len(re.findall(r"[㐀-鿿]", seg.get("zh", "")))
        return round(max(1.6, n * 0.38 * (2 if seg["type"] == "zh" else 1) + (0.9 if seg["type"] == "zh" else 0.3)), 2)
    words = len(re.findall(r"\S+", re.sub(r"[㐀-鿿]+", " xx ", seg.get("vi", ""))))
    return round(max(1.8, words / 2.8 + 0.5), 2)


def plan(ep, giong, fake_dir):
    """mốc giờ từng đoạn theo tệp giọng (hoặc ước tính); trả về tập cho trang na.html + danh sách tệp tiếng"""
    t, segs, audio, missing = 0.3, [], [], []
    qn = sum(1 for s in ep["segs"] if s["type"] == "quiz")
    q = 0
    for i, s in enumerate(ep["segs"]):
        s = dict(s, i=i)
        f = find(giong, s.get("f"))
        if not f and s.get("f") and fake_dir is not None:     # giọng giả LẶNG (không phải giọng máy), chỉ để thử
            f = os.path.join(fake_dir, s["f"] + ".wav")
            if not os.path.exists(f):
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(est(s)), f], check=True)
        ad = probe(f) if f else None
        if s.get("f") and not ad:
            missing.append(s["f"])
        dur = ad if ad else (est(s) if s["type"] != "quiz" or s.get("f") else 0)
        s["t0"] = round(t, 3)
        if s["type"] == "quiz":
            q += 1
            s["q"], s["qn"] = q, qn
            if not s.get("f"):
                dur = 0.0   # câu không có tệp riêng (vd 这座桥 trong lời giảng): chỉ hiện chữ
            s["a1"] = round(t + 0.5 + dur, 3)
            s["t1"] = round(s["a1"] + 2.0 + 1.1, 3)          # 2 giây sau hiện đáp án, giữ 1,1 giây
            if f and ad:
                audio.append((f, t + 0.5))
        else:
            s["t1"] = round(t + 0.15 + dur + (1.6 if s["type"] == "cta" else 0.25), 3)
            if f and ad:
                audio.append((f, t + 0.15))
        if i == 0:
            s["t1"] = max(s["t1"], 3.2)   # khung "Na thật" và câu móc giữ đủ 3 giây
        t = s["t1"]
        segs.append(s)
    out = {k: ep[k] for k in ("id", "form", "place", "title", "zhPlace", "pyPlace", "hook") if k in ep}
    out.update(tap=ep.get("tap", 0), segs=segs, dur=round(t + 0.3, 3))
    return out, audio, missing


def render_frames(epj, od, size, jobs):
    fr = os.path.join(od, "frames")
    os.makedirs(fr, exist_ok=True)
    for fn in os.listdir(fr):
        os.remove(os.path.join(fr, fn))
    fps, N = 30, round(epj["dur"] * 30)
    cuts = [s["t0"] for s in epj["segs"]][1:]
    bounds = [0]
    for j in range(1, jobs):
        want = epj["dur"] * j / jobs
        c = min(cuts, key=lambda x: abs(x - want)) if cuts else want
        bounds.append(round(c * fps))
    bounds = sorted(set(b for b in bounds if 0 <= b < N)) + [N]
    cp = os.path.join(od, "ep.json")
    env = dict(os.environ, CAST_PAGE="na.html")
    procs = []
    for j in range(len(bounds) - 1):
        log = open(os.path.join(od, "render_%d.log" % j), "w")
        procs.append(subprocess.Popen(["node", os.path.join(HERE, "render2.js"), fr, str(fps), str(size[0]), str(size[1]),
                                       str(bounds[j]), str(bounds[j + 1]), cp], cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT))
    for p in procs:
        p.wait()
        if p.returncode:
            sys.exit("Quay lỗi – xem %s/render_*.log" % od)
    ev = []
    for fn in os.listdir(fr):
        if fn.startswith("sfx_"):
            ev += json.load(open(os.path.join(fr, fn)))
    return fr, ev


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("tuan")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--giong", help="thư mục GIONG (tệp N1-2-01.m4a…)")
    ap.add_argument("--na-that", help="thư mục NA_THAT (NA_THAT_01…12)")
    ap.add_argument("--only", help="chỉ dựng các tập này, vd N1-2,N1-6")
    ap.add_argument("--size", default="1080x1920")
    ap.add_argument("--jobs", type=int, default=3)
    ap.add_argument("--max-mb", type=float, default=7.0)
    ap.add_argument("--giong-gia", action="store_true", help="tệp giọng chưa có thì dùng tệp LẶNG đúng độ dài ước tính (thử)")
    ap.add_argument("--soat", help="chỉ chụp các giây này của tập đầu tiên (soát), vd 1.5,12")
    a = ap.parse_args()
    week = json.load(open(a.tuan, encoding="utf-8"))
    eps = week["eps"]
    if a.only:
        want = [x.strip() for x in a.only.split(",")]
        eps = [e for e in eps if e["id"] in want]
    W, H = map(int, a.size.split("x"))
    base = os.path.abspath(a.out_dir)
    os.makedirs(base, exist_ok=True)
    report = []
    for ep in eps:
        od = os.path.join(base, ep["id"])
        os.makedirs(od, exist_ok=True)
        fake = os.path.join(od, "giong_gia") if a.giong_gia else None
        if fake:
            os.makedirs(fake, exist_ok=True)
        clip = None
        for n in NA_THAT.get(ep["form"], []) + list(range(1, 13)):
            clip = find(a.na_that, "NA_THAT_%02d" % n)
            if clip:
                break
        epj, audio, missing = plan(ep, a.giong, fake)
        epj["hasClip"] = bool(clip)
        with open(os.path.join(od, "ep.json"), "w", encoding="utf-8") as f:
            json.dump(epj, f, ensure_ascii=False)
        if a.soat:
            subprocess.run(["node", os.path.join(HERE, "render2.js"), os.path.join(od, "soat"), "30", str(W), str(H), "only", a.soat,
                            os.path.join(od, "ep.json")], cwd=ROOT, env=dict(os.environ, CAST_PAGE="na.html"), check=True)
            print("Khung soát:", os.path.join(od, "soat"))
            return
        print("Dựng %s · %.1f giây · %d tệp giọng%s" % (ep["id"], epj["dur"], len(audio), (" · thiếu " + ", ".join(missing)) if missing else ""), flush=True)
        fr, ev = render_frames(epj, od, (W, H), a.jobs)
        dur = epj["dur"]
        build_sfx(ev, dur, os.path.join(od, "sfx.wav"))
        mus = os.path.join(od, "nhac.wav")
        subprocess.run(["node", os.path.join(HERE, "na_music.js"), mus, MUSIC.get(ep["place"], "song"), "%.2f" % (dur + 1),
                        "eve" if ep["form"] == 6 else "day"], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
        # tiếng: giọng chị đặt đúng mốc; nhạc rất nhỏ và tự hạ khi chị nói; hiệu ứng nhỏ; chuẩn −14 LUFS, đỉnh −1,5 dBTP
        inp = ["-i", mus, "-i", os.path.join(od, "sfx.wav")]
        fc, vlabels = [], []
        for j, (f, at) in enumerate(audio):
            inp += ["-i", f]
            ms = int(at * 1000)
            fc.append("[%d:a]aresample=48000,aformat=channel_layouts=mono,adelay=%d,apad=whole_dur=%.3f[v%d]" % (j + 2, ms, dur, j))
            vlabels.append("[v%d]" % j)
        if vlabels:
            fc.append("%samix=inputs=%d:normalize=0:duration=longest,asplit=2[voice][key]" % ("".join(vlabels), len(vlabels)))
        else:
            fc.append("anullsrc=r=48000:cl=mono,atrim=duration=%.3f,asplit=2[voice][key]" % dur)
        fc.append("[0:a]aresample=48000,aformat=channel_layouts=mono,volume=0.22[m0]")
        fc.append("[m0][key]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[mus]")
        fc.append("[1:a]aresample=48000,volume=0.6[fx]")
        fc.append("[voice][mus][fx]amix=inputs=3:normalize=0:duration=first,atrim=duration=%.3f,"
                  "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" % dur)
        kbps = max(600, int(a.max_mb * 8 * 1024 * 0.93 / dur - 128))
        vin = ["-framerate", "30", "-i", os.path.join(fr, "f%05d.jpg")]
        vf = "[%d:v]format=yuv420p[vv]" % (len(audio) + 2)
        if clip:   # clip "Na thật" trong khung tròn 3 giây đầu, đúng chỗ vòng trắng trên trang
            k = W / 720.0
            d = int(200 * k) // 2 * 2
            x, y = int(33 * k), int(125 * k)
            vin += ["-i", clip]
            ci = len(audio) + 3
            vf = ("[%d:v]format=yuv420p[bg];[%d:v]trim=duration=3,setpts=PTS-STARTPTS,fps=30,scale=%d:%d:force_original_aspect_ratio=increase,"
                  "crop=%d:%d,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-%d,Y-%d),%d),255,0)'[cc];"
                  "[bg][cc]overlay=%d:%d:eof_action=pass:enable='lt(t,3.05)'[vv]") % (len(audio) + 2, ci, d, d, d, d, d // 2, d // 2, d // 2 - 1, x, y)
        out = os.path.join(base, "%s_%s.mp4" % (ep["id"], re.sub(r"[^A-Za-z0-9]+", "-", ep.get("slug", ep["place"]))))
        cmd = (["ffmpeg", "-v", "error", "-y"] + inp + vin + ["-filter_complex", ";".join(fc + [vf]), "-map", "[vv]", "-map", "[a]",
               "-t", "%.3f" % dur, "-c:v", "libx264", "-preset", "slow", "-b:v", "%dk" % kbps, "-maxrate", "%dk" % int(kbps * 1.5),
               "-bufsize", "%dk" % (kbps * 2), "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out])
        subprocess.run(cmd, check=True)
        mb = os.path.getsize(out) / 1024 / 1024
        cap = ("Tiếng Trung hướng dẫn viên – Tập %s: %s" % (ep.get("tap"), ep["title"])) if ep["form"] == 2 else ("Ôn 3 câu – %s" % ep["title"])
        with open(out[:-4] + "_CHU_THICH.txt", "w", encoding="utf-8") as f:
            f.write(cap + "\n" + ep.get("caption", "") + "\n" + HASHTAG + "\n")
        report.append("%s · %.1f giây · %.1f MB%s%s" % (os.path.basename(out), dur, mb, " · ⚠ thiếu giọng " + ", ".join(missing) if missing else "",
                                                       "" if clip else " · chưa có clip Na thật"))
        print(report[-1], flush=True)
    print("\n".join(report))


if __name__ == "__main__":
    main()
