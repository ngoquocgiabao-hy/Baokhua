/* Thể chế, phân quyền, chính sách, đảng phái (phần 4). Hiệu ứng ghi bằng số để luật chơi cộng dồn (Game.gk):
   gold, food (tỉ lệ thu), upk (tỉ lệ nuôi quân), loy (dân tâm mục tiêu, điểm), revolt (tỉ lệ nổi loạn), sk (điểm sáng kiến/tháng),
   army (sức đánh), rec (giá chiêu binh), cap (số quân chiêu được/tháng), pres (danh vọng/tháng), diplo (điểm ngoại giao),
   office (hiệu lực quan triều), gov (hiệu lực quận thủ), hire (giá chiêu hiền), works (giá công trình, đội rèn), dis (sức tàn phá thiên tai),
   relAll (quan hệ với mọi nước mỗi tháng), warPres (danh vọng mất khi tuyên chiến).
   Thể chế hiện đại là phần "vượt thời đại" tưởng tượng: chỉ mở khi đã có đủ sáng kiến, chú thích ghi sử thật. */
export const REGIMES = {
  phongkien: { vi: 'Phong kiến phân phong', zh: '分封制', py: 'fēnfēng zhì', mean: 'chia đất phong cho chư hầu', grp: 'cu', fx: { gold: -.05, loy: 4, gov: .3, revolt: -.15 },
    hist: 'Nhà Chu chia đất cho họ hàng, công thần làm chư hầu; chư hầu mạnh dần rồi đánh nhau suốt Xuân Thu – Chiến Quốc. Hạng Vũ năm 206 TCN cũng phân phong 18 vương.' },
  quanchu: { vi: 'Quân chủ tập quyền – quận huyện', zh: '郡县制', py: 'jùnxiàn zhì', mean: 'vua cai trị qua quận huyện', grp: 'cu', fx: { gold: .1, loy: -3, office: .1 },
    hist: 'Tần Thủy Hoàng bỏ phân phong, chia nước thành quận huyện do quan triều đình bổ nhiệm (221 TCN). Các triều đại Trung Hoa, Việt Nam về sau đều theo khuôn này.' },
  quanquoc: { vi: 'Quận quốc song hành', zh: '郡国并行', py: 'jùn guó bìngxíng', mean: 'quận huyện xen nước chư hầu', grp: 'cu', fx: { gold: .05, loy: 2, gov: .15 },
    hist: 'Hán Cao Tổ vừa đặt quận huyện, vừa phong vương cho con em – dung hòa hai lối Tần và Chu; về sau gây loạn Bảy nước (154 TCN).' },
  tamtinh: { vi: 'Tam tỉnh lục bộ', zh: '三省六部', py: 'sān shěng liù bù', mean: 'ba sảnh sáu bộ', grp: 'cu', need: 4, fx: { office: .25, sk: 1, gold: .03 },
    hist: 'Nhà Tùy, Đường chia việc nước cho Trung thư (soạn chiếu), Môn hạ (thẩm tra), Thượng thư (thi hành) với sáu bộ Lại, Hộ, Lễ, Binh, Hình, Công – Đại Việt thời Lê cũng dùng.' },
  bolac: { vi: 'Liên minh bộ lạc', zh: '部落联盟', py: 'bùluò liánméng', mean: 'các bộ lạc cùng tôn một thủ lĩnh', grp: 'cu', fx: { army: .08, gold: -.1, rec: -.1, office: -.2 },
    hist: 'Hung Nô, Tiên Ti, Mông Cổ: các bộ lạc du mục họp lại dưới một Thiền Vu hay Khả Hãn; mạnh khi có thủ lĩnh giỏi, tan rã khi tranh ngôi.' },
  thanquyen: { vi: 'Thần quyền', zh: '神权政治', py: 'shénquán zhèngzhì', mean: 'cai trị nhân danh thần linh', grp: 'cu', fx: { loy: 8, sk: -1, revolt: -.2 },
    hist: 'Vua là con trời hay giáo sĩ nắm quyền: Ai Cập cổ, Tây Tạng thời Đạt Lai Lạt Ma. Dân tin phục nhưng khó đổi mới.' },
  conghoaqt: { vi: 'Cộng hòa quý tộc', zh: '贵族共和', py: 'guìzú gònghé', mean: 'hội đồng quý tộc cùng cầm quyền', grp: 'cu', fx: { gold: .06, diplo: 8, pres: .3, army: -.03 },
    hist: 'La Mã (509–27 TCN) do Viện Nguyên lão và hai quan chấp chính cai trị; ở Ấn Độ cổ có các "gaṇa-saṅgha" như Vajji, quê của Đức Phật.' },
  laphien: { vi: 'Quân chủ lập hiến', zh: '君主立宪', py: 'jūnzhǔ lìxiàn', mean: 'vua trị theo hiến pháp', grp: 'moi', need: 14, fx: { gold: .08, loy: 4, sk: 1, office: .1 },
    hist: 'Anh sau Cách mạng 1688–1689, Nhật Bản thời Minh Trị (Hiến pháp 1889): vua vẫn ở ngôi nhưng quyền theo hiến pháp và nghị viện.' },
  danchu: { vi: 'Cộng hòa dân chủ', zh: '民主共和', py: 'mínzhǔ gònghé', mean: 'dân bầu người cầm quyền', grp: 'moi', need: 16, fx: { gold: .12, sk: 2, loy: 5, pres: .4, warPres: 6, army: -.03 },
    hist: 'Hợp chúng quốc Hoa Kỳ (Hiến pháp 1787), Cộng hòa Pháp (1792). Ở châu Á: Trung Hoa Dân Quốc (1912), Việt Nam Dân chủ Cộng hòa (1945).' },
  xhcn: { vi: 'Xã hội chủ nghĩa', zh: '社会主义', py: 'shèhuì zhǔyì', mean: 'của cải chung, phân phối công bằng', grp: 'moi', need: 16, fx: { food: .15, loy: 6, rec: -.1, works: -.15, gold: -.05, cap: .2 },
    hist: 'Học thuyết của Marx và Engels (Tuyên ngôn của Đảng Cộng sản, 1848). Liên Xô (1922), Trung Quốc (1949), Việt Nam… xây dựng theo con đường xã hội chủ nghĩa.' },
  phatxit: { vi: 'Phát xít', zh: '法西斯', py: 'fǎxīsī', mean: 'độc tài, đề cao quân đội, đàn áp', grp: 'moi', need: 16, warn: true, fx: { army: .15, rec: -.15, loy: -10, revolt: .5, diplo: -30, relAll: -1.5, pres: -.4 },
    hist: 'Ý của Mussolini (1922), Đức Quốc xã (1933), quân phiệt Nhật: gây Thế chiến II với hàng chục triệu người chết, bị phe Đồng minh đánh bại năm 1945. Trong game: quân mạnh lên nhưng dân oán, cả thế giới thù ghét.' },
  dangta: { vi: 'Đảng tự soạn', zh: '自创党', py: 'zìchuàng dǎng', mean: 'đường lối do bạn đặt', grp: 'moi', need: 12, party: true, fx: {},
    hist: 'Bạn đặt tên đảng, chọn 3 điều trong cương lĩnh. Lịch sử có rất nhiều đảng tự lập cương lĩnh, như Tam dân chủ nghĩa của Tôn Trung Sơn (dân tộc, dân quyền, dân sinh, 1905).' }
};
/* cương lĩnh cho đảng tự soạn: chọn 3 */
export const PLANKS = {
  dansinh: { vi: 'Dân sinh', zh: '民生', py: 'mínshēng', fx: { food: .12, loy: 3 } },
  phuquoc: { vi: 'Phú quốc', zh: '富国', py: 'fùguó', fx: { gold: .12 } },
  cuongbinh: { vi: 'Cường binh', zh: '强兵', py: 'qiángbīng', fx: { army: .08, rec: -.05 } },
  khaitri: { vi: 'Khai trí', zh: '开智', py: 'kāizhì', fx: { sk: 2 } },
  doanket: { vi: 'Đoàn kết dân tộc', zh: '民族团结', py: 'mínzú tuánjié', fx: { loy: 6, revolt: -.25 } },
  hoabinh: { vi: 'Hòa bình hữu nghị', zh: '和平友好', py: 'hépíng yǒuhǎo', fx: { diplo: 12, relAll: .5 } },
  kycuong: { vi: 'Kỷ cương liêm chính', zh: '廉政', py: 'liánzhèng', fx: { office: .15, gov: .2 } },
  khaimo: { vi: 'Công nghiệp hóa', zh: '工业化', py: 'gōngyèhuà', fx: { works: -.2, gold: .05 } }
};
export const POWERS = {
  taptrung: { vi: 'Tập quyền trung ương', zh: '中央集权', py: 'zhōngyāng jíquán', mean: 'mọi quyền ở triều đình', fx: { gold: .05, office: .1, loy: -2 },
    hist: 'Lối của Tần, Hán Vũ Đế, Minh Thái Tổ (bỏ chức Thừa tướng năm 1380, vua nắm thẳng sáu bộ).' },
  phanquyen: { vi: 'Phân quyền địa phương', zh: '地方分权', py: 'dìfāng fēnquán', mean: 'giao bớt quyền cho quận thủ', fx: { gov: .5, loy: 4, gold: -.04, revolt: -.1 },
    hist: 'Nhà Đường giao binh quyền cho Tiết độ sứ ở biên ải – quản biên giỏi nhưng sinh loạn An Sử (755).' },
  tamquyen: { vi: 'Tam quyền phân lập', zh: '三权分立', py: 'sān quán fēnlì', mean: 'lập pháp, hành pháp, tư pháp tách riêng', need: 14, fx: { revolt: -.3, gold: .03, office: .05, warPres: 4 },
    hist: 'Montesquieu nêu trong "Tinh thần pháp luật" (1748); Hiến pháp Hoa Kỳ 1787 áp dụng: quốc hội làm luật, tổng thống thi hành, tòa án xét xử.' }
};
export const POLICIES = {
  trongnong: { vi: 'Trọng nông ức thương', zh: '重农抑商', py: 'zhòng nóng yì shāng', mean: 'coi trọng nghề nông', g: 'kt', fx: { food: .15, gold: -.08 },
    hist: 'Thương Ưởng nước Tần (thế kỷ 4 TCN) đề cao nghề nông và đánh trận, hạn chế buôn bán.' },
  trongthuong: { vi: 'Trọng thương', zh: '重商', py: 'zhòng shāng', mean: 'mở mang buôn bán', g: 'kt', fx: { gold: .14, food: -.05 },
    hist: 'Quản Trọng giúp Tề Hoàn Công làm giàu nhờ muối, cá, buôn bán (thế kỷ 7 TCN).' },
  muoisat: { vi: 'Muối sắt quốc doanh', zh: '盐铁专卖', py: 'yán tiě zhuānmài', mean: 'nhà nước giữ độc quyền muối và sắt', g: 'kt', fx: { gold: .12, loy: -3 },
    hist: 'Hán Vũ Đế giao Tang Hoằng Dương lập độc quyền muối sắt (119 TCN) để có tiền đánh Hung Nô; năm 81 TCN triều đình còn họp bàn tranh luận (Diêm thiết luận).' },
  khinhdao: { vi: 'Khinh dao bạc phú', zh: '轻徭薄赋', py: 'qīng yáo bó fù', mean: 'nhẹ lao dịch, ít thuế', g: 'kt', fx: { loy: 7, gold: -.1 },
    hist: 'Văn Đế, Cảnh Đế nhà Hán giảm thuế ruộng còn 1/30, dân giàu lên – sử gọi "Văn Cảnh chi trị".' },
  dondien: { vi: 'Đồn điền', zh: '屯田', py: 'túntián', mean: 'lính vừa cày ruộng vừa giữ đất', g: 'kt', fx: { food: .1, upk: -.08 },
    hist: 'Tào Tháo lập đồn điền ở Hứa Hạ (196), nhờ đó đủ lương thống nhất phương Bắc; nhà Lê, nhà Nguyễn ở Việt Nam cũng lập đồn điền khai hoang.' },
  quandien: { vi: 'Quân điền', zh: '均田制', py: 'jūntián zhì', mean: 'chia ruộng đều theo đầu người', g: 'kt', fx: { food: .08, loy: 3 },
    hist: 'Bắc Ngụy Hiếu Văn Đế ban phép quân điền (485), các triều Tùy, Đường dùng tiếp; Việt Nam có phép quân điền thời Lê Thánh Tông (1477).' },
  thongthuong: { vi: 'Mở cửa thông thương', zh: '通商', py: 'tōngshāng', mean: 'cho thuyền buôn nước ngoài vào', g: 'kt', fx: { gold: .1, diplo: 5, loy: -2 },
    hist: 'Hội An, Phố Hiến thế kỷ 17 đón thuyền Nhật, Hoa, Hà Lan; nhà Thanh chỉ mở một cửa Quảng Châu (1757).' },
  haicam: { vi: 'Hải cấm', zh: '海禁', py: 'hǎijìn', mean: 'cấm ra biển buôn bán', g: 'kt', fx: { loy: 2, gold: -.08, revolt: -.05 },
    hist: 'Minh Thái Tổ cấm dân ra biển (1371) để chặn giặc Oa; buôn lậu và hải tặc lại tăng.' },
  phubinh: { vi: 'Phủ binh', zh: '府兵制', py: 'fǔbīng zhì', mean: 'nông dân thay phiên làm lính', g: 'qs', fx: { upk: -.15, army: -.03 },
    hist: 'Tây Ngụy – Tùy – Đường: lính được cấp ruộng, lúc nhàn cày cấy, lúc có việc ra trận. Nhà Lý, Trần ở Việt Nam có phép "ngụ binh ư nông".' },
  mobinh: { vi: 'Mộ binh', zh: '募兵制', py: 'mùbīng zhì', mean: 'thuê lính chuyên nghiệp', g: 'qs', fx: { cap: .3, upk: .1, army: .04 },
    hist: 'Nhà Đường từ giữa thế kỷ 8, nhà Tống: lính ăn lương nhà nước, giỏi nghề nhưng tốn kém.' },
  nghiavu: { vi: 'Nghĩa vụ quân sự', zh: '义务兵役', py: 'yìwù bīngyì', mean: 'trai tráng đều phải đi lính', g: 'qs', need: 14, fx: { cap: .5, loy: -3 },
    hist: 'Pháp ban lệnh "tổng động viên" (levée en masse, 1793); Nhật Minh Trị ban luật trưng binh năm 1873.' },
  baogiap: { vi: 'Bảo giáp', zh: '保甲法', py: 'bǎojiǎ fǎ', mean: 'dân các xóm tự canh giữ', g: 'qs', fx: { revolt: -.25, loy: -1 },
    hist: 'Vương An Thạch đời Tống (1070) lập phép bảo giáp: mười nhà một bảo, cùng giữ trật tự, luyện võ.' },
  khoacu: { vi: 'Khoa cử', zh: '科举', py: 'kējǔ', mean: 'thi chọn người tài', g: 'xh', fx: { hire: -.25, office: .1, sk: .5 },
    hist: 'Nhà Tùy mở khoa thi (605); Việt Nam có khoa thi đầu tiên năm 1075 đời Lý Nhân Tông, khoa cuối năm 1919.' },
  hocduong: { vi: 'Mở trường dạy chữ', zh: '兴学', py: 'xīngxué', mean: 'mở mang việc học', g: 'xh', fx: { sk: 1.5, gold: -.04 },
    hist: 'Hán Vũ Đế lập Thái học (124 TCN); Lý Thánh Tông lập Văn Miếu (1070), Lý Nhân Tông lập Quốc Tử Giám (1076).' },
  phatchan: { vi: 'Thường bình – phát chẩn', zh: '常平赈济', py: 'chángpíng zhènjì', mean: 'trữ lúa lúc được mùa, phát cho dân lúc đói', g: 'xh', fx: { dis: -.4, gold: -.03 },
    hist: 'Kho thường bình có từ Hán Tuyên Đế (54 TCN): mua lúa khi rẻ, bán ra khi đói kém để giữ giá.' },
  yte: { vi: 'Y tế cộng đồng', zh: '公共卫生', py: 'gōnggòng wèishēng', mean: 'thầy thuốc chữa dịch, giữ sạch nước', g: 'xh', fx: { dis: -.3, loy: 2, gold: -.03 },
    hist: 'Trương Trọng Cảnh soạn "Thương hàn tạp bệnh luận" sau các trận dịch cuối Hán; Tuệ Tĩnh, Hải Thượng Lãn Ông là danh y Việt Nam.' },
  hoathan: { vi: 'Hòa thân', zh: '和亲', py: 'héqīn', mean: 'gả công chúa để giữ hòa hiếu', g: 'ng', fx: { diplo: 10, pres: -.2 },
    hist: 'Sau trận Bạch Đăng (200 TCN), Hán Cao Tổ gả công chúa cho Thiền Vu Mặc Đốn để giữ hòa với Hung Nô.' },
  viengiao: { vi: 'Viễn giao cận công', zh: '远交近攻', py: 'yuǎn jiāo jìn gōng', mean: 'thân nước xa, đánh nước gần', g: 'ng', fx: { diplo: 6, army: .03 },
    hist: 'Phạm Thư hiến kế cho Tần Chiêu Tương Vương (270 TCN) – nền móng để Tần lần lượt diệt sáu nước.' }
};
export const POL_GRP = { kt: 'Kinh tế', qs: 'Quân sự', xh: 'Xã hội', ng: 'Ngoại giao' };
export const REG_COST = 300, POL_COST = 60;   // vàng đổi thể chế / đổi chính sách
/* thể chế mặc định của máy theo văn hóa */
export const regOfCulture = c => ['steppe', 'forest'].includes(c) ? 'bolac' : c === 'tibet' ? 'thanquyen' : 'quanchu';

/* ---------- phần 5: hành chính theo thể chế ----------
   Cấp 1 (L1) = đơn vị lớn nhất (Châu, Đạo, Hành tỉnh, Tỉnh, Bang…) gồm nhiều quận; cấp 2 (L2) = quận/phủ/huyện gồm nhiều thành.
   heads: các chức đứng đầu cấp 1 [mã, tên, chữ Hán, pinyin, chỉ số dùng (chinh/tri/tong)]; L2h: chức đứng đầu cấp 2.
   k: hệ số sức bộ máy (thể chế hiện đại có bộ máy dày hơn nên mạnh hơn). */
const H = (k, vi, zh, py, st) => [k, vi, zh, py, st];
export const ADMIN = {
  phongkien: { L1: ['Phong quốc', '封国', 'fēngguó'], L2: ['Quận', '郡', 'jùn'], L2h: ['Quận thủ', '郡守', 'jùnshǒu'], k: .8,
    heads: [H('quoctuong', 'Quốc tướng', '国相', 'guóxiàng', 'chinh'), H('trunguy', 'Trung úy', '中尉', 'zhōngwèi', 'tong')],
    hist: 'Đầu Hán, các nước chư hầu có Quốc tướng do triều đình cử sang lo việc dân, Trung úy lo việc quân – vừa giúp vừa canh chừng chư hầu.' },
  quanchu: { L1: ['Châu', '州', 'zhōu'], L2: ['Quận', '郡', 'jùn'], L2h: ['Thái thú', '太守', 'tàishǒu'], k: 1,
    heads: [H('thusu', 'Thứ sử', '刺史', 'cìshǐ', 'chinh'), H('douy', 'Đô úy', '都尉', 'dūwèi', 'tong')],
    hist: 'Hán Vũ Đế chia cả nước thành 13 châu bộ, mỗi châu một Thứ sử đi tuần xét các quận (106 TCN); Giao Chỉ bộ là một trong 13 châu ấy.' },
  quanquoc: { L1: ['Châu', '州', 'zhōu'], L2: ['Quận', '郡', 'jùn'], L2h: ['Thái thú', '太守', 'tàishǒu'], k: 1,
    heads: [H('chaumuc', 'Châu mục', '州牧', 'zhōumù', 'chinh'), H('douy', 'Đô úy', '都尉', 'dūwèi', 'tong')],
    hist: 'Năm 188 nhà Hán đổi Thứ sử thành Châu mục, nắm cả quân lẫn dân – mầm mống thời quần hùng Tam Quốc.' },
  tamtinh: { L1: ['Đạo', '道', 'dào'], L2: ['Châu', '州', 'zhōu'], L2h: ['Thứ sử', '刺史', 'cìshǐ'], k: 1.1,
    heads: [H('quansat', 'Quan sát sứ', '观察使', 'guānchá shǐ', 'chinh'), H('tietdo', 'Tiết độ sứ', '节度使', 'jiédù shǐ', 'tong')],
    hist: 'Đường Thái Tông chia nước thành 10 đạo (627); về sau Tiết độ sứ nắm binh quyền vùng biên và gây loạn An Sử (755).' },
  bolac: { L1: ['Bộ', '部', 'bù'], L2: ['Lạc', '落', 'luò'], L2h: ['Tù trưởng', '酋长', 'qiúzhǎng'], k: .75,
    heads: [H('hienvuong', 'Hiền vương', '贤王', 'xiánwáng', 'tong')],
    hist: 'Hung Nô chia đất thành tả bộ, hữu bộ do Tả Hiền vương, Hữu Hiền vương cai quản dưới Thiền Vu.' },
  thanquyen: { L1: ['Trấn', '镇', 'zhèn'], L2: ['Quận', '郡', 'jùn'], L2h: ['Quận thủ', '郡守', 'jùnshǒu'], k: .9,
    heads: [H('tranthu', 'Trấn thủ', '镇守', 'zhènshǒu', 'tong'), H('tangquan', 'Tăng quan', '僧官', 'sēngguān', 'tri')],
    hist: 'Ở nước thần quyền, mỗi vùng có quan quân sự và một vị tăng quan cùng cai quản.' },
  conghoaqt: { L1: ['Hành tỉnh', '行省', 'xíngshěng'], L2: ['Quận', '郡', 'jùn'], L2h: ['Quận thủ', '郡守', 'jùnshǒu'], k: 1,
    heads: [H('tongdoc', 'Tổng đốc', '总督', 'zǒngdū', 'chinh'), H('taivu', 'Tài vụ quan', '财务官', 'cáiwù guān', 'tri')],
    hist: 'La Mã chia đất chinh phục thành các tỉnh (provincia) do Tổng đốc cai trị, có quan tài vụ (quaestor) giữ ngân khố.' },
  laphien: { L1: ['Tỉnh', '省', 'shěng'], L2: ['Huyện', '县', 'xiàn'], L2h: ['Huyện trưởng', '县长', 'xiànzhǎng'], k: 1.3,
    heads: [H('trisu', 'Tri sự', '知事', 'zhīshì', 'chinh'), H('nghitruong', 'Nghị trưởng hội đồng tỉnh', '议长', 'yìzhǎng', 'tri')],
    hist: 'Nhật Bản thời Minh Trị bỏ phiên, lập huyện (1871): mỗi huyện (tỉnh) có Tri sự do trung ương cử và hội đồng do dân bầu.' },
  danchu: { L1: ['Bang', '州', 'zhōu'], L2: ['Hạt', '县', 'xiàn'], L2h: ['Hạt trưởng', '县长', 'xiànzhǎng'], k: 1.4,
    heads: [H('thongdoc', 'Thống đốc bang', '州长', 'zhōuzhǎng', 'chinh'), H('nghitruong', 'Chủ tịch nghị viện bang', '州议会议长', 'zhōu yìhuì yìzhǎng', 'tri')],
    hist: 'Nước liên bang như Hoa Kỳ chia thành các bang tự trị: Thống đốc do dân bầu điều hành, nghị viện bang làm luật riêng.' },
  xhcn: { L1: ['Tỉnh', '省', 'shěng'], L2: ['Huyện', '县', 'xiàn'], L2h: ['Chủ tịch huyện', '县长', 'xiànzhǎng'], k: 1.4,
    heads: [H('bithu', 'Bí thư tỉnh ủy', '省委书记', 'shěngwěi shūjì', 'chinh'), H('chutich', 'Chủ tịch tỉnh', '省长', 'shěngzhǎng', 'tri')],
    hist: 'Mỗi tỉnh có Bí thư tỉnh ủy đứng đầu đảng bộ và Chủ tịch Ủy ban nhân dân tỉnh đứng đầu chính quyền – như ở Việt Nam, Trung Quốc ngày nay.' },
  phatxit: { L1: ['Tỉnh', '省', 'shěng'], L2: ['Huyện', '县', 'xiàn'], L2h: ['Huyện trưởng', '县长', 'xiànzhǎng'], k: 1.2,
    heads: [H('tongtran', 'Tổng trấn', '总督', 'zǒngdū', 'tong')], fx: { cap: .2, loy: -2 },
    hist: 'Chế độ phát xít đặt mỗi vùng dưới một Tổng trấn thân tín nắm cả quân lẫn dân – bắt lính nhanh nhưng dân oán.' },
  dangta: { L1: ['Tỉnh', '省', 'shěng'], L2: ['Huyện', '县', 'xiàn'], L2h: ['Huyện trưởng', '县长', 'xiànzhǎng'], k: 1.4,
    heads: [H('bithu', 'Bí thư đảng bộ', '党委书记', 'dǎngwěi shūjì', 'chinh'), H('tinhtruong', 'Tỉnh trưởng', '省长', 'shěngzhǎng', 'tri')],
    hist: 'Đảng tự soạn của bạn đặt ở mỗi tỉnh một Bí thư đảng bộ và một Tỉnh trưởng.' }
};
/* thời Minh, Thanh dùng tên riêng cho thể chế quân chủ */
const MINH = { L1: ['Hành tỉnh', '行省', 'xíngshěng'], L2: ['Phủ', '府', 'fǔ'], L2h: ['Tri phủ', '知府', 'zhīfǔ'], heads: [H('bochinh', 'Bố chính sứ', '布政使', 'bùzhèng shǐ', 'chinh'), H('dochi', 'Đô chỉ huy sứ', '都指挥使', 'dū zhǐhuī shǐ', 'tong')],
  hist: 'Nhà Nguyên lập hành tỉnh; Minh Hồng Vũ chia mỗi tỉnh cho ba ty: Bố chính sứ (dân chính), Đô chỉ huy sứ (quân), Án sát sứ (hình án) – không ai nắm hết quyền.' };
const THANH = { L1: ['Tỉnh', '省', 'shěng'], L2: ['Phủ', '府', 'fǔ'], L2h: ['Tri phủ', '知府', 'zhīfǔ'], heads: [H('tongdoc', 'Tổng đốc', '总督', 'zǒngdū', 'tong'), H('tuanphu', 'Tuần phủ', '巡抚', 'xúnfǔ', 'chinh')],
  hist: 'Nhà Thanh đặt Tổng đốc coi một hoặc vài tỉnh, Tuần phủ coi một tỉnh; nhà Nguyễn ở Việt Nam cũng đặt Tổng đốc, Tuần phủ (từ 1831).' };
export const ADMIN_ERA = { minh: { quanchu: MINH, quanquoc: MINH, tamtinh: MINH }, canlong: { quanchu: THANH, quanquoc: THANH, tamtinh: THANH } };
export const admOf = (reg, scen) => ({ ...(ADMIN[reg] || ADMIN.quanchu), ...(ADMIN_ERA[scen]?.[reg] || {}) });
/* công trình xây hàng loạt (thứ tự hiện trên bảng) */
export const BULK = ['market', 'farm', 'barracks', 'wall', 'yquan', 'hoccung', 'congxuong', 'mo', 'cang', 'nhamay'];

/* ---------- phần 6: tên chức theo thể chế, ban lãnh đạo đảng, buổi họp hằng tháng, kỳ thi tuyển người tài ---------- */
/* thể chế hiện đại (nhóm 'moi') gọi Tam công Cửu khanh theo tên bộ ngành ngày nay */
export const OFFICE_MODERN = {
  thuatuong: ['Thủ tướng', '总理', 'zǒnglǐ'], thaiuy: ['Bộ trưởng Quốc phòng', '国防部长', 'guófáng bùzhǎng'], ngusu: ['Tổng Thanh tra', '监察总长', 'jiānchá zǒngzhǎng'],
  thaithuong: ['Bộ trưởng Giáo dục', '教育部长', 'jiàoyù bùzhǎng'], langtrung: ['Chánh văn phòng', '办公厅主任', 'bàngōngtīng zhǔrèn'], veuy: ['Bộ trưởng Công an', '公安部长', 'gōng\'ān bùzhǎng'],
  thaibo: ['Bộ trưởng Giao thông', '交通部长', 'jiāotōng bùzhǎng'], dinhuy: ['Bộ trưởng Tư pháp', '司法部长', 'sīfǎ bùzhǎng'], dienkhach: ['Bộ trưởng Ngoại giao', '外交部长', 'wàijiāo bùzhǎng'],
  tongchinh: ['Bộ trưởng Nội vụ', '内务部长', 'nèiwù bùzhǎng'], trituc: ['Bộ trưởng Tài chính', '财政部长', 'cáizhèng bùzhǎng'], thieuphu: ['Bộ trưởng Công nghiệp', '工业部长', 'gōngyè bùzhǎng']
};
/* ban lãnh đạo đảng: [khoá, tên Việt, chữ Hán, pinyin, chỉ số, hiệu lực] – vua (người đứng đầu đảng) chỉ cử 3 ghế này, cấp dưới bộ máy tự lo */
const P3 = (a, b, c) => [['tochuc', ...a, 'chinh', 'Bộ máy tự cử người giỏi hơn vào chức cấp dưới; khoa thi ra nhiều người tài hơn.'],
  ['tuyengiao', ...b, 'tri', 'Dân tâm mọi thành cao hơn, ít nổi loạn.'], ['kiemtra', ...c, 'chinh', 'Đất rộng bớt thất thoát, quan lại trung thành hơn.']];
export const PARTY = {
  xhcn: { vi: 'Ban lãnh đạo Đảng', zh: '党中央', py: 'dǎng zhōngyāng', head: ['Tổng Bí thư', '总书记', 'zǒng shūjì'],
    posts: P3(['Trưởng ban Tổ chức Trung ương', '中央组织部长', 'zhōngyāng zǔzhī bùzhǎng'], ['Trưởng ban Tuyên giáo Trung ương', '中央宣传部长', 'zhōngyāng xuānchuán bùzhǎng'], ['Chủ nhiệm Ủy ban Kiểm tra Trung ương', '中央纪委书记', 'zhōngyāng jìwěi shūjì']) },
  dangta: { vi: 'Ban lãnh đạo Đảng', zh: '党中央', py: 'dǎng zhōngyāng', head: ['Chủ tịch Đảng', '党主席', 'dǎng zhǔxí'],
    posts: P3(['Trưởng ban Tổ chức', '组织部长', 'zǔzhī bùzhǎng'], ['Trưởng ban Tuyên truyền', '宣传部长', 'xuānchuán bùzhǎng'], ['Trưởng ban Kiểm tra', '纪检书记', 'jìjiǎn shūjì']) },
  phatxit: { vi: 'Bộ chỉ huy Đảng', zh: '党指挥部', py: 'dǎng zhǐhuībù', head: ['Lãnh tụ', '领袖', 'lǐngxiù'],
    posts: P3(['Tổng thư ký Đảng', '党秘书长', 'dǎng mìshūzhǎng'], ['Bộ trưởng Tuyên truyền', '宣传部长', 'xuānchuán bùzhǎng'], ['Chỉ huy Mật vụ', '秘密警察首脑', 'mìmì jǐngchá shǒunǎo']) },
  danchu: { vi: 'Đảng cầm quyền', zh: '执政党', py: 'zhízhèngdǎng', head: ['Tổng thống', '总统', 'zǒngtǒng'],
    posts: P3(['Chủ tịch đảng cầm quyền', '执政党主席', 'zhízhèngdǎng zhǔxí'], ['Phát ngôn viên Chính phủ', '政府发言人', 'zhèngfǔ fāyánrén'], ['Chủ tịch Ủy ban Đạo đức', '道德委员会主席', 'dàodé wěiyuánhuì zhǔxí']) },
  laphien: { vi: 'Đảng đa số trong Nghị viện', zh: '议会多数党', py: 'yìhuì duōshùdǎng', head: ['Quốc vương', '国王', 'guówáng'],
    posts: P3(['Thủ lĩnh phe đa số', '多数党领袖', 'duōshùdǎng lǐngxiù'], ['Phát ngôn viên Nội các', '内阁发言人', 'nèigé fāyánrén'], ['Chủ tịch Ủy ban Đạo đức Nghị viện', '议会道德委员会主席', 'yìhuì dàodé wěiyuánhuì zhǔxí']) }
};
/* buổi họp hằng tháng nơi người đứng đầu chính phủ trình việc (cùng lúc lưu ván) */
export const MEETING = {
  cu: ['Buổi chầu', '上朝', 'shàngcháo', 'vua lên triều nghe trăm quan tâu việc'],
  bolac: ['Hội nghị bộ lạc', '忽里勒台', 'hūlǐlètái', 'kurultai – các tù trưởng họp bàn'],
  conghoaqt: ['Họp Viện Nguyên lão', '元老院会议', 'yuánlǎoyuàn huìyì', 'hội đồng quý tộc bàn việc nước'],
  laphien: ['Họp Nội các', '内阁会议', 'nèigé huìyì', 'thủ tướng và các bộ trưởng họp'], danchu: ['Họp Nội các', '内阁会议', 'nèigé huìyì', 'tổng thống và các bộ trưởng họp'],
  xhcn: ['Họp Bộ Chính trị', '政治局会议', 'zhèngzhìjú huìyì', 'cơ quan lãnh đạo cao nhất của Đảng họp'], dangta: ['Họp Ban lãnh đạo Đảng', '党中央会议', 'dǎng zhōngyāng huìyì', 'lãnh đạo đảng họp'],
  phatxit: ['Họp Bộ chỉ huy', '最高指挥部会议', 'zuìgāo zhǐhuībù huìyì', 'lãnh tụ triệu tập thuộc hạ']
};
export const meetingOf = reg => MEETING[reg] || MEETING.cu;
export const partyOf = reg => PARTY[reg] || null;
export const isModern = reg => !!REGIMES[reg] && REGIMES[reg].grp === 'moi';
/* kỳ thi tuyển người tài theo thời đại, văn hoá, thể chế */
export const EXAMS = {
  satcu: { vi: 'Sát cử hiếu liêm', zh: '察举孝廉', py: 'chájǔ xiàolián', mean: 'xét chọn, tiến cử người hiếu thảo và liêm khiết', top: ['Hiền lương phương chính', '贤良方正', 'xiánliáng fāngzhèng'], rank: ['Hiếu liêm', '孝廉', 'xiàolián'],
    hist: 'Hán Vũ Đế (năm 134 TCN) lệnh các quận mỗi năm tiến cử người "hiếu liêm" lên triều – lối chọn quan chủ yếu của nhà Hán.' },
  cuupham: { vi: 'Cửu phẩm trung chính', zh: '九品中正', py: 'jiǔpǐn zhōngzhèng', mean: 'quan Trung chính chấm người tài theo chín bậc', top: ['Thượng thượng phẩm', '上上品', 'shàngshàng pǐn'], rank: ['Thượng phẩm', '上品', 'shàngpǐn'],
    hist: 'Trần Quần đặt ra năm 220 dưới thời Tào Phi: mỗi quận có quan Trung chính xếp người tài vào chín phẩm để bổ làm quan.' },
  khoacu: { vi: 'Khoa cử', zh: '科举', py: 'kējǔ', mean: 'thi chữ và thi võ để chọn quan', top: ['Trạng nguyên', '状元', 'zhuàngyuán'], rank: ['Tiến sĩ', '进士', 'jìnshì'],
    vo: [['Võ trạng nguyên', '武状元', 'wǔ zhuàngyuán'], ['Võ tiến sĩ', '武进士', 'wǔ jìnshì']], sec: [['Bảng nhãn', '榜眼', 'bǎngyǎn'], ['Thám hoa', '探花', 'tànhuā']],
    hist: 'Khoa cử bắt đầu từ nhà Tùy (năm 605), thịnh thời Đường, Tống, Minh, Thanh. Ở Đại Việt khoa thi đầu tiên mở năm 1075 thời Lý Nhân Tông.' },
  tuyenchon: { vi: 'Tuyển chọn nhân tài', zh: '选拔人才', py: 'xuǎnbá réncái', mean: 'thử tài và chọn người giỏi ra làm việc', top: ['Đỗ đầu', '魁首', 'kuíshǒu'], rank: ['Trúng tuyển', '录取', 'lùqǔ'],
    hist: 'Mỗi nền văn minh có lối chọn người riêng: La Mã bầu quan theo nấc thang danh vọng (cursus honorum), các triều Hồi giáo lập trường madrasa, châu Âu có đại học từ thế kỷ 11.' },
  congchuc: { vi: 'Thi tuyển công chức', zh: '公务员考试', py: 'gōngwùyuán kǎoshì', mean: 'thi viết, phỏng vấn để vào làm việc nhà nước', top: ['Thủ khoa', '状元', 'zhuàngyuán'], rank: ['Trúng tuyển', '录取', 'lùqǔ'],
    vo: [['Thủ khoa trường võ bị', '军校状元', 'jūnxiào zhuàngyuán'], ['Sĩ quan tốt nghiệp', '军校毕业', 'jūnxiào bìyè']],
    hist: 'Anh mở thi tuyển công chức năm 1855 sau bản báo cáo Northcote–Trevelyan – chịu ảnh hưởng từ khoa cử Trung Hoa; ngày nay gần như mọi nước đều thi tuyển công chức.' }
};
export function examOf(reg, scen, culture) {
  if (isModern(reg)) return EXAMS.congchuc;
  const sino = ['han', 'viet', 'coloa', 'wa', 'yi', ''].includes(culture || '');
  if (!sino) return EXAMS.tuyenchon;
  if (scen === 'minh' || scen === 'canlong') return EXAMS.khoacu;
  if (scen === 'tamquoc') return EXAMS.cuupham;
  return EXAMS.satcu;
}
