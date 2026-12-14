/* Phần 4: khoa học "vượt thời đại" (thời 4 Cận đại, thời 5 Hiện đại), đội rèn bậc 5–6, quân giới mới, tài nguyên khoáng sản, công trình mới.
   Đây là phần tưởng tượng cho vui ("nếu nghĩ ra sớm hơn thì sao"); chú thích ghi năm thật để học sử. data.js gộp vào TECHS, FORGE, ARMORY. */
export const TECHS_ADD = {
  daibac: { b: 'binh', zh: '大炮', py: 'dàpào', vi: 'Đại bác', era: 4, cost: 260, need: 'huochong', eff: 'Công thành mạnh hơn 30%, mọi binh chủng +8%.', hist: 'Pháo đúc đồng, sắt dùng rộng khắp từ thế kỷ 15–16; nhà Minh mua "Hồng di pháo" của người Bồ, Hà Lan đầu thế kỷ 17.' },
  niaochong: { b: 'binh', zh: '鸟铳', py: 'niǎochòng', vi: 'Súng hỏa mai', era: 4, cost: 240, need: 'huochong', eff: 'Cung nỏ (súng thủ) mạnh hơn 25%.', hist: 'Súng kíp, súng hỏa mai theo người Bồ Đào Nha tới Nhật (1543), Đại Việt, Minh; quân Tây Sơn dùng nhiều.' },
  baothuyen: { b: 'dao', zh: '宝船', py: 'bǎochuán', vi: 'Bảo thuyền', era: 4, cost: 230, need: 'louchuan', eff: 'Vượt eo biển như đi đất liền; buôn bán đường biển +30%.', hist: 'Hạm đội Trịnh Hòa nhà Minh bảy lần xuống Tây Dương (1405–1433), tới tận Đông Phi.' },
  chungdau: { b: 'van', zh: '种痘', py: 'zhòngdòu', vi: 'Chủng đậu', era: 4, cost: 200, need: 'zaozhi', eff: 'Dịch bệnh tàn phá giảm một nửa.', hist: 'Người Trung Hoa chủng đậu mùa bằng vảy đậu (nhân đậu) từ thế kỷ 16; Edward Jenner dùng đậu bò năm 1796.' },
  meitan: { b: 'kim', zh: '煤炭', py: 'méitàn', vi: 'Khai than đá', era: 4, cost: 220, need: 'guangang', eff: 'Đội rèn, công trình rẻ hơn 15%; mỏ than cho thêm vàng.', hist: 'Nhà Tống đã đốt than đá nấu sắt (thế kỷ 11); Anh thế kỷ 18 khai than làm nên Cách mạng công nghiệp.' },
  yunhe: { b: 'thuy', zh: '运河', py: 'yùnhé', vi: 'Đại vận hà', era: 4, cost: 240, need: 'lingqu', eff: 'Lương thực +15%; chở lương khắp nước.', hist: 'Tùy Dạng Đế đào Đại Vận Hà (605–610) nối Hoàng Hà với Trường Giang, dài gần 1.800 km.' },
  yumi: { b: 'nong', zh: '玉米番薯', py: 'yùmǐ fānshǔ', vi: 'Ngô, khoai lang', era: 4, cost: 200, need: 'zhancheng', eff: 'Lương thực +25% (trồng được trên đồi khô).', hist: 'Ngô, khoai từ châu Mỹ theo thuyền buôn vào Trung Hoa, Đại Việt thế kỷ 16; dân số nhà Thanh tăng vọt nhờ cây lương thực mới.' },
  zhengqi: { b: 'kim', zh: '蒸汽机', py: 'zhēngqìjī', vi: 'Máy hơi nước', era: 5, cost: 320, need: 'meitan', eff: 'Vàng +15%, công trình rẻ hơn 20%; mở đường sắt, tàu hơi nước.', hist: 'James Watt cải tiến máy hơi nước (1769–1776) – mở đầu Cách mạng công nghiệp.' },
  tielu: { b: 'dao', zh: '铁路', py: 'tiělù', vi: 'Đường sắt', era: 5, cost: 300, need: 'zhengqi', eff: 'Thành có đường lát đá thành đường sắt: mỗi chặng chỉ 0,3 bước; quân +1 bước trong đất mình.', hist: 'Đường sắt chở khách đầu tiên ở Anh (1825); ở Việt Nam, đường sắt Sài Gòn – Mỹ Tho mở năm 1885.' },
  lunchuan: { b: 'dao', zh: '轮船', py: 'lúnchuán', vi: 'Tàu hơi nước', era: 5, cost: 280, need: 'zhengqi', eff: 'Vượt eo biển chỉ mất nửa bước, không bị trừ sức khi đổ bộ; buôn bán +30%.', hist: 'Tàu Clermont của Robert Fulton chạy trên sông Hudson năm 1807; Nhật Minh Trị lập hải quân hơi nước sau 1868.' },
  dianbao: { b: 'van', zh: '电报', py: 'diànbào', vi: 'Điện báo', era: 5, cost: 260, need: 'zhengqi', eff: 'Quan triều đình và quận thủ làm việc hiệu quả hơn 20%; dân tâm +3.', hist: 'Samuel Morse gửi bức điện đầu tiên năm 1844; đường dây điện báo Sài Gòn – Hà Nội nối năm 1888.' },
  feiji: { b: 'binh', zh: '飞机', py: 'fēijī', vi: 'Máy bay', era: 5, cost: 380, need: 'shiyou', eff: 'Quân +1 bước, vượt sông không bị trừ sức; công thành mạnh thêm 30%, mọi binh chủng +12%.', hist: 'Anh em Wright bay chuyến đầu tiên năm 1903; máy bay ra trận từ Thế chiến I (1914).' },
  jiqiang: { b: 'binh', zh: '机枪', py: 'jīqiāng', vi: 'Súng máy', era: 5, cost: 320, need: 'niaochong', eff: 'Súng thủ mạnh hơn 35%; giữ thành chắc hơn.', hist: 'Súng máy Maxim (1884) bắn hơn 500 viên mỗi phút, làm thay đổi chiến tranh.' },
  huafei: { b: 'nong', zh: '化肥', py: 'huàféi', vi: 'Phân bón hóa học', era: 5, cost: 260, need: 'yumi', eff: 'Lương thực +35%.', hist: 'Fritz Haber và Carl Bosch tổng hợp amoniac (1909–1913) – nuôi được hàng tỉ người.' },
  shiyou: { b: 'kim', zh: '石油', py: 'shíyóu', vi: 'Khai dầu mỏ', era: 5, cost: 300, need: 'zhengqi', eff: 'Mỗi mỏ dầu +40 vàng; cần dầu để chạy máy bay, xe tăng (mỗi mỏ dầu đang khai: quân +5%, tối đa +20%).', hist: 'Giếng dầu khoan đầu tiên ở Baku (1846) và Pennsylvania (1859); người Tứ Xuyên đã khoan giếng muối, khí đốt từ thời Hán.' },
  tanke: { b: 'binh', zh: '坦克', py: 'tǎnkè', vi: 'Xe tăng', era: 5, cost: 360, need: 'jiqiang', eff: 'Kỵ binh thành thiết giáp: mạnh hơn 45%.', hist: 'Xe tăng Mark I của Anh ra trận ở sông Somme năm 1916.' },
  yimiao: { b: 'van', zh: '疫苗', py: 'yìmiáo', vi: 'Vắc-xin', era: 5, cost: 280, need: 'chungdau', eff: 'Dịch bệnh gần như không còn hại (−80%), dân tâm +3.', hist: 'Louis Pasteur làm vắc-xin bệnh dại (1885); Viện Pasteur Sài Gòn (1891), Nha Trang (1895) do Alexandre Yersin lập.' }
};
export const ERA_ADD = ['Cận đại', 'Hiện đại'];
export const FORGE_ADD = [
  { vi: 'Xưởng đúc pháo', zh: '铸炮厂', py: 'zhùpào chǎng', mean: 'xưởng đúc súng đại bác', cost: 820, xuong: 3, need: 'daibac' },
  { vi: 'Nhà máy quân khí', zh: '兵工厂', py: 'bīnggōng chǎng', mean: 'nhà máy làm vũ khí hiện đại', cost: 1100, xuong: 4, need: 'zhengqi' }];
export const ARMORY_ADD = {
  bo: [{ vi: 'Súng trường', zh: '步枪', py: 'bùqiāng', k: .22, fg: 6, need: 'zhengqi', cost: 700, hist: 'Súng trường nạp hậu (như Dreyse 1841, Mauser 1871) – mỗi bộ binh thành một tay súng.' }],
  no: [{ vi: 'Súng máy', zh: '机枪', py: 'jīqiāng', k: .3, fg: 6, need: 'jiqiang', cost: 760, gun: 1, hist: 'Súng máy Maxim (1884), Gatling (1862).' }],
  ky: [{ vi: 'Kỵ binh súng', zh: '龙骑兵', py: 'lóngqíbīng', k: .12, fg: 5, need: 'niaochong', cost: 520, hist: 'Long kỵ binh (dragoon) cưỡi ngựa, xuống ngựa bắn súng – châu Âu thế kỷ 17.' },
    { vi: 'Xe tăng', zh: '坦克', py: 'tǎnkè', k: .35, fg: 6, need: 'tanke', cost: 900, hist: 'Xe tăng Mark I (1916), T-34 (1940).' }],
  cong: [{ vi: 'Hồng di đại pháo', zh: '红夷大炮', py: 'hóngyí dàpào', wall: .25, fg: 5, need: 'daibac', cost: 720, hist: 'Pháo nòng dài kiểu Hà Lan, nhà Minh dùng giữ Ninh Viễn (1626).' }],
  khong: [{ vi: 'Khinh khí cầu', zh: '热气球', py: 'rèqìqiú', k: .05, fg: 5, need: 'zhengqi', cost: 480, hist: 'Anh em Montgolfier bay khinh khí cầu năm 1783; quân Pháp dùng khinh khí cầu do thám năm 1794. Đèn Khổng Minh của Trung Hoa là "khinh khí cầu" nhỏ từ thời Tam Quốc.' },
    { vi: 'Phi đội máy bay', zh: '飞行队', py: 'fēixíng duì', k: .15, wall: .3, fg: 6, need: 'feiji', cost: 1000, hist: 'Máy bay ném bom, máy bay chiến đấu ra đời trong Thế chiến I (1914–1918).' }]
};
export const LINE_ADD = { khong: 'Không quân' };
/* tài nguyên: giá trị vàng/tháng khi có (×2 khi có mỏ), hiệu ứng chiến lược ghi trong luật chơi */
export const RESOURCES = {
  sat: { vi: 'Sắt', zh: '铁', py: 'tiě', ico: '⛏️', g: 6, eff: 'mỗi mỏ sắt: bộ binh +3% (tối đa +12%), đội rèn rẻ hơn 5%' },
  dong: { vi: 'Đồng', zh: '铜', py: 'tóng', ico: '🟠', g: 10, eff: 'đúc tiền, nỏ đồng: cung nỏ +2% mỗi mỏ' },
  thiec: { vi: 'Thiếc', zh: '锡', py: 'xī', ico: '⚪', g: 8, eff: 'pha đồng thau làm vũ khí, trống đồng' },
  than: { vi: 'Than đá', zh: '煤', py: 'méi', ico: '⚫', g: 5, eff: 'có sáng kiến Khai than: mỏ than +20 vàng, công trình rẻ hơn 5% mỗi mỏ' },
  muoi: { vi: 'Muối', zh: '盐', py: 'yán', ico: '🧂', g: 12, eff: 'thu thuế muối' },
  ngua: { vi: 'Ngựa', zh: '马', py: 'mǎ', ico: '🐎', g: 6, eff: 'chiêu kỵ binh ở đây rẻ hơn 20%; mỗi đồng cỏ ngựa: kỵ binh +3% (tối đa +12%)' },
  go: { vi: 'Gỗ quý', zh: '木', py: 'mù', ico: '🪵', g: 6, eff: 'đóng thuyền, xây dựng rẻ hơn' },
  vang: { vi: 'Vàng', zh: '金', py: 'jīn', ico: '🪙', g: 18, eff: 'mỏ vàng giàu' },
  bac: { vi: 'Bạc', zh: '银', py: 'yín', ico: '🥈', g: 15, eff: 'đúc bạc nén' },
  lua: { vi: 'Tơ lụa', zh: '丝', py: 'sī', ico: '🧵', g: 14, eff: 'buôn tơ lụa' },
  tra: { vi: 'Trà', zh: '茶', py: 'chá', ico: '🍵', g: 10, eff: 'đổi trà lấy ngựa' },
  huong: { vi: 'Hương liệu', zh: '香料', py: 'xiāngliào', ico: '🌶️', g: 16, eff: 'hồ tiêu, trầm hương, nhũ hương' },
  ngoc: { vi: 'Ngọc', zh: '玉', py: 'yù', ico: '💎', g: 14, eff: 'ngọc quý, danh vọng' },
  diem: { vi: 'Diêm tiêu', zh: '硝', py: 'xiāo', ico: '🧪', g: 5, eff: 'có cả diêm tiêu và lưu huỳnh: hỏa khí (súng, bom, pháo) mạnh thêm 10%' },
  luuhuynh: { vi: 'Lưu huỳnh', zh: '硫', py: 'liú', ico: '🟡', g: 5, eff: 'làm thuốc súng (cùng diêm tiêu)' },
  dau: { vi: 'Dầu mỏ', zh: '石油', py: 'shíyóu', ico: '🛢️', g: 2, eff: 'có sáng kiến Khai dầu mỏ: mỗi mỏ +40 vàng và chạy máy bay, xe tăng' },
  thu: { vi: 'Lông thú', zh: '毛皮', py: 'máopí', ico: '🦊', g: 12, eff: 'buôn da lông' }
};
export const BUILD_ADD = {
  mo: { vi: 'Khai mỏ', zh: '矿场', py: 'kuàngchǎng', cost: 180, eff: 'tài nguyên của thành cho gấp đôi và mở hiệu ứng chiến lược (sắt, ngựa, dầu…)' },
  cang: { vi: 'Bến cảng', zh: '港口', py: 'gǎngkǒu', cost: 200, eff: 'thành ven biển: +vàng buôn bán, quân đi thuyền qua eo biển không cần Lâu thuyền' },
  nhamay: { vi: 'Nhà máy', zh: '工厂', py: 'gōngchǎng', cost: 400, eff: 'cần Máy hơi nước: +vàng lớn, chiêu binh và công trình rẻ hơn' }
};
