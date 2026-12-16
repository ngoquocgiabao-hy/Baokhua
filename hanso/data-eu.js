/* Hán Sở tranh hùng · dữ liệu châu Âu + Bắc Phi (năm 206 TCN) – phần 6
   Sa bàn mở tới kinh độ −12°Đ: Quần đảo Anh, Iberia, Gaul, Đức, Trung Âu, Italia, Hy Lạp – Balkan, Biển Đen, Baltic – Bắc Âu, Nga, Bắc Phi – Ai Cập.
   Mọi chữ Hán đều kèm pinyin có dấu và nghĩa Việt. Số quân tính bằng nghìn người.
   Thành: w = trọng số vùng, r = bán kính tối đa (1° vĩ = 10), rg = miền. id và toạ độ cố định (dùng chung mọi thời đại).
   Năm 206 TCN phần lớn châu Âu chưa có thành: nơi ấy gọi theo bộ tộc / sông / hồ (có ghi chú), chủ là 'neu' (hào cường, bộ lạc).
   Nơi sử không chép tên người đứng đầu thì dùng tên chức (nói rõ trong bio). Người tích hợp: xem các export cuối tệp (PATCH_EU, REL_EU…). */

/* ---------- miền mới ---------- */
export const REGIONS_EU = {
  anh: 'Quần đảo Anh',
  iberia: 'Bán đảo Iberia',
  gaul: 'Gaul',
  ducvt: 'Vùng thấp – Đức',
  trungau: 'Alps – Trung Âu',
  italia: 'Italia',
  hylap: 'Hy Lạp – Balkan',
  dongau: 'Biển Đen – Ukraina',
  bacau: 'Ba Lan – Baltic – Bắc Âu',
  nga: 'Nga',
  bacphi: 'Bắc Phi – Ai Cập'
};

/* ---------- đặc tính châu Âu (k = hệ số cộng thêm theo binh chủng; thời có súng thì "no" là súng) ---------- */
export const TRAITS_EU = {
  legio: { vi: 'Quân đoàn La Mã', zh: '罗马军团', py: 'Luómǎ jūntuán', mean: 'quân đoàn bộ binh nặng của La Mã, đánh theo ba hàng hastati, principes, triarii', eff: 'Bộ binh mạnh hơn 25%.', k: { bo: .25 } },
  numidia: { vi: 'Kỵ binh Numidia', zh: '努米底亚骑兵', py: 'Nǔmǐdǐyà qíbīng', mean: 'kỵ binh nhẹ người Numidia cưỡi ngựa không yên cương, phóng lao rồi rút', eff: 'Kỵ binh mạnh hơn 25%.', k: { ky: .25 } },
  hiepsi: { vi: 'Hiệp sĩ', zh: '骑士', py: 'qíshì', mean: 'kỵ sĩ mặc giáp nặng của châu Âu trung đại', eff: 'Kỵ binh mạnh hơn 30%.', k: { ky: .3 } },
  cungdai: { vi: 'Cung dài Anh', zh: '英格兰长弓', py: 'Yīnggélán chánggōng', mean: 'cung gỗ thủy tùng cao bằng người của lính Anh, nổi danh ở Crécy (1346), Agincourt (1415)', eff: 'Cung nỏ mạnh hơn 30%.', k: { no: .3 } },
  janissary: { vi: 'Janissary', zh: '耶尼切里', py: 'Yēníqièlǐ', mean: 'đội bộ binh cận vệ của Đế quốc Ottoman, dùng súng hỏa mai từ sớm', eff: 'Bộ binh mạnh hơn 15%, cung nỏ (súng) mạnh hơn 15%.', k: { bo: .15, no: .15 } },
  tercio: { vi: 'Tercio', zh: '西班牙大方阵', py: 'Xībānyá dà fāngzhèn', mean: 'khối giáo dài xen súng hỏa mai của Tây Ban Nha thế kỷ 16–17', eff: 'Bộ binh mạnh hơn 20%, cung nỏ (súng) mạnh hơn 10%.', k: { bo: .2, no: .1 } },
  linhbo: { vi: 'Bộ binh hàng ngang', zh: '线列步兵', py: 'xiànliè bùbīng', mean: 'bộ binh đứng hàng ngang bắn loạt súng kíp, thế kỷ 18', eff: 'Cung nỏ (súng) mạnh hơn 25%.', k: { no: .25 } },
  cossack: { vi: 'Kỵ binh Cossack', zh: '哥萨克骑兵', py: 'Gēsàkè qíbīng', mean: 'kỵ binh tự do trên thảo nguyên sông Don, sông Dnieper', eff: 'Kỵ binh mạnh hơn 25%.', k: { ky: .25 } },
  viking: { vi: 'Viking', zh: '维京', py: 'Wéijīng', mean: 'chiến binh Bắc Âu đi biển bằng thuyền dài, đổ bộ cướp phá', eff: 'Bộ binh mạnh hơn 20%.', k: { bo: .2 } }
};

/* ---------- các phe châu Âu – Bắc Phi năm 206 TCN ---------- */
export const FACTIONS_EU = [
  /* Italia – Địa Trung Hải phía tây */
  { id: 'lama', rg: 'italia', vi: 'Cộng hòa La Mã', zh: '罗马共和国', py: 'Luómǎ Gònghéguó', ch: '罗', chPy: 'Luó', col: '#a61b29', ruler: 'fabius', cap: 'roma', title: 'Thủ tịch Nguyên lão', tZh: '首席元老', tPy: 'shǒuxí yuánlǎo', agg: .75, gold: 850, food: 1100, pres: 72, mix: [7, 1, 2], trait: 'legio', culture: 'roman', sea: 1,
    note: 'Cộng hòa do Viện Nguyên lão và hai quan chấp chính (bầu mỗi năm) điều hành, không có vua. Năm 206 TCN đã qua 12 năm chiến tranh với Hannibal: mất hàng chục vạn người nhưng giữ được đồng minh Italia, chiếm Sicilia, Sardinia và đang thắng ở Hispania.' },
  { id: 'cartha', rg: 'bacphi', vi: 'Carthage', zh: '迦太基', py: 'Jiātàijī', ch: '迦', chPy: 'Jiā', col: '#5b2a86', ruler: 'hannibal', cap: 'carthago', title: 'Tổng chỉ huy', tZh: '统帅', tPy: 'tǒngshuài', agg: .7, gold: 800, food: 700, pres: 62, mix: [5, 3, 2], trait: 'tuongbinh', culture: 'greek', sea: 1,
    note: 'Đế quốc buôn bán của người Phoenicia ở Bắc Phi, do hai quan sufet và Hội đồng Trưởng lão cai trị; đánh bằng lính đánh thuê, kỵ binh Numidia và voi chiến. Năm 206 TCN Hannibal còn giữ Bruttium ở mũi Italia, nhưng ở Hispania quân Carthage sắp thua trận quyết định ở Ilipa.' },
  { id: 'massal', rg: 'gaul', vi: 'Massalia', zh: '马萨利亚', py: 'Mǎsàlìyà', ch: '萨', chPy: 'Sà', col: '#4fa3a5', ruler: 'massaltruong', cap: 'massalia', title: 'Trưởng hội đồng', tZh: '议长', tPy: 'yìzhǎng', agg: .15, gold: 360, food: 200, pres: 32, mix: [6, 1, 3], culture: 'greek', sea: 1,
    note: 'Thành bang Hy Lạp ở cửa sông Rhône, đồng minh trung thành nhất của La Mã ngoài Italia; có các thành con dọc bờ biển từ Nikaia (Nice) tới Emporion (Iberia).' },
  /* Bắc Phi */
  { id: 'massyli', rg: 'bacphi', vi: 'Numidia (Massyli)', zh: '东努米底亚', py: 'Dōng Nǔmǐdǐyà', ch: '努', chPy: 'Nǔ', col: '#c98b2b', ruler: 'masinissa', cap: 'cirta', title: 'Numidia vương', tZh: '努米底亚王', tPy: 'Nǔmǐdǐyà wáng', agg: .6, gold: 200, food: 260, pres: 30, mix: [2, 6, 2], trait: 'numidia', culture: 'arab',
    note: 'Người Massyli ở miền đông Numidia (đông Algérie – tây Tunisia), giỏi cưỡi ngựa. Năm 206 TCN vua Gala vừa mất, ngôi bị tranh giành; hoàng tử Masinissa đang đánh cho Carthage ở Hispania.' },
  { id: 'masaes', rg: 'bacphi', vi: 'Numidia (Masaesyli)', zh: '西努米底亚', py: 'Xī Nǔmǐdǐyà', ch: '西', chPy: 'Xī', col: '#6b8e23', ruler: 'syphax', cap: 'iol', title: 'Masaesyli vương', tZh: '马塞西里王', tPy: 'Mǎsàixīlǐ wáng', agg: .5, gold: 300, food: 360, pres: 38, mix: [3, 5, 2], trait: 'numidia', culture: 'arab',
    note: 'Vương quốc của vua Syphax ở miền tây Numidia, kinh đô Siga; nước mạnh nhất Bắc Phi sau Carthage, được cả La Mã lẫn Carthage tranh nhau lôi kéo.' },
  { id: 'maure', rg: 'bacphi', vi: 'Mauretania', zh: '毛里塔尼亚', py: 'Máolǐtǎníyà', ch: '毛', chPy: 'Máo', col: '#a0522d', ruler: 'baga', cap: 'volubilis', title: 'Mauretania vương', tZh: '毛里塔尼亚王', tPy: 'Máolǐtǎníyà wáng', agg: .3, gold: 160, food: 220, pres: 20, mix: [3, 5, 2], trait: 'numidia', culture: 'arab',
    note: 'Người Mauri (Moor) ở Maroc ngày nay, giữa núi Atlas và eo Gibraltar; vua Baga là vua Mauri đầu tiên được sử chép tên.' },
  { id: 'thebes', rg: 'bacphi', vi: 'Nghĩa quân Thebai', zh: '底比斯', py: 'Dǐbǐsī', ch: '底', chPy: 'Dǐ', col: '#e3c16f', ruler: 'horwennefer', cap: 'thebai', title: 'Pharaoh', tZh: '法老', tPy: 'fǎlǎo', agg: .55, gold: 260, food: 360, pres: 30, mix: [6, 1, 3], culture: 'egypt',
    note: 'Từ năm 207/206 TCN dân Thượng Ai Cập nổi dậy chống các vua gốc Hy Lạp nhà Ptolemaios, tôn pharaoh người Ai Cập ở Thebai; cuộc nổi dậy kéo dài tới năm 186 TCN.' },
  /* Iberia */
  { id: 'ilerget', rg: 'iberia', vi: 'Ilergetes', zh: '伊勒格特', py: 'Yīlègétè', ch: '勒', chPy: 'Lè', col: '#d2691e', ruler: 'indibilis', cap: 'caesaraug', title: 'Ilergetes vương', tZh: '伊勒格特王', tPy: 'Yīlègétè wáng', agg: .6, gold: 160, food: 220, pres: 24, mix: [6, 3, 1], culture: 'celt',
    note: 'Người Iberia ở lưu vực sông Ebro (quanh Lleida, Huesca); hai anh em Indibilis và Mandonius đổi phe nhiều lần giữa Carthage và La Mã.' },
  { id: 'celtib', rg: 'iberia', vi: 'Celtiberia', zh: '凯尔特伊比利亚', py: 'Kǎi\'ěrtè Yībǐlìyà', ch: '凯', chPy: 'Kǎi', col: '#7f6a4f', ruler: 'celtibtruong', cap: 'numantia', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .55, gold: 180, food: 260, pres: 26, mix: [6, 3, 1], culture: 'celt',
    note: 'Các bộ người Celt pha Iberia trên cao nguyên giữa bán đảo (Arevaci, Belli, Titthi, Lusones…), sống trong thành lũy trên đồi, rèn gươm tốt nhất Địa Trung Hải; hay đi đánh thuê cho Carthage.' },
  { id: 'lusit', rg: 'iberia', vi: 'Lusitania', zh: '卢西塔尼亚', py: 'Lúxītǎníyà', ch: '卢', chPy: 'Lú', col: '#4a7c59', ruler: 'lusittruong', cap: 'olisipo', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .6, gold: 140, food: 220, pres: 20, mix: [6, 3, 1], culture: 'celt',
    note: 'Các bộ Lusitani ở Bồ Đào Nha ngày nay, sống bằng chăn nuôi và đi cướp, giỏi đánh du kích trong núi.' },
  /* Gaul */
  { id: 'arverni', rg: 'gaul', vi: 'Arverni', zh: '阿维尔尼', py: 'Āwéi\'ěrní', ch: '维', chPy: 'Wéi', col: '#3c6e9e', ruler: 'arvernivuong', cap: 'gergovia', title: 'Arverni vương', tZh: '阿维尔尼王', tPy: 'Āwéi\'ěrní wáng', agg: .5, gold: 220, food: 320, pres: 30, mix: [6, 3, 1], trait: 'caolu', culture: 'celt',
    note: 'Bộ Gaul hùng mạnh ở cao nguyên Auvergne; thế kỷ 2 TCN đứng đầu cả một liên minh trải từ sông Rhine tới núi Pyrenees.' },
  { id: 'aedui', rg: 'gaul', vi: 'Aedui', zh: '埃杜依', py: 'Āidùyī', ch: '杜', chPy: 'Dù', col: '#b8860b', ruler: 'aeduivergobret', cap: 'bibracte', title: 'Vergobret', tZh: '最高执政', tPy: 'zuìgāo zhízhèng', agg: .35, gold: 200, food: 300, pres: 26, mix: [6, 3, 1], trait: 'caolu', culture: 'celt',
    note: 'Bộ Gaul ở Bourgogne, đối thủ lâu đời của Arverni, giữ đường buôn bán dọc sông Saône; về sau là đồng minh của La Mã.' },
  { id: 'belgae', rg: 'gaul', vi: 'Belgae', zh: '贝尔盖', py: 'Bèi\'ěrgài', ch: '贝', chPy: 'Bèi', col: '#556b2f', ruler: 'belgaetruong', cap: 'remi', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .6, gold: 180, food: 280, pres: 26, mix: [6, 3, 1], trait: 'caolu', culture: 'celt',
    note: 'Khối các bộ ở bắc Gaul (Remi, Menapii, Treveri…); Caesar chép phần đông họ gốc German, vượt sông Rhine sang từ lâu.' },
  { id: 'insubr', rg: 'italia', vi: 'Gaul Cisalpina', zh: '山南高卢', py: 'Shānnán Gāolú', ch: '高', chPy: 'Gāo', col: '#3a9d5d', ruler: 'insubrtruong', cap: 'mediol', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .65, gold: 200, food: 300, pres: 26, mix: [6, 3, 1], trait: 'caolu', culture: 'celt',
    note: 'Người Gaul ở đồng bằng sông Po "bên này núi Alpes" – Insubres quanh Mediolanum, Boii quanh Felsina; theo Hannibal từ năm 218 TCN, thù La Mã.' },
  /* Quần đảo Anh, German */
  { id: 'brit', rg: 'anh', vi: 'Britannia', zh: '不列颠', py: 'Bùlièdiān', ch: '列', chPy: 'Liè', col: '#2c7a7b', ruler: 'brittruong', cap: 'lond', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .4, gold: 140, food: 240, pres: 20, mix: [6, 3, 1], culture: 'celt',
    note: 'Các bộ Celt miền nam Britannia, buôn thiếc với Gaul và Địa Trung Hải; đánh nhau bằng xe chiến hai ngựa. Chưa có nước thống nhất (phe trong game gộp các bộ phía nam).' },
  { id: 'suebi', rg: 'ducvt', vi: 'Suebi', zh: '苏维汇', py: 'Sūwéihuì', ch: '苏', chPy: 'Sū', col: '#6d5843', ruler: 'suebitruong', cap: 'magdeb', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .55, gold: 120, food: 240, pres: 20, mix: [7, 2, 1], culture: 'norse',
    note: 'Khối các bộ German bên sông Elbe (văn hóa Jastorf), chưa có chữ viết, chưa lập nước; tên Suebi sử La Mã chép từ thế kỷ 1 TCN.' },
  { id: 'bastarn', rg: 'dongau', vi: 'Bastarnae', zh: '巴斯塔奈', py: 'Bāsītǎnài', ch: '巴', chPy: 'Bā', col: '#a3785b', ruler: 'bastarntruong', cap: 'moldav', title: 'Thủ lĩnh', tZh: '首领', tPy: 'shǒulǐng', agg: .65, gold: 140, food: 220, pres: 22, mix: [6, 3, 1], culture: 'norse',
    note: 'Bộ tộc gốc German (có sách nói gốc Celt) từ phương bắc tới miền Moldavia cuối thế kỷ 3 TCN; chiến binh cao lớn, hay đánh thuê cho vua Macedonia.' },
  /* Hy Lạp – Balkan */
  { id: 'maced', rg: 'hylap', vi: 'Macedonia', zh: '马其顿', py: 'Mǎqídùn', ch: '马', chPy: 'Mǎ', col: '#d4a017', ruler: 'philippos5', cap: 'pella', title: 'Macedonia vương', tZh: '马其顿王', tPy: 'Mǎqídùn wáng', agg: .7, gold: 560, food: 600, pres: 55, mix: [6, 2, 2], trait: 'phalanx', culture: 'greek', sea: 1,
    note: 'Vương quốc của Alexander Đại đế, nay do nhà Antigonos trị vì, giữ "ba xiềng xích của Hy Lạp" (Demetrias, Chalcis, Acrocorinth); đang đánh nhau với La Mã và liên minh Aetolia (chiến tranh Macedonia lần thứ nhất).' },
  { id: 'aetolia', rg: 'hylap', vi: 'Liên minh Aetolia', zh: '埃托利亚同盟', py: 'Āituōlìyà tóngméng', ch: '托', chPy: 'Tuō', col: '#7b8d2a', ruler: 'dorimachos', cap: 'ambracia', title: 'Tướng quân liên minh', tZh: '将军', tPy: 'jiāngjūn', agg: .7, gold: 260, food: 280, pres: 34, mix: [6, 2, 2], culture: 'greek',
    note: 'Liên minh các thành miền núi tây Hy Lạp, mỗi năm bầu một strategos; nổi tiếng lính đánh thuê và cướp phá. Đồng minh của La Mã từ năm 211 TCN, năm 206 TCN bỏ cuộc, hòa riêng với Philippos V.' },
  { id: 'achaea', rg: 'hylap', vi: 'Liên minh Achaea', zh: '亚该亚同盟', py: 'Yàgāiyà tóngméng', ch: '该', chPy: 'Gāi', col: '#2a6fb0', ruler: 'philopoimen', cap: 'korinthos', title: 'Tướng quân liên minh', tZh: '将军', tPy: 'jiāngjūn', agg: .45, gold: 320, food: 320, pres: 38, mix: [6, 2, 2], trait: 'phalanx', culture: 'greek',
    note: 'Liên minh các thành ở bán đảo Peloponnesos (Sikyon, Megalopolis, Argos…), họp hội ở Aigion; đồng minh của Philippos V, kẻ thù của Sparta.' },
  { id: 'sparta', rg: 'hylap', vi: 'Sparta', zh: '斯巴达', py: 'Sībādá', ch: '斯', chPy: 'Sī', col: '#b5651d', ruler: 'nabis', cap: 'sparta', title: 'Vua Sparta', tZh: '斯巴达王', tPy: 'Sībādá wáng', agg: .65, gold: 220, food: 240, pres: 30, mix: [7, 1, 2], trait: 'phalanx', culture: 'greek',
    note: 'Thành của chiến binh Laconia, đã sa sút; từ 207 TCN bạo chúa Nabis cầm quyền, làm cuộc cách mạng chia ruộng, giải phóng nô lệ. Đứng về phía La Mã và Aetolia chống Macedonia.' },
  { id: 'athen', rg: 'hylap', vi: 'Athens', zh: '雅典', py: 'Yǎdiǎn', ch: '典', chPy: 'Diǎn', col: '#8e7cc3', ruler: 'athenarchon', cap: 'athenai', title: 'Quan chấp chính', tZh: '执政官', tPy: 'zhízhèngguān', agg: .1, gold: 300, food: 200, pres: 46, mix: [6, 1, 3], culture: 'greek', sea: 1,
    note: 'Thành bang dân chủ, trung tâm triết học của thế giới Hy Lạp; từ 229 TCN thoát quân đồn trú Macedonia, giữ trung lập.' },
  { id: 'rhodos', rg: 'hylap', vi: 'Rhodes', zh: '罗得岛', py: 'Luódé Dǎo', ch: '得', chPy: 'Dé', col: '#e06c9f', ruler: 'rhodostruong', cap: 'rhodos', title: 'Quan chấp chính', tZh: '执政官', tPy: 'zhízhèngguān', agg: .25, gold: 480, food: 220, pres: 42, mix: [6, 1, 3], culture: 'greek', sea: 1,
    note: 'Cộng hòa của các nhà buôn, hải quân mạnh nhất biển Aegean, chuyên dẹp cướp biển; giữ thêm đất Peraia trên bờ Caria.' },
  { id: 'byzan', rg: 'hylap', vi: 'Byzantion', zh: '拜占庭', py: 'Bàizhàntíng', ch: '拜', chPy: 'Bài', col: '#2e5e8c', ruler: 'byzantruong', cap: 'byzantion', title: 'Quan chấp chính', tZh: '执政官', tPy: 'zhízhèngguān', agg: .1, gold: 300, food: 180, pres: 28, mix: [6, 1, 3], culture: 'greek', sea: 1,
    note: 'Thành bang Hy Lạp giữ eo Bosporos, cửa ngõ chở lúa từ Biển Đen ra Địa Trung Hải.' },
  { id: 'illyr', rg: 'hylap', vi: 'Illyria', zh: '伊利里亚', py: 'Yīlìlǐyà', ch: '伊', chPy: 'Yī', col: '#9b59b6', ruler: 'pleuratos', cap: 'scodra', title: 'Illyria vương', tZh: '伊利里亚王', tPy: 'Yīlìlǐyà wáng', agg: .5, gold: 200, food: 240, pres: 28, mix: [6, 2, 2], culture: 'celt', sea: 1,
    note: 'Vương quốc của bộ Ardiaei trên bờ Adriatic (Albania – Montenegro), giỏi đánh trên thuyền nhỏ lembos; nữ hoàng Teuta của họ từng gây chiến với La Mã (229 TCN). Nay là đồng minh của La Mã.' },
  { id: 'odrys', rg: 'hylap', vi: 'Odrysae (Thrace)', zh: '色雷斯', py: 'Sèléisī', ch: '色', chPy: 'Sè', col: '#b03a48', ruler: 'odrysvuong', cap: 'philippop', title: 'Odrysae vương', tZh: '奥德里西亚王', tPy: 'Àodélǐxīyà wáng', agg: .5, gold: 200, food: 260, pres: 24, mix: [5, 3, 2], culture: 'celt',
    note: 'Người Thrace ở Bulgaria ngày nay; vương quốc Odrysae từng thống nhất cả xứ (thế kỷ 5–4 TCN), nay chia thành nhiều vương hầu.' },
  { id: 'getae', rg: 'hylap', vi: 'Getae – Daci', zh: '盖塔-达契', py: 'Gàitǎ-Dáqì', ch: '盖', chPy: 'Gài', col: '#e07b39', ruler: 'getaevuong', cap: 'sarmizeg', title: 'Getae vương', tZh: '盖塔王', tPy: 'Gàitǎ wáng', agg: .5, gold: 240, food: 280, pres: 26, mix: [5, 3, 2], culture: 'celt',
    note: 'Người Getae ở hạ lưu sông Danube và người Daci ở núi Carpathia (Romania), cùng gốc Thrace, giàu mỏ vàng; thế kỷ 1 TCN Burebista thống nhất họ thành nước Dacia.' },
  /* Biển Đen */
  { id: 'scyth', rg: 'dongau', vi: 'Scythia', zh: '斯基泰', py: 'Sījītài', ch: '泰', chPy: 'Tài', col: '#9e8c3c', ruler: 'scythvuong', cap: 'chersones', title: 'Scythia vương', tZh: '斯基泰王', tPy: 'Sījītài wáng', agg: .5, gold: 220, food: 280, pres: 26, mix: [2, 6, 2], trait: 'kyxa', culture: 'steppe',
    note: 'Người Scythia – dân du mục cưỡi ngựa bắn cung từng làm chủ thảo nguyên Biển Đen – bị người Sarmatia dồn về bán đảo Crimea, lập kinh đô Neapolis.' },
  { id: 'bospor', rg: 'dongau', vi: 'Bosporos', zh: '博斯普鲁斯', py: 'Bósīpǔlǔsī', ch: '博', chPy: 'Bó', col: '#5aa9e6', ruler: 'bosporvuong', cap: 'pantikap', title: 'Bosporos vương', tZh: '博斯普鲁斯王', tPy: 'Bósīpǔlǔsī wáng', agg: .2, gold: 340, food: 420, pres: 30, mix: [5, 3, 2], culture: 'greek', sea: 1,
    note: 'Vương quốc Hy Lạp hai bờ eo Kerch (Bosporos Kimmerios) của nhà Spartokos, giàu nhờ bán lúa mì, cá muối cho các thành Hy Lạp.' }
];

/* ---------- 139 thành châu Âu + Bắc Phi (thứ tự đúng danh sách cố định) ---------- */
export const PROVS_EU = [
  /* Quần đảo Anh */
  { id: 'lond', vi: 'Đất Trinovantes', zh: '特里诺文特', py: 'Tèlǐnuòwéntè', lon: -0.12, lat: 51.51, o: 'brit', lvl: 2, wall: 1, w: 1.1, r: 32, rg: 'anh', note: 'Hạ lưu sông Tamesis (Thames), đất các bộ Celt Trinovantes, Cantiaci. Thành Londinium chỉ được người La Mã dựng khoảng năm 47 sau Công nguyên.' },
  { id: 'york', vi: 'Đất Brigantes', zh: '布里甘特', py: 'Bùlǐgāntè', lon: -1.08, lat: 53.96, o: 'neu', lvl: 1, wall: 1, w: 1.2, r: 36, rg: 'anh', note: 'Đất liên minh bộ Brigantes, đông người nhất miền bắc Britannia; phía đông (Yorkshire) có văn hóa Arras chôn người cùng xe chiến (thế kỷ 4–1 TCN). Thành Eboracum (York) do La Mã dựng năm 71.' },
  { id: 'caled', vi: 'Đất Caledonii', zh: '喀里多尼亚', py: 'Kālǐduōníyà', lon: -3.43, lat: 56.4, o: 'neu', lvl: 1, wall: 1, w: 1.4, r: 45, rg: 'anh', note: 'Cao nguyên Caledonia (Scotland) của các bộ Celt, tổ tiên người Pict; dân dựng nhà trên đảo nhân tạo giữa hồ (crannog) và đồn đá trên đồi.' },
  { id: 'deva', vi: 'Đất Cornovii', zh: '科尔诺维', py: 'Kē\'ěrnuòwéi', lon: -2.89, lat: 53.19, o: 'neu', lvl: 1, wall: 1, w: 1.1, r: 32, rg: 'anh', note: 'Vùng giáp xứ Wales, đất các bộ Cornovii, Deceangli; mỏ đồng Great Orme gần đó khai từ thời đồ đồng. Thành lũy Deva (Chester) của La Mã dựng khoảng năm 75.' },
  { id: 'isca', vi: 'Đất Dumnonii', zh: '杜姆诺尼', py: 'Dùmǔnuòní', lon: -3.53, lat: 50.72, o: 'brit', lvl: 1, wall: 1, w: 1.1, r: 34, rg: 'anh', note: 'Bán đảo tây nam Britannia (Devon, Cornwall) của bộ Dumnonii; theo Diodoros (chép lại Pytheas), dân mũi Belerion đào thiếc, đúc thỏi chở ra đảo Ictis bán cho lái buôn.' },
  { id: 'dublin', vi: 'Đồi Tara', zh: '塔拉', py: 'Tǎlā', lon: -6.26, lat: 53.35, o: 'neu', lvl: 1, wall: 1, w: 1.2, r: 36, rg: 'anh', note: 'Miền đông đảo Ériu (Ireland); đồi Tara là nơi tụ hội, tấn phong của các vua Ireland cổ, có gò mộ từ thời đồ đá. Ptolemaios (thế kỷ 2) chép tên Eblana ở vùng Dublin.' },
  { id: 'cashel', vi: 'Đất Iverni', zh: '伊韦尔尼', py: 'Yīwéi\'ěrní', lon: -7.89, lat: 52.52, o: 'neu', lvl: 1, wall: 0, w: 1.2, r: 36, rg: 'anh', note: 'Miền nam đảo Ireland (Munster); nhà địa lý Ptolemaios chép tên bộ Iverni ở đây – có lẽ cùng gốc với tên Ériu, tức Ireland.' },
  /* Bán đảo Iberia */
  { id: 'gades', vi: 'Gades', zh: '加的斯', py: 'Jiādìsī', lon: -6.29, lat: 36.53, o: 'cartha', lvl: 4, wall: 2, spec: 'market', w: 1.0, r: 26, rg: 'iberia', note: 'Thành cảng Gadir của người Phoenicia trên đảo ngoài cửa biển, có đền thần Melqart (Herakles) nổi tiếng; năm 206 TCN là căn cứ cuối cùng của Carthage ở Hispania.' },
  { id: 'corduba', vi: 'Turdetania', zh: '图尔德塔尼亚', py: 'Tú\'ěrdétǎníyà', lon: -4.78, lat: 37.88, o: 'cartha', lvl: 3, wall: 1, w: 1.1, r: 32, rg: 'iberia', note: 'Đồng bằng sông Baetis (Guadalquivir) của người Turdetani, hậu duệ xứ Tartessos giàu bạc; núi Sierra Morena phía bắc có mỏ bạc, đồng. Thành Corduba của La Mã dựng giữa thế kỷ 2 TCN.' },
  { id: 'cartnova', vi: 'Carthago Nova', zh: '新迦太基', py: 'Xīn Jiātàijī', lon: -0.99, lat: 37.6, o: 'lama', lvl: 4, wall: 3, spec: 'market', w: 1.0, r: 28, rg: 'iberia', note: 'Thành Qart-Hadasht ("thành mới") do Hasdrubal (rể Hamilcar Barca) dựng khoảng năm 227 TCN trên vịnh kín gió, quanh thành có mỏ bạc lớn. Năm 209 TCN Scipio cho quân lội qua đầm phá lúc nước rút, chiếm thành trong một ngày.' },
  { id: 'saguntum', vi: 'Saguntum', zh: '萨贡托', py: 'Sàgòngtuō', lon: -0.27, lat: 39.68, o: 'lama', lvl: 3, wall: 3, w: 1.0, r: 26, rg: 'iberia', note: 'Thành Iberia trên đồi đá, đồng minh của La Mã; Hannibal vây và hạ thành năm 219 TCN – cái cớ mở đầu chiến tranh Punic lần thứ hai. La Mã lấy lại khoảng năm 212 TCN.' },
  { id: 'toletum', vi: 'Toletum', zh: '托莱图姆', py: 'Tuōláitúmǔ', lon: -4.02, lat: 39.86, o: 'celtib', lvl: 2, wall: 2, w: 1.2, r: 36, rg: 'iberia', note: 'Thành của người Carpetani trên mỏm đá bọc khúc sông Tagus; Livius tả là "thành nhỏ nhưng thế hiểm". La Mã hạ thành năm 193 TCN.' },
  { id: 'tarraco', vi: 'Tarraco', zh: '塔拉科', py: 'Tǎlākē', lon: 1.25, lat: 41.12, o: 'lama', lvl: 3, wall: 3, w: 1.0, r: 28, rg: 'iberia', note: 'Căn cứ chính của La Mã ở Hispania từ năm 218 TCN, do anh em Gnaeus và Publius Scipio dựng trên nền thành Kesse của người Cessetani.' },
  { id: 'caesaraug', vi: 'Salduie', zh: '萨尔杜耶', py: 'Sà\'ěrdùyē', lon: -0.88, lat: 41.65, o: 'ilerget', lvl: 2, wall: 2, w: 1.1, r: 32, rg: 'iberia', note: 'Thành Iberia của người Sedetani bên sông Iberus (Ebro), nay là Zaragoza; phía đông bắc là đất Ilergetes quanh thành Ilerda (Lleida).' },
  { id: 'numantia', vi: 'Numantia', zh: '努曼提亚', py: 'Nǔmàntíyà', lon: -2.47, lat: 41.8, o: 'celtib', lvl: 2, wall: 3, w: 1.1, r: 32, rg: 'iberia', note: 'Thành của người Arevaci trên đồi cao bên sông Durius (Duero), giữa cao nguyên Celtiberia; về sau cầm cự La Mã hơn mười năm, chỉ thất thủ năm 133 TCN.' },
  { id: 'olisipo', vi: 'Olisipo', zh: '奥利西波', py: 'Àolìxībō', lon: -9.14, lat: 38.72, o: 'lusit', lvl: 2, wall: 1, spec: 'market', w: 1.1, r: 34, rg: 'iberia', note: 'Bến cảng cửa sông Tagus (Lisboa), buôn bán với người Phoenicia từ lâu; miền đồi núi giữa sông Tagus và Durius là đất người Lusitani.' },
  { id: 'bracara', vi: 'Đất Callaeci', zh: '卡莱基', py: 'Kǎláijī', lon: -8.43, lat: 41.55, o: 'neu', lvl: 1, wall: 2, w: 1.2, r: 34, rg: 'iberia', note: 'Tây bắc bán đảo Iberia, đất người Callaeci sống trong các làng nhà đá tròn có tường bọc trên đồi (castro); nhiều vàng sa khoáng và thiếc.' },
  { id: 'asturica', vi: 'Đất Astures', zh: '阿斯图雷斯', py: 'Āsītúléisī', lon: -6.06, lat: 42.46, o: 'neu', lvl: 1, wall: 1, w: 1.2, r: 36, rg: 'iberia', note: 'Đất người Astures giữa núi Cantabria; mỏ vàng Las Médulas gần đó về sau là mỏ vàng lớn nhất đế quốc La Mã.' },
  /* Gaul */
  { id: 'massalia', vi: 'Massalia', zh: '马萨利亚', py: 'Mǎsàlìyà', lon: 5.37, lat: 43.3, o: 'massal', lvl: 4, wall: 3, spec: 'market', w: 1.05, r: 28, rg: 'gaul', note: 'Thành Hy Lạp do người Phocaea dựng khoảng năm 600 TCN, buôn rượu vang và thiếc với người Celt. Nhà hàng hải Pytheas người Massalia đi tới Britannia và biển Bắc khoảng năm 320 TCN.' },
  { id: 'narbo', vi: 'Narbo', zh: '纳博', py: 'Nàbó', lon: 3.0, lat: 43.18, o: 'neu', lvl: 2, wall: 1, w: 1.05, r: 30, rg: 'gaul', note: 'Đồn lũy Montlaurès của người Celt ở Narbo, nơi đường bờ biển từ Iberia sang Italia gặp đường sông Aude – Garonne ra Đại Tây Dương; Hannibal đi qua năm 218 TCN. La Mã lập thuộc địa Narbo Martius năm 118 TCN.' },
  { id: 'tolosa', vi: 'Tolosa', zh: '托洛萨', py: 'Tuōluòsà', lon: 1.44, lat: 43.6, o: 'neu', lvl: 2, wall: 1, w: 1.1, r: 32, rg: 'gaul', note: 'Thành chính của bộ Volcae Tectosages; đền thờ ở đây cất kho vàng bạc lớn, năm 106 TCN bị quan chấp chính Caepio cướp – "vàng Tolosa" thành điển tích của của phi nghĩa.' },
  { id: 'burdigala', vi: 'Đất Aquitani', zh: '阿基坦', py: 'Ājītǎn', lon: -0.58, lat: 44.84, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 34, rg: 'gaul', note: 'Tây nam Gaul giữa sông Garumna (Garonne) và núi Pyrenaei, đất người Aquitani – Strabon chép họ giống người Iberia hơn người Gaul. Cảng Burdigala chỉ lớn lên từ thế kỷ 1 TCN.' },
  { id: 'lugdunum', vi: 'Condate', zh: '孔达特', py: 'Kǒngdátè', lon: 4.83, lat: 45.76, o: 'aedui', lvl: 1, wall: 1, w: 1.05, r: 30, rg: 'gaul', note: 'Ngã ba sông Rhodanus (Rhône) và Arar (Saône), đất người Segusiavi lệ thuộc Aedui; tên Celt Condate nghĩa là "hợp lưu". Năm 43 TCN La Mã dựng thành Lugdunum ở đây.' },
  { id: 'gergovia', vi: 'Đất Arverni', zh: '阿维尔尼', py: 'Āwéi\'ěrní', lon: 3.08, lat: 45.78, o: 'arverni', lvl: 2, wall: 2, w: 1.15, r: 34, rg: 'gaul', note: 'Cao nguyên núi lửa Auvergne, quê bộ Arverni; vua Luernios của họ (thế kỷ 2 TCN) nổi tiếng ném vàng bạc cho dân nhặt. Đồn lũy Gergovia, nơi Vercingetorix thắng Caesar (52 TCN), ở đây.' },
  { id: 'bibracte', vi: 'Đất Aedui', zh: '埃杜依', py: 'Āidùyī', lon: 4.04, lat: 46.92, o: 'aedui', lvl: 2, wall: 2, w: 1.1, r: 32, rg: 'gaul', note: 'Đất bộ Aedui giữa sông Liger (Loire) và Arar (Saône); đồn lũy Bibracte trên núi Beuvray về sau là thủ phủ của họ, có xưởng rèn, đúc tiền.' },
  { id: 'lutetia', vi: 'Đất Parisii', zh: '巴黎西', py: 'Bālíxī', lon: 2.35, lat: 48.86, o: 'neu', lvl: 1, wall: 1, w: 1.1, r: 32, rg: 'gaul', note: 'Đất bộ Parisii bên sông Sequana (Seine), đúc tiền vàng rất đẹp; thành Lutetia trên đảo giữa sông về sau thành Paris, mang tên họ.' },
  { id: 'namnetes', vi: 'Corbilo', zh: '科尔比隆', py: 'Kē\'ěrbǐlóng', lon: -1.55, lat: 47.22, o: 'neu', lvl: 1, wall: 1, spec: 'market', w: 1.1, r: 34, rg: 'gaul', note: 'Chợ ở cửa sông Liger (Loire) trên đường thiếc từ Britannia; Polybios kể khi Scipio Aemilianus hỏi lái buôn Massalia, Narbo và Corbilo về Britannia, không ai nói được gì đáng kể.' },
  { id: 'remi', vi: 'Đất Remi', zh: '雷米', py: 'Léimǐ', lon: 4.03, lat: 49.26, o: 'belgae', lvl: 2, wall: 1, w: 1.1, r: 32, rg: 'gaul', note: 'Đất bộ Remi trong khối Belgae, quanh đồn lũy Durocortorum (Reims) giữa đồng bằng Champagne.' },
  /* Vùng thấp + Đức */
  { id: 'belgica', vi: 'Đất Menapii', zh: '梅纳皮', py: 'Méinàpí', lon: 3.22, lat: 51.2, o: 'belgae', lvl: 1, wall: 1, w: 1.05, r: 30, rg: 'ducvt', note: 'Đầm lầy, rừng ven biển bắc Gaul (Flanders), đất bộ Menapii và Morini; thi sĩ Virgilius gọi người Morini là "tận cùng loài người".' },
  { id: 'traiectum', vi: 'Châu thổ Rhenus', zh: '莱茵河三角洲', py: 'Láiyīn Hé sānjiǎozhōu', lon: 5.12, lat: 52.09, o: 'neu', lvl: 1, wall: 0, w: 1.1, r: 30, rg: 'ducvt', note: 'Châu thổ sông Rhenus (Rhine) đầy đầm lầy; dân ven biển đắp gò đất (terp) để ở khi nước lên – ranh giới giữa người Celt và German.' },
  { id: 'colonia', vi: 'Đất Eburones', zh: '厄勃隆', py: 'Èbólóng', lon: 6.96, lat: 50.94, o: 'neu', lvl: 1, wall: 1, w: 1.1, r: 32, rg: 'ducvt', note: 'Rừng Arduenna (Ardennes) và tả ngạn sông Rhenus, đất bộ Eburones; năm 54 TCN thủ lĩnh Ambiorix của họ diệt một quân đoàn rưỡi của Caesar.' },
  { id: 'treveri', vi: 'Đất Treveri', zh: '特雷维里', py: 'Tèléiwéilǐ', lon: 6.64, lat: 49.75, o: 'belgae', lvl: 1, wall: 2, spec: 'horse', w: 1.1, r: 32, rg: 'ducvt', note: 'Thung lũng sông Mosella (Moselle) của bộ Treveri – Caesar khen kỵ binh của họ giỏi nhất xứ Gaul.' },
  { id: 'mogont', vi: 'Sông Moenus', zh: '美因河', py: 'Měiyīn Hé', lon: 8.27, lat: 50.0, o: 'neu', lvl: 1, wall: 1, w: 1.1, r: 32, rg: 'ducvt', note: 'Nơi sông Main (Moenus) đổ vào sông Rhenus; Tacitus chép người Helvetii xưa ở giữa rừng Hercynia, sông Rhenus và sông Main trước khi dời về miền núi Alpes.' },
  { id: 'augusta', vi: 'Đất Vindelici', zh: '文德利', py: 'Wéndélì', lon: 10.9, lat: 48.37, o: 'neu', lvl: 2, wall: 2, w: 1.1, r: 32, rg: 'ducvt', note: 'Đất bộ Vindelici giữa sông Danuvius và núi Alpes; gần đó là đồn lũy Manching (thế kỷ 3–1 TCN), một trong những thành Celt lớn nhất, có xưởng rèn sắt, đúc tiền, làm thủy tinh.' },
  { id: 'norica', vi: 'Rừng Hercynia', zh: '赫西尼亚森林', py: 'Hèxīníyà sēnlín', lon: 11.08, lat: 49.45, o: 'neu', lvl: 1, wall: 0, w: 1.2, r: 34, rg: 'ducvt', note: 'Khu rừng mênh mông phủ miền nam nước Đức; Caesar viết đi bộ chín ngày mới hết bề ngang, đi sáu mươi ngày về phía đông vẫn chưa tới đầu rừng.' },
  { id: 'hamburg', vi: 'Hạ Albis', zh: '易北河下游', py: 'Yìběi Hé xiàyóu', lon: 10.0, lat: 53.55, o: 'neu', lvl: 1, wall: 0, w: 1.15, r: 34, rg: 'ducvt', note: 'Hạ lưu sông Albis (Elbe), cái nôi của văn hóa Jastorf (thế kỷ 6–1 TCN) mà giới khảo cổ coi là tổ tiên các bộ German.' },
  { id: 'magdeb', vi: 'Đất Suebi', zh: '苏维汇', py: 'Sūwéihuì', lon: 11.63, lat: 52.13, o: 'suebi', lvl: 1, wall: 1, w: 1.15, r: 34, rg: 'ducvt', note: 'Trung lưu sông Albis, đất các bộ Suebi – theo Tacitus là khối German đông nhất, đàn ông búi tóc thành nút bên thái dương.' },
  { id: 'hanover', vi: 'Sông Visurgis', zh: '威悉河', py: 'Wēixī Hé', lon: 9.73, lat: 52.37, o: 'neu', lvl: 1, wall: 0, w: 1.15, r: 34, rg: 'ducvt', note: 'Lưu vực sông Weser (Visurgis) giữa đồng bằng bắc Đức; về sau là đất người Cherusci của Arminius, người diệt ba quân đoàn La Mã trong rừng Teutoburg (năm 9).' },
  { id: 'brandenb', vi: 'Đất Semnones', zh: '塞姆诺内斯', py: 'Sàimǔnuònèisī', lon: 12.55, lat: 52.41, o: 'suebi', lvl: 1, wall: 0, w: 1.2, r: 36, rg: 'ducvt', note: 'Giữa sông Albis và Viadua (Oder), đất bộ Semnones; Tacitus chép đây là bộ Suebi lâu đời nhất, các bộ họp nhau tế lễ trong rừng thiêng của họ.' },
  { id: 'meissen', vi: 'Thượng Albis', zh: '易北河上游', py: 'Yìběi Hé shàngyóu', lon: 13.47, lat: 51.16, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 32, rg: 'ducvt', note: 'Sông Albis ra khỏi núi Quặng (Erzgebirge) – vùng giáp ranh người Celt phía nam và German phía bắc; núi Quặng giàu thiếc, bạc.' },
  /* Alps – Trung Âu */
  { id: 'helvet', vi: 'Đất Helvetii', zh: '赫尔维蒂', py: 'Hè\'ěrwéidì', lon: 8.54, lat: 47.37, o: 'neu', lvl: 1, wall: 1, w: 1.1, r: 30, rg: 'trungau', note: 'Cao nguyên giữa núi Alpes và núi Jura; di chỉ La Tène bên hồ Neuchâtel cho tên cả nền văn hóa Celt thời đồ sắt (thế kỷ 5–1 TCN).' },
  { id: 'juvavum', vi: 'Noricum', zh: '诺里库姆', py: 'Nuòlǐkùmǔ', lon: 13.04, lat: 47.8, o: 'neu', lvl: 2, wall: 1, spec: 'salt', w: 1.05, r: 30, rg: 'trungau', note: 'Miền núi Alpes phía đông có mỏ muối Hallstatt và Dürrnberg khai từ thời đồ đồng (văn hóa Hallstatt mang tên mỏ này); sắt Noricum về sau nổi tiếng làm gươm cho lính La Mã.' },
  { id: 'vindob', vi: 'Carnuntum', zh: '卡农图姆', py: 'Kǎnóngtúmǔ', lon: 16.37, lat: 48.21, o: 'neu', lvl: 1, wall: 1, w: 1.05, r: 30, rg: 'trungau', note: 'Bến vượt sông Danuvius trên con đường hổ phách nối biển Baltic với biển Adriatic; về sau là trại quân đoàn La Mã và thủ phủ tỉnh Thượng Pannonia.' },
  { id: 'praha', vi: 'Đất Boii', zh: '波伊', py: 'Bōyī', lon: 14.42, lat: 50.08, o: 'neu', lvl: 2, wall: 2, w: 1.15, r: 34, rg: 'trungau', note: 'Bồn địa Bohemia – tên vùng nghĩa là "quê người Boii"; đồn lũy Závist trên đồi phía nam Praha là một trong những thành lũy Celt lớn nhất.' },
  { id: 'nitra', vi: 'Đất Cotini', zh: '科蒂尼', py: 'Kēdìní', lon: 18.09, lat: 48.31, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 34, rg: 'trungau', note: 'Núi rừng Carpathia phía tây (Slovakia) của người Celt Cotini – Tacitus chép họ đào mỏ sắt; núi quanh đây giàu vàng, bạc.' },
  { id: 'aquincum', vi: 'Đất Pannonia', zh: '潘诺尼亚', py: 'Pānnuòníyà', lon: 19.04, lat: 47.5, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 34, rg: 'trungau', note: 'Khúc sông Danuvius quay xuống phía nam giữa đồng bằng Pannonia; người Celt tới định cư từ thế kỷ 4 TCN, về sau dựng đồn lũy trên đồi Gellért (Budapest).' },
  { id: 'sopianae', vi: 'Sông Dravus', zh: '德拉瓦河', py: 'Délāwǎ Hé', lon: 18.23, lat: 46.07, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 32, rg: 'trungau', note: 'Giữa sông Dravus (Drava) và Danuvius, đất các bộ Celt và Pannonii; sông Dravus nối miền núi Alpes với đồng bằng Hungary.' },
  /* Italia + đảo */
  { id: 'roma', vi: 'Roma', zh: '罗马', py: 'Luómǎ', lon: 12.5, lat: 41.9, o: 'lama', lvl: 5, wall: 3, w: 1.0, r: 26, rg: 'italia', note: 'Kinh đô Cộng hòa La Mã trên bảy ngọn đồi bên sông Tiberis, bọc bởi tường Servius dài khoảng 11 km; năm 211 TCN Hannibal kéo quân tới sát cửa thành nhưng không dám đánh.' },
  { id: 'capua', vi: 'Capua', zh: '卡普阿', py: 'Kǎpǔ\'ā', lon: 14.25, lat: 40.85, o: 'lama', lvl: 4, wall: 2, spec: 'granary', w: 1.0, r: 26, rg: 'italia', note: 'Thành giàu nhất xứ Campania, theo Hannibal năm 216 TCN; năm 211 TCN bị La Mã hạ, các nghị viên bị xử tử, ruộng đất thành ruộng công của La Mã.' },
  { id: 'tarentum', vi: 'Tarentum', zh: '塔兰托', py: 'Tǎlántuō', lon: 17.24, lat: 40.47, o: 'lama', lvl: 4, wall: 3, spec: 'market', w: 1.0, r: 26, rg: 'italia', note: 'Thành Hy Lạp lớn nhất miền nam Italia, có cảng kín; năm 209 TCN Fabius Maximus lấy lại từ tay Hannibal nhờ nội ứng, bán 30.000 dân làm nô lệ.' },
  { id: 'rhegium', vi: 'Bruttium', zh: '布鲁提乌姆', py: 'Bùlǔtíwūmǔ', lon: 15.65, lat: 38.1, o: 'cartha', lvl: 2, wall: 2, w: 1.2, r: 30, rg: 'italia', note: 'Mũi Italia, đất người Bruttii theo Carthage; từ 207 TCN là căn cứ cuối cùng của Hannibal (đóng quanh Croton). Riêng thành Rhegium bên eo Messina vẫn giữ cho La Mã.' },
  { id: 'syracusae', vi: 'Syracusae', zh: '叙拉古', py: 'Xùlāgǔ', lon: 15.29, lat: 37.07, o: 'lama', lvl: 4, wall: 3, spec: 'granary', w: 1.0, r: 28, rg: 'italia', note: 'Thành Hy Lạp giàu nhất Sicilia; năm 212 TCN Marcellus hạ thành sau hai năm vây, nhà bác học Archimedes – người chế máy móc giữ thành – bị lính La Mã giết. Sicilia thành vựa lúa của La Mã.' },
  { id: 'panormus', vi: 'Panormus', zh: '帕诺尔穆斯', py: 'Pànuò\'ěrmùsī', lon: 13.36, lat: 38.12, o: 'lama', lvl: 3, wall: 2, w: 1.0, r: 28, rg: 'italia', note: 'Cảng của người Phoenicia ở tây bắc Sicilia (Palermo) – tên Hy Lạp nghĩa là "cảng trọn vẹn"; La Mã chiếm năm 254 TCN trong chiến tranh Punic lần thứ nhất.' },
  { id: 'carales', vi: 'Carales', zh: '卡拉利斯', py: 'Kǎlālìsī', lon: 9.11, lat: 39.22, o: 'lama', lvl: 2, wall: 2, w: 1.05, r: 34, rg: 'italia', note: 'Cảng chính đảo Sardinia, thuộc La Mã từ năm 238 TCN; năm 215 TCN người Sardinia nổi dậy theo Carthage bị dẹp. Đảo có mỏ bạc, chì.' },
  { id: 'balear', vi: 'Baleares', zh: '巴利阿里群岛', py: 'Bālì\'ālǐ Qúndǎo', lon: 2.65, lat: 39.57, o: 'neu', lvl: 2, wall: 1, w: 1.0, r: 30, rg: 'iberia', note: 'Quần đảo của người Talaiot nổi tiếng lính ném đá, đánh thuê cho Carthage; đảo nhỏ Ebusus (Ibiza) là thuộc địa Carthage. Cuối năm 206 TCN dân đảo lớn (Mallorca) ném đá đuổi hạm đội Mago, Mago phải sang trú đông ở đảo Minorca.' },
  { id: 'aleria', vi: 'Aleria', zh: '阿莱里亚', py: 'Āláilǐyà', lon: 9.5, lat: 42.1, o: 'lama', lvl: 2, wall: 1, w: 1.05, r: 32, rg: 'italia', note: 'Thành do người Phocaea dựng (khoảng 565 TCN) ở bờ đông đảo Corsica; La Mã chiếm năm 259 TCN, nhưng dân trong núi chưa chịu khuất phục.' },
  { id: 'arretium', vi: 'Arretium', zh: '阿雷提乌姆', py: 'Āléitíwūmǔ', lon: 11.25, lat: 43.77, o: 'lama', lvl: 3, wall: 2, spec: 'iron', w: 1.0, r: 28, rg: 'italia', note: 'Thành Etrusca nổi tiếng nghề đồng, sắt; năm 205 TCN góp cho hạm đội Scipio 3.000 khiên, 3.000 mũ trụ và hàng vạn giáo lao (Livius). Sắt đảo Elba được nấu ở Populonia gần đó.' },
  { id: 'bononia', vi: 'Felsina', zh: '费尔西纳', py: 'Fèi\'ěrxīnà', lon: 11.34, lat: 44.49, o: 'insubr', lvl: 2, wall: 1, w: 1.05, r: 30, rg: 'italia', note: 'Thành Etrusca cũ ở đồng bằng sông Padus, bị người Boii chiếm từ thế kỷ 4 TCN; năm 189 TCN La Mã lập thuộc địa Bononia (Bologna) ở đây.' },
  { id: 'mediol', vi: 'Mediolanum', zh: '梅迪奥拉努姆', py: 'Méidí\'àolānǔmǔ', lon: 9.19, lat: 45.46, o: 'insubr', lvl: 2, wall: 2, w: 1.05, r: 30, rg: 'italia', note: 'Thành chính của bộ Insubres giữa đồng bằng sông Padus (Po); La Mã chiếm năm 222 TCN nhưng người Insubres lại nổi dậy theo Hannibal.' },
  { id: 'genua', vi: 'Genua', zh: '热那亚', py: 'Rènàyà', lon: 8.93, lat: 44.4, o: 'lama', lvl: 2, wall: 1, w: 1.2, r: 26, rg: 'italia', note: 'Cảng của người Liguria, bạn của La Mã; năm 205 TCN Mago đổ bộ phá thành, hai năm sau La Mã cho dựng lại.' },
  { id: 'aquileia', vi: 'Đất Veneti', zh: '威尼蒂', py: 'Wēinídì', lon: 13.37, lat: 45.77, o: 'neu', lvl: 2, wall: 1, spec: 'horse', w: 1.1, r: 30, rg: 'italia', note: 'Đất người Veneti ở đầu biển Adriatic, nổi tiếng nuôi ngựa đua (Strabon), đồng minh lâu năm của La Mã; thành Aquileia do La Mã lập năm 181 TCN, đầu nam con đường hổ phách.' },
  { id: 'taurini', vi: 'Đất Taurini', zh: '陶里尼', py: 'Táolǐní', lon: 7.69, lat: 45.07, o: 'neu', lvl: 1, wall: 1, spec: 'pass', w: 1.05, r: 30, rg: 'italia', note: 'Chân núi Alpes phía tây, đất bộ Taurini; năm 218 TCN Hannibal vượt núi xuống đây, hạ thành chính của họ trong ba ngày.' },
  { id: 'ancona', vi: 'Ancona', zh: '安科纳', py: 'Ānkēnà', lon: 13.5, lat: 43.6, o: 'lama', lvl: 2, wall: 2, spec: 'market', w: 1.2, r: 26, rg: 'italia', note: 'Cảng do người Hy Lạp từ Syracusae lập khoảng năm 387 TCN trên mỏm đất hình khuỷu tay (tiếng Hy Lạp ankon), cảng tốt nhất bờ Adriatic của Italia.' },
  /* Hy Lạp – Balkan – Aegean */
  { id: 'athenai', vi: 'Athenai', zh: '雅典', py: 'Yǎdiǎn', lon: 23.73, lat: 37.98, o: 'athen', lvl: 4, wall: 2, spec: 'school', w: 1.3, r: 26, rg: 'hylap', note: 'Thành của Socrates, Platon, Aristoteles; năm 206 TCN đã mất uy thế xưa nhưng vẫn là trung tâm triết học (Học viện, Lykeion, Stoa). Mỏ bạc Laurion gần đó từng nuôi hạm đội Athens.' },
  { id: 'korinthos', vi: 'Korinthos', zh: '科林斯', py: 'Kēlínsī', lon: 22.93, lat: 37.94, o: 'achaea', lvl: 4, wall: 3, spec: 'market', w: 1.2, r: 24, rg: 'hylap', note: 'Thành giàu có giữ eo đất Isthmos; đồn Acrocorinth trên núi – một trong "ba xiềng xích của Hy Lạp" – đang có quân Macedonia đóng giữ. Năm 146 TCN La Mã san phẳng thành.' },
  { id: 'sparta', vi: 'Sparta', zh: '斯巴达', py: 'Sībādá', lon: 22.43, lat: 37.07, o: 'sparta', lvl: 3, wall: 2, w: 1.2, r: 26, rg: 'hylap', note: 'Thành của các chiến binh Laconia bên sông Eurotas, xưa tự hào không cần tường; bạo chúa Nabis (từ 207 TCN) giải phóng nô lệ helot, chia ruộng cho dân nghèo và dựng tường thành.' },
  { id: 'larissa', vi: 'Larissa', zh: '拉里萨', py: 'Lālǐsà', lon: 22.42, lat: 39.64, o: 'maced', lvl: 3, wall: 2, spec: 'horse', w: 1.2, r: 28, rg: 'hylap', note: 'Thành chính đồng bằng Thessalia, xứ nuôi ngựa tốt nhất Hy Lạp; Thessalia thuộc Macedonia, cảng Demetrias gần đó là một trong "ba xiềng xích của Hy Lạp".' },
  { id: 'pella', vi: 'Pella', zh: '佩拉', py: 'Pèilā', lon: 22.52, lat: 40.76, o: 'maced', lvl: 4, wall: 2, w: 1.05, r: 28, rg: 'hylap', note: 'Kinh đô Macedonia, nơi Alexander Đại đế ra đời (356 TCN); nhà cửa lát sàn khảm đá cuội hình săn sư tử. Rừng Macedonia cung cấp gỗ đóng thuyền cho cả Hy Lạp.' },
  { id: 'ambracia', vi: 'Ambrakia', zh: '安布拉基亚', py: 'Ānbùlājīyà', lon: 21.0, lat: 39.16, o: 'aetolia', lvl: 3, wall: 3, w: 1.1, r: 28, rg: 'hylap', note: 'Kinh đô cũ của vua Pyrrhos xứ Epirus, nay thuộc liên minh Aetolia; xứ Aetolia của lính đánh thuê, cướp biển ở ngay phía đông nam, họp hội ở đền Thermon. Phía bắc là liên minh Epirus nhỏ.' },
  { id: 'knossos', vi: 'Knossos', zh: '克诺索斯', py: 'Kènuòsuǒsī', lon: 25.16, lat: 35.3, o: 'neu', lvl: 2, wall: 1, w: 1.05, r: 32, rg: 'hylap', note: 'Thành cổ nhất đảo Crete, nơi có cung điện Minos huyền thoại; các thành Crete đánh nhau liên miên, nổi tiếng cung thủ đánh thuê và cướp biển.' },
  { id: 'rhodos', vi: 'Rhodos', zh: '罗得岛', py: 'Luódé Dǎo', lon: 28.22, lat: 36.44, o: 'rhodos', lvl: 4, wall: 3, spec: 'market', w: 1.05, r: 26, rg: 'hylap', note: 'Đảo buôn bán giàu nhất biển Aegean; tượng thần Mặt Trời khổng lồ (Colossus) ở cảng – một trong bảy kỳ quan – đã đổ vì động đất năm 226 TCN và nằm nguyên đó.' },
  { id: 'byzantion', vi: 'Byzantion', zh: '拜占庭', py: 'Bàizhàntíng', lon: 28.98, lat: 41.01, o: 'byzan', lvl: 3, wall: 3, spec: 'market', w: 1.2, r: 24, rg: 'hylap', note: 'Thành giữ eo Bosporos, đánh thuế thuyền lúa từ Biển Đen; năm 220 TCN Rhodes gây chiến buộc thành bỏ thuế qua eo. Về sau là Constantinopolis.' },
  { id: 'adrian', vi: 'Uskudama', zh: '乌斯库达马', py: 'Wūsīkùdámǎ', lon: 26.56, lat: 41.68, o: 'odrys', lvl: 2, wall: 1, w: 1.1, r: 30, rg: 'hylap', note: 'Thị trấn Thrace nơi sông Hebros (Maritsa) gặp sông Tonzos, đất người Odrysae; hoàng đế Hadrianus dựng lại thành Hadrianopolis (Edirne) năm 125.' },
  { id: 'philippop', vi: 'Philippopolis', zh: '菲利波波利斯', py: 'Fēilìbōbōlìsī', lon: 24.75, lat: 42.15, o: 'odrys', lvl: 2, wall: 2, w: 1.1, r: 30, rg: 'hylap', note: 'Thành Thrace Pulpudeva trên ba ngọn đồi bên sông Hebros, bị Philippos II nhà Macedonia chiếm và đổi tên năm 342 TCN, nay về tay người Thrace; "thung lũng các vua Thrace" (Kazanlak) với lăng mộ vẽ tranh ở gần đó.' },
  { id: 'serdica', vi: 'Đất Serdi', zh: '塞尔迪', py: 'Sài\'ěrdí', lon: 23.32, lat: 42.7, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 30, rg: 'hylap', note: 'Lòng chảo dưới núi Vitosha, đất bộ Serdi (người Thrace pha Celt); về sau là thành Serdica, nay là Sofia.' },
  { id: 'naissus', vi: 'Đất Dardani', zh: '达尔达尼', py: 'Dá\'ěrdání', lon: 21.9, lat: 43.32, o: 'neu', lvl: 1, wall: 2, w: 1.15, r: 34, rg: 'hylap', note: 'Thung lũng sông Morava và cao nguyên Kosovo, đất người Dardani – láng giềng hay cướp phá Macedonia; năm 200 TCN thủ lĩnh Bato của họ theo La Mã đánh Philippos V.' },
  { id: 'scodra', vi: 'Scodra', zh: '斯科德拉', py: 'Sīkēdélā', lon: 19.51, lat: 42.07, o: 'illyr', lvl: 3, wall: 3, w: 1.1, r: 28, rg: 'hylap', note: 'Kinh đô vương quốc Illyria bên hồ Scodra; vua Genthios thua La Mã ở đây năm 168 TCN chỉ sau 30 ngày chiến tranh.' },
  { id: 'dyrrach', vi: 'Epidamnos', zh: '埃皮达姆诺斯', py: 'Āipídámǔnuòsī', lon: 19.45, lat: 41.32, o: 'lama', lvl: 3, wall: 2, spec: 'market', w: 1.2, r: 26, rg: 'hylap', note: 'Thành Hy Lạp do Corcyra và Corinth lập (627 TCN), người La Mã gọi là Dyrrachium; từ 229 TCN cùng Apollonia đặt dưới sự che chở của La Mã – đầu cầu của La Mã bên kia biển Adriatic.' },
  { id: 'salona', vi: 'Salona', zh: '萨洛纳', py: 'Sàluònà', lon: 16.48, lat: 43.53, o: 'illyr', lvl: 2, wall: 1, w: 1.05, r: 30, rg: 'hylap', note: 'Bến cảng của người Illyria – Delmatae trên bờ Dalmatia, buôn bán với thành Hy Lạp Issa ngoài đảo; về sau là thủ phủ tỉnh Dalmatia, quê hoàng đế Diocletianus.' },
  { id: 'singid', vi: 'Singidunum', zh: '辛吉杜努姆', py: 'Xīnjídùnǔmǔ', lon: 20.46, lat: 44.82, o: 'neu', lvl: 2, wall: 2, w: 1.1, r: 30, rg: 'hylap', note: 'Đồn lũy của người Celt Scordisci ở ngã ba sông Savus (Sava) và Danuvius (Beograd); họ là hậu duệ đạo quân Gaul tràn vào Hy Lạp năm 279 TCN.' },
  { id: 'sarmizeg', vi: 'Đất Daci', zh: '达契', py: 'Dáqì', lon: 23.31, lat: 45.62, o: 'getae', lvl: 2, wall: 3, w: 1.2, r: 36, rg: 'hylap', note: 'Núi Orăștie giữa cao nguyên Transilvania, giàu vàng và muối; người Daci dựng các đồn đá trên núi, thế kỷ 1 TCN đặt kinh đô Sarmizegetusa ở đây.' },
  { id: 'tomis', vi: 'Tomis', zh: '托米斯', py: 'Tuōmǐsī', lon: 28.63, lat: 44.17, o: 'neu', lvl: 2, wall: 2, spec: 'market', w: 1.05, r: 28, rg: 'hylap', note: 'Thành Hy Lạp do người Miletos lập bên bờ tây Biển Đen; khoảng năm 260 TCN Byzantion đánh nhau với Callatis để tranh chợ ở đây. Thi sĩ Ovidius bị đày tới đây năm 8.' },
  { id: 'durostor', vi: 'Đất Getae', zh: '盖塔', py: 'Gàitǎ', lon: 27.26, lat: 44.12, o: 'getae', lvl: 1, wall: 1, w: 1.15, r: 32, rg: 'hylap', note: 'Đồng bằng hạ lưu sông Danuvius của người Getae – Herodotos gọi là "dũng cảm và công chính nhất trong người Thrace"; khoảng năm 292 TCN vua Getae Dromichaites bắt sống vua Lysimachos.' },
  /* Biển Đen phía bắc */
  { id: 'moldav', vi: 'Đất Bastarnae', zh: '巴斯塔奈', py: 'Bāsītǎnài', lon: 26.25, lat: 47.65, o: 'bastarn', lvl: 1, wall: 1, w: 1.15, r: 34, rg: 'dongau', note: 'Đồi núi Moldavia, nơi người Bastarnae từ phương bắc tới định cư cuối thế kỷ 3 TCN (văn hóa Poienești – Lukashevka).' },
  { id: 'halych', vi: 'Thượng Tyras', zh: '德涅斯特河上游', py: 'Dènièsītè Hé shàngyóu', lon: 24.03, lat: 49.84, o: 'bastarn', lvl: 1, wall: 0, w: 1.2, r: 36, rg: 'dongau', note: 'Thượng lưu sông Tyras (Dniester) dưới chân núi Carpathia; làng nông dân thời đồ sắt dọc sông, người Bastarnae lan tới đây.' },
  { id: 'olbia', vi: 'Olbia', zh: '奥尔比亚', py: 'Ào\'ěrbǐyà', lon: 31.9, lat: 46.69, o: 'neu', lvl: 3, wall: 2, spec: 'market', w: 1.05, r: 30, rg: 'dongau', note: 'Thành Hy Lạp của người Miletos ở cửa sông Hypanis (Bug), buôn lúa và cá; bia Protogenes (cuối thế kỷ 3 TCN) kể thành phải dâng quà cho vua Saitaphernes và lo sợ người Galatae, Sciri kéo tới.' },
  { id: 'chersones', vi: 'Taurike', zh: '陶里卡', py: 'Táolǐkǎ', lon: 33.5, lat: 44.6, o: 'scyth', lvl: 2, wall: 2, spec: 'horse', w: 1.05, r: 30, rg: 'dongau', note: 'Bán đảo Crimea – người Hy Lạp gọi là Chersonesos Taurike. Vua Scythia đóng đô ở Neapolis (gần Simferopol); mũi tây nam là thành bang Hy Lạp Chersonesos tự trị, xây tường chống người Scythia.' },
  { id: 'pantikap', vi: 'Pantikapaion', zh: '潘提卡彭', py: 'Pāntíkǎpéng', lon: 36.47, lat: 45.35, o: 'bospor', lvl: 3, wall: 2, spec: 'granary', w: 1.0, r: 28, rg: 'dongau', note: 'Kinh đô vương quốc Bosporos bên eo Kerch; lúa mì Bosporos nuôi Athens hàng trăm năm. Năm 63 TCN Mithridates VI xứ Pontus tự vẫn ở đây.' },
  { id: 'tanais', vi: 'Tanais', zh: '塔奈斯', py: 'Tǎnàisī', lon: 39.25, lat: 47.27, o: 'bospor', lvl: 2, wall: 2, spec: 'market', w: 1.1, r: 34, rg: 'dongau', note: 'Chợ của người Bosporos ở cửa sông Tanais (Don), dựng thế kỷ 3 TCN; lái buôn Hy Lạp đổi rượu, vải lấy nô lệ, da thú, cá của dân du mục. Người Hy Lạp coi sông Tanais là ranh giới châu Âu – châu Á.' },
  { id: 'kyiv', vi: 'Trung Borysthenes', zh: '第聂伯河中游', py: 'Dìnièbó Hé zhōngyóu', lon: 30.52, lat: 50.45, o: 'neu', lvl: 1, wall: 1, w: 1.2, r: 38, rg: 'dongau', note: 'Trung lưu sông Borysthenes (Dnieper), vùng rừng – thảo nguyên; khoảng năm 200 TCN nảy ra văn hóa Zarubintsy với làng trên đồi ven sông, có thuyết cho là tổ tiên người Slav.' },
  { id: 'chernig', vi: 'Sông Desna', zh: '杰斯纳河', py: 'Jiésīnà Hé', lon: 31.3, lat: 51.5, o: 'neu', lvl: 1, wall: 0, w: 1.25, r: 40, rg: 'dongau', note: 'Lưu vực sông Desna giữa rừng, đất của các bộ lạc săn bắn, trồng kê thời đồ sắt.' },
  { id: 'poltava', vi: 'Sông Vorskla', zh: '沃尔斯克拉河', py: 'Wò\'ěrsīkèlā Hé', lon: 34.55, lat: 49.59, o: 'neu', lvl: 1, wall: 1, w: 1.2, r: 38, rg: 'dongau', note: 'Thảo nguyên rừng bên sông Vorskla; đồn lũy Bilsk với vòng tường đất dài hơn 30 km – có thuyết cho là thành Gelonos của Herodotos – đã bỏ hoang từ thế kỷ 3 TCN.' },
  /* Ba Lan – Baltic – Scandinavia */
  { id: 'krakow', vi: 'Thượng Vistula', zh: '维斯瓦河上游', py: 'Wéisīwǎ Hé shàngyóu', lon: 19.94, lat: 50.06, o: 'neu', lvl: 1, wall: 1, w: 1.15, r: 34, rg: 'bacau', note: 'Thượng lưu sông Vistula, có làng thợ của người Celt; mỏ muối Wieliczka gần đó được nấu muối từ thời đồ đá mới.' },
  { id: 'gniezno', vi: 'Đất Lugii', zh: '卢吉', py: 'Lújí', lon: 17.6, lat: 52.53, o: 'neu', lvl: 1, wall: 0, w: 1.2, r: 36, rg: 'bacau', note: 'Đồng bằng sông Warta; khoảng năm 200 TCN nảy ra văn hóa Przeworsk – người La Mã về sau gọi các bộ ở đây là liên minh Lugii.' },
  { id: 'plock', vi: 'Trung Vistula', zh: '维斯瓦河中游', py: 'Wéisīwǎ Hé zhōngyóu', lon: 21.0, lat: 52.23, o: 'neu', lvl: 1, wall: 0, w: 1.2, r: 36, rg: 'bacau', note: 'Trung lưu sông Vistula, rừng và đầm lầy Mazovia; làng nông dân thời đồ sắt nấu sắt từ quặng đầm lầy.' },
  { id: 'gdansk', vi: 'Cửa Vistula', zh: '维斯瓦河口', py: 'Wéisīwǎ hékǒu', lon: 18.65, lat: 54.35, o: 'neu', lvl: 1, wall: 0, w: 1.1, r: 34, rg: 'bacau', note: 'Cửa sông Vistula đổ ra biển Baltic, đầu bắc con đường hổ phách; văn hóa Oksywie nảy ra ở bờ biển này khoảng thế kỷ 2 TCN.' },
  { id: 'prussia', vi: 'Bờ Hổ phách', zh: '琥珀海岸', py: 'Hǔpò hǎi\'àn', lon: 20.5, lat: 54.71, o: 'neu', lvl: 1, wall: 0, w: 1.15, r: 34, rg: 'bacau', note: 'Bán đảo Sambia, nơi nhiều hổ phách nhất thế giới; Tacitus chép người Aestii ở đây vớt hổ phách mà không biết quý, bán cho lái buôn La Mã rồi ngạc nhiên vì được trả giá cao.' },
  { id: 'vilnius', vi: 'Đất Balt', zh: '波罗的', py: 'Bōluódì', lon: 25.28, lat: 54.69, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 42, rg: 'bacau', note: 'Rừng và hồ giữa lưu vực sông Neris, Nemunas, đất tổ tiên người Litva; người Balt ở trong đồn lũy gỗ trên đồi, làm gốm in hoa văn sọc.' },
  { id: 'riga', vi: 'Sông Daugava', zh: '道加瓦河', py: 'Dàojiāwǎ Hé', lon: 24.1, lat: 56.95, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 42, rg: 'bacau', note: 'Cửa sông Daugava (Düna) đổ vào vịnh Riga – đường thủy từ biển Baltic vào sâu đất Nga; đất của các bộ Balt và Finn.' },
  { id: 'reval', vi: 'Rừng Finn', zh: '芬人森林', py: 'Fēnrén sēnlín', lon: 24.75, lat: 59.44, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 42, rg: 'bacau', note: 'Bờ nam vịnh Phần Lan (Estonia), đất các bộ Finn; Tacitus chép người Fenni sống rất nghèo, săn bắn bằng mũi tên đầu xương.' },
  { id: 'kobenh', vi: 'Đảo Sjælland', zh: '西兰岛', py: 'Xīlán Dǎo', lon: 12.57, lat: 55.68, o: 'neu', lvl: 1, wall: 0, w: 1.05, r: 30, rg: 'bacau', note: 'Đảo lớn nhất Đan Mạch; ở đảo Als gần đó tìm được thuyền chiến Hjortspring (khoảng 350 TCN) – thuyền ván cổ nhất Bắc Âu, chở được hơn hai chục chiến binh.' },
  { id: 'jylland', vi: 'Đất Cimbri', zh: '辛布里', py: 'Xīnbùlǐ', lon: 10.2, lat: 56.15, o: 'neu', lvl: 1, wall: 0, w: 1.15, r: 32, rg: 'bacau', note: 'Bán đảo Jylland, người La Mã gọi là "bán đảo Cimbri"; năm 113–101 TCN người Cimbri, Teuton từ đây kéo xuống đánh bại nhiều đạo quân La Mã. Vạc bạc Gundestrup được tìm thấy ở đây.' },
  { id: 'lund', vi: 'Scania', zh: '斯堪尼亚', py: 'Sīkānníyà', lon: 13.19, lat: 55.7, o: 'neu', lvl: 1, wall: 0, w: 1.1, r: 32, rg: 'bacau', note: 'Mũi nam bán đảo Scandinavia, đồng bằng màu mỡ bên eo Øresund, có nhiều bãi khắc đá thời đồ đồng.' },
  { id: 'gotaland', vi: 'Đất Gautar', zh: '高特', py: 'Gāotè', lon: 13.5, lat: 58.4, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 45, rg: 'bacau', note: 'Giữa hai hồ lớn Vänern và Vättern, đất tổ tiên người Gautar (Ptolemaios chép là Goutai); bờ đá Tanum phía tây có hàng nghìn hình khắc thuyền, người, thú thời đồ đồng.' },
  { id: 'uppsala', vi: 'Đất Svear', zh: '斯韦尔', py: 'Sīwéi\'ěr', lon: 17.64, lat: 59.86, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 45, rg: 'bacau', note: 'Vùng hồ Mälaren, đất tổ tiên người Svear – Tacitus gọi là Suiones, "mạnh về thuyền, có cả người lẫn vũ khí".' },
  { id: 'oslo', vi: 'Vịnh Oslo', zh: '奥斯陆峡湾', py: 'Àosīlù xiáwān', lon: 10.75, lat: 59.91, o: 'neu', lvl: 1, wall: 0, w: 1.25, r: 40, rg: 'bacau', note: 'Vịnh hẹp dài ở nam Na Uy, quanh là đồng ruộng và rừng thông; dân làm nông, chăn nuôi, nấu sắt từ quặng đầm lầy.' },
  { id: 'nidaros', vi: 'Trøndelag', zh: '特伦德拉格', py: 'Tèlúndélāgé', lon: 10.4, lat: 63.43, o: 'neu', lvl: 1, wall: 0, w: 1.5, r: 50, rg: 'bacau', note: 'Vùng vịnh Trondheim giữa Na Uy; có thuyết cho rằng Thule – miền cực bắc mà Pytheas người Massalia tới khoảng năm 320 TCN, nơi mặt trời mùa hạ không lặn – là bờ biển Na Uy.' },
  { id: 'bergen', vi: 'Bờ Fjord', zh: '峡湾海岸', py: 'Xiáwān hǎi\'àn', lon: 5.32, lat: 60.39, o: 'neu', lvl: 1, wall: 0, w: 1.4, r: 50, rg: 'bacau', note: 'Bờ biển tây Na Uy đầy vịnh hẹp (fjord) và vách núi dựng đứng; dân sống bằng đánh cá, chăn dê cừu trên dải đất hẹp ven nước.' },
  { id: 'turku', vi: 'Bờ Phần Lan', zh: '芬兰海岸', py: 'Fēnlán hǎi\'àn', lon: 22.27, lat: 60.45, o: 'neu', lvl: 1, wall: 0, w: 1.4, r: 55, rg: 'bacau', note: 'Bờ tây nam Phần Lan và quần đảo, đất người Finn săn hải cẩu, đánh cá, trồng lúa mạch trên nương đốt rừng.' },
  /* Nga */
  { id: 'novgor', vi: 'Hồ Ilmen', zh: '伊尔门湖', py: 'Yī\'ěrmén Hú', lon: 31.27, lat: 58.52, o: 'neu', lvl: 1, wall: 0, w: 1.35, r: 45, rg: 'nga', note: 'Quanh hồ Ilmen và sông Volkhov, rừng đầm lầy của các bộ Finn; người Slav tới lập thành Novgorod mãi tới thế kỷ 9.' },
  { id: 'neva', vi: 'Cửa Neva', zh: '涅瓦河口', py: 'Nièwǎ hékǒu', lon: 30.32, lat: 59.94, o: 'neu', lvl: 1, wall: 0, w: 1.35, r: 45, rg: 'nga', note: 'Cửa sông Neva nối hồ Ladoga với vịnh Phần Lan, toàn đầm lầy và rừng thưa; đất của người Finn săn bắn, đánh cá.' },
  { id: 'pskov', vi: 'Hồ Peipus', zh: '楚德湖', py: 'Chǔdé Hú', lon: 28.33, lat: 57.82, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 40, rg: 'nga', note: 'Hồ lớn giữa đất Finn và Balt; dân quanh hồ ở trong đồn gỗ nhỏ trên gò, đánh cá và nuôi gia súc.' },
  { id: 'polotsk', vi: 'Sông Dvina', zh: '西德维纳河', py: 'Xī Déwéinà Hé', lon: 28.8, lat: 55.5, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 40, rg: 'nga', note: 'Thượng lưu sông Tây Dvina (Daugava), đất người Balt thuộc văn hóa Dnieper – Dvina, sống trong đồn đất trên đồi ven sông.' },
  { id: 'smolensk', vi: 'Thượng Borysthenes', zh: '第聂伯河上游', py: 'Dìnièbó Hé shàngyóu', lon: 32.05, lat: 54.78, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 40, rg: 'nga', note: 'Sông Dnieper (Borysthenes) bắt nguồn giữa rừng, gần đầu nguồn sông Dvina và Volga – về sau là chỗ kéo thuyền qua đất liền; đất người Balt văn hóa Dnieper – Dvina.' },
  { id: 'tver', vi: 'Thượng Volga', zh: '伏尔加河上游', py: 'Fú\'ěrjiā Hé shàngyóu', lon: 35.9, lat: 56.86, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 42, rg: 'nga', note: 'Thượng lưu sông Volga (Ptolemaios gọi là sông Rha) giữa rừng thông, đất của người Finn văn hóa Dyakovo.' },
  { id: 'moskva', vi: 'Rừng Dyakovo', zh: '季亚科沃', py: 'Jìyàkēwò', lon: 37.62, lat: 55.75, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 42, rg: 'nga', note: 'Lưu vực sông Moskva; làng Dyakovo (nay trong Moskva) cho tên văn hóa Dyakovo của các bộ Finn ở trong đồn gỗ trên đồi, nuôi ngựa, lợn, rèn sắt.' },
  { id: 'rostov', vi: 'Hồ Nero', zh: '涅罗湖', py: 'Nièluó Hú', lon: 39.4, lat: 57.19, o: 'neu', lvl: 1, wall: 0, w: 1.35, r: 44, rg: 'nga', note: 'Vùng hồ Nero và thượng Volga, đất các bộ Finn (về sau là người Merya); rừng nhiều thú lông quý.' },
  { id: 'vladimir', vi: 'Sông Klyazma', zh: '克利亚济马河', py: 'Kèlìyàjìmǎ Hé', lon: 40.4, lat: 56.13, o: 'neu', lvl: 1, wall: 0, w: 1.3, r: 42, rg: 'nga', note: 'Rừng hỗn giao bên sông Klyazma, đất người Finn văn hóa Dyakovo; đất bùn đen ven sông về sau thành vựa lúa của xứ Vladimir – Suzdal.' },
  { id: 'ryazan', vi: 'Đất Gorodets', zh: '戈罗杰茨', py: 'Gēluójiécí', lon: 39.74, lat: 54.63, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 42, rg: 'nga', note: 'Trung lưu sông Oka; văn hóa Gorodets của tổ tiên người Mordva – đồn đất trên mỏm đồi, gốm in vết vải.' },
  { id: 'nizhny', vi: 'Ngã ba Oka – Volga', zh: '奥卡河口', py: 'Àokǎ hékǒu', lon: 44.0, lat: 56.33, o: 'neu', lvl: 1, wall: 0, w: 1.35, r: 45, rg: 'nga', note: 'Nơi sông Oka đổ vào sông Volga, giữa rừng của các bộ Finn vùng Volga (tổ tiên người Mari, Mordva).' },
  { id: 'bolghar', vi: 'Ngã ba Kama', zh: '卡马河口', py: 'Kǎmǎ hékǒu', lon: 49.12, lat: 55.79, o: 'neu', lvl: 1, wall: 1, w: 1.4, r: 55, rg: 'nga', note: 'Nơi sông Kama đổ vào Volga; văn hóa Ananyino nổi tiếng đồ đồng hình thú vừa nhường chỗ cho văn hóa Pyanobor (từ thế kỷ 3 TCN). Về sau là thành Bolghar của người Bulgar Volga.' },
  { id: 'kursk', vi: 'Sông Seym', zh: '谢伊姆河', py: 'Xièyīmǔ Hé', lon: 36.19, lat: 51.73, o: 'neu', lvl: 1, wall: 1, w: 1.25, r: 40, rg: 'nga', note: 'Thảo nguyên rừng bên sông Seym, nhiều đồn lũy đất từ thời Scythia; dân trồng kê, lúa mạch, nuôi gia súc.' },
  { id: 'voronezh', vi: 'Thượng Tanais', zh: '顿河上游', py: 'Dùn Hé shàngyóu', lon: 39.2, lat: 51.67, o: 'neu', lvl: 1, wall: 1, w: 1.3, r: 42, rg: 'nga', note: 'Thượng lưu sông Tanais (Don); thảo nguyên rừng nơi đồn lũy của dân định cư giáp với bãi chăn của người du mục Sarmatia.' },
  { id: 'saratov', vi: 'Thảo nguyên Volga', zh: '伏尔加草原', py: 'Fú\'ěrjiā cǎoyuán', lon: 46.0, lat: 51.53, o: 'yemthai', lvl: 1, wall: 0, spec: 'horse', w: 1.4, r: 55, rg: 'nga', note: 'Thảo nguyên hai bờ hạ Volga, quê người Sarmatia (văn hóa Prokhorovka, thế kỷ 4–2 TCN); Herodotos chép đàn bà Sauromatae cũng cưỡi ngựa bắn cung, ra trận.' },
  { id: 'astrakh', vi: 'Cửa sông Rha', zh: '伏尔加河口', py: 'Fú\'ěrjiā hékǒu', lon: 47.9, lat: 46.35, o: 'yemthai', lvl: 1, wall: 0, w: 1.4, r: 55, rg: 'nga', note: 'Châu thổ sông Volga (Ptolemaios gọi là Rha) đổ vào biển Caspi với hàng trăm nhánh sông đầy cá tầm; đồng cỏ mùa đông của người Sarmatia, gần đó có hồ muối Baskunchak.' },
  { id: 'vologda', vi: 'Rừng Sukhona', zh: '苏霍纳河', py: 'Sūhuònà Hé', lon: 39.9, lat: 59.22, o: 'neu', lvl: 1, wall: 0, w: 1.6, r: 70, rg: 'nga', note: 'Rừng taiga bên sông Sukhona, đất thưa thớt của các bộ Finn săn thú lông và đánh cá.' },
  { id: 'arkhang', vi: 'Bờ Biển Trắng', zh: '白海海岸', py: 'Báihǎi hǎi\'àn', lon: 40.54, lat: 64.54, o: 'neu', lvl: 1, wall: 0, w: 1.6, r: 70, rg: 'nga', note: 'Cửa sông Dvina Bắc đổ ra Biển Trắng, sát vòng cực; dân săn hải cẩu, tuần lộc, đánh cá hồi. Bãi khắc đá ven Biển Trắng có hình người trượt tuyết, săn cá voi.' },
  { id: 'perm', vi: 'Thượng Kama', zh: '卡马河上游', py: 'Kǎmǎ Hé shàngyóu', lon: 56.25, lat: 58.01, o: 'neu', lvl: 1, wall: 1, w: 1.6, r: 70, rg: 'nga', note: 'Thượng lưu sông Kama dưới chân núi Ural, đất tổ tiên người Komi, Udmurt (văn hóa Ananyino – Pyanobor), đúc đồng hình thú; Ural giàu muối, đồng.' },
  /* Bắc Phi – Ai Cập */
  { id: 'tingis', vi: 'Tingis', zh: '廷吉斯', py: 'Tíngjísī', lon: -5.8, lat: 35.77, o: 'maure', lvl: 2, wall: 1, spec: 'market', w: 1.15, r: 34, rg: 'bacphi', note: 'Cảng của người Mauri bên eo biển "Cột trụ Herakles" (Gibraltar), buôn bán lâu đời với người Phoenicia; truyền thuyết nói gã khổng lồ Antaios được chôn ở đây.' },
  { id: 'volubilis', vi: 'Volubilis', zh: '沃吕比利斯', py: 'Wòlǚbǐlìsī', lon: -5.55, lat: 34.07, o: 'maure', lvl: 2, wall: 1, w: 1.4, r: 55, rg: 'bacphi', note: 'Đồng bằng phì nhiêu dưới chân núi Zerhoun của người Mauri, có dân ở từ thế kỷ 3 TCN (bia chữ Punic); về sau là thành La Mã lớn nhất xứ Mauretania Tingitana.' },
  { id: 'marrak', vi: 'Đất Gaetuli', zh: '盖图里', py: 'Gàitúlǐ', lon: -7.99, lat: 31.63, o: 'neu', lvl: 1, wall: 0, w: 1.5, r: 60, rg: 'bacphi', note: 'Đồng bằng và núi Atlas phía nam Mauretania, đất các bộ du mục Gaetuli chăn ngựa, cừu ở rìa sa mạc Sahara; thành Marrakesh mãi tới năm 1070 mới được dựng.' },
  { id: 'iol', vi: 'Iol', zh: '约尔', py: 'Yuē\'ěr', lon: 2.19, lat: 36.6, o: 'masaes', lvl: 2, wall: 2, spec: 'horse', w: 1.4, r: 55, rg: 'bacphi', note: 'Bến buôn của người Carthage trên đất Masaesyli (miền tây Numidia); kinh đô của vua Syphax là Siga ở phía tây, gần cửa sông Tafna. Năm 25 TCN vua Juba II đổi tên thành Caesarea.' },
  { id: 'cirta', vi: 'Cirta', zh: '锡尔塔', py: 'Xī\'ěrtǎ', lon: 6.61, lat: 36.36, o: 'massyli', lvl: 3, wall: 3, spec: 'horse', w: 1.2, r: 40, rg: 'bacphi', note: 'Thành trên mỏm đá bị hẻm sông Ampsaga bọc ba mặt, hiểm nhất Numidia; đất người Massyli trải từ vùng này về phía đông tới giáp Carthage. Năm 203 TCN Syphax đang đóng đô ở đây thì bị bắt, từ đó Masinissa lấy làm kinh đô.' },
  { id: 'carthago', vi: 'Carthago', zh: '迦太基', py: 'Jiātàijī', lon: 10.32, lat: 36.85, o: 'cartha', lvl: 5, wall: 3, spec: 'market', w: 1.15, r: 34, rg: 'bacphi', note: 'Thành của người Phoenicia từ Tyros (tương truyền lập năm 814 TCN), có cảng quân sự hình tròn chứa hơn 200 chiến thuyền, phía đất liền có tường ba lớp; năm 146 TCN bị La Mã san phẳng sau ba năm vây.' },
  { id: 'leptis', vi: 'Leptis Magna', zh: '大莱普提斯', py: 'Dà Láipǔtísī', lon: 14.29, lat: 32.64, o: 'cartha', lvl: 3, wall: 2, spec: 'market', w: 1.5, r: 70, rg: 'bacphi', note: 'Thành của người Phoenicia ở xứ Emporia (Tripolitania) giàu ô liu; Livius chép mỗi ngày Leptis nộp cho Carthage một talent bạc. Về sau là quê hoàng đế Septimius Severus.' },
  { id: 'cyrene', vi: 'Kyrene', zh: '昔兰尼', py: 'Xīlánní', lon: 21.86, lat: 32.82, o: 'aicap', lvl: 3, wall: 2, spec: 'horse', w: 1.5, r: 70, rg: 'bacphi', note: 'Thành Hy Lạp trên cao nguyên xanh ven biển Libya, quê nhà bác học Eratosthenes; giàu ngựa và cây silphion – cỏ thuốc quý in cả lên đồng tiền, nay đã tuyệt chủng. Thuộc nhà Ptolemaios.' },
  { id: 'alexand', vi: 'Alexandreia', zh: '亚历山大港', py: 'Yàlìshāndà Gǎng', lon: 29.92, lat: 31.2, o: 'aicap', lvl: 5, wall: 3, spec: 'school', w: 1.1, r: 30, rg: 'bacphi', note: 'Kinh đô nhà Ptolemaios do Alexander dựng năm 331 TCN; có hải đăng Pharos – một trong bảy kỳ quan – và Thư viện, Viện Bảo tàng (Mouseion), nơi các học giả lớn nhất thời ấy làm việc.' },
  { id: 'memphis', vi: 'Memphis', zh: '孟菲斯', py: 'Mèngfēisī', lon: 31.25, lat: 29.85, o: 'aicap', lvl: 4, wall: 2, spec: 'granary', w: 1.3, r: 40, rg: 'bacphi', note: 'Kinh đô cổ của Ai Cập ở đầu châu thổ sông Nile, cạnh các kim tự tháp; vua nhà Ptolemaios làm lễ đăng quang kiểu pharaoh ở đền thần Ptah tại đây. Châu thổ Nile là vựa lúa lớn nhất Địa Trung Hải.' },
  { id: 'thebai', vi: 'Thebai', zh: '底比斯', py: 'Dǐbǐsī', lon: 32.64, lat: 25.7, o: 'thebes', lvl: 3, wall: 1, w: 1.4, r: 60, rg: 'bacphi', note: 'Kinh đô tôn giáo của Thượng Ai Cập với đền Karnak, Luxor và thung lũng các vua; từ năm 207/206 TCN dân Thebai nổi dậy chống nhà Ptolemaios, tôn pharaoh người Ai Cập suốt 20 năm.' }
];

/* ---------- nhân vật: chúa các phe + danh tướng, quan, học giả có thật năm 206 TCN ---------- */
export const GENS_EU = [
  /* La Mã */
  { id: 'fabius', vi: 'Fabius Maximus', zh: '费边', py: 'Fèibiān', f: 'lama', fam: 'vo', wu: 52, tong: 90, tri: 92, chinh: 86, role: 'ruler', at: 'roma', army: { bo: 8, ky: 1, no: 2 },
    bio: 'Quintus Fabius Maximus, năm lần làm quan chấp chính, hai lần độc tài; sau thảm bại Cannae (216 TCN) ông bám theo làm hao mòn Hannibal mà không giao chiến lớn, nên có biệt danh Cunctator – "người trì hoãn". Cộng hòa La Mã không có vua: năm 206 TCN ông là thủ tịch Viện Nguyên lão (princeps senatus), người có tiếng nói nặng nhất, nên là người đứng đầu trong game.' },
  { id: 'scipio', vi: 'Scipio', zh: '西庇阿', py: 'Xībì\'ā', f: 'lama', fam: 'vo', wu: 84, tong: 97, tri: 95, chinh: 84, role: 'gen', at: 'cartnova', army: { bo: 22, ky: 3, no: 6 }, loyal: 85,
    bio: 'Publius Cornelius Scipio: cha và bác tử trận ở Hispania năm 211 TCN, ông 25 tuổi được giao quân, năm 209 TCN đánh úp Carthago Nova. Học cách đánh của chính Hannibal, ông thắng ở Ilipa (206) và Zama (202), được tặng tên hiệu Africanus – "người chinh phục châu Phi".' },
  { id: 'laelius', vi: 'Laelius', zh: '莱利乌斯', py: 'Láilìwūsī', f: 'lama', fam: 'vo', wu: 76, tong: 82, tri: 74, chinh: 70, role: 'gen', at: 'cartnova', army: { bo: 4, ky: 2, no: 1 }, loyal: 95,
    bio: 'Gaius Laelius, bạn thân và phó tướng của Scipio, chỉ huy hạm đội đánh Carthago Nova và cánh kỵ binh ở Zama; năm 203 TCN cùng Masinissa bắt sống vua Syphax.' },
  { id: 'nero', vi: 'Claudius Nero', zh: '克劳狄乌斯·尼禄', py: 'Kèláodíwūsī Nílù', f: 'lama', fam: 'vo', wu: 78, tong: 86, tri: 82, chinh: 62, role: 'gen', at: 'capua', army: { bo: 6, ky: 1, no: 2 }, loyal: 90,
    bio: 'Gaius Claudius Nero, quan chấp chính năm 207 TCN: đang chặn Hannibal ở nam Italia thì bắt được thư của Hasdrubal Barca, bí mật dẫn 7.000 quân tinh nhuệ hành quân gấp lên phía bắc, cùng Livius Salinator diệt quân Hasdrubal bên sông Metaurus.' },
  { id: 'salinator', vi: 'Livius Salinator', zh: '李维·萨利纳托尔', py: 'Lǐwéi Sàlìnàtuō\'ěr', f: 'lama', fam: 'vo', wu: 70, tong: 78, tri: 72, chinh: 60, role: 'gen', at: 'arretium', army: { bo: 6, ky: 1, no: 2 }, loyal: 85,
    bio: 'Marcus Livius Salinator, cùng Claudius Nero thắng trận Metaurus (207 TCN); năm 206 TCN cầm quân giữ đất Etrusca và Gaul. Từng bị kết án oan, ông nổi tiếng gắt gỏng với đồng liêu.' },
  { id: 'galba', vi: 'Sulpicius Galba', zh: '苏尔皮基乌斯·加尔巴', py: 'Sū\'ěrpíjīwūsī Jiā\'ěrbā', f: 'lama', fam: 'vo', wu: 66, tong: 74, tri: 68, chinh: 62, role: 'gen', at: 'dyrrach', army: { bo: 4, ky: 1, no: 1 }, loyal: 85,
    bio: 'Publius Sulpicius Galba Maximus, chỉ huy quân và hạm đội La Mã ở Hy Lạp (210–206 TCN) trong chiến tranh Macedonia lần thứ nhất; năm 200 TCN làm quan chấp chính, mở đầu chiến tranh Macedonia lần thứ hai.' },
  { id: 'flamininus', vi: 'Flamininus', zh: '弗拉米尼努斯', py: 'Fúlāmǐnínǔsī', f: 'lama', fam: 'vo', wu: 72, tong: 86, tri: 86, chinh: 88, role: 'gen', at: 'tarentum', army: { bo: 4, ky: 1, no: 1 }, loyal: 85,
    bio: 'Titus Quinctius Flamininus, mê văn hóa Hy Lạp, nói thạo tiếng Hy Lạp; khoảng 30 tuổi đã làm quan chấp chính (198 TCN), thắng Philippos V ở Kynoskephalai (197) rồi tuyên bố trả tự do cho các thành Hy Lạp (196).' },
  { id: 'cato', vi: 'Cato', zh: '加图', py: 'Jiātú', f: 'lama', fam: 'nho', wu: 70, tong: 70, tri: 86, chinh: 90, role: 'adv', at: 'roma', loyal: 90,
    bio: 'Marcus Porcius Cato, gốc nông dân vùng Tusculum, từng đánh ở Metaurus; sống khắc khổ, ghét lối xa hoa Hy Lạp. Viết sách "Bàn về nghề nông" và bộ sử La Mã đầu tiên bằng tiếng La-tinh; về già câu nào cũng kết bằng "Carthage phải bị hủy diệt".' },
  { id: 'aemilius', vi: 'Aemilius Paullus', zh: '埃米利乌斯·保卢斯', py: 'Āimǐlìwūsī Bǎolúsī', f: 'lama', fam: 'vo', wu: 74, tong: 90, tri: 84, chinh: 84, role: 'gen', at: 'roma', army: { bo: 3, ky: 1, no: 1 }, loyal: 95,
    bio: 'Lucius Aemilius Paullus, con viên chấp chính tử trận ở Cannae; năm 168 TCN đánh tan quân Macedonia ở Pydna, chấm dứt vương triều kế nghiệp Alexander. Liêm khiết nổi tiếng: chiến lợi phẩm nộp hết vào kho, chỉ giữ thư viện của vua Perseus cho các con.' },
  { id: 'ennius', vi: 'Ennius', zh: '恩尼乌斯', py: 'Ēnníwūsī', f: 'lama', fam: 'nho', wu: 50, tong: 40, tri: 90, chinh: 60, role: 'adv', at: 'carales', loyal: 85,
    bio: 'Quintus Ennius, người miền nam Italia nói ba thứ tiếng (Oscan, Hy Lạp, La-tinh), đang làm đội trưởng trong quân đóng ở Sardinia; Cato đưa ông về Roma. Bộ sử thi "Annales" khiến ông được gọi là cha đẻ thơ La-tinh.' },
  /* Carthage */
  { id: 'hannibal', vi: 'Hannibal', zh: '汉尼拔', py: 'Hànníbá', f: 'cartha', fam: 'vo', wu: 88, tong: 99, tri: 97, chinh: 82, role: 'ruler', at: 'rhegium', army: { bo: 12, ky: 3, no: 2 },
    bio: 'Con Hamilcar Barca, từ nhỏ thề với cha không bao giờ làm bạn với La Mã. Năm 218 TCN dẫn quân và voi vượt dãy Alpes vào Italia, thắng lớn ở Trebia, Trasimene, Cannae (216); năm 206 TCN đang cố thủ ở Bruttium. Carthage do hai quan sufet và Hội đồng Trưởng lão cai trị, không có vua: Hannibal nắm quân nên là người đứng đầu trong game.' },
  { id: 'hasdrubalg', vi: 'Hasdrubal Gisco', zh: '哈斯德鲁巴·吉斯戈', py: 'Hāsīdélǔbā Jísīgē', f: 'cartha', fam: 'vo', wu: 64, tong: 74, tri: 74, chinh: 72, role: 'gen', at: 'corduba', army: { bo: 24, ky: 4, no: 6 }, loyal: 80,
    bio: 'Tướng Carthage cầm quân ở Hispania từ 214 TCN; năm 206 TCN gom hơn năm vạn quân ở Ilipa định quyết chiến với Scipio. Ông gả con gái Sophonisba cho vua Syphax để kéo Numidia về phía Carthage.' },
  { id: 'mago', vi: 'Mago', zh: '马戈', py: 'Mǎgē', f: 'cartha', fam: 'vo', wu: 76, tong: 78, tri: 72, chinh: 60, role: 'gen', at: 'gades', army: { bo: 5, ky: 1, no: 2 }, loyal: 95,
    bio: 'Em út của Hannibal, có mặt ở trận Cannae; sau Ilipa giữ Gades, năm 205 TCN đem quân đổ bộ Genua, kéo người Gaul, Liguria đánh La Mã từ phía bắc Italia.' },
  { id: 'hanno', vi: 'Hanno', zh: '汉诺', py: 'Hànnuò', f: 'cartha', fam: 'nho', wu: 46, tong: 62, tri: 80, chinh: 82, role: 'adv', at: 'carthago', loyal: 70,
    bio: 'Hanno "Đại nhân", thủ lĩnh phe quý tộc địa chủ ở Carthage, muốn mở đất ở châu Phi hơn là đánh La Mã; Livius chép năm 218 TCN ông đòi giao Hannibal cho La Mã để giữ hòa bình.' },
  /* Macedonia */
  { id: 'philippos5', vi: 'Philippos V', zh: '腓力五世', py: 'Féilì Wǔshì', f: 'maced', fam: 'vo', wu: 80, tong: 84, tri: 76, chinh: 66, role: 'ruler', at: 'pella', army: { bo: 14, ky: 3, no: 3 },
    bio: 'Vua Macedonia nhà Antigonos, lên ngôi năm 221 TCN khi 17 tuổi, tài giỏi nhưng tàn nhẫn; năm 215 TCN kết ước với Hannibal nên đánh nhau với La Mã (chiến tranh Macedonia lần thứ nhất, 214–205).' },
  { id: 'herakleides', vi: 'Herakleides', zh: '赫拉克利德斯', py: 'Hèlākèlìdésī', f: 'maced', fam: 'nho', wu: 40, tong: 52, tri: 84, chinh: 46, role: 'adv', at: 'pella', loyal: 70,
    bio: 'Herakleides người Tarentum, kỹ sư và mưu sĩ thân tín của Philippos V; Polybios chép ông giả làm kẻ bỏ trốn sang Rhodes rồi đốt xưởng đóng thuyền của hải quân Rhodes.' },
  { id: 'philokles', vi: 'Philokles', zh: '菲洛克勒斯', py: 'Fēiluòkèlèsī', f: 'maced', fam: 'vo', wu: 66, tong: 70, tri: 60, chinh: 56, role: 'gen', at: 'larissa', army: { bo: 5, ky: 2, no: 1 }, loyal: 80,
    bio: 'Đại thần và tướng của Philippos V: năm 200 TCN cầm quân phá đất Athens, năm 197 TCN giữ Corinth; về sau bị kết tội mang thư giả dẫn tới cái chết của hoàng tử Demetrios.' },
  /* Aetolia, Achaea, Sparta, Athens */
  { id: 'dorimachos', vi: 'Dorimachos', zh: '多里马科斯', py: 'Duōlǐmǎkēsī', f: 'aetolia', fam: 'vo', wu: 70, tong: 66, tri: 62, chinh: 50, role: 'ruler', at: 'ambracia', army: { bo: 6, ky: 1, no: 1 },
    bio: 'Một trong những người cầm đầu liên minh Aetolia (strategos năm 219 TCN), nổi tiếng cướp phá đền Dodona; năm 204 TCN cùng Skopas soạn luật xóa nợ. Liên minh không có vua: mỗi năm hội đồng bầu một strategos (tướng quân đứng đầu).' },
  { id: 'phaineas', vi: 'Phaineas', zh: '法伊尼亚斯', py: 'Fǎyīníyàsī', f: 'aetolia', fam: 'nho', wu: 56, tong: 62, tri: 72, chinh: 70, role: 'gen', at: 'ambracia', army: { bo: 3, ky: 1, no: 1 }, loyal: 80,
    bio: 'Strategos của Aetolia năm 198 và 192 TCN, đàm phán với Flamininus; năm 191 TCN xin hàng quan chấp chính Acilius Glabrio, suýt bị xiềng vì không hiểu "phó thác vào lòng tin La Mã" nghĩa là đầu hàng vô điều kiện (Polybios).' },
  { id: 'damokritos', vi: 'Damokritos', zh: '达摩克里托斯', py: 'Dámókèlǐtuōsī', f: 'aetolia', fam: 'vo', wu: 64, tong: 64, tri: 58, chinh: 54, role: 'gen', at: 'ambracia', army: { bo: 3, ky: 1, no: 0 }, loyal: 80,
    bio: 'Strategos của Aetolia; năm 192 TCN Flamininus xin xem nghị quyết mời Antiochos III, ông đáp sẽ trao tận tay khi đóng trại bên bờ sông Tiberis (Livius).' },
  { id: 'philopoimen', vi: 'Philopoimen', zh: '菲洛皮门', py: 'Fēiluòpímén', f: 'achaea', fam: 'vo', wu: 80, tong: 86, tri: 82, chinh: 80, role: 'ruler', at: 'korinthos', army: { bo: 6, ky: 2, no: 1 },
    bio: 'Người Megalopolis, cải tổ quân Achaea theo lối phalanx Macedonia; năm 207 TCN tự tay giết bạo chúa Sparta Machanidas ở Mantinea. Được gọi là "người Hy Lạp cuối cùng". Liên minh không có vua: strategos do hội đồng bầu, Philopoimen tám lần giữ chức.' },
  { id: 'aristainos', vi: 'Aristainos', zh: '阿里斯泰诺斯', py: 'Ālǐsītàinuòsī', f: 'achaea', fam: 'nho', wu: 46, tong: 60, tri: 74, chinh: 76, role: 'adv', at: 'korinthos', loyal: 75,
    bio: 'Chính khách Achaea, đối thủ của Philopoimen; năm 198 TCN làm strategos, thuyết phục liên minh bỏ Macedonia theo La Mã.' },
  { id: 'lykortas', vi: 'Lykortas', zh: '吕科尔塔斯', py: 'Lǚkē\'ěrtǎsī', f: 'achaea', fam: 'vo', wu: 62, tong: 70, tri: 72, chinh: 72, role: 'gen', at: 'korinthos', army: { bo: 3, ky: 1, no: 0 }, loyal: 85,
    bio: 'Bạn chiến đấu của Philopoimen, cha của sử gia Polybios; năm 182 TCN làm strategos, đánh Messene trả thù cho Philopoimen.' },
  { id: 'nabis', vi: 'Nabis', zh: '纳比斯', py: 'Nàbǐsī', f: 'sparta', fam: 'vo', wu: 72, tong: 72, tri: 70, chinh: 58, role: 'ruler', at: 'sparta', army: { bo: 6, ky: 1, no: 1 },
    bio: 'Bạo chúa Sparta (207–192 TCN), tự xưng vua; giải phóng nô lệ helot, chia ruộng của nhà giàu cho dân nghèo và lính đánh thuê. Polybios kể ông có một cỗ máy hình người giống vợ mình (Apega), ôm chết kẻ không chịu nộp tiền.' },
  { id: 'athenarchon', vi: 'Archon Athens', zh: '雅典执政官', py: 'Yǎdiǎn zhízhèngguān', f: 'athen', fam: 'nho', wu: 36, tong: 50, tri: 66, chinh: 70, role: 'ruler', at: 'athenai', army: { bo: 3, ky: 0, no: 1 },
    bio: 'Athens là thành bang dân chủ không có vua, mỗi năm bầu chín quan archon và một hội đồng 600 người; sử không chép rõ ai cầm đầu năm 206 TCN (đây là tên chức). Năm 200 TCN Athens tuyên chiến với Philippos V.' },
  /* Rhodes, Byzantion, Massalia */
  { id: 'rhodostruong', vi: 'Prytanis Rhodes', zh: '罗得岛执政', py: 'Luódé Dǎo zhízhèng', f: 'rhodos', fam: 'thuong', wu: 40, tong: 56, tri: 70, chinh: 74, role: 'ruler', at: 'rhodos', army: { bo: 3, ky: 0, no: 2 },
    bio: 'Rhodes là cộng hòa của các nhà buôn, mỗi sáu tháng bầu năm quan prytanis đứng đầu; sử không chép tên người cầm đầu năm 206 TCN (đây là tên chức). Rhodes đứng ra hòa giải Philippos V với liên minh Aetolia, rồi từ 201 TCN cùng Pergamon kéo La Mã vào đánh Macedonia.' },
  { id: 'theophiliskos', vi: 'Theophiliskos', zh: '塞奥菲利斯科斯', py: 'Sài\'àofēilìsīkēsī', f: 'rhodos', fam: 'vo', wu: 72, tong: 76, tri: 70, chinh: 64, role: 'gen', at: 'rhodos', army: { bo: 2, ky: 0, no: 2 }, loyal: 90,
    bio: 'Đô đốc Rhodes; năm 201 TCN thuyết phục Rhodes quyết chiến với Philippos V, chỉ huy hạm đội trong trận Chios và mất vì vết thương sau trận.' },
  { id: 'pausistratos', vi: 'Pausistratos', zh: '波西斯特拉托斯', py: 'Bōxīsītèlātuōsī', f: 'rhodos', fam: 'vo', wu: 68, tong: 72, tri: 66, chinh: 56, role: 'gen', at: 'rhodos', army: { bo: 2, ky: 0, no: 2 }, loyal: 90,
    bio: 'Đô đốc Rhodes, năm 197 TCN thắng quân Macedonia trên bờ Caria; năm 190 TCN bị tướng hải quân của Antiochos III là Polyxenidas lừa đánh úp ở cảng Panormos (đảo Samos) và tử trận.' },
  { id: 'byzantruong', vi: 'Hội đồng Byzantion', zh: '拜占庭执政', py: 'Bàizhàntíng zhízhèng', f: 'byzan', fam: 'thuong', wu: 40, tong: 52, tri: 64, chinh: 68, role: 'ruler', at: 'byzantion', army: { bo: 3, ky: 0, no: 1 },
    bio: 'Byzantion là thành bang Hy Lạp do hội đồng công dân cai trị; sử không chép tên người cầm đầu năm 206 TCN (đây là tên chức). Thành sống nhờ thu thuế thuyền lúa qua eo Bosporos, từng phải nộp cống mỗi năm 80 talent cho vương quốc Galatia ở Tylis (Polybios).' },
  { id: 'massaltruong', vi: 'Hội đồng Massalia', zh: '马萨利亚议会', py: 'Mǎsàlìyà yìhuì', f: 'massal', fam: 'thuong', wu: 40, tong: 54, tri: 70, chinh: 74, role: 'ruler', at: 'massalia', army: { bo: 3, ky: 0, no: 1 },
    bio: 'Massalia do Hội đồng Sáu Trăm gồm các nhà giàu có cai trị, nổi tiếng luật lệ nghiêm và ổn định (Strabon); sử không chép tên người cầm đầu năm 206 TCN (đây là tên chức). Thuyền Massalia từng cùng La Mã đánh hải quân Carthage ở cửa sông Ebro (217 TCN).' },
  /* Bắc Phi */
  { id: 'masinissa', vi: 'Masinissa', zh: '马西尼萨', py: 'Mǎxīnísà', f: 'massyli', fam: 'vo', wu: 90, tong: 90, tri: 80, chinh: 84, role: 'ruler', at: 'cirta', army: { bo: 2, ky: 6, no: 1 },
    bio: 'Hoàng tử người Massyli, chỉ huy kỵ binh Numidia cho Carthage ở Hispania; năm 206 TCN cha ông là vua Gala vừa mất, ngôi bị người khác tranh. Sau Ilipa ông ngầm bắt tay Scipio, về sau trị vì hơn 50 năm, gần 90 tuổi vẫn tự nhảy lên ngựa không cần ai đỡ (Polybios).' },
  { id: 'syphax', vi: 'Syphax', zh: '西法克斯', py: 'Xīfǎkèsī', f: 'masaes', fam: 'vo', wu: 72, tong: 74, tri: 64, chinh: 66, role: 'ruler', at: 'iol', army: { bo: 4, ky: 6, no: 2 },
    bio: 'Vua người Masaesyli (miền tây Numidia), nước mạnh nhất Bắc Phi sau Carthage; năm 206 TCN cùng lúc tiếp cả Scipio lẫn Hasdrubal Gisco trong triều, rồi cưới Sophonisba con Hasdrubal và đứng về phía Carthage.' },
  { id: 'vermina', vi: 'Vermina', zh: '韦尔米纳', py: 'Wéi\'ěrmǐnà', f: 'masaes', fam: 'vo', wu: 64, tong: 62, tri: 54, chinh: 54, role: 'gen', at: 'iol', army: { bo: 1, ky: 3, no: 1 }, loyal: 95,
    bio: 'Con trai Syphax; năm 202 TCN đem kỵ binh tới giúp Carthage thì bị đánh tan ngay sau trận Zama. Cha bị bắt, ông giữ phần đất phía tây và xin hòa với La Mã (200 TCN).' },
  { id: 'baga', vi: 'Baga', zh: '巴加', py: 'Bājiā', f: 'maure', fam: 'vo', wu: 60, tong: 60, tri: 56, chinh: 60, role: 'ruler', at: 'volubilis', army: { bo: 2, ky: 4, no: 1 },
    bio: 'Vua người Mauri (Mauretania) đầu tiên có tên trong sử; Livius chép ông cho Masinissa 4.000 lính hộ tống về nước giành ngôi.' },
  { id: 'horwennefer', vi: 'Horwennefer', zh: '霍尔温内弗', py: 'Huò\'ěrwēnnèifú', f: 'thebes', fam: 'vo', wu: 62, tong: 64, tri: 58, chinh: 62, role: 'ruler', at: 'thebai', army: { bo: 5, ky: 0, no: 2 },
    bio: 'Thủ lĩnh cuộc nổi dậy của người Ai Cập ở Thượng Ai Cập bắt đầu năm 207/206 TCN; năm 205 TCN được tôn làm pharaoh ở Thebai (sử Hy Lạp chép là Hugronaphor) và cai trị miền nam tới khoảng năm 199 TCN.' },
  { id: 'ankhwennefer', vi: 'Ankhwennefer', zh: '安赫温内弗', py: 'Ānhèwēnnèifú', f: 'thebes', fam: 'vo', wu: 64, tong: 62, tri: 56, chinh: 58, role: 'gen', at: 'thebai', army: { bo: 3, ky: 0, no: 1 }, loyal: 95,
    bio: 'Người nối nghiệp Horwennefer làm pharaoh của nghĩa quân Thebai (khoảng 199–186 TCN; sử Hy Lạp chép là Chaonnophris); năm 186 TCN bị tướng Komanos của nhà Ptolemaios đánh bại và bắt sống.' },
  { id: 'agathokles', vi: 'Agathokles', zh: '阿加托克利斯', py: 'Ājiātuōkèlìsī', f: 'aicap', fam: 'nho', wu: 30, tong: 44, tri: 70, chinh: 40, role: 'adv', at: 'alexand', loyal: 60,
    bio: 'Sủng thần của Ptolemaios IV, em trai ái phi Agathokleia; khi vua mất (204 TCN) ông giấu tin, cho giết hoàng hậu Arsinoe III rồi nắm quyền nhiếp chính cho vua nhỏ Ptolemaios V (Polybios).' },
  /* Iberia */
  { id: 'indibilis', vi: 'Indibilis', zh: '因迪比利斯', py: 'Yīndíbǐlìsī', f: 'ilerget', fam: 'vo', wu: 76, tong: 66, tri: 56, chinh: 58, role: 'ruler', at: 'caesaraug', army: { bo: 6, ky: 2, no: 1 },
    bio: 'Vua người Ilergetes ở đông bắc Iberia; trước theo Carthage, năm 209 TCN được Scipio trả lại vợ con bị giữ làm con tin nên quay sang theo La Mã, rồi hai lần nổi dậy khi thấy La Mã muốn ở lại Hispania.' },
  { id: 'mandonius', vi: 'Mandonius', zh: '曼多尼乌斯', py: 'Mànduōníwūsī', f: 'ilerget', fam: 'vo', wu: 70, tong: 62, tri: 50, chinh: 50, role: 'gen', at: 'caesaraug', army: { bo: 4, ky: 1, no: 1 }, loyal: 95,
    bio: 'Em của Indibilis, cùng anh cầm quân Ilergetes; vợ ông bị bắt ở Carthago Nova được Scipio đối đãi tử tế (Livius).' },
  { id: 'celtibtruong', vi: 'Thủ lĩnh Celtiberia', zh: '凯尔特伊比利亚首领', py: 'Kǎi\'ěrtè Yībǐlìyà shǒulǐng', f: 'celtib', fam: 'vo', wu: 70, tong: 56, tri: 48, chinh: 46, role: 'ruler', at: 'numantia', army: { bo: 6, ky: 2, no: 0 },
    bio: 'Người Celtiberia sống trong từng thành lũy trên cao nguyên, mỗi thành có hội đồng và thủ lĩnh riêng; sử không chép tên ai đứng đầu năm 206 TCN (đây là tên chức). Gươm của họ được La Mã bắt chước làm gươm gladius hispaniensis.' },
  { id: 'lusittruong', vi: 'Thủ lĩnh Lusitania', zh: '卢西塔尼亚首领', py: 'Lúxītǎníyà shǒulǐng', f: 'lusit', fam: 'vo', wu: 68, tong: 56, tri: 50, chinh: 44, role: 'ruler', at: 'olisipo', army: { bo: 5, ky: 2, no: 1 },
    bio: 'Các bộ Lusitani sống bằng chăn nuôi và đi cướp, giỏi đánh du kích trong núi; sử không chép tên thủ lĩnh năm 206 TCN (đây là tên chức). Về sau người chăn cừu Viriathus của họ cầm cự La Mã tám năm (147–139 TCN).' },
  /* Gaul, Britannia, German */
  { id: 'arvernivuong', vi: 'Vua Arverni', zh: '阿维尔尼王', py: 'Āwéi\'ěrní wáng', f: 'arverni', fam: 'vo', wu: 70, tong: 60, tri: 52, chinh: 56, role: 'ruler', at: 'gergovia', army: { bo: 6, ky: 2, no: 1 },
    bio: 'Arverni có vua cha truyền con nối; sử không chép tên vua năm 206 TCN (đây là tên chức). Các vua về sau là Luernios (nổi tiếng hào phóng) và con là Bituitus, người ngồi xe bạc ra trận đánh La Mã năm 121 TCN.' },
  { id: 'aeduivergobret', vi: 'Vergobret Aedui', zh: '埃杜依最高执政', py: 'Āidùyī zuìgāo zhízhèng', f: 'aedui', fam: 'nho', wu: 56, tong: 58, tri: 62, chinh: 64, role: 'ruler', at: 'bibracte', army: { bo: 5, ky: 2, no: 1 },
    bio: 'Người Aedui mỗi năm bầu một quan tối cao gọi là vergobret, có quyền sinh sát nhưng không được ra khỏi đất bộ trong nhiệm kỳ (Caesar chép); sử không chép tên người giữ chức năm 206 TCN (đây là tên chức).' },
  { id: 'belgaetruong', vi: 'Thủ lĩnh Belgae', zh: '贝尔盖首领', py: 'Bèi\'ěrgài shǒulǐng', f: 'belgae', fam: 'vo', wu: 72, tong: 58, tri: 48, chinh: 48, role: 'ruler', at: 'remi', army: { bo: 6, ky: 2, no: 1 },
    bio: 'Caesar viết người Belgae "dũng cảm nhất trong người Gaul" vì ở xa văn minh La Mã và lái buôn; sử không chép tên thủ lĩnh năm 206 TCN (đây là tên chức).' },
  { id: 'insubrtruong', vi: 'Thủ lĩnh Insubres', zh: '因苏布雷首领', py: 'Yīnsūbùléi shǒulǐng', f: 'insubr', fam: 'vo', wu: 70, tong: 60, tri: 50, chinh: 50, role: 'ruler', at: 'mediol', army: { bo: 6, ky: 2, no: 1 },
    bio: 'Người Gaul ở đồng bằng sông Padus từng theo Hannibal đánh La Mã ở Trebia và Cannae; sử không chép tên thủ lĩnh năm 206 TCN (đây là tên chức). Năm 200 TCN họ theo viên tướng Carthage Hamilcar đốt thành Placentia.' },
  { id: 'brittruong', vi: 'Thủ lĩnh Britannia', zh: '不列颠首领', py: 'Bùlièdiān shǒulǐng', f: 'brit', fam: 'vo', wu: 66, tong: 54, tri: 48, chinh: 46, role: 'ruler', at: 'lond', army: { bo: 4, ky: 2, no: 1 },
    bio: 'Britannia gồm nhiều bộ Celt, đánh nhau bằng xe chiến hai ngựa; sử không chép tên thủ lĩnh nào năm 206 TCN (đây là tên chức). Pytheas người Massalia (khoảng 320 TCN) là người đầu tiên tả đảo này, gọi là Prettanike.' },
  { id: 'suebitruong', vi: 'Thủ lĩnh Suebi', zh: '苏维汇首领', py: 'Sūwéihuì shǒulǐng', f: 'suebi', fam: 'vo', wu: 70, tong: 54, tri: 44, chinh: 42, role: 'ruler', at: 'magdeb', army: { bo: 6, ky: 1, no: 1 },
    bio: 'Các bộ German bên sông Albis chưa có chữ viết, chưa lập nước; sử không chép tên thủ lĩnh năm 206 TCN (đây là tên chức).' },
  { id: 'bastarntruong', vi: 'Thủ lĩnh Bastarnae', zh: '巴斯塔奈首领', py: 'Bāsītǎnài shǒulǐng', f: 'bastarn', fam: 'vo', wu: 72, tong: 58, tri: 46, chinh: 44, role: 'ruler', at: 'moldav', army: { bo: 5, ky: 3, no: 0 },
    bio: 'Sử không chép tên thủ lĩnh Bastarnae năm 206 TCN (đây là tên chức). Năm 168 TCN thủ lĩnh Clondicus của họ đem hai vạn quân tới giúp vua Perseus nhưng bỏ về vì không được trả tiền (Livius, Plutarchos).' },
  /* Balkan */
  { id: 'pleuratos', vi: 'Pleuratos', zh: '普莱拉托斯', py: 'Pǔláilātuōsī', f: 'illyr', fam: 'vo', wu: 62, tong: 64, tri: 60, chinh: 60, role: 'ruler', at: 'scodra', army: { bo: 4, ky: 1, no: 1 },
    bio: 'Vua Illyria (bộ Ardiaei), con của Skerdilaidas và cùng cha trị nước từ khoảng 212 TCN; đồng minh của La Mã trong hai cuộc chiến với Macedonia. Con ông là Genthios – vua Illyria cuối cùng.' },
  { id: 'odrysvuong', vi: 'Vua Odrysae', zh: '奥德里西亚王', py: 'Àodélǐxīyà wáng', f: 'odrys', fam: 'vo', wu: 64, tong: 58, tri: 52, chinh: 52, role: 'ruler', at: 'philippop', army: { bo: 4, ky: 3, no: 1 },
    bio: 'Sử không chép tên vua Odrysae năm 206 TCN (đây là tên chức). Năm 171 TCN vua Odrysae Kotys đem kỵ binh giúp vua Perseus đánh La Mã.' },
  { id: 'getaevuong', vi: 'Vua Getae', zh: '盖塔王', py: 'Gàitǎ wáng', f: 'getae', fam: 'vo', wu: 66, tong: 60, tri: 52, chinh: 54, role: 'ruler', at: 'sarmizeg', army: { bo: 4, ky: 3, no: 1 },
    bio: 'Sử không chép tên vua Getae năm 206 TCN (đây là tên chức); một bia ở thành Histria chép khoảng năm 200 TCN vua Getae Rhemaxos nhận cống để che chở thành.' },
  /* Biển Đen */
  { id: 'scythvuong', vi: 'Vua Scythia', zh: '斯基泰王', py: 'Sījītài wáng', f: 'scyth', fam: 'vo', wu: 68, tong: 60, tri: 50, chinh: 50, role: 'ruler', at: 'chersones', army: { bo: 1, ky: 6, no: 2 },
    bio: 'Người Scythia bị người Sarmatia đẩy khỏi thảo nguyên, dồn về Crimea, lập kinh đô Neapolis (thế kỷ 3 TCN); sử không chép tên vua năm 206 TCN (đây là tên chức). Khoảng năm 130 TCN vua Skilouros của họ hùng mạnh, ép cả thành Olbia và Chersonesos.' },
  { id: 'bosporvuong', vi: 'Vua Bosporos', zh: '博斯普鲁斯王', py: 'Bósīpǔlǔsī wáng', f: 'bospor', fam: 'thuong', wu: 52, tong: 60, tri: 62, chinh: 66, role: 'ruler', at: 'pantikap', army: { bo: 4, ky: 2, no: 1 },
    bio: 'Nhà Spartokos trị vì Bosporos từ năm 438 TCN, giàu nhờ bán lúa mì cho Athens; sử không chép chắc tên vua năm 206 TCN (đây là tên chức). Năm 109 TCN vua Pairisades cuối cùng nhường nước cho Mithridates VI xứ Pontus.' }
];

/* ---------- đường qua đèo, sa mạc, bờ biển (luôn đi được) ---------- */
export const ROUTES_EU = [
  /* Bắc Phi – Ai Cập */
  ['tingis', 'volubilis'], ['volubilis', 'marrak', 'đường qua núi Atlas'], ['volubilis', 'iol', 'đường dưới chân núi Atlas'], ['iol', 'cirta'], ['cirta', 'carthago'],
  ['carthago', 'leptis', 'đường ven vịnh Syrtis Nhỏ'], ['leptis', 'cyrene', 'đường ven vịnh Syrtis Lớn'], ['cyrene', 'alexand', 'đường ven biển Marmarica'],
  ['alexand', 'memphis', 'châu thổ sông Nile'], ['memphis', 'thebai', 'sông Nile'], ['memphis', 'jerusalem', 'đường qua Pelusion – Gaza'],
  /* núi Alpes, Pyrenaei */
  ['taurini', 'lugdunum', 'đèo Alpes (đường Hannibal)'], ['helvet', 'taurini', 'đèo Poeninus (Great St Bernard)'], ['genua', 'massalia', 'đường ven biển Liguria'],
  ['aquileia', 'juvavum', 'đèo Alpes phía đông (đường Noricum)'], ['narbo', 'tarraco', 'đèo Pyrenaei ven biển'], ['burdigala', 'caesaraug', 'đèo Pyrenaei phía tây'],
  /* Balkan, Carpathia */
  ['dyrrach', 'pella', 'đường núi Candavia (về sau là Via Egnatia)'], ['scodra', 'naissus'], ['sarmizeg', 'moldav', 'đèo Carpathia'],
  /* thảo nguyên Biển Đen – Caspi – Ural */
  ['tanais', 'colchis', 'đường thảo nguyên Kuban'], ['tanais', 'yemthai'], ['astrakh', 'yemthai'], ['saratov', 'sarmatia'], ['astrakh', 'albania', 'đường ven biển Caspi (Derbent)'],
  ['perm', 'sargat', 'đèo Ural']
];

/* ---------- eo biển (cần Lâu thuyền, trừ nước giỏi đi biển) ---------- */
export const STRAITS_EU = [
  ['tingis', 'gades', 'eo Gibraltar (Cột trụ Herakles)'], ['rhegium', 'syracusae', 'eo Messina'], ['panormus', 'carthago', 'eo Sicilia'],
  ['aleria', 'carales', 'eo Bonifacio'], ['aleria', 'genua', 'biển Liguria'], ['carales', 'carthago', 'biển Sardinia'],
  ['balear', 'saguntum', 'biển Baleares'], ['balear', 'tarraco', 'biển Baleares'],
  ['lond', 'belgica', 'eo Manche (Dover)'], ['isca', 'namnetes', 'đường thiếc qua Armorica'], ['dublin', 'deva', 'biển Ireland'],
  ['tarentum', 'dyrrach', 'eo Otranto'], ['knossos', 'sparta', 'biển Crete'], ['knossos', 'rhodos', 'eo Karpathos'], ['rhodos', 'pergamon', 'biển Aegean'],
  ['byzantion', 'nicomedia', 'eo Bosporos'], ['adrian', 'pergamon', 'eo Hellespont'], ['pantikap', 'tanais', 'eo Kerch (Bosporos Kimmerios)'], ['alexand', 'cyprus', 'biển Libya'],
  ['kobenh', 'lund', 'eo Øresund'], ['jylland', 'kobenh', 'eo Đại Belt'], ['jylland', 'oslo', 'eo Skagerrak'], ['uppsala', 'turku', 'biển Åland'], ['reval', 'turku', 'vịnh Phần Lan']
];

/* ---------- tài nguyên (khoá như RES trong data-asia.js: sat dong thiec than muoi ngua go vang bac lua tra huong ngoc diem luuhuynh dau thu)
   hổ phách Baltic ghi là 'ngoc'; vựa lúa (Sicilia, Ai Cập, Campania, Bosporos) không có khoá tài nguyên nên dùng spec 'granary' ở PROVS_EU. ---------- */
export const RES_EU = {
  isca: ['thiec'], deva: ['dong'], caled: ['thu'],
  gades: ['muoi'], corduba: ['bac', 'dong'], cartnova: ['bac'], numantia: ['sat'], olisipo: ['ngua', 'muoi'], bracara: ['vang', 'thiec'], asturica: ['vang'],
  tolosa: ['vang'], namnetes: ['thiec'], treveri: ['ngua', 'sat'], augusta: ['sat'], norica: ['go'], meissen: ['thiec', 'bac'],
  juvavum: ['muoi', 'sat'], praha: ['vang'], nitra: ['vang', 'bac'],
  arretium: ['sat', 'dong'], carales: ['bac'], aleria: ['go'], aquileia: ['ngua'], taurini: ['vang'],
  athenai: ['bac'], larissa: ['ngua'], pella: ['go'], sparta: ['sat'], philippop: ['ngua'], sarmizeg: ['vang', 'muoi'], durostor: ['ngua'],
  chersones: ['muoi', 'ngua'], tanais: ['thu'],
  krakow: ['muoi'], plock: ['sat'], gdansk: ['ngoc'], prussia: ['ngoc'], uppsala: ['sat', 'thu'], oslo: ['go', 'sat'], nidaros: ['thu', 'go'], bergen: ['go', 'thu'], turku: ['thu'], reval: ['thu'],
  novgor: ['thu'], neva: ['thu'], rostov: ['thu'], bolghar: ['thu'], vologda: ['thu', 'go'], arkhang: ['thu'], perm: ['thu', 'muoi', 'dong'], kursk: ['sat'], voronezh: ['ngua'], saratov: ['ngua'], astrakh: ['muoi'],
  volubilis: ['go'], marrak: ['ngua'], iol: ['ngua'], cirta: ['ngua'], cyrene: ['ngua', 'huong'], thebai: ['vang']
};

/* ---------- cho người tích hợp ---------- */
/* Ai Cập nhà Ptolemaios (phe 'aicap' ở data-asia.js): nay kinh đô Alexandria đã lên sa bàn */
export const PATCH_EU = {
  aicap: { cap: 'alexand', rg: 'bacphi',
    note: 'Ai Cập của nhà Ptolemaios (vua gốc Hy Lạp), kinh đô Alexandria; giữ cả Kyrene, đảo Síp, đất Coele-Syria và Phoenicia. Từ năm 207/206 TCN Thượng Ai Cập nổi dậy, tôn pharaoh người Ai Cập ở Thebai.' }
};
/* vị trí đầu ván của nhân vật cũ nhà Ptolemaios (đang ghi 'tyros') */
export const PATCH_GENS_EU = { ptolemaios4: { at: 'alexand' }, sosibios: { at: 'alexand' }, eratosthenes: { at: 'alexand' } };
/* thể chế gợi ý (SC.reg / S.F[x].reg); phe không ghi dùng regOfCulture (celt, norse mặc định ra quanchu nên ghi rõ bolac) */
export const REG_EU = {
  lama: 'conghoaqt', cartha: 'conghoaqt', massal: 'conghoaqt', rhodos: 'conghoaqt', byzan: 'conghoaqt', athen: 'conghoaqt', aetolia: 'conghoaqt', achaea: 'conghoaqt',
  ilerget: 'bolac', celtib: 'bolac', lusit: 'bolac', arverni: 'bolac', aedui: 'bolac', belgae: 'bolac', insubr: 'bolac', brit: 'bolac', suebi: 'bolac', bastarn: 'bolac', odrys: 'bolac', getae: 'bolac'
};
/* quan hệ đầu ván 206 TCN (áp ở nhánh Hán Sở của newState): chiến tranh Punic lần 2, chiến tranh Macedonia lần 1, Achaea – Sparta, nổi dậy Thebai */
export const WAR_EU = [['lama', 'cartha'], ['lama', 'maced'], ['aetolia', 'maced'], ['achaea', 'sparta'], ['aicap', 'thebes']];
export const ALLY_EU = [['lama', 'pergamon'], ['lama', 'massal'], ['lama', 'illyr'], ['lama', 'ilerget'], ['lama', 'sparta'], ['maced', 'achaea'], ['maced', 'cartha'], ['maced', 'bithynia'], ['cartha', 'massyli']];
export const REL_EU = [
  ['lama', 'insubr', -45], ['lama', 'celtib', -10], ['lama', 'lusit', -10], ['lama', 'masaes', 10], ['lama', 'aicap', 25], ['lama', 'rhodos', 15], ['lama', 'athen', 10], ['lama', 'aetolia', 20],
  ['cartha', 'celtib', 20], ['cartha', 'masaes', 20], ['cartha', 'insubr', 30], ['massyli', 'masaes', -30],
  ['maced', 'illyr', -30], ['maced', 'athen', -15], ['maced', 'rhodos', -10], ['maced', 'odrys', -15], ['achaea', 'aetolia', -30],
  ['rhodos', 'pergamon', 30], ['rhodos', 'byzan', 10], ['aedui', 'arverni', -20], ['bospor', 'scyth', -10], ['getae', 'bastarn', -10]
];
