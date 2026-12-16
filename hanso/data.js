/* Hán Sở tranh hùng · dữ liệu lịch sử (206 TCN, sau khi Hạng Vũ phân phong 18 nước)
   Mọi chữ Hán đều kèm pinyin có dấu và nghĩa Việt. Số quân tính bằng nghìn người. */

/* ---------- 3 gia thế (+ bình dân cho nhân vật lịch sử) ---------- */
export const FAMILIES = {
  vo: { vi: 'Võ tướng', zh: '武将世家', py: 'wǔjiàng shìjiā', mean: 'dòng dõi võ tướng', col: '#c23a2b',
    pros: ['Quân đánh mạnh hơn 12%', 'Tướng lên cấp nhanh gấp rưỡi', 'Đấu tướng: mỗi đòn mạnh hơn'], cons: ['Ngoại giao kém hơn', 'Dân tâm hồi chậm'],
    uniq: 'Khiêu chiến 挑战 (tiǎozhàn · thách đấu): trận nào cũng được đấu tướng; địch không dám ra thì mất sĩ khí.' },
  nho: { vi: 'Nho gia', zh: '儒家', py: 'rújiā', mean: 'nhà Nho', col: '#2f7d6a',
    pros: ['Ngoại giao dễ thành hơn', 'Dân tâm cao và hồi nhanh', 'Cứ 4 tháng thêm 1 mưu kế'], cons: ['Quân đánh yếu hơn 5%'],
    uniq: 'Du thuyết 游说 (yóushuì · đi thuyết phục): thuyết phục thành địch mở cổng, không cần đánh.' },
  thuong: { vi: 'Thương nhân', zh: '商贾', py: 'shānggǔ', mean: 'nhà buôn', col: '#b8862b',
    pros: ['Thu vàng nhiều hơn 30%', 'Xây chợ rẻ một nửa', 'Mỗi nước giao hảo mở thương lộ, thêm vàng'], cons: ['Sĩ khí quân thấp hơn 5'],
    uniq: 'Mua chuộc 收买 (shōumǎi · bỏ tiền mua lòng): bỏ vàng mua tướng địch quy hàng hoặc mua thành mở cổng.' },
  dan: { vi: 'Áo vải', zh: '布衣', py: 'bùyī', mean: 'dân thường áo vải', col: '#7a6a55',
    pros: ['Thành mới chiếm yên lòng nhanh', 'Tướng trung thành hơn'], cons: [], uniq: '' }
};

/* ---------- các phe ---------- */
export const FACTIONS = [
  { id: 'so', vi: 'Tây Sở', zh: '西楚', py: 'Xī Chǔ', ch: '楚', chPy: 'Chǔ', col: '#cf2a2a', ruler: 'hangvu', cap: 'banhthanh', title: 'Tây Sở Bá Vương', tZh: '西楚霸王', tPy: 'Xī Chǔ Bàwáng', agg: .75, gold: 700, food: 1000, pres: 62, mix: [5, 3, 2] },
  { id: 'han', vi: 'Hán', zh: '汉', py: 'Hàn', ch: '汉', chPy: 'Hàn', col: '#e3a32b', ruler: 'luubang', cap: 'namtrinh', title: 'Hán vương', tZh: '汉王', tPy: 'Hàn wáng', agg: .85, gold: 450, food: 900, pres: 45, mix: [5, 2, 3] },
  { id: 'ung', vi: 'Ung', zh: '雍', py: 'Yōng', ch: '雍', chPy: 'Yōng', col: '#6a4fa0', ruler: 'chuongham', cap: 'phekhau', title: 'Ung vương', tZh: '雍王', tPy: 'Yōng wáng', agg: .45, gold: 350, food: 500, pres: 30, mix: [4, 2, 4] },
  { id: 'tac', vi: 'Tắc', zh: '塞', py: 'Sài', ch: '塞', chPy: 'Sài', col: '#a07ad0', ruler: 'tumahan', cap: 'lichduong', title: 'Tắc vương', tZh: '塞王', tPy: 'Sài wáng', agg: .3, gold: 250, food: 400, pres: 22, mix: [4, 2, 4] },
  { id: 'dich', vi: 'Địch', zh: '翟', py: 'Dí', ch: '翟', chPy: 'Dí', col: '#463b88', ruler: 'dongye', cap: 'caono', title: 'Địch vương', tZh: '翟王', tPy: 'Dí wáng', agg: .3, gold: 180, food: 300, pres: 18, mix: [4, 4, 2] },
  { id: 'nguy', vi: 'Tây Ngụy', zh: '西魏', py: 'Xī Wèi', ch: '魏', chPy: 'Wèi', col: '#2f8f8a', ruler: 'nguybao', cap: 'binhduong', title: 'Tây Ngụy vương', tZh: '西魏王', tPy: 'Xī Wèi wáng', agg: .45, gold: 300, food: 450, pres: 30, mix: [5, 2, 3] },
  { id: 'hanam', vi: 'Hà Nam', zh: '河南', py: 'Hénán', ch: '河', chPy: 'Hé', col: '#a8703a', ruler: 'thanduong', cap: 'lacduong', title: 'Hà Nam vương', tZh: '河南王', tPy: 'Hénán wáng', agg: .25, gold: 260, food: 420, pres: 22, mix: [6, 1, 3] },
  { id: 'hann', vi: 'Hàn', zh: '韩', py: 'Hán', ch: '韩', chPy: 'Hán', col: '#d0709a', ruler: 'hanthanh', cap: 'duongdich', title: 'Hàn vương', tZh: '韩王', tPy: 'Hán wáng', agg: .2, gold: 220, food: 300, pres: 25, mix: [5, 1, 4] },
  { id: 'an', vi: 'Ân', zh: '殷', py: 'Yīn', ch: '殷', chPy: 'Yīn', col: '#8a9a3a', ruler: 'tumangang', cap: 'trieuca', title: 'Ân vương', tZh: '殷王', tPy: 'Yīn wáng', agg: .35, gold: 220, food: 350, pres: 22, mix: [5, 2, 3] },
  { id: 'dai', vi: 'Đại', zh: '代', py: 'Dài', ch: '代', chPy: 'Dài', col: '#6f8fb0', ruler: 'trieuyet', cap: 'dai', title: 'Đại vương', tZh: '代王', tPy: 'Dài wáng', agg: .2, gold: 200, food: 300, pres: 24, mix: [3, 5, 2] },
  { id: 'ts', vi: 'Thường Sơn', zh: '常山', py: 'Chángshān', ch: '常', chPy: 'Cháng', col: '#3f7f5a', ruler: 'truongnhi', cap: 'tuongquoc', title: 'Thường Sơn vương', tZh: '常山王', tPy: 'Chángshān wáng', agg: .3, gold: 320, food: 480, pres: 30, mix: [5, 2, 3] },
  { id: 'tdu', vi: 'Triệu', zh: '赵', py: 'Zhào', ch: '赵', chPy: 'Zhào', col: '#7a3a5f', ruler: 'trandu', cap: 'nambi', title: 'Thành An Quân', tZh: '成安君', tPy: 'Chéng\'ān jūn', agg: .7, gold: 220, food: 260, pres: 28, mix: [5, 3, 2] },
  { id: 'cg', vi: 'Cửu Giang', zh: '九江', py: 'Jiǔjiāng', ch: '九', chPy: 'Jiǔ', col: '#5a68d0', ruler: 'anhbo', cap: 'luc', title: 'Cửu Giang vương', tZh: '九江王', tPy: 'Jiǔjiāng wáng', agg: .5, gold: 300, food: 400, pres: 34, mix: [6, 2, 2] },
  { id: 'hs', vi: 'Hành Sơn', zh: '衡山', py: 'Héngshān', ch: '衡', chPy: 'Héng', col: '#a3862e', ruler: 'ngonhue', cap: 'chau', title: 'Hành Sơn vương', tZh: '衡山王', tPy: 'Héngshān wáng', agg: .2, gold: 240, food: 380, pres: 26, mix: [6, 1, 3] },
  { id: 'lg', vi: 'Lâm Giang', zh: '临江', py: 'Línjiāng', ch: '临', chPy: 'Lín', col: '#3fa38c', ruler: 'congngao', cap: 'gianglang', title: 'Lâm Giang vương', tZh: '临江王', tPy: 'Línjiāng wáng', agg: .3, gold: 230, food: 360, pres: 24, mix: [6, 1, 3] },
  { id: 'ld', vi: 'Liêu Đông', zh: '辽东', py: 'Liáodōng', ch: '辽', chPy: 'Liáo', col: '#8a98b8', ruler: 'hanquang', cap: 'vochung', title: 'Liêu Đông vương', tZh: '辽东王', tPy: 'Liáodōng wáng', agg: .25, gold: 200, food: 300, pres: 20, mix: [3, 5, 2] },
  { id: 'yen', vi: 'Yên', zh: '燕', py: 'Yān', ch: '燕', chPy: 'Yān', col: '#2f5aa0', ruler: 'tangdo', cap: 'ke', title: 'Yên vương', tZh: '燕王', tPy: 'Yān wáng', agg: .5, gold: 300, food: 420, pres: 30, mix: [4, 4, 2] },
  { id: 'gd', vi: 'Giao Đông', zh: '胶东', py: 'Jiāodōng', ch: '胶', chPy: 'Jiāo', col: '#5ab0d8', ruler: 'dienthi', cap: 'tucmac', title: 'Giao Đông vương', tZh: '胶东王', tPy: 'Jiāodōng wáng', agg: .15, gold: 220, food: 330, pres: 22, mix: [5, 2, 3] },
  { id: 'te', vi: 'Tề', zh: '齐', py: 'Qí', ch: '齐', chPy: 'Qí', col: '#2a78c0', ruler: 'diendo', cap: 'lamtruy', title: 'Tề vương', tZh: '齐王', tPy: 'Qí wáng', agg: .4, gold: 380, food: 520, pres: 32, mix: [5, 2, 3] },
  { id: 'tb', vi: 'Tế Bắc', zh: '济北', py: 'Jǐběi', ch: '济', chPy: 'Jǐ', col: '#c9a85c', ruler: 'dienan', cap: 'bacduong', title: 'Tế Bắc vương', tZh: '济北王', tPy: 'Jǐběi wáng', agg: .2, gold: 180, food: 260, pres: 20, mix: [5, 2, 3] },
  /* ---------- ngoài Trung Nguyên (phần 2: châu Á) ---------- */
  { id: 'hungno', rg: 'bac', vi: 'Hung Nô', zh: '匈奴', py: 'Xiōngnú', ch: '匈', chPy: 'Xiōng', col: '#8b6d2f', ruler: 'macdon', cap: 'longthanh', title: 'Thiền Vu', tZh: '单于', tPy: 'Chányú', agg: .9, gold: 400, food: 700, pres: 55, mix: [1, 7, 2], trait: 'kyxa', culture: 'steppe' },
  { id: 'donghu', rg: 'bac', vi: 'Đông Hồ', zh: '东胡', py: 'Dōnghú', ch: '胡', chPy: 'Hú', col: '#5f9e6e', ruler: 'donghuvuong', cap: 'donghu', title: 'Đông Hồ vương', tZh: '东胡王', tPy: 'Dōnghú wáng', agg: .5, gold: 200, food: 300, pres: 30, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe' },
  { id: 'nguyetthi', rg: 'tay', vi: 'Nguyệt Thị', zh: '月氏', py: 'Yuèzhī', ch: '月', chPy: 'Yuè', col: '#c45a3c', ruler: 'nguyetthivuong', cap: 'chieuvu', title: 'Nguyệt Thị vương', tZh: '月氏王', tPy: 'Yuèzhī wáng', agg: .45, gold: 260, food: 350, pres: 32, mix: [3, 5, 2], trait: 'kyxa', culture: 'steppe' },
  { id: 'oton', rg: 'tay', vi: 'Ô Tôn', zh: '乌孙', py: 'Wūsūn', ch: '孙', chPy: 'Sūn', col: '#9a7fc0', ruler: 'conmac', cap: 'xichcoc', title: 'Côn Mạc', tZh: '昆莫', tPy: 'Kūnmò', agg: .35, gold: 200, food: 300, pres: 26, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe' },
  { id: 'laulan', rg: 'tay', vi: 'Lâu Lan', zh: '楼兰', py: 'Lóulán', ch: '楼', chPy: 'Lóu', col: '#c9a04a', ruler: 'laulanvuong', cap: 'laulan', title: 'Lâu Lan vương', tZh: '楼兰王', tPy: 'Lóulán wáng', agg: .15, gold: 220, food: 220, pres: 20, mix: [5, 2, 3], culture: 'oasis' },
  { id: 'khautu', rg: 'tay', vi: 'Khâu Từ', zh: '龟兹', py: 'Qiūcí', ch: '龟', chPy: 'Qiū', col: '#3fa0a0', ruler: 'khautuvuong', cap: 'khautu', title: 'Khâu Từ vương', tZh: '龟兹王', tPy: 'Qiūcí wáng', agg: .25, gold: 260, food: 260, pres: 24, mix: [5, 2, 3], culture: 'oasis' },
  { id: 'vudien', rg: 'tay', vi: 'Vu Điền', zh: '于阗', py: 'Yútián', ch: '阗', chPy: 'Tián', col: '#7fb05a', ruler: 'vudienvuong', cap: 'vudien', title: 'Vu Điền vương', tZh: '于阗王', tPy: 'Yútián wáng', agg: .2, gold: 280, food: 260, pres: 24, mix: [5, 2, 3], culture: 'oasis' },
  { id: 'daiuyen', rg: 'tay', vi: 'Đại Uyển', zh: '大宛', py: 'Dàyuān', ch: '宛', chPy: 'Yuān', col: '#d07a50', ruler: 'daiuyenvuong', cap: 'quyson', title: 'Đại Uyển vương', tZh: '大宛王', tPy: 'Dàyuān wáng', agg: .3, gold: 300, food: 320, pres: 30, mix: [4, 4, 2], trait: 'hanhuyet', culture: 'oasis' },
  { id: 'khangcu', rg: 'tay', vi: 'Khang Cư', zh: '康居', py: 'Kāngjū', ch: '康', chPy: 'Kāng', col: '#8a6a9a', ruler: 'khangcuvuong', cap: 'khangcu', title: 'Khang Cư vương', tZh: '康居王', tPy: 'Kāngjū wáng', agg: .35, gold: 220, food: 280, pres: 24, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe' },
  { id: 'daiha', rg: 'tay', vi: 'Đại Hạ', zh: '大夏', py: 'Dàxià', ch: '夏', chPy: 'Xià', col: '#4a7ad0', ruler: 'daihavuong', cap: 'lamthi', title: 'Đại Hạ vương', tZh: '大夏王', tPy: 'Dàxià wáng', agg: .55, gold: 420, food: 420, pres: 40, mix: [6, 2, 2], trait: 'phalanx', culture: 'greek' },
  { id: 'khuong', rg: 'tang', vi: 'Khương', zh: '羌', py: 'Qiāng', ch: '羌', chPy: 'Qiāng', col: '#a08060', ruler: 'khuonghao', cap: 'thanhhai', title: 'Khương hào', tZh: '羌豪', tPy: 'Qiāng háo', agg: .35, gold: 160, food: 240, pres: 20, mix: [3, 5, 2], culture: 'steppe' },
  { id: 'nhalung', rg: 'tang', vi: 'Nhã Lung', zh: '雅隆', py: 'Yǎlóng', ch: '雅', chPy: 'Yǎ', col: '#b05060', ruler: 'nhalungvuong', cap: 'nhalung', title: 'Nhã Lung vương', tZh: '雅隆王', tPy: 'Yǎlóng wáng', agg: .2, gold: 180, food: 220, pres: 22, mix: [5, 3, 2], culture: 'tibet' },
  { id: 'tuonghung', rg: 'tang', vi: 'Tượng Hùng', zh: '象雄', py: 'Xiàngxióng', ch: '象', chPy: 'Xiàng', col: '#6080a0', ruler: 'tuonghungvuong', cap: 'tuonghung', title: 'Tượng Hùng vương', tZh: '象雄王', tPy: 'Xiàngxióng wáng', agg: .2, gold: 180, food: 200, pres: 22, mix: [5, 3, 2], culture: 'tibet' },
  { id: 'dien', rg: 'tnam', vi: 'Điền', zh: '滇', py: 'Diān', ch: '滇', chPy: 'Diān', col: '#2f9f6f', ruler: 'dienvuong', cap: 'dien', title: 'Điền vương', tZh: '滇王', tPy: 'Diān wáng', agg: .25, gold: 260, food: 300, pres: 26, mix: [6, 1, 3] },
  { id: 'dalang', rg: 'tnam', vi: 'Dạ Lang', zh: '夜郎', py: 'Yèláng', ch: '夜', chPy: 'Yè', col: '#b04a8a', ruler: 'dalanghau', cap: 'dalang', title: 'Dạ Lang hầu', tZh: '夜郎侯', tPy: 'Yèláng hóu', agg: .3, gold: 180, food: 220, pres: 20, mix: [6, 1, 3] },
  { id: 'ailao', rg: 'tnam', vi: 'Ai Lao', zh: '哀牢', py: 'Āiláo', ch: '牢', chPy: 'Láo', col: '#7aa03a', ruler: 'ailaovuong', cap: 'ailao', title: 'Ai Lao vương', tZh: '哀牢王', tPy: 'Āiláo wáng', agg: .2, gold: 180, food: 240, pres: 20, mix: [6, 1, 3], trait: 'tuongbinh' },
  { id: 'namviet', rg: 'nam', vi: 'Nam Việt', zh: '南越', py: 'Nányuè', ch: '越', chPy: 'Yuè', col: '#d4553a', ruler: 'trieuda', cap: 'phiennung', title: 'Nam Việt vương', tZh: '南越王', tPy: 'Nányuè wáng', agg: .55, gold: 420, food: 480, pres: 40, mix: [6, 1, 3], sea: 1 },
  { id: 'manviet', rg: 'nam', vi: 'Mân Việt', zh: '闽越', py: 'Mǐnyuè', ch: '闽', chPy: 'Mǐn', col: '#4a90a0', ruler: 'vochu', cap: 'dongda', title: 'Mân Việt vương', tZh: '闽越王', tPy: 'Mǐnyuè wáng', agg: .3, gold: 220, food: 260, pres: 24, mix: [6, 1, 3], sea: 1 },
  { id: 'dongau', rg: 'nam', vi: 'Đông Âu', zh: '东瓯', py: 'Dōng\'ōu', ch: '瓯', chPy: 'Ōu', col: '#9ab04a', ruler: 'dao', cap: 'dongau', title: 'Đông Âu vương', tZh: '东瓯王', tPy: 'Dōng\'ōu wáng', agg: .2, gold: 180, food: 220, pres: 20, mix: [6, 1, 3], sea: 1 },
  { id: 'aulac', rg: 'nam', vi: 'Âu Lạc', zh: '瓯雒', py: 'Ōuluò', ch: '雒', chPy: 'Luò', col: '#e0b020', ruler: 'anduongvuong', cap: 'coloa', title: 'An Dương Vương', tZh: '安阳王', tPy: 'Ānyáng wáng', agg: .3, gold: 380, food: 520, pres: 40, mix: [5, 0, 5], trait: 'nothan', sea: 1, culture: 'viet' },
  { id: 'cotrieutien', rg: 'dong', vi: 'Cổ Triều Tiên', zh: '古朝鲜', py: 'Gǔ Cháoxiǎn', ch: '朝', chPy: 'Cháo', col: '#3a8fd8', ruler: 'cochuan', cap: 'vuonghiem', title: 'Triều Tiên vương', tZh: '朝鲜王', tPy: 'Cháoxiǎn wáng', agg: .3, gold: 280, food: 320, pres: 28, mix: [5, 2, 3] },
  { id: 'thinquoc', rg: 'dong', vi: 'Thìn Quốc', zh: '辰国', py: 'Chénguó', ch: '辰', chPy: 'Chén', col: '#d07090', ruler: 'thinvuong', cap: 'mahan', title: 'Thìn vương', tZh: '辰王', tPy: 'Chén wáng', agg: .2, gold: 200, food: 260, pres: 22, mix: [6, 1, 3], sea: 1 },
  { id: 'phudu', rg: 'dong', vi: 'Phù Dư', zh: '夫余', py: 'Fūyú', ch: '余', chPy: 'Yú', col: '#a0a040', ruler: 'dongminh', cap: 'phudu', title: 'Phù Dư vương', tZh: '夫余王', tPy: 'Fūyú wáng', agg: .3, gold: 200, food: 260, pres: 22, mix: [3, 5, 2], culture: 'steppe' },
  { id: 'nuy', rg: 'oa', vi: 'Nụy', zh: '倭', py: 'Wō', ch: '倭', chPy: 'Wō', col: '#e06050', ruler: 'noquocvuong', cap: 'noquoc', title: 'Nô quốc vương', tZh: '奴国王', tPy: 'Nú guó wáng', agg: .25, gold: 180, food: 220, pres: 18, mix: [6, 0, 4], sea: 1, culture: 'wa' },
  { id: 'xuatvan', rg: 'oa', vi: 'Xuất Vân', zh: '出云', py: 'Chūyún', ch: '云', chPy: 'Yún', col: '#5aa0d0', ruler: 'daiquocchu', cap: 'xuatvan', title: 'Đại Quốc Chủ', tZh: '大国主', tPy: 'Dàguózhǔ', agg: .25, gold: 200, food: 240, pres: 20, mix: [6, 0, 4], sea: 1, culture: 'wa' },
  { id: 'daihoa', rg: 'oa', vi: 'Đại Hòa', zh: '大和', py: 'Dàhé', ch: '和', chPy: 'Hé', col: '#a05ac0', ruler: 'daihoathulinh', cap: 'daihoa', title: 'Đại Hòa thủ lĩnh', tZh: '大和首领', tPy: 'Dàhé shǒulǐng', agg: .3, gold: 220, food: 260, pres: 22, mix: [6, 0, 4], sea: 1, culture: 'wa' },
  { id: 'khongtuoc', rg: 'an', vi: 'Khổng Tước', zh: '孔雀', py: 'Kǒngquè', ch: '孔', chPy: 'Kǒng', col: '#e08a1a', ruler: 'khongtuocvuong', cap: 'hoathi', title: 'Khổng Tước vương', tZh: '孔雀王', tPy: 'Kǒngquè wáng', agg: .3, gold: 700, food: 900, pres: 50, mix: [6, 2, 2], trait: 'tuongbinh', culture: 'india' },
  { id: 'andala', rg: 'an', vi: 'An Đạt La', zh: '案达罗', py: 'Àndáluó', ch: '达', chPy: 'Dá', col: '#3a9a5a', ruler: 'andalavuong', cap: 'andala', title: 'An Đạt La vương', tZh: '案达罗王', tPy: 'Àndáluó wáng', agg: .35, gold: 260, food: 360, pres: 26, mix: [6, 1, 3], trait: 'tuongbinh', culture: 'india' },
  { id: 'neu', vi: 'Hào cường', zh: '豪强', py: 'háoqiáng', ch: '豪', chPy: 'háo', col: '#8d8676', ruler: null, cap: null, title: 'hào kiệt địa phương', tZh: '', tPy: '', agg: 0, gold: 0, food: 0, pres: 10, mix: [7, 1, 2], neutral: true }
];

/* ---------- 59 thành (vùng) ---------- */
export const PROVS = [
  { id: 'phekhau', vi: 'Phế Khâu', zh: '废丘', py: 'Fèiqiū', lon: 108.2, lat: 34.3, o: 'ung', lvl: 4, wall: 2, note: 'Kinh đô Ung vương Chương Hàm, sát Hàm Dương cũ của nhà Tần – đất Quan Trung màu mỡ.' },
  { id: 'tranthuong', vi: 'Trần Thương', zh: '陈仓', py: 'Chéncāng', lon: 107.1, lat: 34.4, o: 'ung', lvl: 2, wall: 1, spec: 'pass', note: 'Cửa ngõ từ Hán Trung vào Quan Trung. Năm 206 TCN quân Hán "ám độ Trần Thương" qua lối này.' },
  { id: 'lungtay', vi: 'Lũng Tây', zh: '陇西', py: 'Lǒngxī', lon: 104.6, lat: 35.25, o: 'ung', lvl: 2, wall: 1, spec: 'horse', note: 'Đất biên ải phía tây, nuôi nhiều ngựa tốt.' },
  { id: 'bacdia', vi: 'Bắc Địa', zh: '北地', py: 'Běidì', lon: 106.7, lat: 36.1, o: 'ung', lvl: 1, wall: 1, spec: 'horse', note: 'Cao nguyên hoàng thổ, giáp đất Nhung Địch.' },
  { id: 'lichduong', vi: 'Lịch Dương', zh: '栎阳', py: 'Yuèyáng', lon: 109.35, lat: 34.75, o: 'tac', lvl: 4, wall: 2, note: 'Kinh đô Tắc vương Tư Mã Hân, phía đông Hàm Dương.' },
  { id: 'hamcoc', vi: 'Hàm Cốc quan', zh: '函谷关', py: 'Hángǔ Guān', lon: 110.75, lat: 34.5, o: 'tac', lvl: 1, wall: 3, spec: 'pass', note: 'Cửa ải hiểm yếu nối Quan Trung với Trung Nguyên: "một người giữ ải, vạn người khó qua".' },
  { id: 'vuquan', vi: 'Vũ Quan', zh: '武关', py: 'Wǔ Guān', lon: 110.6, lat: 33.6, o: 'tac', lvl: 1, wall: 3, spec: 'pass', note: 'Cửa ải phía nam Quan Trung. Năm 207 TCN Lưu Bang vào Quan Trung qua đây.' },
  { id: 'caono', vi: 'Cao Nô', zh: '高奴', py: 'Gāonú', lon: 109.5, lat: 36.6, o: 'dich', lvl: 2, wall: 1, note: 'Kinh đô Địch vương Đổng Ế. Sách Hán thư chép ở đây có "nước cháy được" – dầu mỏ.' },
  { id: 'thuongquan', vi: 'Thượng Quận', zh: '上郡', py: 'Shàngjùn', lon: 109.8, lat: 37.95, o: 'dich', lvl: 1, wall: 2, spec: 'horse', note: 'Giáp Trường Thành, nơi Mông Điềm từng đóng quân giữ biên.' },
  { id: 'namtrinh', vi: 'Nam Trịnh', zh: '南郑', py: 'Nánzhèng', lon: 107.0, lat: 33.1, o: 'han', lvl: 3, wall: 2, note: 'Kinh đô Hán vương Lưu Bang ở Hán Trung. Vào đây Lưu Bang cho đốt sạn đạo để Bá Vương yên lòng.' },
  { id: 'thanhdo', vi: 'Thành Đô', zh: '成都', py: 'Chéngdū', lon: 104.1, lat: 30.7, o: 'han', lvl: 4, wall: 2, spec: 'granary', note: 'Đất Thục giàu có nhờ đập Đô Giang Yển, kho lương của Hán.' },
  { id: 'giangchau', vi: 'Giang Châu', zh: '江州', py: 'Jiāngzhōu', lon: 106.5, lat: 29.6, o: 'han', lvl: 2, wall: 1, note: 'Trị sở quận Ba (Trùng Khánh ngày nay).' },
  { id: 'langtrung', vi: 'Lãng Trung', zh: '阆中', py: 'Lángzhōng', lon: 105.95, lat: 31.6, o: 'han', lvl: 2, wall: 1, note: 'Bên sông Gia Lăng, nối Thục với Hán Trung.' },
  { id: 'taythanh', vi: 'Tây Thành', zh: '西城', py: 'Xīchéng', lon: 109.0, lat: 32.7, o: 'han', lvl: 1, wall: 1, note: 'Phía đông Hán Trung, ven sông Hán.' },
  { id: 'binhduong', vi: 'Bình Dương', zh: '平阳', py: 'Píngyáng', lon: 111.55, lat: 36.3, o: 'nguy', lvl: 3, wall: 2, note: 'Kinh đô Tây Ngụy vương Ngụy Báo, bên sông Phần.' },
  { id: 'anap', vi: 'An Ấp', zh: '安邑', py: 'Ānyì', lon: 111.25, lat: 35.35, o: 'nguy', lvl: 3, wall: 2, spec: 'salt', note: 'Có hồ muối Giải Trì – nguồn lợi muối lớn của phương bắc.' },
  { id: 'tanduong', vi: 'Tấn Dương', zh: '晋阳', py: 'Jìnyáng', lon: 112.5, lat: 37.85, o: 'nguy', lvl: 2, wall: 2, note: 'Trị sở quận Thái Nguyên.' },
  { id: 'thuongdang', vi: 'Thượng Đảng', zh: '上党', py: 'Shàngdǎng', lon: 113.0, lat: 36.2, o: 'nguy', lvl: 2, wall: 2, spec: 'pass', note: 'Cao nguyên hiểm trở trên dãy Thái Hành.' },
  { id: 'lacduong', vi: 'Lạc Dương', zh: '洛阳', py: 'Luòyáng', lon: 112.4, lat: 34.65, o: 'hanam', lvl: 4, wall: 2, note: 'Kinh đô Hà Nam vương Thân Dương, đô thị cổ của nhà Chu.' },
  { id: 'huynhduong', vi: 'Huỳnh Dương', zh: '荥阳', py: 'Xíngyáng', lon: 113.45, lat: 34.85, o: 'hanam', lvl: 3, wall: 3, spec: 'granary', note: 'Có kho Ngao Thương – kho lương lớn nhất thiên hạ. Về sau Hán và Sở giằng co ở đây suốt hai năm.' },
  { id: 'duongdich', vi: 'Dương Địch', zh: '阳翟', py: 'Yángdí', lon: 113.45, lat: 33.95, o: 'hann', lvl: 3, wall: 2, note: 'Kinh đô nước Hàn. Lã Bất Vi xưa là "đại thương nhân đất Dương Địch".' },
  { id: 'uyen', vi: 'Uyển', zh: '宛', py: 'Wǎn', lon: 112.55, lat: 33.0, o: 'neu', lvl: 3, wall: 2, note: 'Trị sở quận Nam Dương, giỏi nghề luyện sắt. Hào kiệt Vương Lăng tụ vài nghìn người giữ đất này.' },
  { id: 'banhthanh', vi: 'Bành Thành', zh: '彭城', py: 'Péngchéng', lon: 117.2, lat: 34.25, o: 'so', lvl: 5, wall: 3, note: 'Kinh đô Tây Sở Bá Vương. Hạng Vũ bỏ Quan Trung, về đây "áo gấm về làng".' },
  { id: 'habi', vi: 'Hạ Bì', zh: '下邳', py: 'Xiàpī', lon: 118.15, lat: 33.75, o: 'so', lvl: 3, wall: 2, note: 'Gần Hạ Tương – quê của Hạng Vũ.' },
  { id: 'dam', vi: 'Đàm', zh: '郯', py: 'Tán', lon: 118.7, lat: 34.9, o: 'so', lvl: 2, wall: 1, note: 'Trị sở quận Đông Hải.' },
  { id: 'khucphu', vi: 'Khúc Phụ', zh: '曲阜', py: 'Qūfù', lon: 117.0, lat: 35.6, o: 'so', lvl: 3, wall: 2, spec: 'school', note: 'Đất Lỗ, quê Khổng Tử, trung tâm Nho học. Hạng Vũ từng được phong là Lỗ công.' },
  { id: 'dinhdao', vi: 'Định Đào', zh: '定陶', py: 'Dìngtáo', lon: 115.75, lat: 35.2, o: 'so', lvl: 4, wall: 2, spec: 'market', note: 'Chợ lớn nhất thiên hạ, đất của Đào Chu Công Phạm Lãi – ông tổ nghề buôn.' },
  { id: 'dailuong', vi: 'Đại Lương', zh: '大梁', py: 'Dàliáng', lon: 114.6, lat: 34.7, o: 'so', lvl: 3, wall: 2, note: 'Kinh đô cũ của nước Ngụy (Khai Phong ngày nay), đầu kênh Hồng Câu.' },
  { id: 'tran', vi: 'Trần', zh: '陈', py: 'Chén', lon: 114.9, lat: 33.7, o: 'so', lvl: 3, wall: 2, note: 'Nơi Trần Thắng xưng vương năm 209 TCN, mở đầu cuộc nổi dậy diệt Tần.' },
  { id: 'ngo', vi: 'Ngô', zh: '吴', py: 'Wú', lon: 120.6, lat: 31.3, o: 'so', lvl: 3, wall: 2, spec: 'jiangdong', note: 'Đất Giang Đông, nơi Hạng Vũ cùng 8.000 con em khởi binh năm 209 TCN.' },
  { id: 'coike', vi: 'Cối Kê', zh: '会稽', py: 'Kuàijī', lon: 120.6, lat: 30.0, o: 'so', lvl: 2, wall: 1, note: 'Núi Cối Kê, đất Việt cũ.' },
  { id: 'quanglang', vi: 'Quảng Lăng', zh: '广陵', py: 'Guǎnglíng', lon: 119.45, lat: 32.4, o: 'so', lvl: 2, wall: 1, note: 'Bến vượt Trường Giang (Dương Châu ngày nay).' },
  { id: 'bocduong', vi: 'Bộc Dương', zh: '濮阳', py: 'Púyáng', lon: 115.3, lat: 36.0, o: 'so', lvl: 2, wall: 2, note: 'Trị sở quận Đông, bên Hoàng Hà.' },
  { id: 'luc', vi: 'Lục', zh: '六', py: 'Lù', lon: 116.3, lat: 31.55, o: 'cg', lvl: 2, wall: 2, note: 'Kinh đô Cửu Giang vương Anh Bố.' },
  { id: 'thoxuan', vi: 'Thọ Xuân', zh: '寿春', py: 'Shòuchūn', lon: 116.8, lat: 32.6, o: 'cg', lvl: 3, wall: 2, note: 'Kinh đô cuối cùng của nước Sở cũ, bên sông Hoài.' },
  { id: 'chau', vi: 'Châu', zh: '邾', py: 'Zhū', lon: 114.9, lat: 30.5, o: 'hs', lvl: 2, wall: 1, note: 'Kinh đô Hành Sơn vương Ngô Nhuế.' },
  { id: 'baduong', vi: 'Bà Dương', zh: '番阳', py: 'Póyáng', lon: 116.75, lat: 29.0, o: 'hs', lvl: 2, wall: 1, note: 'Đất gốc của Ngô Nhuế, ông từng làm huyện lệnh ở đây và được dân mến.' },
  { id: 'truongsa', vi: 'Trường Sa', zh: '长沙', py: 'Chángshā', lon: 113.0, lat: 28.2, o: 'hs', lvl: 2, wall: 1, note: 'Bên sông Tương, phía nam hồ Động Đình.' },
  { id: 'gianglang', vi: 'Giang Lăng', zh: '江陵', py: 'Jiānglíng', lon: 112.2, lat: 30.35, o: 'lg', lvl: 3, wall: 2, note: 'Kinh đô Lâm Giang vương Cộng Ngao, gần Dĩnh đô cũ của nước Sở.' },
  { id: 'kiemtrung', vi: 'Kiềm Trung', zh: '黔中', py: 'Qiánzhōng', lon: 111.6, lat: 29.0, o: 'lg', lvl: 1, wall: 1, note: 'Núi rừng phía tây Động Đình.' },
  { id: 'trieuca', vi: 'Triều Ca', zh: '朝歌', py: 'Zhāogē', lon: 114.2, lat: 35.6, o: 'an', lvl: 3, wall: 2, note: 'Kinh đô Ân vương Tư Mã Ngang, đô cũ của nhà Thương.' },
  { id: 'tuongquoc', vi: 'Tương Quốc', zh: '襄国', py: 'Xiāngguó', lon: 114.75, lat: 37.35, o: 'ts', lvl: 3, wall: 2, note: 'Kinh đô Thường Sơn vương Trương Nhĩ.' },
  { id: 'hamdan', vi: 'Hàm Đan', zh: '邯郸', py: 'Hándān', lon: 114.45, lat: 36.5, o: 'ts', lvl: 4, wall: 2, spec: 'market', note: 'Kinh đô cũ của nước Triệu, đô thị buôn bán lớn phương bắc.' },
  { id: 'dongvien', vi: 'Đông Viên', zh: '东垣', py: 'Dōngyuán', lon: 114.45, lat: 38.25, o: 'ts', lvl: 2, wall: 2, note: 'Trị sở quận Thường Sơn, gần cửa ải Tỉnh Hình.' },
  { id: 'culoc', vi: 'Cự Lộc', zh: '巨鹿', py: 'Jùlù', lon: 115.8, lat: 37.6, o: 'ts', lvl: 2, wall: 2, note: 'Năm 207 TCN Hạng Vũ "phá phủ trầm chu", đại phá quân Tần ở đây.' },
  { id: 'dai', vi: 'Đại', zh: '代', py: 'Dài', lon: 114.6, lat: 39.85, o: 'dai', lvl: 2, wall: 2, spec: 'horse', note: 'Kinh đô Đại vương Triệu Yết, đất ngựa biên thùy.' },
  { id: 'nhanmon', vi: 'Nhạn Môn', zh: '雁门', py: 'Yànmén', lon: 112.6, lat: 39.6, o: 'dai', lvl: 1, wall: 2, spec: 'horse', note: 'Ải Nhạn Môn trên Trường Thành.' },
  { id: 'vantrung', vi: 'Vân Trung', zh: '云中', py: 'Yúnzhōng', lon: 111.4, lat: 40.7, o: 'dai', lvl: 1, wall: 1, spec: 'horse', note: 'Trong khúc uốn của Hoàng Hà, sát thảo nguyên Hung Nô.' },
  { id: 'ke', vi: 'Kế', zh: '蓟', py: 'Jì', lon: 116.4, lat: 39.9, o: 'yen', lvl: 3, wall: 2, note: 'Kinh đô Yên vương Tang Đồ (Bắc Kinh ngày nay).' },
  { id: 'dich', vi: 'Dịch', zh: '易', py: 'Yì', lon: 115.4, lat: 39.0, o: 'yen', lvl: 2, wall: 2, note: 'Bên sông Dịch, nơi Kinh Kha từ biệt thái tử Đan.' },
  { id: 'vochung', vi: 'Vô Chung', zh: '无终', py: 'Wúzhōng', lon: 117.8, lat: 40.1, o: 'ld', lvl: 2, wall: 1, note: 'Kinh đô Liêu Đông vương Hàn Quảng.' },
  { id: 'lieutay', vi: 'Liêu Tây', zh: '辽西', py: 'Liáoxī', lon: 120.0, lat: 40.9, o: 'ld', lvl: 1, wall: 1, spec: 'horse', note: 'Hành lang ven biển Bột Hải.' },
  { id: 'tuongbinh', vi: 'Tương Bình', zh: '襄平', py: 'Xiāngpíng', lon: 122.9, lat: 41.25, o: 'ld', lvl: 2, wall: 2, note: 'Trị sở quận Liêu Đông, cực đông bắc.' },
  { id: 'lamtruy', vi: 'Lâm Truy', zh: '临淄', py: 'Línzī', lon: 118.3, lat: 36.85, o: 'te', lvl: 5, wall: 3, spec: 'market', note: 'Kinh đô Tề, đô thị đông dân bậc nhất thiên hạ thời bấy giờ.' },
  { id: 'tucmac', vi: 'Tức Mặc', zh: '即墨', py: 'Jímò', lon: 120.45, lat: 36.4, o: 'gd', lvl: 3, wall: 2, note: 'Kinh đô Giao Đông vương Điền Thị.' },
  { id: 'langnha', vi: 'Lang Nha', zh: '琅琊', py: 'Lángyá', lon: 119.6, lat: 35.65, o: 'gd', lvl: 2, wall: 1, note: 'Đài Lang Nha bên biển, nơi Tần Thủy Hoàng dựng bia.' },
  { id: 'donglai', vi: 'Đông Lai', zh: '东莱', py: 'Dōnglái', lon: 120.6, lat: 37.45, o: 'gd', lvl: 1, wall: 1, note: 'Mũi đất cực đông, nhìn ra biển Bột Hải.' },
  { id: 'bacduong', vi: 'Bác Dương', zh: '博阳', py: 'Bóyáng', lon: 116.9, lat: 36.65, o: 'tb', lvl: 2, wall: 2, note: 'Kinh đô Tế Bắc vương Điền An, dưới chân Thái Sơn.' },
  { id: 'nambi', vi: 'Nam Bì', zh: '南皮', py: 'Nánpí', lon: 116.6, lat: 38.15, o: 'tdu', lvl: 2, wall: 1, note: 'Ba huyện phong cho Trần Dư – ông bất mãn vì không được làm vương.' },
  /* ---------- ngoài Trung Nguyên (phần 2: châu Á). w = trọng số vùng, r = bán kính tối đa (đơn vị bản đồ) ---------- */
  { id: 'longthanh', vi: 'Long Thành', zh: '龙城', py: 'Lóngchéng', lon: 102.8, lat: 47.2, o: 'hungno', lvl: 3, wall: 1, w: 2.6, r: 62, spec: 'horse', note: 'Nơi Thiền Vu Hung Nô tế trời, các bộ lạc hội họp mỗi năm.' },
  { id: 'macbac', vi: 'Mạc Bắc', zh: '漠北', py: 'Mòběi', lon: 111.0, lat: 46.0, o: 'hungno', lvl: 2, wall: 0, w: 2.4, r: 58, spec: 'horse', note: 'Thảo nguyên phía bắc sa mạc Gobi.' },
  { id: 'dauman', vi: 'Đầu Mạn thành', zh: '头曼城', py: 'Tóumànchéng', lon: 108.8, lat: 41.7, o: 'hungno', lvl: 2, wall: 1, w: 1.6, r: 40, spec: 'horse', note: 'Thành của Thiền Vu Đầu Mạn – cha Mặc Đốn – dưới chân núi Âm Sơn.' },
  { id: 'hasao', vi: 'Hà Sáo', zh: '河套', py: 'Hétào', lon: 108.3, lat: 39.5, o: 'hungno', lvl: 1, wall: 0, w: 1.25, r: 30, spec: 'horse', note: 'Đất trong khúc uốn Hoàng Hà. Mông Điềm từng đuổi Hung Nô khỏi đây; nhà Tần mất, Hung Nô quay lại.' },
  { id: 'huuhien', vi: 'Hữu Hiền vương đình', zh: '右贤王庭', py: 'Yòuxián wángtíng', lon: 95.5, lat: 45.8, o: 'hungno', lvl: 1, wall: 0, w: 2.8, r: 66, spec: 'horse', note: 'Đất cánh tây của Hung Nô, giáp dãy A Nhĩ Thái (Altai).' },
  { id: 'tahien', vi: 'Tả Hiền vương đình', zh: '左贤王庭', py: 'Zuǒxián wángtíng', lon: 115.0, lat: 48.6, o: 'hungno', lvl: 1, wall: 0, w: 2.2, r: 55, spec: 'horse', note: 'Đất cánh đông của Hung Nô, bên sông Khắc Lỗ Luân.' },
  { id: 'donghu', vi: 'Đông Hồ', zh: '东胡', py: 'Dōnghú', lon: 119.0, lat: 45.0, o: 'donghu', lvl: 2, wall: 0, w: 2.1, r: 55, spec: 'horse', note: 'Liên minh bộ lạc phía đông thảo nguyên; về sau tan thành Ô Hoàn và Tiên Ty.' },
  { id: 'ohoan', vi: 'Ô Hoàn sơn', zh: '乌桓山', py: 'Wūhuán Shān', lon: 121.4, lat: 42.9, o: 'donghu', lvl: 1, wall: 0, w: 1.5, r: 36, spec: 'horse', note: 'Núi Ô Hoàn, đất của một nhánh Đông Hồ.' },
  { id: 'dinhlinh', vi: 'Đinh Linh', zh: '丁零', py: 'Dīnglíng', lon: 101.2, lat: 51.6, o: 'neu', lvl: 1, wall: 0, w: 2.3, r: 60, spec: 'horse', note: 'Bộ tộc vùng hồ Baikal, sau bị Hung Nô thu phục.' },
  { id: 'chieuvu', vi: 'Chiêu Vũ', zh: '昭武', py: 'Zhāowǔ', lon: 100.4, lat: 39.0, o: 'nguyetthi', lvl: 3, wall: 1, w: 1.5, r: 40, spec: 'horse', note: 'Thành chính của Nguyệt Thị ở hành lang Hà Tây.' },
  { id: 'donhoang', vi: 'Đôn Hoàng', zh: '敦煌', py: 'Dūnhuáng', lon: 94.7, lat: 40.1, o: 'nguyetthi', lvl: 2, wall: 1, w: 1.8, r: 46, note: 'Cửa ngõ ra Tây Vực, gần Ngọc Môn quan.' },
  { id: 'huudo', vi: 'Hưu Đồ', zh: '休屠', py: 'Xiūtú', lon: 102.6, lat: 38.0, o: 'nguyetthi', lvl: 2, wall: 0, w: 1.35, r: 34, spec: 'horse', note: 'Đồng cỏ phía đông hành lang Hà Tây (Vũ Uy ngày nay).' },
  { id: 'yle', vi: 'Y Lê', zh: '伊犁', py: 'Yīlí', lon: 81.6, lat: 43.9, o: 'oton', lvl: 2, wall: 0, w: 2.0, r: 50, spec: 'horse', note: 'Thung lũng sông Y Lê, đồng cỏ tốt nhất Tây Vực.' },
  { id: 'xichcoc', vi: 'Xích Cốc', zh: '赤谷', py: 'Chìgǔ', lon: 77.8, lat: 42.3, o: 'oton', lvl: 2, wall: 1, w: 1.5, r: 38, spec: 'horse', note: 'Bên hồ Nhiệt Hải (Issyk-Kul); thời Hán là kinh đô của Ô Tôn.' },
  { id: 'laulan', vi: 'Lâu Lan', zh: '楼兰', py: 'Lóulán', lon: 89.9, lat: 40.5, o: 'laulan', lvl: 2, wall: 1, w: 1.25, r: 32, note: 'Thành ốc đảo bên hồ La Bố Bạc (Lop Nur), trạm đầu Con đường tơ lụa.' },
  { id: 'xasu', vi: 'Xa Sư', zh: '车师', py: 'Jūshī', lon: 89.2, lat: 42.95, o: 'laulan', lvl: 2, wall: 1, w: 1.25, r: 32, note: 'Ốc đảo Thổ Lỗ Phồn (Turpan), cửa ngõ lên thảo nguyên phía bắc.' },
  { id: 'khautu', vi: 'Khâu Từ', zh: '龟兹', py: 'Qiūcí', lon: 82.9, lat: 41.7, o: 'khautu', lvl: 3, wall: 2, w: 1.3, r: 32, spec: 'market', note: 'Vương quốc ốc đảo giàu có, nổi tiếng âm nhạc.' },
  { id: 'yenky', vi: 'Yên Kỳ', zh: '焉耆', py: 'Yānqí', lon: 86.6, lat: 42.0, o: 'khautu', lvl: 2, wall: 1, w: 1.2, r: 30, note: 'Ốc đảo bên hồ Bác Tư Đằng (Bosten).' },
  { id: 'vudien', vi: 'Vu Điền', zh: '于阗', py: 'Yútián', lon: 79.9, lat: 37.1, o: 'vudien', lvl: 3, wall: 2, w: 1.3, r: 34, spec: 'market', note: 'Đất ngọc Hòa Điền (Khotan) phía nam sa mạc Taklamakan.' },
  { id: 'soluc', vi: 'Sơ Lặc', zh: '疏勒', py: 'Shūlè', lon: 76.0, lat: 39.5, o: 'vudien', lvl: 2, wall: 1, w: 1.3, r: 34, note: 'Ốc đảo Kashgar, ngã ba đường sang Đại Uyển và Thân Độc.' },
  { id: 'quyson', vi: 'Quý Sơn', zh: '贵山', py: 'Guìshān', lon: 71.6, lat: 40.6, o: 'daiuyen', lvl: 3, wall: 2, w: 1.5, r: 38, spec: 'horse', note: 'Kinh đô Đại Uyển (thung lũng Ferghana), xứ ngựa "hãn huyết" – ngựa mồ hôi như máu.' },
  { id: 'khangcu', vi: 'Khang Cư', zh: '康居', py: 'Kāngjū', lon: 68.6, lat: 42.4, o: 'khangcu', lvl: 2, wall: 0, w: 2.0, r: 50, spec: 'horse', note: 'Đất du mục bên sông Dược Sát (Syr Darya).' },
  { id: 'lamthi', vi: 'Lam Thị thành', zh: '蓝市城', py: 'Lánshì chéng', lon: 67.0, lat: 36.75, o: 'daiha', lvl: 4, wall: 3, w: 1.8, r: 46, note: 'Kinh đô Đại Hạ – vương quốc Hy Lạp ở Bactria (Balkh, Afghanistan ngày nay).' },
  { id: 'thanhhai', vi: 'Thanh Hải', zh: '青海', py: 'Qīnghǎi', lon: 100.2, lat: 36.4, o: 'khuong', lvl: 1, wall: 0, w: 1.9, r: 46, spec: 'horse', note: 'Vùng hồ Thanh Hải (thời Hán gọi là Tây Hải), đất du mục của người Khương.' },
  { id: 'nhalung', vi: 'Nhã Lung', zh: '雅隆', py: 'Yǎlóng', lon: 91.8, lat: 29.3, o: 'nhalung', lvl: 2, wall: 1, w: 2.1, r: 55, note: 'Thung lũng Yarlung, nơi khởi nguồn các vương triều Tây Tạng.' },
  { id: 'tuonghung', vi: 'Tượng Hùng', zh: '象雄', py: 'Xiàngxióng', lon: 81.0, lat: 31.3, o: 'tuonghung', lvl: 2, wall: 1, w: 2.3, r: 60, note: 'Vương quốc cổ ở miền tây Tây Tạng, quanh núi Kailash.' },
  { id: 'dien', vi: 'Điền', zh: '滇', py: 'Diān', lon: 102.7, lat: 24.9, o: 'dien', lvl: 3, wall: 2, w: 1.35, r: 34, note: 'Vương quốc bên hồ Điền Trì, giỏi đúc đồng; dựng nước là tướng Sở Trang Kiểu.' },
  { id: 'dalang', vi: 'Dạ Lang', zh: '夜郎', py: 'Yèláng', lon: 105.4, lat: 26.3, o: 'dalang', lvl: 2, wall: 1, w: 1.35, r: 34, note: 'Nước nhỏ ở Quý Châu mà tự cho là lớn – gốc thành ngữ "Dạ Lang tự đại".' },
  { id: 'ailao', vi: 'Ai Lao', zh: '哀牢', py: 'Āiláo', lon: 99.2, lat: 25.1, o: 'ailao', lvl: 2, wall: 1, w: 1.8, r: 46, note: 'Đất Bảo Sơn (Vân Nam); người Việt xưa gọi xứ Lào là Ai Lao.' },
  { id: 'cungdo', vi: 'Cùng Đô', zh: '邛都', py: 'Qióngdū', lon: 102.3, lat: 27.9, o: 'neu', lvl: 1, wall: 0, w: 1.25, r: 32, note: 'Đất của một bộ tộc Tây Nam Di (Tây Xương ngày nay).' },
  { id: 'phiennung', vi: 'Phiên Ngung', zh: '番禺', py: 'Pānyú', lon: 113.3, lat: 23.1, o: 'namviet', lvl: 4, wall: 2, w: 1.3, r: 32, note: 'Trị sở quận Nam Hải (Quảng Châu ngày nay), nơi Triệu Đà dựng nước Nam Việt.' },
  { id: 'quelam', vi: 'Quế Lâm', zh: '桂林', py: 'Guìlín', lon: 110.0, lat: 23.6, o: 'namviet', lvl: 2, wall: 1, w: 1.3, r: 32, note: 'Quận Quế Lâm thời Tần, nối với phương bắc bằng kênh Linh Cừ.' },
  { id: 'hoppho', vi: 'Hợp Phổ', zh: '合浦', py: 'Hépǔ', lon: 109.2, lat: 21.75, o: 'namviet', lvl: 2, wall: 1, w: 1.2, r: 30, spec: 'market', note: 'Bến cảng nổi tiếng ngọc trai ven vịnh Bắc Bộ.' },
  { id: 'yetduong', vi: 'Yết Dương', zh: '揭阳', py: 'Jiēyáng', lon: 116.3, lat: 23.5, o: 'namviet', lvl: 2, wall: 1, w: 1.2, r: 30, note: 'Đất phía đông Nam Việt, giáp Mân Việt.' },
  { id: 'dongda', vi: 'Đông Dã', zh: '东冶', py: 'Dōngyě', lon: 119.3, lat: 26.1, o: 'manviet', lvl: 2, wall: 1, w: 1.3, r: 32, note: 'Kinh đô Mân Việt (Phúc Châu ngày nay).' },
  { id: 'vudi', vi: 'Vũ Di', zh: '武夷', py: 'Wǔyí', lon: 117.9, lat: 27.6, o: 'manviet', lvl: 1, wall: 2, w: 1.2, r: 30, note: 'Vùng núi Vũ Di, có thành của vua Mân Việt.' },
  { id: 'dongau', vi: 'Đông Âu', zh: '东瓯', py: 'Dōng\'ōu', lon: 120.6, lat: 28.1, o: 'dongau', lvl: 2, wall: 1, w: 1.15, r: 28, note: 'Đất người Âu Việt ven biển (Ôn Châu ngày nay).' },
  { id: 'coloa', vi: 'Cổ Loa', zh: '古螺', py: 'Gǔluó', lon: 105.85, lat: 21.12, o: 'aulac', lvl: 4, wall: 3, w: 1.15, r: 28, note: 'Thành xoáy trôn ốc của An Dương Vương, có nỏ thần Kim Quy – Cao Lỗ chế tạo.' },
  { id: 'tayau', vi: 'Tây Âu', zh: '西瓯', py: 'Xī\'ōu', lon: 106.3, lat: 22.6, o: 'aulac', lvl: 2, wall: 1, w: 1.15, r: 28, note: 'Miền núi phía bắc, đất của người Âu Việt.' },
  { id: 'lacviet', vi: 'Lạc Việt', zh: '雒越', py: 'Luòyuè', lon: 105.75, lat: 19.9, o: 'aulac', lvl: 2, wall: 1, w: 1.2, r: 30, note: 'Miền đồng bằng ven biển phía nam, đất của người Lạc Việt trồng lúa nước.' },
  { id: 'vuonghiem', vi: 'Vương Hiểm', zh: '王险', py: 'Wángxiǎn', lon: 125.75, lat: 39.0, o: 'cotrieutien', lvl: 3, wall: 2, w: 1.3, r: 32, note: 'Kinh đô Cổ Triều Tiên (Bình Nhưỡng ngày nay).' },
  { id: 'chanphien', vi: 'Chân Phiên', zh: '真番', py: 'Zhēnfān', lon: 126.9, lat: 37.6, o: 'cotrieutien', lvl: 2, wall: 1, w: 1.2, r: 30, note: 'Vùng giữa bán đảo Triều Tiên.' },
  { id: 'lamdon', vi: 'Lâm Đồn', zh: '临屯', py: 'Líntún', lon: 127.9, lat: 39.8, o: 'cotrieutien', lvl: 1, wall: 0, w: 1.2, r: 30, note: 'Vùng duyên hải phía đông bán đảo.' },
  { id: 'mahan', vi: 'Mã Hàn', zh: '马韩', py: 'Mǎhán', lon: 126.8, lat: 35.9, o: 'thinquoc', lvl: 2, wall: 1, w: 1.15, r: 28, note: 'Liên minh các tiểu quốc phía tây nam bán đảo.' },
  { id: 'thinhan', vi: 'Thìn Hàn', zh: '辰韩', py: 'Chénhán', lon: 129.0, lat: 36.2, o: 'thinquoc', lvl: 1, wall: 0, w: 1.1, r: 28, note: 'Các tiểu quốc phía đông nam bán đảo.' },
  { id: 'bienhan', vi: 'Biện Hàn', zh: '弁韩', py: 'Biànhán', lon: 128.0, lat: 35.0, o: 'thinquoc', lvl: 1, wall: 0, w: 1.1, r: 26, spec: 'iron', note: 'Vùng nhiều sắt ở nam bán đảo, bến sang đảo Cửu Châu.' },
  { id: 'phudu', vi: 'Phù Dư', zh: '夫余', py: 'Fūyú', lon: 125.6, lat: 44.0, o: 'phudu', lvl: 2, wall: 1, w: 1.9, r: 50, spec: 'horse', note: 'Nước của người Phù Dư trên đồng bằng sông Tùng Hoa.' },
  { id: 'tucthan', vi: 'Túc Thận', zh: '肃慎', py: 'Sùshèn', lon: 131.0, lat: 46.6, o: 'neu', lvl: 1, wall: 0, w: 2.3, r: 60, note: 'Tộc săn bắn vùng rừng đông bắc, nổi tiếng tên đầu đá.' },
  { id: 'octhu', vi: 'Ốc Thư', zh: '沃沮', py: 'Wòjū', lon: 129.2, lat: 41.9, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 32, note: 'Làng chài và ruộng ven biển đông bắc bán đảo.' },
  { id: 'noquoc', vi: 'Nô quốc', zh: '奴国', py: 'Nú guó', lon: 130.45, lat: 33.55, o: 'nuy', lvl: 2, wall: 1, w: 1.0, r: 22, note: 'Tiểu quốc mạnh ở bắc đảo Cửu Châu (Fukuoka); về sau được nhà Hán ban ấn vàng.' },
  { id: 'hungtap', vi: 'Hùng Tập', zh: '熊袭', py: 'Xióngxí', lon: 130.65, lat: 32.0, o: 'nuy', lvl: 1, wall: 0, w: 1.0, r: 22, note: 'Đất phía nam đảo Cửu Châu (Kumaso).' },
  { id: 'xuatvan', vi: 'Xuất Vân', zh: '出云', py: 'Chūyún', lon: 132.75, lat: 35.35, o: 'xuatvan', lvl: 2, wall: 1, w: 1.0, r: 24, note: 'Đất Izumo, trung tâm tín ngưỡng cổ của Nhật Bản.' },
  { id: 'catbi', vi: 'Cát Bị', zh: '吉备', py: 'Jíbèi', lon: 133.9, lat: 34.7, o: 'xuatvan', lvl: 2, wall: 1, w: 1.0, r: 22, spec: 'iron', note: 'Đất Kibi (Okayama), nổi tiếng nghề luyện sắt.' },
  { id: 'daihoa', vi: 'Đại Hòa', zh: '大和', py: 'Dàhé', lon: 135.8, lat: 34.6, o: 'daihoa', lvl: 2, wall: 1, w: 1.0, r: 24, note: 'Đồng bằng Nara, về sau là nơi hình thành triều đình Yamato.' },
  { id: 'vitruong', vi: 'Vĩ Trương', zh: '尾张', py: 'Wěizhāng', lon: 136.9, lat: 35.2, o: 'daihoa', lvl: 1, wall: 0, w: 1.0, r: 24, note: 'Đất Owari (Nagoya ngày nay).' },
  { id: 'maoda', vi: 'Mao Dã', zh: '毛野', py: 'Máoyě', lon: 139.3, lat: 36.3, o: 'daihoa', lvl: 1, wall: 0, w: 1.35, r: 34, note: 'Đồng bằng Kanto (quanh Tokyo ngày nay).' },
  { id: 'hadi', vi: 'Hà Di', zh: '虾夷', py: 'Xiāyí', lon: 140.8, lat: 39.2, o: 'neu', lvl: 1, wall: 0, w: 1.5, r: 40, note: 'Đất người Emishi ở bắc đảo Bản Châu.' },
  { id: 'ydu', vi: 'Y Dư', zh: '伊予', py: 'Yīyǔ', lon: 133.2, lat: 33.6, o: 'neu', lvl: 1, wall: 0, w: 1.0, r: 24, note: 'Đảo Tứ Quốc (Shikoku).' },
  { id: 'hoathi', vi: 'Hoa Thị thành', zh: '华氏城', py: 'Huáshì chéng', lon: 85.1, lat: 25.6, o: 'khongtuoc', lvl: 5, wall: 3, w: 1.8, r: 46, spec: 'market', note: 'Kinh đô Pataliputra của nhà Khổng Tước (Maurya), một trong những thành lớn nhất thế giới thời ấy.' },
  { id: 'mathaula', vi: 'Ma Thâu La', zh: '秣菟罗', py: 'Mòtùluó', lon: 77.7, lat: 27.5, o: 'khongtuoc', lvl: 3, wall: 2, w: 1.8, r: 46, note: 'Thành Mathura bên sông Yamuna.' },
  { id: 'oxadien', vi: 'Ô Xà Diễn Na', zh: '邬阇衍那', py: 'Wūshéyǎnnà', lon: 75.8, lat: 23.2, o: 'khongtuoc', lvl: 3, wall: 2, w: 1.8, r: 46, note: 'Thành Ujjain ở cao nguyên Malwa.' },
  { id: 'dacxoa', vi: 'Đắc Xoa Thủy La', zh: '呾叉始罗', py: 'Dáchāshǐluó', lon: 72.8, lat: 33.7, o: 'khongtuoc', lvl: 3, wall: 2, w: 1.55, r: 40, note: 'Thành Taxila, trung tâm học thuật cổ bên sông Ấn.' },
  { id: 'damma', vi: 'Đam Ma Lật Để', zh: '耽摩栗底', py: 'Dānmólìdǐ', lon: 88.0, lat: 22.3, o: 'khongtuoc', lvl: 2, wall: 1, w: 1.6, r: 40, spec: 'market', note: 'Cảng Tamralipta ở châu thổ sông Hằng.' },
  { id: 'yetlanggia', vi: 'Yết Lăng Già', zh: '羯陵伽', py: 'Jiélíngjiā', lon: 85.0, lat: 20.2, o: 'khongtuoc', lvl: 2, wall: 1, w: 1.6, r: 40, note: 'Đất Kalinga; trận chiến ở đây khiến vua A Dục hối hận, theo đạo Phật.' },
  { id: 'tindo', vi: 'Tín Độ', zh: '信度', py: 'Xìndù', lon: 68.7, lat: 26.0, o: 'khongtuoc', lvl: 2, wall: 1, w: 1.7, r: 44, note: 'Đất Sindh ở hạ lưu sông Ấn.' },
  { id: 'ketan', vi: 'Kế Tân', zh: '罽宾', py: 'Jìbīn', lon: 74.8, lat: 34.1, o: 'neu', lvl: 2, wall: 1, w: 1.15, r: 30, note: 'Đất Kashmir trong thung lũng núi cao; thời Hán thông với Sơ Lặc qua đèo Huyền Độ.' },
  { id: 'andala', vi: 'An Đạt La', zh: '案达罗', py: 'Àndáluó', lon: 79.6, lat: 17.8, o: 'andala', lvl: 3, wall: 2, w: 1.9, r: 50, note: 'Đất Andhra trên cao nguyên Deccan, nơi nhà Satavahana đang lên.' }
];

/* ---------- nhân vật: wu võ, tong thống soái, tri trí, chinh chính trị ----------
   role: ruler (chúa), gen (tướng cầm quân), adv (mưu sĩ, không cầm quân), hidden/event (xuất hiện theo sự kiện)
   army: quân dưới trướng lúc đầu {bo bộ binh, ky kỵ binh, no cung nỏ} (nghìn người) */
export const GENS = [
  { id: 'hangvu', vi: 'Hạng Vũ', zh: '项羽', py: 'Xiàng Yǔ', f: 'so', fam: 'vo', wu: 100, tong: 96, tri: 62, chinh: 38, role: 'ruler', at: 'banhthanh', army: { bo: 16, ky: 10, no: 6 },
    bio: 'Cháu danh tướng Hạng Yến, sức nhấc được đỉnh đồng. Năm 207 TCN "phá phủ trầm chu" đại thắng ở Cự Lộc, rồi tự lập làm Tây Sở Bá Vương.' },
  { id: 'phamtang', vi: 'Phạm Tăng', zh: '范增', py: 'Fàn Zēng', f: 'so', fam: 'nho', wu: 20, tong: 55, tri: 96, chinh: 78, role: 'adv', at: 'banhthanh', loyal: 90,
    bio: 'Mưu sĩ ngoài 70 tuổi, được Hạng Vũ tôn là Á phụ 亚父 (yàfù · bậc như cha). Từng khuyên giết Lưu Bang ở Hồng Môn.' },
  { id: 'longthu', vi: 'Long Thư', zh: '龙且', py: 'Lóng Jū', f: 'so', fam: 'vo', wu: 88, tong: 78, tri: 42, chinh: 30, role: 'gen', at: 'khucphu', army: { bo: 8, ky: 2, no: 4 }, loyal: 85,
    bio: 'Mãnh tướng hàng đầu của Sở, dũng mãnh nhưng coi thường đối thủ.' },
  { id: 'chunglymuoi', vi: 'Chung Ly Muội', zh: '钟离眜', py: 'Zhōnglí Mò', f: 'so', fam: 'vo', wu: 85, tong: 82, tri: 62, chinh: 40, role: 'gen', at: 'dailuong', army: { bo: 8, ky: 3, no: 3 }, loyal: 85,
    bio: 'Danh tướng trung thành của Sở, bạn cũ của Hàn Tín.' },
  { id: 'quybo', vi: 'Quý Bố', zh: '季布', py: 'Jì Bù', f: 'so', fam: 'vo', wu: 82, tong: 74, tri: 58, chinh: 52, role: 'gen', at: 'dinhdao', army: { bo: 6, ky: 2, no: 2 }, loyal: 90,
    bio: 'Hiệp sĩ đất Sở, nổi tiếng giữ lời hứa: "được trăm cân vàng không bằng một lời hứa của Quý Bố".' },
  { id: 'hangtrang', vi: 'Hạng Trang', zh: '项庄', py: 'Xiàng Zhuāng', f: 'so', fam: 'vo', wu: 76, tong: 58, tri: 45, chinh: 35, role: 'gen', at: 'ngo', army: { bo: 5, ky: 1, no: 2 }, loyal: 95,
    bio: 'Em họ Hạng Vũ, người múa kiếm ở Hồng Môn yến.' },
  { id: 'chuan', vi: 'Chu Ân', zh: '周殷', py: 'Zhōu Yīn', f: 'so', fam: 'vo', wu: 68, tong: 72, tri: 55, chinh: 50, role: 'gen', at: 'tran', army: { bo: 6, ky: 1, no: 2 }, loyal: 65,
    bio: 'Đại tư mã của Sở, giữ vùng Hoài Nam.' },
  { id: 'hangba', vi: 'Hạng Bá', zh: '项伯', py: 'Xiàng Bó', f: 'so', fam: 'vo', wu: 55, tong: 50, tri: 56, chinh: 60, role: 'adv', at: 'banhthanh', loyal: 60,
    bio: 'Chú của Hạng Vũ, bạn thân Trương Lương; đêm trước Hồng Môn yến đã báo tin cho Lưu Bang.' },
  { id: 'tranbinh', vi: 'Trần Bình', zh: '陈平', py: 'Chén Píng', f: 'so', fam: 'dan', wu: 30, tong: 55, tri: 92, chinh: 70, role: 'adv', at: 'banhthanh', loyal: 45,
    bio: 'Mưu sĩ nghèo, giỏi kỳ kế. Lúc này đang làm đô úy cho Sở nhưng chưa được trọng dụng.' },
  { id: 'hantin', vi: 'Hàn Tín', zh: '韩信', py: 'Hán Xìn', f: 'so', fam: 'dan', wu: 70, tong: 100, tri: 95, chinh: 48, role: 'hidden', at: 'banhthanh', loyal: 70,
    bio: 'Từng chịu nhục chui háng, lúc này chỉ là chấp kích lang trung hầu trướng Bá Vương. Tiêu Hà gọi ông là "quốc sĩ vô song".' },

  { id: 'luubang', vi: 'Lưu Bang', zh: '刘邦', py: 'Liú Bāng', f: 'han', fam: 'dan', wu: 58, tong: 74, tri: 76, chinh: 92, role: 'ruler', at: 'namtrinh', army: { bo: 12, ky: 3, no: 7 },
    bio: 'Xuất thân đình trưởng đất Bái, khoan hậu, biết dùng người. Vào Hàm Dương trước nhưng phải nhường Bá Vương, bị đẩy vào Hán Trung.' },
  { id: 'tieuha', vi: 'Tiêu Hà', zh: '萧何', py: 'Xiāo Hé', f: 'han', fam: 'nho', wu: 15, tong: 50, tri: 85, chinh: 100, role: 'adv', at: 'namtrinh', loyal: 100,
    bio: 'Thừa tướng của Hán, lo lương thảo, giữ hậu phương vững chắc.' },
  { id: 'phankhoai', vi: 'Phàn Khoái', zh: '樊哙', py: 'Fán Kuài', f: 'han', fam: 'dan', wu: 88, tong: 66, tri: 35, chinh: 30, role: 'gen', at: 'namtrinh', army: { bo: 6, ky: 2, no: 2 }, loyal: 100,
    bio: 'Xuất thân bán thịt chó, người xông vào cứu Lưu Bang ở Hồng Môn yến.' },
  { id: 'taotham', vi: 'Tào Tham', zh: '曹参', py: 'Cáo Shēn', f: 'han', fam: 'nho', wu: 78, tong: 84, tri: 66, chinh: 80, role: 'gen', at: 'thanhdo', army: { bo: 6, ky: 1, no: 3 }, loyal: 95,
    bio: 'Từng làm ngục duyện, đánh trận nhiều công nhất của Hán.' },
  { id: 'chubot', vi: 'Chu Bột', zh: '周勃', py: 'Zhōu Bó', f: 'han', fam: 'dan', wu: 76, tong: 78, tri: 50, chinh: 55, role: 'gen', at: 'taythanh', army: { bo: 5, ky: 1, no: 2 }, loyal: 95,
    bio: 'Xuất thân đan nong tằm, thổi kèn đám ma; chất phác, vững vàng.' },
  { id: 'quananh', vi: 'Quán Anh', zh: '灌婴', py: 'Guàn Yīng', f: 'han', fam: 'thuong', wu: 76, tong: 80, tri: 55, chinh: 50, role: 'gen', at: 'langtrung', army: { bo: 2, ky: 4, no: 1 }, loyal: 90,
    bio: 'Vốn là người buôn lụa ở Tuy Dương, về sau thành tướng kỵ binh giỏi nhất của Hán.' },
  { id: 'lichtuco', vi: 'Lịch Tự Cơ', zh: '郦食其', py: 'Lì Yìjī', f: 'han', fam: 'nho', wu: 20, tong: 30, tri: 80, chinh: 76, role: 'adv', at: 'namtrinh', loyal: 90,
    bio: 'Nhà Nho tự xưng "cao dương tửu đồ", giỏi du thuyết.' },

  { id: 'chuongham', vi: 'Chương Hàm', zh: '章邯', py: 'Zhāng Hán', f: 'ung', fam: 'vo', wu: 78, tong: 88, tri: 70, chinh: 55, role: 'ruler', at: 'phekhau', army: { bo: 10, ky: 4, no: 8 },
    bio: 'Danh tướng cuối cùng của nhà Tần, đầu hàng Hạng Vũ sau trận Cự Lộc.' },
  { id: 'chuongbinh', vi: 'Chương Bình', zh: '章平', py: 'Zhāng Píng', f: 'ung', fam: 'vo', wu: 66, tong: 62, tri: 45, chinh: 40, role: 'gen', at: 'tranthuong', army: { bo: 4, ky: 1, no: 3 }, loyal: 90, bio: 'Em trai Chương Hàm.' },
  { id: 'tumahan', vi: 'Tư Mã Hân', zh: '司马欣', py: 'Sīmǎ Xīn', f: 'tac', fam: 'dan', wu: 55, tong: 62, tri: 60, chinh: 58, role: 'ruler', at: 'lichduong', army: { bo: 7, ky: 2, no: 4 }, bio: 'Trưởng sử của Chương Hàm, từng cứu Hạng Lương thoát tù.' },
  { id: 'dongye', vi: 'Đổng Ế', zh: '董翳', py: 'Dǒng Yì', f: 'dich', fam: 'vo', wu: 56, tong: 58, tri: 50, chinh: 45, role: 'ruler', at: 'caono', army: { bo: 5, ky: 3, no: 2 }, bio: 'Đô úy nhà Tần, khuyên Chương Hàm hàng Sở.' },
  { id: 'nguybao', vi: 'Ngụy Báo', zh: '魏豹', py: 'Wèi Bào', f: 'nguy', fam: 'vo', wu: 62, tong: 64, tri: 50, chinh: 55, role: 'ruler', at: 'binhduong', army: { bo: 8, ky: 3, no: 3 }, bio: 'Dòng dõi vương thất nước Ngụy, bị dời sang Hà Đông làm Tây Ngụy vương.' },
  { id: 'bachtruc', vi: 'Bách Trực', zh: '柏直', py: 'Bǎi Zhí', f: 'nguy', fam: 'vo', wu: 60, tong: 58, tri: 40, chinh: 35, role: 'gen', at: 'anap', army: { bo: 4, ky: 1, no: 2 }, loyal: 85, bio: 'Đại tướng của Tây Ngụy.' },
  { id: 'thanduong', vi: 'Thân Dương', zh: '申阳', py: 'Shēn Yáng', f: 'hanam', fam: 'dan', wu: 52, tong: 55, tri: 50, chinh: 55, role: 'ruler', at: 'lacduong', army: { bo: 6, ky: 1, no: 2 }, bio: 'Bộ tướng của Trương Nhĩ, mở đường cho quân Sở qua Hà Nam.' },
  { id: 'hanthanh', vi: 'Hàn Thành', zh: '韩成', py: 'Hán Chéng', f: 'hann', fam: 'nho', wu: 35, tong: 40, tri: 50, chinh: 60, role: 'ruler', at: 'duongdich', army: { bo: 4, ky: 1, no: 2 }, bio: 'Dòng dõi vương thất nước Hàn, chủ cũ của Trương Lương.' },
  { id: 'truongluong', vi: 'Trương Lương', zh: '张良', py: 'Zhāng Liáng', f: 'hann', fam: 'nho', wu: 20, tong: 70, tri: 100, chinh: 85, role: 'adv', at: 'duongdich', loyal: 80,
    bio: 'Năm đời tổ tiên làm tướng quốc nước Hàn. Được Hoàng Thạch Công tặng sách binh pháp; "bày mưu trong trướng, quyết thắng ngoài nghìn dặm".' },
  { id: 'tumangang', vi: 'Tư Mã Ngang', zh: '司马卬', py: 'Sīmǎ Áng', f: 'an', fam: 'vo', wu: 62, tong: 64, tri: 52, chinh: 50, role: 'ruler', at: 'trieuca', army: { bo: 6, ky: 2, no: 2 }, bio: 'Tướng nước Triệu, có công bình định Hà Nội.' },
  { id: 'trieuyet', vi: 'Triệu Yết', zh: '赵歇', py: 'Zhào Xiē', f: 'dai', fam: 'nho', wu: 40, tong: 45, tri: 50, chinh: 60, role: 'ruler', at: 'dai', army: { bo: 4, ky: 3, no: 1 }, bio: 'Vua Triệu cũ, bị dời lên đất Đại.' },
  { id: 'truongnhi', vi: 'Trương Nhĩ', zh: '张耳', py: 'Zhāng Ěr', f: 'ts', fam: 'nho', wu: 50, tong: 64, tri: 72, chinh: 80, role: 'ruler', at: 'tuongquoc', army: { bo: 7, ky: 2, no: 3 }, bio: 'Môn khách của Tín Lăng quân, bạn sinh tử rồi thành thù của Trần Dư.' },
  { id: 'trandu', vi: 'Trần Dư', zh: '陈馀', py: 'Chén Yú', f: 'tdu', fam: 'nho', wu: 58, tong: 70, tri: 74, chinh: 70, role: 'ruler', at: 'nambi', army: { bo: 4, ky: 1, no: 1 }, bio: 'Người ưa Nho thuật, bất mãn vì chỉ được phong ba huyện.' },
  { id: 'lytaxa', vi: 'Lý Tả Xa', zh: '李左车', py: 'Lǐ Zuǒchē', f: 'tdu', fam: 'vo', wu: 55, tong: 80, tri: 90, chinh: 60, role: 'adv', at: 'nambi', loyal: 80, bio: 'Mưu sĩ nước Triệu, cháu danh tướng Lý Mục.' },
  { id: 'anhbo', vi: 'Anh Bố', zh: '英布', py: 'Yīng Bù', f: 'cg', fam: 'vo', wu: 92, tong: 84, tri: 50, chinh: 40, role: 'ruler', at: 'luc', army: { bo: 8, ky: 3, no: 3 }, bio: 'Còn gọi Kình Bố vì mặt bị thích chữ; tiên phong dũng mãnh bậc nhất của quân Sở.' },
  { id: 'ngonhue', vi: 'Ngô Nhuế', zh: '吴芮', py: 'Wú Ruì', f: 'hs', fam: 'nho', wu: 50, tong: 60, tri: 64, chinh: 82, role: 'ruler', at: 'chau', army: { bo: 5, ky: 1, no: 2 }, bio: 'Huyện lệnh Bà Dương được dân mến, dẫn quân Bách Việt theo diệt Tần.' },
  { id: 'congngao', vi: 'Cộng Ngao', zh: '共敖', py: 'Gòng Áo', f: 'lg', fam: 'vo', wu: 62, tong: 62, tri: 48, chinh: 50, role: 'ruler', at: 'gianglang', army: { bo: 6, ky: 1, no: 3 }, bio: 'Trụ quốc của Sở Hoài vương, đánh chiếm Nam Quận.' },
  { id: 'hanquang', vi: 'Hàn Quảng', zh: '韩广', py: 'Hán Guǎng', f: 'ld', fam: 'dan', wu: 50, tong: 55, tri: 50, chinh: 55, role: 'ruler', at: 'vochung', army: { bo: 4, ky: 3, no: 1 }, bio: 'Yên vương cũ, bị dời ra Liêu Đông nên rất bất mãn.' },
  { id: 'tangdo', vi: 'Tang Đồ', zh: '臧荼', py: 'Zāng Tú', f: 'yen', fam: 'vo', wu: 66, tong: 70, tri: 52, chinh: 50, role: 'ruler', at: 'ke', army: { bo: 7, ky: 4, no: 2 }, bio: 'Tướng nước Yên theo Sở cứu Triệu, được phong Yên vương.' },
  { id: 'dienthi', vi: 'Điền Thị', zh: '田市', py: 'Tián Shì', f: 'gd', fam: 'nho', wu: 32, tong: 38, tri: 40, chinh: 50, role: 'ruler', at: 'tucmac', army: { bo: 4, ky: 1, no: 2 }, bio: 'Tề vương cũ, bị dời ra Giao Đông.' },
  { id: 'diendo', vi: 'Điền Đô', zh: '田都', py: 'Tián Dū', f: 'te', fam: 'vo', wu: 64, tong: 66, tri: 50, chinh: 50, role: 'ruler', at: 'lamtruy', army: { bo: 8, ky: 2, no: 3 }, bio: 'Tướng Tề theo Sở cứu Triệu, được phong Tề vương.' },
  { id: 'dienan', vi: 'Điền An', zh: '田安', py: 'Tián Ān', f: 'tb', fam: 'nho', wu: 56, tong: 58, tri: 50, chinh: 50, role: 'ruler', at: 'bacduong', army: { bo: 5, ky: 1, no: 2 }, bio: 'Cháu Tề vương Kiến, theo Sở được phong Tế Bắc vương.' },
  { id: 'vuonglang', vi: 'Vương Lăng', zh: '王陵', py: 'Wáng Líng', f: 'neu', fam: 'vo', wu: 70, tong: 66, tri: 55, chinh: 50, role: 'gen', at: 'uyen', army: { bo: 4, ky: 0, no: 1 }, loyal: 70, bio: 'Hào kiệt đất Bái, tụ vài nghìn người ở Nam Dương, chưa theo ai.' },

  /* xuất hiện theo sự kiện */
  { id: 'dienvinh', vi: 'Điền Vinh', zh: '田荣', py: 'Tián Róng', f: 'te', fam: 'vo', wu: 74, tong: 80, tri: 65, chinh: 62, role: 'event', loyal: 100, bio: 'Tông thất họ Điền nước Tề, không được phong vương nên khởi binh.' },
  { id: 'dienhoanh', vi: 'Điền Hoành', zh: '田横', py: 'Tián Héng', f: 'te', fam: 'vo', wu: 82, tong: 74, tri: 62, chinh: 70, role: 'event', loyal: 100, bio: 'Em Điền Vinh, được kẻ sĩ khắp nơi mến mộ.' },
  { id: 'banhviet', vi: 'Bành Việt', zh: '彭越', py: 'Péng Yuè', f: 'te', fam: 'dan', wu: 80, tong: 82, tri: 70, chinh: 50, role: 'event', loyal: 70, bio: 'Xuất thân đánh cá ở đầm Cự Dã, bậc thầy đánh du kích, cắt đường lương.' },
  { id: 'trinhxuong', vi: 'Trịnh Xương', zh: '郑昌', py: 'Zhèng Chāng', f: 'hann', fam: 'dan', wu: 45, tong: 50, tri: 45, chinh: 50, role: 'event', loyal: 80, bio: 'Huyện lệnh đất Ngô cũ, được Bá Vương lập làm Hàn vương.' },

  /* bạn đồng hành của "Hào kiệt tự lập" */
  { id: 'nhamcong', vi: 'Nhâm công', zh: '任公', py: 'Rèn gōng', f: null, fam: 'thuong', wu: 25, tong: 40, tri: 72, chinh: 86, role: 'event', loyal: 100,
    bio: 'Nhà họ Nhâm đất Tuyên Khúc: khi Tần mất, hào kiệt tranh vàng ngọc, riêng họ Nhâm đào hầm trữ thóc – về sau vàng ngọc thiên hạ đều về tay họ.' },
  { id: 'lucgia', vi: 'Lục Giả', zh: '陆贾', py: 'Lù Jiǎ', f: null, fam: 'nho', wu: 20, tong: 45, tri: 82, chinh: 84, role: 'event', loyal: 100, bio: 'Nhà Nho đất Sở, ăn nói giỏi, về sau đi sứ thuyết phục được Nam Việt.' },
  /* ---------- châu Á (phần 2) ---------- */
  { id: 'macdon', vi: 'Mặc Đốn', zh: '冒顿', py: 'Mòdú', f: 'hungno', fam: 'vo', wu: 90, tong: 94, tri: 80, chinh: 70, role: 'ruler', at: 'longthanh', army: { bo: 2, ky: 22, no: 4 },
    bio: 'Thiền Vu Hung Nô, giết cha tự lập (209 TCN), dựng đế quốc thảo nguyên đầu tiên với hơn 30 vạn cung kỵ.' },
  { id: 'huuhienvuong', vi: 'Hữu Hiền vương', zh: '右贤王', py: 'Yòuxián wáng', f: 'hungno', fam: 'vo', wu: 78, tong: 74, tri: 50, chinh: 45, role: 'gen', at: 'huuhien', army: { bo: 0, ky: 9, no: 2 }, loyal: 85, bio: 'Tước vương cánh tây của Hung Nô.' },
  { id: 'tahienvuong', vi: 'Tả Hiền vương', zh: '左贤王', py: 'Zuǒxián wáng', f: 'hungno', fam: 'vo', wu: 80, tong: 76, tri: 52, chinh: 45, role: 'gen', at: 'tahien', army: { bo: 0, ky: 9, no: 2 }, loyal: 85, bio: 'Tước vương cánh đông, thường là người kế vị Thiền Vu.' },
  { id: 'donghuvuong', vi: 'Đông Hồ vương', zh: '东胡王', py: 'Dōnghú wáng', f: 'donghu', fam: 'vo', wu: 64, tong: 60, tri: 45, chinh: 50, role: 'ruler', at: 'donghu', army: { bo: 2, ky: 8, no: 2 }, bio: 'Thủ lĩnh Đông Hồ, coi thường Mặc Đốn trẻ tuổi.' },
  { id: 'nguyetthivuong', vi: 'Nguyệt Thị vương', zh: '月氏王', py: 'Yuèzhī wáng', f: 'nguyetthi', fam: 'vo', wu: 66, tong: 66, tri: 52, chinh: 55, role: 'ruler', at: 'chieuvu', army: { bo: 3, ky: 7, no: 2 }, bio: 'Vua Nguyệt Thị ở hành lang Hà Tây, giữ đường buôn ngọc và ngựa.' },
  { id: 'conmac', vi: 'Côn Mạc', zh: '昆莫', py: 'Kūnmò', f: 'oton', fam: 'vo', wu: 70, tong: 64, tri: 50, chinh: 50, role: 'ruler', at: 'xichcoc', army: { bo: 1, ky: 6, no: 2 }, bio: 'Tước hiệu vua Ô Tôn – dân du mục giỏi cưỡi ngựa bắn cung.' },
  { id: 'laulanvuong', vi: 'Lâu Lan vương', zh: '楼兰王', py: 'Lóulán wáng', f: 'laulan', fam: 'thuong', wu: 44, tong: 48, tri: 56, chinh: 62, role: 'ruler', at: 'laulan', army: { bo: 3, ky: 1, no: 2 }, bio: 'Vua thành ốc đảo Lâu Lan, sống nhờ đoàn buôn qua sa mạc.' },
  { id: 'khautuvuong', vi: 'Khâu Từ vương', zh: '龟兹王', py: 'Qiūcí wáng', f: 'khautu', fam: 'thuong', wu: 48, tong: 52, tri: 58, chinh: 64, role: 'ruler', at: 'khautu', army: { bo: 4, ky: 1, no: 2 }, bio: 'Vua Khâu Từ, nước giàu nhất miền bắc Tây Vực.' },
  { id: 'vudienvuong', vi: 'Vu Điền vương', zh: '于阗王', py: 'Yútián wáng', f: 'vudien', fam: 'thuong', wu: 46, tong: 50, tri: 58, chinh: 64, role: 'ruler', at: 'vudien', army: { bo: 4, ky: 1, no: 2 }, bio: 'Vua xứ ngọc Vu Điền.' },
  { id: 'daiuyenvuong', vi: 'Đại Uyển vương', zh: '大宛王', py: 'Dàyuān wáng', f: 'daiuyen', fam: 'vo', wu: 62, tong: 62, tri: 50, chinh: 55, role: 'ruler', at: 'quyson', army: { bo: 4, ky: 4, no: 2 }, bio: 'Vua xứ ngựa hãn huyết Ferghana, có hơn 70 thành lớn nhỏ.' },
  { id: 'khangcuvuong', vi: 'Khang Cư vương', zh: '康居王', py: 'Kāngjū wáng', f: 'khangcu', fam: 'vo', wu: 60, tong: 58, tri: 48, chinh: 50, role: 'ruler', at: 'khangcu', army: { bo: 1, ky: 6, no: 2 }, bio: 'Vua du mục bên sông Dược Sát.' },
  { id: 'daihavuong', vi: 'Đại Hạ vương', zh: '大夏王', py: 'Dàxià wáng', f: 'daiha', fam: 'vo', wu: 66, tong: 72, tri: 66, chinh: 64, role: 'ruler', at: 'lamthi', army: { bo: 8, ky: 3, no: 2 },
    bio: 'Vua Hy Lạp xứ Bactria (Euthydemos I), con cháu đạo quân của Alexander Đại đế, đánh trận theo thế trận phalanx.' },
  { id: 'khuonghao', vi: 'Khương hào', zh: '羌豪', py: 'Qiāng háo', f: 'khuong', fam: 'vo', wu: 64, tong: 54, tri: 44, chinh: 40, role: 'ruler', at: 'thanhhai', army: { bo: 2, ky: 5, no: 1 }, bio: 'Thủ lĩnh các bộ Khương du mục vùng hồ Thanh Hải.' },
  { id: 'nhalungvuong', vi: 'Nhã Lung vương', zh: '雅隆王', py: 'Yǎlóng wáng', f: 'nhalung', fam: 'nho', wu: 50, tong: 52, tri: 60, chinh: 62, role: 'ruler', at: 'nhalung', army: { bo: 4, ky: 2, no: 1 },
    bio: 'Truyền thuyết kể vị vua đầu tiên của Tây Tạng là Nhiếp Xích Tán Phổ 聂赤赞普 (Nièchì Zànpǔ), dựng nước ở thung lũng Yarlung.' },
  { id: 'tuonghungvuong', vi: 'Tượng Hùng vương', zh: '象雄王', py: 'Xiàngxióng wáng', f: 'tuonghung', fam: 'nho', wu: 50, tong: 52, tri: 60, chinh: 60, role: 'ruler', at: 'tuonghung', army: { bo: 4, ky: 2, no: 1 }, bio: 'Vua Tượng Hùng (Zhangzhung) ở miền tây Tây Tạng.' },
  { id: 'dienvuong', vi: 'Điền vương', zh: '滇王', py: 'Diān wáng', f: 'dien', fam: 'vo', wu: 56, tong: 58, tri: 60, chinh: 65, role: 'ruler', at: 'dien', army: { bo: 5, ky: 1, no: 2 },
    bio: 'Hậu duệ tướng Sở Trang Kiểu 庄蹻 (Zhuāng Qiāo) – người đem quân vào Điền rồi ở lại làm vua.' },
  { id: 'dalanghau', vi: 'Dạ Lang hầu', zh: '夜郎侯', py: 'Yèláng hóu', f: 'dalang', fam: 'vo', wu: 54, tong: 52, tri: 40, chinh: 48, role: 'ruler', at: 'dalang', army: { bo: 4, ky: 0, no: 2 }, bio: 'Vua Dạ Lang, nổi tiếng câu hỏi sứ Hán: "Hán với ta, nước nào lớn hơn?"' },
  { id: 'ailaovuong', vi: 'Ai Lao vương', zh: '哀牢王', py: 'Āiláo wáng', f: 'ailao', fam: 'vo', wu: 56, tong: 54, tri: 48, chinh: 52, role: 'ruler', at: 'ailao', army: { bo: 4, ky: 0, no: 2 }, bio: 'Vua Ai Lao, tương truyền tổ tiên là Cửu Long 九隆 (Jiǔlóng).' },
  { id: 'trieuda', vi: 'Triệu Đà', zh: '赵佗', py: 'Zhào Tuó', f: 'namviet', fam: 'vo', wu: 70, tong: 84, tri: 86, chinh: 90, role: 'ruler', at: 'phiennung', army: { bo: 8, ky: 1, no: 4 },
    bio: 'Quan uý quận Nam Hải thời Tần; nhà Tần mất thì đóng ải, lập nước Nam Việt, sống thọ trên 100 tuổi.' },
  { id: 'trongthuy', vi: 'Trọng Thủy', zh: '仲始', py: 'Zhòngshǐ', f: 'namviet', fam: 'vo', wu: 62, tong: 56, tri: 70, chinh: 52, role: 'gen', at: 'phiennung', army: { bo: 4, ky: 0, no: 2 }, loyal: 95, bio: 'Con trai Triệu Đà trong truyền thuyết An Dương Vương – Mỵ Châu.' },
  { id: 'vochu', vi: 'Vô Chư', zh: '无诸', py: 'Wúzhū', f: 'manviet', fam: 'vo', wu: 60, tong: 60, tri: 52, chinh: 58, role: 'ruler', at: 'dongda', army: { bo: 5, ky: 0, no: 2 }, bio: 'Hậu duệ vua Câu Tiễn nước Việt, thủ lĩnh người Mân Việt.' },
  { id: 'dao', vi: 'Dao', zh: '摇', py: 'Yáo', f: 'dongau', fam: 'vo', wu: 56, tong: 54, tri: 50, chinh: 56, role: 'ruler', at: 'dongau', army: { bo: 4, ky: 0, no: 2 }, bio: 'Thủ lĩnh người Âu Việt ven biển, hậu duệ vua Câu Tiễn.' },
  { id: 'anduongvuong', vi: 'An Dương Vương', zh: '安阳王', py: 'Ānyáng wáng', f: 'aulac', fam: 'vo', wu: 74, tong: 82, tri: 74, chinh: 78, role: 'ruler', at: 'coloa', army: { bo: 6, ky: 0, no: 8 },
    bio: 'Thục Phán 蜀泮 (Shǔ Pàn) hợp nhất Âu Việt và Lạc Việt thành nước Âu Lạc, xây thành Cổ Loa xoáy trôn ốc.' },
  { id: 'caolo', vi: 'Cao Lỗ', zh: '高鲁', py: 'Gāo Lǔ', f: 'aulac', fam: 'vo', wu: 72, tong: 78, tri: 88, chinh: 60, role: 'gen', at: 'coloa', army: { bo: 3, ky: 0, no: 5 }, loyal: 95, bio: 'Tướng tài của An Dương Vương, người chế nỏ liên châu bắn một lần nhiều mũi tên.' },
  { id: 'cochuan', vi: 'Cơ Chuẩn', zh: '箕准', py: 'Jī Zhǔn', f: 'cotrieutien', fam: 'nho', wu: 50, tong: 58, tri: 64, chinh: 70, role: 'ruler', at: 'vuonghiem', army: { bo: 5, ky: 2, no: 3 }, bio: 'Vua Chuẩn của Cổ Triều Tiên, đóng đô ở Vương Hiểm.' },
  { id: 'veman', vi: 'Vệ Mãn', zh: '卫满', py: 'Wèi Mǎn', f: 'yen', fam: 'vo', wu: 74, tong: 76, tri: 70, chinh: 72, role: 'event', loyal: 60, bio: 'Người nước Yên, dẫn hơn nghìn người chạy sang Triều Tiên, về sau đoạt ngôi lập Vệ Mãn Triều Tiên.' },
  { id: 'thinvuong', vi: 'Thìn vương', zh: '辰王', py: 'Chén wáng', f: 'thinquoc', fam: 'nho', wu: 46, tong: 50, tri: 56, chinh: 62, role: 'ruler', at: 'mahan', army: { bo: 4, ky: 0, no: 2 }, bio: 'Vua đứng đầu liên minh các tiểu quốc phía nam bán đảo.' },
  { id: 'dongminh', vi: 'Đông Minh', zh: '东明', py: 'Dōngmíng', f: 'phudu', fam: 'vo', wu: 68, tong: 62, tri: 54, chinh: 52, role: 'ruler', at: 'phudu', army: { bo: 2, ky: 5, no: 2 }, bio: 'Theo truyền thuyết, vị vua giỏi bắn cung đã dựng nước Phù Dư.' },
  { id: 'noquocvuong', vi: 'Nô quốc vương', zh: '奴国王', py: 'Nú guó wáng', f: 'nuy', fam: 'vo', wu: 52, tong: 50, tri: 50, chinh: 54, role: 'ruler', at: 'noquoc', army: { bo: 4, ky: 0, no: 2 }, bio: 'Thủ lĩnh tiểu quốc Nô ở bắc Cửu Châu thời Yayoi.' },
  { id: 'daiquocchu', vi: 'Đại Quốc Chủ', zh: '大国主', py: 'Dàguózhǔ', f: 'xuatvan', fam: 'nho', wu: 50, tong: 52, tri: 62, chinh: 64, role: 'ruler', at: 'xuatvan', army: { bo: 4, ky: 0, no: 2 },
    bio: 'Theo thần thoại Nhật Bản (Ōkuninushi), vị thần cai quản đất Izumo; ở đây là danh hiệu thủ lĩnh Xuất Vân.' },
  { id: 'daihoathulinh', vi: 'Đại Hòa thủ lĩnh', zh: '大和首领', py: 'Dàhé shǒulǐng', f: 'daihoa', fam: 'vo', wu: 54, tong: 54, tri: 52, chinh: 56, role: 'ruler', at: 'daihoa', army: { bo: 5, ky: 0, no: 2 }, bio: 'Thủ lĩnh liên minh bộ tộc ở đồng bằng Nara.' },
  { id: 'khongtuocvuong', vi: 'Khổng Tước vương', zh: '孔雀王', py: 'Kǒngquè wáng', f: 'khongtuoc', fam: 'nho', wu: 54, tong: 62, tri: 70, chinh: 72, role: 'ruler', at: 'hoathi', army: { bo: 12, ky: 4, no: 5 },
    bio: 'Vua nhà Khổng Tước (Maurya) ở Pataliputra – triều đại của vua A Dục 阿育王 (Āyù wáng), lúc này đã bắt đầu suy.' },
  { id: 'andalavuong', vi: 'An Đạt La vương', zh: '案达罗王', py: 'Àndáluó wáng', f: 'andala', fam: 'vo', wu: 60, tong: 60, tri: 54, chinh: 58, role: 'ruler', at: 'andala', army: { bo: 6, ky: 1, no: 2 }, bio: 'Vua nhà Satavahana đang lên ở cao nguyên Deccan.' },
  /* nhân vật tự tạo khi phò tá (dùng chung khung với Hào kiệt) */
  { id: 'kiemkhach', vi: 'Kiếm khách đất Triệu', zh: '赵国剑客', py: 'Zhàoguó jiànkè', f: null, fam: 'vo', wu: 80, tong: 40, tri: 40, chinh: 30, role: 'event', loyal: 100, bio: 'Kiếm khách giang hồ.' }
];

/* ---------- thành ngữ, câu nói gắn với thời Hán Sở (dùng cho mưu kế, chiêu thức, sự kiện, Sổ thành ngữ) ---------- */
export const CY = {
  phaphu: { zh: '破釜沉舟', py: 'pò fǔ chén zhōu', vi: 'Phá phủ trầm chu', mean: 'đập nồi, dìm thuyền – quyết đánh tới cùng',
    story: 'Năm 207 TCN, qua sông Chương, Hạng Vũ cho đập nồi, đánh chìm thuyền, mỗi người chỉ mang 3 ngày lương, liều chết đại phá quân Tần ở Cự Lộc.' },
  amdo: { zh: '暗度陈仓', py: 'àn dù Chéncāng', vi: 'Ám độ Trần Thương', mean: 'lén vượt đường Trần Thương – đánh vào chỗ địch không ngờ',
    story: 'Năm 206 TCN quân Hán theo lối Trần Thương đánh úp Chương Hàm. Truyện đời sau kể Hàn Tín giả vờ sửa sạn đạo để đánh lạc hướng.' },
  boithuy: { zh: '背水一战', py: 'bèi shuǐ yí zhàn', vi: 'Bối thủy nhất chiến', mean: 'quay lưng ra sông mà đánh – không còn đường lui',
    story: 'Năm 204 TCN ở Tỉnh Hình, Hàn Tín dàn trận quay lưng ra sông; lính không đường lui nên liều chết, phá quân Triệu đông gấp nhiều lần.' },
  tudien: { zh: '四面楚歌', py: 'sì miàn Chǔ gē', vi: 'Tứ diện Sở ca', mean: 'bốn mặt vang tiếng hát Sở – bị cô lập, mất lòng quân',
    story: 'Ở Cai Hạ năm 202 TCN, quân Hán bốn mặt hát dân ca Sở. Hạng Vũ tưởng đất Sở đã mất, quân Sở rã lòng.' },
  lygian: { zh: '离间计', py: 'líjiàn jì', vi: 'Ly gián kế', mean: 'kế gieo nghi ngờ, chia rẽ địch',
    story: 'Trần Bình dùng 4 vạn cân vàng gieo nghi ngờ giữa Hạng Vũ và Phạm Tăng; Phạm Tăng bỏ đi rồi mất trên đường về.' },
  thapdien: { zh: '十面埋伏', py: 'shí miàn mái fú', vi: 'Thập diện mai phục', mean: 'mai phục mười mặt',
    story: 'Tương truyền Hàn Tín bày mười mặt phục binh vây Hạng Vũ ở Cai Hạ; khúc tỳ bà cùng tên kể lại trận đánh này.' },
  dada: { zh: '多多益善', py: 'duō duō yì shàn', vi: 'Đa đa ích thiện', mean: 'càng nhiều càng tốt',
    story: 'Lưu Bang hỏi mình cầm được bao nhiêu quân. Hàn Tín đáp: bệ hạ cầm được 10 vạn, còn thần thì càng nhiều càng tốt.' },
  uocphap: { zh: '约法三章', py: 'yuē fǎ sān zhāng', vi: 'Ước pháp tam chương', mean: 'giao ước ba điều luật',
    story: 'Vào Hàm Dương, Lưu Bang bỏ luật hà khắc nhà Tần, chỉ giữ ba điều: giết người phải chết, đánh người và trộm cắp phải chịu tội. Dân Tần rất mừng.' },
  vantru: { zh: '运筹帷幄', py: 'yùn chóu wéi wò', vi: 'Vận trù duy ác', mean: 'bày mưu trong trướng',
    story: 'Lưu Bang khen Trương Lương: bày mưu trong trướng mà quyết thắng ngoài nghìn dặm.' },
  nhatnac: { zh: '一诺千金', py: 'yí nuò qiān jīn', vi: 'Nhất nặc thiên kim', mean: 'một lời hứa đáng nghìn vàng',
    story: 'Người đời nói: được trăm cân vàng không bằng được một lời hứa của Quý Bố – tướng Sở nổi tiếng giữ chữ tín.' },
  quyentho: { zh: '卷土重来', py: 'juǎn tǔ chóng lái', vi: 'Quyển thổ trùng lai', mean: 'cuốn đất quay lại – thất bại rồi gây dựng lại',
    story: 'Thơ Đỗ Mục đề ở đình Ô Giang: con em Giang Đông nhiều người tài, cuốn đất quay lại chưa biết chừng.' },
  ycam: { zh: '衣锦还乡', py: 'yī jǐn huán xiāng', vi: 'Ý cẩm hoàn hương', mean: 'mặc áo gấm về làng',
    story: 'Hạng Vũ nói: giàu sang mà không về quê thì như mặc áo gấm đi đêm, ai biết. Vì thế ông bỏ Quan Trung, về đóng đô ở Bành Thành.' },
  vaynguy: { zh: '围魏救赵', py: 'wéi Wèi jiù Zhào', vi: 'Vây Ngụy cứu Triệu', mean: 'vây Ngụy để cứu Triệu – đánh vào gốc để địch phải quay về',
    story: 'Năm 353 TCN, Tôn Tẫn không đến Hàm Đan cứu Triệu mà đánh thẳng Đại Lương nước Ngụy, buộc quân Ngụy bỏ vây quay về.' },
  bachien: { zh: '不战而屈人之兵', py: 'bú zhàn ér qū rén zhī bīng', vi: 'Bất chiến nhi khuất nhân chi binh', mean: 'không đánh mà khuất phục được quân địch',
    story: 'Binh pháp Tôn Tử: trăm trận trăm thắng chưa phải giỏi nhất; không đánh mà khuất phục được quân địch mới là giỏi nhất.' },
  hangtrang: { zh: '项庄舞剑', py: 'Xiàng Zhuāng wǔ jiàn', vi: 'Hạng Trang vũ kiếm', mean: 'Hạng Trang múa kiếm – bề ngoài một đằng, ý thật một nẻo',
    story: 'Ở Hồng Môn yến, Hạng Trang múa kiếm chúc rượu nhưng ý muốn giết Bái Công Lưu Bang ("ý tại Bái Công").' },
  batxi: { zh: '拔帜易帜', py: 'bá zhì yì zhì', vi: 'Bạt xí dịch xí', mean: 'nhổ cờ địch, cắm cờ mình',
    story: 'Ở Tỉnh Hình, Hàn Tín sai 2.000 kỵ binh lẻn vào doanh Triệu nhổ cờ Triệu, cắm cờ đỏ Hán; quân Triệu tưởng doanh đã mất, tan vỡ.' },
  thenhu: { zh: '势如破竹', py: 'shì rú pò zhú', vi: 'Thế như phá trúc', mean: 'thế mạnh như chẻ tre', story: 'Đánh thẳng một mạch, địch vỡ như tre bị chẻ.' },
  hoanhtao: { zh: '横扫千军', py: 'héng sǎo qiān jūn', vi: 'Hoành tảo thiên quân', mean: 'quét ngang nghìn quân', story: 'Một đòn quét ngang, đánh bạt cả đám đông.' },
  lucbat: { zh: '力拔山兮', py: 'lì bá shān xī', vi: 'Lực bạt sơn hề', mean: 'sức nhổ được núi',
    story: 'Câu mở đầu bài ca Cai Hạ của Hạng Vũ: "Sức nhổ núi chừ, khí trùm đời" (力拔山兮气盖世 lì bá shān xī qì gài shì).' },
  khithon: { zh: '气吞山河', py: 'qì tūn shān hé', vi: 'Khí thôn sơn hà', mean: 'khí thế nuốt cả núi sông', story: 'Khí phách lớn lao, át cả trời đất.' },
  tienphat: { zh: '先发制人', py: 'xiān fā zhì rén', vi: 'Tiên phát chế nhân', mean: 'ra tay trước thì chế ngự được người',
    story: 'Năm 209 TCN, Hạng Lương nói: ra tay trước thì chế ngự được người, ra tay sau thì bị người chế ngự.' },
  dinhu: { zh: '以柔克刚', py: 'yǐ róu kè gāng', vi: 'Dĩ nhu khắc cương', mean: 'lấy mềm thắng cứng', story: 'Mềm dẻo mà hoá giải sức mạnh của đối phương.' },
  haonhien: { zh: '浩然正气', py: 'hào rán zhèng qì', vi: 'Hạo nhiên chính khí', mean: 'chính khí lồng lộng', story: 'Mạnh Tử nói người quân tử nuôi dưỡng "khí hạo nhiên" – thứ khí chí lớn, chí cương.' },
  nhattrich: { zh: '一掷千金', py: 'yí zhì qiān jīn', vi: 'Nhất trịch thiên kim', mean: 'ném một lần nghìn vàng', story: 'Tiêu vàng không tiếc tay.' },
  kyhoa: { zh: '奇货可居', py: 'qí huò kě jū', vi: 'Kỳ hóa khả cư', mean: 'hàng hiếm nên giữ lại – đầu tư vào thứ hiếm có',
    story: 'Lã Bất Vi – đại thương nhân đất Dương Địch – gặp công tử Dị Nhân của Tần làm con tin ở Hàm Đan, nói "đây là món hàng lạ nên giữ", rồi giúp Dị Nhân làm vua Tần.' },
  quocsi: { zh: '国士无双', py: 'guó shì wú shuāng', vi: 'Quốc sĩ vô song', mean: 'kẻ sĩ của nước, có một không hai',
    story: 'Tiêu Hà nói với Lưu Bang: các tướng dễ kiếm, còn Hàn Tín là quốc sĩ vô song. Muốn tranh thiên hạ thì không thể thiếu ông.' },
  tieuha: { zh: '萧何月下追韩信', py: 'Xiāo Hé yuè xià zhuī Hán Xìn', vi: 'Tiêu Hà nguyệt hạ truy Hàn Tín', mean: 'Tiêu Hà dưới trăng đuổi theo Hàn Tín',
    story: 'Hàn Tín bỏ đi vì không được trọng dụng; Tiêu Hà không kịp báo, một mình cưỡi ngựa dưới trăng đuổi theo kéo ông về.' },
  manhtu: { zh: '明修栈道，暗度陈仓', py: 'míng xiū zhàndào, àn dù Chéncāng', vi: 'Minh tu sạn đạo, ám độ Trần Thương', mean: 'ngoài mặt sửa đường sạn đạo, ngầm vượt Trần Thương',
    story: 'Giả làm một việc để che mắt, ngầm làm việc khác.' },
  daoto: { zh: '人为刀俎，我为鱼肉', py: 'rén wéi dāozǔ, wǒ wéi yúròu', vi: 'Nhân vi đao trở, ngã vi ngư nhục', mean: 'người là dao thớt, ta là cá thịt',
    story: 'Ở Hồng Môn yến, Phàn Khoái khuyên Lưu Bang trốn về: lúc này người ta là dao thớt, mình là cá thịt, còn chần chừ gì nữa.' },
  sohe: { zh: '楚河汉界', py: 'Chǔ hé Hàn jiè', vi: 'Sở hà Hán giới', mean: 'sông Sở, biên Hán',
    story: 'Năm 203 TCN, Hán Sở giảng hòa, lấy kênh Hồng Câu làm ranh giới. Bàn cờ tướng ngày nay vẫn ghi bốn chữ này ở giữa.' },
  biecco: { zh: '霸王别姬', py: 'Bàwáng bié Jī', vi: 'Bá Vương biệt Cơ', mean: 'Bá Vương từ biệt Ngu Cơ', story: 'Đêm ở Cai Hạ, Hạng Vũ uống rượu trong trướng, hát bài ca Cai Hạ từ biệt Ngu Cơ.' },
  thangbai: { zh: '胜败兵家事不期', py: 'shèng bài bīngjiā shì bù qī', vi: 'Thắng bại binh gia sự bất kỳ', mean: 'thắng thua là việc nhà binh, khó lường trước',
    story: 'Câu đầu bài thơ Đỗ Mục đề ở đình Ô Giang, tiếc cho Hạng Vũ.' },
  thucsu: { zh: '取而代之', py: 'qǔ ér dài zhī', vi: 'Thủ nhi đại chi', mean: 'lấy mà thay vào', story: 'Hạng Vũ thuở nhỏ thấy Tần Thủy Hoàng đi tuần, nói: "Người kia có thể lấy mà thay được".' },
  lehien: { zh: '礼贤下士', py: 'lǐ xián xià shì', vi: 'Lễ hiền hạ sĩ', mean: 'trọng người hiền, khiêm nhường với kẻ sĩ', story: 'Bậc quân vương biết hạ mình đón người tài.' },
  dalang: { zh: '夜郎自大', py: 'Yèláng zì dà', vi: 'Dạ Lang tự đại', mean: 'nước Dạ Lang tự cho mình lớn – kẻ hiểu biết hẹp mà kiêu ngạo',
    story: 'Sứ Hán đến, vua Dạ Lang hỏi: "Hán với ta, nước nào lớn hơn?" – vì không biết thiên hạ rộng lớn đến đâu.' },
  hoathan: { zh: '和亲', py: 'héqīn', vi: 'Hòa thân', mean: 'kết thông gia để giữ hòa',
    story: 'Sau khi bị Hung Nô vây ở núi Bạch Đăng (200 TCN), nhà Hán gả công chúa và gửi lụa, rượu, gạo cho Thiền Vu để giữ yên biên giới.' },
  diabanh: { zh: '地者国之本也', py: 'dì zhě, guó zhī běn yě', vi: 'Địa giả quốc chi bản dã', mean: 'đất đai là gốc của nước',
    story: 'Đông Hồ đòi ngựa quý và vợ, Mặc Đốn đều cho; khi Đông Hồ đòi đất, Mặc Đốn nói câu này rồi đem quân diệt Đông Hồ.' },
  sichou: { zh: '丝绸之路', py: 'Sīchóu zhī lù', vi: 'Con đường tơ lụa', mean: 'đường buôn tơ lụa từ Trung Hoa sang phương Tây',
    story: 'Trương Khiên đi sứ Tây Vực (138–126 TCN) mở đường cho các đoàn buôn tơ lụa, ngựa, ngọc qua sa mạc.' },
  tudai: { zh: '四大发明', py: 'sì dà fāmíng', vi: 'Tứ đại phát minh', mean: 'bốn phát minh lớn',
    story: 'Giấy, in ấn, thuốc súng và la bàn – bốn phát minh của Trung Hoa xưa làm thay đổi thế giới.' },
  xungde: { zh: '称帝', py: 'chēng dì', vi: 'Xưng đế', mean: 'lên ngôi hoàng đế',
    story: 'Năm 202 TCN, sau khi Hạng Vũ mất, Lưu Bang lên ngôi hoàng đế bên bờ sông Tỵ (đất Định Đào), mở nhà Hán.' },
  tuphuc: { zh: '徐福东渡', py: 'Xú Fú dōng dù', vi: 'Từ Phúc đông độ', mean: 'Từ Phúc vượt biển sang phía đông',
    story: 'Phương sĩ Từ Phúc được Tần Thủy Hoàng sai ra biển tìm thuốc trường sinh rồi không trở về; truyền thuyết kể ông đến Nhật Bản.' },
  nothan: { zh: '金龟神弩', py: 'jīnguī shénnǔ', vi: 'Nỏ thần Kim Quy', mean: 'cây nỏ thần có lẫy là móng rùa vàng',
    story: 'Truyền thuyết Việt: thần Kim Quy giúp An Dương Vương xây thành Cổ Loa và cho móng làm lẫy nỏ; Trọng Thủy lấy Mỵ Châu rồi đánh tráo lẫy nỏ, Âu Lạc mất nước.' },
  nhatban: { zh: '一本万利', py: 'yì běn wàn lì', vi: 'Nhất bản vạn lợi', mean: 'một vốn vạn lời', story: 'Bỏ ít mà thu lớn.' },
  phongthu: { zh: '丰收', py: 'fēngshōu', vi: 'Phong thu', mean: 'được mùa', story: 'Mùa thu lúa chín đầy đồng.' }
};

/* ---------- mưu kế (thẻ) ---------- */
export const CARDS = {
  phaphu: { cy: 'phaphu', tgt: 'army', eff: 'Một đạo quân của ta: trận tới sức đánh ×1,5, sĩ khí đầy, không được rút lui.' },
  amdo: { cy: 'amdo', tgt: 'army', eff: 'Một đạo quân của ta: tháng này đi thêm 2 bước, trận tới địch mất lợi thế tường thành.' },
  boithuy: { cy: 'boithuy', tgt: 'army', eff: 'Một đạo quân của ta: trận tới sức đánh +35%, sĩ khí đầy.' },
  tudien: { cy: 'tudien', tgt: 'eprov', eff: 'Một thành địch: quân địch ở đó mất 30% và mất nhiều sĩ khí.' },
  lygian: { cy: 'lygian', tgt: 'faction', eff: 'Một nước địch: tướng và mưu sĩ mất lòng trung, bạn bè của họ nghi kỵ họ.' },
  thapdien: { cy: 'thapdien', tgt: 'prov', eff: 'Một thành của ta: đạo quân địch tới đánh sẽ trúng phục binh (sức ×0,6, mất thêm quân).' },
  dada: { cy: 'dada', tgt: 'prov', eff: 'Một thành của ta: chiêu ngay 5.000 bộ binh, 2.000 cung nỏ, không tốn vàng.' },
  uocphap: { cy: 'uocphap', tgt: 'none', eff: 'Mọi thành của ta: dân tâm +25.' },
  vantru: { cy: 'vantru', tgt: 'none', eff: 'Rút thêm 2 mưu kế.' },
  nhatnac: { cy: 'nhatnac', tgt: 'faction', eff: 'Một nước: quan hệ +40, dễ kết đồng minh.' },
  quyentho: { cy: 'quyentho', tgt: 'prov', eff: 'Một thành của ta: dựng ngay đạo quân 8.000 bộ binh, 2.000 kỵ binh.' },
  ycam: { cy: 'ycam', tgt: 'none', eff: 'Danh vọng +15, kinh đô và các thành lân cận dân tâm +20.' },
  vaynguy: { cy: 'vaynguy', tgt: 'faction', eff: 'Một nước địch: mọi đạo quân của họ bỏ vây, kéo về giữ kinh đô.' },
  bachien: { cy: 'bachien', tgt: 'eprov', eff: 'Một thành địch kề quân ta: có thể đầu hàng không cần đánh (theo thế mạnh và danh vọng).' },
  hangtrang: { cy: 'hangtrang', tgt: 'earmy', eff: 'Một đạo quân địch: hoảng sợ, mất 40 sĩ khí và 10% quân.' },
  batxi: { cy: 'batxi', tgt: 'eprov', eff: 'Một thành địch: quân giữ thành hoảng loạn, tháng này sức thủ chỉ còn một nửa.' }
};

/* ---------- vật phẩm ---------- */
export const ITEMS = {
  bavuongkich: { vi: 'Bá Vương kích', zh: '霸王戟', py: 'Bàwáng jǐ', mean: 'cây kích của Bá Vương', slot: 'vk', bon: { wu: 8 } },
  otruy: { vi: 'Ô Truy', zh: '乌骓', py: 'Wūzhuī', mean: 'ngựa ô lông chấm trắng của Hạng Vũ', slot: 'ngua', bon: { wu: 2, mv: 1 } },
  thieuGiap: { vi: 'Thiết giáp', zh: '铁甲', py: 'tiějiǎ', mean: 'áo giáp sắt', slot: 'giap', bon: { hp: 120 } },
  daiA: { vi: 'Thái A kiếm', zh: '泰阿剑', py: 'Tài\'ē jiàn', mean: 'kiếm báu Thái A của nước Sở', slot: 'vk', bon: { wu: 6 } },
  tothu: { vi: 'Tố thư', zh: '素书', py: 'Sùshū', mean: 'sách lụa tương truyền Hoàng Thạch Công trao Trương Lương', slot: 'bao', bon: { tri: 8 } },
  tonbinh: { vi: 'Binh pháp Tôn Tử', zh: '孙子兵法', py: 'Sūnzǐ bīngfǎ', mean: 'sách binh pháp của Tôn Tử', slot: 'bao', bon: { tong: 6 } },
  lungmax: { vi: 'Ngựa Lũng Tây', zh: '陇西马', py: 'Lǒngxī mǎ', mean: 'ngựa tốt đất Lũng Tây', slot: 'ngua', bon: { mv: 1 } },
  ngocbich: { vi: 'Hòa thị bích', zh: '和氏璧', py: 'Héshì bì', mean: 'viên ngọc bích họ Hòa', slot: 'bao', bon: { chinh: 6, pres: 1 } },
  dagiap: { vi: 'Giáp da tê', zh: '犀甲', py: 'xījiǎ', mean: 'giáp da tê giác của nước Sở', slot: 'giap', bon: { hp: 80, wu: 1 } },
  hanhuyet: { vi: 'Ngựa hãn huyết', zh: '汗血马', py: 'hànxuè mǎ', mean: 'ngựa Đại Uyển, mồ hôi đỏ như máu', slot: 'ngua', bon: { wu: 3, mv: 1 } },
  kiman: { vi: 'Kim ấn', zh: '金印', py: 'jīnyìn', mean: 'ấn vàng ban cho vua chư hầu', slot: 'bao', bon: { chinh: 6, pres: 1 } },
  kiemthep: { vi: 'Kiếm thép Uyển', zh: '宛剑', py: 'Wǎn jiàn', mean: 'kiếm rèn ở đất Uyển', slot: 'vk', bon: { wu: 4 } }
};
export const SLOTS = { vk: 'Vũ khí', giap: 'Giáp', ngua: 'Ngựa', bao: 'Bảo vật' };

/* ---------- chiêu đấu tướng theo kiểu người (cy = khoá thành ngữ) ---------- */
export const DUEL_SKILLS = {
  hangvu: [{ cy: 'thenhu', k: 'dash' }, { cy: 'hoanhtao', k: 'spin' }, { cy: 'lucbat', k: 'slam' }],
  vo: [{ cy: 'thenhu', k: 'dash' }, { cy: 'hoanhtao', k: 'spin' }, { cy: 'khithon', k: 'slam' }],
  nho: [{ cy: 'tienphat', k: 'dash' }, { cy: 'dinhu', k: 'parry' }, { cy: 'haonhien', k: 'wave' }],
  thuong: [{ cy: 'tienphat', k: 'dash' }, { cy: 'nhatban', k: 'coins' }, { cy: 'nhattrich', k: 'rain' }],
  dan: [{ cy: 'thenhu', k: 'dash' }, { cy: 'hoanhtao', k: 'spin' }, { cy: 'khithon', k: 'slam' }]
};
/* kỹ năng chỉ huy của chủ tướng (cấp 0–3) */
export const CMD_SKILLS = {
  tri: { vi: 'Trị quân', zh: '治军', py: 'zhìjūn', mean: 'trị quân', eff: 'Tiền lương nuôi quân giảm 10% mỗi cấp.' },
  uy: { vi: 'Uy danh', zh: '威名', py: 'wēimíng', mean: 'tiếng tăm uy vũ', eff: 'Địch đối đầu đạo quân của chủ tướng mất 6 sĩ khí mỗi cấp.' },
  tam: { vi: 'Nhân tâm', zh: '人心', py: 'rénxīn', mean: 'lòng người', eff: 'Dân tâm mọi thành hồi thêm 2 mỗi tháng, mỗi cấp.' }
};

/* bài thơ Đỗ Mục đề ở đình Ô Giang (dùng cho màn thua) */
export const POEM = [
  { zh: '胜败兵家事不期，', py: 'Shèng bài bīngjiā shì bù qī,', vi: 'Thắng thua là việc nhà binh khó lường,' },
  { zh: '包羞忍耻是男儿。', py: 'bāo xiū rěn chǐ shì nán\'ér.', vi: 'nén thẹn chịu nhục mới là đấng nam nhi.' },
  { zh: '江东子弟多才俊，', py: 'Jiāngdōng zǐdì duō cáijùn,', vi: 'Con em Giang Đông nhiều người tài giỏi,' },
  { zh: '卷土重来未可知。', py: 'juǎn tǔ chóng lái wèi kě zhī.', vi: 'cuốn đất quay lại, chưa biết chừng.' }
];

/* các bước dựng sa bàn (mỗi bước một chữ) */
export const BOOT_STEPS = [
  { zh: '天', py: 'tiān', vi: 'trời' }, { zh: '地', py: 'dì', vi: 'đất' }, { zh: '山', py: 'shān', vi: 'núi' }, { zh: '河', py: 'hé', vi: 'sông' },
  { zh: '城', py: 'chéng', vi: 'thành' }, { zh: '兵', py: 'bīng', vi: 'quân' }
];

/* ======================= PHẦN 2 · châu Á, sáng kiến, thăng quan ======================= */
export const REGIONS = { tn: 'Trung Nguyên', bac: 'Phương Bắc', tay: 'Tây Vực – Trung Á', tang: 'Cao nguyên', tnam: 'Tây Nam Di', nam: 'Lĩnh Nam – Âu Lạc', dong: 'Đông Bắc – Triều Tiên', oa: 'Đông Doanh (Nhật Bản)', an: 'Thân Độc (Ấn Độ)' };
/* đặc tính phe */
export const TRAITS = {
  kyxa: { vi: 'Cung kỵ thảo nguyên', zh: '骑射', py: 'qíshè', mean: 'cưỡi ngựa bắn cung', eff: 'Kỵ binh mạnh hơn 30%.' },
  hanhuyet: { vi: 'Ngựa hãn huyết', zh: '汗血马', py: 'hànxuè mǎ', mean: 'ngựa mồ hôi như máu', eff: 'Kỵ binh mạnh hơn 35%.' },
  nothan: { vi: 'Nỏ thần', zh: '神弩', py: 'shénnǔ', mean: 'cây nỏ thần', eff: 'Cung nỏ mạnh hơn 20%; giữ thành Cổ Loa thì cung nỏ mạnh gấp rưỡi (khi nỏ thần còn).' },
  tuongbinh: { vi: 'Tượng binh', zh: '象兵', py: 'xiàngbīng', mean: 'quân cưỡi voi', eff: 'Bộ binh mạnh hơn 15% (voi chiến).' },
  phalanx: { vi: 'Thế trận phalanx', zh: '方阵', py: 'fāngzhèn', mean: 'thế trận vuông của người Hy Lạp', eff: 'Bộ binh mạnh hơn 20%.' }
};
/* đường thông qua đèo, sa mạc (luôn đi được) và eo biển (cần Lâu thuyền, trừ nước giỏi đi biển) */
export const ROUTES = [
  ['donhoang', 'laulan', 'Ngọc Môn quan'], ['laulan', 'xasu'], ['xasu', 'yenky'], ['yenky', 'khautu'], ['khautu', 'soluc'], ['soluc', 'vudien'], ['vudien', 'laulan', 'đường nam sa mạc'],
  ['soluc', 'quyson', 'đèo Terek'], ['khautu', 'xichcoc', 'đèo Thiên Sơn'], ['xasu', 'huuhien'], ['quyson', 'khangcu'], ['quyson', 'lamthi'], ['lamthi', 'dacxoa', 'đèo Khyber'],
  ['soluc', 'ketan', 'đèo Huyền Độ'], ['ketan', 'dacxoa'], ['vudien', 'tuonghung'], ['tuonghung', 'nhalung'], ['nhalung', 'thanhhai'], ['nhalung', 'hoathi', 'đường qua Nepal'],
  ['ailao', 'damma', 'đường Thân Độc qua Miến Điện'], ['noquoc', 'xuatvan', 'eo Quan Môn'], ['catbi', 'ydu', 'biển Nội Hải'], ['noquoc', 'ydu'], ['chieuvu', 'donhoang'], ['huudo', 'chieuvu'],
  ['yle', 'xichcoc'], ['yle', 'huuhien'], ['khangcu', 'xichcoc'], ['thanhhai', 'lungtay'], ['dien', 'cungdo'], ['cungdo', 'thanhdo'], ['ailao', 'dien'], ['phiennung', 'truongsa', 'đèo Nam Lĩnh'],
  ['quelam', 'truongsa', 'kênh Linh Cừ'], ['tayau', 'quelam'], ['dinhlinh', 'longthanh'], ['tucthan', 'phudu'], ['octhu', 'lamdon'], ['hadi', 'maoda']
];
export const STRAITS = [['bienhan', 'noquoc', 'eo Đối Mã'], ['donglai', 'tuongbinh', 'eo Bột Hải'], ['hungtap', 'ydu', 'eo Phong Dư']];

/* sáng kiến: era 0 = đương thời, 1 = sắp tới, 2 = vượt thời đại, 3 = vượt rất xa. need = điều kiện trước */
export const TECH_BRANCH = { kim: 'Luyện kim', dao: 'Giao thông', thuy: 'Thủy lợi', nong: 'Nông nghiệp', binh: 'Binh khí', van: 'Văn minh' };
export const TECHS = {
  yetie: { b: 'kim', zh: '冶铁', py: 'yětiě', vi: 'Luyện sắt', era: 0, cost: 25, eff: 'Bộ binh mạnh hơn 10%.', hist: 'Trung Quốc biết đúc gang, rèn sắt từ thời Xuân Thu – Chiến Quốc (khoảng thế kỷ 6–5 TCN).' },
  bailian: { b: 'kim', zh: '百炼钢', py: 'bǎiliàn gāng', vi: 'Bách luyện cương', era: 1, cost: 70, need: 'yetie', eff: 'Mọi binh chủng mạnh hơn 12%.', hist: 'Thép rèn trăm lần – phổ biến thời Đông Hán (thế kỷ 1–2).' },
  shuipai: { b: 'kim', zh: '水排', py: 'shuǐpái', vi: 'Thủy bài', era: 2, cost: 95, need: 'bailian', eff: 'Chiêu quân rẻ hơn 20%, vàng +10%.', hist: 'Ống bễ chạy bằng sức nước, quan thái thú Đỗ Thi chế ra năm 31.' },
  guangang: { b: 'kim', zh: '灌钢法', py: 'guàngāng fǎ', vi: 'Quán cương pháp', era: 3, cost: 150, need: 'shuipai', eff: 'Mọi binh chủng mạnh hơn 18%.', hist: 'Luyện thép bằng cách rót gang lỏng vào sắt mềm – thời Nam Bắc triều (thế kỷ 6).' },
  chidao: { b: 'dao', zh: '驰道', py: 'chídào', vi: 'Trì đạo', era: 0, cost: 30, eff: 'Quân đi trong đất mình thêm 1 bước mỗi tháng.', hist: 'Hệ thống đường cái của Tần Thủy Hoàng, làm từ năm 220 TCN.' },
  zhandao: { b: 'dao', zh: '栈道', py: 'zhàndào', vi: 'Sạn đạo', era: 0, cost: 25, eff: 'Sửa sạn đạo: mở lại đường Nam Trịnh – Phế Khâu và Tây Thành – Phế Khâu.', hist: 'Đường ván gỗ bám vách núi Tần Lĩnh; Lưu Bang cho đốt sạn đạo năm 206 TCN.' },
  louchuan: { b: 'dao', zh: '楼船', py: 'lóuchuán', vi: 'Lâu thuyền', era: 1, cost: 45, eff: 'Vượt eo biển: sang Nhật Bản, qua Bột Hải.', hist: 'Thuyền chiến nhiều tầng của nhà Hán, dùng đánh Nam Việt, Triều Tiên (thế kỷ 2 TCN).' },
  madeng: { b: 'dao', zh: '马镫', py: 'mǎdèng', vi: 'Mã đăng (bàn đạp ngựa)', era: 2, cost: 110, need: 'chidao', eff: 'Kỵ binh mạnh hơn 25%.', hist: 'Bàn đạp ngựa đủ đôi xuất hiện ở Trung Quốc khoảng thế kỷ 4.' },
  zhengguo: { b: 'thuy', zh: '郑国渠', py: 'Zhèngguó qú', vi: 'Trịnh Quốc cừ', era: 0, cost: 30, eff: 'Lương +15%.', hist: 'Kênh tưới do Trịnh Quốc làm cho nước Tần năm 246 TCN, biến Quan Trung thành đất lúa.' },
  dujiang: { b: 'thuy', zh: '都江堰', py: 'Dūjiāngyàn', vi: 'Đô Giang Yển', era: 0, cost: 35, need: 'zhengguo', eff: 'Lương +15% nữa.', hist: 'Công trình chia nước sông Mân của Lý Băng (khoảng 256 TCN), đến nay vẫn dùng.' },
  lingqu: { b: 'thuy', zh: '灵渠', py: 'Língqú', vi: 'Linh Cừ', era: 0, cost: 40, need: 'zhengguo', eff: 'Chở lương bằng kênh: nuôi quân tốn ít lương hơn 15%.', hist: 'Kênh nối sông Tương với sông Ly do nhà Tần đào năm 214 TCN để đánh xuống Lĩnh Nam.' },
  longgu: { b: 'thuy', zh: '龙骨车', py: 'lónggǔchē', vi: 'Long cốt xa', era: 2, cost: 100, need: 'dujiang', eff: 'Lương +25%.', hist: 'Guồng đạp nước xích, có từ thời Đông Hán, Mã Quân cải tiến ở thế kỷ 3.' },
  niugeng: { b: 'nong', zh: '牛耕', py: 'niúgēng', vi: 'Ngưu canh', era: 0, cost: 20, eff: 'Lương +10%.', hist: 'Cày bằng trâu bò có từ thời Xuân Thu.' },
  daitian: { b: 'nong', zh: '代田法', py: 'dàitián fǎ', vi: 'Đại điền pháp', era: 1, cost: 55, need: 'niugeng', eff: 'Lương +15%.', hist: 'Cách luân canh luống – rãnh của Triệu Quá thời Hán Vũ Đế (khoảng 89 TCN).' },
  changping: { b: 'nong', zh: '常平仓', py: 'chángpíng cāng', vi: 'Thường bình thương', era: 1, cost: 50, need: 'niugeng', eff: 'Kho lương chứa thêm 60%.', hist: 'Kho bình ổn giá lúa do Cảnh Thọ Xương đề xuất năm 54 TCN.' },
  zhancheng: { b: 'nong', zh: '占城稻', py: 'Zhànchéng dào', vi: 'Lúa Chiêm Thành', era: 3, cost: 140, need: 'daitian', eff: 'Lương +35%.', hist: 'Giống lúa chín sớm từ Chiêm Thành, nhà Tống đem về trồng năm 1012.' },
  liannu: { b: 'binh', zh: '连弩', py: 'liánnǔ', vi: 'Liên nỏ', era: 0, cost: 35, eff: 'Cung nỏ mạnh hơn 20%.', hist: 'Nỏ bắn liên tiếp đã có từ thời Chiến Quốc; truyền thuyết Việt kể Cao Lỗ chế nỏ bắn một lần nhiều mũi.' },
  toushi: { b: 'binh', zh: '投石车', py: 'tóushíchē', vi: 'Xe bắn đá', era: 0, cost: 45, eff: 'Khi ta công thành, tường địch chỉ còn nửa tác dụng.', hist: 'Máy ném đá kéo bằng người đã được sách Mặc Tử nhắc tới (thời Chiến Quốc).' },
  huoyao: { b: 'binh', zh: '火药', py: 'huǒyào', vi: 'Hỏa dược', era: 3, cost: 160, need: 'toushi', eff: 'Công thành mạnh thêm 30%, mọi binh chủng +10%.', hist: 'Thuốc súng do các nhà luyện đan đời Đường tìm ra (khoảng thế kỷ 9).' },
  huochong: { b: 'binh', zh: '火铳', py: 'huǒchòng', vi: 'Hỏa súng', era: 3, cost: 220, need: 'huoyao', eff: 'Mọi binh chủng mạnh hơn 25%.', hist: 'Súng ống bằng đồng xuất hiện đời Nguyên (thế kỷ 13).' },
  sinan: { b: 'van', zh: '司南', py: 'sīnán', vi: 'Tư nam', era: 0, cost: 20, eff: 'Thương lộ thêm 20% vàng.', hist: 'Thìa đá nam châm chỉ hướng nam, được nhắc tới từ thời Chiến Quốc.' },
  zaozhi: { b: 'van', zh: '造纸术', py: 'zàozhǐ shù', vi: 'Tạo chỉ thuật (làm giấy)', era: 2, cost: 80, eff: 'Sáng kiến đến nhanh hơn 50%, dân tâm +5.', hist: 'Thái Luân cải tiến cách làm giấy năm 105 – một trong Tứ đại phát minh.' },
  yinshua: { b: 'van', zh: '印刷术', py: 'yìnshuā shù', vi: 'Ấn loát thuật (in ấn)', era: 3, cost: 150, need: 'zaozhi', eff: 'Mưu kế đến nhanh hơn, danh vọng +10.', hist: 'In khắc gỗ từ đời Đường, Tất Thăng chế chữ rời khoảng năm 1040 – một trong Tứ đại phát minh.' },
  zhinan: { b: 'van', zh: '指南针', py: 'zhǐnánzhēn', vi: 'Chỉ nam châm (la bàn)', era: 3, cost: 120, need: 'sinan', eff: 'Thương lộ gấp đôi vàng; vượt biển không cần Lâu thuyền.', hist: 'La bàn kim từ đời Tống dùng đi biển – một trong Tứ đại phát minh.' }
};
export const ERA_VI = ['Đương thời', 'Sắp tới', 'Vượt thời đại', 'Vượt rất xa'];

/* thăng quan: chúa (tước hiệu) và người phò tá (theo gia thế) */
export const RANKS = {
  chua: [
    { vi: 'Hào kiệt', zh: '豪杰', py: 'háojié', mean: 'người tài giỏi nổi lên' },
    { vi: 'Hầu', zh: '侯', py: 'hóu', mean: 'tước hầu' },
    { vi: 'Vương', zh: '王', py: 'wáng', mean: 'vua một nước' },
    { vi: 'Bá vương', zh: '霸王', py: 'bàwáng', mean: 'vua đứng đầu chư hầu' },
    { vi: 'Hoàng đế', zh: '皇帝', py: 'huángdì', mean: 'vua của cả thiên hạ' }],
  vo: [
    { vi: 'Bách phu trưởng', zh: '百夫长', py: 'bǎifūzhǎng', mean: 'chỉ huy trăm người', merit: 0 },
    { vi: 'Đô úy', zh: '都尉', py: 'dūwèi', mean: 'quan võ chỉ huy một đạo quân', merit: 40 },
    { vi: 'Hiệu úy', zh: '校尉', py: 'xiàowèi', mean: 'quan võ cấp trung', merit: 100 },
    { vi: 'Tướng quân', zh: '将军', py: 'jiāngjūn', mean: 'tướng cầm đại quân', merit: 180 },
    { vi: 'Đại tướng quân', zh: '大将军', py: 'dàjiāngjūn', mean: 'tướng đứng đầu toàn quân', merit: 300 },
    { vi: 'Phong vương', zh: '封王', py: 'fēngwáng', mean: 'được phong làm vua chư hầu', merit: 460 }],
  nho: [
    { vi: 'Thư lại', zh: '书吏', py: 'shūlì', mean: 'người giữ sổ sách', merit: 0 },
    { vi: 'Huyện lệnh', zh: '县令', py: 'xiànlìng', mean: 'quan đứng đầu một huyện', merit: 40 },
    { vi: 'Quận thủ', zh: '郡守', py: 'jùnshǒu', mean: 'quan đứng đầu một quận', merit: 100 },
    { vi: 'Ngự sử đại phu', zh: '御史大夫', py: 'yùshǐ dàfū', mean: 'quan giám sát triều đình', merit: 180 },
    { vi: 'Thừa tướng', zh: '丞相', py: 'chéngxiàng', mean: 'quan đứng đầu trăm quan', merit: 300 },
    { vi: 'Phong vương', zh: '封王', py: 'fēngwáng', mean: 'được phong làm vua chư hầu', merit: 460 }],
  thuong: [
    { vi: 'Công sĩ', zh: '公士', py: 'gōngshì', mean: 'tước thấp nhất trong 20 bậc tước', merit: 0 },
    { vi: 'Đại phu', zh: '大夫', py: 'dàfū', mean: 'tước bậc 5', merit: 40 },
    { vi: 'Ngũ đại phu', zh: '五大夫', py: 'wǔdàfū', mean: 'tước bậc 9', merit: 100 },
    { vi: 'Trị túc đô úy', zh: '治粟都尉', py: 'zhìsù dūwèi', mean: 'quan coi lương thực cả nước', merit: 180 },
    { vi: 'Quan nội hầu', zh: '关内侯', py: 'guānnèi hóu', mean: 'tước bậc 19', merit: 300 },
    { vi: 'Phong vương', zh: '封王', py: 'fēngwáng', mean: 'được phong làm vua chư hầu', merit: 460 }]
};
/* chức võ cho tướng dưới trướng (người chơi phong). cmd = số đạo quân theo dưới quyền (quân đoàn) */
export const GEN_RANKS = [
  { vi: 'Hiệu úy', zh: '校尉', py: 'xiàowèi', mean: 'quan võ cầm một bộ quân', cost: 80, lvl: 1, tong: 3, cmd: 1 },
  { vi: 'Trung lang tướng', zh: '中郎将', py: 'zhōngláng jiàng', mean: 'tướng coi quân hầu cận', cost: 150, lvl: 2, tong: 5, cmd: 1 },
  { vi: 'Tướng quân', zh: '将军', py: 'jiāngjūn', mean: 'tướng cầm đại quân', cost: 240, lvl: 3, tong: 8, cmd: 2 },
  { vi: 'Đại tướng quân', zh: '大将军', py: 'dàjiāngjūn', mean: 'tướng đứng đầu toàn quân', cost: 380, lvl: 5, tong: 12, cmd: 3 }];

/* ---------- phần 3: bộ máy nhà nước Tần – Hán (三公九卿 sān gōng jiǔ qīng · Tam công Cửu khanh) ---------- */
export const OFFICES = {
  thuatuong: { g: 'tc', vi: 'Thừa tướng', zh: '丞相', py: 'chéngxiàng', mean: 'đứng đầu trăm quan', st: 'chinh', eff: 'Vàng và lương mỗi tháng tăng tới 15%.', hist: 'Đứng đầu Tam công, lo việc chính sự cả nước. Tiêu Hà là Thừa tướng đầu tiên của nhà Hán.' },
  thaiuy: { g: 'tc', vi: 'Thái úy', zh: '太尉', py: 'tàiwèi', mean: 'quan võ cao nhất', st: 'tong', eff: 'Mọi đạo quân mạnh hơn tới 10%; mỗi chủ lực cầm thêm 1 đạo quân theo.', hist: 'Coi việc binh trong Tam công. Chu Bột làm Thái úy thời Hán Cao Tổ.' },
  ngusu: { g: 'tc', vi: 'Ngự sử đại phu', zh: '御史大夫', py: 'yùshǐ dàfū', mean: 'quan giám sát trăm quan', st: 'tri', eff: 'Tướng trung thành hơn mỗi tháng; đất rộng bớt hao thu.', hist: 'Thứ ba trong Tam công, giữ phép nước, xét tội quan lại. Chu Xương giữ chức này thời Lưu Bang.' },
  thaithuong: { g: 'ck', vi: 'Thái thường', zh: '太常', py: 'tàicháng', mean: 'coi lễ nghi, học hành', st: 'tri', eff: 'Điểm sáng kiến mỗi tháng tăng tới 25%.', hist: 'Đứng đầu Cửu khanh, coi tế lễ, nhạc, trường Thái học và các bác sĩ (học quan).' },
  langtrung: { g: 'ck', vi: 'Lang trung lệnh', zh: '郎中令', py: 'lángzhōng lìng', mean: 'coi quan hầu cận', st: 'tri', eff: 'Mưu kế đến nhanh hơn 1 tháng; chủ tướng thêm kinh nghiệm.', hist: 'Coi các lang quan hầu trong cung, về sau đổi tên là Quang lộc huân 光禄勋 (guānglù xūn).' },
  veuy: { g: 'ck', vi: 'Vệ úy', zh: '卫尉', py: 'wèiwèi', mean: 'coi quân cấm vệ', st: 'tong', eff: 'Kinh đô thêm thủ binh, tường kinh đô vững hơn.', hist: 'Coi quân giữ cửa cung, tuần canh hoàng thành.' },
  thaibo: { g: 'ck', vi: 'Thái bộc', zh: '太仆', py: 'tàipú', mean: 'coi xe ngựa', st: 'tong', eff: 'Chiêu kỵ binh rẻ hơn tới 15%, kỵ binh mạnh hơn 5%.', hist: 'Coi chuồng ngựa, xe của vua và ngựa nhà nước. Hạ Hầu Anh làm Thái bộc cho Lưu Bang.' },
  dinhuy: { g: 'ck', vi: 'Đình úy', zh: '廷尉', py: 'tíngwèi', mean: 'coi hình ngục', st: 'chinh', eff: 'Dân tâm mọi thành cao hơn, ít nổi loạn.', hist: 'Quan xử án cao nhất. Lý Tư từng làm Đình úy nước Tần.' },
  dienkhach: { g: 'ck', vi: 'Điển khách', zh: '典客', py: 'diǎnkè', mean: 'coi việc tiếp sứ các nước', st: 'chinh', eff: 'Kết minh, giảng hòa, đòi thần phục dễ hơn.', hist: 'Lo việc các nước chư hầu và man di tới chầu, về sau gọi là Đại hồng lư 大鸿胪 (dà hónglú).' },
  tongchinh: { g: 'ck', vi: 'Tông chính', zh: '宗正', py: 'zōngzhèng', mean: 'coi việc họ hàng nhà vua', st: 'chinh', eff: 'Danh vọng tăng dần mỗi tháng.', hist: 'Giữ sổ tông thất, xét việc người trong họ vua.' },
  trituc: { g: 'ck', vi: 'Trị túc nội sử', zh: '治粟内史', py: 'zhìsù nèishǐ', mean: 'coi thóc lúa, thuế khóa', st: 'chinh', eff: 'Lương mỗi tháng tăng tới 12%, kho lương rộng thêm 20%.', hist: 'Coi kho lúa, tiền thuế cả nước, về sau gọi là Đại tư nông 大司农 (dà sīnóng).' },
  thieuphu: { g: 'ck', vi: 'Thiếu phủ', zh: '少府', py: 'shàofǔ', mean: 'coi kho riêng và thợ thủ công', st: 'tri', eff: 'Nâng cấp đội rèn, quân giới, công binh rẻ hơn tới 20%.', hist: 'Coi thuế núi biển, xưởng thợ của triều đình – nơi làm binh khí, đồ dùng cho cung.' }
};
export const GOV_TITLE = { vi: 'Quận thủ', zh: '郡守', py: 'jùnshǒu', mean: 'quan đứng đầu một quận' };
/* tước phong cho bất kỳ ai (tướng, mưu sĩ, hiền sĩ). fief = thực ấp 食邑 (shíyì): thành phong, vàng thành đó giảm */
export const NOBLE = {
  quannoihau: { vi: 'Quan nội hầu', zh: '关内侯', py: 'guānnèi hóu', mean: 'tước hầu không có đất', cost: 160, loyal: 15, keep: .3, title: 0, fief: 0 },
  liethau: { vi: 'Liệt hầu', zh: '列侯', py: 'lièhóu', mean: 'tước hầu có đất phong', cost: 320, loyal: 25, keep: .5, title: 2, fief: .6 },
  vuong: { vi: 'Vương', zh: '王', py: 'wáng', mean: 'vua chư hầu – "dị tính vương" 异姓王 (yìxìng wáng · vua khác họ)', cost: 700, loyal: 35, keep: .8, title: 3, fief: .4, bon: { tong: 6, wu: 3 },
    hist: 'Lưu Bang phong Hàn Tín, Anh Bố, Bành Việt làm vương để thắng Hạng Vũ, rồi lần lượt diệt họ – vua khác họ là con dao hai lưỡi.' }
};
/* quân giới: đội rèn (forge) nâng cấp từng dòng; cấp cao cần sáng kiến (tới bom, súng, hỏa pháo) */
export const FORGE = [
  { vi: 'Lò rèn', zh: '铁匠铺', py: 'tiějiàng pù', mean: 'lò rèn', cost: 150, xuong: 1 },
  { vi: 'Xưởng binh khí', zh: '兵器坊', py: 'bīngqì fāng', mean: 'xưởng làm binh khí', cost: 260, xuong: 1, need: 'yetie' },
  { vi: 'Xưởng luyện thép', zh: '炼钢坊', py: 'liàngāng fāng', mean: 'xưởng luyện thép', cost: 420, xuong: 2, need: 'bailian' },
  { vi: 'Hỏa khí cục', zh: '火器局', py: 'huǒqì jú', mean: 'sở làm hỏa khí', cost: 640, xuong: 3, need: 'huoyao' }];
export const ARMORY = {
  bo: [{ vi: 'Giáp da', zh: '皮甲', py: 'pí jiǎ', k: .06, fg: 1, cost: 120, hist: 'Giáp da trâu sơn mài – loại giáp phổ biến của quân Sở.' },
    { vi: 'Giáp sắt', zh: '铁甲', py: 'tiě jiǎ', k: .08, fg: 2, need: 'yetie', cost: 200, hist: 'Giáp vảy sắt; tượng binh mã Tần Thủy Hoàng mặc giáp kiểu này (bản gốc là đá, da, đồng, sắt).' },
    { vi: 'Mạch đao', zh: '陌刀', py: 'mòdāo', k: .1, fg: 3, need: 'bailian', cost: 320, hist: 'Đao dài hai lưỡi của bộ binh nhà Đường (thế kỷ 7–8), chém được cả người lẫn ngựa.' },
    { vi: 'Chấn thiên lôi (bom)', zh: '震天雷', py: 'zhèntiānléi', k: .14, siege: .2, fg: 4, need: 'huoyao', cost: 480, hist: 'Bom vỏ sắt nhồi thuốc súng, quân Kim dùng giữ thành Biện Kinh năm 1232 – nổ "như sấm rung trời".' }],
  no: [{ vi: 'Lẫy nỏ đồng', zh: '铜弩机', py: 'tóng nǔjī', k: .06, fg: 1, cost: 120, hist: 'Lẫy nỏ đúc đồng có vạch ngắm – đã có từ thời Chiến Quốc.' },
    { vi: 'Cường nỏ', zh: '强弩', py: 'qiángnǔ', k: .08, fg: 2, need: 'liannu', cost: 200, hist: 'Nỏ cứng nhiều thạch, nhà Hán dùng giữ biên chống kỵ binh Hung Nô.' },
    { vi: 'Hỏa tiễn', zh: '火箭', py: 'huǒjiàn', k: .12, fg: 3, need: 'huoyao', cost: 340, hist: 'Mũi tên buộc ống thuốc súng, đời Tống đã dùng nhiều.' },
    { vi: 'Hỏa súng', zh: '火铳', py: 'huǒchòng', k: .22, fg: 4, need: 'huochong', cost: 520, gun: 1, hist: 'Súng đồng đời Nguyên: khẩu súng tay tìm ở Hắc Long Giang được định niên khoảng năm 1288, khẩu có khắc niên hiệu sớm nhất là năm 1298. Từ đây cung nỏ binh thành súng thủ.' }],
  ky: [{ vi: 'Yên ngựa cao', zh: '高桥马鞍', py: 'gāoqiáo mǎ\'ān', k: .06, fg: 1, cost: 120, hist: 'Yên có hai cầu cao giữ người ngồi vững – thời Hán đã có.' },
    { vi: 'Giáp ngựa', zh: '马铠', py: 'mǎkǎi', k: .1, fg: 2, need: 'yetie', cost: 220, hist: 'Giáp che đầu, ngực ngựa – xuất hiện cuối thời Hán, thịnh thời Tam Quốc.' },
    { vi: 'Trọng giáp kỵ', zh: '具装甲骑', py: 'jùzhuāng jiǎqí', k: .14, fg: 3, need: 'madeng', cost: 360, hist: 'Người và ngựa đều mặc giáp kín – kỵ binh nặng thời Nam Bắc triều (thế kỷ 4–6).' }],
  cong: [{ vi: 'Xe phá thành', zh: '冲车', py: 'chōngchē', wall: .15, fg: 1, cost: 150, hist: 'Xe có mái che, đầu gỗ lớn để húc cổng – đã có từ thời Chiến Quốc.' },
    { vi: 'Thang mây', zh: '云梯', py: 'yúntī', wall: .15, fg: 2, cost: 220, hist: 'Thang leo thành có bánh xe; tương truyền Công Thâu Ban chế cho nước Sở.' },
    { vi: 'Hỏa pháo', zh: '火炮', py: 'huǒpào', wall: .35, fg: 4, need: 'huochong', cost: 600, hist: 'Pháo bắn bằng thuốc súng, phát triển mạnh thời Nguyên – Minh.' }]
};
export const ARMORY_LINE = { bo: 'Bộ binh', no: 'Cung nỏ', ky: 'Kỵ binh', cong: 'Công thành' };
/* công trình của công binh 工兵 (gōngbīng) */
export const WORKS = {
  road1: { vi: 'Đường đất nện', zh: '夯土路', py: 'hāngtǔ lù', cost: 80, t: 2, eff: 'Quân qua lại giữa hai thành có đường đi nhanh hơn (chặng còn 0,7 bước).' },
  road2: { vi: 'Đường lát đá', zh: '石板路', py: 'shíbǎn lù', cost: 160, t: 3, eff: 'Chặng giữa hai thành lát đá chỉ còn 0,5 bước.' },
  bridge: { vi: 'Cầu', zh: '桥', py: 'qiáo', cost: 150, t: 3, eff: 'Vượt sông không bị trừ sức khi đánh, đi nhanh như có đường.' }
};
/* hiền sĩ chiêu mộ (tên tự đặt, không phải nhân vật lịch sử) */
export const XG_SUR = [['Trương', '张', 'Zhāng'], ['Vương', '王', 'Wáng'], ['Lý', '李', 'Lǐ'], ['Triệu', '赵', 'Zhào'], ['Trần', '陈', 'Chén'], ['Lưu', '刘', 'Liú'], ['Tôn', '孙', 'Sūn'],
  ['Chu', '周', 'Zhōu'], ['Ngô', '吴', 'Wú'], ['Hà', '何', 'Hé'], ['Mã', '马', 'Mǎ'], ['Đổng', '董', 'Dǒng'], ['Đặng', '邓', 'Dèng'], ['Tạ', '谢', 'Xiè']];
export const XG_GIV = [['Văn', '文', 'wén'], ['Bá', '伯', 'bó'], ['Trọng', '仲', 'zhòng'], ['Khang', '康', 'kāng'], ['Bình', '平', 'píng'], ['Đức', '德', 'dé'], ['Minh', '明', 'míng'],
  ['Tiến', '进', 'jìn'], ['Hùng', '雄', 'xióng'], ['Võ', '武', 'wǔ'], ['Nghĩa', '义', 'yì'], ['Trung', '忠', 'zhōng'], ['Hiền', '贤', 'xián'], ['Tuấn', '俊', 'jùn'], ['Lương', '良', 'liáng']];

for (const f of FACTIONS) if (!f.rg) f.rg = f.neutral ? '' : 'tn';
export const CN_COUNT = PROVS.findIndex(p => p.id === 'longthanh');   // 59 thành đầu là Trung Nguyên

/* ---------- phần 4: khoa học vượt thời đại, đội rèn 5–6, quân giới mới, tài nguyên, công trình mới ---------- */
import { TECHS_ADD, ERA_ADD, FORGE_ADD, ARMORY_ADD, LINE_ADD, RESOURCES, BUILD_ADD } from './data-modern.js';
Object.assign(TECHS, TECHS_ADD); ERA_VI.push(...ERA_ADD); FORGE.push(...FORGE_ADD);
for (const k in ARMORY_ADD) (ARMORY[k] = ARMORY[k] || []).push(...ARMORY_ADD[k]);
Object.assign(ARMORY_LINE, LINE_ADD);
export { RESOURCES, BUILD_ADD };

/* ---------- phần 4: thành, nước, nhân vật của toàn châu Á năm 206 TCN (nối đuôi: thứ tự 126 thành cũ giữ nguyên để ván cũ vẫn đúng) ---------- */
import { PROVS_ASIA, FACTIONS_ASIA, GENS_ASIA, REGIONS_ASIA, RES, ROUTES_ASIA, STRAITS_ASIA, TRAITS_ASIA } from './data-asia.js';
PROVS.push(...PROVS_ASIA); GENS.push(...GENS_ASIA);
FACTIONS.splice(FACTIONS.findIndex(f => f.neutral), 0, ...FACTIONS_ASIA);
Object.assign(REGIONS, REGIONS_ASIA); Object.assign(TRAITS, TRAITS_ASIA); ROUTES.push(...ROUTES_ASIA); STRAITS.push(...STRAITS_ASIA);
/* ---------- phần 6: châu Âu – Bắc Phi năm 206 TCN (nối đuôi sau thành châu Á: ván cũ giữ đúng thứ tự) ---------- */
import { PROVS_EU, FACTIONS_EU, GENS_EU, REGIONS_EU, TRAITS_EU, ROUTES_EU, STRAITS_EU, RES_EU, PATCH_EU, PATCH_GENS_EU, REG_EU, WAR_EU, ALLY_EU, REL_EU } from './data-eu.js';
PROVS.push(...PROVS_EU); GENS.push(...GENS_EU);
FACTIONS.splice(FACTIONS.findIndex(f => f.neutral), 0, ...FACTIONS_EU);
Object.assign(REGIONS, REGIONS_EU); Object.assign(TRAITS, TRAITS_EU); ROUTES.push(...ROUTES_EU); STRAITS.push(...STRAITS_EU);
for (const [id, v] of Object.entries(PATCH_EU)) { const f = FACTIONS.find(x => x.id === id); if (f) Object.assign(f, v); }
for (const [id, v] of Object.entries(PATCH_GENS_EU)) { const g = GENS.find(x => x.id === id); if (g) Object.assign(g, v); }
export const HANSO_DIPLO = { reg: REG_EU, war: WAR_EU, ally: ALLY_EU, rel: REL_EU };   /* quan hệ, thể chế đầu ván của các nước châu Âu (newState thời Hán Sở đọc) */
for (const p of PROVS) p.res = RES[p.id] || RES_EU[p.id] || [];
