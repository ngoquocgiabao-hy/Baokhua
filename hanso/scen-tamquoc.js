/* Thời đại Tam Quốc 三国 (Sānguó · ba nước) – bắt đầu tháng 2 năm 200 (Kiến An 建安 Jiàn'ān thứ 5), trước trận Quan Độ.
   Mọi chữ Hán đều kèm pinyin có dấu và nghĩa Việt. Số quân tính bằng nghìn người.
   Thành trong 126 thành gốc ghi thẳng ở `own`; thành mới của toàn châu Á chia theo ô kinh–vĩ độ ở `ownBox`.
   Phần 6: 139 thành châu Âu – Bắc Phi ghi thẳng theo mã thành (cố định, xem data-eu.js) ở `own`, tên năm 200 ở `names`;
   thủ đô, vị trí tướng châu Âu cũng ghi theo mã thành.
   Nơi sử không chép tên vua thì dùng tên chức (nói rõ trong bio). */
export const SCEN = {
  id: 'tamquoc', vi: 'Tam Quốc', zh: '三国', py: 'Sānguó', mean: 'ba nước Ngụy, Thục, Ngô', y0: 200, bc: false, m0: 2,
  blurb: 'Năm 200, nhà Hán chỉ còn danh nghĩa: Tào Tháo giữ thiên tử ở Hứa đô, dựng lũy ở Quan Độ chặn hơn mười vạn quân Viên Thiệu; Tôn Sách, Lưu Biểu, Lưu Chương, Sĩ Nhiếp mỗi người giữ một phương. Thiên hạ sẽ về một mối, hay chia ba như sử chép?',

  /* ---------- các phe ---------- */
  factions: [
    /* Trung Nguyên */
    { id: 'tao', rg: 'tn', vi: 'Họ Tào', zh: '曹氏', py: 'Cáo shì', ch: '曹', chPy: 'Cáo', col: '#2f5aa0', ruler: 'taothao', cap: 'duongdich', title: 'Tư không', tZh: '司空', tPy: 'sīkōng', agg: .8, gold: 650, food: 800, pres: 70, mix: [5, 3, 2], culture: 'han' },
    { id: 'vien', rg: 'tn', vi: 'Họ Viên', zh: '袁氏', py: 'Yuán shì', ch: '袁', chPy: 'Yuán', col: '#d4b04a', ruler: 'vienthieu', cap: 'hamdan', title: 'Đại tướng quân', tZh: '大将军', tPy: 'dà jiāngjūn', agg: .8, gold: 900, food: 1300, pres: 72, mix: [5, 3, 2], culture: 'han' },
    { id: 'ton', rg: 'tn', vi: 'Giang Đông', zh: '江东', py: 'Jiāngdōng', ch: '孙', chPy: 'Sūn', col: '#c8402e', ruler: 'tonsach', cap: 'ngo', title: 'Ngô hầu', tZh: '吴侯', tPy: 'Wú hóu', agg: .7, gold: 600, food: 800, pres: 50, mix: [6, 1, 3], sea: 1, culture: 'han' },
    { id: 'lbi', rg: 'tn', vi: 'Lưu Dự Châu', zh: '刘豫州', py: 'Liú Yùzhōu', ch: '刘', chPy: 'Liú', col: '#3a9a4a', ruler: 'luubi', cap: 'tran', title: 'Tả tướng quân', tZh: '左将军', tPy: 'zuǒ jiāngjūn', agg: .6, gold: 220, food: 320, pres: 48, mix: [5, 3, 2], culture: 'han' },
    { id: 'kinh', rg: 'tn', vi: 'Kinh Châu', zh: '荆州', py: 'Jīngzhōu', ch: '荆', chPy: 'Jīng', col: '#7a5ab0', ruler: 'luubieu', cap: 'gianglang', title: 'Kinh Châu mục', tZh: '荆州牧', tPy: 'Jīngzhōu mù', agg: .25, gold: 650, food: 900, pres: 50, mix: [5, 1, 4], sea: 1, culture: 'han' },
    { id: 'ich', rg: 'tn', vi: 'Ích Châu', zh: '益州', py: 'Yìzhōu', ch: '益', chPy: 'Yì', col: '#d0709a', ruler: 'luuchuong', cap: 'thanhdo', title: 'Ích Châu mục', tZh: '益州牧', tPy: 'Yìzhōu mù', agg: .25, gold: 550, food: 900, pres: 35, mix: [5, 1, 4], culture: 'han' },
    { id: 'hantrung', rg: 'tn', vi: 'Hán Trung', zh: '汉中', py: 'Hànzhōng', ch: '米', chPy: 'mǐ', col: '#4aa0a8', ruler: 'truonglo', cap: 'namtrinh', title: 'Sư quân', tZh: '师君', tPy: 'shījūn', agg: .3, gold: 300, food: 550, pres: 30, mix: [5, 2, 3], culture: 'han' },
    { id: 'ma', rg: 'tn', vi: 'Họ Mã', zh: '马氏', py: 'Mǎ shì', ch: '马', chPy: 'Mǎ', col: '#7a4f2a', ruler: 'madang', cap: 'tranthuong', title: 'Tiền tướng quân', tZh: '前将军', tPy: 'qián jiāngjūn', agg: .5, gold: 260, food: 380, pres: 35, mix: [3, 5, 2], trait: 'kyxa', culture: 'han' },
    { id: 'kimthanh', rg: 'tn', vi: 'Kim Thành', zh: '金城', py: 'Jīnchéng', ch: '韩', chPy: 'Hán', col: '#b09060', ruler: 'hantoai', cap: [103.8, 36.1], title: 'Trấn Tây tướng quân', tZh: '镇西将军', tPy: 'zhènxī jiāngjūn', agg: .5, gold: 220, food: 320, pres: 30, mix: [3, 5, 2], trait: 'kyxa', culture: 'han' },
    { id: 'hacson', rg: 'tn', vi: 'Hắc Sơn', zh: '黑山', py: 'Hēishān', ch: '黑', chPy: 'hēi', col: '#3a3a46', ruler: 'truongyen', cap: 'thuongdang', title: 'Bình Nan trung lang tướng', tZh: '平难中郎将', tPy: 'píngnàn zhōngláng jiàng', agg: .4, gold: 120, food: 260, pres: 20, mix: [6, 2, 2], culture: 'han' },
    { id: 'congton', rg: 'dong', vi: 'Liêu Đông', zh: '辽东', py: 'Liáodōng', ch: '辽', chPy: 'Liáo', col: '#6f8fb0', ruler: 'congtondo', cap: 'tuongbinh', title: 'Liêu Đông hầu', tZh: '辽东侯', tPy: 'Liáodōng hóu', agg: .35, gold: 350, food: 450, pres: 35, mix: [4, 4, 2], sea: 1, culture: 'han' },
    { id: 'giaochi', rg: 'nam', vi: 'Giao Chỉ', zh: '交趾', py: 'Jiāozhǐ', ch: '士', chPy: 'Shì', col: '#f2d024', ruler: 'sinhiep', cap: 'coloa', title: 'Giao Chỉ thái thú', tZh: '交趾太守', tPy: 'Jiāozhǐ tàishǒu', agg: .15, gold: 520, food: 600, pres: 45, mix: [5, 1, 4], sea: 1, culture: 'han' },
    /* phương Bắc, Đông Bắc */
    { id: 'namhungno', rg: 'bac', vi: 'Nam Hung Nô', zh: '南匈奴', py: 'Nán Xiōngnú', ch: '匈', chPy: 'Xiōng', col: '#9c7a40', ruler: 'hotrutuyen', cap: 'binhduong', title: 'Thiền Vu', tZh: '单于', tPy: 'Chányú', agg: .4, gold: 150, food: 300, pres: 25, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe' },
    { id: 'tqohoan', rg: 'bac', vi: 'Ô Hoàn', zh: '乌桓', py: 'Wūhuán', ch: '桓', chPy: 'Huán', col: '#6fb0a0', ruler: 'dapdon', cap: 'lieutay', title: 'Thiền Vu', tZh: '单于', tPy: 'Chányú', agg: .55, gold: 180, food: 300, pres: 30, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe' },
    { id: 'tienti', rg: 'bac', vi: 'Tiên Ti', zh: '鲜卑', py: 'Xiānbēi', ch: '鲜', chPy: 'Xiān', col: '#9aa05a', ruler: 'khatynang', cap: 'dauman', title: 'Đại nhân', tZh: '大人', tPy: 'dàrén', agg: .6, gold: 160, food: 300, pres: 30, mix: [1, 7, 2], trait: 'kyxa', culture: 'steppe' },
    { id: 'buyeo', rg: 'dong', vi: 'Phù Dư', zh: '夫余', py: 'Fūyú', ch: '余', chPy: 'Yú', col: '#a0a0d0', ruler: 'uycuudai', cap: 'phudu', title: 'Phù Dư vương', tZh: '夫余王', tPy: 'Fūyú wáng', agg: .2, gold: 180, food: 260, pres: 22, mix: [3, 5, 2], culture: 'steppe' },
    { id: 'caocauly', rg: 'dong', vi: 'Cao Câu Ly', zh: '高句丽', py: 'Gāogōulí', ch: '丽', chPy: 'Lí', col: '#46b4e0', ruler: 'dienuu', cap: 'lamdon', title: 'Cao Câu Ly vương', tZh: '高句丽王', tPy: 'Gāogōulí wáng', agg: .5, gold: 220, food: 260, pres: 30, mix: [5, 3, 2] },
    { id: 'bachte', rg: 'dong', vi: 'Bách Tế', zh: '百济', py: 'Bǎijì', ch: '济', chPy: 'Jì', col: '#b0508a', ruler: 'tieuco', cap: 'chanphien', title: 'Bách Tế vương', tZh: '百济王', tPy: 'Bǎijì wáng', agg: .4, gold: 180, food: 260, pres: 22, mix: [6, 1, 3], sea: 1 },
    { id: 'tanla', rg: 'dong', vi: 'Tư Lô (Tân La)', zh: '斯卢', py: 'Sīlú', ch: '斯', chPy: 'Sī', col: '#d8b070', ruler: 'naigiai', cap: 'thinhan', title: 'Ni sư kim', tZh: '尼师今', tPy: 'níshījīn', agg: .35, gold: 180, food: 260, pres: 22, mix: [6, 1, 3], sea: 1 },
    { id: 'tamadai', rg: 'oa', vi: 'Tà Mã Đài', zh: '邪马台', py: 'Xiémǎtái', ch: '台', chPy: 'Tái', col: '#e06050', ruler: 'tidiho', cap: 'daihoa', title: 'Nữ vương', tZh: '女王', tPy: 'nǚwáng', agg: .2, gold: 200, food: 260, pres: 25, mix: [6, 0, 4], sea: 1, culture: 'wa' },
    /* Tây Vực – Trung Á */
    { id: 'kucha', rg: 'tay', vi: 'Khâu Từ', zh: '龟兹', py: 'Qiūcí', ch: '龟', chPy: 'Qiū', col: '#2a8070', ruler: 'kuchavuong', cap: 'khautu', title: 'Khâu Từ vương', tZh: '龟兹王', tPy: 'Qiūcí wáng', agg: .2, gold: 260, food: 260, pres: 24, mix: [5, 2, 3], culture: 'oasis' },
    { id: 'khotan', rg: 'tay', vi: 'Vu Điền', zh: '于阗', py: 'Yútián', ch: '阗', chPy: 'Tián', col: '#7fb05a', ruler: 'khotanvuong', cap: 'vudien', title: 'Vu Điền vương', tZh: '于阗王', tPy: 'Yútián wáng', agg: .2, gold: 280, food: 260, pres: 24, mix: [5, 2, 3], culture: 'oasis' },
    { id: 'kangju', rg: 'tay', vi: 'Khang Cư', zh: '康居', py: 'Kāngjū', ch: '康', chPy: 'Kāng', col: '#8a6a9a', ruler: 'kangjuvuong', cap: [69.25, 41.15], title: 'Khang Cư vương', tZh: '康居王', tPy: 'Kāngjū wáng', agg: .35, gold: 240, food: 300, pres: 26, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe' },
    /* Thân Độc (Ấn Độ) */
    { id: 'quysuong', rg: 'an', vi: 'Quý Sương', zh: '贵霜', py: 'Guìshuāng', ch: '霜', chPy: 'Shuāng', col: '#e0801a', ruler: 'vasudeva', cap: [71.57, 34.01], title: 'Vương trung vương', tZh: '王中之王', tPy: 'wáng zhōng zhī wáng', agg: .45, gold: 900, food: 900, pres: 60, mix: [5, 3, 2], trait: 'thietky', culture: 'india' },
    { id: 'satavahana', rg: 'an', vi: 'An Đạt La', zh: '案达罗', py: 'Àndáluó', ch: '达', chPy: 'Dá', col: '#2e7d32', ruler: 'yajnasri', cap: [80.36, 16.57], title: 'Đại vương', tZh: '大王', tPy: 'dàwáng', agg: .3, gold: 500, food: 700, pres: 40, mix: [6, 1, 3], trait: 'tuongbinh', sea: 1, culture: 'india' },
    { id: 'taysatrap', rg: 'an', vi: 'Tây Satrap', zh: '西部总督', py: 'Xībù zǒngdū', ch: '塞', chPy: 'Sài', col: '#b06030', ruler: 'rudrasena1', cap: 'oxadien', title: 'Đại tổng đốc', tZh: '大总督', tPy: 'dà zǒngdū', agg: .4, gold: 450, food: 500, pres: 38, mix: [4, 4, 2], culture: 'india' },
    { id: 'tqchola', rg: 'nan', vi: 'Chola', zh: '朱罗', py: 'Zhūluó', ch: '朱', chPy: 'Zhū', col: '#a03040', ruler: 'tqcholavuong', cap: [79.85, 11.15], title: 'Chola vương', tZh: '朱罗王', tPy: 'Zhūluó wáng', agg: .3, gold: 350, food: 450, pres: 28, mix: [6, 1, 3], trait: 'tuongbinh', sea: 1, culture: 'india' },
    { id: 'tqpandya', rg: 'nan', vi: 'Pandya', zh: '潘地亚', py: 'Pāndìyà', ch: '潘', chPy: 'Pān', col: '#40a0c0', ruler: 'tqpandyavuong', cap: [78.12, 9.93], title: 'Pandya vương', tZh: '潘地亚王', tPy: 'Pāndìyà wáng', agg: .3, gold: 380, food: 420, pres: 30, mix: [6, 1, 3], trait: 'tuongbinh', sea: 1, culture: 'india' },
    /* Tây Á */
    { id: 'antuc', rg: 'bt', vi: 'An Tức', zh: '安息', py: 'Ānxī', ch: '息', chPy: 'Xī', col: '#5a4a9a', ruler: 'vologases5', cap: [44.58, 33.09], title: 'Vương trung vương', tZh: '王中之王', tPy: 'wáng zhōng zhī wáng', agg: .45, gold: 900, food: 900, pres: 55, mix: [2, 6, 2], trait: 'hoima', culture: 'persia' },
    { id: 'armen', rg: 'kavkaz', vi: 'Armenia', zh: '亚美尼亚', py: 'Yàměiníyà', ch: '亚', chPy: 'Yà', col: '#c08040', ruler: 'khosrov1', cap: [44.3, 40.0], title: 'Armenia vương', tZh: '亚美尼亚王', tPy: 'Yàměiníyà wáng', agg: .25, gold: 300, food: 350, pres: 30, mix: [4, 4, 2], trait: 'thietky', culture: 'persia' },
    /* châu Âu – Bắc Phi (phần 6): La Mã trải từ Britannia tới Ai Cập; ngoài biên là các bộ Celt, German, Dacia, Sarmatia */
    { id: 'daitan', rg: 'italia', vi: 'Đại Tần (La Mã)', zh: '大秦', py: 'Dàqín', ch: '秦', chPy: 'Qín', col: '#7a2060', ruler: 'severus', cap: 'roma', title: 'Hoàng đế', tZh: '皇帝', tPy: 'huángdì', agg: .4, gold: 1500, food: 1200, pres: 85, mix: [7, 1, 2], sea: 1, trait: 'legio', culture: 'roman',
      note: 'Đế quốc La Mã thời Septimius Severus: từ bức tường Hadrianus ở Britannia tới sông Euphrates, từ sông Rhine, sông Danube tới sa mạc Sahara. Người Trung Hoa gọi là Đại Tần (大秦 Dàqín · nước Tần lớn ở phía tây).' },
    { id: 'caledonia', rg: 'anh', vi: 'Caledonia', zh: '喀里多尼亚', py: 'Kālǐduōníyà', ch: '喀', chPy: 'Kā', col: '#2e7d4f', ruler: 'argentocoxus', cap: 'caled', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .5, gold: 120, food: 220, pres: 22, mix: [6, 2, 2], trait: 'caolu', culture: 'celt',
      note: 'Hai liên minh bộ lạc Celt phía bắc bức tường Hadrianus: người Maeatae sát bức tường Antoninus cũ và người Caledonii ở xa hơn trong vùng núi. Họ đánh trận bằng xe ngựa, khiên nhỏ và giáo ngắn.' },
    { id: 'marcoman', rg: 'trungau', vi: 'Marcomanni', zh: '马科曼尼', py: 'Mǎkēmànní', ch: '曼', chPy: 'Màn', col: '#8c8a2e', ruler: 'marcomanvuong', cap: 'praha', title: 'Vua', tZh: '王', tPy: 'wáng', agg: .35, gold: 200, food: 280, pres: 28, mix: [5, 3, 2], culture: 'norse',
      note: 'Người German nhánh Suebi ở Bohemia; sau cuộc chiến Marcomanni (166–180) phải ký hòa ước với hoàng đế Commodus: nộp lính, nộp lúa, chỉ được họp dưới mắt một đội trưởng La Mã.' },
    { id: 'quadi', rg: 'trungau', vi: 'Quadi', zh: '夸迪', py: 'Kuādí', ch: '夸', chPy: 'Kuā', col: '#c77d2e', ruler: 'gaiobomarus', cap: 'nitra', title: 'Vua', tZh: '王', tPy: 'wáng', agg: .35, gold: 180, food: 260, pres: 25, mix: [4, 4, 2], culture: 'norse',
      note: 'Người German nhánh Suebi ở Moravia và tây Slovakia, láng giềng của Marcomanni; cùng bị ràng buộc bằng hòa ước năm 180 với La Mã.' },
    { id: 'chatti', rg: 'ducvt', vi: 'Chatti', zh: '卡蒂', py: 'Kǎdì', ch: '蒂', chPy: 'Dì', col: '#4a6fa5', ruler: 'chattivuong', cap: 'hanover', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .5, gold: 160, food: 260, pres: 24, mix: [6, 2, 2], culture: 'norse',
      note: 'Người German ở Hesse, bên kia bờ lũy Limes đối diện Mogontiacum; Tacitus khen họ đánh trận có kỷ luật như quân La Mã. Trên sa bàn, đất Chatti tính theo thành gần nhất.' },
    { id: 'goth', rg: 'bacau', vi: 'Người Goth', zh: '哥特', py: 'Gētè', ch: '哥', chPy: 'Gē', col: '#2c3e8c', ruler: 'gothvuong', cap: 'gdansk', title: 'Vua', tZh: '王', tPy: 'wáng', agg: .6, gold: 180, food: 300, pres: 26, mix: [5, 3, 2], culture: 'norse',
      note: 'Người Gutones (Goth) và Gepid ở hạ lưu sông Vistula; cuối thế kỷ 2 từng đoàn đang kéo dần về phía đông nam, tới bờ Biển Đen khoảng năm 230.' },
    { id: 'carpi', rg: 'dongau', vi: 'Carpi (Dacia tự do)', zh: '卡尔皮', py: 'Kǎ\'ěrpí', ch: '卡', chPy: 'Kǎ', col: '#d0603a', ruler: 'carpivuong', cap: 'moldav', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .55, gold: 140, food: 240, pres: 20, mix: [6, 2, 2], culture: 'celt',
      note: 'Người Dacia không thuộc La Mã, sống trên các đồn lũy đồi ở Moldavia, phía đông dãy Carpathia; hay vượt sông Danube cướp phá Moesia.' },
    { id: 'sarmat', rg: 'dongau', vi: 'Roxolani (Sarmatia)', zh: '罗克索拉尼', py: 'Luókèsuǒlāní', ch: '罗', chPy: 'Luó', col: '#cfc05a', ruler: 'roxolanvuong', cap: 'poltava', title: 'Vua', tZh: '王', tPy: 'wáng', agg: .5, gold: 150, food: 260, pres: 24, mix: [1, 7, 2], trait: 'thietky', culture: 'steppe',
      note: 'Một nhánh người Sarmatia du mục trên thảo nguyên bắc Biển Đen; kỵ binh mặc giáp vảy, cầm giáo dài, từng nhận tiền trợ cấp của La Mã thời Hadrianus.' },
    { id: 'alan', rg: 'nga', vi: 'Alan', zh: '阿兰', py: 'Ālán', ch: '兰', chPy: 'Lán', col: '#4fa08a', ruler: 'alanvuong', cap: 'astrakh', title: 'Vua', tZh: '王', tPy: 'wáng', agg: .5, gold: 160, food: 280, pres: 26, mix: [1, 7, 2], trait: 'kyxa', culture: 'steppe',
      note: 'Người du mục gốc Iran giữa sông Don và sông Volga, phía bắc Kavkaz. Hậu Hán thư chép nước Yểm Thái (奄蔡 Yǎncài) đã đổi tên là A Lan Liêu (阿兰聊 Ālánliáo · nước Alan).' },
    { id: 'bosporos', rg: 'dongau', vi: 'Bosporos', zh: '博斯普鲁斯', py: 'Bósīpǔlǔsī', ch: '博', chPy: 'Bó', col: '#3a7fc0', ruler: 'sauromates2', cap: 'pantikap', title: 'Vua', tZh: '王', tPy: 'wáng', agg: .2, gold: 320, food: 400, pres: 32, mix: [5, 3, 2], sea: 1, culture: 'greek',
      note: 'Vương quốc Hy Lạp – Sarmatia ở hai bên eo Kerch, chư hầu lâu đời của La Mã; bán lúa mì, cá muối qua Biển Đen.' },
    { id: 'mauri', rg: 'bacphi', vi: 'Người Mauri', zh: '摩尔人', py: 'Mó\'ěr rén', ch: '摩', chPy: 'Mó', col: '#c9a878', ruler: 'maurivuong', cap: 'marrak', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .4, gold: 140, food: 220, pres: 20, mix: [3, 5, 2], trait: 'numidia', culture: 'arab',
      note: 'Các bộ tộc Berber (người Mauri) ngoài biên giới tỉnh Mauretania Tingitana như Baquates, Autololes; kỵ binh nhẹ nổi tiếng, thỉnh thoảng lập hòa ước với La Mã ở Volubilis.' },
    /* Đông Nam Á */
    { id: 'funan', rg: 'dna', vi: 'Phù Nam', zh: '扶南', py: 'Fúnán', ch: '扶', chPy: 'Fú', col: '#2fa07a', ruler: 'phamsuman', cap: [105.4, 11.3], title: 'Phù Nam đại vương', tZh: '扶南大王', tPy: 'Fúnán dàwáng', agg: .5, gold: 500, food: 500, pres: 35, mix: [6, 0, 4], trait: 'tuongbinh', sea: 1, culture: 'seasia' },
    { id: 'lamap', rg: 'dna', vi: 'Lâm Ấp', zh: '林邑', py: 'Línyì', ch: '林', chPy: 'Lín', col: '#d0a0d0', ruler: 'khulien', cap: [108.23, 15.83], title: 'Lâm Ấp vương', tZh: '林邑王', tPy: 'Línyì wáng', agg: .45, gold: 220, food: 260, pres: 20, mix: [6, 0, 4], sea: 1, culture: 'seasia' }
  ],

  /* ---------- nhân vật ---------- */
  gens: [
    /* --- họ Tào --- */
    { id: 'taothao', vi: 'Tào Tháo', zh: '曹操', py: 'Cáo Cāo', f: 'tao', fam: 'nho', wu: 72, tong: 96, tri: 92, chinh: 94, role: 'ruler', at: 'dailuong', army: { bo: 8, ky: 3, no: 4 },
      bio: 'Năm 196 đón Hán Hiến Đế về Hứa, "phụng thiên tử để lệnh chư hầu"; giỏi binh pháp (chú giải sách Tôn Tử), làm thơ hay, mở đồn điền nuôi quân. Đầu năm 200 dựng lũy ở Quan Độ (官渡 Guāndù) chặn Viên Thiệu.' },
    { id: 'tuanuc', vi: 'Tuân Úc', zh: '荀彧', py: 'Xún Yù', f: 'tao', fam: 'nho', wu: 20, tong: 52, tri: 95, chinh: 98, role: 'adv', at: 'duongdich', loyal: 95,
      bio: 'Mưu sĩ hàng đầu, được Tào Tháo ví là "Trương Lương của ta" (吾之子房 wú zhī Zǐfáng); giữ Hứa đô lo hậu phương và tiến cử nhiều người tài.' },
    { id: 'quachgia', vi: 'Quách Gia', zh: '郭嘉', py: 'Guō Jiā', f: 'tao', fam: 'nho', wu: 20, tong: 60, tri: 98, chinh: 72, role: 'adv', at: 'dailuong', loyal: 95,
      bio: 'Mưu sĩ trẻ đất Dĩnh Xuyên, đoán việc như thần: đoán trước Tôn Sách khinh suất sẽ chết dưới tay thích khách, khuyên Tào Tháo yên tâm đánh Viên Thiệu.' },
    { id: 'giahu', vi: 'Giả Hủ', zh: '贾诩', py: 'Jiǎ Xǔ', f: 'tao', fam: 'nho', wu: 30, tong: 70, tri: 97, chinh: 70, role: 'adv', at: 'dailuong', loyal: 70,
      bio: 'Mưu sĩ của Trương Tú, từng giúp Trương Tú đánh bại Tào Tháo; năm 199 lại khuyên Trương Tú hàng Tào chứ không theo Viên Thiệu.' },
    { id: 'trinhduc', vi: 'Trình Dục', zh: '程昱', py: 'Chéng Yù', f: 'tao', fam: 'nho', wu: 55, tong: 75, tri: 88, chinh: 72, role: 'gen', at: 'dinhdao', army: { bo: 1, ky: 0, no: 0 }, loyal: 95,
      bio: 'Giữ Quyên Thành chỉ với 700 quân trong lúc Quan Độ, từ chối thêm quân vì đoán Viên Thiệu thấy thành ít quân sẽ không thèm đánh – quả nhiên đúng.' },
    { id: 'hauton', vi: 'Hạ Hầu Đôn', zh: '夏侯惇', py: 'Xiàhóu Dūn', f: 'tao', fam: 'vo', wu: 88, tong: 84, tri: 58, chinh: 70, role: 'gen', at: 'lacduong', army: { bo: 3, ky: 1, no: 1 }, loyal: 100,
      bio: 'Anh em họ của Tào Tháo, mất một mắt vì trúng tên khi theo đánh Lã Bố; làm Hà Nam doãn, tự đắp đập, dạy dân cấy lúa.' },
    { id: 'hauuyen', vi: 'Hạ Hầu Uyên', zh: '夏侯渊', py: 'Xiàhóu Yuān', f: 'tao', fam: 'vo', wu: 88, tong: 82, tri: 55, chinh: 55, role: 'gen', at: 'duongdich', army: { bo: 2, ky: 2, no: 1 }, loyal: 100,
      bio: 'Tướng đánh nhanh nổi tiếng – "ba ngày năm trăm dặm, sáu ngày một nghìn dặm"; trong trận Quan Độ lo vận lương cho ba châu Duyện, Dự, Từ.' },
    { id: 'taonhan', vi: 'Tào Nhân', zh: '曹仁', py: 'Cáo Rén', f: 'tao', fam: 'vo', wu: 84, tong: 86, tri: 60, chinh: 62, role: 'gen', at: 'dailuong', army: { bo: 3, ky: 1, no: 1 }, loyal: 100,
      bio: 'Em họ Tào Tháo, giỏi cưỡi ngựa bắn cung; về sau là tướng giữ thành lừng danh: giữ Giang Lăng chống Chu Du, giữ Phàn Thành chống Quan Vũ.' },
    { id: 'truonglieu', vi: 'Trương Liêu', zh: '张辽', py: 'Zhāng Liáo', f: 'tao', fam: 'vo', wu: 92, tong: 90, tri: 75, chinh: 60, role: 'gen', at: 'bocduong', army: { bo: 2, ky: 2, no: 1 }, loyal: 85,
      bio: 'Vốn là tướng của Lã Bố, hàng Tào năm 198, bạn thân của Quan Vũ. Năm 215 ở Tiêu Dao Tân (逍遥津 Xiāoyáojīn · bến Tiêu Dao) dẫn 800 quân phá hơn mười vạn quân Tôn Quyền.' },
    { id: 'quanvu', vi: 'Quan Vũ', zh: '关羽', py: 'Guān Yǔ', f: 'tao', fam: 'vo', wu: 97, tong: 92, tri: 70, chinh: 62, role: 'gen', at: 'bocduong', army: { bo: 1, ky: 1, no: 0 }, loyal: 15,
      bio: 'Người Hà Đông, cùng Trương Phi theo Lưu Bị từ thuở hàn vi, tình như anh em. Tháng giêng năm 200 bị bắt ở Hạ Bì; Tào Tháo trọng đãi, phong Thiên tướng quân (偏将军 piān jiāngjūn), nhưng ông chỉ mong về với Lưu Bị.' },
    { id: 'truongtu', vi: 'Trương Tú', zh: '张绣', py: 'Zhāng Xiù', f: 'tao', fam: 'vo', wu: 82, tong: 75, tri: 55, chinh: 45, role: 'gen', at: 'uyen', army: { bo: 2, ky: 2, no: 1 }, loyal: 75,
      bio: 'Cháu Trương Tế, giữ thành Uyển; năm 197 đánh úp làm con trưởng Tào Tháo là Tào Ngang và mãnh tướng Điển Vi tử trận, nhưng năm 199 theo lời Giả Hủ hàng Tào và được trọng đãi.' },
    { id: 'xuhoang', vi: 'Từ Hoảng', zh: '徐晃', py: 'Xú Huǎng', f: 'tao', fam: 'vo', wu: 88, tong: 82, tri: 62, chinh: 50, role: 'gen', at: 'dailuong', army: { bo: 2, ky: 1, no: 1 }, loyal: 95,
      bio: 'Tướng nghiêm cẩn, được Tào Tháo khen có phong thái Chu Á Phu; trong trận Quan Độ cùng Sử Hoán chặn đốt mấy nghìn xe lương của Viên Thiệu.' },
    { id: 'chungdo', vi: 'Chung Do', zh: '钟繇', py: 'Zhōng Yáo', f: 'tao', fam: 'nho', wu: 25, tong: 66, tri: 82, chinh: 88, role: 'gen', at: 'phekhau', army: { bo: 2, ky: 1, no: 1 }, loyal: 90,
      bio: 'Tư lệ hiệu úy trấn Quan Trung, viết thư dụ Mã Đằng, Hàn Toại gửi con vào triều; trong trận Quan Độ gửi cho Tào Tháo hơn hai nghìn ngựa. Ông là nhà thư pháp lớn, tổ của lối chữ khải (楷书 kǎishū).' },
    { id: 'taophi', vi: 'Tào Phi', zh: '曹丕', py: 'Cáo Pī', f: 'tao', fam: 'nho', wu: 60, tong: 70, tri: 78, chinh: 80, role: 'event', at: 'duongdich',
      bio: 'Con của Tào Tháo và Biện phu nhân, giỏi văn chương, viết "Điển luận" (典论 Diǎnlùn · bàn về phép tắc); năm 220 nhận Hán Hiến Đế nhường ngôi, lập nhà Ngụy, tức Ngụy Văn Đế.' },
    { id: 'tumay', vi: 'Tư Mã Ý', zh: '司马懿', py: 'Sīmǎ Yì', f: 'tao', fam: 'nho', wu: 50, tong: 92, tri: 96, chinh: 85, role: 'event', at: 'duongdich',
      bio: 'Con nhà danh gia đất Hà Nội; năm 208 bị Tào Tháo ép ra làm quan. Về sau nhiều lần chặn Gia Cát Lượng bắc phạt; cháu ông là Tư Mã Viêm lập nhà Tấn.' },
    { id: 'khuongduy', vi: 'Khương Duy', zh: '姜维', py: 'Jiāng Wéi', f: 'tao', fam: 'vo', wu: 86, tong: 86, tri: 85, chinh: 66, role: 'event', at: 'phekhau',
      bio: 'Võ quan quận Thiên Thủy của Ngụy; năm 228 về với Gia Cát Lượng, được khen "hiểu việc quân, lòng hướng về nhà Hán", về sau nối chí bắc phạt.' },

    /* --- họ Viên --- */
    { id: 'vienthieu', vi: 'Viên Thiệu', zh: '袁绍', py: 'Yuán Shào', f: 'vien', fam: 'nho', wu: 70, tong: 82, tri: 72, chinh: 78, role: 'ruler', at: 'hamdan', army: { bo: 18, ky: 7, no: 7 },
      bio: 'Dòng dõi "bốn đời ba công" (四世三公 sì shì sān gōng · bốn đời có người làm Tam công); năm 199 diệt Công Tôn Toản, làm chủ bốn châu Ký, Thanh, U, Tịnh, đem hơn mười vạn quân nam hạ.' },
    { id: 'dienphong', vi: 'Điền Phong', zh: '田丰', py: 'Tián Fēng', f: 'vien', fam: 'nho', wu: 20, tong: 60, tri: 94, chinh: 75, role: 'adv', at: 'hamdan', loyal: 95,
      bio: 'Biệt giá cương trực của Viên Thiệu; khuyên đánh úp Hứa đô khi Tào Tháo đi đánh Lưu Bị nhưng Viên Thiệu lấy cớ con ốm không nghe. Can ngăn đánh Quan Độ nên bị bỏ ngục.' },
    { id: 'thuthu', vi: 'Thư Thụ', zh: '沮授', py: 'Jǔ Shòu', f: 'vien', fam: 'nho', wu: 30, tong: 75, tri: 92, chinh: 78, role: 'adv', at: 'hamdan', loyal: 95,
      bio: 'Giám quân của Viên Thiệu, bày kế đánh lâu dài – giữ vững Hà Bắc, tiêu hao dần quân Tào; Viên Thiệu không nghe, còn chia bớt binh quyền của ông.' },
    { id: 'thamphoi', vi: 'Thẩm Phối', zh: '审配', py: 'Shěn Pèi', f: 'vien', fam: 'nho', wu: 45, tong: 72, tri: 74, chinh: 70, role: 'gen', at: 'hamdan', army: { bo: 3, ky: 0, no: 2 }, loyal: 100,
      bio: 'Cùng Bàng Kỷ nắm việc quân ở hậu phương của Viên Thiệu, tính cương liệt; năm 204 cố thủ thành Nghiệp mấy tháng trước quân Tào, chết không chịu hàng.' },
    { id: 'huadu', vi: 'Hứa Du', zh: '许攸', py: 'Xǔ Yōu', f: 'vien', fam: 'nho', wu: 20, tong: 45, tri: 88, chinh: 45, role: 'adv', at: 'hamdan', loyal: 35,
      bio: 'Bạn thời trẻ của Tào Tháo, làm mưu sĩ cho Viên Thiệu; tham tiền, lời bàn không được dùng, người nhà lại bị Thẩm Phối bắt vì phạm pháp.' },
    { id: 'nhanluong', vi: 'Nhan Lương', zh: '颜良', py: 'Yán Liáng', f: 'vien', fam: 'vo', wu: 92, tong: 70, tri: 30, chinh: 30, role: 'gen', at: 'hamdan', army: { bo: 5, ky: 2, no: 1 }, loyal: 90,
      bio: 'Mãnh tướng hàng đầu của Viên Thiệu; Thư Thụ chê ông "tính hẹp hòi, tuy dũng nhưng không thể một mình gánh việc lớn".' },
    { id: 'vanxu', vi: 'Văn Xú', zh: '文丑', py: 'Wén Chǒu', f: 'vien', fam: 'vo', wu: 90, tong: 68, tri: 30, chinh: 30, role: 'gen', at: 'hamdan', army: { bo: 3, ky: 4, no: 1 }, loyal: 90,
      bio: 'Cùng Nhan Lương được coi là hai danh tướng của quân Viên, giỏi chỉ huy kỵ binh.' },
    { id: 'truongcap', vi: 'Trương Cáp', zh: '张郃', py: 'Zhāng Hé', f: 'vien', fam: 'vo', wu: 86, tong: 86, tri: 70, chinh: 55, role: 'gen', at: 'hamdan', army: { bo: 4, ky: 1, no: 1 }, loyal: 55,
      bio: 'Tướng người Hà Gian, giỏi biến hóa, bày trận theo địa thế; về sau là danh tướng nhà Ngụy, đánh tan Mã Tốc ở Nhai Đình (228).' },
    { id: 'viendam', vi: 'Viên Đàm', zh: '袁谭', py: 'Yuán Tán', f: 'vien', fam: 'vo', wu: 70, tong: 65, tri: 50, chinh: 50, role: 'gen', at: 'lamtruy', army: { bo: 4, ky: 1, no: 2 }, loyal: 85,
      bio: 'Con trưởng Viên Thiệu, làm Thanh Châu thứ sử; cha yêu con út Viên Thượng hơn nên mầm tranh ngôi đã có từ trước.' },
    { id: 'vienthuong', vi: 'Viên Thượng', zh: '袁尚', py: 'Yuán Shàng', f: 'vien', fam: 'vo', wu: 72, tong: 66, tri: 52, chinh: 55, role: 'gen', at: 'hamdan', loyal: 90,
      bio: 'Con út Viên Thiệu, đẹp người, được cha và mẹ kế Lưu phu nhân yêu chiều; Thẩm Phối, Bàng Kỷ đứng về phía ông.' },
    { id: 'vienhi', vi: 'Viên Hi', zh: '袁熙', py: 'Yuán Xī', f: 'vien', fam: 'vo', wu: 60, tong: 60, tri: 50, chinh: 55, role: 'gen', at: 'ke', army: { bo: 3, ky: 2, no: 1 }, loyal: 90,
      bio: 'Con thứ Viên Thiệu, làm U Châu thứ sử; vợ ông là Chân thị (甄氏 Zhēn shì), về sau thành vợ Tào Phi.' },

    /* --- Giang Đông (họ Tôn) --- */
    { id: 'tonsach', vi: 'Tôn Sách', zh: '孙策', py: 'Sūn Cè', f: 'ton', fam: 'vo', wu: 92, tong: 88, tri: 70, chinh: 72, role: 'ruler', at: 'ngo', army: { bo: 8, ky: 1, no: 4 },
      bio: 'Con Tôn Kiên, người Giang Đông gọi là Tôn Lang (孙郎 Sūn láng · chàng Tôn), Tam quốc diễn nghĩa gọi là Tiểu Bá vương; chỉ trong vài năm đánh chiếm cả Giang Đông. Đầu năm 200 đang ngầm tính đánh úp Hứa đô.' },
    { id: 'tonquyen', vi: 'Tôn Quyền', zh: '孙权', py: 'Sūn Quán', f: 'ton', fam: 'nho', wu: 68, tong: 82, tri: 82, chinh: 90, role: 'adv', at: 'ngo', loyal: 100,
      bio: 'Em Tôn Sách, mới 18 tuổi; Tôn Sách khen: "dùng người hiền, khiến ai nấy dốc lòng để giữ Giang Đông thì ta không bằng em". Năm 229 xưng đế, lập nước Ngô.' },
    { id: 'chudu', vi: 'Chu Du', zh: '周瑜', py: 'Zhōu Yú', f: 'ton', fam: 'vo', wu: 76, tong: 96, tri: 94, chinh: 80, role: 'gen', at: 'baduong', army: { bo: 3, ky: 0, no: 3 }, loyal: 100,
      bio: 'Bạn đồng niên, anh em cột chèo của Tôn Sách, người Giang Đông gọi là Chu Lang (周郎 Zhōu láng · chàng Chu); sành âm nhạc – "khúc nhạc có sai, Chu Lang ngoảnh lại". Đang giữ Ba Khâu.' },
    { id: 'truongchieu', vi: 'Trương Chiêu', zh: '张昭', py: 'Zhāng Zhāo', f: 'ton', fam: 'nho', wu: 20, tong: 55, tri: 84, chinh: 94, role: 'adv', at: 'ngo', loyal: 95,
      bio: 'Trưởng sử lo việc nội trị của họ Tôn; tương truyền Tôn Sách dặn Tôn Quyền: "việc trong không quyết thì hỏi Trương Chiêu, việc ngoài không quyết thì hỏi Chu Du".' },
    { id: 'trinhpho', vi: 'Trình Phổ', zh: '程普', py: 'Chéng Pǔ', f: 'ton', fam: 'vo', wu: 80, tong: 80, tri: 62, chinh: 60, role: 'gen', at: 'luc', army: { bo: 3, ky: 0, no: 2 }, loyal: 95,
      bio: 'Lão tướng theo ba đời họ Tôn, được gọi là Trình công (程公 Chéng gōng · ông Trình); cùng Chu Du làm tả hữu đốc ở Xích Bích.' },
    { id: 'hoangcai', vi: 'Hoàng Cái', zh: '黄盖', py: 'Huáng Gài', f: 'ton', fam: 'vo', wu: 80, tong: 74, tri: 66, chinh: 60, role: 'gen', at: 'coike', army: { bo: 3, ky: 0, no: 2 }, loyal: 95,
      bio: 'Lão tướng theo Tôn Kiên, nghiêm mà thương lính; trong trận Xích Bích bày kế trá hàng rồi phóng hỏa đốt thuyền Tào.' },
    { id: 'thaisutu', vi: 'Thái Sử Từ', zh: '太史慈', py: 'Tàishǐ Cí', f: 'ton', fam: 'vo', wu: 92, tong: 72, tri: 60, chinh: 50, role: 'gen', at: 'baduong', army: { bo: 2, ky: 1, no: 1 }, loyal: 90,
      bio: 'Người Đông Lai, bắn cung bách phát bách trúng; từng đấu tay đôi với Tôn Sách rồi về theo, được giao giữ miền tây Dự Chương chống Lưu Bàn.' },
    { id: 'lomong', vi: 'Lã Mông', zh: '吕蒙', py: 'Lǚ Méng', f: 'ton', fam: 'vo', wu: 82, tong: 84, tri: 80, chinh: 66, role: 'gen', at: 'ngo', army: { bo: 2, ky: 0, no: 1 }, loyal: 95,
      bio: 'Thuở nhỏ ít học, sau chăm đọc sách theo lời Tôn Quyền; Lỗ Túc gặp lại phải khen "không còn là chú A Mông đất Ngô ngày trước" (非复吴下阿蒙 fēi fù Wú xià Ā Méng).' },
    { id: 'lotuc', vi: 'Lỗ Túc', zh: '鲁肃', py: 'Lǔ Sù', f: 'ton', fam: 'nho', wu: 40, tong: 78, tri: 90, chinh: 86, role: 'adv', at: 'ngo', loyal: 90,
      bio: 'Hào phú đất Lâm Hoài, từng chỉ một kho thóc tặng Chu Du; năm 200 gặp Tôn Quyền, bày kế giữ Giang Đông như chân vạc chờ thời, chủ trương liên minh với Lưu Bị.' },
    { id: 'lucton', vi: 'Lục Tốn', zh: '陆逊', py: 'Lù Xùn', f: 'ton', fam: 'nho', wu: 60, tong: 92, tri: 94, chinh: 85, role: 'adv', at: 'ngo', loyal: 90,
      bio: 'Cháu họ của Lục Khang, đứng đầu họ Lục đất Ngô; năm 222 làm đại đô đốc, dùng hỏa công phá Lưu Bị ở Di Lăng.' },

    /* --- Lưu Bị --- */
    { id: 'luubi', vi: 'Lưu Bị', zh: '刘备', py: 'Liú Bèi', f: 'lbi', fam: 'dan', wu: 76, tong: 78, tri: 74, chinh: 88, role: 'ruler', at: 'tran', army: { bo: 6, ky: 1, no: 1 },
      bio: 'Dòng dõi Trung Sơn Tĩnh vương nhà Hán, thuở nhỏ bán dép dệt chiếu, nổi tiếng nhân nghĩa. Tháng giêng năm 200 bị Tào Tháo đánh tan ở Từ Châu, chạy sang nương Viên Thiệu, được sai xuống Nhữ Nam hợp với tàn quân Khăn Vàng.' },
    { id: 'truongphi', vi: 'Trương Phi', zh: '张飞', py: 'Zhāng Fēi', f: 'lbi', fam: 'vo', wu: 96, tong: 82, tri: 45, chinh: 40, role: 'gen', at: 'tran', army: { bo: 2, ky: 1, no: 0 }, loyal: 100,
      bio: 'Người đất Trác, theo Lưu Bị từ năm 184, được gọi là "địch nổi vạn người" (万人敌 wàn rén dí); kính trọng người quân tử nhưng hay đánh đập binh lính.' },
    { id: 'trieuvan', vi: 'Triệu Vân', zh: '赵云', py: 'Zhào Yún', f: 'lbi', fam: 'vo', wu: 94, tong: 82, tri: 72, chinh: 70, role: 'gen', at: 'tran', army: { bo: 1, ky: 2, no: 0 }, loyal: 100,
      bio: 'Người Chân Định, Thường Sơn; vốn theo Công Tôn Toản, năm 200 gặp lại Lưu Bị ở Nghiệp và theo ông từ đó. Năm 208 ở Trường Bản bế cứu A Đẩu.' },
    { id: 'mitruc', vi: 'Mi Trúc', zh: '糜竺', py: 'Mí Zhú', f: 'lbi', fam: 'thuong', wu: 25, tong: 40, tri: 62, chinh: 78, role: 'adv', at: 'tran', loyal: 100,
      bio: 'Đại thương gia đất Đông Hải, nhà có hàng vạn gia nhân; năm 196 gả em gái cho Lưu Bị, bỏ ra hai nghìn gia nhân cùng vàng bạc giúp quân.' },
    { id: 'giacatluong', vi: 'Gia Cát Lượng', zh: '诸葛亮', py: 'Zhūgě Liàng', f: 'lbi', fam: 'nho', wu: 40, tong: 95, tri: 100, chinh: 98, role: 'event', at: 'gianglang',
      bio: 'Ẩn cư ở Long Trung (隆中 Lóngzhōng) gần Tương Dương, tự ví mình với Quản Trọng, Nhạc Nghị, hiệu Ngọa Long (卧龙 Wòlóng · rồng nằm). Năm 207 được Lưu Bị ba lần đến mời, bày kế chia ba thiên hạ.' },
    { id: 'tuthu', vi: 'Từ Thứ', zh: '徐庶', py: 'Xú Shù', f: 'lbi', fam: 'nho', wu: 60, tong: 70, tri: 86, chinh: 70, role: 'event', at: 'gianglang',
      bio: 'Thuở trẻ là kiếm khách trọng nghĩa, sau học hành ở Kinh Châu; theo Lưu Bị ở Tân Dã và tiến cử Gia Cát Lượng. Năm 208 mẹ bị quân Tào bắt nên phải từ biệt Lưu Bị.' },
    { id: 'bangthong', vi: 'Bàng Thống', zh: '庞统', py: 'Páng Tǒng', f: 'lbi', fam: 'nho', wu: 40, tong: 80, tri: 96, chinh: 70, role: 'event', at: 'gianglang',
      bio: 'Hiệu Phượng Sồ (凤雏 Fèngchú · phượng non), ngang danh với Ngọa Long; theo Lưu Bị vào Thục, bày kế lấy Ích Châu, trúng tên chết ở Lạc Thành năm 214.' },
    { id: 'nguydien', vi: 'Ngụy Diên', zh: '魏延', py: 'Wèi Yán', f: 'lbi', fam: 'vo', wu: 88, tong: 84, tri: 60, chinh: 40, role: 'event', at: 'gianglang',
      bio: 'Người Nghĩa Dương, theo Lưu Bị vào Thục; năm 219 được cất nhắc trấn giữ Hán Trung. Từng xin đem quân ra hang Tý Ngọ (子午谷 Zǐwǔ gǔ) đánh úp Trường An nhưng Gia Cát Lượng không nghe.' },
    { id: 'masoc', vi: 'Mã Tốc', zh: '马谡', py: 'Mǎ Sù', f: 'lbi', fam: 'nho', wu: 50, tong: 65, tri: 85, chinh: 70, role: 'event', at: 'thanhdo',
      bio: 'Em Mã Lương, giỏi bàn binh pháp; khuyên Gia Cát Lượng "đánh vào lòng người là thượng sách" khi nam chinh, nhưng năm 228 làm mất Nhai Đình (街亭 Jiētíng).' },
    { id: 'luuthien', vi: 'Lưu Thiện', zh: '刘禅', py: 'Liú Shàn', f: 'lbi', fam: 'nho', wu: 30, tong: 35, tri: 45, chinh: 60, role: 'event', at: 'thanhdo',
      bio: 'Con Lưu Bị, tên tục A Đẩu (阿斗 Ā Dǒu), sinh năm 207; lên ngôi năm 223, giao việc nước cho Thừa tướng Gia Cát Lượng.' },
    { id: 'manhhoach', vi: 'Mạnh Hoạch', zh: '孟获', py: 'Mèng Huò', f: 'lbi', fam: 'vo', wu: 85, tong: 60, tri: 40, chinh: 55, role: 'event', at: 'dien',
      bio: 'Thủ lĩnh được cả người Hán lẫn người Di ở Nam Trung kính phục; sách Hán Tấn Xuân Thu chép ông bị Gia Cát Lượng bắt bảy lần tha bảy lần (七擒七纵 qī qín qī zòng) rồi thề không làm phản nữa.' },

    /* --- Kinh Châu --- */
    { id: 'luubieu', vi: 'Lưu Biểu', zh: '刘表', py: 'Liú Biǎo', f: 'kinh', fam: 'nho', wu: 40, tong: 62, tri: 72, chinh: 82, role: 'ruler', at: 'gianglang', army: { bo: 8, ky: 1, no: 5 },
      bio: 'Một trong "Bát tuấn" (八俊 bā jùn · tám người tài) đời Hán, nhận Kinh Châu từ năm 190, đóng ở Tương Dương (襄阳 Xiāngyáng); giữ yên đất Kinh, mở trường học, nhiều sĩ phu phương bắc chạy loạn về nương.' },
    { id: 'thaimao', vi: 'Thái Mạo', zh: '蔡瑁', py: 'Cài Mào', f: 'kinh', fam: 'vo', wu: 60, tong: 72, tri: 62, chinh: 60, role: 'gen', at: 'gianglang', army: { bo: 3, ky: 0, no: 4 }, loyal: 85,
      bio: 'Hào tộc đất Tương Dương, chị gái là vợ Lưu Biểu; nắm thủy quân Kinh Châu, ủng hộ Lưu Tông – người lấy cháu gái họ Thái.' },
    { id: 'hoangto', vi: 'Hoàng Tổ', zh: '黄祖', py: 'Huáng Zǔ', f: 'kinh', fam: 'vo', wu: 70, tong: 72, tri: 48, chinh: 45, role: 'gen', at: 'chau', army: { bo: 5, ky: 0, no: 4 }, loyal: 90,
      bio: 'Thái thú Giang Hạ của Lưu Biểu; năm 191 quân của ông bắn chết Tôn Kiên nên họ Tôn coi là kẻ thù, đánh nhiều lần chưa diệt được.' },
    { id: 'camninh', vi: 'Cam Ninh', zh: '甘宁', py: 'Gān Níng', f: 'kinh', fam: 'vo', wu: 90, tong: 80, tri: 60, chinh: 40, role: 'gen', at: 'chau', army: { bo: 1, ky: 0, no: 1 }, loyal: 30,
      bio: 'Thuở trẻ làm du hiệp, đeo chuông bên mình, buộc thuyền bằng gấm; nương Hoàng Tổ ba năm không được dùng, về sau sang với Tôn Quyền.' },
    { id: 'hoangtrung', vi: 'Hoàng Trung', zh: '黄忠', py: 'Huáng Zhōng', f: 'kinh', fam: 'vo', wu: 90, tong: 80, tri: 55, chinh: 50, role: 'gen', at: 'truongsa', army: { bo: 2, ky: 1, no: 1 }, loyal: 75,
      bio: 'Trung lang tướng của Lưu Biểu, cùng Lưu Bàn giữ huyện Du ở Trường Sa; về sau theo Lưu Bị, tuổi cao vẫn chém Hạ Hầu Uyên ở Định Quân sơn (219).' },
    { id: 'luuky', vi: 'Lưu Kỳ', zh: '刘琦', py: 'Liú Qí', f: 'kinh', fam: 'nho', wu: 40, tong: 55, tri: 60, chinh: 70, role: 'adv', at: 'gianglang', loyal: 90,
      bio: 'Con trưởng Lưu Biểu, bị mẹ kế họ Thái ghét; nghe Gia Cát Lượng kể tích "Thân Sinh ở trong thì nguy, Trùng Nhĩ ở ngoài thì yên", xin ra làm thái thú Giang Hạ (208).' },
    { id: 'luutong', vi: 'Lưu Tông', zh: '刘琮', py: 'Liú Cóng', f: 'kinh', fam: 'nho', wu: 30, tong: 40, tri: 45, chinh: 55, role: 'event', at: 'gianglang',
      bio: 'Con thứ Lưu Biểu, được họ Thái lập lên khi cha mất (208); nghe lời Khoái Việt, Hàn Tung dâng Kinh Châu hàng Tào Tháo.' },

    /* --- Ích Châu, Hán Trung --- */
    { id: 'luuchuong', vi: 'Lưu Chương', zh: '刘璋', py: 'Liú Zhāng', f: 'ich', fam: 'nho', wu: 30, tong: 40, tri: 50, chinh: 62, role: 'ruler', at: 'thanhdo', army: { bo: 7, ky: 1, no: 4 },
      bio: 'Con Lưu Yên, nối cha làm Ích Châu mục từ năm 194, tính hiền lành nhu nhược; giết mẹ và em của Trương Lỗ nên hai bên thành thù.' },
    { id: 'phapchinh', vi: 'Pháp Chính', zh: '法正', py: 'Fǎ Zhèng', f: 'ich', fam: 'nho', wu: 40, tong: 80, tri: 95, chinh: 70, role: 'adv', at: 'thanhdo', loyal: 30,
      bio: 'Người Phù Phong chạy loạn vào Thục, không được Lưu Chương trọng dụng; cùng Trương Tùng ngầm mời Lưu Bị vào Thục, về sau bày kế lấy Hán Trung.' },
    { id: 'hoangquyen', vi: 'Hoàng Quyền', zh: '黄权', py: 'Huáng Quán', f: 'ich', fam: 'nho', wu: 40, tong: 70, tri: 82, chinh: 78, role: 'adv', at: 'thanhdo', loyal: 85,
      bio: 'Chủ bạ của Lưu Chương, từng can không nên đón Lưu Bị; về sau theo Lưu Bị đánh Ngô, bị cắt đường về đành hàng Ngụy. Lưu Bị nói: "Ta phụ Hoàng Quyền, chứ Hoàng Quyền không phụ ta".' },
    { id: 'nghiemnhan', vi: 'Nghiêm Nhan', zh: '严颜', py: 'Yán Yán', f: 'ich', fam: 'vo', wu: 80, tong: 72, tri: 55, chinh: 55, role: 'gen', at: 'giangchau', army: { bo: 3, ky: 0, no: 2 }, loyal: 85,
      bio: 'Thái thú quận Ba của Lưu Chương; năm 214 bị Trương Phi bắt vẫn khẳng khái: "đất ta chỉ có tướng quân bị chém đầu, không có tướng quân đầu hàng".' },
    { id: 'truonglo', vi: 'Trương Lỗ', zh: '张鲁', py: 'Zhāng Lǔ', f: 'hantrung', fam: 'nho', wu: 30, tong: 52, tri: 70, chinh: 78, role: 'ruler', at: 'namtrinh', army: { bo: 6, ky: 1, no: 3 },
      bio: 'Cháu Trương Đạo Lăng, giáo chủ Ngũ Đấu Mễ đạo (五斗米道 Wǔdǒumǐ dào · đạo năm đấu gạo); cai trị Hán Trung bằng các tế tửu (祭酒 jìjiǔ · thầy cả), dựng nghĩa xá để gạo thịt cho người qua đường.' },
    { id: 'diemphu', vi: 'Diêm Phố', zh: '阎圃', py: 'Yán Pǔ', f: 'hantrung', fam: 'nho', wu: 20, tong: 50, tri: 82, chinh: 78, role: 'adv', at: 'namtrinh', loyal: 85,
      bio: 'Công tào của Trương Lỗ; can Trương Lỗ đừng xưng Hán Ninh vương, về sau khuyên chờ đúng lúc mới hàng Tào để được trọng đãi.' },
    { id: 'truongve', vi: 'Trương Vệ', zh: '张卫', py: 'Zhāng Wèi', f: 'hantrung', fam: 'vo', wu: 70, tong: 66, tri: 45, chinh: 40, role: 'gen', at: 'namtrinh', army: { bo: 3, ky: 0, no: 2 }, loyal: 95,
      bio: 'Em Trương Lỗ, cầm quân giữ Hán Trung; năm 215 đắp lũy hơn mười dặm giữ ải Dương Bình chống Tào Tháo.' },

    /* --- Lương Châu --- */
    { id: 'madang', vi: 'Mã Đằng', zh: '马腾', py: 'Mǎ Téng', f: 'ma', fam: 'vo', wu: 82, tong: 74, tri: 52, chinh: 60, role: 'ruler', at: 'tranthuong', army: { bo: 2, ky: 5, no: 1 },
      bio: 'Hậu duệ Phục Ba tướng quân Mã Viện, mẹ người Khương; cùng Hàn Toại hùng cứ Lương Châu. Được Chung Do hòa giải, về đóng ở Hòe Lý, làm Tiền tướng quân.' },
    { id: 'masieu', vi: 'Mã Siêu', zh: '马超', py: 'Mǎ Chāo', f: 'ma', fam: 'vo', wu: 96, tong: 82, tri: 50, chinh: 45, role: 'gen', at: 'bacdia', army: { bo: 1, ky: 4, no: 0 }, loyal: 90,
      bio: 'Con trưởng Mã Đằng, dũng mãnh nổi tiếng Lương Châu; năm 211 cùng Hàn Toại khởi binh ở Đồng Quan, suýt bắt được Tào Tháo; năm 214 về với Lưu Bị.' },
    { id: 'hantoai', vi: 'Hàn Toại', zh: '韩遂', py: 'Hán Suì', f: 'kimthanh', fam: 'vo', wu: 70, tong: 78, tri: 72, chinh: 55, role: 'ruler', at: [103.8, 36.1], army: { bo: 2, ky: 5, no: 1 },
      bio: 'Người Kim Thành, nổi dậy ở Lương Châu từ năm 184; hơn ba mươi năm hùng cứ phía tây, lúc hòa lúc chiến với Mã Đằng.' },

    /* --- Liêu Đông, Giao Chỉ, Hắc Sơn --- */
    { id: 'congtondo', vi: 'Công Tôn Độ', zh: '公孙度', py: 'Gōngsūn Dù', f: 'congton', fam: 'vo', wu: 65, tong: 72, tri: 68, chinh: 66, role: 'ruler', at: 'tuongbinh', army: { bo: 4, ky: 3, no: 1 },
      bio: 'Làm Liêu Đông thái thú từ năm 189, tự xưng Liêu Đông hầu, Bình Châu mục; đánh Cao Câu Ly, Ô Hoàn, vượt biển lấy đất Đông Lai, uy danh vang ra ngoài biển. Mất năm 204.' },
    { id: 'congtonkhang', vi: 'Công Tôn Khang', zh: '公孙康', py: 'Gōngsūn Kāng', f: 'congton', fam: 'vo', wu: 62, tong: 66, tri: 62, chinh: 60, role: 'gen', at: 'vuonghiem', army: { bo: 2, ky: 1, no: 1 }, loyal: 100,
      bio: 'Con Công Tôn Độ, nối nghiệp cha năm 204, lập quận Đới Phương (带方 Dàifāng) ở nam Lạc Lãng; năm 207 chém anh em Viên Thượng, Viên Hi dâng đầu cho Tào Tháo.' },
    { id: 'sinhiep', vi: 'Sĩ Nhiếp', zh: '士燮', py: 'Shì Xiè', f: 'giaochi', fam: 'nho', wu: 30, tong: 55, tri: 80, chinh: 90, role: 'ruler', at: 'coloa', army: { bo: 4, ky: 0, no: 3 },
      bio: 'Tổ tiên người nước Lỗ, sáu đời ở Giao Chỉ; làm thái thú Giao Chỉ hơn 40 năm, giữ yên phương nam giữa thời loạn. Sử Việt gọi ông là Sĩ Vương (士王 Shì wáng · vua Sĩ), tôn làm "Nam Giao học tổ" (南交学祖 Nán Jiāo xué zǔ · ông tổ học vấn đất Nam Giao).' },
    { id: 'sinhat', vi: 'Sĩ Nhất', zh: '士壹', py: 'Shì Yī', f: 'giaochi', fam: 'nho', wu: 40, tong: 55, tri: 62, chinh: 68, role: 'gen', at: 'hoppho', army: { bo: 2, ky: 0, no: 2 }, loyal: 100,
      bio: 'Em Sĩ Nhiếp, làm thái thú Hợp Phố; anh em họ Sĩ giữ các quận Giao Chỉ, Hợp Phố, Cửu Chân, Nam Hải, uy thế không ai sánh ở phương nam.' },
    { id: 'sihuy', vi: 'Sĩ Huy', zh: '士徽', py: 'Shì Huī', f: 'giaochi', fam: 'nho', wu: 45, tong: 50, tri: 55, chinh: 50, role: 'adv', at: 'coloa', loyal: 100,
      bio: 'Con Sĩ Nhiếp; năm 226 cha mất, tự xưng thái thú Giao Chỉ chống lệnh nhà Ngô, bị Lã Đại (吕岱 Lǚ Dài) dụ hàng rồi giết.' },
    { id: 'truongyen', vi: 'Trương Yên', zh: '张燕', py: 'Zhāng Yān', f: 'hacson', fam: 'vo', wu: 78, tong: 70, tri: 50, chinh: 50, role: 'ruler', at: 'thuongdang', army: { bo: 7, ky: 2, no: 1 },
      bio: 'Người Chân Định, Thường Sơn, nhanh nhẹn hơn người nên gọi là Phi Yến (飞燕 Fēiyàn · chim én bay); cầm đầu quân Hắc Sơn trên dãy Thái Hành, nhiều năm đánh nhau với Viên Thiệu. Năm 205 đem hơn mười vạn người hàng Tào.' },

    /* --- phương Bắc, Đông Bắc --- */
    { id: 'hotrutuyen', vi: 'Hô Trù Tuyền', zh: '呼厨泉', py: 'Hūchúquán', f: 'namhungno', fam: 'vo', wu: 66, tong: 62, tri: 45, chinh: 48, role: 'ruler', at: 'binhduong', army: { bo: 1, ky: 5, no: 1 },
      bio: 'Thiền Vu Nam Hung Nô từ năm 195, nối anh là Ư Phu La; người Nam Hung Nô lúc này sống ở Tịnh Châu, Hà Đông, trên danh nghĩa thần phục nhà Hán.' },
    { id: 'khubeo', vi: 'Khứ Ti', zh: '去卑', py: 'Qùbēi', f: 'namhungno', fam: 'vo', wu: 70, tong: 66, tri: 50, chinh: 50, role: 'gen', at: 'hasao', army: { bo: 0, ky: 3, no: 1 }, loyal: 85,
      bio: 'Hữu Hiền vương Nam Hung Nô; năm 195–196 đem quân hộ tống Hán Hiến Đế từ Trường An về Lạc Dương.' },
    { id: 'dapdon', vi: 'Đạp Đốn', zh: '蹋顿', py: 'Tàdùn', f: 'tqohoan', fam: 'vo', wu: 80, tong: 72, tri: 50, chinh: 50, role: 'ruler', at: 'lieutay', army: { bo: 1, ky: 7, no: 1 },
      bio: 'Cháu Khâu Lực Cư, nắm quyền Ô Hoàn các quận Liêu Tây, Liêu Đông, Hữu Bắc Bình; được Viên Thiệu ban ấn Thiền Vu và gả con gái trong họ.' },
    { id: 'lauban', vi: 'Lâu Ban', zh: '楼班', py: 'Lóubān', f: 'tqohoan', fam: 'vo', wu: 60, tong: 55, tri: 45, chinh: 50, role: 'gen', at: 'vochung', army: { bo: 0, ky: 3, no: 0 }, loyal: 80,
      bio: 'Con Khâu Lực Cư, người nối ngôi Thiền Vu Ô Hoàn; vì còn nhỏ nên anh họ Đạp Đốn nắm quyền thay.' },
    { id: 'khatynang', vi: 'Kha Tỷ Năng', zh: '轲比能', py: 'Kēbǐnéng', f: 'tienti', fam: 'vo', wu: 75, tong: 74, tri: 62, chinh: 60, role: 'ruler', at: 'dauman', army: { bo: 0, ky: 6, no: 1 },
      bio: 'Thủ lĩnh một bộ nhỏ của Tiên Ti, chia của công bằng nên được lòng người; học được cách làm binh khí, giáp trụ từ người Hán chạy loạn sang, về sau làm chủ phần lớn đất Tiên Ti.' },
    { id: 'bodocan', vi: 'Bộ Độ Căn', zh: '步度根', py: 'Bùdùgēn', f: 'tienti', fam: 'vo', wu: 68, tong: 64, tri: 48, chinh: 52, role: 'gen', at: 'vantrung', army: { bo: 0, ky: 4, no: 0 }, loyal: 60,
      bio: 'Cháu nội Đàn Thạch Hòe (檀石槐 Tánshíhuái) – người từng thống nhất Tiên Ti; giữ đất Vân Trung, Nhạn Môn, lúc hợp lúc tranh với Kha Tỷ Năng.' },
    { id: 'uycuudai', vi: 'Úy Cừu Đài', zh: '尉仇台', py: 'Wèi Chóutái', f: 'buyeo', fam: 'vo', wu: 55, tong: 58, tri: 50, chinh: 56, role: 'ruler', at: 'phudu', army: { bo: 3, ky: 3, no: 1 },
      bio: 'Vua Phù Dư cuối thời Hán; Công Tôn Độ thấy Phù Dư kẹp giữa Cao Câu Ly và Tiên Ti nên gả con gái trong họ cho ông, Phù Dư từ đó phụ thuộc Liêu Đông.' },
    { id: 'dienuu', vi: 'Sơn Thượng vương Diên Ưu', zh: '山上王延优', py: 'Shānshàng wáng Yányōu', f: 'caocauly', fam: 'vo', wu: 60, tong: 62, tri: 58, chinh: 60, role: 'ruler', at: 'lamdon', army: { bo: 4, ky: 2, no: 2 },
      bio: 'Vua thứ 10 của Cao Câu Ly (197–227), lên ngôi giữa lúc anh là Phát Kỳ (发岐 Fāqí) tranh ngôi và cầu viện Công Tôn Độ; năm 209 dời đô sang thành Hoàn Đô (丸都 Wándū).' },
    { id: 'tieuco', vi: 'Tiếu Cổ vương', zh: '肖古王', py: 'Xiàogǔ wáng', f: 'bachte', fam: 'vo', wu: 55, tong: 58, tri: 52, chinh: 55, role: 'ruler', at: 'chanphien', army: { bo: 4, ky: 1, no: 2 },
      bio: 'Vua Bách Tế theo Tam quốc sử ký (三国史记 Sānguó shǐjì) của Triều Tiên, trị vì 166–214; lúc này Bách Tế còn là một nước trong liên minh Mã Hàn, đóng đô ở thành Úy Lễ bên sông Hán.' },
    { id: 'naigiai', vi: 'Nại Giải Ni sư kim', zh: '奈解尼师今', py: 'Nàijiě níshījīn', f: 'tanla', fam: 'vo', wu: 55, tong: 58, tri: 52, chinh: 56, role: 'ruler', at: 'thinhan', army: { bo: 4, ky: 1, no: 2 },
      bio: 'Vua nước Tư Lô – tiền thân Tân La – theo Tam quốc sử ký, trị vì 196–230; nhiều lần đánh nhau với Bách Tế, năm 209 sai quân cứu nước Gia La (加罗 Jiāluó) bị tám nước ven biển đánh.' },
    { id: 'tidiho', vi: 'Ti Di Hô', zh: '卑弥呼', py: 'Bēimíhū', f: 'tamadai', fam: 'nho', wu: 20, tong: 45, tri: 80, chinh: 82, role: 'ruler', at: 'daihoa', army: { bo: 4, ky: 0, no: 2 },
      bio: 'Nữ vương Tà Mã Đài, được khoảng 30 nước người Nụy (倭 Wō · người Nhật cổ) cùng tôn lên sau thời Nụy quốc đại loạn; giỏi "quỷ đạo" (鬼道 guǐdào · phép đồng cốt), ở trong cung ít ai được gặp. Năm 239 sai sứ sang Ngụy, được phong "Thân Ngụy Nụy vương".' },

    /* --- Tây Vực – Trung Á --- */
    { id: 'kuchavuong', vi: 'Khâu Từ vương', zh: '龟兹王', py: 'Qiūcí wáng', f: 'kucha', fam: 'vo', wu: 50, tong: 55, tri: 50, chinh: 55, role: 'ruler', at: 'khautu', army: { bo: 3, ky: 1, no: 2 },
      bio: 'Sử không chép tên vua Khâu Từ lúc này; dòng vua họ Bạch (白 Bái) do Ban Siêu lập năm 91 vẫn trị vì. Khâu Từ là nước lớn nhất bắc Tây Vực, giỏi luyện sắt và âm nhạc.' },
    { id: 'khotanvuong', vi: 'Vu Điền vương', zh: '于阗王', py: 'Yútián wáng', f: 'khotan', fam: 'thuong', wu: 45, tong: 52, tri: 55, chinh: 58, role: 'ruler', at: 'vudien', army: { bo: 3, ky: 1, no: 2 },
      bio: 'Sử không chép tên vua Vu Điền lúc này; Vu Điền là nước lớn phía nam Tây Vực, có ngọc Côn Luân, sớm theo đạo Phật. Năm 222 sai sứ sang dâng cống nước Ngụy.' },
    { id: 'kangjuvuong', vi: 'Khang Cư vương', zh: '康居王', py: 'Kāngjū wáng', f: 'kangju', fam: 'thuong', wu: 55, tong: 58, tri: 52, chinh: 52, role: 'ruler', at: [69.25, 41.15], army: { bo: 1, ky: 6, no: 1 },
      bio: 'Sử không chép tên vua Khang Cư lúc này; người Khang Cư du mục bên sông Dược Sát (Syr Darya), làm chủ các ốc đảo Sogdia. Nhiều thương nhân, nhà sư họ Khang (康 Kāng) từ đây sang Trung Hoa.' },

    /* --- Ấn Độ --- */
    { id: 'vasudeva', vi: 'Ba Điều (Vāsudeva I)', zh: '波调', py: 'Bōdiào', f: 'quysuong', fam: 'vo', wu: 60, tong: 72, tri: 60, chinh: 70, role: 'ruler', at: [71.57, 34.01], army: { bo: 8, ky: 4, no: 2 },
      bio: 'Vua Quý Sương hùng mạnh cuối cùng (khoảng 190–230), đóng ở Purushapura (Peshawar); năm 229 sai sứ sang nước Ngụy, được phong "Thân Ngụy Đại Nguyệt Thị vương" (亲魏大月氏王 Qīn Wèi Dà Yuèzhī wáng).' },
    { id: 'yajnasri', vi: 'Yajña Śrī Śātakarṇi', zh: '耶若室利', py: 'Yēruòshìlì', f: 'satavahana', fam: 'vo', wu: 58, tong: 68, tri: 58, chinh: 66, role: 'ruler', at: [80.36, 16.57], army: { bo: 7, ky: 1, no: 3 },
      bio: 'Vị vua mạnh cuối cùng của nhà Sātavāhana – người Trung Hoa gọi đất này là An Đạt La; lấy lại đất từ người Saka phía tây, đúc tiền có hình thuyền buồm. Niên đại các vua cuối nhà này còn nhiều thuyết, khoảng 170–200.' },
    { id: 'rudrasena1', vi: 'Rudrasena I', zh: '楼陀罗斯那一世', py: 'Lóutuóluósīnà yī shì', f: 'taysatrap', fam: 'vo', wu: 58, tong: 64, tri: 56, chinh: 60, role: 'ruler', at: 'oxadien', army: { bo: 4, ky: 3, no: 2 },
      bio: 'Đại tổng đốc (Mahākṣatrapa) của người Saka ở Ujjayinī, lên ngôi khoảng năm 200 và trị vì tới khoảng 222, cai quản Gujarat, Malwa; tiền của dòng này ghi năm theo kỷ nguyên Saka (bắt đầu năm 78).' },
    { id: 'tqcholavuong', vi: 'Chola vương', zh: '朱罗王', py: 'Zhūluó wáng', f: 'tqchola', fam: 'vo', wu: 55, tong: 58, tri: 52, chinh: 55, role: 'ruler', at: [79.85, 11.15], army: { bo: 4, ky: 0, no: 2 },
      bio: 'Các vua Chola thời thơ ca Sangam đóng ở Uraiyur, cảng lớn là Puhar ở cửa sông Kaveri; sử không chép chắc vua nào trị vì khoảng năm 200.' },
    { id: 'tqpandyavuong', vi: 'Pandya vương', zh: '潘地亚王', py: 'Pāndìyà wáng', f: 'tqpandya', fam: 'thuong', wu: 52, tong: 56, tri: 55, chinh: 58, role: 'ruler', at: [78.12, 9.93], army: { bo: 4, ky: 0, no: 2 },
      bio: 'Các vua Pandya đóng ở Madurai, giữ nghề mò ngọc trai ở cảng Korkai và buôn bán với La Mã; thơ ca Sangam tả kinh đô rất phồn thịnh nhưng không chép chắc tên vua năm 200.' },

    /* --- Tây Á --- */
    { id: 'vologases5', vi: 'Vologases V', zh: '沃洛加西斯五世', py: 'Wòluòjiāxīsī wǔ shì', f: 'antuc', fam: 'vo', wu: 60, tong: 66, tri: 58, chinh: 60, role: 'ruler', at: [44.58, 33.09], army: { bo: 3, ky: 8, no: 3 },
      bio: 'Vua An Tức (Parthia) từ khoảng năm 191; năm 197–198 hoàng đế La Mã Septimius Severus đánh vào Lưỡng Hà, cướp phá kinh đô Ctesiphon nhưng hai lần vây thành Hatra không được phải rút. Mất năm 208.' },
    { id: 'severus', vi: 'Septimius Severus', zh: '塞维鲁', py: 'Sàiwéilǔ', f: 'daitan', fam: 'vo', wu: 68, tong: 86, tri: 76, chinh: 78, role: 'ruler', at: 'alexand', army: { bo: 14, ky: 2, no: 3 },
      bio: 'Hoàng đế La Mã (193–211), người Leptis Magna ở Bắc Phi; vừa đánh An Tức, lập tỉnh Lưỡng Hà (198), đầu năm 200 đang tuần du Ai Cập. Người Trung Hoa gọi La Mã là Đại Tần (大秦 Dàqín).' },
    { id: 'khosrov1', vi: 'Khosrov I', zh: '霍斯罗夫一世', py: 'Huòsīluófū yī shì', f: 'armen', fam: 'vo', wu: 58, tong: 60, tri: 55, chinh: 58, role: 'ruler', at: [44.3, 40.0], army: { bo: 2, ky: 3, no: 2 },
      bio: 'Vua Armenia thuộc một nhánh nhà Arsaces (cùng họ với vua An Tức), trị vì khoảng 191–217; Armenia nằm kẹp giữa La Mã và An Tức nên phải khéo léo giữ mình.' },

    /* --- La Mã (Đại Tần) – phần 6 --- */
    { id: 'caracalla', vi: 'Caracalla', zh: '卡拉卡拉', py: 'Kǎlākǎlā', f: 'daitan', fam: 'vo', wu: 78, tong: 66, tri: 45, chinh: 32, role: 'gen', at: 'alexand', loyal: 90,
      bio: 'Con trưởng Severus, tên chính thức Marcus Aurelius Antoninus, biệt hiệu Caracalla theo chiếc áo choàng Gaul ông hay mặc; mới 9 tuổi đã được phong Augustus (198). Tính tàn bạo, mê Alexandros Đại đế, được lính yêu vì trả lương hậu.' },
    { id: 'geta', vi: 'Geta', zh: '盖塔', py: 'Gàitǎ', f: 'daitan', fam: 'nho', wu: 50, tong: 50, tri: 58, chinh: 60, role: 'adv', at: 'alexand', loyal: 90,
      bio: 'Con thứ Severus, kém anh Caracalla chưa tới một tuổi, được phong Caesar (198); hiền hòa, thích giao du với văn nhân. Hai anh em ghét nhau từ nhỏ.' },
    { id: 'juliadomna', vi: 'Julia Domna', zh: '尤利娅·多姆娜', py: 'Yóulìyà Duōmǔnà', f: 'daitan', fam: 'nho', wu: 15, tong: 40, tri: 88, chinh: 84, role: 'adv', at: 'alexand', loyal: 100,
      bio: 'Hoàng hậu người Syria, con gái dòng tư tế thần Mặt Trời ở Emesa; được tôn là "Mẹ của doanh trại", quy tụ quanh mình một nhóm triết gia, văn sĩ như Philostratos.' },
    { id: 'juliamaesa', vi: 'Julia Maesa', zh: '尤利娅·梅萨', py: 'Yóulìyà Méisà', f: 'daitan', fam: 'thuong', wu: 15, tong: 48, tri: 86, chinh: 80, role: 'adv', at: 'roma', loyal: 95,
      bio: 'Chị của hoàng hậu Julia Domna, giàu có lớn; năm 218 bỏ vàng mua lòng quân đoàn ở Syria, đưa cháu ngoại Elagabalus lên ngôi, rồi lại dựng cháu ngoại kia là Severus Alexander.' },
    { id: 'juliamamaea', vi: 'Julia Mamaea', zh: '尤利娅·玛麦娅', py: 'Yóulìyà Mǎmàiyà', f: 'daitan', fam: 'nho', wu: 15, tong: 50, tri: 80, chinh: 76, role: 'adv', at: 'roma', loyal: 95,
      bio: 'Con gái Julia Maesa, mẹ của Severus Alexander; khi con lên ngôi (222) bà thực sự cầm quyền, từng mời nhà thần học Origenes tới giảng đạo.' },
    { id: 'plautianus', vi: 'Plautianus', zh: '普劳提亚努斯', py: 'Pǔláotíyànǔsī', f: 'daitan', fam: 'vo', wu: 70, tong: 72, tri: 74, chinh: 58, role: 'gen', at: 'alexand', army: { bo: 3, ky: 1, no: 0 }, loyal: 55,
      bio: 'Đồng hương Leptis Magna, Tổng trưởng cận vệ (praefectus praetorio) quyền thế nhất triều Severus, giàu hơn cả hoàng đế; được dựng tượng khắp nơi, gả con gái Plautilla cho Caracalla.' },
    { id: 'papinianus', vi: 'Papinianus', zh: '帕比尼安', py: 'Pàbǐní\'ān', f: 'daitan', fam: 'nho', wu: 20, tong: 50, tri: 95, chinh: 96, role: 'adv', at: 'roma', loyal: 95,
      bio: 'Luật gia lừng danh nhất La Mã, bạn và có thuyết cho là họ hàng của hoàng hậu Julia Domna; các lời giải luật của ông về sau được chép nhiều vào bộ luật Justinianus.' },
    { id: 'ulpianus', vi: 'Ulpianus', zh: '乌尔比安', py: 'Wū\'ěrbǐ\'ān', f: 'daitan', fam: 'nho', wu: 20, tong: 45, tri: 92, chinh: 92, role: 'adv', at: 'roma', loyal: 90,
      bio: 'Luật gia người Tyros, phụ tá của Papinianus; viết rất nhiều sách luật. Câu "công lý là ý chí bền bỉ trả cho mỗi người cái phần của họ" của ông được dùng làm câu mở đầu sách Institutiones của hoàng đế Justinianus.' },
    { id: 'macrinus', vi: 'Macrinus', zh: '马克里努斯', py: 'Mǎkèlǐnǔsī', f: 'daitan', fam: 'nho', wu: 45, tong: 55, tri: 76, chinh: 72, role: 'adv', at: 'roma', loyal: 55,
      bio: 'Người Moor ở Caesarea (Mauretania), xuất thân kỵ sĩ, giỏi luật; lúc này quản lý điền sản cho Plautianus. Về sau làm Tổng trưởng cận vệ rồi là hoàng đế đầu tiên không thuộc tầng lớp nguyên lão (217).' },
    { id: 'cassiusdio', vi: 'Cassius Dio', zh: '卡西乌斯·狄奥', py: 'Kǎxīwūsī Dí\'ào', f: 'daitan', fam: 'nho', wu: 30, tong: 55, tri: 88, chinh: 80, role: 'adv', at: 'roma', loyal: 85,
      bio: 'Nguyên lão người Nicaea (Bithynia), viết bộ "Lịch sử La Mã" 80 quyển bằng tiếng Hy Lạp – nguồn chính về thời Severus; về sau làm thống đốc châu Phi, Dalmatia, Pannonia Thượng.' },
    { id: 'galenos', vi: 'Galenos', zh: '盖伦', py: 'Gàilún', f: 'daitan', fam: 'nho', wu: 10, tong: 30, tri: 96, chinh: 60, role: 'adv', at: 'roma', loyal: 90,
      bio: 'Thầy thuốc người Pergamon, từng là ngự y của Marcus Aurelius và Commodus; mổ xẻ động vật để học giải phẫu, sách của ông làm gốc cho y học châu Âu và Ả Rập hơn một nghìn năm.' },
    { id: 'viriuslupus', vi: 'Virius Lupus', zh: '维里乌斯·卢普斯', py: 'Wéilǐwūsī Lúpǔsī', f: 'daitan', fam: 'vo', wu: 66, tong: 72, tri: 62, chinh: 64, role: 'gen', at: 'york', army: { bo: 6, ky: 1, no: 1 }, loyal: 90,
      bio: 'Thống đốc Britannia (khoảng 197–200); vì quân còn bận ở nơi khác nên phải bỏ tiền chuộc hòa với người Maeatae, rồi lo sửa lại các đồn lũy phía bắc.' },
    { id: 'fabiuscilo', vi: 'Fabius Cilo', zh: '法比乌斯·奇洛', py: 'Fǎbǐwūsī Qíluò', f: 'daitan', fam: 'vo', wu: 60, tong: 74, tri: 66, chinh: 76, role: 'gen', at: 'vindob', army: { bo: 6, ky: 2, no: 1 }, loyal: 90,
      bio: 'Bạn thân của Severus, làm thống đốc các tỉnh bên sông Danube; từ năm 203 là Tổng trấn thành Roma (praefectus urbi), thầy dạy của Caracalla – Caracalla gọi ông là "cha".' },
    { id: 'mariusmaximus', vi: 'Marius Maximus', zh: '马略·马克西穆斯', py: 'Mǎlüè Mǎkèxīmùsī', f: 'daitan', fam: 'vo', wu: 60, tong: 75, tri: 78, chinh: 70, role: 'gen', at: 'remi', army: { bo: 4, ky: 1, no: 1 }, loyal: 85,
      bio: 'Tướng của Severus trong các trận vây Byzantium và Lugdunum, sau làm thống đốc Gallia Belgica; ông còn viết tiểu sử mười hai hoàng đế (nay đã mất), sử gia đời sau hay trích.' },
    { id: 'alfenussenecio', vi: 'Alfenus Senecio', zh: '阿尔费努斯·塞内修', py: 'Ā\'ěrfèinǔsī Sàinèixiū', f: 'daitan', fam: 'vo', wu: 64, tong: 74, tri: 64, chinh: 68, role: 'gen', at: 'antiochia', army: { bo: 8, ky: 2, no: 2 }, loyal: 90,
      bio: 'Người Cuicul (Numidia), thống đốc Syria Coele khoảng năm 200, giữ biên giới với An Tức; khoảng 205–207 làm thống đốc Britannia, sửa lại các đồn dọc bức tường Hadrianus – có thuyết cho rằng thư xin viện binh của ông khiến Severus quyết sang Britannia.' },
    { id: 'maximinus', vi: 'Maximinus Thrax', zh: '马克西米努斯', py: 'Mǎkèxīmǐnǔsī', f: 'daitan', fam: 'vo', wu: 94, tong: 70, tri: 40, chinh: 30, role: 'gen', at: 'serdica', army: { bo: 2, ky: 2, no: 0 }, loyal: 80,
      bio: 'Người chăn cừu xứ Thrace to lớn, khỏe phi thường, vào lính thời Severus rồi lên dần từng bậc; năm 235 được quân đội tôn làm hoàng đế – người lính trơn đầu tiên ngồi ngai La Mã.' },

    /* --- châu Âu ngoài biên La Mã – phần 6 (sử không chép tên vua thì dùng tên chức) --- */
    { id: 'argentocoxus', vi: 'Argentocoxus', zh: '阿根托科苏斯', py: 'Āgēntuōkēsūsī', f: 'caledonia', fam: 'vo', wu: 72, tong: 62, tri: 50, chinh: 48, role: 'ruler', at: 'caled', army: { bo: 4, ky: 1, no: 1 },
      bio: 'Thủ lĩnh người Caledonii, chỉ được biết qua Cassius Dio: khi giảng hòa với Severus (khoảng 209–210), vợ ông đối đáp sắc sảo với hoàng hậu Julia Domna. Sử không chép năm 200 ông đã cầm quyền hay chưa.' },
    { id: 'marcomanvuong', vi: 'Vua Marcomanni', zh: '马科曼尼王', py: 'Mǎkēmànní wáng', f: 'marcoman', fam: 'vo', wu: 60, tong: 60, tri: 50, chinh: 50, role: 'ruler', at: 'praha', army: { bo: 4, ky: 2, no: 1 },
      bio: 'Sử không chép tên vua Marcomanni năm 200. Hai mươi năm trước, vua Ballomar của họ cầm đầu liên minh German tràn qua sông Danube, vây cả Aquileia ở bắc Ý (khoảng năm 170).' },
    { id: 'gaiobomarus', vi: 'Gaiobomarus', zh: '盖奥博马鲁斯', py: 'Gàiàobómǎlǔsī', f: 'quadi', fam: 'vo', wu: 62, tong: 60, tri: 52, chinh: 52, role: 'ruler', at: 'nitra', army: { bo: 3, ky: 3, no: 1 },
      bio: 'Vua người Quadi được Cassius Dio nhắc tên: khoảng năm 214 bị hoàng đế Caracalla bắt giết. Năm 200 ông đã làm vua hay chưa thì sử không chép rõ.' },
    { id: 'chattivuong', vi: 'Thủ lĩnh Chatti', zh: '卡蒂首领', py: 'Kǎdì shǒulǐng', f: 'chatti', fam: 'vo', wu: 64, tong: 58, tri: 48, chinh: 45, role: 'ruler', at: 'hanover', army: { bo: 4, ky: 1, no: 1 },
      bio: 'Sử không chép tên thủ lĩnh người Chatti năm 200. Năm 213 Caracalla đánh người Alamanni ở vùng sông Main, sát đất Chatti.' },
    { id: 'gothvuong', vi: 'Vua người Goth', zh: '哥特王', py: 'Gētè wáng', f: 'goth', fam: 'vo', wu: 66, tong: 60, tri: 48, chinh: 46, role: 'ruler', at: 'gdansk', army: { bo: 4, ky: 2, no: 1 },
      bio: 'Sử không chép tên vua người Goth lúc này; Jordanes (thế kỷ 6) kể truyền thuyết vua Filimer dẫn dân Goth xuống đất Scythia. Vua Goth đầu tiên có thật trong sử là Cniva (250–251).' },
    { id: 'carpivuong', vi: 'Thủ lĩnh Carpi', zh: '卡尔皮首领', py: 'Kǎ\'ěrpí shǒulǐng', f: 'carpi', fam: 'vo', wu: 60, tong: 56, tri: 48, chinh: 45, role: 'ruler', at: 'moldav', army: { bo: 3, ky: 1, no: 1 },
      bio: 'Sử không chép tên thủ lĩnh người Carpi. Họ là người Dacia chưa từng thuộc La Mã, về sau nhiều lần vượt sông Danube khiến các hoàng đế Philippus, Aurelianus phải thân chinh.' },
    { id: 'roxolanvuong', vi: 'Vua Roxolani', zh: '罗克索拉尼王', py: 'Luókèsuǒlāní wáng', f: 'sarmat', fam: 'vo', wu: 64, tong: 60, tri: 45, chinh: 42, role: 'ruler', at: 'poltava', army: { bo: 0, ky: 5, no: 1 },
      bio: 'Sử không chép tên vua Roxolani năm 200; thời Hadrianus vua của họ từng phàn nàn vì La Mã cắt bớt tiền trợ cấp (Historia Augusta chép).' },
    { id: 'alanvuong', vi: 'Vua người Alan', zh: '阿兰王', py: 'Ālán wáng', f: 'alan', fam: 'vo', wu: 66, tong: 62, tri: 46, chinh: 44, role: 'ruler', at: 'astrakh', army: { bo: 0, ky: 5, no: 1 },
      bio: 'Sử không chép tên vua người Alan năm 200. Năm 135 kỵ binh Alan từng tràn qua Kavkaz đánh Media, Armenia, bị Arrianos – thống đốc Cappadocia – chặn lại.' },
    { id: 'sauromates2', vi: 'Sauromates II', zh: '萨乌罗马特斯二世', py: 'Sàwūluómǎtèsī èr shì', f: 'bosporos', fam: 'vo', wu: 60, tong: 64, tri: 58, chinh: 62, role: 'ruler', at: 'pantikap', army: { bo: 3, ky: 2, no: 1 },
      bio: 'Vua Bosporos (khoảng 174–210), mang họ La Mã Tiberius Julius; bia ký năm 193 ghi ông đánh thắng người Siraces và người Scythia, thu phục đất Tauri ở Krym.' },
    { id: 'maurivuong', vi: 'Thủ lĩnh người Mauri', zh: '摩尔首领', py: 'Mó\'ěr shǒulǐng', f: 'mauri', fam: 'vo', wu: 62, tong: 58, tri: 46, chinh: 44, role: 'ruler', at: 'marrak', army: { bo: 1, ky: 3, no: 1 },
      bio: 'Sử không chép tên thủ lĩnh người Mauri năm 200. Ở Volubilis còn nhiều bàn thờ hòa ước (khoảng 140–280) giữa thống đốc La Mã và các tù trưởng (princeps) bộ Baquates.' },

    /* --- Đông Nam Á --- */
    { id: 'phamsuman', vi: 'Phạm Sư Man', zh: '范师蔓', py: 'Fàn Shīmàn', f: 'funan', fam: 'vo', wu: 78, tong: 82, tri: 66, chinh: 64, role: 'ruler', at: [105.4, 11.3], army: { bo: 5, ky: 0, no: 3 },
      bio: 'Đại tướng được người Phù Nam tôn làm vua đầu thế kỷ 3, tự xưng Phù Nam đại vương; đóng nhiều thuyền lớn, đánh chiếm hơn mười nước ven biển như Đốn Tốn (顿逊 Dùnxùn), mở đất năm, sáu nghìn dặm.' },
    { id: 'phamchien', vi: 'Phạm Chiên', zh: '范旃', py: 'Fàn Zhān', f: 'funan', fam: 'vo', wu: 72, tong: 68, tri: 60, chinh: 50, role: 'gen', at: [105.4, 11.3], army: { bo: 3, ky: 0, no: 1 }, loyal: 60,
      bio: 'Con người chị của Phạm Sư Man, làm tướng; về sau giết con Phạm Sư Man để giành ngôi, sai sứ sang Ấn Độ và nhà Ngô.' },
    { id: 'khulien', vi: 'Khu Liên', zh: '区连', py: 'Qū Lián', f: 'lamap', fam: 'vo', wu: 66, tong: 62, tri: 52, chinh: 55, role: 'ruler', at: [108.23, 15.83], army: { bo: 3, ky: 0, no: 2 },
      bio: 'Con một viên công tào họ Khu ở huyện Tượng Lâm, cuối quận Nhật Nam; khoảng năm 192 giết huyện lệnh, tự xưng vương, lập nước Lâm Ấp (林邑 Línyì) – tiền thân của Chăm Pa.' }
  ],

  /* ---------- chủ thành (126 thành gốc) ---------- */
  own: {
    /* họ Tào */
    duongdich: 'tao', dailuong: 'tao', huynhduong: 'tao', lacduong: 'tao', uyen: 'tao', trieuca: 'tao', bocduong: 'tao', dinhdao: 'tao', khucphu: 'tao',
    banhthanh: 'tao', habi: 'tao', dam: 'tao', langnha: 'tao', quanglang: 'tao', thoxuan: 'tao', anap: 'tao', phekhau: 'tao', lichduong: 'tao', hamcoc: 'tao', vuquan: 'tao',
    /* họ Viên */
    hamdan: 'vien', tuongquoc: 'vien', culoc: 'vien', dongvien: 'vien', nambi: 'vien', ke: 'vien', dich: 'vien', dai: 'vien', nhanmon: 'vien', tanduong: 'vien',
    lamtruy: 'vien', tucmac: 'vien', donglai: 'vien', bacduong: 'vien',
    /* Giang Đông */
    ngo: 'ton', coike: 'ton', luc: 'ton', baduong: 'ton', dongau: 'ton',
    /* Lưu Bị · Kinh · Ích · Hán Trung · Lương Châu */
    tran: 'lbi',
    gianglang: 'kinh', chau: 'kinh', truongsa: 'kinh', kiemtrung: 'kinh',
    thanhdo: 'ich', giangchau: 'ich', langtrung: 'ich', cungdo: 'ich', dien: 'ich', dalang: 'ich', ailao: 'ich',
    namtrinh: 'hantrung', taythanh: 'hantrung',
    tranthuong: 'ma', bacdia: 'ma', lungtay: 'kimthanh',
    thuongdang: 'hacson',
    /* Liêu Đông, Giao Chỉ */
    tuongbinh: 'congton', vuonghiem: 'congton',
    coloa: 'giaochi', lacviet: 'giaochi', hoppho: 'giaochi', phiennung: 'giaochi', yetduong: 'giaochi',
    /* phương Bắc */
    binhduong: 'namhungno', hasao: 'namhungno', thuongquan: 'namhungno',
    lieutay: 'tqohoan', vochung: 'tqohoan', ohoan: 'tqohoan',
    dauman: 'tienti', vantrung: 'tienti', macbac: 'tienti',
    /* Đông Bắc, Triều Tiên, Nhật Bản */
    phudu: 'buyeo', lamdon: 'caocauly', octhu: 'caocauly', chanphien: 'bachte', thinhan: 'tanla', daihoa: 'tamadai', noquoc: 'tamadai',
    /* Tây Vực, Ấn Độ */
    khautu: 'kucha', vudien: 'khotan', khangcu: 'kangju',
    lamthi: 'quysuong', dacxoa: 'quysuong', ketan: 'quysuong', mathaula: 'quysuong', oxadien: 'taysatrap', andala: 'satavahana',
    /* nằm trong ô kinh–vĩ độ của nước khác nhưng là đất hào cường */
    tindo: 'neu', quyson: 'neu',
    /* thảo nguyên bắc Caspi: nước Yểm Thái cũ, nay là người Alan */
    yemthai: 'alan',

    /* ===== châu Âu – Bắc Phi (phần 6, 139 thành): ghi thẳng theo mã thành ===== */
    /* Britannia tới bức tường Hadrianus; bắc bức tường là Caledonia; Hibernia (Ireland) chưa có nước */
    lond: 'daitan', york: 'daitan', deva: 'daitan', isca: 'daitan', caled: 'caledonia', dublin: 'neu', cashel: 'neu',
    /* Hispania */
    gades: 'daitan', corduba: 'daitan', cartnova: 'daitan', saguntum: 'daitan', toletum: 'daitan', tarraco: 'daitan', caesaraug: 'daitan',
    numantia: 'daitan', olisipo: 'daitan', bracara: 'daitan', asturica: 'daitan', balear: 'daitan',
    /* Gallia */
    massalia: 'daitan', narbo: 'daitan', tolosa: 'daitan', burdigala: 'daitan', lugdunum: 'daitan', gergovia: 'daitan', bibracte: 'daitan',
    lutetia: 'daitan', namnetes: 'daitan', remi: 'daitan',
    /* bờ trái sông Rhine và trong lũy Limes thuộc La Mã; bên kia là các bộ German */
    belgica: 'daitan', traiectum: 'daitan', colonia: 'daitan', treveri: 'daitan', mogont: 'daitan', augusta: 'daitan',
    norica: 'neu', hamburg: 'neu', magdeb: 'neu', hanover: 'chatti', brandenb: 'neu', meissen: 'neu',
    /* Alps – Danube: Raetia, Noricum, Pannonia thuộc La Mã; Bohemia, Moravia của Marcomanni, Quadi */
    helvet: 'daitan', juvavum: 'daitan', vindob: 'daitan', praha: 'marcoman', nitra: 'quadi', aquincum: 'daitan', sopianae: 'daitan',
    /* Italia và các đảo */
    roma: 'daitan', capua: 'daitan', tarentum: 'daitan', rhegium: 'daitan', syracusae: 'daitan', panormus: 'daitan', carales: 'daitan',
    aleria: 'daitan', arretium: 'daitan', bononia: 'daitan', mediol: 'daitan', genua: 'daitan', aquileia: 'daitan', taurini: 'daitan', ancona: 'daitan',
    /* Hy Lạp – Balkan – Dacia (Dacia thuộc La Mã từ năm 106) */
    athenai: 'daitan', korinthos: 'daitan', sparta: 'daitan', larissa: 'daitan', pella: 'daitan', ambracia: 'daitan', knossos: 'daitan',
    rhodos: 'daitan', byzantion: 'daitan', adrian: 'daitan', philippop: 'daitan', serdica: 'daitan', naissus: 'daitan', scodra: 'daitan',
    dyrrach: 'daitan', salona: 'daitan', singid: 'daitan', sarmizeg: 'daitan', tomis: 'daitan', durostor: 'daitan',
    /* bắc Biển Đen: Olbia, Chersonesos có quân La Mã đóng; Bosporos là chư hầu */
    moldav: 'carpi', halych: 'neu', olbia: 'daitan', chersones: 'daitan', pantikap: 'bosporos', tanais: 'bosporos', kyiv: 'neu', chernig: 'neu', poltava: 'sarmat',
    /* Ba Lan – Baltic – Scandinavia: người Goth ở hạ lưu Vistula, còn lại là các bộ lạc chưa lập nước */
    krakow: 'neu', gniezno: 'neu', plock: 'goth', gdansk: 'goth', prussia: 'neu', vilnius: 'neu', riga: 'neu', reval: 'neu', kobenh: 'neu',
    jylland: 'neu', lund: 'neu', gotaland: 'neu', uppsala: 'neu', oslo: 'neu', nidaros: 'neu', bergen: 'neu', turku: 'neu',
    /* Nga: rừng của các bộ Finn, Balt; thảo nguyên Volga của người Sarmatia, Alan */
    novgor: 'neu', neva: 'neu', pskov: 'neu', polotsk: 'neu', smolensk: 'neu', tver: 'neu', moskva: 'neu', rostov: 'neu', vladimir: 'neu',
    ryazan: 'neu', nizhny: 'neu', bolghar: 'neu', kursk: 'neu', voronezh: 'neu', saratov: 'neu', astrakh: 'alan', vologda: 'neu', arkhang: 'neu', perm: 'neu',
    /* Bắc Phi – Ai Cập: cả dải bờ biển thuộc La Mã; ngoài biên Mauretania là người Mauri */
    tingis: 'daitan', volubilis: 'daitan', marrak: 'mauri', iol: 'daitan', cirta: 'daitan', carthago: 'daitan', leptis: 'daitan',
    cyrene: 'daitan', alexand: 'daitan', memphis: 'daitan', thebai: 'daitan'
  },
  /* thành mới của toàn châu Á: ô đầu tiên khớp thì thuộc nước ấy, không khớp = hào cường */
  ownBox: [
    ['lamap', 107.6, 15.2, 109.0, 16.3],          // Tượng Lâm (Quảng Nam)
    ['giaochi', 105.0, 16.3, 108.0, 19.3],        // quận Nhật Nam (phần còn thuộc Giao Châu)
    ['funan', 102.5, 8.0, 107.6, 12.6],           // châu thổ Mê Kông
    ['tqpandya', 77.3, 8.0, 79.6, 10.4],          // Madurai
    ['tqchola', 78.6, 10.4, 80.6, 13.6],          // Puhar, Kanchi
    ['satavahana', 73.0, 14.8, 85.0, 20.0],       // cao nguyên Deccan, Andhra
    ['taysatrap', 68.5, 20.0, 77.5, 26.5],        // Gujarat, Saurashtra, Malwa
    ['quysuong', 64.5, 33.5, 76.0, 38.5],         // Bactria, Kapisa, Gandhara
    ['quysuong', 70.0, 26.8, 80.0, 33.5],         // Punjab tới Mathura
    ['kangju', 60.0, 38.6, 73.0, 45.0],           // Sogdia, Chach, Khwarezm
    ['daitan', 34.0, 25.5, 38.6, 29.5],           // tỉnh Arabia (tới Hegra)
    ['daitan', 26.0, 29.5, 41.2, 42.2],           // Tiểu Á, Syria, Judaea, Arabia, Lưỡng Hà thuộc La Mã
    ['armen', 41.2, 38.0, 47.0, 41.5],            // Armenia
    ['antuc', 41.2, 24.0, 62.8, 40.2]             // Lưỡng Hà, cao nguyên Iran, Persis, Margiana
  ],

  /* ---------- tên thành thời Tam Quốc ---------- */
  names: {
    phekhau: ['Trường An', '长安', 'Cháng\'ān', 'Kinh đô cũ của Tây Hán, bị loạn Đổng Trác, Lý Thôi tàn phá; Chung Do trấn giữ Quan Trung cho triều đình.'],
    tranthuong: ['Hữu Phù Phong', '右扶风', 'Yòu Fúfēng', 'Quận phía tây Trường An, trị sở Hòe Lý (槐里 Huáilǐ); Mã Đằng đóng quân ở đây.'],
    lungtay: ['Kim Thành', '金城', 'Jīnchéng', 'Đất của Hàn Toại bên thượng nguồn Hoàng Hà, gồm cả quận Lũng Tây; nhiều người Khương sinh sống.'],
    bacdia: ['An Định', '安定', 'Āndìng', 'Quận trên cao nguyên hoàng thổ phía tây bắc Trường An, đất của các tướng Quan Tây.'],
    lichduong: ['Tả Phùng Dực', '左冯翊', 'Zuǒ Píngyì', 'Một trong ba quận "Tam Phụ" quanh Trường An, trị sở Cao Lăng.'],
    hamcoc: ['Đồng Quan', '潼关', 'Tóngguān', 'Cửa ải dựng cuối thời Đông Hán thay Hàm Cốc quan, chặn đường từ Quan Trung ra Trung Nguyên; năm 211 Mã Siêu, Hàn Toại giao chiến với Tào Tháo ở đây.'],
    caono: ['Cao Nô', '高奴', 'Gāonú', 'Đất Thượng Quận cũ; cuối thời Hán triều đình bỏ ngỏ, người Khương, người Hồ tràn vào sinh sống.'],
    thuongquan: ['Thượng Quận', '上郡', 'Shàngjùn', 'Quận biên ải đã bị bỏ cuối thời Đông Hán; người Nam Hung Nô và người Hồ du mục làm chủ.'],
    namtrinh: ['Nam Trịnh', '南郑', 'Nánzhèng', 'Trị sở Hán Trung, trung tâm của Ngũ Đấu Mễ đạo; Trương Lỗ dựng nghĩa xá dọc đường cho người qua lại.'],
    taythanh: ['Tây Thành', '西城', 'Xīchéng', 'Phía đông Hán Trung, đất của họ Thân (Thân Đam, Thân Nghi) theo Trương Lỗ.'],
    thanhdo: ['Thành Đô', '成都', 'Chéngdū', 'Kinh đô Ích Châu của Lưu Chương; đất Thục giàu có, được gọi là "nước kho trời" (天府之国 tiānfǔ zhī guó).'],
    giangchau: ['Giang Châu', '江州', 'Jiāngzhōu', 'Trị sở quận Ba (Trùng Khánh ngày nay); Nghiêm Nhan giữ đất này cho Lưu Chương.'],
    binhduong: ['Bình Dương', '平阳', 'Píngyáng', 'Đất Hà Đông; Thiền Vu Nam Hung Nô Hô Trù Tuyền đặt vương đình ở đây.'],
    anap: ['An Ấp', '安邑', 'Ānyì', 'Trị sở quận Hà Đông, có hồ muối Giải Trì; năm 196 Hán Hiến Đế chạy loạn từng tạm ở đây.'],
    tanduong: ['Tấn Dương', '晋阳', 'Jìnyáng', 'Trị sở Tịnh Châu (Thái Nguyên); Cao Can, cháu gọi Viên Thiệu bằng cậu, làm thứ sử.'],
    thuongdang: ['Thượng Đảng', '上党', 'Shàngdǎng', 'Cao nguyên trên dãy Thái Hành; quân Hắc Sơn của Trương Yên ẩn hiện khắp vùng núi này.'],
    lacduong: ['Lạc Dương', '洛阳', 'Luòyáng', 'Kinh đô Đông Hán, bị Đổng Trác đốt phá năm 190; Hạ Hầu Đôn làm Hà Nam doãn, dựng lại đồng ruộng.'],
    duongdich: ['Hứa đô', '许都', 'Xǔdū', 'Năm 196 Tào Tháo đón Hán Hiến Đế về huyện Hứa, lập làm kinh đô và mở đồn điền quanh thành; năm 221 Tào Phi đổi tên là Hứa Xương.'],
    uyen: ['Uyển', '宛', 'Wǎn', 'Trị sở quận Nam Dương, đất luyện sắt; Trương Tú giữ thành này rồi hàng Tào năm 199. Phía nam là Tân Dã, Tương Dương của Lưu Biểu.'],
    banhthanh: ['Bành Thành', '彭城', 'Péngchéng', 'Đất Từ Châu; năm 198 Tào Tháo phá thành rồi vây bắt Lã Bố ở Hạ Bì.'],
    habi: ['Hạ Bì', '下邳', 'Xiàpī', 'Trị sở Từ Châu; tháng giêng năm 200 Tào Tháo lấy lại thành từ tay Lưu Bị, bắt Quan Vũ ở đây.'],
    dam: ['Đông Hải', '东海', 'Dōnghǎi', 'Quận Đông Hải (trị sở Đàm), quê họ Mi – nhà buôn giàu có giúp Lưu Bị.'],
    khucphu: ['Lỗ', '鲁', 'Lǔ', 'Nước Lỗ (trị sở Khúc Phụ), quê Khổng Tử; Khổng Dung – cháu 20 đời Khổng Tử – đang làm quan ở Hứa đô.'],
    dinhdao: ['Quyên Thành', '鄄城', 'Juànchéng', 'Thành giữ đất Duyện Châu, căn cứ cũ của Tào Tháo; trong trận Quan Độ Trình Dục giữ thành chỉ với 700 quân.'],
    dailuong: ['Trần Lưu', '陈留', 'Chénliú', 'Quận Trần Lưu (Khai Phong ngày nay). Bến Quan Độ (官渡 Guāndù) trên kênh Hồng Câu ở phía tây là nơi Tào Tháo dựng lũy chặn Viên Thiệu.'],
    tran: ['Nhữ Nam', '汝南', 'Rǔnán', 'Quận đông dân nhất nhà Hán, quê họ Viên; năm 200 tàn quân Khăn Vàng của Lưu Tịch nổi lên theo Viên Thiệu, Lưu Bị được sai tới hợp sức.'],
    ngo: ['Ngô', '吴', 'Wú', 'Trị sở quận Ngô (Tô Châu), đất gốc của họ Tôn ở Giang Đông.'],
    coike: ['Cối Kê', '会稽', 'Kuàijī', 'Quận Cối Kê, trị sở Sơn Âm; Tôn Sách tự lĩnh thái thú, trong núi có người Sơn Việt.'],
    quanglang: ['Quảng Lăng', '广陵', 'Guǎnglíng', 'Thái thú Trần Đăng mở mang thủy lợi, hai lần đánh lui quân Tôn Sách.'],
    bocduong: ['Bộc Dương', '濮阳', 'Púyáng', 'Trị sở quận Đông bên Hoàng Hà; bến Bạch Mã (白马 Báimǎ) nằm kề, đối diện Lê Dương của quân Viên.'],
    luc: ['Lư Giang', '庐江', 'Lújiāng', 'Năm 199 Tôn Sách đánh úp thành Hoàn (皖 Wǎn) của Lưu Huân, lấy được hai chị em Đại Kiều, Tiểu Kiều.'],
    thoxuan: ['Thọ Xuân', '寿春', 'Shòuchūn', 'Kinh đô của Viên Thuật – người tự xưng hoàng đế năm 197, mất năm 199; nay thuộc Dương Châu của triều đình.'],
    chau: ['Giang Hạ', '江夏', 'Jiāngxià', 'Quận Giang Hạ, trấn Hạ Khẩu nơi sông Hán đổ vào Trường Giang; Hoàng Tổ giữ đất này chặn họ Tôn.'],
    baduong: ['Dự Chương', '豫章', 'Yùzhāng', 'Thái thú Hoa Hâm mở cửa thành hàng Tôn Sách (199); Chu Du giữ Ba Khâu, Thái Sử Từ giữ miền tây chống Lưu Bàn.'],
    truongsa: ['Trường Sa', '长沙', 'Chángshā', 'Thái thú Trương Tiện (张羡 Zhāng Xiàn) đang chống lại Lưu Biểu; Hoàng Trung giữ huyện Du gần đó.'],
    gianglang: ['Giang Lăng', '江陵', 'Jiānglíng', 'Trị sở Nam quận, kho quân giới và thủy quân của Kinh Châu; Lưu Biểu ngự ở Tương Dương (襄阳 Xiāngyáng) phía bắc cùng quận.'],
    kiemtrung: ['Vũ Lăng', '武陵', 'Wǔlíng', 'Quận núi rừng phía tây hồ Động Đình, nhiều người Man.'],
    trieuca: ['Triều Ca', '朝歌', 'Zhāogē', 'Thuộc quận Hà Nội, đô cũ nhà Thương; bên kia sông là Lê Dương (黎阳 Líyáng) – nơi Viên Thiệu đóng đại quân.'],
    tuongquoc: ['Tương Quốc', '襄国', 'Xiāngguó', 'Thuộc nước Triệu, đất Ký Châu của Viên Thiệu.'],
    hamdan: ['Nghiệp', '邺', 'Yè', 'Trị sở Ký Châu, kinh đô của Viên Thiệu; năm 204 về tay Tào Tháo, về sau dựng đài Đồng Tước (铜雀台 Tóngquè tái · đài chim sẻ đồng).'],
    dongvien: ['Thường Sơn', '常山', 'Chángshān', 'Nước Thường Sơn; quê Triệu Vân và Trương Yên ở Chân Định (真定 Zhēndìng).'],
    culoc: ['Cự Lộc', '巨鹿', 'Jùlù', 'Quận Cự Lộc, quê Trương Giác – người dấy loạn Khăn Vàng năm 184.'],
    dai: ['Đại quận', '代郡', 'Dàijùn', 'Quận biên giới phía bắc, giáp đất Ô Hoàn và Tiên Ti.'],
    vantrung: ['Vân Trung', '云中', 'Yúnzhōng', 'Quận biên ải bị bỏ cuối thời Hán; người Tiên Ti của Bộ Độ Căn chăn nuôi khắp vùng.'],
    ke: ['Kế', '蓟', 'Jì', 'Trị sở U Châu (Bắc Kinh ngày nay), Viên Hi làm thứ sử; năm 199 Viên Thiệu diệt Công Tôn Toản ở Dịch Kinh gần đây.'],
    dich: ['Trác', '涿', 'Zhuō', 'Quận Trác, quê Lưu Bị và Trương Phi (theo Tam quốc diễn nghĩa, ba anh em kết nghĩa vườn đào ở đây).'],
    vochung: ['Hữu Bắc Bình', '右北平', 'Yòu Běipíng', 'Quận biên ải, người Ô Hoàn của Ô Diên (乌延 Wūyán) làm chủ.'],
    lieutay: ['Liễu Thành', '柳城', 'Liǔchéng', 'Trung tâm của Ô Hoàn ở Liêu Tây (Triều Dương, Liêu Ninh ngày nay); Đạp Đốn đóng ở đây.'],
    tuongbinh: ['Tương Bình', '襄平', 'Xiāngpíng', 'Trị sở Liêu Đông (Liêu Dương ngày nay), đất của Công Tôn Độ.'],
    lamtruy: ['Lâm Truy', '临淄', 'Línzī', 'Trị sở Thanh Châu; Viên Đàm làm thứ sử, từng đánh đuổi Khổng Dung khỏi Bắc Hải (196).'],
    tucmac: ['Bắc Hải', '北海', 'Běihǎi', 'Đất ven biển của Thanh Châu; quê Trịnh Huyền (郑玄 Zhèng Xuán) – bậc thầy kinh học nhà Hán – ở Cao Mật gần đây.'],
    langnha: ['Lang Nha', '琅邪', 'Lángyá', 'Đất của Tang Bá (臧霸 Zāng Bà), thủ lĩnh vùng Thái Sơn theo Tào; quê Gia Cát Lượng ở Dương Đô.'],
    donglai: ['Đông Lai', '东莱', 'Dōnglái', 'Bán đảo Sơn Đông, quê Thái Sử Từ; Công Tôn Độ từng vượt biển sang chiếm mấy huyện ở đây.'],
    bacduong: ['Tế Nam', '济南', 'Jǐnán', 'Nước Tế Nam; năm 184 Tào Tháo làm tướng quốc ở đây, phá bỏ hơn 600 đền thờ dâm tự.'],
    nambi: ['Bột Hải', '渤海', 'Bóhǎi', 'Quận Bột Hải (trị sở Nam Bì), nơi Viên Thiệu làm thái thú và khởi binh đánh Đổng Trác năm 190.'],
    hasao: ['Hà Sáo', '河套', 'Hétào', 'Đất trong khúc uốn Hoàng Hà; các quận Sóc Phương, Ngũ Nguyên đã bị bỏ, nay là đồng cỏ của Nam Hung Nô.'],
    dauman: ['Âm Sơn', '阴山', 'Yīnshān', 'Dãy núi và đồng cỏ phía bắc Trường Thành; các bộ Tiên Ti của Kha Tỷ Năng du mục từ đây tới phía bắc quận Đại.'],
    macbac: ['Mạc Bắc', '漠北', 'Mòběi', 'Thảo nguyên phía bắc sa mạc Gobi; sau khi Bắc Hung Nô bỏ đi về tây (thế kỷ 2), người Tiên Ti tràn vào.'],
    longthanh: ['Long Thành', '龙城', 'Lóngchéng', 'Nơi Hung Nô xưa tế trời; nay các bộ Tiên Ti, Đinh Linh rải rác.'],
    huuhien: ['Kim Vi sơn', '金微山', 'Jīnwēi shān', 'Dãy Altai; năm 91 quân Hán đánh tan Bắc Hung Nô ở đây, Thiền Vu chạy về tây.'],
    tahien: ['Cung Lư thủy', '弓卢水', 'Gōnglú shuǐ', 'Sông Kherlen; đồng cỏ của các bộ Tiên Ti phía đông.'],
    donghu: ['Đông bộ Tiên Ti', '鲜卑东部', 'Xiānbēi dōngbù', 'Đồng cỏ Khoa Nhĩ Thấm; các bộ Tiên Ti phía đông như Tố Lợi (素利 Sùlì), Di Gia (弥加 Míjiā) du mục ở đây.'],
    chieuvu: ['Trương Dịch', '张掖', 'Zhāngyè', 'Quận giữa hành lang Hà Tây; cuối thời Hán bị cắt khỏi triều đình, hào cường địa phương tự giữ.'],
    donhoang: ['Đôn Hoàng', '敦煌', 'Dūnhuáng', 'Cửa ngõ đi Tây Vực; cuối thời Hán bị cắt khỏi triều đình, có lúc hai mươi năm không có thái thú, hào tộc lấn át dân nghèo.'],
    huudo: ['Vũ Uy', '武威', 'Wǔwēi', 'Quận đầu hành lang Hà Tây; hào cường và người Khương, người Hồ ở xen nhau.'],
    laulan: ['Thiện Thiện', '鄯善', 'Shànshàn', 'Nước Lâu Lan cũ, đổi tên từ năm 77 TCN; năm 222 sai sứ dâng cống nước Ngụy.'],
    lamthi: ['Lam Thị thành', '蓝市城', 'Lánshì chéng', 'Kinh đô cũ của Đại Nguyệt Thị (Balkh); nay là đất gốc Bactria của Quý Sương.'],
    dien: ['Ích Châu quận', '益州郡', 'Yìzhōu jùn', 'Quận quanh hồ Điền Trì (Côn Minh), đất nước Điền cũ; hào trưởng họ Ung (雍 Yōng) có thế lực lớn.'],
    dalang: ['Tường Kha', '牂柯', 'Zāngkē', 'Quận Tường Kha (Quý Châu), đất nước Dạ Lang cũ.'],
    ailao: ['Vĩnh Xương', '永昌', 'Yǒngchāng', 'Quận lập năm 69 trên đất Ai Lao, có đường buôn qua Miến Điện sang Thân Độc (Ấn Độ).'],
    phiennung: ['Phiên Ngung', '番禺', 'Pānyú', 'Trị sở quận Nam Hải (Quảng Châu); Sĩ Vũ, em Sĩ Nhiếp, làm thái thú.'],
    quelam: ['Thương Ngô', '苍梧', 'Cāngwú', 'Trị sở Giao Châu ở Quảng Tín; thứ sử Trương Tân (张津 Zhāng Jīn) đóng ở đây, hay đánh nhau với Lưu Biểu.'],
    hoppho: ['Hợp Phố', '合浦', 'Hépǔ', 'Quận ven biển có nghề mò ngọc trai; Sĩ Nhất, em Sĩ Nhiếp, làm thái thú.'],
    dongda: ['Hầu Quan', '侯官', 'Hóuguān', 'Đất Mân (Phúc Châu) thuộc quận Cối Kê; người Sơn Việt và hào cường địa phương tự giữ.'],
    dongau: ['Vĩnh Ninh', '永宁', 'Yǒngníng', 'Huyện ven biển phía nam Cối Kê (Ôn Châu ngày nay), thuộc họ Tôn.'],
    coloa: ['Luy Lâu', '羸楼', 'Léilóu', 'Trị sở quận Giao Chỉ (Thuận Thành, Bắc Ninh ngày nay); thời Sĩ Nhiếp là trung tâm buôn bán, học thuật và Phật giáo sớm nhất ở Việt Nam.'],
    tayau: ['Uất Lâm', '郁林', 'Yùlín', 'Quận miền núi phía bắc Giao Chỉ, người Ô Hử (乌浒 Wūhǔ) sinh sống.'],
    lacviet: ['Cửu Chân', '九真', 'Jiǔzhēn', 'Quận Cửu Chân (Thanh Hóa ngày nay); Sĩ Vĩ, em Sĩ Nhiếp, làm thái thú.'],
    vuonghiem: ['Lạc Lãng', '乐浪', 'Lèlàng', 'Quận Lạc Lãng của nhà Hán (Bình Nhưỡng); nay do Công Tôn Độ ở Liêu Đông nắm giữ.'],
    chanphien: ['Úy Lễ thành', '慰礼城', 'Wèilǐ chéng', 'Kinh đô sớm của Bách Tế bên sông Hán (Seoul ngày nay).'],
    lamdon: ['Quốc Nội', '国内城', 'Guónèi chéng', 'Kinh đô Cao Câu Ly bên sông Áp Lục (Tập An ngày nay); vùng này gồm cả đất Đông Uế (东濊 Dōng Huì) ven biển phía đông.'],
    thinhan: ['Từ La Phạt', '徐罗伐', 'Xúluófá', 'Kinh đô nước Tư Lô (斯卢 Sīlú) – về sau là Tân La (Khánh Châu, Hàn Quốc ngày nay).'],
    bienhan: ['Biện Hàn', '弁韩', 'Biànhán', 'Các nước nhỏ ở hạ lưu sông Lạc Đông, giỏi đúc sắt bán cho người Hàn, người Nụy và quận Lạc Lãng; về sau là Gia Da (Kaya).'],
    noquoc: ['Nô quốc', '奴国', 'Núguó', 'Nước Nụy ở bắc Cửu Châu (Fukuoka), từng nhận ấn vàng của nhà Hán năm 57; nay theo liên minh của nữ vương Ti Di Hô.'],
    daihoa: ['Tà Mã Đài', '邪马台', 'Xiémǎtái', 'Nước của nữ vương Ti Di Hô; vị trí còn tranh cãi giữa miền Kinki (di chỉ Makimuku ở Nara) và bắc Cửu Châu – ở đây đặt theo thuyết Kinki.'],
    mathaula: ['Ma Thâu La', '秣菟罗', 'Mòtùluó', 'Mathurā – kinh đô phía nam của Quý Sương, trung tâm điêu khắc tượng Phật và tượng thần Ấn giáo.'],
    oxadien: ['Ô Xà Diễn Na', '邬阇衍那', 'Wūshéyǎnnà', 'Ujjayinī – kinh đô của các Đại tổng đốc người Saka (Tây Satrap).'],
    dacxoa: ['Đắc Xoa Thủy La', '呾叉始罗', 'Dáchāshǐluó', 'Takṣaśilā (Taxila), gần Purushapura (Peshawar) – kinh đô Quý Sương; nghệ thuật Phật giáo Gandhāra rực rỡ.'],
    andala: ['An Đạt La', '案达罗', 'Àndáluó', 'Đất Andhra bên sông Krishna; kinh đô Dhānyakaṭaka (Amarāvatī) có đại tháp Phật, cảng buôn bán với La Mã.'],

    /* ===== châu Âu – Bắc Phi năm 200 (phần 6; ghi theo mã thành cố định) ===== */
    /* Britannia, Caledonia, Hibernia */
    lond: ['Londinium', '伦蒂尼恩', 'Lúndìní\'ēn', 'Thành buôn lớn nhất Britannia bên sông Thames, có cầu gỗ và bến cảng; khoảng năm 190–225 dựng tường đá phía đất liền.'],
    york: ['Eboracum', '埃博拉库姆', 'Āibólākùmǔ', 'Đồn của quân đoàn VI Victrix, trung tâm quân sự miền bắc Britannia; năm 208–211 hoàng đế Severus đóng triều đình ở đây.'],
    deva: ['Deva', '德瓦', 'Déwǎ', 'Đồn của quân đoàn XX Valeria Victrix, canh giữ đất Wales.'],
    isca: ['Isca Dumnoniorum', '伊斯卡', 'Yīsīkǎ', 'Thành của người Dumnonii ở tây nam Britannia, gần các mỏ thiếc Cornwall.'],
    caled: ['Caledonia', '喀里多尼亚', 'Kālǐduōníyà', 'Đất núi phía bắc bức tường Antoninus đã bỏ, của người Maeatae và người Caledonii; La Mã chưa bao giờ giữ được lâu.'],
    dublin: ['Temair', '塔拉', 'Tǎlā', 'Đồi Tara – nơi truyền thuyết Ireland kể các vua tối cao làm lễ lên ngôi; Ptolemy chép tên bến Eblana ở bờ biển gần đây. Hibernia chưa từng thuộc La Mã.'],
    cashel: ['Mumu', '芒斯特', 'Mángsītè', 'Xứ Munster miền nam Hibernia, đất của các bộ tộc Celt chưa lập nước.'],
    /* Hispania */
    gades: ['Gades', '加的斯', 'Jiādìsī', 'Hải cảng Phoenicia cổ trên đảo ngoài cửa biển Đại Tây Dương, nổi tiếng nước mắm garum và đền Hercules.'],
    corduba: ['Corduba', '科尔杜巴', 'Kē\'ěrdùbā', 'Thủ phủ tỉnh Hispania Baetica giàu dầu ô liu, quê hai cha con Seneca.'],
    cartnova: ['Carthago Nova', '新迦太基', 'Xīn Jiātàijī', 'Cảng do người Carthage dựng, bên cạnh có mỏ bạc lớn.'],
    saguntum: ['Saguntum', '萨贡托', 'Sàgòngtuō', 'Thành ven biển từng bị Hannibal vây năm 219 TCN, mở đầu chiến tranh Punic lần hai.'],
    toletum: ['Toletum', '托莱图姆', 'Tuōláitúmǔ', 'Thành trên khúc uốn sông Tagus giữa cao nguyên Meseta, đất của người Carpetani.'],
    tarraco: ['Tarraco', '塔拉科', 'Tǎlākē', 'Thủ phủ tỉnh Hispania Tarraconensis – tỉnh lớn nhất đế quốc.'],
    caesaraug: ['Caesaraugusta', '恺撒奥古斯塔', 'Kǎisǎ Àogǔsītǎ', 'Thuộc địa của cựu binh thời Augustus bên sông Ebro.'],
    numantia: ['Numantia', '努曼提亚', 'Nǔmàntíyà', 'Thành người Celtiberia bị Scipio Aemilianus vây hạ năm 133 TCN, nay là thị trấn nhỏ.'],
    olisipo: ['Olisipo', '奥利西波', 'Àolìxībō', 'Thành bên cửa sông Tagus của tỉnh Lusitania.'],
    bracara: ['Bracara Augusta', '布拉卡拉', 'Bùlākǎlā', 'Thành của người Callaeci ở tây bắc Hispania, đất có mỏ vàng.'],
    asturica: ['Asturica Augusta', '阿斯图里卡', 'Āsītúlǐkǎ', 'Trung tâm vùng mỏ vàng Las Médulas; gần đó là đồn quân đoàn VII Gemina (thành León về sau).'],
    balear: ['Palma', '帕尔马', 'Pà\'ěrmǎ', 'Thành trên đảo Mallorca của quần đảo Baleares, quê những tay ném đá nổi tiếng.'],
    /* Gallia */
    massalia: ['Massilia', '马西利亚', 'Mǎxīlìyà', 'Thành cảng do người Hy Lạp Phocaea lập khoảng năm 600 TCN.'],
    narbo: ['Narbo Martius', '纳博', 'Nàbó', 'Thủ phủ tỉnh Gallia Narbonensis, thuộc địa La Mã đầu tiên ở xứ Gaul (118 TCN).'],
    tolosa: ['Tolosa', '托洛萨', 'Tuōluòsà', 'Thành của người Volcae Tectosages bên sông Garonne.'],
    burdigala: ['Burdigala', '布尔迪加拉', 'Bù\'ěrdíjiālā', 'Cảng buôn lớn của tỉnh Aquitania bên sông Garonne, vùng đã bắt đầu trồng nho làm rượu.'],
    lugdunum: ['Lugdunum', '卢格杜努姆', 'Lúgédùnǔmǔ', 'Thủ phủ ba tỉnh Gallia, có xưởng đúc tiền và bàn thờ chung của các bộ Gaul; năm 197 Severus đánh bại Clodius Albinus ngay tại đây rồi cho cướp phá thành.'],
    gergovia: ['Augustonemetum', '奥古斯托内梅图姆', 'Àogǔsītuōnèiméitúmǔ', 'Thành của người Arverni, cạnh cao nguyên Gergovia nơi Vercingetorix thắng Caesar năm 52 TCN.'],
    bibracte: ['Augustodunum', '奥古斯托杜努姆', 'Àogǔsītuōdùnǔmǔ', 'Thành do Augustus dựng thay đồn núi Bibracte của người Aedui, nổi tiếng trường học tiếng Latinh.'],
    lutetia: ['Lutetia', '卢泰西亚', 'Lútàixīyà', 'Thị trấn của người Parisii trên đảo giữa sông Seine.'],
    namnetes: ['Condevicnum', '孔德维克农', 'Kǒngdéwéikènóng', 'Cảng của người Namnetes ở cửa sông Loire.'],
    remi: ['Durocortorum', '杜罗科尔托鲁姆', 'Dùluókē\'ěrtuōlǔmǔ', 'Thủ phủ tỉnh Gallia Belgica, thành của người Remi – đồng minh trung thành của La Mã từ thời Caesar.'],
    /* Vùng thấp – Đức */
    belgica: ['Turnacum', '图尔纳库姆', 'Tú\'ěrnàkùmǔ', 'Thành của người Menapii trong tỉnh Gallia Belgica, vùng đầm lầy ven biển Bắc.'],
    traiectum: ['Traiectum', '特拉耶克图姆', 'Tèlāyēkètúmǔ', 'Đồn bên chỗ lội qua sông Rhine cũ, trên tuyến lũy biên giới Hạ Germania.'],
    colonia: ['Colonia Agrippina', '科洛尼亚', 'Kēluòníyà', 'Thủ phủ tỉnh Hạ Germania bên sông Rhine, đất đóng hạm đội sông Classis Germanica.'],
    treveri: ['Augusta Treverorum', '奥古斯塔·特雷维罗鲁姆', 'Àogǔsītǎ Tèléiwéiluólǔmǔ', 'Thành lớn của người Treveri bên sông Moselle, có cầu đá, đấu trường và cổng thành Porta Nigra.'],
    mogont: ['Mogontiacum', '莫贡提亚库姆', 'Mògòngtíyàkùmǔ', 'Đồn quân đoàn XXII Primigenia, thủ phủ tỉnh Thượng Germania; bên kia sông Rhine là đất Chatti.'],
    augusta: ['Augusta Vindelicum', '奥古斯塔·温德利库姆', 'Àogǔsītǎ Wēndélìkùmǔ', 'Thủ phủ tỉnh Raetia; người Hermunduri được phép qua lại buôn bán ở đây.'],
    norica: ['Hermunduri', '赫尔蒙杜里', 'Hè\'ěrméngdùlǐ', 'Đất người Hermunduri ngay ngoài lũy Limes Raetia; Tacitus gọi họ là bộ German trung thành với La Mã.'],
    hamburg: ['Saxones', '撒克逊', 'Sākèxùn', 'Đất người Saxon và người Chauci ở cổ bán đảo Jylland, bờ biển Bắc; Ptolemy là người đầu tiên chép tên Saxon.'],
    hanover: ['Mattium', '马提乌姆', 'Mǎtíwūmǔ', 'Thành chính của người Chatti theo Tacitus, bị Germanicus đốt năm 15; vùng này trên sa bàn tính cả đất Hesse.'],
    brandenb: ['Semnones', '塞姆农', 'Sàimǔnóng', 'Đất người Semnones giữa sông Elbe và sông Oder – Tacitus gọi họ là bộ lâu đời và cao quý nhất của người Suebi.'],
    /* Alps – Danube */
    helvet: ['Turicum', '图里库姆', 'Túlǐkùmǔ', 'Trạm thu thuế quan bên hồ Zürich, đất người Helvetii.'],
    juvavum: ['Iuvavum', '尤瓦武姆', 'Yóuwǎwǔmǔ', 'Thành của tỉnh Noricum, giàu muối mỏ và sắt Noricum nổi tiếng.'],
    vindob: ['Vindobona', '文多博纳', 'Wénduōbónà', 'Đồn quân đoàn X Gemina bên sông Danube; tương truyền Marcus Aurelius mất ở đây năm 180.'],
    praha: ['Boiohaemum', '波希米亚', 'Bōxīmǐyà', 'Bohemia – "đất của người Boii" cũ, nay là đất người Marcomanni, giữa vòng núi rừng.'],
    nitra: ['Laugaricio', '劳加里修', 'Láojiālǐxiū', 'Đất người Quadi; vách đá Trenčín gần đây khắc chữ La Mã năm 179 ghi 855 lính quân đoàn II Adiutrix trú đông ở Laugaricio – dấu La Mã xa nhất về phía bắc.'],
    aquincum: ['Aquincum', '阿昆库姆', 'Ākūnkùmǔ', 'Đồn quân đoàn II Adiutrix, thủ phủ tỉnh Hạ Pannonia; Severus từng làm thống đốc Thượng Pannonia trước khi lên ngôi.'],
    sopianae: ['Sopianae', '索皮亚奈', 'Suǒpíyànài', 'Thành nhỏ trong tỉnh Hạ Pannonia, nơi giao các đường lớn.'],
    /* Italia */
    roma: ['Roma', '罗马', 'Luómǎ', 'Kinh đô đế quốc, khoảng một triệu dân; đấu trường Colosseum, quảng trường Forum, đền Pantheon. Tường thành Servius cũ đã đổ nát – phải tới năm 271 mới xây tường mới.'],
    capua: ['Capua', '卡普阿', 'Kǎpǔ\'ā', 'Thành giàu có của xứ Campania, có đấu trường lớn thứ hai nước Ý; nơi Spartacus khởi nghĩa năm 73 TCN.'],
    tarentum: ['Tarentum', '塔兰托', 'Tǎlántuō', 'Thành Hy Lạp cũ ở gót chiếc ủng nước Ý, nổi tiếng nghề nhuộm và len.'],
    rhegium: ['Rhegium', '雷吉乌姆', 'Léijíwūmǔ', 'Thành ở mũi chiếc ủng, nhìn sang đảo Sicilia qua eo Messina.'],
    syracusae: ['Syracusae', '叙拉古', 'Xùlāgǔ', 'Thành Hy Lạp lớn nhất đảo Sicilia, quê nhà toán học Archimedes.'],
    panormus: ['Panormus', '帕诺尔穆斯', 'Pànuò\'ěrmùsī', 'Hải cảng do người Phoenicia lập ở tây bắc Sicilia.'],
    carales: ['Carales', '卡拉莱斯', 'Kǎlāláisī', 'Thành chính của đảo Sardinia, đất lúa mì và nơi đày người có tội.'],
    aleria: ['Aleria', '阿莱里亚', 'Āláilǐyà', 'Thuộc địa La Mã trên bờ đông đảo Corsica.'],
    arretium: ['Florentia', '佛罗伦提亚', 'Fóluólúntíyà', 'Thuộc địa cựu binh bên sông Arno ở xứ Etruria; gần đó là Arretium nổi tiếng đồ gốm đỏ.'],
    bononia: ['Bononia', '博诺尼亚', 'Bónuòníyà', 'Thành bên đường Via Aemilia ở đồng bằng sông Po.'],
    mediol: ['Mediolanum', '梅迪奥拉努姆', 'Méidí\'àolānǔmǔ', 'Thành lớn ở đồng bằng sông Po, đầu mối các đường qua dãy Alps.'],
    genua: ['Genua', '热那亚', 'Rènàyà', 'Hải cảng xứ Liguria.'],
    aquileia: ['Aquileia', '阿奎莱亚', 'Ākuíláiyà', 'Thành cửa ngõ phía đông bắc nước Ý, chợ hổ phách và sắt, từng bị người Marcomanni vây khoảng năm 170.'],
    taurini: ['Augusta Taurinorum', '奥古斯塔·陶里诺鲁姆', 'Àogǔsītǎ Táolǐnuòlǔmǔ', 'Thuộc địa của người Taurini dưới chân dãy Alps, đường lên đèo sang Gallia.'],
    ancona: ['Ancona', '安科纳', 'Ānkēnà', 'Hải cảng bên biển Adriatic, có khải hoàn môn của hoàng đế Traianus.'],
    /* Hy Lạp – Balkan */
    athenai: ['Athenae', '雅典', 'Yǎdiǎn', 'Thành văn hóa của đế quốc, có trường triết học do hoàng đế Marcus Aurelius cấp lương thầy giáo.'],
    korinthos: ['Corinthus', '科林斯', 'Kēlínsī', 'Thủ phủ tỉnh Achaea trên eo đất giữa hai biển, do Caesar dựng lại năm 44 TCN.'],
    sparta: ['Sparta', '斯巴达', 'Sībādá', 'Thành chiến binh xưa, nay sống bằng việc đón khách tới xem các lễ hội cổ.'],
    larissa: ['Larisa', '拉里萨', 'Lālǐsà', 'Thành chính của đồng bằng Thessalia, đất nuôi ngựa.'],
    pella: ['Thessalonica', '帖撒罗尼迦', 'Tiěsāluóníjiā', 'Thủ phủ tỉnh Macedonia bên đường Via Egnatia; Pella – kinh đô cũ của Alexandros – nằm gần đó.'],
    ambracia: ['Nicopolis', '尼科波利斯', 'Níkēbōlìsī', '"Thành chiến thắng" do Augustus dựng sau trận Actium (31 TCN), thủ phủ tỉnh Epirus.'],
    knossos: ['Gortyna', '戈尔蒂纳', 'Gē\'ěrdìnà', 'Thủ phủ tỉnh Creta và Cyrenaica; cung điện Knossos cổ ở gần đó đã thành phế tích.'],
    rhodos: ['Rhodus', '罗得', 'Luódé', 'Đảo buôn bán, trường hùng biện danh tiếng; tượng thần Mặt Trời khổng lồ đã đổ vì động đất từ năm 226 TCN.'],
    byzantion: ['Byzantium', '拜占庭', 'Bàizhàntíng', 'Theo Pescennius Niger nên bị Severus vây ba năm (193–196), tường thành bị phá, thành bị giáng xuống làm làng của Perinthus; nay đang được dựng lại.'],
    adrian: ['Hadrianopolis', '哈德良堡', 'Hādéliáng bǎo', 'Thành do hoàng đế Hadrianus dựng ở xứ Thrace, bên sông Hebrus.'],
    philippop: ['Philippopolis', '菲利波波利斯', 'Fēilìbōbōlìsī', 'Thành lớn nhất xứ Thrace, do Philippos II nước Macedonia dựng; có sân vận động và nhà hát.'],
    serdica: ['Serdica', '塞尔迪卡', 'Sài\'ěrdíkǎ', 'Thành của người Thrace Serdi trên đường quân sự từ sông Danube xuống Byzantium.'],
    naissus: ['Naissus', '奈苏斯', 'Nàisūsī', 'Thành giữ ngã ba đường của tỉnh Thượng Moesia.'],
    scodra: ['Scodra', '斯科德拉', 'Sīkēdélā', 'Kinh đô cũ của vương quốc Illyria, nay thuộc tỉnh Dalmatia.'],
    dyrrach: ['Dyrrachium', '底拉西乌姆', 'Dǐlāxīwūmǔ', 'Hải cảng đầu đường Via Egnatia, bến qua biển sang Brundisium.'],
    salona: ['Salona', '萨洛纳', 'Sàluònà', 'Thủ phủ tỉnh Dalmatia bên bờ biển Adriatic.'],
    singid: ['Singidunum', '辛吉杜努姆', 'Xīnjídùnǔmǔ', 'Đồn quân đoàn IV Flavia nơi sông Sava đổ vào sông Danube.'],
    sarmizeg: ['Ulpia Traiana Sarmizegetusa', '萨尔米泽杰图萨', 'Sà\'ěrmǐzéjiétúsà', 'Thủ phủ tỉnh Dacia do hoàng đế Traianus lập sau khi diệt vua Decebalus (106); Dacia có nhiều mỏ vàng.'],
    tomis: ['Tomis', '托米斯', 'Tuōmǐsī', 'Thành Hy Lạp bên Biển Đen, nơi thi sĩ Ovidius bị đày và mất (khoảng năm 17).'],
    durostor: ['Durostorum', '杜罗斯托鲁姆', 'Dùluósītuōlǔmǔ', 'Đồn quân đoàn XI Claudia bên hạ lưu sông Danube, tỉnh Hạ Moesia.'],
    /* bắc Biển Đen */
    moldav: ['Petrodava', '佩特罗达瓦', 'Pèitèluódáwǎ', 'Đồn lũy trên núi của người Dacia tự do (Carpi) ở Moldavia, Ptolemy có chép tên.'],
    olbia: ['Olbia', '奥尔比亚', 'Ào\'ěrbǐyà', 'Thành Hy Lạp ở cửa sông Bug; từ thời Antoninus Pius có quân La Mã đóng giữ.'],
    chersones: ['Chersonesus', '克森尼索', 'Kèsēnnísuǒ', 'Thành Hy Lạp ở tây nam Krym, có quân La Mã đóng ở đồn Charax gần đó.'],
    pantikap: ['Panticapaeum', '潘提卡彭', 'Pāntíkǎpéng', 'Kinh đô vương quốc Bosporos bên eo Kerch, sống nhờ lúa mì và cá muối.'],
    tanais: ['Tanais', '塔奈斯', 'Tǎnàisī', 'Chợ Hy Lạp xa nhất về phía đông bắc, ở cửa sông Don (sông Tanais), nơi người du mục đem nô lệ, da thú tới đổi.'],
    kyiv: ['Borysthenes', '博里斯泰内斯', 'Bólǐsītàinèisī', 'Trung lưu sông Dnepr – người Hy Lạp gọi là sông Borysthenes; làng nông nghiệp rải rác, chưa có thành.'],
    poltava: ['Roxolani', '罗克索拉尼', 'Luókèsuǒlāní', 'Thảo nguyên của người Sarmatia nhánh Roxolani giữa sông Dnepr và sông Don.'],
    /* Ba Lan – Baltic – Scandinavia */
    gdansk: ['Gothiscandza', '哥特斯坎扎', 'Gētèsīkǎnzhā', 'Cửa sông Vistula – theo truyền thuyết Jordanes chép, nơi người Goth đổ bộ từ Scandinavia; đất người Gutones và Gepid.'],
    prussia: ['Aestii', '埃斯蒂', 'Āisīdì', 'Đất người Aestii (Balt) – Tacitus chép họ nhặt hổ phách ven biển bán sang La Mã.'],
    kobenh: ['Himlingøje', '希姆林厄耶', 'Xīmǔlín\'èyē', 'Đảo Zealand; mộ các thủ lĩnh ở Himlingøje chôn nhiều đồ đồng, đồ thủy tinh La Mã – có lẽ là trung tâm quyền lực lớn nhất Scandinavia thế kỷ 3.'],
    jylland: ['Cimbrica Chersonesus', '辛布里半岛', 'Xīnbùlǐ bàndǎo', 'Bán đảo Jylland, quê người Cimbri cũ; đầm lầy Illerup gần đây chôn vũ khí của cả một đạo quân bị đánh bại khoảng năm 205.'],
    lund: ['Uppåkra', '乌普奥克拉', 'Wūpǔ\'àokèlā', 'Làng lớn có đền thờ ở Scania, trung tâm quyền lực và buôn bán suốt nghìn năm thời đồ sắt.'],
    uppsala: ['Suiones', '苏伊奥内斯', 'Sūyī\'àonèisī', 'Đất người Suiones (Svear) – Tacitus chép họ có thuyền chiến mạnh và một vị vua nắm trọn quyền.'],
    /* Bắc Phi – Ai Cập */
    tingis: ['Tingis', '廷吉斯', 'Tíngjísī', 'Thủ phủ tỉnh Mauretania Tingitana bên eo biển Gibraltar.'],
    volubilis: ['Volubilis', '沃吕比利斯', 'Wòlǚbǐlìsī', 'Thành xa nhất của La Mã ở Maroc, giàu dầu ô liu; thống đốc thường lập hòa ước với các tù trưởng Mauri ở đây.'],
    marrak: ['Atlas', '阿特拉斯', 'Ātèlāsī', 'Đồng bằng dưới chân dãy núi Atlas, đất các bộ Berber như Autololes, ngoài biên giới La Mã.'],
    iol: ['Caesarea (Mauretania)', '毛里塔尼亚凯撒利亚', 'Máolǐtǎníyà Kǎisǎlìyà', 'Kinh đô cũ của vua Juba II, nay là thủ phủ tỉnh Mauretania Caesariensis; quê của Macrinus.'],
    cirta: ['Cirta', '锡尔塔', 'Xī\'ěrtǎ', 'Kinh đô cũ của vua Numidia Masinissa trên vách đá cao; Severus vừa tách Numidia thành tỉnh riêng.'],
    carthago: ['Carthago', '迦太基', 'Jiātàijī', 'Dựng lại thành thuộc địa La Mã, nay là thành lớn thứ hai phía tây đế quốc; quê nhà văn Kitô giáo Tertullianus.'],
    leptis: ['Leptis Magna', '大莱普提斯', 'Dà Láipǔtísī', 'Quê hoàng đế Severus; ông đang cho xây quảng trường, đại sảnh basilica, bến cảng mới cực kỳ tráng lệ.'],
    cyrene: ['Cyrene', '昔兰尼', 'Xīlánní', 'Thành Hy Lạp ở Libya, từng giàu nhờ cây thuốc silphium nay đã tuyệt chủng; bị tàn phá trong cuộc nổi dậy của người Do Thái năm 115–117.'],
    alexand: ['Alexandria', '亚历山大里亚', 'Yàlìshāndàlǐyà', 'Thành lớn thứ hai đế quốc, có hải đăng Pharos, thư viện, đền Serapis và lăng Alexandros; kho lúa của thành Roma đi ra từ cảng này.'],
    memphis: ['Memphis', '孟菲斯', 'Mèngfēisī', 'Kinh đô cổ của Ai Cập, gần các kim tự tháp Saqqara, Giza; có đền thờ bò thần Apis.'],
    thebai: ['Thebae', '底比斯', 'Dǐbǐsī', 'Thành Thebes cổ với đền Karnak, Luxor; khách La Mã tới nghe tượng Memnon "hát" lúc rạng đông.']
  },
  /* tên thành mới (gắn vào thành gần nhất trong vòng 2,5°) */
  nameAt: [
    [44.58, 33.09, 'Ctesiphon', '泰西封', 'Tàixīfēng', 'Kinh đô mùa đông của An Tức bên sông Tigris, đối diện thành Seleukeia cũ; năm 198 bị hoàng đế La Mã Septimius Severus cướp phá.'],
    [52.89, 29.97, 'Istakhr', '伊斯塔赫尔', 'Yīsītǎhè\'ěr', 'Thành chính của xứ Persis, chư hầu An Tức; dòng tư tế đền nữ thần Anahita ở đây sinh ra Ardashir – người lập nhà Sasan năm 224.'],
    [36.16, 36.2, 'Antiochia', '安条克', 'Āntiáokè', 'Thủ phủ tỉnh Syria của La Mã, một trong những thành lớn nhất đế quốc; Severus vừa phạt thành vì từng theo đối thủ Pescennius Niger (194).'],
    [35.23, 31.78, 'Aelia Capitolina', '爱利亚加比多连', 'Àilìyà Jiābǐduōlián', 'Jerusalem bị La Mã san phẳng sau cuộc khởi nghĩa Bar Kokhba (132–135) rồi dựng lại thành thuộc địa Aelia Capitolina.'],
    [35.48, 38.72, 'Caesarea', '凯撒利亚', 'Kǎisǎlìyà', 'Mazaka cũ, thủ phủ tỉnh Cappadocia của La Mã từ năm 17.'],
    [38.79, 37.16, 'Edessa', '埃德萨', 'Āidésà', 'Kinh đô vương quốc Osroene của vua Abgar VIII, chư hầu La Mã; đạo Kitô sớm truyền tới đây.'],
    [40.73, 34.75, 'Dura-Europos', '杜拉欧罗普斯', 'Dùlā Ōuluópǔsī', 'Pháo đài biên giới La Mã bên sông Euphrates từ năm 165; dân nhiều tộc, nhiều đạo cùng sống.'],
    [44.0, 40.1, 'Armavir', '阿尔马维尔', 'Ā\'ěrmǎwéi\'ěr', 'Đồng bằng sông Araxes dưới núi Ararat – trung tâm vương quốc Armenia; các kinh đô Artaxata, Vagharshapat đều ở gần đây.'],
    [108.15, 15.85, 'Tượng Lâm', '象林', 'Xiànglín', 'Huyện cực nam quận Nhật Nam nhà Hán; khoảng năm 192 Khu Liên giết huyện lệnh, lập nước Lâm Ấp ở đây.'],
    [105.15, 10.25, 'Phù Nam', '扶南', 'Fúnán', 'Châu thổ sông Mê Kông, lõi của nước Phù Nam; cảng Óc Eo buôn bán với Ấn Độ, Trung Hoa, tìm thấy cả tiền vàng La Mã.'],
    [99.05, 10.55, 'Đốn Tốn', '顿逊', 'Dùnxùn', 'Nước buôn bán trên eo đất Mã Lai, nơi thuyền buôn Ấn Độ và Giao Châu gặp nhau; về sau bị Phạm Sư Man của Phù Nam chinh phục.']
  ],

  /* thành lớn thời ấy */
  lvl: { duongdich: 4, hamdan: 5, lacduong: 2, phekhau: 3, dailuong: 3, uyen: 4, thanhdo: 5, gianglang: 4, ngo: 4, tran: 3, namtrinh: 3, tuongbinh: 3, coloa: 4, ke: 4, lamtruy: 4, thuongdang: 3,
    /* châu Âu – Bắc Phi (phần 6) */
    roma: 5, alexand: 5, carthago: 4, leptis: 4, lugdunum: 4, colonia: 3, treveri: 4, mediol: 4, aquileia: 4, capua: 3, syracusae: 3, pella: 4, athenai: 3, korinthos: 3,
    lond: 3, york: 3, tarraco: 3, corduba: 3, gades: 3, narbo: 3, massalia: 3, mogont: 3, vindob: 3, aquincum: 3, salona: 3, sarmizeg: 3, cirta: 3, memphis: 3,
    pantikap: 3, byzantion: 2, philippop: 3, burdigala: 3, augusta: 3 },
  wall: { duongdich: 3, hamdan: 3, lacduong: 1, dailuong: 3, tran: 2, dinhdao: 2, gianglang: 3, chau: 2, thanhdo: 3, namtrinh: 3, thuongdang: 3,
    /* Roma chưa có tường mới (tường Aurelianus năm 271); đồn quân đoàn tường dày; Byzantium vừa bị phá tường (196) */
    roma: 1, alexand: 2, carthago: 1, york: 3, deva: 3, colonia: 3, mogont: 3, vindob: 3, aquincum: 3, singid: 3, durostor: 3, lond: 2, treveri: 2,
    aquileia: 2, pantikap: 2, tanais: 2, olbia: 2, chersones: 2, byzantion: 1, sarmizeg: 2, philippop: 2 },

  /* ---------- quan hệ lúc đầu ---------- */
  /* Lưu Bị vừa thua ở Từ Châu, đang nương Viên Thiệu – thù với Tào nhưng chưa giao chiến ở Nhữ Nam; Hắc Sơn và họ Viên thù nhau nhưng lúc này chưa đánh lớn */
  /* châu Âu: La Mã đã thôi đánh An Tức từ năm 199 (không có hòa ước, vẫn thù); Bosporos, Marcomanni, Quadi bị ràng buộc làm chư hầu La Mã;
     Virius Lupus vừa bỏ tiền chuộc hòa với Caledonia – năm 208 Severus mới sang đánh */
  war: [['tao', 'vien'], ['ton', 'kinh'], ['ich', 'hantrung'], ['bachte', 'tanla']],
  ally: [['vien', 'tqohoan']],
  vassal: [['lbi', 'vien'], ['buyeo', 'congton'], ['bosporos', 'daitan'], ['marcoman', 'daitan'], ['quadi', 'daitan']],
  rel: [
    ['tao', 'lbi', -70], ['vien', 'hacson', -50], ['tao', 'ton', 10], ['vien', 'ton', 10], ['vien', 'kinh', 40], ['tao', 'kinh', -25], ['tao', 'ma', 30], ['tao', 'kimthanh', 25], ['ma', 'kimthanh', 30], ['hantrung', 'ma', 25], ['hantrung', 'kimthanh', 20],
    ['tao', 'hacson', 20], ['tao', 'giaochi', 20], ['kinh', 'giaochi', -10], ['ton', 'giaochi', 0], ['tao', 'congton', 10], ['vien', 'congton', 0],
    ['vien', 'namhungno', 30], ['vien', 'tienti', -20], ['tqohoan', 'tienti', -10], ['congton', 'caocauly', -40], ['caocauly', 'buyeo', -30],
    ['tamadai', 'tanla', -20], ['bachte', 'caocauly', -10], ['lamap', 'giaochi', -30], ['funan', 'lamap', 20],
    ['kucha', 'khotan', -10], ['kangju', 'quysuong', -10], ['quysuong', 'antuc', -15], ['quysuong', 'taysatrap', -20], ['satavahana', 'taysatrap', -40],
    ['tqchola', 'tqpandya', -20], ['antuc', 'daitan', -50], ['armen', 'daitan', 20], ['armen', 'antuc', 10],
    ['daitan', 'caledonia', -40], ['daitan', 'chatti', -15], ['daitan', 'goth', -5], ['daitan', 'carpi', -30], ['daitan', 'sarmat', 5], ['daitan', 'alan', -15],
    ['daitan', 'mauri', 10], ['marcoman', 'quadi', 40], ['goth', 'carpi', -10], ['goth', 'sarmat', -15], ['sarmat', 'alan', 10], ['bosporos', 'alan', -25],
    ['bosporos', 'sarmat', -10], ['armen', 'alan', -30], ['antuc', 'alan', -10], ['kangju', 'alan', 15], ['chatti', 'marcoman', 0]
  ],

  /* ---------- sáng kiến có sẵn ---------- */
  startTech: [],
  tech: {
    tao: ['all1', 'shuipai', 'zaozhi', 'longgu'], vien: ['all1', 'shuipai', 'zaozhi'], ton: ['all1', 'shuipai', 'zaozhi'], lbi: ['all1', 'shuipai', 'zaozhi'],
    kinh: ['all1', 'shuipai', 'zaozhi', 'longgu'], ich: ['all1', 'shuipai', 'zaozhi'], hantrung: ['all1', 'zaozhi'], ma: ['all1'], kimthanh: ['all1'],
    hacson: ['all0'], congton: ['all1'], giaochi: ['all1', 'zaozhi'],
    namhungno: ['yetie', 'niugeng'], tqohoan: ['yetie'], tienti: ['yetie'], buyeo: ['yetie', 'niugeng'], caocauly: ['yetie', 'niugeng'],
    bachte: ['yetie', 'niugeng'], tanla: ['yetie', 'niugeng'], tamadai: [],
    kucha: ['yetie', 'niugeng'], khotan: ['yetie', 'niugeng'], kangju: ['yetie'],
    quysuong: ['yetie', 'niugeng', 'toushi', 'chidao'], satavahana: ['yetie', 'niugeng', 'louchuan'], taysatrap: ['yetie', 'niugeng', 'toushi'],
    tqchola: ['yetie', 'niugeng', 'louchuan'], tqpandya: ['yetie', 'niugeng', 'louchuan'],
    antuc: ['yetie', 'niugeng', 'toushi', 'chidao', 'zhengguo'], daitan: ['yetie', 'niugeng', 'toushi', 'chidao', 'zhengguo', 'louchuan', 'changping'],
    armen: ['yetie', 'niugeng', 'toushi'], funan: ['yetie', 'niugeng', 'louchuan'], lamap: ['yetie'],
    caledonia: ['yetie'], marcoman: ['yetie', 'niugeng'], quadi: ['yetie', 'niugeng'], chatti: ['yetie', 'niugeng'], goth: ['yetie', 'niugeng'],
    carpi: ['yetie', 'niugeng'], sarmat: ['yetie'], alan: ['yetie'], bosporos: ['yetie', 'niugeng', 'louchuan', 'toushi'], mauri: ['yetie']
  },
  /* thể chế: Trương Lỗ cai trị bằng giáo đoàn Ngũ Đấu Mễ, nữ vương Ti Di Hô bằng "quỷ đạo";
     La Mã thời Nguyên thủ (Principatus) cai trị qua các tỉnh do thống đốc của hoàng đế coi giữ – gần với quận huyện; các bộ Celt, German, Dacia, Berber là liên minh bộ lạc */
  reg: { hantrung: 'thanquyen', tamadai: 'thanquyen', daitan: 'quanchu', bosporos: 'quanchu',
    caledonia: 'bolac', marcoman: 'bolac', quadi: 'bolac', chatti: 'bolac', goth: 'bolac', carpi: 'bolac', sarmat: 'bolac', alan: 'bolac', mauri: 'bolac' },

  /* ---------- màn đầu, phò tá, hào kiệt ---------- */
  heroes: ['tao', 'lbi', 'ton', 'vien', 'daitan'],
  officerLords: ['tao', 'lbi', 'ton', 'vien', 'kinh', 'ich', 'ma', 'giaochi', 'daitan'],
  customStart: { thuong: 'dongda', nho: 'khucphu', vo: 'caono' },
  companions: { thuong: 'mitruc', nho: 'diemphu', vo: 'thaisutu' },
  cards: { tao: ['thapdien', 'vantru'], vien: ['quyentho', 'vantru'], ton: ['boithuy', 'vantru'], lbi: ['uocphap', 'nhatnac'], kinh: ['uocphap'], ich: ['uocphap'], ma: ['boithuy'], giaochi: ['uocphap', 'nhatnac'], daitan: ['quyentho', 'uocphap'] },

  /* ---------- sự kiện cốt truyện (story.js) ---------- */
  events: [
    { id: 'tq_intro', y: 200, m: 2, actor: 'player', show: 'all', title: 'Thiên hạ năm Kiến An thứ năm', zh: '建安五年', py: 'Jiàn\'ān wǔ nián', mean: 'năm thứ năm niên hiệu Kiến An (năm 200)',
      text: 'Nhà Hán chỉ còn danh nghĩa: Hán Hiến Đế ở Hứa đô trong tay Tào Tháo. Bắc Hoàng Hà, Viên Thiệu vừa diệt Công Tôn Toản, gom hơn mười vạn quân sắp nam hạ; Tào Tháo vừa đánh tan Lưu Bị ở Từ Châu, bắt Quan Vũ, rồi kéo về giữ Quan Độ. Lưu Bị chạy sang nương Viên Thiệu; Tôn Sách làm chủ Giang Đông; Lưu Biểu giữ Kinh Châu, Lưu Chương giữ Ích Châu, Trương Lỗ giữ Hán Trung, Mã Đằng – Hàn Toại ở Lương Châu, Công Tôn Độ ở Liêu Đông, Sĩ Nhiếp giữ yên Giao Chỉ. Ngoài cõi Hán có Quý Sương, An Tức, La Mã (Đại Tần), Phù Nam, Lâm Ấp và nữ vương Ti Di Hô của Tà Mã Đài. Ở cực tây, hoàng đế La Mã Septimius Severus đang tuần du Ai Cập; đế quốc của ông trải từ Britannia tới sông Euphrates, ngoài biên là người Caledonia, các bộ German, người Goth, người Dacia tự do, người Sarmatia, Alan và Mauri.',
      hist: 'Trận Quan Độ năm 200 quyết định ai làm chủ phương bắc; tám năm sau trận Xích Bích (208) mở ra thế chân vạc Ngụy – Thục – Ngô.',
      choices: [{ t: 'Vào trận', fx: [] }] },

    { id: 'tq_tonsach', y: 200, m: 4, actor: 'ton', show: 'all', need: { gen: ['tonsach', 'tonquyen'] },
      title: 'Tôn Sách gặp thích khách', zh: '孙策遇刺', py: 'Sūn Cè yù cì', mean: 'Tôn Sách bị ám sát',
      text: 'Tôn Sách định nhân lúc Tào Tháo bận ở Quan Độ thì đánh úp Hứa đô, đón Hán Hiến Đế. Ông hay một mình phi ngựa đi săn; Ngu Phiên (虞翻 Yú Fān) đã can. Môn khách của Hứa Cống – thái thú Ngô quận bị ông giết – đang rình ở núi Đan Đồ (丹徒 Dāntú).',
      hist: 'Tháng 4 năm 200 Tôn Sách bị môn khách của Hứa Cống bắn trọng thương rồi mất, mới 26 tuổi; trước khi mất trao ấn thụ cho em là Tôn Quyền.',
      choices: [
        { t: 'Vẫn đi săn như mọi khi (theo sử)', d: 'Tôn Sách mất; Tôn Quyền 18 tuổi nối nghiệp, Trương Chiêu, Chu Du hết lòng phò tá.', fx: [['kill', 'tonsach'], ['ruler', 'ton', 'tonquyen'], ['loy', 'ton', 5], ['sk', 'ton', 5]] },
        { t: 'Nghe Ngu Phiên, thôi đi săn một mình', d: 'Tôn Sách thoát nạn, kéo quân đánh úp Hứa đô như đã tính.', fx: [['war', 'ton', 'tao'], ['mor', 'ton', 10], ['rel', 'ton', 'vien', 20]] }
      ], ai: 0 },

    { id: 'tq_bachma', y: 200, m: 4, actor: 'tao', show: 'all', need: { alive: ['vien', 'lbi'], gen: ['quanvu', 'nhanluong'] },
      title: 'Giải vây Bạch Mã', zh: '白马之围', py: 'Báimǎ zhī wéi', mean: 'cuộc vây thành Bạch Mã',
      text: 'Viên Thiệu sai Nhan Lương vượt Hoàng Hà vây Lưu Diên ở Bạch Mã. Tuân Du bày kế "giương đông kích tây": giả đánh Diên Tân (延津 Yánjīn) cho quân Viên kéo sang tây, rồi bất ngờ đánh Bạch Mã. Quan Vũ đang ở trong quân Tào xin ra trận.',
      hist: 'Quan Vũ trông thấy cờ lọng Nhan Lương, phi ngựa vào giữa muôn quân chém đầu đem về; ít lâu sau Văn Xú tử trận ở Diên Tân. Quan Vũ niêm phong của Tào ban, để thư từ biệt về với Lưu Bị; Tào Tháo không cho đuổi: "ai vì chủ nấy".',
      choices: [
        { t: 'Cho Quan Vũ ra trận, lập công xong để ông đi (theo sử)', d: 'Nhan Lương, Văn Xú tử trận; Quan Vũ về với Lưu Bị, tiếng khoan dung của Tào Tháo vang khắp thiên hạ.', fx: [['kill', 'nhanluong'], ['kill', 'vanxu'], ['mor', 'vien', -15], ['gen', 'quanvu', 'lbi'], ['pres', 'tao', 10]] },
        { t: 'Cho Quan Vũ ra trận, rồi giữ ông lại bằng ân sủng', d: 'Thắng trận, Quan Vũ ở lại; nhưng phải ban thưởng hậu và mang tiếng ép người.', fx: [['kill', 'nhanluong'], ['kill', 'vanxu'], ['mor', 'vien', -15], ['gen', 'quanvu', 'tao'], ['gold', 'tao', -200], ['rel', 'tao', 'lbi', -20]] },
        { t: 'Không dùng Quan Vũ, tự Tào Tháo cầm quân', d: 'Chỉ giải được vây, Nhan Lương rút về; Quan Vũ vẫn ngày đêm nhớ Lưu Bị.', fx: [['mor', 'tao', 5], ['loyP', 'bocduong', 10]] }
      ], ai: 0 },

    { id: 'tq_ochao', y: 200, m: 10, actor: 'tao', show: 'all', need: { alive: ['vien'], gen: ['taothao', 'huadu'] },
      title: 'Hỏa thiêu Ô Sào', zh: '火烧乌巢', py: 'huǒ shāo Wūcháo', mean: 'đốt kho lương Ô Sào',
      text: 'Hai bên giằng co ở Quan Độ đã mấy tháng, quân Tào sắp cạn lương. Đêm ấy Hứa Du bỏ Viên Thiệu sang hàng, báo hơn vạn xe lương của Viên dồn cả ở Ô Sào (乌巢 Wūcháo), chỉ có Thuần Vu Quỳnh canh. Các tướng ngờ là kế trá hàng; Tuân Du, Giả Hủ khuyên nên tin.',
      hist: 'Tào Tháo tự dẫn 5.000 quân giả cờ hiệu quân Viên, đêm đánh Ô Sào đốt sạch lương; Trương Cáp, Cao Lãm hàng Tào, quân Viên tan vỡ. Viên Thiệu chạy về bắc giết Điền Phong; Thư Thụ bị bắt, định trốn về nên bị giết.',
      choices: [
        { t: 'Tin Hứa Du, tự dẫn quân đánh Ô Sào (theo sử)', d: 'Đốt sạch lương Viên, Trương Cáp hàng, quân Viên tan rã.', fx: [['gen', 'huadu', 'tao'], ['gen', 'truongcap', 'tao'], ['food', 'vien', -800], ['mor', 'vien', -35], ['kill', 'dienphong'], ['kill', 'thuthu'], ['pres', 'tao', 15], ['pres', 'vien', -15], ['flag', 'quando']] },
        { t: 'Ngờ là kế trá hàng, đóng chặt cửa doanh', d: 'Tránh được rủi ro, nhưng lương cạn, quân lính nản lòng.', fx: [['mor', 'tao', -15], ['food', 'tao', -200], ['loy', 'tao', -5]] }
      ], ai: 0 },

    { id: 'tq_vienthieu', y: 202, m: 5, actor: 'vien', show: 'all', need: { flag: 'quando', gen: ['vienthieu', 'vienthuong', 'viendam'] },
      title: 'Viên Thiệu qua đời', zh: '袁绍病死', py: 'Yuán Shào bìng sǐ', mean: 'Viên Thiệu mất vì bệnh',
      text: 'Sau thất bại ở Quan Độ, Viên Thiệu uất ức sinh bệnh mà chưa định người nối ngôi: Thẩm Phối, Bàng Kỷ theo con út Viên Thượng; Tân Bình, Quách Đồ theo con trưởng Viên Đàm.',
      hist: 'Tháng 5 năm 202 Viên Thiệu mất; Thẩm Phối, Bàng Kỷ mượn danh di mệnh lập Viên Thượng, Viên Đàm không phục, anh em đánh nhau để Tào Tháo lần lượt lấy Nghiệp (204), Thanh Châu (205), U Châu.',
      choices: [
        { t: 'Lập con út Viên Thượng (theo sử)', d: 'Viên Đàm bất mãn, nhà Viên chia rẽ.', fx: [['kill', 'vienthieu'], ['ruler', 'vien', 'vienthuong'], ['loy', 'vien', -10], ['mor', 'vien', -10]] },
        { t: 'Lập con trưởng Viên Đàm, giữ anh em hòa thuận', d: 'Giữ được đoàn kết, nhưng phe Thẩm Phối bất bình.', fx: [['kill', 'vienthieu'], ['ruler', 'vien', 'viendam'], ['loy', 'vien', -3], ['pres', 'vien', -5]] }
      ], ai: 0 },

    { id: 'tq_tamco', y: 207, m: 2, actor: 'lbi', show: 'all', need: { gen: ['luubi'] },
      title: 'Ba lần đến lều cỏ', zh: '三顾茅庐', py: 'sān gù máolú', mean: 'ba lần đến thăm lều tranh',
      text: 'Lưu Bị nương nhờ Lưu Biểu, đóng ở Tân Dã (新野 Xīnyě) đã mấy năm, từng than đùi đã mọc thịt vì lâu không ngồi yên ngựa. Từ Thứ nói: "Gia Cát Khổng Minh là rồng nằm, tướng quân nên tự đến gặp, không thể gọi tới được".',
      hist: 'Lưu Bị đến lều cỏ ở Long Trung ba lần mới gặp được Gia Cát Lượng, khi ấy 27 tuổi. Ông bày "Long Trung đối" (隆中对 Lóngzhōng duì · lời đáp ở Long Trung): lấy Kinh, Ích làm gốc, liên Ngô chống Tào, chia ba thiên hạ.',
      choices: [
        { t: 'Ba lần đến lều cỏ (theo sử)', d: 'Được Gia Cát Lượng và Từ Thứ phò tá.', fx: [['gen', 'giacatluong', 'actor'], ['gen', 'tuthu', 'actor'], ['pres', 'actor', 8]] },
        { t: 'Chỉ sai người mang lễ vật đến mời', d: 'Gia Cát Lượng không ra; chỉ có Từ Thứ ở lại, Lưu Biểu cấp thêm tiền gạo.', fx: [['gen', 'tuthu', 'actor'], ['gold', 'actor', 150], ['food', 'actor', 200]] }
      ], ai: 0 },

    { id: 'tq_bachlang', y: 207, m: 8, actor: 'tao', show: 'all', need: { alive: ['tqohoan'], gen: ['taothao', 'quachgia'] },
      title: 'Trận Bạch Lang sơn', zh: '白狼山之战', py: 'Báiláng shān zhī zhàn', mean: 'trận núi Bạch Lang (núi Sói Trắng)',
      text: 'Tàn quân họ Viên chạy sang nương Đạp Đốn của Ô Hoàn ở Liễu Thành. Các tướng ngại đường xa, sợ Lưu Biểu nhân lúc trống mà đánh Hứa đô; riêng Quách Gia khuyên: "binh quý thần tốc" (兵贵神速 bīng guì shén sù · dùng binh quý ở nhanh như thần), bỏ xe nặng mà đi gấp.',
      hist: 'Tháng 8 năm 207 quân Tào vượt ải Lư Long, bất ngờ gặp Ô Hoàn ở Bạch Lang sơn; Trương Liêu làm tiên phong, chém Đạp Đốn. Trên đường về Quách Gia ốm chết, mới 38 tuổi; năm sau Tào Tháo làm Thừa tướng và ép Tư Mã Ý ra làm quan.',
      choices: [
        { t: 'Nghe Quách Gia, đi gấp đánh Ô Hoàn (theo sử)', d: 'Diệt Đạp Đốn, yên mặt bắc; nhưng Quách Gia mất trên đường về.', fx: [['war', 'tao', 'tqohoan'], ['kill', 'dapdon'], ['mor', 'tqohoan', -35], ['kill', 'quachgia'], ['gen', 'tumay', 'tao'], ['pres', 'tao', 12]] },
        { t: 'Không đánh, lo giữ vững Hà Bắc', d: 'Quách Gia giữ được sức khỏe; Ô Hoàn còn mạnh ở phía bắc.', fx: [['gen', 'tumay', 'tao'], ['loy', 'tao', 5], ['rel', 'tao', 'tqohoan', 10]] }
      ], ai: 0 },

    /* châu Âu (phần 6) */
    { id: 'tq_britannia', y: 208, m: 6, actor: 'daitan', show: 'all', need: { alive: ['caledonia'], gen: ['severus', 'caracalla', 'geta'], owns: [['daitan', 'york']] },
      title: 'Severus sang Britannia', zh: '塞维鲁远征不列颠', py: 'Sàiwéilǔ yuǎnzhēng Bùlièdiān', mean: 'Severus viễn chinh Britannia',
      text: 'Thống đốc Britannia gửi thư về Roma: người Caledonia và Maeatae nổi dậy, tràn xuống phá đất trong tỉnh, cần thêm quân hoặc chính hoàng đế tới. Severus đã già, bệnh gút hành hạ, nhưng muốn kéo hai con Caracalla và Geta ra khỏi cảnh ăn chơi, tranh giành ở Roma.',
      hist: 'Năm 208 Severus cùng hoàng hậu và hai con sang Britannia, đóng triều đình ở Eboracum. Ông tự ngồi kiệu dẫn quân vào sâu đất Caledonia (209), Caracalla cầm quân đánh tiếp (210); Geta ở lại phía nam lo việc cai trị.',
      choices: [
        { t: 'Cả hoàng gia sang Britannia (theo sử)', d: 'Caracalla cầm đại quân ở Eboracum đánh lên Caledonia; Geta ở lại Londinium lo việc cai trị.', fx: [['war', 'daitan', 'caledonia'], ['army', 'daitan', 'york', { bo: 16, ky: 3, no: 3 }, 'caracalla'], ['gen', 'geta', 'daitan', 'lond'], ['gold', 'daitan', -300], ['pres', 'daitan', 5], ['flag', 'britannia']] },
        { t: 'Để thống đốc tự lo, chi vàng chuộc hòa', d: 'Biên giới tạm yên nhưng tốn vàng; người Caledonia càng coi thường La Mã.', fx: [['gold', 'daitan', -200], ['rel', 'daitan', 'caledonia', 25], ['pres', 'daitan', -5]] }
      ], ai: 0 },

    { id: 'tq_luubieu', y: 208, m: 8, actor: 'kinh', show: 'all', need: { alive: ['tao'], gen: ['luubieu'], owns: [['kinh', 'gianglang']] },
      title: 'Lưu Biểu mất, Kinh Châu hàng Tào', zh: '刘琮降曹', py: 'Liú Cóng xiáng Cáo', mean: 'Lưu Tông hàng Tào',
      text: 'Tháng 7 năm 208 Tào Tháo – nay là Thừa tướng – đem đại quân nam chinh. Lưu Biểu bệnh nặng rồi mất. Họ Thái và Khoái Việt muốn lập con thứ Lưu Tông; con trưởng Lưu Kỳ đang ở Giang Hạ.',
      hist: 'Tháng 9 năm 208 Lưu Tông dâng Kinh Châu hàng Tào. Lưu Bị bỏ Phàn Thành chạy về nam, hơn mười vạn dân theo; bị kỵ binh Tào đuổi kịp ở Trường Bản (长坂 Chángbǎn), Triệu Vân bế cứu A Đẩu, Trương Phi chặn cầu Đương Dương.',
      choices: [
        { t: 'Lập Lưu Tông, dâng đất hàng Tào (theo sử)', d: 'Giang Lăng và thủy quân Kinh Châu về tay Tào Tháo.', fx: [['kill', 'luubieu'], ['ruler', 'kinh', 'luutong'], ['prov', 'gianglang', 'tao'], ['vassal', 'kinh', 'tao'], ['flag', 'kinhhang']] },
        { t: 'Lập Lưu Kỳ, liên kết Lưu Bị chống Tào', d: 'Kinh Châu đứng lên chống Tào, cùng Lưu Bị giữ đất.', fx: [['kill', 'luubieu'], ['ruler', 'kinh', 'luuky'], ['war', 'kinh', 'tao'], ['ally', 'kinh', 'lbi'], ['mor', 'kinh', 10]] }
      ], ai: 0 },

    { id: 'tq_xichbich', y: 208, m: 11, actor: 'ton', show: 'all', need: { alive: ['tao', 'lbi'], flag: 'kinhhang', owns: [['tao', 'gianglang']] },
      title: 'Trận Xích Bích', zh: '赤壁之战', py: 'Chìbì zhī zhàn', mean: 'trận Xích Bích (vách đỏ)',
      text: 'Tào Tháo lấy Kinh Châu, viết thư cho Tôn Quyền: "nay đem tám mươi vạn thủy quân, muốn cùng tướng quân săn bắn ở đất Ngô". Trương Chiêu khuyên hàng; Lỗ Túc, Chu Du và sứ giả của Lưu Bị là Gia Cát Lượng khuyên đánh: quân Tào đi xa mệt mỏi, không quen sông nước, lại mắc dịch bệnh.',
      hist: 'Tôn Quyền rút gươm chém góc án, quyết đánh. Chu Du, Trình Phổ cùng Lưu Bị đem khoảng 5 vạn quân; Hoàng Cái trá hàng, dùng thuyền chở cỏ khô tẩm dầu đốt chiến thuyền Tào. Tào Tháo thua chạy về bắc; Lưu Bị lấy bốn quận Kinh Nam, sau "mượn" Nam quận của Tôn Quyền.',
      choices: [
        { t: 'Liên minh với Lưu Bị, quyết đánh (theo sử)', d: 'Thuyền Tào cháy rụi; Giang Lăng về tay liên quân rồi cho Lưu Bị "mượn"; Hoàng Trung, Ngụy Diên theo Lưu Bị.', fx: [['war', 'ton', 'tao'], ['ally', 'ton', 'lbi'], ['mor', 'tao', -35], ['food', 'tao', -500], ['pres', 'tao', -15], ['pres', 'ton', 20], ['prov', 'gianglang', 'lbi'], ['gen', 'hoangtrung', 'lbi'], ['gen', 'nguydien', 'lbi']] },
        { t: 'Nghe Trương Chiêu, sai sứ xin hàng', d: 'Giang Đông yên ổn nhưng phải thần phục Tào, mất danh vọng.', fx: [['vassal', 'ton', 'tao'], ['pres', 'ton', -20], ['loy', 'ton', -8], ['pres', 'tao', 15]] }
      ], ai: 0 },

    { id: 'tq_bochat', y: 210, m: 6, actor: 'giaochi', show: 'all', need: { alive: ['ton'], gen: ['sinhiep'] },
      title: 'Sĩ Nhiếp quy phục Đông Ngô', zh: '士燮归吴', py: 'Shì Xiè guī Wú', mean: 'Sĩ Nhiếp theo về nước Ngô',
      text: 'Tôn Quyền sai Bộ Chất (步骘 Bù Zhì) làm thứ sử Giao Châu, đem hơn nghìn cung thủ xuống phương nam; Ngô Cự – thái thú Thương Ngô do Lưu Biểu đặt – đang lo sợ. Anh em họ Sĩ giữ bốn quận phải quyết định theo ai.',
      hist: 'Năm 210 Sĩ Nhiếp cùng anh em nghe lệnh Bộ Chất, gửi con là Sĩ Hâm sang Ngô làm con tin, năm nào cũng dâng hương liệu, ngọc trai, trái cây, ngựa. Giao Chỉ yên ổn, nhiều danh sĩ phương bắc như Lưu Hy, Hứa Tĩnh chạy loạn sang nương.',
      choices: [
        { t: 'Thần phục Tôn Quyền, giữ yên Giao Chỉ (theo sử)', d: 'Làm chư hầu của Ngô; dân yên, kẻ sĩ phương bắc kéo đến.', fx: [['vassal', 'giaochi', 'ton'], ['loy', 'giaochi', 8], ['sk', 'giaochi', 8], ['gold', 'giaochi', -100]] },
        { t: 'Giữ thế tự chủ, đóng ải chống Ngô', d: 'Giữ được quyền tự chủ nhưng phải đối đầu với Ngô.', fx: [['rel', 'giaochi', 'ton', -40], ['war', 'ton', 'giaochi'], ['mor', 'giaochi', 10], ['pres', 'giaochi', 5]] }
      ], ai: 0 },

    /* châu Âu (phần 6) */
    { id: 'tq_severus', y: 211, m: 2, actor: 'daitan', show: 'all', need: { alive: ['daitan'], gen: ['caracalla', 'geta'] },
      title: 'Severus qua đời ở Eboracum', zh: '塞维鲁之死', py: 'Sàiwéilǔ zhī sǐ', mean: 'cái chết của Severus',
      text: 'Ngày 4 tháng 2 năm 211 Septimius Severus mất ở Eboracum. Cassius Dio chép lời dặn cuối của ông với hai con: "Hãy hòa thuận với nhau, làm giàu cho lính, còn mọi kẻ khác thì đừng bận tâm." Caracalla và Geta cùng làm hoàng đế, nhưng hai anh em ghét nhau tới mức chia đôi cung điện.',
      hist: 'Hai anh em vội giảng hòa với người Caledonia, trả lại đất vừa chiếm rồi đưa tro cốt cha về Roma. Tháng 12 năm 211 Caracalla sai lính giết Geta ngay trong vòng tay mẹ.',
      choices: [
        { t: 'Hai con cùng nối ngôi, giảng hòa với Caledonia (theo sử)', d: 'Caracalla cầm quyền chính; đất mới chiếm ở Caledonia bị bỏ.', fx: [['kill', 'severus'], ['ruler', 'daitan', 'caracalla'], ['peace', 'daitan', 'caledonia'], ['rel', 'daitan', 'caledonia', 30], ['loy', 'daitan', -3]] },
        { t: 'Theo chí cha, đánh tiếp Caledonia', d: 'Quân lính được thưởng hậu, hăng hái; kho vàng hao hụt.', fx: [['kill', 'severus'], ['ruler', 'daitan', 'caracalla'], ['mor', 'daitan', 10], ['gold', 'daitan', -250]] }
      ], ai: 0 },

    { id: 'tq_dongquan', y: 211, m: 3, actor: 'ma', show: 'all', need: { alive: ['tao'], gen: ['madang', 'masieu'] },
      title: 'Trận Đồng Quan', zh: '潼关之战', py: 'Tóngguān zhī zhàn', mean: 'trận ải Đồng Quan',
      text: 'Mã Đằng đã vào triều làm Vệ úy từ năm 208, cả nhà ở Nghiệp; Mã Siêu ở lại cầm quân. Nay Tào Tháo sai Chung Do mượn đường đánh Trương Lỗ ở Hán Trung, các tướng Quan Tây ngờ Tào định đánh mình.',
      hist: 'Năm 211 Mã Siêu, Hàn Toại cùng mười bộ quân Quan Tây khởi binh giữ Đồng Quan. Tào Tháo dùng kế ly gián của Giả Hủ khiến Mã Siêu nghi Hàn Toại rồi đại phá liên quân; năm 212 Mã Đằng cùng cả nhà ở Nghiệp bị giết.',
      choices: [
        { t: 'Mã Siêu cùng Hàn Toại khởi binh (theo sử)', d: 'Mã Siêu nắm quân, cùng Hàn Toại chống Tào; Mã Đằng ở Nghiệp bị giết.', fx: [['ruler', 'ma', 'masieu'], ['kill', 'madang'], ['war', 'ma', 'tao'], ['war', 'kimthanh', 'tao'], ['ally', 'ma', 'kimthanh'], ['mor', 'ma', 15]] },
        { t: 'Giữ hòa, gửi thêm con tin vào triều', d: 'Họ Mã yên ổn dưới bóng nhà Tào, nhưng mất uy với các tướng Quan Tây.', fx: [['rel', 'ma', 'tao', 20], ['rel', 'kimthanh', 'tao', 10], ['pres', 'ma', -8]] }
      ], ai: 0 },

    { id: 'tq_vaothuc', y: 211, m: 12, actor: 'lbi', show: 'all', need: { alive: ['ich'], gen: ['luubi', 'luuchuong'] },
      title: 'Lưu Bị vào Thục', zh: '刘备入蜀', py: 'Liú Bèi rù Shǔ', mean: 'Lưu Bị vào đất Thục',
      text: 'Lưu Chương sợ Tào Tháo lấy Hán Trung rồi tiến vào Thục; Trương Tùng, Pháp Chính khuyên ông mời Lưu Bị – người cùng họ – vào đánh Trương Lỗ, lại ngầm khuyên Lưu Bị nhân đó lấy luôn Ích Châu. Bàng Thống cũng nói: lấy bằng quyền biến rồi giữ bằng nhân nghĩa.',
      hist: 'Cuối năm 211 Lưu Bị đem vài vạn quân vào Thục, đóng ở Hạ Manh (葭萌 Jiāméng). Năm 212 ông quay giáo đánh Lưu Chương; Bàng Thống trúng tên chết ở Lạc Thành, mùa hè năm 214 Lưu Chương mở cửa Thành Đô ra hàng.',
      choices: [
        { t: 'Nhận lời vào Thục, chờ thời lấy Ích Châu (theo sử)', d: 'Pháp Chính, Bàng Thống theo về; quân Lưu Bị tiến vào đất Thục.', fx: [['gen', 'phapchinh', 'lbi'], ['gen', 'bangthong', 'lbi'], ['army', 'lbi', 'langtrung', { bo: 12, ky: 1, no: 5 }, 'bangthong'], ['war', 'lbi', 'ich'], ['flag', 'vaothuc']] },
        { t: 'Giữ nghĩa cùng họ, chỉ giúp đánh Trương Lỗ', d: 'Kết đồng minh với Lưu Chương, cùng đánh Hán Trung; tiếng nhân nghĩa vang xa.', fx: [['ally', 'lbi', 'ich'], ['war', 'lbi', 'hantrung'], ['war', 'ich', 'hantrung'], ['pres', 'lbi', 12]] }
      ], ai: 0 },

    /* châu Âu (phần 6) */
    { id: 'tq_antoniniana', y: 212, m: 7, actor: 'daitan', show: 'all', need: { gen: ['caracalla'] },
      title: 'Chiếu Antoninus', zh: '安东尼努斯敕令', py: 'Āndōngnínǔsī chìlìng', mean: 'sắc lệnh của Antoninus (Caracalla)',
      text: 'Caracalla cần thật nhiều tiền để tăng lương cho lính. Thuế thừa kế, thuế giải phóng nô lệ chỉ đánh vào công dân La Mã, mà phần đông dân các tỉnh chưa phải là công dân. Các quan bàn: ban quyền công dân cho mọi người tự do trong đế quốc.',
      hist: 'Năm 212 sắc lệnh Constitutio Antoniniana ban quyền công dân La Mã cho gần như mọi người tự do trong đế quốc. Cassius Dio cho rằng mục đích thật là thu thêm thuế – Caracalla còn nâng thuế thừa kế từ 5% lên 10%.',
      choices: [
        { t: 'Ban quyền công dân cho mọi người tự do (theo sử)', d: 'Dân các tỉnh vui lòng; kho thu thêm thuế thừa kế.', fx: [['loy', 'daitan', 8], ['gold', 'daitan', 300], ['pres', 'daitan', 5]] },
        { t: 'Giữ như cũ, quyền công dân là đặc ân', d: 'Giới quý tộc hài lòng, kho không thêm đồng nào.', fx: [['pres', 'daitan', -3]] }
      ], ai: 0 },

    { id: 'tq_thanhdo', y: 214, m: 5, actor: 'ich', show: 'all', need: { alive: ['lbi'], flag: 'vaothuc', gen: ['luuchuong'], owns: [['ich', 'thanhdo']] },
      title: 'Thành Đô mở cửa', zh: '刘璋出降', py: 'Liú Zhāng chū xiáng', mean: 'Lưu Chương ra hàng',
      text: 'Quân Lưu Bị, có thêm Gia Cát Lượng, Trương Phi, Triệu Vân từ Kinh Châu vào, đã vây Thành Đô mấy chục ngày; Mã Siêu cũng về theo Lưu Bị. Trong thành còn ba vạn quân, lương đủ một năm, quan dân đều muốn tử chiến.',
      hist: 'Lưu Chương nói: "cha con ta ở Ích Châu hơn hai mươi năm chưa có ơn đức gì với dân; dân đánh nhau ba năm, máu đổ ngoài đồng đều vì ta cả" – rồi mở cửa ra hàng. Lưu Bị dời ông ra Công An, tự làm Ích Châu mục.',
      choices: [
        { t: 'Mở cửa thành, thương dân mà hàng (theo sử)', d: 'Thành Đô về tay Lưu Bị, Lưu Chương được dời ra Công An; Hoàng Quyền, Nghiêm Nhan ra làm quan với chủ mới.', fx: [['prov', 'thanhdo', 'lbi'], ['gen', 'hoangquyen', 'lbi'], ['gen', 'nghiemnhan', 'lbi'], ['kill', 'luuchuong'], ['pres', 'lbi', 15], ['loyP', 'thanhdo', 10]] },
        { t: 'Tử thủ Thành Đô', d: 'Quân dân trong thành liều chết giữ thành.', fx: [['mor', 'ich', 20], ['loyP', 'thanhdo', 15], ['food', 'ich', 300]] }
      ], ai: 0 },

    { id: 'tq_truonglo', y: 215, m: 7, actor: 'hantrung', show: 'all', need: { alive: ['tao'], gen: ['truonglo'], owns: [['hantrung', 'namtrinh']] },
      title: 'Trương Lỗ hàng Tào', zh: '张鲁降曹', py: 'Zhāng Lǔ xiáng Cáo', mean: 'Trương Lỗ đầu hàng Tào Tháo',
      text: 'Tào Tháo qua Tán Quan đánh Hán Trung; em Trương Lỗ là Trương Vệ giữ ải Dương Bình (阳平关 Yángpíng guān) bị phá. Trương Lỗ muốn hàng ngay; Diêm Phố khuyên: hàng lúc bị dồn đường cùng thì công ít, chi bằng tạm lánh vào Ba Trung rồi hàng sau.',
      hist: 'Trương Lỗ chạy vào Ba Trung nhưng niêm phong kho tàng, nói đó là của nhà nước; Tào Tháo khen là người tốt, khi ông ra hàng thì phong Lãng Trung hầu, năm con đều được phong hầu. Hán Trung về tay Tào.',
      choices: [
        { t: 'Niêm phong kho tàng rồi hàng Tào (theo sử)', d: 'Hán Trung về tay Tào; họ Trương được phong hầu.', fx: [['prov', 'namtrinh', 'tao'], ['vassal', 'hantrung', 'tao'], ['pres', 'tao', 10], ['gold', 'tao', 200]] },
        { t: 'Theo Lưu Bị chống Tào', d: 'Kết đồng minh với Lưu Bị, quyết giữ Hán Trung.', fx: [['ally', 'hantrung', 'lbi'], ['war', 'hantrung', 'tao'], ['mor', 'hantrung', 15]] }
      ], ai: 0 },

    { id: 'tq_nguyvuong', y: 216, m: 5, actor: 'tao', show: 'all', need: { gen: ['taothao'] },
      title: 'Tào Tháo làm Ngụy vương', zh: '魏王', py: 'Wèi wáng', mean: 'vua nước Ngụy',
      text: 'Năm 213 Tào Tháo được phong Ngụy công, đóng đô ở Nghiệp; nay Hán Hiến Đế lại sách phong ông làm Ngụy vương. Tuân Úc từng phản đối Tào Tháo lên tước công.',
      hist: 'Tháng 5 năm 216 Tào Tháo lên ngôi Ngụy vương, năm sau được dùng cờ xí, mũ miện như thiên tử, nhưng không phế Hán Hiến Đế; ông từng nói: "nếu mệnh trời ở ta, ta làm Chu Văn vương vậy" – để con cháu làm việc ấy.',
      choices: [
        { t: 'Nhận tước Ngụy vương (theo sử)', d: 'Uy thế như thiên tử; nhưng Lưu Bị, Tôn Quyền có cớ gọi ông là "giặc Hán".', fx: [['pres', 'tao', 20], ['loy', 'tao', -3], ['rel', 'tao', 'lbi', -20], ['rel', 'tao', 'ton', -10], ['flag', 'nguyvuong']] },
        { t: 'Từ chối, giữ phận bề tôi nhà Hán', d: 'Sĩ phu nhà Hán an lòng; danh vọng không tăng thêm.', fx: [['loy', 'tao', 8], ['rel', 'tao', 'lbi', 5], ['rel', 'tao', 'ton', 5], ['sk', 'tao', 5]] }
      ], ai: 0 },

    { id: 'tq_dinhquan', y: 219, m: 1, actor: 'lbi', show: 'all', need: { alive: ['tao'], gen: ['hauuyen', 'hoangtrung'], owns: [['tao', 'namtrinh']] },
      title: 'Định Quân sơn', zh: '定军山之战', py: 'Dìngjūn shān zhī zhàn', mean: 'trận núi Định Quân',
      text: 'Pháp Chính khuyên Lưu Bị lấy Hán Trung: Tào Tháo đã về bắc, chỉ để Hạ Hầu Uyên, Trương Cáp giữ. Quân Lưu Bị vượt sông Miện, đóng trên núi Định Quân (定军山 Dìngjūnshān); Hạ Hầu Uyên kéo đến tranh núi.',
      hist: 'Tháng giêng năm 219 Pháp Chính chỉ thời cơ, Hoàng Trung từ trên núi đánh xuống chém Hạ Hầu Uyên. Tào Tháo tự đến cứu không được, gọi Hán Trung là "gân gà" (鸡肋 jīlèi · bỏ thì tiếc, ăn chẳng có gì) rồi rút; tháng 7 Lưu Bị xưng Hán Trung vương.',
      choices: [
        { t: 'Nghe Pháp Chính, cho Hoàng Trung đánh xuống (theo sử)', d: 'Hạ Hầu Uyên tử trận, Hán Trung về tay Lưu Bị.', fx: [['war', 'lbi', 'tao'], ['kill', 'hauuyen'], ['prov', 'namtrinh', 'lbi'], ['pres', 'lbi', 15], ['mor', 'tao', -15]] },
        { t: 'Giữ Ích Châu, chưa đánh Hán Trung', d: 'Dưỡng sức, tích lương.', fx: [['food', 'lbi', 300], ['loy', 'lbi', 5]] }
      ], ai: 0 },

    { id: 'tq_kinhchau', y: 219, m: 10, actor: 'ton', show: 'all', need: { alive: ['lbi'], gen: ['quanvu'], owns: [['lbi', 'gianglang']] },
      title: 'Áo trắng vượt sông', zh: '白衣渡江', py: 'báiyī dù jiāng', mean: 'mặc áo trắng vượt sông',
      text: 'Quan Vũ bắc tiến vây Phàn Thành; nước sông Hán dâng to, ông nhấn chìm bảy đạo quân của Vu Cấm (水淹七军 shuǐ yān qī jūn · nước nhấn bảy quân), bắt Vu Cấm, chém Bàng Đức, uy chấn Hoa Hạ. Nhưng Quan Vũ khinh Tôn Quyền, từng mắng sứ cầu hôn; Lã Mông xin đánh úp Giang Lăng lúc hậu phương trống.',
      hist: 'Lã Mông cho quân mặc áo trắng giả lái buôn, đánh úp các đồn canh bên sông; Giang Lăng, Công An mở cửa hàng. Quân Quan Vũ tan rã, tháng 12 năm 219 ông bị bắt ở Mạch Thành rồi bị giết; Kinh Châu về tay Đông Ngô.',
      choices: [
        { t: 'Lã Mông mặc áo trắng vượt sông đánh úp (theo sử)', d: 'Lấy được Kinh Châu, Quan Vũ tử trận; liên minh Tôn – Lưu tan vỡ.', fx: [['prov', 'gianglang', 'ton'], ['war', 'ton', 'lbi'], ['kill', 'quanvu'], ['rel', 'ton', 'tao', 25], ['pres', 'ton', 10], ['flag', 'quanvuchet']] },
        { t: 'Giữ minh ước với Lưu Bị', d: 'Quan Vũ thừa thắng uy hiếp Hứa đô; Ngô chưa có Kinh Châu.', fx: [['rel', 'ton', 'lbi', 20], ['mor', 'tao', -10], ['pres', 'lbi', 10]] }
      ], ai: 0 },

    { id: 'tq_taothao', y: 220, m: 1, actor: 'tao', show: 'all', need: { gen: ['taothao'] },
      title: 'Tào Tháo qua đời', zh: '曹操去世', py: 'Cáo Cāo qùshì', mean: 'Tào Tháo mất',
      text: 'Tháng giêng năm 220 Tào Tháo ốm nặng ở Lạc Dương, 66 tuổi. Di lệnh của ông: thiên hạ chưa yên, không theo lối tang cổ; tướng sĩ giữ đồn không được rời chỗ; khâm liệm bằng áo thường, không chôn vàng ngọc.',
      hist: 'Tào Tháo mất tháng giêng năm 220, được chôn ở Cao Lăng phía tây thành Nghiệp; Tào Phi nối ngôi Ngụy vương, Thừa tướng.',
      choices: [
        { t: 'Tào Phi nối ngôi, làm tang lễ giản dị theo di lệnh (theo sử)', d: 'Tiết kiệm của kho, quân giữ đồn không rời vị trí.', fx: [['kill', 'taothao'], ['ruler', 'tao', 'taophi'], ['gold', 'tao', 200], ['loy', 'tao', 3]] },
        { t: 'Tào Phi nối ngôi, cử hành quốc tang trọng thể', d: 'Uy thế nhà Tào lừng lẫy, nhưng kho tàng hao hụt.', fx: [['kill', 'taothao'], ['ruler', 'tao', 'taophi'], ['gold', 'tao', -200], ['pres', 'tao', 10]] }
      ], ai: 0 },

    { id: 'tq_soanhan', y: 220, m: 10, actor: 'tao', show: 'all', need: { gen: ['taophi'] },
      title: 'Hán nhường ngôi cho Ngụy', zh: '汉魏禅让', py: 'Hàn Wèi shànràng', mean: 'nhà Hán nhường ngôi cho nhà Ngụy',
      text: 'Các quan dâng biểu khuyên Ngụy vương Tào Phi lên ngôi; Hán Hiến Đế ba lần xuống chiếu nhường ngôi, Tào Phi ba lần làm lễ từ chối theo phép.',
      hist: 'Tháng 10 năm 220 Tào Phi lên đài Thụ Thiện nhận ngôi, lập nhà Ngụy, niên hiệu Hoàng Sơ, phong Hán Hiến Đế làm Sơn Dương công; nhà Hán hơn bốn trăm năm chấm dứt.',
      choices: [
        { t: 'Nhận nhường ngôi, lập nhà Ngụy (theo sử)', d: 'Lên ngôi hoàng đế; Lưu Bị lấy cớ nối nhà Hán để xưng đế.', fx: [['pres', 'tao', 25], ['rel', 'tao', 'lbi', -30], ['rel', 'tao', 'ton', -10], ['flag', 'nguylap']] },
        { t: 'Giữ ngôi Ngụy vương, để nhà Hán tồn tại', d: 'Thiên hạ chưa có thêm hoàng đế mới; sĩ phu an lòng.', fx: [['loy', 'tao', 6], ['rel', 'tao', 'lbi', 10], ['sk', 'tao', 5]] }
      ], ai: 0 },

    { id: 'tq_dilang', y: 221, m: 7, actor: 'lbi', show: 'all', need: { alive: ['ton'], gen: ['luubi'], flag: 'quanvuchet' },
      title: 'Đông chinh báo thù', zh: '刘备伐吴', py: 'Liú Bèi fá Wú', mean: 'Lưu Bị đánh nước Ngô',
      text: 'Tháng 4 năm 221 Lưu Bị xưng đế ở Thành Đô nối nhà Hán (sử gọi là Thục Hán), rồi muốn đánh Ngô báo thù cho Quan Vũ. Triệu Vân can: "giặc nước là Tào Ngụy chứ không phải Tôn Quyền". Đúng lúc ấy Trương Phi bị bộ tướng Trương Đạt, Phạm Cường giết hại.',
      hist: 'Lưu Bị không nghe, tháng 7 năm 221 đem quân đánh Ngô; Tôn Quyền xin hòa không được, phải xưng thần với Ngụy và giao quân cho Lục Tốn.',
      choices: [
        { t: 'Đem đại quân đánh Ngô (theo sử)', d: 'Quân Thục xuôi sông tiến vào đất Ngô.', fx: [['kill', 'truongphi'], ['pres', 'lbi', 10], ['war', 'lbi', 'ton'], ['mor', 'lbi', 10], ['flag', 'dilang']] },
        { t: 'Nghe Triệu Vân, đánh Ngụy trước', d: 'Giữ hòa với Ngô, dồn sức đánh Ngụy.', fx: [['kill', 'truongphi'], ['pres', 'lbi', 10], ['war', 'lbi', 'tao'], ['rel', 'lbi', 'ton', 15]] }
      ], ai: 0 },

    { id: 'tq_lucton', y: 222, m: 6, actor: 'ton', show: 'all', need: { alive: ['lbi'], gen: ['lucton'], flag: 'dilang' },
      title: 'Hỏa thiêu liên doanh', zh: '火烧连营', py: 'huǒ shāo lián yíng', mean: 'đốt chuỗi doanh trại liền nhau',
      text: 'Quân Thục dựng mấy chục doanh trại liền nhau suốt mấy trăm dặm từ Vu Hiệp tới Di Lăng (夷陵 Yílíng). Lục Tốn cố thủ nửa năm mặc các tướng chê nhát; nay trời nóng, quân Thục mỏi mệt, ý chí đã chùng.',
      hist: 'Tháng 6 năm 222 Lục Tốn cho mỗi lính cầm một bó cỏ, dùng lửa phá liền hơn bốn mươi doanh; Lưu Bị thua chạy về thành Bạch Đế. Hoàng Quyền ở bờ bắc bị cắt đường về, đành hàng Ngụy.',
      choices: [
        { t: 'Dùng hỏa công đánh liên doanh (theo sử)', d: 'Quân Thục tan vỡ; Hoàng Quyền hàng Ngụy.', fx: [['mor', 'lbi', -35], ['pres', 'ton', 15], ['pres', 'lbi', -15], ['gen', 'hoangquyen', 'tao'], ['flag', 'dilangbai']] },
        { t: 'Giữ thế thủ, sai sứ cầu hòa', d: 'Hai bên bãi binh, Ngô hao tốn lương thảo.', fx: [['peace', 'ton', 'lbi'], ['rel', 'ton', 'lbi', 15], ['food', 'ton', -200]] }
      ], ai: 0 },

    { id: 'tq_bachde', y: 223, m: 4, actor: 'lbi', show: 'all', need: { gen: ['luubi', 'giacatluong'] },
      title: 'Bạch Đế thác cô', zh: '白帝托孤', py: 'Báidì tuō gū', mean: 'gửi con côi ở thành Bạch Đế',
      text: 'Lưu Bị thua trận, buồn giận sinh bệnh ở thành Bạch Đế (白帝城 Báidì chéng). Ông gọi Gia Cát Lượng từ Thành Đô đến, dặn: "tài ông gấp mười Tào Phi… nếu con ta đáng giúp thì giúp, nếu nó không có tài, ông hãy tự lấy".',
      hist: 'Gia Cát Lượng khóc: "thần xin dốc hết sức, trung trinh đến chết". Tháng 4 năm 223 Lưu Bị mất, Lưu Thiện 17 tuổi lên ngôi; Gia Cát Lượng làm Thừa tướng, sai Đặng Chi sang nối lại hòa hiếu với Ngô.',
      choices: [
        { t: 'Thác cô cho Gia Cát Lượng, Lưu Thiện nối ngôi (theo sử)', d: 'Gia Cát Lượng phò ấu chúa, nối lại hòa hiếu với Ngô.', fx: [['kill', 'luubi'], ['ruler', 'lbi', 'luuthien'], ['peace', 'lbi', 'ton'], ['loy', 'lbi', 8]] },
        { t: 'Truyền ngôi cho Gia Cát Lượng', d: 'Người tài cầm quyền, nhưng họ hàng và cựu thần không phục.', fx: [['kill', 'luubi'], ['ruler', 'lbi', 'giacatluong'], ['loy', 'lbi', -8], ['sk', 'lbi', 10]] }
      ], ai: 0 },

    { id: 'tq_namchinh', y: 225, m: 3, actor: 'lbi', show: 'all', need: { gen: ['giacatluong'] },
      title: 'Nam chinh', zh: '诸葛亮南征', py: 'Zhūgě Liàng nánzhēng', mean: 'Gia Cát Lượng đánh xuống phía nam',
      text: 'Từ khi Lưu Bị mất, các hào trưởng Nam Trung là Ung Khải (雍闿 Yōng Kǎi), Cao Định, Chu Bao nổi dậy, lôi kéo người Di. Mùa xuân năm 225 Gia Cát Lượng tự cầm quân đi đánh; Mã Tốc tiễn ông, khuyên: "đánh vào lòng người là thượng sách, đánh vào thành là hạ sách" (攻心为上，攻城为下 gōng xīn wéi shàng, gōng chéng wéi xià).',
      hist: 'Mùa thu năm 225 Nam Trung được dẹp yên; Gia Cát Lượng dùng người địa phương làm quan, không đặt quân đồn trú. Sách Hán Tấn Xuân Thu chép ông bắt Mạnh Hoạch bảy lần tha bảy lần; từ đó Nam Trung nộp vàng bạc, trâu ngựa nuôi quân.',
      choices: [
        { t: 'Đánh vào lòng người: bắt rồi tha Mạnh Hoạch (theo sử)', d: 'Nam Trung quy phục lâu dài; Mạnh Hoạch, Mã Tốc theo phò.', fx: [['gen', 'masoc', 'lbi'], ['gen', 'manhhoach', 'lbi'], ['loyP', 'dien', 30], ['loyP', 'ailao', 20], ['loyP', 'dalang', 20], ['gold', 'lbi', 150]] },
        { t: 'Dùng uy: đánh nhanh, thu cống rồi rút', d: 'Thu được nhiều của, nhưng lòng người Nam Trung chưa phục.', fx: [['gen', 'masoc', 'lbi'], ['gold', 'lbi', 350], ['food', 'lbi', 300], ['loyP', 'dien', -20]] }
      ], ai: 0 },

    { id: 'tq_sihuy', y: 226, m: 6, actor: 'giaochi', show: 'all', need: { gen: ['sinhiep', 'sihuy'] },
      title: 'Sĩ Nhiếp qua đời', zh: '士燮去世', py: 'Shì Xiè qùshì', mean: 'Sĩ Nhiếp mất',
      text: 'Năm 226 Sĩ Nhiếp mất, thọ 90 tuổi, sau hơn 40 năm giữ Giao Chỉ. Tôn Quyền muốn tách Giao Châu làm hai, cử Đái Lương làm thứ sử, cho con Sĩ Nhiếp là Sĩ Huy dời làm thái thú Cửu Chân. Sĩ Huy không muốn rời Giao Chỉ.',
      hist: 'Sĩ Huy tự xưng thái thú Giao Chỉ, đem quân chặn Đái Lương. Lã Đại đem quân vượt biển xuống, dụ anh em họ Sĩ ra hàng rồi giết cả; nhà Ngô đặt quan cai trị thẳng. Sử Việt về sau vẫn nhớ ơn Sĩ Vương.',
      choices: [
        { t: 'Sĩ Huy tự lập, chống lệnh Ngô (theo sử)', d: 'Họ Sĩ đứng lên giữ Giao Chỉ, quân Ngô kéo xuống.', fx: [['kill', 'sinhiep'], ['ruler', 'giaochi', 'sihuy'], ['war', 'ton', 'giaochi'], ['mor', 'giaochi', 10]] },
        { t: 'Sĩ Huy nhận lệnh, giữ hòa với Ngô', d: 'Giao Chỉ yên ổn, nhưng họ Sĩ mất dần quyền.', fx: [['kill', 'sinhiep'], ['ruler', 'giaochi', 'sihuy'], ['vassal', 'giaochi', 'ton'], ['loy', 'giaochi', 5]] }
      ], ai: 0 },

    { id: 'tq_bacphat', y: 228, m: 1, actor: 'lbi', show: 'all', need: { alive: ['tao'], gen: ['giacatluong'] },
      title: 'Xuất sư biểu – Bắc phạt', zh: '出师表', py: 'Chūshī biǎo', mean: 'tờ biểu xin xuất quân',
      text: 'Năm 227 Gia Cát Lượng dâng Xuất sư biểu lên Lưu Thiện ("thân người hiền, xa kẻ tiểu nhân…") rồi đem quân lên Hán Trung. Mùa xuân năm 228 ông giương thanh thế đánh My huyện, tự đem đại quân ra Kỳ Sơn (祁山 Qíshān); ba quận Nam An, Thiên Thủy, An Định theo về. Cần một tướng giữ Nhai Đình (街亭 Jiētíng) – yết hầu đường tiếp viện của Ngụy.',
      hist: 'Gia Cát Lượng bỏ qua các lão tướng như Ngụy Diên, Ngô Ý mà dùng Mã Tốc; Mã Tốc trái lệnh, bỏ nguồn nước lên núi đóng quân, bị Trương Cáp đánh tan. Gia Cát Lượng phải rút, khóc mà chém Mã Tốc, tự giáng ba bậc; Khương Duy về với Thục.',
      choices: [
        { t: 'Dùng Mã Tốc giữ Nhai Đình (theo sử)', d: 'Mất Nhai Đình, phải rút; giữ nghiêm quân pháp, được Khương Duy.', fx: [['war', 'lbi', 'tao'], ['kill', 'masoc'], ['gen', 'khuongduy', 'lbi'], ['mor', 'lbi', -10], ['loy', 'lbi', 5]] },
        { t: 'Dùng lão tướng Ngụy Diên giữ Nhai Đình', d: 'Giữ được Nhai Đình, nhưng chiến dịch kéo dài, tốn kém.', fx: [['war', 'lbi', 'tao'], ['gen', 'khuongduy', 'lbi'], ['mor', 'lbi', 8], ['gold', 'lbi', -250], ['card', 'lbi', 'amdo']] },
        { t: 'Chưa xuất quân, dưỡng sức thêm', d: 'Thục yên ổn, tích lương.', fx: [['food', 'lbi', 400], ['loy', 'lbi', 5]] }
      ], ai: 0 }
  ]
};
