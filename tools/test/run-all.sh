#!/usr/bin/env bash
# Chạy bộ kiểm thử chính ở 2 khung điện thoại (360×640, 390×844). Ảnh lưu ở tools/test/out (không commit).
# Dùng: bash tools/test/run-all.sh        (từ thư mục repo; cần Node + Playwright có Chromium)
set -u -o pipefail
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
echo "== Lớp đua top: khuôn nạp giáo trình song ngữ (cờ GEMINI ĐẠT)"; node tools/test/lop-gt.mjs > "$OUT/lop-gt.txt" || ok=0; tail -1 "$OUT/lop-gt.txt"
echo "== Mini-game 消消乐: lõi ghép 3 + bot 20 phòng"; node tools/test/xiao-core.js || ok=0
for sz in "360 640" "390 844"; do set -- $sz; echo "== 消消乐 nối game Khách sạn $1×$2"; node tools/test/xiao.js "$OUT" $1 $2 > "$OUT/xiao-$1.json" || { ok=0; tail -c 600 "$OUT/xiao-$1.json"; }; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Khu trò chơi Suối nóng 温泉电玩城 + Ngâm chill + 消消乐 sôi sục/VIP $1×$2"; node tools/test/arcade.js "$OUT" $1 $2 > "$OUT/arcade-$1.json" || { ok=0; tail -c 600 "$OUT/arcade-$1.json"; }; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Game Khách sạn (phục vụ, tab, sảnh, menu, sự kiện) $1×$2"; node tools/test/hotel-smoke.js "$OUT" $1 $2 > "$OUT/hotel-$1.json" || { ok=0; tail -c 600 "$OUT/hotel-$1.json"; }; done
echo "== Từ điển: 1.000 từ, câu mẫu, tiếng"; node tools/test/tu-dien-data.js || ok=0
for sz in "360 640" "390 844"; do set -- $sz; echo "== Từ điển: tra, viết, học, ôn, nói thử; trong game $1×$2"; node tools/test/tu-dien.js "$OUT" $1 $2 | grep -v "^✓" ; [ ${PIPESTATUS[0]} = 0 ] || ok=0; node tools/test/tu-dien-game.js "$OUT" $1 $2 | grep -v "^✓"; [ ${PIPESTATUS[0]} = 0 ] || ok=0; done
echo "== Ca trực lễ tân: dữ liệu 12 ca"; node tools/test/ca-data.js || ok=0
echo "== Phim Bức thư phòng 203: kịch bản 12 tập"; node tools/test/phim-data.js || ok=0
for sz in "360 640" "390 844"; do set -- $sz; echo "== Một thành phố: 7 cửa, việc bà nhờ, về phố $1×$2"; node tools/test/pho.js "$OUT" $1 $2 | grep -v "^✓"; [ ${PIPESTATUS[0]} -eq 0 ] || ok=0; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Phim Bức thư phòng 203: người mới, xem liền 12 tập, lối vào lẻ $1×$2"; node tools/test/phim.js "$OUT" $1 $2 > "$OUT/phim-$1.json" || { ok=0; tail -c 600 "$OUT/phim-$1.json"; }; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Phim: đúng số tập đang chiếu $1×$2"; node tools/test/phim-chieu.js "$OUT" $1 $2 || ok=0; CHIEU=1 node tools/test/phim.js "$OUT" $1 $2 moi | tail -c 400 || ok=0; done
for sz in "360 640" "390 844"; do set -- $sz; echo "== Ca trực lễ tân $1×$2"; node tools/test/ca.js "$OUT" $1 $2 > "$OUT/ca-$1.json" || { ok=0; tail -c 600 "$OUT/ca-$1.json"; }; done
for sz in "360 640" "390 844" "1440 900"; do set -- $sz; echo "== Trang chủ $1×$2"; node tools/test/trang-chu.js "$OUT" $1 $2 || ok=0; node tools/test/home.js "$OUT" $1 $2 > "$OUT/home-$1.json" || { ok=0; tail -c 600 "$OUT/home-$1.json"; }; done
[ $ok = 1 ] && echo "KẾT QUẢ: ĐẠT" || { echo "KẾT QUẢ: CÓ LỖI"; exit 1; }
