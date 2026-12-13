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
  { id: 'nambi', vi: 'Nam Bì', zh: '南皮', py: 'Nánpí', lon: 116.6, lat: 38.15, o: 'tdu', lvl: 2, wall: 1, note: 'Ba huyện phong cho Trần Dư – ông bất mãn vì không được làm vương.' }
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
  { id: 'lucgia', vi: 'Lục Giả', zh: '陆贾', py: 'Lù Jiǎ', f: null, fam: 'nho', wu: 20, tong: 45, tri: 82, chinh: 84, role: 'event', loyal: 100, bio: 'Nhà Nho đất Sở, ăn nói giỏi, về sau đi sứ thuyết phục được Nam Việt.' }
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
  nhatban: { zh: '一本万利', py: 'yì běn wàn lì', vi: 'Nhất bản vạn lợi', mean: 'một vốn vạn lời', story: 'Bỏ ít mà thu lớn.' },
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
