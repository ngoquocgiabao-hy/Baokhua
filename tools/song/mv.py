#!/usr/bin/env python3
"""Dựng MV bài hát dạy từ 9:16 (1080×1920) cho TikTok/Reels/Shorts.

Lớp hình (dưới → trên):
  1. Nền: cảnh quay từ chính game Khách sạn Vịnh Ā Bǎo (tools/film, v4/home/city-tour-9x16.mp4…), mỗi đoạn bài
     (Dạo đầu, Lời 1…) một cảnh, cắt đúng đầu ô nhịp, đẩy máy rất chậm cho có hồn.
  2. Dải tối mờ sau chữ cho dễ đọc.
  3. Khung nhỏ anh tự đàn hát (bản quay điện thoại dọc) góc phải trên – bo góc, viền trắng.
  4. Chữ karaoke: pinyin (trên) · chữ Hán to (giữa, sáng dần theo từng chữ đang hát) · nghĩa Việt (dưới).
  5. Thẻ tên bài ở đầu, thẻ kêu gọi ở cuối, nhãn kênh nhỏ.
3 giây đầu (móc câu): hình anh cầm đàn phủ kín màn rồi mờ dần vào MV (cần --face).

Dùng:
  python3 tools/song/mv.py <bản nhạc.json> --audio master.m4a --sync sync.json --face bản_thu.mov --out mv.mp4
  python3 tools/song/mv.py <bản nhạc.json> --audio guide.m4a --guide --out thu.mp4        (nháp: nhạc dẫn máy)
  Bè tên "ban" = "lượt của bạn" (người xem hát lại câu vừa nghe; trong tiếng chỉ có đàn).
  python3 tools/song/mv.py <bản nhạc.json> --audio mix/master.m4a --sync mix/sync.json --face lan1.mov --face2 lan2.mov
          --out mv.mp4                                     (bài nhiều bè: ghép bằng mix.py; khung mặt thứ hai
          hiện bên trái trong đoạn có bè, chữ bè thứ hai chạy riêng một dòng màu khác)
Tuỳ chọn: --bg cảnh1.mp4 --bg cảnh2.mp4 (luân phiên theo đoạn; mặc định v4/home/city-tour-9x16.mp4)
          --pip tall|circle|none · --hook 3 · --crf 22 · --max-mb 7 (nén vừa Drive, tự hạ 720×1280 khi cần)
          --preview (540×960 nhanh để soát)
          --font-zh "PingFang SC" --font-lat "Arial" (máy Mac) · --keep (giữ tệp .ass để sửa tay)
          --bare: cảnh nền đã có sẵn chữ lời và hiệu ứng (tools/cast/mv2.py) – chỉ ghép 1 cảnh liền, âm thanh,
                  khung mặt anh, móc câu 3 giây (thẻ tên bài chỉ hiện trong lúc móc câu); không dải tối, không chữ.
Cần: Python 3 + numpy + Pillow + ffmpeg có libass.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import songlib  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
W, H, FPS = 1080, 1920, 30
LEAD, TAIL = 0.25, 2.2


def probe_dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         stdout=subprocess.PIPE, text=True, check=True).stdout.strip()
    return float(out)


def pick_fonts(zh, lat):
    if zh and lat:
        return zh, lat
    fams = ""
    if shutil.which("fc-list"):
        fams = subprocess.run(["fc-list", ":", "family"], stdout=subprocess.PIPE, text=True).stdout
    def has(n):
        return n in fams
    if not zh:
        zh = next((f for f in ("Noto Sans CJK SC", "Source Han Sans SC", "WenQuanYi Zen Hei", "PingFang SC")
                   if has(f)), "PingFang SC" if sys.platform == "darwin" else "WenQuanYi Zen Hei")
    if not lat:
        lat = next((f for f in ("Be Vietnam Pro", "Noto Sans", "DejaVu Sans", "Arial") if has(f)),
                   "Arial" if sys.platform == "darwin" else "DejaVu Sans")
    return zh, lat


def ts(t):
    t = max(0.0, t)
    h = int(t // 3600)
    m = int(t % 3600 // 60)
    s = t % 60
    return "%d:%02d:%05.2f" % (h, m, s)


def cs(d):
    return max(1, int(round(d * 100)))


def esc(s):
    return s.replace("{", "(").replace("}", ")").replace("\\", "/")


def build_ass(tl, fz, fl, dur, hook, layout, bare=False):
    sp = tl["spec"]
    ti = sp.get("title", {})
    series = sp.get("series", "Hát tiếng Trung cùng Ā Bǎo 阿宝")
    cta = sp.get("cta", "Ôn tiếp bài này trong game|Khách sạn Vịnh Ā Bǎo · baokhua.com")
    y = layout
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: %d
PlayResY: %d
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: ZH,{FZ},118,&H0036D7FF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,4,0,1,6,3,2,60,60,0,1
Style: PY,{FL},56,&H0036D7FF,&H00F2F2F2,&H00301810,&H96000000,-1,0,0,0,100,100,1,0,1,3.5,2,2,60,60,0,1
Style: VI,{FL},50,&H00FFFFFF,&H00FFFFFF,&H00301810,&H96000000,0,0,0,0,100,100,0,0,1,3.5,2,2,70,70,0,1
Style: VISING,{FL},70,&H0036D7FF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,1,0,1,5,3,2,60,60,0,1
Style: T1,{FZ},168,&H00FFFFFF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,8,0,1,7,4,5,40,40,0,1
Style: T2,{FL},60,&H0036D7FF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,1,0,1,4,2,5,40,40,0,1
Style: SER,{FL},46,&H0036D7FF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,0,0,1,3.5,2,5,40,40,0,1
Style: T3,{FL},54,&H00FFFFFF,&H00FFFFFF,&H00301810,&H96000000,0,0,0,0,100,100,0,0,1,4,2,5,60,60,0,1
Style: TAG,{FL},36,&H00FFFFFF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,1,0,1,2.5,1,7,48,48,0,1
Style: BOX,{FL},20,&H8C140C08,&H8C140C08,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: ECHO,{FL},66,&H00F5E66E,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,1,0,1,5,3,2,60,60,0,1
Style: BELL,{FZ},120,&H0036D7FF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,0,0,1,6,3,5,40,40,0,1
Style: BELLS,{FL},40,&H00FFFFFF,&H00FFFFFF,&H00301810,&H96000000,-1,0,0,0,100,100,0,0,1,3,2,5,40,40,0,1
Style: LAB,{FL},34,&H00FFFFFF,&H00FFFFFF,&H00301810,&HB4000000,-1,0,0,0,100,100,0,0,3,10,0,5,20,20,0,1
Style: CTA,{FL},52,&H00FFFFFF,&H00FFFFFF,&H00301810,&HB4000000,-1,0,0,0,100,100,0,0,3,18,0,5,90,90,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" % (W, H)
    head = head.replace("{FZ}", fz).replace("{FL}", fl)
    ev = []

    def add(a, b, style, text, layer=1):
        if b > a:
            ev.append("Dialogue: %d,%s,%s,%s,,0,0,0,,%s" % (layer, ts(a), ts(b), style, text))

    # thẻ tên bài: hiện ngay từ đầu (đè lên hình anh cầm đàn ở phần móc câu), nằm ở vùng chữ karaoke
    # (dưới khung hình anh), tắt trước khi dòng lời đầu tiên hiện
    first_a = (tl["lines"][0]["syl"][0][0] + LEAD - 0.55) if tl["lines"] else 4.0
    t0 = 0.25
    t1 = max(t0 + 1.5, first_a - 0.1)
    if bare:
        t1 = hook
    tz, tp, tv = ti.get("zh", ""), ti.get("py", "").replace("-", ""), ti.get("vi", "")
    add(t0, t1, "BOX", r"{\an7\pos(0,985)\fad(250,250)\p1}m 0 0 l 1080 0 1080 500 0 500{\p0}", layer=0)
    ser = esc(series).replace("|", r"\N")
    add(t0, t1, "SER", r"{\pos(540,1065)\fad(250,250)%s}" % (r"\fs38" if len(series) > 36 else "") + ser)
    add(t0, t1, "T1", r"{\pos(540,1215)\fad(250,250)\t(0,400,\fscx106\fscy106)\t(400,900,\fscx100\fscy100)}" + esc(tz))
    add(t0, t1, "T2", r"{\pos(540,1345)\fad(250,250)}" + esc(tp))
    add(t0, t1, "T3", r"{\pos(540,1420)\fad(250,250)}" + esc(tv))
    if bare:  # cảnh nền tự có chữ lời, chữ 叮, thẻ cuối: chỉ giữ thẻ tên bài đè lên móc câu
        return head + "\n".join(ev) + "\n"
    # nhãn kênh
    add(0, dur, "TAG", r"{\pos(48,150)\alpha&H30&}Ā Bǎo 阿宝 · baokhua.com", layer=0)
    # karaoke: dòng sau hiện sớm ~0,4 giây để kịp đọc (chữ cuối dòng trước đang ngân thì chuyển dòng).
    # Bài nhiều bè: mỗi bè xếp riêng; bè phụ chạy 1 dòng màu khác dưới giọng chính; đoạn có bè thì giọng chính
    # bỏ dòng nghĩa (nghĩa do bè tiếng Việt hát đuổi theo).
    main_v = "a" if "a" in tl["voices"] else (tl["voices"][0] if tl["voices"] else "a")
    # đoạn có bè hát nghĩa tiếng Việt đuổi theo → giọng chính bỏ dòng nghĩa
    multi_parts = {ln["part"] for ln in tl["lines"] if ln["voice"] not in (main_v, "ban") and ln["sing"] == "vi"}
    for v in (tl["voices"] or ["a"]):
        L = [ln for ln in tl["lines"] if ln["voice"] == v and ln["syl"]]
        L.sort(key=lambda x: x["syl"][0][0])
        starts = [ln["syl"][0][0] + LEAD for ln in L]
        lastst = [ln["syl"][-1][0] + LEAD for ln in L]
        nat_end = [ln["syl"][-1][0] + ln["syl"][-1][1] + LEAD for ln in L]
        prev_b = None
        for i, ln in enumerate(L):
            s0 = starts[i]
            a = s0 - 0.55 if prev_b is None else max(prev_b, s0 - 0.55)
            if i + 1 < len(L) and starts[i + 1] - nat_end[i] < 2.0:
                b = max(lastst[i] + 0.3, starts[i + 1] - 0.4)
            else:
                b = nat_end[i] + 0.9
            prev_b = b
            syl = [(t + LEAD, d) for t, d in ln["syl"]]

            def kar(units):
                parts = [r"{\k%d}" % cs(s0 - a)] if s0 - a > 0.005 else []
                for k, (u, sp_) in enumerate(units):
                    if k + 1 < len(syl):
                        d = syl[k + 1][0] - syl[k][0]
                    else:
                        d = min(syl[k][1], max(0.12, b - syl[k][0] - 0.02))
                    parts.append(r"{\kf%d}%s%s" % (cs(d), " " if sp_ else "", esc(u)))
                return "".join(parts)
            fade = r"\fad(140,110)"
            if v == "ban":  # "lượt của bạn": người xem hát lại câu vừa nghe (bài hát đáp), tiếng chỉ có đàn
                units = [(u, False) for u in ln["units"]] if ln["sing"] != "vi" else \
                    [(u, k > 0) for k, u in enumerate(ln["units"])]
                fn = r"\fn%s" % fz if ln["sing"] != "vi" else ""
                add(a, b, "ECHO", r"{\pos(540,%d)%s\c&HFFFFFF&\2c&H808080&}{\fs40\fn%s}Lượt bạn: {\fs66%s}" % (
                    y["echo"], fade, fl, fn) + kar(units))
            elif v != main_v:
                units = [(u, k > 0) for k, u in enumerate(ln["units"])] if ln["sing"] == "vi" else \
                    [(u, False) for u in ln["units"]]
                fn = "" if ln["sing"] == "vi" else r"\fn%s" % fz
                # dòng bè dài thì thu cỡ chữ để chừa mép 80 px mỗi bên (TikTok che mép phải)
                n = len(" ".join(ln["units"])) if ln["sing"] == "vi" else len(ln["units"]) * 1.8
                fs = r"\fs%d" % max(44, min(66, int(66 * 24 / n))) if n > 24 else ""
                add(a, b, "ECHO", r"{\pos(540,%d)%s%s%s}" % (y["echo"], fade, fn, fs) + kar(units))
            elif ln["sing"] == "vi":
                units = [(u, k > 0) for k, u in enumerate(ln["units"])]
                add(a, b, "VISING", r"{\pos(540,%d)%s}" % (y["zh"], fade) + kar(units))
            else:
                add(a, b, "PY", r"{\pos(540,%d)%s}" % (y["py"], fade) + kar(ln["py_units"]))
                add(a, b, "ZH", r"{\pos(540,%d)%s}" % (y["zh"], fade) + kar([(u, False) for u in ln["units"]]))
                if ln["part"] not in multi_parts:
                    add(a, b, "VI", r"{\pos(540,%d)%s}" % (y["vi"], fade) + esc(ln["vi"]))
    # nhãn 2 khung mặt trong đoạn có bè
    if layout.get("two_faces"):
        ca, cb = layout["two_faces"]
        add(ca, cb, "LAB", r"{\pos(%d,800)\fad(300,300)}Tiếng Trung" % (W - 48 - 150))
        add(ca, cb, "LAB", r"{\pos(%d,800)\fad(300,300)}Tiếng Việt" % (48 + 150))
    # tiếng chuông thật: chữ 叮 dīng bật lên
    for h in tl.get("hits", []):
        t = h["t"] + LEAD
        add(t, t + 0.9, "BELL", r"{\pos(540,850)\fad(40,260)\fscx60\fscy60\t(0,140,\fscx112\fscy112)"
            r"\t(140,320,\fscx100\fscy100)}叮", layer=2)
        add(t, t + 0.9, "BELLS", r"{\pos(540,925)\fad(80,260)}dīng · tiếng chuông", layer=2)
    # kêu gọi cuối bài
    add(dur - TAIL, dur, "CTA", r"{\pos(540,1260)\fad(300,0)}" + esc(cta).replace("|", r"\N"))
    return head + "\n".join(ev) + "\n"


def make_pngs(tmp, pip, pw, ph):
    from PIL import Image, ImageDraw
    import numpy as np
    # dải tối sau chữ (dưới) + mép trên cho nhãn kênh
    a = np.zeros((H, W), dtype=np.float32)
    yy = np.arange(H, dtype=np.float32)
    band = np.clip((yy - 930) / 220, 0, 1) * np.clip((1640 - yy) / 260, 0, 1) * 0.58
    top = np.clip((260 - yy) / 260, 0, 1) * 0.35
    a[:] = (band + top)[:, None]
    img = np.zeros((H, W, 4), dtype=np.uint8)
    img[..., :3] = (8, 12, 22)
    img[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(img, "RGBA").save(os.path.join(tmp, "shade.png"))
    if pip == "none":
        return
    m = Image.new("L", (pw, ph), 0)
    ring = Image.new("RGBA", (pw + 12, ph + 12), (0, 0, 0, 0))
    d, dr = ImageDraw.Draw(m), ImageDraw.Draw(ring)
    if pip == "circle":
        d.ellipse([0, 0, pw - 1, ph - 1], fill=255)
        dr.ellipse([1, 1, pw + 10, ph + 10], outline=(255, 255, 255, 235), width=6)
    else:
        d.rounded_rectangle([0, 0, pw - 1, ph - 1], radius=36, fill=255)
        dr.rounded_rectangle([1, 1, pw + 10, ph + 10], radius=40, outline=(255, 255, 255, 235), width=6)
    m.save(os.path.join(tmp, "mask.png"))
    ring.save(os.path.join(tmp, "ring.png"))


def scenes_for(tl, bgs, song_dur):
    """Mỗi đoạn bài một cảnh nền; spec có "scenes" thì dùng spec."""
    sp = tl["spec"]
    sc = []
    if sp.get("scenes"):
        for s in sp["scenes"]:
            bar = int(s.get("bar", 1)) - 1
            t = tl["bars"][bar]["beat"] * tl["spb"] if bar < len(tl["bars"]) else 0
            clip = s["clip"] if os.path.isabs(s["clip"]) else os.path.join(ROOT, s["clip"])
            sc.append({"t": t, "clip": clip, "from": float(s.get("from", 0))})
    else:
        k = 0
        for bar in tl["bars"]:
            if bar["first"]:
                clip = bgs[k % len(bgs)]
                sc.append({"t": bar["beat"] * tl["spb"], "clip": clip, "from": None, "k": k})
                k += 1
    # cảnh đầu phủ cả phần LEAD; cảnh cuối kéo hết đuôi
    out = []
    for i, s in enumerate(sc):
        a = 0.0 if i == 0 else s["t"] + LEAD
        b = song_dur if i + 1 == len(sc) else sc[i + 1]["t"] + LEAD
        cd = probe_dur(s["clip"])
        f = s["from"]
        if f is None:  # rải điểm bắt đầu khắp clip cho đỡ lặp
            f = (s["k"] * 0.618 * cd) % max(0.1, cd - min(cd - 0.1, b - a)) if cd > (b - a) else 0.0
        out.append({"a": a, "dur": b - a, "clip": s["clip"], "from": f, "cd": cd})
    return out


def main():
    ap = argparse.ArgumentParser(description="Dựng MV bài hát dạy từ 9:16")
    ap.add_argument("spec")
    ap.add_argument("--audio", required=True, help="master.m4a (hoặc nhạc dẫn khi làm nháp)")
    ap.add_argument("--sync", help="sync.json từ master.py")
    ap.add_argument("--start", type=float, help="giây vào bài (ô nhịp 1) trong tệp âm thanh, ghi đè --sync")
    ap.add_argument("--guide", action="store_true", help="âm thanh là nhạc dẫn của guide.py (tự tính giây vào bài)")
    ap.add_argument("--face", help="video anh tự đàn hát (cùng tệp đã đưa vào master.py / lượt 1 của mix.py)")
    ap.add_argument("--face2", help="video lượt 2 (bè) – khung mặt thứ hai bên trái, chỉ hiện ở đoạn có bè")
    ap.add_argument("--start2", type=float, help="giây vào bài trong video lượt 2 (mặc định lấy từ sync.json)")
    ap.add_argument("--bg", action="append", help="cảnh nền (lặp lại để thêm cảnh)")
    ap.add_argument("--pip", default="tall", choices=["tall", "circle", "none"])
    ap.add_argument("--hook", type=float, default=3.0, help="số giây đầu phủ kín hình anh cầm đàn (cần --face)")
    ap.add_argument("--out", required=True)
    ap.add_argument("--max-mb", type=float, help="nén cho vừa dung lượng (vd 7 để tải lên Drive)")
    ap.add_argument("--crf", type=int, default=22, help="chất lượng bản đăng (18 rất nét, 22 mặc định, 26 nhẹ)")
    ap.add_argument("--preview", action="store_true", help="540×960, nén nhanh để soát")
    ap.add_argument("--font-zh")
    ap.add_argument("--font-lat")
    ap.add_argument("--keep", action="store_true", help="giữ thư mục tạm (tệp .ass, bộ lọc) để xem/sửa")
    ap.add_argument("--bare", action="store_true", help="cảnh nền có sẵn chữ (tools/cast/mv2.py): 1 cảnh liền, không dải tối, không chữ lời")
    a = ap.parse_args()

    try:
        tl = songlib.load(a.spec)
    except songlib.SpecError as e:
        print("KIỂM LỜI: LỖI\n" + str(e))
        sys.exit(1)
    if a.start is not None:
        start = a.start
    elif a.guide:
        start = tl["count_sec"]
    elif a.sync:
        pass
    else:
        sys.exit("Cần --sync sync.json, --start <giây> hoặc --guide")
    sy = {}
    if a.sync:
        with open(a.sync, encoding="utf-8") as f:
            sy = json.load(f)
        if a.start is None and not a.guide:
            if sy.get("song_start_sec") is None:
                sys.exit("sync.json chưa có giây vào bài – chạy master.py kèm --spec, hoặc dùng --start <giây>")
            start = float(sy["song_start_sec"])
    a0 = start - LEAD
    f0 = float(sy.get("face_start_sec", start)) - LEAD  # video lượt chính có thể lệch giờ với tệp master (mix.py)
    f2 = None
    if a.face2:
        st2 = a.start2 if a.start2 is not None else (sy.get("faces", [{}, {}])[1].get("start_sec")
                                                     if len(sy.get("faces", [])) > 1 else None)
        if st2 is None:
            sys.exit("--face2 cần --start2 <giây vào bài trong video lượt 2> hoặc sync.json của mix.py")
        f2 = float(st2) - LEAD
    if a0 < 0:
        sys.exit("Giây vào bài %.2f quá sát đầu tệp" % start)
    dur = tl["song_sec"] + LEAD + TAIL
    adur = probe_dur(a.audio)
    if a0 + dur > adur + 0.5:
        print("Lưu ý: âm thanh hết ở giây %.1f, MV cần tới %.1f – đuôi sẽ im." % (adur, a0 + dur))
    fz, fl = pick_fonts(a.font_zh, a.font_lat)
    hook = a.hook if a.face else 0.0
    pip = a.pip if a.face else "none"
    bgs = [os.path.abspath(b) for b in (a.bg or [os.path.join(ROOT, "v4/home/city-tour-9x16.mp4")])]
    scenes = [{"a": 0.0, "dur": dur, "clip": bgs[0], "from": 0.0, "cd": probe_dur(bgs[0])}] if a.bare else scenes_for(tl, bgs, dur)

    tmp = tempfile.mkdtemp(prefix="mv_")
    pw, ph = (300, 300) if pip == "circle" else (300, 534)
    make_pngs(tmp, pip, pw, ph)
    layout = {"py": 1150, "zh": 1300, "vi": 1395, "echo": 1500}
    side = [ln for ln in tl["lines"] if len(tl["voices"]) > 1 and ln["voice"] != ("a" if "a" in tl["voices"]
                                                                                  else tl["voices"][0])]
    if f2 is not None and side and pip != "none":
        layout["two_faces"] = (min(ln["syl"][0][0] for ln in side) + LEAD - 0.8,
                               max(ln["syl"][-1][0] + ln["syl"][-1][1] for ln in side) + LEAD + 0.8)
    with open(os.path.join(tmp, "lyrics.ass"), "w", encoding="utf-8") as f:
        f.write(build_ass(tl, fz, fl, dur, hook, layout, a.bare))

    inp, fc = [], []
    for i, s in enumerate(scenes):
        inp += ["-stream_loop", "-1", "-i", s["clip"]]
        zoom = "1+0.045*t/%.3f" % max(0.5, s["dur"])
        if i % 2:
            zoom = "1.045-0.045*t/%.3f" % max(0.5, s["dur"])
        if a.bare:
            zoom = "1"
        fc.append(
            "[%d:v]trim=start=%.3f:duration=%.3f,setpts=PTS-STARTPTS,fps=%d,"
            "scale=w='trunc(%d*(%s)/2)*2':h=-2:eval=frame:flags=bicubic,crop=%d:%d,setsar=1,format=yuv420p[s%d]"
            % (i, s["from"], s["dur"], FPS, W, zoom, W, H, i))
    nsc = len(scenes)
    fc.append("".join("[s%d]" % i for i in range(nsc)) + "concat=n=%d:v=1:a=0[bg]" % nsc)
    k = nsc
    if a.bare:  # cảnh có sẵn chữ: không dải tối (ảnh lặp vô tận nối vào nullsink làm ffmpeg không dừng)
        fc.append("[bg]null[b1]")
    else:
        inp += ["-loop", "1", "-i", os.path.join(tmp, "shade.png")]
        fc.append("[%d:v]format=rgba[shade]" % k)
        fc.append("[bg][shade]overlay=0:0:shortest=1[b1]")
        k += 1
    last = "b1"
    if a.face:
        inp += ["-ss", "%.3f" % f0, "-t", "%.3f" % dur, "-i", a.face]
        fi = k
        k += 1
        fc.append("[%d:v]fps=%d,setpts=PTS-STARTPTS,split[fA][fB]" % (fi, FPS))
        if pip != "none":
            inp += ["-loop", "1", "-i", os.path.join(tmp, "mask.png"), "-loop", "1", "-i", os.path.join(tmp, "ring.png")]
            mi, ri = k, k + 1
            k += 2
            fc.append("[fA]scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,format=rgba[pv]" % (pw, ph, pw, ph))
            fc.append("[%d:v]format=gray,scale=%d:%d[pm]" % (mi, pw, ph))
            fc.append("[pv][pm]alphamerge[pa]")
            px, py = W - pw - 48, 230
            fc.append("[%s][pa]overlay=%d:%d:shortest=1[b2]" % (last, px, py))
            fc.append("[b2][%d:v]overlay=%d:%d:shortest=1[b3]" % (ri, px - 6, py - 6))
            last = "b3"
            if layout.get("two_faces"):
                ca, cb = layout["two_faces"]
                inp += ["-ss", "%.3f" % f2, "-t", "%.3f" % dur, "-i", a.face2]
                gi = k
                k += 1
                fc.append("[%d:v]fps=%d,setpts=PTS-STARTPTS,scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,"
                          "format=rgba[gv]" % (gi, FPS, pw, ph, pw, ph))
                fc.append("[%d:v]format=gray,scale=%d:%d[gm]" % (mi, pw, ph))
                fc.append("[gv][gm]alphamerge,fade=t=in:st=%.3f:d=0.35:alpha=1,fade=t=out:st=%.3f:d=0.35:alpha=1[ga]"
                          % (ca, cb - 0.35))
                fc.append("[%d:v]format=rgba,fade=t=in:st=%.3f:d=0.35:alpha=1,fade=t=out:st=%.3f:d=0.35:alpha=1[gr]"
                          % (ri, ca, cb - 0.35))
                gx = 48
                fc.append("[b3][ga]overlay=%d:%d:eof_action=pass:enable='between(t,%.3f,%.3f)'[b3a]" % (gx, py, ca, cb))
                fc.append("[b3a][gr]overlay=%d:%d:shortest=1:enable='between(t,%.3f,%.3f)'[b3b]" % (gx - 6, py - 6, ca, cb))
                last = "b3b"
        else:
            fc.append("[fA]nullsink")
        if hook > 0:
            fc.append("[fB]trim=duration=%.3f,scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,"
                      "format=rgba,fade=t=out:st=%.3f:d=0.45:alpha=1[hk]" % (hook + 0.05, W, H, W, H, max(0, hook - 0.45)))
            fc.append("[%s][hk]overlay=0:0:eof_action=pass[b4]" % last)
            last = "b4"
        else:
            fc.append("[fB]nullsink")
    ass = os.path.join(tmp, "lyrics.ass").replace("\\", "/").replace(":", "\\:")
    post = ",scale=540:960:flags=bicubic" if a.preview else ""
    kbps = None
    if a.max_mb and not a.preview:
        kbps = max(500, int(a.max_mb * 8 * 1024 * 0.94 / dur - 160))
        if kbps < 1500:  # dưới 1,5 Mbps thì 720×1280 nét hơn 1080×1920 bị nén vỡ
            post = ",scale=720:1280:flags=lanczos"
    fc.append("[%s]ass=filename='%s'%s,format=yuv420p[v]" % (last, ass, post))
    inp += ["-ss", "%.3f" % a0, "-t", "%.3f" % dur, "-i", a.audio]
    ai = k
    fc.append("[%d:a]aresample=48000,afade=t=in:d=0.04,afade=t=out:st=%.3f:d=1.6,apad=whole_dur=%.3f[a]" % (
        ai, dur - 1.7, dur))
    with open(os.path.join(tmp, "graph.txt"), "w", encoding="utf-8") as f:
        f.write(";\n".join(fc))
    if a.preview:
        venc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "26"]
    elif kbps:
        venc = ["-c:v", "libx264", "-preset", "slow", "-b:v", "%dk" % kbps, "-maxrate", "%dk" % int(kbps * 1.4),
                "-bufsize", "%dk" % (kbps * 2)]
    else:
        venc = ["-c:v", "libx264", "-preset", "medium", "-crf", str(a.crf)]
    cmd = (["ffmpeg", "-v", "error", "-y"] + inp +
           ["-filter_complex_script", os.path.join(tmp, "graph.txt"), "-map", "[v]", "-map", "[a]", "-t", "%.3f" % dur]
           + venc + ["-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), "-g", str(FPS * 2),
                     "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", a.out])
    print("Đang dựng MV %.1f giây (%d cảnh nền)…" % (dur, nsc), flush=True)
    subprocess.run(cmd, check=True)
    mb = os.path.getsize(a.out) / 1024 / 1024
    print("MV: %s · %s · %.1f giây · %.1f MB · chữ Hán %s · chữ Việt/pinyin %s · %d cảnh nền%s" % (
        a.out, "540×960" if a.preview else "720×1280" if "720" in post else "1080×1920", dur, mb, fz, fl, nsc, " · tệp tạm " + tmp if a.keep else ""))
    if a.max_mb and mb > a.max_mb:
        print("⚠ Vượt %.1f MB: chạy lại với --max-mb nhỏ hơn một chút." % a.max_mb)
    if not a.keep:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
