"""Chép giai điệu anh ngân nga (voice memo) thành nốt, điền vào khung bài có "x".

Anh thu memo như lúc thu bài: đeo tai nghe nghe nhạc dẫn vòng hợp âm (guide.py, có đếm + vỗ tay mẫu),
vỗ tay 1 cái cùng tiếng vỗ mẫu, rồi CHỈ HÁT (không đàn – tiếng đàn làm sai cao độ), hát lời hoặc "la la".

  python3 tools/song/memo.py bai-XX_khung.json B_y-tuong.m4a --out bai-XX.json
  (--clap 3.42 nếu không tự tìm được tiếng vỗ tay; --grid 0.25 nếu có nốt móc kép)

Cách làm: đo cao độ (YIN) 100 lần/giây → mỗi ô lưới (mặc định nửa phách) lấy cao độ giữa → tách nốt khi
đổi cao độ hoặc khi tiếng bật lại (phụ âm) → mỗi câu nhạc trong khung được thay bằng nốt anh hát, giữ đúng
tổng số phách của câu. Số nốt lệch số chữ thì gộp nốt ngắn nhất (luyến) hoặc chia đôi nốt dài nhất, có báo.
Bè "ban" (Lượt bạn) tự chép nốt của câu giọng chính. In báo cáo: nốt từng câu, độ chênh phô, khớp thanh điệu.
"""
import argparse
import copy
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import master  # noqa: E402
import songlib  # noqa: E402

SR = 16000
HOP = 160          # 10 ms
FRAME = 1024
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]


def yin(x, fmin=70.0, fmax=800.0, thr=0.15):
    """Trả về (f0 Hz hoặc 0, độ tin cậy cmnd, rms) cho từng khung 10 ms."""
    W = FRAME // 2
    tmin, tmax = int(SR / fmax), min(W - 1, int(SR / fmin))
    n = max(0, (len(x) - FRAME) // HOP)
    f0 = np.zeros(n)
    conf = np.ones(n)
    rms = np.zeros(n)
    N = 2 * FRAME
    for c0 in range(0, n, 1024):
        idx = (np.arange(c0, min(n, c0 + 1024)) * HOP)[:, None] + np.arange(FRAME)[None, :]
        fr = x[idx]
        fr = fr - fr.mean(axis=1, keepdims=True)
        rms[c0:c0 + len(fr)] = np.sqrt(np.mean(fr ** 2, axis=1) + 1e-12)
        a = np.zeros_like(fr)
        a[:, :W] = fr[:, :W]
        cross = np.fft.irfft(np.conj(np.fft.rfft(a, N)) * np.fft.rfft(fr, N), N)[:, :W]
        cs = np.concatenate([np.zeros((len(fr), 1)), np.cumsum(fr ** 2, axis=1)], axis=1)
        e0 = cs[:, W:W + 1]
        et = cs[:, W:2 * W] - cs[:, 0:W]
        d = np.maximum(e0 + et - 2 * cross, 0)
        d[:, 0] = 0
        cm = np.ones_like(d)
        acc = np.cumsum(d[:, 1:], axis=1)
        cm[:, 1:] = d[:, 1:] * np.arange(1, W)[None, :] / np.maximum(acc, 1e-12)
        for i in range(len(fr)):
            c = cm[i, tmin:tmax]
            below = np.nonzero(c < thr)[0]
            if below.size:
                k = below[0]
                while k + 1 < len(c) and c[k + 1] < c[k]:
                    k += 1
            else:
                k = int(np.argmin(c))
            tau = k + tmin
            if 1 <= tau < W - 1:  # nội suy parabol
                y0, y1, y2 = cm[i, tau - 1], cm[i, tau], cm[i, tau + 1]
                den = y0 - 2 * y1 + y2
                tau = tau + (0.5 * (y0 - y2) / den if abs(den) > 1e-12 else 0)
            f0[c0 + i] = SR / tau
            conf[c0 + i] = cm[i, k + tmin]
    return f0, conf, rms


def midi_name(m, flats=False):
    m = int(round(m))
    nm = NAMES[m % 12]
    if not flats and nm in ("Eb", "Ab", "Bb"):
        nm = {"Eb": "D#", "Ab": "G#", "Bb": "A#"}[nm]
    return "%s%d" % (nm, m // 12 - 1)


def fmt_beats(b):
    s = ("%.3f" % b).rstrip("0").rstrip(".")
    return s[1:] if s.startswith("0.") else s


def transcribe(x, start, spb, grid, total_beats):
    """Nốt anh hát: [(phách bắt đầu, số phách, midi thực, midi làm tròn)] tính từ ô nhịp 1."""
    f0, conf, rms = yin(x)
    db = 20 * np.log10(rms + 1e-9)
    floor = np.percentile(db, 15)
    voiced = (conf < 0.3) & (db > floor + 15) & (f0 > 0)
    midi = np.where(voiced, 69 + 12 * np.log2(np.maximum(f0, 1) / 440.0), np.nan)
    fps = SR / HOP
    slot_sec = grid * spb
    nslot = int(round(total_beats / grid))
    slots = []
    for s in range(nslot):
        a = start + s * slot_sec
        i0, i1 = int(a * fps), int((a + slot_sec) * fps)
        if i1 <= 0 or i0 >= len(midi):
            slots.append((False, np.nan, False))
            continue
        seg = midi[max(0, i0):i1]
        v = np.mean(~np.isnan(seg)) if seg.size else 0
        core = seg[int(len(seg) * 0.15): max(int(len(seg) * 0.85), int(len(seg) * 0.15) + 1)]
        core = core[~np.isnan(core)]
        m = float(np.median(core)) if core.size else (float(np.nanmedian(seg)) if v > 0 else np.nan)
        # tiếng bật lại: năng lượng đầu ô tăng ≥ 6 dB so với đáy 80 ms trước đó (phụ âm ngắt giữa 2 chữ)
        j0 = int(a * fps)
        pre = db[max(0, j0 - 8):max(1, j0 + 2)]
        post = db[max(0, j0):max(1, j0 + int(0.4 * slot_sec * fps))]
        onset = pre.size > 0 and post.size > 0 and post.max() - pre.min() >= 6
        slots.append((v >= 0.4, m, onset))
    notes = []
    cur = None
    for s, (v, m, on) in enumerate(slots):
        if not v or np.isnan(m):
            if cur:
                notes.append(cur)
                cur = None
            continue
        if cur is None or abs(m - np.median(cur["m"])) >= 0.6 or on:
            if cur:
                notes.append(cur)
            cur = {"s": s, "n": 1, "m": [m]}
        else:
            cur["n"] += 1
            cur["m"].append(m)
    if cur:
        notes.append(cur)
    out = []
    for nt in notes:
        mm = float(np.median(nt["m"]))
        out.append((nt["s"] * grid, nt["n"] * grid, mm, int(round(mm))))
    return out


def phrase_spans(tl, spec):
    """Mỗi câu nhạc của giọng chính: (tên giai điệu, chỉ số câu, phách đầu, tổng phách, dòng lời)."""
    beats = tl["beats"]
    spans = []
    t_beat = 0.0
    for sec in spec["form"]:
        if "melody" in sec:
            key = sec["melody"]
            pb = t_beat
            for pi, ph in enumerate(spec["melodies"][key]):
                tot = sum(n["beats"] for n in songlib.parse_phrase(ph))
                lyr = sec.get("lines", [])
                spans.append((key, pi, pb, tot, lyr[pi] if pi < len(lyr) else {}))
                pb += tot
            end = pb
            for v in sec.get("voices", []):
                vs = t_beat + float(v.get("delay_bars", 0)) * beats
                ph_total = sum(sum(n["beats"] for n in songlib.parse_phrase(p))
                               for p in spec["melodies"][v.get("melody", key)])
                end = max(end, vs + ph_total)
            t_beat += round((end - t_beat) / beats) * beats
        else:
            t_beat += float(sec.get("bars", len(sec.get("chords", [])) or 1)) * beats
    return spans


def n_units(ln):
    if ln.get("sing") == "vi":
        return len(ln.get("vi", "").split())
    return len(songlib.zh_chars(ln.get("zh", "")))


def fit_count(ph, want, msgs, label):
    """ph: [(phách đầu tương đối, số phách, midi)] → đúng 'want' nốt."""
    ph = list(ph)
    while len(ph) > want and len(ph) > 1:
        k = min(range(1, len(ph)), key=lambda i: ph[i][1])  # nốt ngắn nhất (không phải nốt đầu) = luyến
        a = ph[k - 1]
        ph[k - 1] = (a[0], ph[k][0] + ph[k][1] - a[0], a[2])
        del ph[k]
        msgs.append("%s: gộp 1 nốt luyến (anh hát nhiều nốt hơn số chữ)" % label)
    while 0 < len(ph) < want:
        k = max(range(len(ph)), key=lambda i: ph[i][1])
        a = ph[k]
        h = max(0.25, round(a[1] / 2 * 4) / 4)
        ph[k:k + 1] = [(a[0], h, a[2]), (a[0] + h, a[1] - h, a[2])]
        msgs.append("%s: chia đôi 1 nốt dài (anh hát ít nốt hơn số chữ – nghe lại chỗ này)" % label)
    return ph


def to_phrase(ph, tot):
    toks, pos = [], 0.0
    for b, d, m in ph:
        if b > pos + 1e-6:
            toks.append("r:%s" % fmt_beats(b - pos))
        d = min(d, tot - b)
        toks.append("%s:%s" % (midi_name(m), fmt_beats(d)))
        pos = b + d
    if tot > pos + 1e-6:
        toks.append("r:%s" % fmt_beats(tot - pos))
    return " ".join(toks)


def main():
    ap = argparse.ArgumentParser(description="Chép giai điệu từ voice memo vào khung bài")
    ap.add_argument("spec", help="khung bài .json (nốt 'x')")
    ap.add_argument("memo", help="bản ghi âm anh hát theo nhạc dẫn (có vỗ tay)")
    ap.add_argument("--out", required=True, help="bản nhạc mới .json")
    ap.add_argument("--clap", type=float, help="giây tiếng vỗ tay trong memo (nếu không tự tìm được)")
    ap.add_argument("--grid", type=float, default=0.5, help="lưới phách (0.5 = móc đơn, 0.25 = móc kép)")
    ap.add_argument("--all", action="store_true", help="chép cả câu đã có nốt (mặc định chỉ câu có 'x')")
    a = ap.parse_args()
    spec = json.load(open(a.spec, encoding="utf-8"))
    tl = songlib.build(spec)
    tr = int(spec.get("transpose", 0))
    raw = master.decode(a.memo, sr=master.AR)
    clap = a.clap if a.clap is not None else master.find_clap(raw, master.AR)
    if clap is None:
        sys.exit("Không thấy tiếng vỗ tay – nghe memo rồi chạy lại với --clap <giây>")
    start = clap + tl["count_sec"] - tl["clap_sec"]
    x = master.decode(a.memo, sr=SR)
    total = tl["song_sec"] / tl["spb"]
    notes = transcribe(x, start, tl["spb"], a.grid, total)
    print("Memo %s: vỗ tay %.2f s → ô nhịp 1 ở %.2f s · nghe được %d nốt" % (
        os.path.basename(a.memo), clap, start, len(notes)))
    if notes:
        dev = [abs(n[2] - n[3]) * 100 for n in notes]
        print("Chênh phô trung bình %.0f cent (≤ 25 là chuẩn; > 40 nên tập lại với đàn)" % np.mean(dev))
    new = copy.deepcopy(spec)
    msgs = []
    filled = {}
    for key, pi, pb, tot, ln in phrase_spans(tl, spec):
        old = spec["melodies"][key][pi]
        if not a.all and not any(t.split(":")[0] == "x" for t in old.split()):
            continue
        label = "%s câu %d (%s)" % (key, pi + 1, ln.get("zh") or ln.get("vi") or "")
        ph = [(b - pb, d, m - tr) for b, d, mf, m in notes if pb - 1e-6 <= b < pb + tot - 1e-6]
        if not ph:
            msgs.append("%s: không nghe thấy nốt nào – giữ khung cũ" % label)
            continue
        want = n_units(ln) if ln else len(ph)
        ph = fit_count(ph, want, msgs, label)
        new["melodies"][key][pi] = to_phrase(ph, tot)
        filled[(key, pi)] = (old, new["melodies"][key][pi])
    # Lượt bạn: chép nốt câu giọng chính, dịch ra sau phần nghỉ
    for sec in new["form"]:
        for v in sec.get("voices", []):
            if v.get("voice") != "ban" or "melody" not in sec:
                continue
            mk, vk = sec["melody"], v.get("melody", sec["melody"])
            for pi, (mp, vp) in enumerate(zip(new["melodies"][mk], spec["melodies"][vk])):
                mt, vt = mp.split(), vp.split()
                if (mk, pi) not in filled or not vt[0].startswith("r:"):
                    continue
                lead = float(vt[0].split(":")[1])
                tail = 0.0
                while mt and mt[-1].startswith("r:"):
                    tail += float(mt.pop().split(":")[1])
                if tail + 1e-6 < lead:
                    msgs.append("%s câu %d: câu giọng chính hết nghỉ – Lượt bạn giữ khung cũ" % (vk, pi + 1))
                    continue
                rest = ["r:%s" % fmt_beats(tail - lead)] if tail - lead > 1e-6 else []
                new["melodies"][vk][pi] = " ".join([vt[0]] + mt + rest)
    for (key, pi), (old, nw) in filled.items():
        print("  %-4s câu %d: %s" % (key, pi + 1, nw))
    for m in msgs:
        print("  ⚠ " + m)
    try:
        songlib.build(new)
    except songlib.SpecError as e:
        print("⚠ Bản mới chưa hợp lệ:\n" + str(e))
    json.dump(new, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Đã ghi %s · kiểm thanh điệu: python3 tools/song/tones.py %s" % (a.out, a.out))


if __name__ == "__main__":
    main()
