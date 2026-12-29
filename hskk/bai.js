/* =====================================================================
   GIÁO TRÌNH NÓI HSK CẤP 3 (口试 kǒushì – thi nói) · nội dung bài
   Đúng khuôn đề thi nói cấp 3 đang dùng: 8 câu nhắc lại, 5 tranh, 2 câu hỏi (chinesetest.cn/HSKK/1).
   Câu tự soạn để luyện, KHÔNG phải đề thi chính thức. Muốn thêm câu thì sửa ở đây, rồi: node tools/test/hskk-bai.js
   - manh: 'chữ|pinyin từng chữ|thanh khi NÓI|nghĩa'. Pinyin viết như sách (一/不 đã đổi thanh, hai thanh 3 giữ nguyên);
     cột thanh là thanh nghe được thật (你好 → 2 3), dùng để vẽ sóng. 0 = thanh nhẹ.
   - t: mã tệp giọng trong tieng/ ; mốc từng chữ nằm ở moc.js
   ===================================================================== */
export const NHAC = [
  { t: 'n1', vi: 'Hôm nay thời tiết rất đẹp.', manh: ['今天|jīn tiān|1 1|hôm nay', '天气|tiān qì|1 4|thời tiết', '很好|hěn hǎo|2 3|rất đẹp'],
    meo: 'Hai thanh 3 đi liền: 很好 viết hěn hǎo, đọc hén hǎo.', bay: 'Trò hay đọc 很 thấp rồi 好 thấp, nghe như hai bước hụt. Cho nói riêng “hén hǎo” ba lần rồi ghép lại cả câu. 天 giữ cao và phẳng, đừng hạ như dấu huyền.' },
  { t: 'n2', vi: 'Hộ chiếu của tôi không thấy đâu nữa.', manh: ['我的|wǒ de|3 0|của tôi', '护照|hù zhào|4 4|hộ chiếu', '不见了|bú jiàn le|2 4 0|không thấy nữa'],
    meo: '不 đứng trước thanh 4 thì lên giọng: bú jiàn.', bay: '护照 là hai thanh 4 liền: cả hai đều phải rơi, chữ sau hay bị ngang. zh trong zhào cong lưỡi, không phải “ch” của 茶.' },
  { t: 'n3', vi: 'Xin hỏi, gần đây có ngân hàng không?', manh: ['请问|qǐng wèn|3 4|xin hỏi', '附近|fù jìn|4 4|gần đây', '有银行吗|yǒu yín háng ma|3 2 2 0|có ngân hàng không'],
    meo: 'Câu hỏi với 吗: chữ 吗 nhẹ và ngắn, đừng kéo lên như tiếng Việt.', bay: '行 ở đây đọc háng (hàng), không đọc xíng. 银 là yín, khép miệng ở -n; 行 là háng, mở họng ở -ng.' },
  { t: 'n4', vi: 'Sáng nào tôi cũng dậy lúc bảy giờ.', manh: ['我每天早上|wǒ měi tiān zǎo shang|2 3 1 3 0|mỗi sáng tôi', '七点|qī diǎn|1 2|bảy giờ', '起床|qǐ chuáng|3 2|ngủ dậy'],
    meo: 'Thời gian đứng trước việc làm: 七点起床, không nói 起床七点.', bay: 'z trong zǎo đặt đầu lưỡi sau răng, không cong. ch trong chuáng cong lưỡi và bật hơi. Hai chỗ có 3 cộng 3: wó měi và dián qǐ.' },
  { t: 'n5', vi: 'Anh ấy vừa uống trà vừa đọc sách.', manh: ['他|tā|1|anh ấy', '一边喝茶|yì biān hē chá|4 1 1 2|vừa uống trà', '一边看书|yì biān kàn shū|4 1 4 1|vừa đọc sách'],
    meo: '一边… 一边…: hai việc cùng lúc. 一 trước thanh 1 đọc rơi: yì biān.', bay: '喝 hē không phải “hơ” cao: môi dẹt, giữ phẳng. 书 shū cong lưỡi, tròn môi, giữ cao tới hết câu, chỗ này trò hay để tụt giọng.' },
  { t: 'n6', vi: 'Phòng này yên tĩnh hơn phòng kia.', manh: ['这个房间|zhè ge fáng jiān|4 0 2 1|phòng này', '比那个房间|bǐ nà ge fáng jiān|3 4 0 2 1|so với phòng kia', '安静|ān jìng|1 4|yên tĩnh'],
    meo: 'So sánh: A 比 B + tính từ. Không thêm 很 vào giữa.', bay: '房 là fáng có -ng, 间 là jiān có -n: để ý đuôi. 安静 ān jìng thì ngược lại, -n trước, -ng sau.' },
  { t: 'n7', vi: 'Vì trời mưa nên chúng tôi không đi leo núi.', manh: ['因为下雨|yīn wèi xià yǔ|1 4 4 3|vì trời mưa', '所以我们|suǒ yǐ wǒ men|2 3 3 0|nên chúng tôi', '没去爬山|méi qù pá shān|2 4 2 1|không đi leo núi'],
    meo: '因为… 所以…: tiếng Trung thường nói đủ cả hai vế.', bay: '雨 yǔ và 去 qù là ü: nói “i” rồi chu môi lại, không phải “u”. 没 dùng cho việc đã qua, không dùng 不去 ở đây.' },
  { t: 'n8', vi: 'Cuối tuần tôi định cùng bạn đi biển.', manh: ['周末|zhōu mò|1 4|cuối tuần', '我打算|wǒ dǎ suàn|2 3 4|tôi định', '跟朋友一起|gēn péng you yì qǐ|1 2 0 4 3|cùng với bạn', '去海边|qù hǎi biān|4 3 1|đi biển'],
    meo: 'Cùng ai thì đặt trước việc: 跟朋友一起 + 去海边.', bay: 'Câu dài nhất, cho nói theo bốn mảnh rồi mới nối. p trong péng bật hơi mạnh, đưa tờ giấy trước miệng phải thấy rung.' }
];

/* canh: khoá cảnh 3D trong canh.js · diem: chỗ chạm trong cảnh [khoá điểm, chữ, pinyin, nghĩa, vai trò] theo đúng thứ tự câu */
export const TRANH = [
  { canh: 'mua', ten: 'Trời mưa', diem: [['may', '下雨了', 'xià yǔ le', 'trời mưa rồi', 'Có gì'], ['nguoi', '她', 'tā', 'cô ấy', 'Ai'], ['duong', '在路边', 'zài lù biān', 'ở bên đường', 'Ở đâu'], ['xe', '等出租车', 'děng chū zū chē', 'đợi taxi', 'Làm gì']],
    dat: { t: 't1a', zh: '她在等车。', py: 'Tā zài děng chē.', vi: 'Cô ấy đang đợi xe.' }, tot: { t: 't1b', zh: '下雨了，她在路边等出租车。', py: 'Xià yǔ le, tā zài lù biān děng chūzūchē.', vi: 'Trời mưa rồi, cô ấy đợi taxi ở bên đường.' },
    sai: ['她等出租车在路边。', 'Người Việt nói việc trước, chỗ sau. Tiếng Trung đặt chỗ trước việc: 在路边等.'], hoi: ['天气怎么样？', 'Tiānqì zěnmeyàng?', 'Thời tiết thế nào?'] },
  { canh: 'vanphong', ten: 'Ở văn phòng', diem: [['nguoi', '他', 'tā', 'anh ấy', 'Ai'], ['ban', '在办公室', 'zài bàn gōng shì', 'ở văn phòng', 'Ở đâu'], ['dt', '打电话', 'dǎ diàn huà', 'gọi điện thoại', 'Làm gì'], ['mat', '很着急', 'hěn zháo jí', 'rất sốt ruột', 'Thế nào']],
    dat: { t: 't2a', zh: '他在打电话。', py: 'Tā zài dǎ diànhuà.', vi: 'Anh ấy đang gọi điện.' }, tot: { t: 't2b', zh: '他在办公室打电话，看起来很着急。', py: 'Tā zài bàngōngshì dǎ diànhuà, kàn qǐlai hěn zháojí.', vi: 'Anh ấy gọi điện ở văn phòng, trông rất sốt ruột.' },
    sai: ['他是很着急。', 'Tính từ không cần 是. Nói thẳng 他很着急.'], hoi: ['他怎么了？', 'Tā zěnme le?', 'Anh ấy làm sao thế?'] },
  { canh: 'thuyen', ten: 'Trên thuyền', diem: [['nguoi', '他们', 'tā men', 'họ', 'Ai'], ['thuyen', '在船上', 'zài chuán shang', 'trên thuyền', 'Ở đâu'], ['tra', '一边喝茶', 'yì biān hē chá', 'vừa uống trà', 'Làm gì'], ['bien', '一边看大海', 'yì biān kàn dà hǎi', 'vừa ngắm biển', 'Làm gì nữa']],
    dat: { t: 't3a', zh: '他们在喝茶。', py: 'Tāmen zài hē chá.', vi: 'Họ đang uống trà.' }, tot: { t: 't3b', zh: '他们在船上一边喝茶，一边看大海。', py: 'Tāmen zài chuán shang yìbiān hē chá, yìbiān kàn dàhǎi.', vi: 'Họ ở trên thuyền, vừa uống trà vừa ngắm biển.' },
    sai: ['他们喝茶和看大海。', '和 chỉ nối người hoặc vật, không nối hai việc. Hai việc cùng lúc thì dùng 一边… 一边….'], hoi: ['他们在哪儿？', 'Tāmen zài nǎr?', 'Họ đang ở đâu?'] },
  { canh: 'khachsan', ten: 'Tới khách sạn', diem: [['khach', '客人', 'kè rén', 'khách', 'Ai'], ['cua', '到了酒店', 'dào le jiǔ diàn', 'tới khách sạn rồi', 'Chuyện gì'], ['nv', '服务员', 'fú wù yuán', 'nhân viên phục vụ', 'Ai nữa'], ['vali', '帮他拿行李', 'bāng tā ná xíng li', 'giúp ông ấy cầm hành lý', 'Làm gì']],
    dat: { t: 't4a', zh: '服务员在帮助客人。', py: 'Fúwùyuán zài bāngzhù kèrén.', vi: 'Nhân viên đang giúp khách.' }, tot: { t: 't4b', zh: '客人到了酒店，服务员帮他拿行李。', py: 'Kèrén dào le jiǔdiàn, fúwùyuán bāng tā ná xíngli.', vi: 'Khách tới khách sạn, nhân viên giúp ông ấy cầm hành lý.' },
    sai: ['服务员帮忙客人。', '帮忙 không có người đứng sau. Nói 帮助客人 hoặc 帮客人 + việc.'], hoi: ['服务员在做什么？', 'Fúwùyuán zài zuò shénme?', 'Nhân viên đang làm gì?'] },
  { canh: 'sinhnhat', ten: 'Sinh nhật', diem: [['banh', '今天', 'jīn tiān', 'hôm nay', 'Khi nào'], ['ba', '是奶奶的生日', 'shì nǎi nai de shēng rì', 'là sinh nhật bà', 'Chuyện gì'], ['nha', '大家', 'dà jiā', 'mọi người', 'Ai'], ['vui', '都很高兴', 'dōu hěn gāo xìng', 'đều rất vui', 'Thế nào']],
    dat: { t: 't5a', zh: '今天是奶奶的生日。', py: 'Jīntiān shì nǎinai de shēngrì.', vi: 'Hôm nay là sinh nhật bà.' }, tot: { t: 't5b', zh: '今天是奶奶的生日，大家都很高兴。', py: 'Jīntiān shì nǎinai de shēngrì, dàjiā dōu hěn gāoxìng.', vi: 'Hôm nay là sinh nhật bà, mọi người đều rất vui.' },
    sai: ['都大家很高兴。', '都 đứng sau người, trước 很: 大家都很高兴.'], hoi: ['今天是什么日子？', 'Jīntiān shì shénme rìzi?', 'Hôm nay là ngày gì?'] }
];

/* nhip: năm nhịp cầu; mỗi nhịp có các cách nói thay nhau, cùng số thứ tự là cùng một câu chuyện */
const N = (viec, viecVi, cach) => ({ viec, viecVi, cach: cach.map(([t, zh, py, vi]) => ({ t, zh, py, vi })) });
export const HOI = [
  { t: 'h1', zh: '请介绍一下你最好的朋友。', py: 'Qǐng jièshào yíxià nǐ zuì hǎo de péngyou.', vi: 'Hãy giới thiệu một chút về người bạn thân nhất của bạn.', chon: ['Bạn nam 阿东', 'Bạn nữ 小兰'], nhip: [
    N('Trả lời thẳng', 'Là ai', [['h1a1', '我最好的朋友叫阿东。', 'Wǒ zuì hǎo de péngyou jiào Ādōng.', 'Bạn thân nhất của tôi tên là A Đông.'], ['h1b1', '我最好的朋友叫小兰。', 'Wǒ zuì hǎo de péngyou jiào Xiǎolán.', 'Bạn thân nhất của tôi tên là Tiểu Lan.']]),
    N('Nói thêm', 'Người thế nào', [['h1a2', '他个子很高，也很热情。', 'Tā gèzi hěn gāo, yě hěn rèqíng.', 'Cậu ấy cao, lại rất nhiệt tình.'], ['h1b2', '她很聪明，也很努力。', 'Tā hěn cōngming, yě hěn nǔlì.', 'Cô ấy thông minh, lại rất chăm.']]),
    N('Kể chuyện', 'Quen nhau thế nào', [['h1a3', '我们是上大学的时候认识的。', 'Wǒmen shì shàng dàxué de shíhou rènshi de.', 'Chúng tôi quen nhau hồi học đại học.'], ['h1b3', '我们是工作的时候认识的。', 'Wǒmen shì gōngzuò de shíhou rènshi de.', 'Chúng tôi quen nhau lúc đi làm.']]),
    N('Vì sao', 'Vì sao thân', [['h1a4', '因为他常常帮助我，所以我很喜欢他。', 'Yīnwèi tā chángcháng bāngzhù wǒ, suǒyǐ wǒ hěn xǐhuan tā.', 'Vì cậu ấy hay giúp tôi nên tôi rất quý cậu ấy.'], ['h1b4', '因为她常常听我说话，所以我很喜欢她。', 'Yīnwèi tā chángcháng tīng wǒ shuōhuà, suǒyǐ wǒ hěn xǐhuan tā.', 'Vì cô ấy hay nghe tôi tâm sự nên tôi rất quý cô ấy.']]),
    N('Chốt lại', 'Mong muốn', [['h1a5', '我希望我们一直是好朋友。', 'Wǒ xīwàng wǒmen yìzhí shì hǎo péngyou.', 'Tôi mong chúng tôi mãi là bạn tốt.']]) ],
    luu: '是……的 dùng để nói quen nhau khi nào, ở đâu: 我们是上大学的时候认识的. Trò hay bỏ mất chữ 的 ở cuối.' },
  { t: 'h2', zh: '周末你喜欢做什么？为什么？', py: 'Zhōumò nǐ xǐhuan zuò shénme? Wèishénme?', vi: 'Cuối tuần bạn thích làm gì? Vì sao?', chon: ['Đi biển', 'Nấu ăn', 'Chơi bóng'], nhip: [
    N('Trả lời thẳng', 'Thích gì', [['h2a1', '周末我最喜欢去海边玩儿。', 'Zhōumò wǒ zuì xǐhuan qù hǎibiān wánr.', 'Cuối tuần tôi thích nhất là đi biển chơi.'], ['h2b1', '周末我最喜欢在家做饭。', 'Zhōumò wǒ zuì xǐhuan zài jiā zuò fàn.', 'Cuối tuần tôi thích nhất là ở nhà nấu ăn.'], ['h2c1', '周末我最喜欢跟朋友打球。', 'Zhōumò wǒ zuì xǐhuan gēn péngyou dǎ qiú.', 'Cuối tuần tôi thích nhất là chơi bóng với bạn.']]),
    N('Nói thêm', 'Khi nào', [['h2a2', '我一般星期六早上去。', 'Wǒ yìbān xīngqīliù zǎoshang qù.', 'Tôi thường đi sáng thứ Bảy.'], ['h2b2', '我一般星期天中午做。', 'Wǒ yìbān xīngqītiān zhōngwǔ zuò.', 'Tôi thường nấu trưa Chủ nhật.'], ['h2c2', '我们一般星期六下午打。', 'Wǒmen yìbān xīngqīliù xiàwǔ dǎ.', 'Chúng tôi thường chơi chiều thứ Bảy.']]),
    N('Vì sao', 'Vì sao thích', [['h2a3', '因为平时工作很忙，所以周末我想好好休息。', 'Yīnwèi píngshí gōngzuò hěn máng, suǒyǐ zhōumò wǒ xiǎng hǎohāo xiūxi.', 'Vì ngày thường bận nên cuối tuần tôi muốn nghỉ cho đã.']]),
    N('Ví dụ', 'Một lần cụ thể', [['h2a4', '比如，上个周末我们在海边看了日出。', 'Bǐrú, shàng ge zhōumò wǒmen zài hǎibiān kàn le rìchū.', 'Ví dụ cuối tuần trước chúng tôi ngắm mặt trời mọc ở biển.'], ['h2b4', '比如，上个周末我做了三个菜，大家都说好吃。', 'Bǐrú, shàng ge zhōumò wǒ zuò le sān ge cài, dàjiā dōu shuō hǎochī.', 'Ví dụ cuối tuần trước tôi nấu ba món, ai cũng khen ngon.'], ['h2c4', '比如，上个周末我们打了两个小时的球。', 'Bǐrú, shàng ge zhōumò wǒmen dǎ le liǎng ge xiǎoshí de qiú.', 'Ví dụ cuối tuần trước chúng tôi chơi bóng hai tiếng.']]),
    N('Chốt lại', 'Cảm thấy', [['h2a5', '所以每个周末我都过得很开心。', 'Suǒyǐ měi ge zhōumò wǒ dōu guò de hěn kāixīn.', 'Cho nên cuối tuần nào tôi cũng rất vui.']]) ],
    luu: 'Đề hỏi hai ý, 做什么 và 为什么. Trả lời thiếu 为什么 là mất nửa bài, nên nhịp 3 luôn bắt đầu bằng 因为.' }
];
/** mọi câu có tệp giọng: mã → câu */
export function moiCau() { const r = {}; for (const c of NHAC) r[c.t] = tach(c).map(x => x.z).join(''); for (const c of TRANH) for (const x of [c.dat, c.tot]) r[x.t] = x.zh; for (const h of HOI) { r[h.t] = h.zh; for (const n of h.nhip) for (const x of n.cach) r[x.t] = x.zh; } return r; }
/** câu nhắc lại → từng chữ {z, p, th, m: số mảnh} */
export function tach(c) { const r = []; c.manh.forEach((s, m) => { const [z, p, th] = s.split('|'), P = p.split(' '), H = th.split(' '); [...z].forEach((k, i) => r.push({ z: k, p: P[i], th: +H[i], m })); }); return r; }
