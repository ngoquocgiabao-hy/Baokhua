"""Thư viện chung cho tools/song: đọc bản nhạc (spec JSON), kiểm lời, tính thời gian từng chữ.

Bản nhạc (spec) – xem tools/song/vi-du.json và README.md:
  bpm, beats (phách/ô nhịp), count_in (số ô nhịp đếm trước khi vào bài),
  melodies: { "A": ["C4:1 D4:1 E4:1 C4:1", ...] }  mỗi chuỗi là 1 câu nhạc = 1 dòng lời
      nốt "C4" "G3" "Bb3" "F#4"; "r" = nghỉ; "x" = chữ không có cao độ (giai điệu của anh tự sáng tác,
      chỉ cần nhịp để chạy chữ karaoke); số sau dấu ":" = số phách.
  form: [ {"part": "Dạo đầu", "bars": 2, "chords": ["C", "Am"]},
          {"part": "Lời 1", "melody": "A", "chords": [...], "lines": [{"zh","py","vi"}, ...]} ]
      chords: mỗi ô nhịp 1 chuỗi; "G7 C" = chia đều ô nhịp; "C:1 G:1 C:2" = ghi rõ số phách.
  Mỗi dòng lời: zh (chữ Hán), py (pinyin đọc thật – đã biến điệu; gạch nối "-" nối âm tiết trong 1 từ,
  khi hiện thì bỏ gạch: "huān-yíng" → "huānyíng"), vi (nghĩa). Dòng hát tiếng Việt: bỏ zh/py, thêm "sing": "vi".
  Tuỳ chọn "t": [giây bắt đầu, giây kết thúc] tính từ đầu bài (ô nhịp 1) để ghi đè nhịp lưới khi anh hát tự do.
  Nhiều bè (luân xướng, bè đáp): trong 1 đoạn thêm "voices": [{"voice": "vi", "melody": "A", "delay_bars": 2,
      "lines": [...]}] – bè này vào sau giọng chính delay_bars ô nhịp, đoạn tự dài thêm cho hết bè;
      "chords" phải đủ cho cả đoạn đã dài thêm. Giọng chính là bè "a" (đổi bằng "voice" của đoạn).
  Tiếng chuông/tiếng gõ thật: "hits": [{"bar": 8, "beat": 4, "kind": "bell"}] (ô nhịp, phách tính trong đoạn, từ 1).
  Kế hoạch thu nhiều lượt: "takes": [{"id": 1, "ten": "...", "lead": "a", "others": 0}, ...] (guide.py --take).
"""
import json
import re

NOTE_RE = re.compile(r"^([A-Ga-g])([#b]?)(-?\d)$")
SEMI = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
CJK_RE = re.compile(r"[㐀-鿿豈-﫿]")

CHORD_RE = re.compile(r"^([A-G])([#b]?)(maj7|m7|m|7|sus2|sus4|dim|aug|6|add9)?(?:/([A-G][#b]?))?$")
QUAL = {
    None: [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10],
    "sus2": [0, 2, 7], "sus4": [0, 5, 7], "dim": [0, 3, 6], "aug": [0, 4, 8], "6": [0, 4, 7, 9], "add9": [0, 4, 7, 14],
}


class SpecError(Exception):
    pass


def note_midi(tok):
    m = NOTE_RE.match(tok)
    if not m:
        raise SpecError("Nốt không đọc được: %r (viết kiểu C4, Bb3, F#4, r, x)" % tok)
    letter, acc, octv = m.groups()
    n = SEMI[letter.upper()] + (1 if acc == "#" else -1 if acc == "b" else 0)
    return 12 * (int(octv) + 1) + n


def pitch_class(name):
    n = SEMI[name[0]] + (1 if name[1:2] == "#" else -1 if name[1:2] == "b" else 0)
    return n % 12


def parse_chord(sym):
    m = CHORD_RE.match(sym)
    if not m:
        raise SpecError("Hợp âm không đọc được: %r" % sym)
    root, acc, qual, bass = m.groups()
    r = pitch_class(root + (acc or ""))
    return {"sym": sym, "root": r, "tones": [(r + x) % 12 for x in QUAL[qual]], "ints": QUAL[qual],
            "bass": pitch_class(bass) if bass else r}


def parse_phrase(s):
    out = []
    for tok in s.split():
        if ":" not in tok:
            raise SpecError("Thiếu số phách sau dấu ':' ở %r" % tok)
        n, b = tok.split(":", 1)
        beats = float(b)
        if beats <= 0:
            raise SpecError("Số phách phải > 0: %r" % tok)
        if n in ("r", "x"):
            out.append({"kind": n, "beats": beats})
        else:
            out.append({"kind": "n", "midi": note_midi(n), "beats": beats, "name": n})
    return out


def transpose_chord(ch, tr):
    if not tr:
        return ch
    r = (ch["root"] + tr) % 12
    return dict(ch, root=r, tones=[(t + tr) % 12 for t in ch["tones"]], bass=(ch["bass"] + tr) % 12)


def parse_bar_chords(s, beats):
    toks = s.split()
    fixed = [t for t in toks if ":" in t]
    free = [t for t in toks if ":" not in t]
    used = sum(float(t.split(":")[1]) for t in fixed)
    rest = beats - used
    if rest < -1e-6 or (free and rest <= 1e-6):
        raise SpecError("Hợp âm ô nhịp %r không khớp %g phách" % (s, beats))
    each = rest / len(free) if free else 0
    out = []
    for t in toks:
        if ":" in t:
            sym, b = t.split(":")
            out.append((parse_chord(sym), float(b)))
        else:
            out.append((parse_chord(t), each))
    if not free and abs(used - beats) > 1e-6:
        raise SpecError("Hợp âm ô nhịp %r cộng %g phách, cần %g" % (s, used, beats))
    return out


def py_syllables(py):
    """'huān-yíng guāng-lín' → ['huān','yíng','guāng','lín'] và dạng hiện 'huānyíng guānglín'."""
    words = py.split()
    syl = []
    for w in words:
        syl += [p for p in w.split("-") if p]
    return syl


def py_display_groups(py):
    """Trả về list các âm tiết kèm cờ 'có dấu cách trước' để dựng karaoke giữ nguyên cách viết theo từ."""
    out = []
    for wi, w in enumerate(py.split()):
        parts = [p for p in w.split("-") if p]
        for pi, p in enumerate(parts):
            out.append((p, wi > 0 and pi == 0))
    return out


def zh_chars(zh):
    return CJK_RE.findall(zh)


def load(path):
    with open(path, encoding="utf-8") as f:
        spec = json.load(f)
    return build(spec)


def build(spec):
    """Kiểm bản nhạc và trả về dòng thời gian: các ô nhịp (hợp âm), nốt giai điệu, dòng lời có giờ từng chữ."""
    errs = []
    bpm = float(spec.get("bpm", 96))
    beats = int(spec.get("beats", 4))
    count_in = int(spec.get("count_in", 2))
    tr = int(spec.get("transpose", 0))  # dịch giọng theo nửa cung (−5: giọng C → giọng G)
    spb = 60.0 / bpm
    melodies = {k: [parse_phrase(p) for p in v] for k, v in spec.get("melodies", {}).items()}
    bars, notes, lines, hits = [], [], [], []
    t_beat = 0.0  # tính từ ô nhịp 1 của bài (sau phần đếm)

    def sing_phrases(name, key, lyr, pb, voice):
        """Xếp 1 bè: trả về phách kết thúc; ghi nốt và dòng lời (kèm tên bè)."""
        if key not in melodies:
            errs.append("%s: không có giai điệu %r" % (name, key))
            return pb
        phrases = melodies[key]
        if len(lyr) != len(phrases):
            errs.append("%s%s: %d dòng lời nhưng giai điệu %s có %d câu" % (
                name, "" if voice == "a" else " (bè %s)" % voice, len(lyr), key, len(phrases)))
        for pi, ph in enumerate(phrases):
            syl_t = []
            for nt in ph:
                if nt["kind"] != "r":
                    syl_t.append((pb, nt["beats"]))
                if nt["kind"] == "n":
                    notes.append({"beat": pb, "beats": nt["beats"], "midi": nt["midi"] + tr, "voice": voice})
                pb += nt["beats"]
            if pi < len(lyr):
                ln = lyr[pi]
                sing = ln.get("sing", "zh")
                if sing == "vi":
                    units = ln.get("vi", "").split()
                    disp = [(u, i > 0) for i, u in enumerate(units)]
                else:
                    units = zh_chars(ln.get("zh", ""))
                    disp = py_display_groups(ln.get("py", ""))
                    if len(units) != len(disp):
                        errs.append("%s dòng %d: %d chữ Hán (%s) nhưng %d âm tiết pinyin (%s)" % (
                            name, pi + 1, len(units), ln.get("zh"), len(disp), ln.get("py")))
                if len(units) != len(syl_t):
                    errs.append("%s dòng %d: %d chữ hát nhưng câu nhạc có %d nốt (%s)" % (
                        name, pi + 1, len(units), len(syl_t), ln.get("zh") or ln.get("vi")))
                lines.append({"part": name, "zh": ln.get("zh", ""), "py": ln.get("py", ""), "vi": ln.get("vi", ""),
                              "sing": sing, "units": units, "py_units": disp, "voice": voice,
                              "syl": [(b * spb, d * spb) for b, d in syl_t], "t": ln.get("t"),
                              "note": ln.get("note", "")})
        return pb

    for si, sec in enumerate(spec.get("form", [])):
        name = sec.get("part", "Đoạn %d" % (si + 1))
        chords = sec.get("chords", [])
        sec_start = t_beat
        if "melody" in sec:
            end = sing_phrases(name, sec["melody"], sec.get("lines", []), t_beat, sec.get("voice", "a"))
            for v in sec.get("voices", []):
                vs = t_beat + float(v.get("delay_bars", 0)) * beats
                end = max(end, sing_phrases(name, v.get("melody", sec["melody"]), v.get("lines", []), vs,
                                            v.get("voice", "b")))
            sec_beats = end - t_beat
        else:
            sec_beats = float(sec.get("bars", len(chords) or 1)) * beats
        nbars = sec_beats / beats
        if abs(nbars - round(nbars)) > 1e-6:
            errs.append("%s: %g phách không chia hết thành ô nhịp %d phách" % (name, sec_beats, beats))
        nbars = int(round(nbars))
        if chords and len(chords) != nbars:
            errs.append("%s: %d ô nhịp nhưng ghi %d hợp âm" % (name, nbars, len(chords)))
        for bi in range(nbars):
            cs = []
            if bi < len(chords):
                try:
                    cs = [(transpose_chord(c, tr), b) for c, b in parse_bar_chords(chords[bi], beats)]
                except SpecError as e:
                    errs.append("%s ô %d: %s" % (name, bi + 1, e))
            bars.append({"part": name, "beat": sec_start + bi * beats, "chords": cs, "first": bi == 0,
                         "voices": len(sec.get("voices", []))})
        for h in sec.get("hits", []):
            hb, hp = int(h.get("bar", 1)), float(h.get("beat", 1))
            if not (1 <= hb <= nbars) or not (1 <= hp < beats + 1):
                errs.append("%s: tiếng gõ ở ô %s phách %s nằm ngoài đoạn" % (name, hb, hp))
                continue
            hits.append({"t": (sec_start + (hb - 1) * beats + hp - 1) * spb, "kind": h.get("kind", "bell"),
                         "part": name})
        t_beat = sec_start + nbars * beats
    # dòng hát tự do: ghi đè giờ bằng "t"
    for ln in lines:
        if ln["t"]:
            a, b = ln["t"]
            n = max(1, len(ln["units"]))
            ln["syl"] = [(a + (b - a) * i / n, (b - a) / n) for i in range(n)]
    if errs:
        raise SpecError("\n".join(errs))
    return {"spec": spec, "bpm": bpm, "beats": beats, "count_in": count_in, "spb": spb,
            "bar_sec": spb * beats, "count_sec": count_in * beats * spb,
            "clap_sec": (count_in - 1) * beats * spb if count_in >= 1 else 0.0,
            "song_sec": t_beat * spb, "bars": bars, "notes": notes, "lines": lines, "hits": hits,
            "voices": sorted({ln["voice"] for ln in lines}), "takes": spec.get("takes", [])}


def summary(tl):
    s = tl["spec"]
    ti = s.get("title", {})
    tr = int(s.get("transpose", 0))
    key = s.get("key", "?") + ("" if not tr else " dịch %+d nửa cung" % tr)
    out = ["%s · %s · %s" % (ti.get("zh", ""), ti.get("py", "").replace("-", ""), ti.get("vi", "")),
           "%g BPM · %d/4 · giọng %s · đếm %d ô nhịp · bài dài %.1f giây (%d ô nhịp)" % (
               tl["bpm"], tl["beats"], key, tl["count_in"], tl["song_sec"], len(tl["bars"]))]
    multi = len(tl["voices"]) > 1
    for ln in sorted(tl["lines"], key=lambda x: x["syl"][0][0] if x["syl"] else 0):
        a = ln["syl"][0][0] if ln["syl"] else 0
        tag = ("[%s] " % ln["voice"]) if multi else ""
        if ln["sing"] == "vi":
            out.append("  %6.2fs  %s(hát Việt) %s" % (a, tag, ln["vi"]))
        else:
            out.append("  %6.2fs  %s%-12s %s | %s" % (a, tag, ln["zh"] or "—", ln["py"].replace("-", ""), ln["vi"]))
    for h in tl["hits"]:
        out.append("  %6.2fs  ♪ %s (%s)" % (h["t"], {"bell": "chuông"}.get(h["kind"], h["kind"]), h["part"]))
    for tk in tl["takes"]:
        out.append("  %s" % (tk.get("ten") or "Lượt %s" % tk.get("id", "?")))
    return "\n".join(out)


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Dùng: python3 tools/song/songlib.py <bản nhạc.json>  (kiểm lời và in dòng thời gian)")
        sys.exit(2)
    try:
        print(summary(load(sys.argv[1])))
        print("KIỂM LỜI: ĐẠT")
    except SpecError as e:
        print("KIỂM LỜI: LỖI\n" + str(e))
        sys.exit(1)
