#!/usr/bin/env bash
# Đóng gói game Hán Sở tranh hùng (hanso/) thành một thư mục phẳng để đăng bản xem thử riêng tư trên claude.ai
# (đường dẫn ../hotel/lib → lib/, ../hotel/bk-audio.js → bk-audio.js). Không đụng tới trang thật baokhua.com.
# Dùng: bash tools/hanso/artifact.sh <thư mục ra>
set -eu
cd "$(dirname "$0")/../.."
OUT="${1:-/tmp/hanso-artifact}"; rm -rf "$OUT"; mkdir -p "$OUT/lib"
cp hanso/*.js "$OUT/"; cp hotel/lib/three.module.min.js hotel/lib/THREE_LICENSE.txt "$OUT/lib/"; cp hotel/bk-audio.js "$OUT/"
sed -e 's#\.\./hotel/lib/#./lib/#g' -e 's#\.\./hotel/bk-audio\.js#./bk-audio.js#' -e '/rel="icon" href="\.\.\/favicon\.ico"/d' hanso/index.html > "$OUT/index.html"
grep -q '"three": "./lib/three.module.min.js"' "$OUT/index.html" && grep -q 'src="./bk-audio.js"' "$OUT/index.html" || { echo "Đổi đường dẫn thất bại"; exit 1; }
ls -la "$OUT" "$OUT/lib" | sed 's/^/  /'
