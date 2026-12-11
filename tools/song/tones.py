#!/usr/bin/env python3
"""Thanh điệu ↔ giai điệu: hát đúng thanh thì người học nghe bài hát cũng là nghe phát âm đúng.

1. Kiểm bài đã có giai điệu: mỗi chữ Hán so thanh (đọc thật, đã biến điệu) với hướng đi của nốt nhạc.
   Thanh 1 cao ngang · thanh 2 đi lên · thanh 3 thấp · thanh 4 đổ xuống · thanh nhẹ ngắn, nhẹ.
   Báo chữ "ngược thanh" (vd thanh 4 nằm đáy giai điệu, thanh 2 bị kéo xuống) để sửa giai điệu, đổi chữ,
   hoặc thêm câu nói "đọc theo" sau bài.
2. Khung sáng tác (khi anh tự phổ nhạc): in "đường thanh" từng câu để đặt nốt theo: ‾ cao ngang, ↗ lên,
   ↓ thấp, ↘ xuống, · nhẹ.

Dùng:
  python3 tools/song/tones.py <bản nhạc.json>                      (kiểm mọi dòng hát tiếng Trung)
  python3 tools/song/tones.py --text "欢迎光临|huān-yíng guāng-lín" --text "请问您贵姓|qǐng-wèn nín guì-xìng"
"""
import argparse
import os
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import songlib  # noqa: E402

MARK = {"̄": 1, "́": 2, "̌": 3, "̀": 4}
SIGN = {1: "‾", 2: "↗", 3: "↓", 4: "↘", 5: "·"}
NAME = {1: "cao ngang", 2: "đi lên", 3: "thấp", 4: "đổ xuống", 5: "nhẹ"}


def tone(syl):
    for ch in unicodedata.normalize("NFD", syl):
        if ch in MARK:
            return MARK[ch]
    return 5


def contour_hint(tones):
    """Gợi ý đặt nốt cho 1 câu theo đường thanh."""
    out = []
    for i, t in enumerate(tones):
        nxt = tones[i + 1] if i + 1 < len(tones) else None
        if t == 1:
            out.append("nốt cao, giữ ngang")
        elif t == 2:
            out.append("nốt sau cao hơn nốt trước (đi lên)")
        elif t == 3:
            out.append("nốt thấp nhất câu" if nxt != 3 else "nốt thấp")
        elif t == 4:
            out.append("nốt cao rồi nốt sau thấp xuống" if nxt else "kết bằng bước xuống")
        else:
            out.append("nốt ngắn, nhẹ, thấp hơn chữ trước")
    return out


def check_line(ln, notes_by_t, spb):
    """So từng chữ với nốt: trả về [(chữ, pinyin, thanh, nốt, lời nhận xét hoặc '')]."""
    syl = [p for p, _ in ln["py_units"]]
    ms = []
    for (t, d) in ln["syl"]:
        nt = notes_by_t.get((round(t / spb, 3), ln["voice"]))
        ms.append(None if nt is None else (nt["midi"], nt["beats"]))
    mids = [m[0] for m in ms if m]
    hi, lo = (max(mids), min(mids)) if mids else (None, None)
    res = []
    for i, (u, p) in enumerate(zip(ln["units"], syl)):
        t = tone(p)
        m = ms[i]
        note = ""
        if m is None:
            res.append((u, p, t, None, ""))
            continue
        prev = ms[i - 1][0] if i > 0 and ms[i - 1] else None
        nxt = ms[i + 1][0] if i + 1 < len(ms) and ms[i + 1] else None
        d_in = None if prev is None else m[0] - prev
        d_out = None if nxt is None else nxt - m[0]
        if t == 4 and d_in is not None and d_in < 0 and (d_out is None or d_out > 0):
            note = "thanh 4 rơi vào đáy (nên là đỉnh rồi đổ xuống)"
        elif t == 2 and d_in is not None and d_in < 0 and (d_out is None or d_out <= 0):
            note = "thanh 2 bị kéo xuống (nên đi lên)"
        elif t == 3 and m[0] == hi and hi - lo >= 3:
            note = "thanh 3 ở nốt cao nhất câu (nên thấp)"
        elif t == 1 and m[0] == lo and hi - lo >= 4 and len(mids) > 2:
            note = "thanh 1 ở nốt thấp nhất câu (nên cao)"
        elif t == 5 and m[1] >= 1.5:
            note = "thanh nhẹ bị ngân dài"
        res.append((u, p, t, m[0], note))
    return res


def main():
    ap = argparse.ArgumentParser(description="Thanh điệu ↔ giai điệu")
    ap.add_argument("spec", nargs="?")
    ap.add_argument("--text", action="append", help='"chữ Hán|pinyin" (pinyin đọc thật, gạch nối trong từ)')
    a = ap.parse_args()
    if a.text:
        for s in a.text:
            zh, py = s.split("|", 1)
            syl = songlib.py_syllables(py)
            ts = [tone(p) for p in syl]
            print("%s  %s" % (zh, py.replace("-", "")))
            print("   đường thanh: " + " ".join("%s%s" % (SIGN[t], t if t < 5 else "") for t in ts))
            for u, p, h in zip(songlib.zh_chars(zh), syl, contour_hint(ts)):
                print("   %s %-7s %s" % (u, p, h))
        return
    if not a.spec:
        ap.error("cần <bản nhạc.json> hoặc --text")
    tl = songlib.load(a.spec)
    by_t = {}
    for nt in tl["notes"]:
        by_t.setdefault((round(nt["beat"], 3), nt.get("voice", "a")), nt)
    total = bad = 0
    seen = set()
    for ln in tl["lines"]:
        if ln["sing"] == "vi" or not ln["syl"]:
            continue
        key = (ln["zh"], ln["py"])
        res = check_line(ln, by_t, tl["spb"])
        flags = [r for r in res if r[4]]
        total += len(res)
        bad += len(flags)
        if key in seen:
            continue
        seen.add(key)
        mark = " ".join("%s%s" % (r[0], SIGN[r[2]]) for r in res)
        print("%-10s %s  %s" % (ln["part"], mark, "✓" if not flags else "⚠ " + "; ".join(
            "%s %s: %s" % (r[0], r[1], r[4]) for r in flags)))
    if total:
        print("Khớp thanh: %d/%d chữ (%.0f%%). Chữ ⚠: khi quay bản 'anh giải nghĩa' nhớ đọc lại câu đó đúng thanh."
              % (total - bad, total, 100.0 * (total - bad) / total))


if __name__ == "__main__":
    main()
