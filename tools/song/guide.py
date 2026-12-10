#!/usr/bin/env python3
"""Nhạc dẫn để anh đeo tai nghe khi tự đàn hát (KHÔNG đăng, chỉ để thu cho đúng nhịp và để căn chữ karaoke).

Gồm: 2 ô nhịp đếm (phách mạnh cao hơn) → tiếng VỖ TAY MẪU ở phách 1 ô đếm cuối (anh vỗ tay theo đúng tiếng này,
mic sẽ thu được và master.py dùng để khớp giờ) → nền hợp âm êm + bass + (tuỳ chọn) giai điệu sáo dẫn + click nhỏ.
Âm thanh chỉ dùng sóng sin và hoà âm êm (không sóng vuông/răng cưa).

Dùng:
  python3 tools/song/guide.py <bản nhạc.json> <ra.m4a|.wav> [--no-melody] [--click all|count|none] [--bpm 80]
          [--transpose -5]
  --bpm: tập chậm (KHÔNG dùng khi thu thật, vì chữ karaoke tính theo bpm trong bản nhạc).
Cần: Python 3 + numpy; ffmpeg nếu xuất m4a/mp3.
"""
import argparse
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import songlib  # noqa: E402

SR = 44100


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def env_adsr(n, a, r, sr=SR):
    e = np.ones(n)
    na, nr = max(1, int(a * sr)), max(1, int(r * sr))
    na, nr = min(na, n), min(nr, n)
    e[:na] = np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr)
    return e


def add(buf, start, sig):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def tick(freq, dur=0.035, amp=0.5):
    t = np.arange(int(dur * SR)) / SR
    return amp * np.sin(2 * np.pi * freq * t) * np.exp(-t * 90)


def clap(amp=0.9):
    n = int(0.12 * SR)
    rng = np.random.default_rng(7)
    x = rng.standard_normal(n)
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    spec *= np.exp(-((f - 1600) / 900) ** 2)  # dải 0,7–2,5 kHz như tiếng vỗ tay
    x = np.fft.irfft(spec, n)
    t = np.arange(n) / SR
    e = np.exp(-t * 45)
    for d in (0.0, 0.009, 0.017):  # 3 lớp sát nhau cho giống tay vỗ
        k = int(d * SR)
        e[k:] += 0.6 * np.exp(-(t[: n - k]) * 60)
    x = x * e
    return amp * x / (np.abs(x).max() + 1e-9)


def soft_tone(freq, dur, amp, harm=(1.0, 0.28, 0.1), a=0.06, r=0.25, decay=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(h * np.sin(2 * np.pi * freq * (k + 1) * t) for k, h in enumerate(harm))
    e = env_adsr(n, a, r)
    if decay:
        e *= np.exp(-t * decay)
    return amp * s * e


def flute(freq, dur, amp=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    s = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    rng = np.random.default_rng(int(freq))
    breath = 0.015 * rng.standard_normal(n) * np.exp(-t * 12)
    return amp * (s + breath) * env_adsr(n, 0.025, 0.07)


def voicing(ch):
    """Đặt hợp âm quanh giọng giữa (midi 55–67) cho êm."""
    out = []
    for pc in ch["tones"]:
        m = 48 + pc
        while m < 55:
            m += 12
        while m > 67:
            m -= 12
        out.append(m)
    return sorted(set(out))


def render(tl, melody=True, click="all"):
    spb, beats = tl["spb"], tl["beats"]
    c0 = tl["count_sec"]
    total = c0 + tl["song_sec"] + 2.5
    L = np.zeros(int(total * SR))
    R = np.zeros_like(L)
    C = np.zeros_like(L)
    # đếm + vỗ tay mẫu
    for b in range(tl["count_in"] * beats):
        down = b % beats == 0
        add(C, b * spb, tick(2000 if down else 1400, amp=0.55 if down else 0.4))
    add(C, tl["clap_sec"], clap())
    # click trong bài
    if click == "all":
        nb = int(round(tl["song_sec"] / spb))
        for b in range(nb):
            add(C, c0 + b * spb, tick(1800 if b % beats == 0 else 1300, amp=0.16 if b % beats == 0 else 0.1))
    # hợp âm + bass
    for bar in tl["bars"]:
        t = c0 + bar["beat"] * spb
        for ch, nb in bar["chords"]:
            dur = nb * spb
            for i, m in enumerate(voicing(ch)):
                s = soft_tone(mtof(m), dur + 0.2, 0.055, a=0.08, r=0.3)
                add(L if i % 2 == 0 else R, t, s)
                add(C, t, 0.4 * s)
            bm = 36 + ch["bass"]
            if bm < 40:
                bm += 12
            hits = [0.0] if nb < 2 else [0.0, nb / 2]
            for h in hits:
                bs = soft_tone(mtof(bm), min(dur - h, 2 * spb) + 0.1, 0.22, harm=(1.0, 0.35, 0.12, 0.05), a=0.008,
                               r=0.12, decay=2.2)
                add(C, t + h * spb, bs)
            t += dur
    # giai điệu dẫn
    if melody and tl["notes"]:
        up = 12 if min(nt["midi"] for nt in tl["notes"]) < 60 else 0  # sáo dẫn cao 1 quãng 8 cho rõ, cả bài cùng dịch
        for nt in tl["notes"]:
            add(C, c0 + nt["beat"] * spb, flute(mtof(nt["midi"] + up), nt["beats"] * spb * 0.93))
    st = np.stack([L + C, R + C], axis=1)
    st = np.tanh(st * 1.1) / np.tanh(1.1)
    st *= 0.89 / (np.abs(st).max() + 1e-9)  # đỉnh −1 dBFS
    return st


def write(st, path):
    pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
    if path.lower().endswith(".wav"):
        with wave.open(path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        return
    fd, tmp = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    write(st, tmp)
    codec = ["-c:a", "aac", "-b:a", "192k"] if path.lower().endswith((".m4a", ".mp4", ".aac")) else ["-b:a", "192k"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp] + codec + [path], check=True)
    os.remove(tmp)


def main():
    ap = argparse.ArgumentParser(description="Nhạc dẫn đeo tai nghe khi thu")
    ap.add_argument("spec")
    ap.add_argument("out")
    ap.add_argument("--no-melody", action="store_true", help="bỏ giai điệu sáo dẫn (khi anh đã thuộc bài)")
    ap.add_argument("--click", default="all", choices=["all", "count", "none"])
    ap.add_argument("--bpm", type=float, help="tập chậm; không dùng khi thu thật")
    ap.add_argument("--transpose", type=int, help="dịch giọng theo nửa cung (vd −5: giọng C → giọng G cho giọng nam trầm)")
    a = ap.parse_args()
    with open(a.spec, encoding="utf-8") as f:
        import json
        spec = json.load(f)
    if a.bpm:
        spec["bpm"] = a.bpm
    if a.transpose is not None:
        spec["transpose"] = a.transpose
    try:
        tl = songlib.build(spec)
    except songlib.SpecError as e:
        print("KIỂM LỜI: LỖI\n" + str(e))
        sys.exit(1)
    st = render(tl, melody=not a.no_melody and bool(tl["notes"]), click=a.click)
    write(st, a.out)
    print(songlib.summary(tl))
    print("Vỗ tay mẫu ở giây %.2f của nhạc dẫn · vào bài ở giây %.2f · nhạc dẫn dài %.1f giây → %s" % (
        tl["clap_sec"], tl["count_sec"], len(st) / SR, a.out))
    if a.bpm:
        print("CHÚ Ý: đang dùng --bpm %g để TẬP. Khi thu thật hãy bỏ --bpm." % a.bpm)


if __name__ == "__main__":
    main()
