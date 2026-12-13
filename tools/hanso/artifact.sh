#!/usr/bin/env bash
# Đóng gói game Hán Sở tranh hùng (hanso/) thành một thư mục phẳng để đăng bản xem thử riêng tư trên claude.ai.
# Không đụng tới trang thật baokhua.com.
#   bash tools/hanso/artifact.sh <thư mục ra>          Three.js chép theo (lib/), giống hệt bản chạy trên baokhua.com
#   CDN=1 bash tools/hanso/artifact.sh <thư mục ra>    Three.js r170 tải từ cdn.jsdelivr.net (đúng tệp npm three@0.170.0,
#                                                      đã so trùng SHA-256 với hotel/lib/three.module.min.js) – dùng khi đăng claude.ai
set -eu
cd "$(dirname "$0")/../.."
OUT="${1:-/tmp/hanso-artifact}"; rm -rf "$OUT"; mkdir -p "$OUT"
cp hanso/*.js "$OUT/"; cp hotel/bk-audio.js "$OUT/"; mkdir -p "$OUT/v"; cp hanso/v/terrain-2k.webp hanso/v/terrain-3k.webp hanso/v/ids-2k.png hanso/v/ids-3k.png hanso/v/height.png "$OUT/v/"
if [ "${CDN:-0}" = 1 ]; then
  T='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'
  sed -e "s#\.\./hotel/lib/three\.module\.min\.js#$T#g" -e 's#\.\./hotel/bk-audio\.js#./bk-audio.js#' -e '/rel="icon" href="\.\.\/favicon\.ico"/d' hanso/index.html > "$OUT/index.html"
  grep -q "\"three\": \"$T\"" "$OUT/index.html" || { echo "Đổi đường dẫn thất bại"; exit 1; }
else
  mkdir -p "$OUT/lib"; cp hotel/lib/three.module.min.js hotel/lib/THREE_LICENSE.txt "$OUT/lib/"
  sed -e 's#\.\./hotel/lib/#./lib/#g' -e 's#\.\./hotel/bk-audio\.js#./bk-audio.js#' -e '/rel="icon" href="\.\.\/favicon\.ico"/d' hanso/index.html > "$OUT/index.html"
  grep -q '"three": "./lib/three.module.min.js"' "$OUT/index.html" || { echo "Đổi đường dẫn thất bại"; exit 1; }
fi
grep -q 'src="./bk-audio.js"' "$OUT/index.html" || { echo "Đổi đường dẫn âm thanh thất bại"; exit 1; }
ls -la "$OUT" "$OUT/v" | sed 's/^/  /'
