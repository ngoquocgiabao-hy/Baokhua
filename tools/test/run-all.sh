#!/usr/bin/env bash
# Chạy bộ kiểm thử chính ở 2 khung điện thoại (360×640, 390×844). Ảnh lưu ở tools/test/out (không commit).
# Dùng: bash tools/test/run-all.sh        (từ thư mục repo; cần Node + Playwright có Chromium)
set -u
cd "$(dirname "$0")/../.."
OUT=tools/test/out; mkdir -p "$OUT"
if ! curl -s -o /dev/null http://127.0.0.1:8765/game.html; then (python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; fi
ok=1
echo "== Cú pháp JS trong các trang (bắt lỗi làm cả trang không chạy)"; node tools/test/js-syntax.mjs || ok=0
for sz in "360 640" "390 844"; do
  set -- $sz
  echo "== Bản đồ $1×$2";   node tools/test/city.js "$OUT" $1 $2 | tail -c 400; echo
  echo "== Trọn 5 trạm $1×$2"; node tools/test/campaign.js "$OUT" $1 $2 > "$OUT/campaign-$1.json"; python3 -c "import json,sys; d=json.load(open('$OUT/campaign-$1.json')); print('qua', d['cleared'], 'trạm · lỗi', d['errs'], '· gọi ngoài', d['ext']); sys.exit(0 if d['cleared']==5 and not d['errs'] and not d['ext'] else 1)" || ok=0
done
echo "== Đánh thật (HSK0 và HSK4, né đúng lúc)"; node tools/test/fight.js "$OUT" 0 gioi > "$OUT/fight0.json" && node tools/test/fight.js "$OUT" 4 gioi > "$OUT/fight4.json"
python3 -c "import json,sys; r=json.load(open('$OUT/fight0.json'))+json.load(open('$OUT/fight4.json')); [print('  HSK%d'%x['stage'], 'thắng' if x['win'] else 'THUA', 'máu %d/%d'%(x['heroLeft'],x['heroMax']), 'câu %d/%d'%(x['correct'],x['asked']), 'đỡ chữ', x.get('parry'), 'hit', x.get('hitMax'), x['errs']) for x in r]; sys.exit(0 if all(x['win'] and not x['errs'] for x in r) else 1)" || ok=0
echo "== Khung hình/giây + console"; node tools/test/perf.js
echo "== Dáng nhân vật (không xé hình)"; node tools/test/gait.js || ok=0
for sz in "360 640" "390 844"; do set -- $sz; echo "== Phông chữ Việt/Trung $1×$2"; node tools/test/fonts.js $1 $2 | tail -2 || ok=0; done
echo "== Âm thanh chung bk-audio.js (không vỡ tiếng, không sóng gắt, nhạc bật ở 3 trò)"; node tools/test/audio.js "$OUT" > "$OUT/audio.json" || { ok=0; tail -c 600 "$OUT/audio.json"; }
echo "== Mini-game 消消乐: lõi ghép 3 + bot 20 phòng"; node tools/test/xiao-core.js || ok=0
for sz in "360 640" "390 844"; do set -- $sz; echo "== 消消乐 nối game Khách sạn $1×$2"; node tools/test/xiao.js "$OUT" $1 $2 > "$OUT/xiao-$1.json" || { ok=0; tail -c 600 "$OUT/xiao-$1.json"; }; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Khu trò chơi Suối nóng 温泉电玩城 + Ngâm chill + 消消乐 sôi sục/VIP $1×$2"; node tools/test/arcade.js "$OUT" $1 $2 > "$OUT/arcade-$1.json" || { ok=0; tail -c 600 "$OUT/arcade-$1.json"; }; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Game Khách sạn (phục vụ, tab, sảnh, menu, sự kiện) $1×$2"; node tools/test/hotel-smoke.js "$OUT" $1 $2 > "$OUT/hotel-$1.json" || { ok=0; tail -c 600 "$OUT/hotel-$1.json"; }; done
for sz in "360 640" "390 844" "1440 900"; do set -- $sz; echo "== Trang chủ $1×$2"; node tools/test/home.js "$OUT" $1 $2 > "$OUT/home-$1.json" || { ok=0; tail -c 600 "$OUT/home-$1.json"; }; done
echo "== Hán Sở tranh hùng: máy tự chơi (Sở, Hán, Hào kiệt 3 gia thế, Phò tá, nước ngoài Trung Nguyên, mật lệnh) không lỗi luật"; for a in "40 so 7" "40 han 3" "30 so 5 custom:thuong" "30 so 9 custom:nho" "30 so 2 custom:vo" "40 so 5 officer:vo:han" "30 so 9 officer:thuong:te" "30 aulac 6" "30 hungno 4" "20 han 2 hist --cheat"; do node tools/test/hanso-sim.mjs $a > "$OUT/hanso-sim.txt" 2>&1 || { ok=0; tail -5 "$OUT/hanso-sim.txt"; }; done
echo "== Hán Sở phần 3: mở ván lưu bản trước, điều quân, triều đình, quận huyện, tước, đội rèn (bom, súng), công binh, y quán"; node tools/test/hanso-oldsave.mjs "$OUT" > /dev/null && node tools/test/hanso-p3.mjs "$OUT/hanso-old-so.json" "$OUT/hanso-old-off.json" > "$OUT/hanso-p3.txt" 2>&1 || { ok=0; tail -8 "$OUT/hanso-p3.txt"; }
echo "== Hán Sở phần 4: ván cũ lên v4 (toàn châu Á), bốn thời đại, thể chế, khoa học vượt thời đại, tài nguyên, thiên tai"; node tools/test/hanso-p4.mjs "$OUT/hanso-old-so.json" "$OUT/hanso-old-off.json" > "$OUT/hanso-p4.txt" 2>&1 || { ok=0; tail -8 "$OUT/hanso-p4.txt"; }
echo "== Hán Sở phần 5: ván cũ lên v5, tỉnh/bang theo thể chế, xây hàng loạt, hàng chờ làm đường, thống kê, biên niên sử 4 thời đại"; node tools/test/hanso-p5.mjs "$OUT/hanso-old-so.json" "$OUT/hanso-old-off.json" > "$OUT/hanso-p5.txt" 2>&1 || { ok=0; tail -8 "$OUT/hanso-p5.txt"; }
for sz in "360 640" "390 844" "1280 800"; do set -- $sz; echo "== Hán Sở tranh hùng (sa bàn châu Á, hành quân, đấu tướng, các bảng, sáng kiến, mật lệnh, hết tháng, 3 gia thế, phò tá, Âu Lạc, ván cũ, gộp/tách quân, triều đình, sao lưu) $1×$2"; node tools/test/hanso.js "$OUT" $1 $2 > "$OUT/hanso-$1.json" || { ok=0; tail -c 600 "$OUT/hanso-$1.json"; }; done
echo "== Hán Sở: bấm loạn 4 thời đại (nút, bảng, hộp thoại, sa bàn, hết tháng) không lỗi console"; node tools/test/hanso-monkey.js "$OUT" 100 1 > "$OUT/hanso-monkey.json" 2>/dev/null || { ok=0; tail -c 800 "$OUT/hanso-monkey.json"; }
[ $ok = 1 ] && echo "KẾT QUẢ: ĐẠT" || { echo "KẾT QUẢ: CÓ LỖI"; exit 1; }
