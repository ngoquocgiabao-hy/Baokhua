/* =====================================================================
   PHIM TƯƠNG TÁC "BỨC THƯ PHÒNG 203" 二零三号房的信 èr líng sān hào fáng de xìn (v11 · 29/12/2026)
   12 tập, mỗi tập ứng với 1 chương Hành trình (STORY c1–c12), 1 ca trực (ca-data.js) và 1 dòng thư.
   Truyện hư cấu. Bà không biết tiếng Trung; người chơi học tới đâu thì đọc được thư tới đó.
   THU : 12 dòng thư {zh, py, vi, tu: [[chữ, pinyin, nghĩa]…], nhieu: [2 cách hiểu sai]}
   TAP : 12 tập {vi, zh, py, moc (câu mời xem), buoc: […]}; mỗi bước là {phim:[lệnh…]} | {ca:n} | {tro:'xiao'|'chill'} | {thu:n} | {noi:'mã cảnh nói'} (người chơi nói ra miệng, noi.html)
   Lệnh phim (chạy lần lượt, hotel/phim.js đọc):
     ['canh', nơi, {gio, mua, dan, ks:{star, floors, open, own}, den:[ô cửa sổ], xua, cua, bui, aomua: 1 áo mưa vàng còn treo trên móc (hồi tưởng), 2 áo đã trả về, thấy chữ thêu HẢI trong cổ; dien}]   nơi: pho | phong | thuyen
     ['dat', vai, x, z, hướng°, {ngoi, nam, tren, khongvali, act}] · ['di', vai, x, z, tốc độ] · ['doi', vai…] · ['quay', vai, hướng°] · ['lam', vai, động tác, giây]
     ['may', [máy], [nhìn], góc, {p, l, s, fov, phong, tren, theo}] · ['lia', [máy], [nhìn], giây, góc]
     ['ke', lời dẫn, người kể?] · ['viet', vai, câu tiếng Việt, {m, c}] (chỉ bà có giọng Việt: 'ke' ghi thêm 'ba' là bà kể; thu bằng tools/phim/giong_viet.py) · ['noi', vai, chữ, pinyin, nghĩa, {m, c, d}]
     ['kin', vai, chữ, dòng hiện ra, {m, c, d, xa}]   câu nhân vật chưa hiểu: chỉ nghe tiếng, KHÔNG hiện chữ Hán (giải nghĩa ở tập 9)
       m: nét mặt (KIEU trong w-mat.js) · c: cử chỉ (CU trong w-nguoi.js) · d: lời dặn diễn cảm cho giọng đọc (tools/phim/giong.py) · xa: tiếng vọng từ xa
     ['mat', vai, nét mặt, giây] · ['cu', vai, cử chỉ] · ['nhin', vai, vai khác | [x, y, z] | null] · ['cui', vai, độ] · ['nghieng', vai, độ]
     ['moMan'] màn tên phim, chạm để bật tiếng · ['moThu'] chạm chữ đầu tiên của bức thư
     ['chon', tình huống, [[chữ, pinyin, nghĩa]…] (câu đầu là câu đúng), [phản ứng khi chọn sai…]] · ['cham', [x,y,z], nhãn, [chữ, pinyin, nghĩa]]
     ['manh', n] câu của bà: n mảnh đã nghe ra (tập 2: 来, tập 4: 我, tập 6: 回, tập 9: 一定)
     ['dien', 0–1, giây] mất điện hoặc có điện lại cả phố (canh cũng nhận dien: 0) · ['dentay', vai, 0|1] cầm đèn trên tay
     coao: Tiểu Vũ không mặc áo mưa (đã trả áo ở tập 8), cùng giọng với co
     ['chu', chữ, pinyin, nghĩa] · ['nghi', giây] · ['tieng', tên] · ['fx', tên, …] · ['den', ô, bật] · ['denphong', bật] · ['gio', giờ] · ['mua', 0–1] · ['cua', 0|1] · ['ks', {…}]
   Kiểm: node tools/test/phim-data.js
   ===================================================================== */
(function (root) {
  'use strict';
  const O203 = 5;   // ô cửa sổ phòng 203: tầng ngay trên sảnh, phòng thứ ba, ngay trên cửa chính
  const THU = [
    { zh: '阿姨，您好！我是小林。', py: 'Āyí, nín hǎo! Wǒ shì Xiǎo Lín.', vi: 'Chào cô ạ! Cháu là Tiểu Lâm.', tu: [['您好', 'nín hǎo', 'xin chào (lễ phép)'], ['我', 'wǒ', 'tôi, cháu'], ['是', 'shì', 'là']], nhieu: ['Tạm biệt cô! Cháu đi tìm Tiểu Lâm.', 'Cô ơi, cô có phải Tiểu Lâm không?'] },
    { zh: '下龙湾很大，雨也很大。', py: 'Xiàlóng Wān hěn dà, yǔ yě hěn dà.', vi: 'Vịnh Hạ Long rất lớn, mưa cũng rất to.', tu: [['下龙湾', 'Xiàlóng Wān', 'vịnh Hạ Long'], ['很', 'hěn', 'rất'], ['大', 'dà', 'to, lớn'], ['雨', 'yǔ', 'mưa']], nhieu: ['Vịnh Hạ Long nhỏ, nhưng thuyền rất to.', 'Hôm nay ở vịnh Hạ Long không có mưa.'] },
    { zh: '我在二零三号房住了三天。', py: 'Wǒ zài èr líng sān hào fáng zhù le sān tiān.', vi: 'Cháu đã ở phòng 203 ba ngày.', tu: [['二零三', 'èr líng sān', '2 – 0 – 3'], ['住', 'zhù', 'ở'], ['三天', 'sān tiān', 'ba ngày']], nhieu: ['Cháu chờ ở bến xe hai ngày.', 'Phòng 203 có ba người ở.'] },
    { zh: '我很累，您给了我一杯热水。', py: 'Wǒ hěn lèi, nín gěi le wǒ yì bēi rèshuǐ.', vi: 'Cháu rất mệt, cô đưa cho cháu một cốc nước nóng.', tu: [['累', 'lèi', 'mệt'], ['给', 'gěi', 'cho, đưa'], ['一杯', 'yì bēi', 'một cốc'], ['热水', 'rèshuǐ', 'nước nóng']], nhieu: ['Cô rất mệt, cháu mời cô uống trà.', 'Trời nóng quá, cháu muốn uống nước đá.'] },
    { zh: '您看我，我看您，我们都笑了。', py: 'Nín kàn wǒ, wǒ kàn nín, wǒmen dōu xiào le.', vi: 'Cô nhìn cháu, cháu nhìn cô, rồi cả hai cùng cười.', tu: [['看', 'kàn', 'nhìn'], ['我们', 'wǒmen', 'chúng ta'], ['都', 'dōu', 'đều'], ['笑', 'xiào', 'cười']], nhieu: ['Cô không nhìn cháu, cháu rất buồn.', 'Chúng ta cùng đi xem hang động.'] },
    { zh: '我很想家。我家在哪儿？在海那边。', py: 'Wǒ hěn xiǎng jiā. Wǒ jiā zài nǎr? Zài hǎi nàbiān.', vi: 'Cháu rất nhớ nhà. Nhà cháu ở đâu? Ở bên kia biển.', tu: [['想家', 'xiǎng jiā', 'nhớ nhà'], ['在哪儿', 'zài nǎr', 'ở đâu'], ['海', 'hǎi', 'biển'], ['那边', 'nàbiān', 'bên kia']], nhieu: ['Cháu muốn mua một ngôi nhà gần biển.', 'Nhà cháu ở trên thuyền, cạnh làng chài.'] },
    { zh: '那天早上，我的女儿出生了。', py: 'Nà tiān zǎoshang, wǒ de nǚ\'ér chūshēng le.', vi: 'Sáng hôm đó, con gái cháu chào đời.', tu: [['早上', 'zǎoshang', 'buổi sáng'], ['女儿', 'nǚ\'ér', 'con gái'], ['出生', 'chūshēng', 'ra đời']], nhieu: ['Mỗi sáng, con gái cháu đi làm.', 'Sáng hôm đó, cháu tan ca về nhà.'] },
    { zh: '我问多少钱，您说不要钱。', py: 'Wǒ wèn duōshao qián, nín shuō bú yào qián.', vi: 'Cháu hỏi bao nhiêu tiền, cô nói không lấy tiền.', tu: [['问', 'wèn', 'hỏi'], ['多少钱', 'duōshao qián', 'bao nhiêu tiền'], ['说', 'shuō', 'nói'], ['不要', 'bú yào', 'không cần, không lấy']], nhieu: ['Cô hỏi cháu có tiền không, cháu nói có.', 'Cháu nói đắt quá, cô bớt cho một chút.'] },
    { zh: '雨已经停了，现在我要坐船回家。', py: 'Yǔ yǐjīng tíng le, xiànzài wǒ yào zuò chuán huí jiā.', vi: 'Mưa đã tạnh, bây giờ cháu phải đi tàu về nhà.', tu: [['已经', 'yǐjīng', 'đã'], ['停', 'tíng', 'dừng, tạnh'], ['现在', 'xiànzài', 'bây giờ'], ['坐船', 'zuò chuán', 'đi tàu thuyền'], ['回家', 'huí jiā', 'về nhà']], nhieu: ['Mưa vẫn to, thuyền chưa thể rời bến.', 'Trước đây cháu hay đi xe về nhà.'] },
    { zh: '谢谢您照顾我。', py: 'Xièxie nín zhàogù wǒ.', vi: 'Cảm ơn cô đã chăm sóc cháu.', tu: [['谢谢', 'xièxie', 'cảm ơn'], ['照顾', 'zhàogù', 'chăm sóc']], nhieu: ['Cảm ơn cô đã bán vé tàu cho cháu.', 'Xin lỗi, cháu không chăm sóc được cô.'] },
    { zh: '因为那天下雨，所以她叫小雨。', py: 'Yīnwèi nà tiān xià yǔ, suǒyǐ tā jiào Xiǎoyǔ.', vi: 'Vì hôm đó trời mưa, nên con bé tên là Tiểu Vũ (mưa nhỏ).', tu: [['因为…所以…', 'yīnwèi… suǒyǐ…', 'vì… nên…'], ['下雨', 'xià yǔ', 'trời mưa'], ['她叫', 'tā jiào', 'cô ấy tên là'], ['小雨', 'Xiǎoyǔ', 'mưa nhỏ']], nhieu: ['Vì trời mưa nên con bé không đến được.', 'Hôm đó mưa nhỏ nên cháu vẫn ra khơi.'] },
    { zh: '等她长大，我们一定来看您。', py: 'Děng tā zhǎngdà, wǒmen yídìng lái kàn nín.', vi: 'Đợi con bé lớn, nhất định cha con cháu sẽ đến thăm cô.', tu: [['等', 'děng', 'đợi'], ['长大', 'zhǎngdà', 'lớn lên'], ['一定', 'yídìng', 'nhất định'], ['来看您', 'lái kàn nín', 'đến thăm cô']], nhieu: ['Khi nào cô khoẻ, mời cô sang nhà cháu.', 'Con bé lớn rồi, không muốn đi nữa.'] }
  ];

  /* bối cảnh hay dùng */
  const KS0 = { star: 1, floors: 2, open: false, own: {} }, KS1 = { star: 1, floors: 2, open: true, own: { lantern: 1 } }, KS2 = { star: 2, floors: 2, open: true, own: { lantern: 1, palm: 1 } }, KS3 = { star: 3, floors: 3, open: true, own: { lantern: 1, palm: 1, umbrella: 1, sign: 1 } }, KS5 = { star: 5, floors: 5, open: true, own: { lantern: 1, palm: 1, umbrella: 1, sign: 1, lights: 1, pool: 1, garden: 1, restaurant: 1, boat: 1, lift: 1 } };
  const XUA = { star: 1, floors: 2, open: true, own: {} };
  const CUA = [9.25, 1.4, 8.6];
  /* phòng 203: toàn cảnh, cận giường, cận bàn */
  const P_TOAN = ['may', [.2, 1.75, 6.2], [-.1, 1.15, -1.2], 36, { phong: 1, p: [.1, 1.6, 5.3], s: 9 }];

  const TAP = [
    /* ============ TẬP 1 ============ */
    { vi: 'Câu nói trên tàu', zh: '灯亮了', py: 'dēng liàng le', moc: 'Hơn hai mươi năm, bà nhớ đúng một câu tiếng Trung. Mà bà không hiểu.', buoc: [
      { phim: [
        ['moMan'],
        ['canh', 'thuyen', { gio: 17.1, xua: 1, x: -3, z: 41, goc: -14, v: .55 }], ['tieng', 'song'],
        ['dat', 'lamao', 2.55, .2, 175, { tren: 'thuyen', khongvali: 1 }], ['dat', 'batre', -1.2, 26.8, 0], ['mat', 'lamao', 'rung'], ['mat', 'batre', 'lo'], ['nhin', 'lamao', 'batre'], ['nhin', 'batre', 'lamao'],
        ['may', [-3.9, 1.75, 22.2], [-1.7, 1.45, 32], 36, { p: [-3.3, 1.6, 22.9], s: 7, vao: ['batre'] }],
        ['ke', 'Hơn hai mươi năm rồi cháu ạ. Hôm ấy, tàu rời bến.', 'ba'],
        ['may', [1.5, 1.5, -4.2], [2.5, 1.35, .2], 27, { tren: 'thuyen', p: [1.8, 1.46, -3.1], s: 6, vao: ['lamao'] }], ['cu', 'lamao', 'vay2'],
        ['kin', 'lamao', '阿姨！我一定回来！', '???', { m: 'goi', xa: 1, d: '站在离岸的船上，对着岸边的恩人放声大喊，声音发颤，忍着眼泪，非常不舍' }],
        ['may', [-.2, 1.45, 30.4], [-1.2, 1.2, 26.8], 27, { vao: ['batre'] }], ['mat', 'batre', 'ngac'], ['viet', 'batre', 'Cậu bảo gì cơ? Cô nghe chả hiểu!', { c: 'chemieng' }],
        ['may', [2.9, 1.5, -2.6], [2.55, 1.42, .2], 23, { tren: 'thuyen', p: [2.8, 1.46, -2.1], s: 5, vao: ['lamao'] }],
        ['kin', 'lamao', '我一定回来！', '???', { m: 'goi', xa: 1, d: '用尽全身力气大声喊，哽咽，带着哭腔，坚定地许下承诺' }],
        ['tieng', 'coi'], ['may', [2.4, 2.1, 20.6], [-1.5, 1.7, 34], 38, { p: [2.4, 2.9, 19.4], l: [-1.5, 2.1, 36], s: 7, vao: ['batre'] }], ['cu', 'batre', 'vay2'],
        ['ke', 'Cậu ấy gào đúng một câu. Rồi tàu đi khuất.', 'ba'],
        ['chuyen'],
        ['canh', 'phong', { gio: 21, mua: 1 }], ['tieng', 'mua'], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['dat', 'abao', .42, -.25, -75, { tren: 'phong' }], ['mat', 'ba', 'buon'], ['nhin', 'ba', [.2, 1.7, -2.4]],
        ['may', [1.5, 1.5, 4.6], [-.1, 1.12, -.6], 32, { phong: 1, p: [1.15, 1.42, 3.7], s: 8, vao: ['ba', 'abao'] }],
        ['ke', 'Bà chả hiểu câu ấy. Thế mà nhớ mãi đến tận giờ.', 'ba'],
        ['may', [.75, 1.32, 1.35], [-.68, 1.2, -.42], 25, { phong: 1, p: [.6, 1.3, 1.05], s: 6, vao: ['ba'] }],
        ['kin', 'ba', '我……一定……回来。', '"Ủa… í-tinh… huấy-lái."', { m: 'nghi', d: '七十多岁的老奶奶努力回忆一句听不懂的话，一个字一个字慢慢学着说，声音沙哑、轻、迟疑' }],
        ['nhin', 'ba', 'abao'], ['viet', 'ba', 'Cháu học tiếng Trung mà. Câu ấy nghĩa là gì hả cháu?', { m: 'hien', c: 'dua' }],
        ['may', [-1.2, 1.42, 1.15], [.42, 1.28, -.25], 25, { phong: 1, vao: ['abao'] }], ['viet', 'abao', 'Cháu… mới học thôi bà ơi.', { m: 'lo', c: 'omnguc' }],
        ['may', [.6, 1.3, 1.05], [-.68, 1.22, -.42], 22, { phong: 1, p: [.42, 1.28, .72], s: 7, vao: ['ba'] }], ['viet', 'ba', 'Thế thì học nhanh lên nhá.', { m: 'cuoi' }],
        ['nhin', 'ba', [.9, .8, 1.4]], ['viet', 'ba', 'Dạo này bà hay quên lắm. Bà chỉ sợ quên nốt cả câu ấy.', { m: 'rung', c: 'omnguc' }],
        ['nhin', 'ba', 'abao'], ['viet', 'ba', 'Cậu ấy còn để lại cái này này.', { m: 'hien', c: 'dua' }],
        ['moThu'],
        ['canh', 'pho', { gio: 16.4, dan: 0, ks: KS0 }], ['dat', 'abao', 6.6, 10.1, 90],
        ['may', [11.6, 1.5, 17.2], [8, 2.2, 8.6], 34, { p: [10.9, 1.3, 15.6], l: [8.6, 1.7, 8.8], s: 5, vao: ['abao'] }],
        ['di', 'abao', 8.7, 10.1, 1.9], ['ke', 'Chìa khoá nhà nghỉ cũ, bà giao cháu đấy. Muốn nhanh giỏi thì ngày nào cũng nói với khách, nghe chưa.', 'ba'], ['doi', 'abao'], ['quay', 'abao', 170],
        ['cham', [9.25, 1.4, 8.6], 'Chạm để mở cửa', ['开门', 'kāi mén', 'mở cửa']],
        ['tieng', 'cua'], ['ks', KS1], ['cua', 1], ['fx', 'sang', 9.25, 2.6, 9.2], ['fx', 'giay', 9.25, 3.4, 9.8], ['mat', 'abao', 'cuoi'], ['lam', 'abao', 'joy', 1.6],
        ['lia', [10.6, 1.5, 20.5], [6.8, 4.2, 8], 3, 36, ['abao']],
        ['chu', '阿宝酒店', 'Ā Bǎo Jiǔdiàn', 'Khách sạn Vịnh Ā Bǎo'],
        ['dat', 'co', 14.6, 10.3, -90], ['dat', 'k1', 18.2, 10.1, -90], ['dat', 'k2', 19.4, 10.5, -90], ['quay', 'abao', 90], ['mat', 'abao', 'nghi'],
        ['may', [-1.9, .62, 3.1], [-.1, .92, 0], 27, { theo: 'co', s: 4, p: [-1.5, .8, 2.8], l: [-.05, 1.05, 0], vao: ['co'] }], ['di', 'co', 10.6, 10.2, 1.7], ['di', 'k1', 12.9, 9.9, 1.6], ['di', 'k2', 14.2, 10.4, 1.6],
        ['ke', 'Trời nắng chang chang. Mà cô ấy mặc áo mưa.'], ['cua', 0], ['doi', 'co'],
        ['may', [9.5, 1.3, 12.9], [10.6, 1.22, 10.2], 25, { s: 5, p: [9.6, 1.28, 12.4], vao: ['co'] }], ['cu', 'co', 'vay2'],
        ['noi', 'co', '你好！', 'nǐ hǎo!', 'Xin chào!', { m: 'cuoi', d: '初次见面，甜甜地笑着打招呼，声音明亮亲切' }],
        ['may', [9.7, 1.3, 15], [9.7, 1.15, 10.1], 31, { vao: ['abao', 'co'] }],
        ['chon', 'Cô ấy vừa chào bạn. Chào lại đi!', [['你好！', 'nǐ hǎo!', 'Xin chào!'], ['再见！', 'zàijiàn!', 'Tạm biệt!']], ['Bạn vừa nói "tạm biệt". Cô ấy ngơ ngác nhìn cái va li.']],
        ['mat', 'co', 'cuoi'], ['lam', 'co', 'joy'], ['may', [8.4, 1.5, 15.4], [11.9, 1.15, 10.1], 32, { s: 3, l: [12.4, 1.15, 10.1], vao: ['co', 'k1', 'k2'] }], ['mat', 'k1', 'vui'], ['mat', 'k2', 'vui'], ['lam', 'k1', 'wave'], ['lam', 'k2', 'wave'],
        ['ke', 'Sau lưng cô ấy là cả một đoàn. Không ai biết tiếng Việt.'],
        ['may', [10.4, 1.35, 12.3], [8.7, 1.25, 10.1], 24, { vao: ['abao'] }], ['viet', 'abao', 'Một đoàn á?!', { m: 'ngac', c: 'chemieng' }]
      ] },
      { ca: 1 },
      { phim: [
        ['canh', 'pho', { gio: 19.3, dan: 0, ks: KS1, den: [3] }], ['dat', 'abao', 8.7, 9.7, 60], ['dat', 'co', 10.1, 10.2, -110],
        ['may', [9.5, 1.3, 15], [9.4, 1.15, 10], 30, { vao: ['abao', 'co'] }], ['cu', 'co', 'chap'],
        ['noi', 'co', '谢谢！', 'xièxie!', 'Cảm ơn!', { m: 'cuoi', d: '真诚地道谢，声音温柔，带着笑意' }],
        ['chon', 'Cô ấy sắp đi. Nói gì đây?', [['再见！', 'zàijiàn!', 'Tạm biệt!'], ['你好！', 'nǐ hǎo!', 'Xin chào!']], ['Chào lần nữa à? Cô ấy bật cười, vẫn đứng chờ.']],
        ['cu', 'co', 'vay2'], ['noi', 'co', '再见！', 'zàijiàn!', 'Tạm biệt!', { m: 'vui', d: '轻快地告别，微笑着，尾音轻轻上扬' }],
        ['di', 'co', 12.4, 11, 1.4], ['doi', 'co'], ['mua', 1], ['gio', 20.8], ['tieng', 'mua'], ['cu', 'co', null], ['quay', 'co', -150], ['may', [10.1, .95, 12.3], [12.4, 1.34, 11], 25, { s: 5, p: [10.4, .97, 12.1], vao: ['co'] }], ['mat', 'co', 'ngac'],
        ['ke', 'Đi được mấy bước thì trời đổ mưa.'], ['nhin', 'co', [8.4, 6, 8.4]],
        ['may', [13, 1.5, 15.5], [8.4, 5.4, 8.4], 26, { fov: 20, s: 5 }], ['nghi', .5], ['set'], ['nghi', .4], ['den', O203, 1], ['tieng', 'den'],
        ['ke', 'Phòng 203 sáng đèn. Đêm mưa nào cũng vậy.'],
        ['may', [10.9, .92, 12.0], [12.4, 1.38, 11], 23, { p: [11.1, .95, 11.9], s: 4, vao: ['co'] }], ['mat', 'co', 'rung'], ['nghi', 1.6],
        ['cua', 1], ['tieng', 'cua'], ['dat', 'ba', 9.25, 8.9, 55], ['nhin', 'ba', 'co'], ['quay', 'co', 20], ['nhin', 'co', [14, 1, 16]], ['mat', 'ba', 'ngac'],
        ['may', [13.6, 1.75, 12.5], [9.4, 1.2, 9], 30, { fov: 21, l: [9.3, 1.22, 8.95], s: 6, vao: ['ba'] }], ['ke', 'Bà đứng sững ở cửa. Bà nhìn chiếc áo mưa vàng.'],
        ['may', [10.9, 1.35, 11.7], [9.25, 1.18, 8.9], 24, { p: [10.6, 1.33, 11.2], s: 5, vao: ['ba'] }], ['viet', 'ba', 'Hải…? Hải về đấy à, con?', { m: 'ngong', c: 'dua' }],
        ['quay', 'abao', 80], ['nhin', 'abao', 'ba'], ['may', [10.7, 1.4, 12.0], [8.75, 1.28, 9.75], 23, { vao: ['abao'] }], ['mat', 'abao', 'ngac'], ['nghi', .8], ['ke', 'Nhà mình làm gì có ai tên Hải.'], ['set'], ['toi']
      ] },
      { thu: 1 }
    ] },
    /* ============ TẬP 2 ============ */
    { vi: 'Ngọn đèn đêm mưa', zh: '下龙湾', py: 'Xiàlóng Wān', moc: 'Đêm mưa nào bà cũng bật đèn phòng 203. Bà chờ ai?', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 20.8, mua: 1, dan: 0, ks: KS1, den: [3, O203], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 9.25, 8.9, 55], ['dat', 'co', 11.5, 10.5, -140], ['dat', 'abao', 8.3, 9.9, 80], ['mat', 'ba', 'ngong'], ['mat', 'co', 'ngac'],
        ['may', [13.4, 1.7, 13.6], [10, 1.2, 9.4], 31, { p: [12.7, 1.6, 13.1], s: 6, vao: ['ba', 'co'] }], ['nghi', 1.1],
        ['may', [10.7, 1.34, 11.4], [9.25, 1.18, 8.9], 23, { vao: ['ba'] }], ['viet', 'ba', 'À… bà nhìn nhầm. Cháu đừng để bụng nhá.', { m: 'xau', c: 'omnguc' }],
        ['quay', 'co', -60], ['may', [9.7, 1.34, 11.9], [11.5, 1.3, 10.5], 25, { p: [9.9, 1.33, 11.7], s: 5, vao: ['co'] }], ['noi', 'co', '没事！我明天来！', 'méi shì! wǒ míngtiān lái!', 'Không sao ạ! Mai cháu lại đến!', { m: 'cuoi', c: 'vay2', d: '温柔地安慰老人，微笑着，语气轻快' }],
        ['di', 'co', 15.6, 11.6, 1.6], ['may', [7.4, 1.75, 13.0], [12.6, 1.25, 10.6], 34, { s: 6, p: [7.8, 1.7, 12.8], vao: [] }], ['nhin', 'ba', 'co'], ['ke', 'Bà nhìn theo chiếc áo mưa vàng cho tới khi khuất hẳn.'],
        ['chuyen'],
        ['canh', 'phong', { gio: 21.4, mua: 1, bui: 1 }], ['tieng', 'mua'], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['dat', 'abao', 1.9, 1.3, -110, { tren: 'phong' }], ['di', 'abao', .42, -.1, 1.5], ['nhin', 'ba', [.4, 1.6, -2.3]],
        ['may', [1.5, 1.55, 4.7], [-.1, 1.12, -.6], 32, { phong: 1, p: [1.2, 1.45, 3.9], s: 7, vao: ['ba', 'abao'] }], ['doi', 'abao'],
        ['may', [.75, 1.32, 1.35], [-.68, 1.2, -.42], 25, { phong: 1, p: [.62, 1.3, 1.1], s: 7, vao: ['ba'] }], ['viet', 'ba', 'Đêm nào mưa, bà cũng bật đèn phòng này. Để người ta còn biết đường mà về.', { m: 'hien' }],
        ['may', [-1.2, 1.42, 1.15], [.42, 1.28, -.1], 25, { phong: 1, vao: ['abao'] }], ['viet', 'abao', 'Bà ơi… Hải là ai ạ?', { m: 'lo', c: 'nghi' }],
        ['may', [.55, 1.3, 1.0], [-.68, 1.22, -.42], 21, { phong: 1, p: [.36, 1.28, .64], s: 8, vao: ['ba'] }], ['mat', 'ba', 'rung'], ['nhin', 'ba', [.4, 1.5, -2.3]], ['nghi', 2.2], ['viet', 'ba', 'Muộn rồi. Cháu đi ngủ đi.', { m: 'buon' }],
        ['may', [-1.7, 1.5, 3.7], [.7, 1.12, .4], 33, { phong: 1, s: 6, p: [-1.5, 1.48, 3.5], vao: ['abao', 'ba'] }], ['dat', 'ba', .7, .75, 120, { tren: 'phong' }], ['di', 'ba', 1.35, 1.1, .5], ['nhin', 'abao', 'ba'], ['doi', 'ba'], ['quay', 'ba', -150], ['mat', 'ba', 'nghi'], ['nhin', 'ba', [-.4, 1.05, -1.75]], ['nghi', .7],
        ['may', [-.35, 1.38, 1.75], [1.35, 1.18, 1.1], 25, { phong: 1, p: [-.15, 1.36, 1.68], s: 6, vao: ['ba'] }], ['viet', 'ba', 'Ơ kìa… ai bật đèn phòng này thế nhỉ?', { m: 'ngac', c: 'chemieng' }],
        ['may', [-.5, 1.4, 1.55], [.42, 1.3, -.1], 22, { phong: 1, p: [-.36, 1.38, 1.25], s: 5, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['nghi', 1], ['ke', 'Bà vừa bật nó. Chưa đầy năm phút trước.'],
        ['chuyen'],
        ['canh', 'thuyen', { gio: 9.5, x: 30, z: 96, goc: 0, v: .9 }], ['tieng', 'song'], ['dat', 'laido', -2.4, -.5, 80, { tren: 'thuyen' }], ['dat', 'abao', .4, .3, 100, { tren: 'thuyen' }], ['dat', 'co', 1.9, -.2, 160, { tren: 'thuyen', khongvali: 1 }],
        ['may', [-11, 7.5, 13], [4, 3, -14], 40, { tren: 'thuyen', p: [-6, 3, 9], l: [2, 1.6, -6], s: 6, vao: ['laido', 'abao', 'co'] }], ['ke', 'Sáng hôm sau trời hửng. Cô ấy đến thật.'],
        ['may', [-3.4, 1.7, 4.6], [-2.3, 1.35, -.5], 29, { tren: 'thuyen', vao: ['laido'] }], ['viet', 'laido', 'Ngày xưa rồng mẹ đáp xuống đây, nhả ngọc thành đảo đấy!', { m: 'vui', c: 'tro' }],
        ['may', [2.6, 1.7, 5.6], [.9, 1.35, -.2], 32, { tren: 'thuyen', vao: ['abao', 'co'] }], ['noi', 'co', '下龙湾很大！', 'Xiàlóng Wān hěn dà!', 'Vịnh Hạ Long rất lớn!', { m: 'vui', d: '第一次看到大海美景，兴奋地赞叹' }],
        ['chon', 'Cô ấy chỉ sang hòn đảo bé tí. Bạn nói sao?', [['很小！', 'hěn xiǎo!', 'Rất nhỏ!'], ['很大！', 'hěn dà!', 'Rất lớn!']], ['Lớn á? Bác lái đò cười rơi cả nón.']], ['lam', 'laido', 'joy'], ['mat', 'co', 'cuoi'], ['lam', 'co', 'joy'],
        ['di', 'co', 3.0, .3, 1.3], ['doi', 'co'], ['may', [1.0, 1.55, 3.6], [2.9, 1.32, .3], 27, { tren: 'thuyen', vao: ['co'] }], ['noi', 'co', '你来！你来看！', 'nǐ lái! nǐ lái kàn!', 'Lại đây! Lại đây mà xem!', { m: 'vui', c: 'vay2', d: '兴奋地招手叫朋友快过来看' }],
        ['may', [2.0, 1.5, 2.9], [.4, 1.3, .3], 22, { tren: 'thuyen', p: [1.7, 1.48, 2.5], s: 4, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['ke', '"Lái"? Tiếng này bạn nghe ở đâu rồi.'], ['chu', '来', 'lái', 'đến, lại đây'], ['manh', 1],
        ['mat', 'abao', 'quyet'], ['mua', 1], ['gio', 17.4], ['tieng', 'mua'], ['may', [-1.6, 2.3, 6.6], [1, 1.25, -.2], 36, { tren: 'thuyen', vao: ['laido', 'abao', 'co'] }], ['noi', 'co', '下雨了！', 'xià yǔ le!', 'Mưa rồi!', { m: 'ngac', d: '突然下雨，又惊又笑地喊' }], ['lam', 'co', 'nhay'], ['lam', 'abao', 'nhay'],
        ['ke', 'Cả đoàn ướt sũng, ùa hết về khách sạn.']
      ] },
      { ca: 2 },
      { phim: [
        ['canh', 'pho', { gio: 19.6, mua: .7, dan: 0, ks: KS1, den: [3], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 8.7, 9.3, 60], ['dat', 'abao', 10, 9.6, -80],
        ['may', [9.6, 1.35, 14.2], [9.3, 1.1, 9.4], 30, { vao: ['ba', 'abao'] }], ['viet', 'ba', 'Cháu lên dọn phòng ấy đi. Dưới gối còn cái gì ấy… bà chả nhớ nữa.', { m: 'nghi', c: 'dua' }],
        ['chuyen'],
        ['canh', 'phong', { gio: 20.2, mua: 1, bui: 1 }], ['tieng', 'mua'], ['dat', 'abao', 1.6, 1.6, -130, { tren: 'phong' }], ['di', 'abao', -.35, .05, 1.1], P_TOAN, ['ke', 'Hơn hai mươi năm, phòng 203 không ai ở. Đồ đạc còn nguyên.'], ['doi', 'abao'], ['quay', 'abao', -150], ['nhin', 'abao', [-2.06, 1.7, -2.1]],
        ['may', [-.9, 1.62, .75], [-2.06, 1.55, -2.1], 30, { phong: 1, p: [-1.15, 1.6, .2], s: 6, vao: [] }], ['cham', [-2.06, 1.56, -2.05], 'Nhìn chiếc móc áo', ['衣服', 'yīfu', 'quần áo']], ['ke', 'Có móc, mà không có áo. Trên gỗ khắc một chữ: HẢI.'],
        ['may', [-1.5, 1.4, 1.5], [-.35, 1.3, .05], 23, { phong: 1, p: [-1.3, 1.38, 1.15], s: 4, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['nghi', .8], ['set'],
        ['canh', 'pho', { gio: 20.6, mua: 1, dan: 0, ks: KS1, den: [3, O203] }], ['dat', 'co', 12.6, 13.4, -165], ['nhin', 'co', [8.4, 5.4, 8.4]], ['mat', 'co', 'rung'], ['may', [13.6, 1.2, 17.4], [10.6, 2.8, 9.4], 36, { s: 6, p: [13.3, 1.15, 16.6], vao: [] }], ['nghi', 1.2],
        ['ke', 'Dưới mưa, có người mặc áo mưa vàng đang nhìn lên đúng ô cửa này.'], ['set'], ['toi']
      ] },
      { thu: 2 }
    ] },
    /* ============ TẬP 3 ============ */
    { vi: 'Đúng phòng này', zh: '二零三', py: 'èr líng sān', moc: 'Cô gái áo vàng chỉ xin đúng một phòng: 203. Sao cô ấy biết?', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 9.4, dan: 1, ks: KS1, cua: 1 }], ['dat', 'abao', 8.8, 9.9, 70], ['dat', 'co', 14.4, 10.4, -90], ['di', 'co', 10.4, 10.2, 1.9],
        ['may', [9.4, 1.4, 15.6], [9.7, 1.15, 10], 31, { vao: ['abao', 'co'] }], ['doi', 'co'], ['noi', 'co', '我来了！', 'wǒ lái le!', 'Tôi đến rồi đây!', { m: 'cuoi', c: 'vay2', d: '开心地打招呼，说到做到，声音明亮' }], ['mat', 'abao', 'vui'], ['ke', '"Lái". Lần này thì bạn nghe ra ngay.'],
        ['may', [9.2, 1.32, 13.1], [10.4, 1.25, 10.2], 25, { vao: ['co'] }], ['noi', 'co', '我要一个房间。', 'wǒ yào yí ge fángjiān.', 'Tôi muốn một phòng.', { m: 'hien', d: '礼貌地说明来意' }],
        ['chon', 'Hỏi cô ấy ở mấy ngày.', [['几天？', 'jǐ tiān?', 'Mấy ngày?'], ['几岁？', 'jǐ suì?', 'Mấy tuổi?']], ['Bạn vừa hỏi tuổi. Cô ấy đỏ mặt.']],
        ['noi', 'co', '三天。', 'sān tiān.', 'Ba ngày.', { m: 'hien', d: '平静，略带心事' }], ['ke', 'Bạn chìa ra chìa khoá phòng 201. Cô ấy lắc đầu.'],
        ['may', [9.1, 1.32, 12.3], [10.4, 1.3, 10.2], 21, { p: [9.3, 1.32, 11.9], s: 5, vao: ['co'] }], ['noi', 'co', '不要。二零三。', 'bú yào. èr líng sān.', 'Không. Phòng 203.', { m: 'quyet', d: '认真、坚定，压低声音，每个数字都念得很清楚' }],
        ['may', [10.6, 1.35, 12.3], [8.8, 1.28, 9.9], 23, { vao: ['abao'] }], ['mat', 'abao', 'ngac'], ['lam', 'abao', 'nhay', .6], ['ke', 'Phòng ấy đâu có ghi trên bảng. Sao cô ấy biết?'],
        ['dat', 'ba', 9.25, 8.85, 40], ['mat', 'ba', 'lo'], ['may', [10.7, 1.4, 12.6], [9.1, 1.2, 9.2], 28, { vao: ['ba', 'abao'] }], ['viet', 'ba', 'Chìa khoá đâu rồi ấy nhỉ? Rõ là bà vừa để đây mà.', { m: 'lo', c: 'cam' }],
        ['may', [10.4, 1.32, 11.8], [9.25, 1.15, 8.85], 22, { vao: ['ba'] }], ['nhin', 'ba', [9.6, .8, 9.6]], ['viet', 'abao', 'Bà ơi… bà đang cầm trên tay kìa.', { m: 'lo' }], ['mat', 'ba', 'xau'], ['nghi', 1.2],
        ['ke', 'Phòng 203 bụi hơn hai mươi năm. Khách đứng chờ rồi, dọn mau!']
      ] },
      { tro: 'xiao', vi: 'Dọn phòng 203', zh: '消消乐', py: 'xiāoxiāolè', loi: 'Ghép 3 để quét bụi phòng 203.' },
      { phim: [
        ['canh', 'phong', { gio: 15, bui: 0, sang: 0 }], ['tieng', 'xong'], P_TOAN, ['dat', 'abao', .1, .3, -120, { tren: 'phong' }], ['mat', 'abao', 'vui'], ['ke', 'Phòng 203 sáng bóng như ngày xưa.'], ['dat', 'abao', .15, -1.1, -90, { tren: 'phong' }],
        ['may', [.3, 1.5, 2.2], [-1.3, .7, -1.4], 30, { phong: 1, vao: [] }], ['cham', [-1.45, .72, -1.6], 'Nhấc cái gối lên', ['枕头', 'zhěntou', 'cái gối']], ['tieng', 'thu'],
        ['anh', 'Dưới gối là một tấm ảnh cũ.', ['照片', 'zhàopiàn', 'tấm ảnh']],
        ['ke', 'Hôm ấy chụp xong, cậu ấy cứ cười mãi. Bà cũng cười.', 'ba'], ['ke', 'Bà hồi trẻ. Và một người khách đeo kính, có nốt ruồi dưới mắt.']
      ] },
      { ca: 3 },
      { phim: [
        ['canh', 'phong', { gio: 18.6, sang: 1 }], ['dat', 'abao', 1.7, 1.0, -110, { tren: 'phong' }], ['dat', 'co', 1.05, 1.9, -150, { tren: 'phong' }], P_TOAN, ['di', 'co', -.15, -.05, .8], ['ke', 'Tối hôm đó, cô ấy bước vào phòng 203.'], ['doi', 'co'],
        ['quay', 'co', -165], ['nhin', 'co', [-1.45, 2.05, -2.1]], ['may', [1.3, 1.45, 2.6], [-.5, 1.4, -1], 32, { phong: 1, s: 6, p: [1.05, 1.42, 2.1], vao: ['co'] }], ['ke', 'Cô ấy nhìn cái giường, ngọn đèn, ô cửa sổ. Rất lâu.'],
        ['quay', 'co', 25], ['nhin', 'co', [-2.06, 1.6, -2.1]], ['may', [-.62, 1.38, 1.7], [-.13, 1.3, -.05], 21, { phong: 1, p: [-.5, 1.36, 1.35], s: 7, vao: ['co'] }], ['mat', 'co', 'rung'], ['nghi', 1.4],
        ['noi', 'co', '就是这儿。', 'jiù shì zhèr.', 'Chính là chỗ này.', { m: 'rung', c: 'omnguc', d: '声音很轻，几乎是自言自语，终于找到了，眼眶湿润' }],
        ['may', [.2, 1.4, 2.7], [1.65, 1.25, 1.0], 25, { phong: 1, vao: ['abao'] }], ['mat', 'abao', 'nghi'], ['cu', 'abao', 'nghi'], ['ke', 'Cô ấy chưa tới đây bao giờ. Vậy ai đã kể cho cô ấy nghe?'], ['toi']
      ] },
      { thu: 3 }
    ] },
    /* ============ TẬP 4 ============ */
    { vi: 'Một cốc nước nóng', zh: '一杯热水', py: 'yì bēi rèshuǐ', moc: 'Trong va li đỏ có một chiếc cốc của nhà bà.', buoc: [
      { phim: [
        ['canh', 'phong', { gio: 7.2, sang: 1 }], ['dat', 'ba', -.45, .35, 70, { tren: 'phong' }], ['dat', 'abao', .75, .4, -75, { tren: 'phong' }], ['may', [.3, 1.4, 3.9], [.1, 1.15, .2], 31, { phong: 1, p: [.3, 1.38, 3.5], s: 6, vao: ['ba', 'abao'] }],
        ['viet', 'ba', 'Cháu uống trà đi cho ấm bụng.', { m: 'hien', c: 'dua' }], ['mat', 'abao', 'cuoi'], ['cu', 'abao', 'cam'], ['ke', 'Trà ngon quá. Bạn vừa uống hết thì…'],
        ['may', [.95, 1.35, 2.1], [-.42, 1.2, .35], 24, { phong: 1, p: [.82, 1.33, 1.85], s: 5, vao: ['ba'] }], ['viet', 'ba', 'Cháu uống trà chưa? Để bà pha cho nhá.', { m: 'hien', c: 'dua' }],
        ['may', [-.6, 1.4, 2.0], [.75, 1.3, .4], 23, { phong: 1, vao: ['abao'] }], ['mat', 'abao', 'lo'], ['nghi', .9], ['viet', 'abao', 'Vâng… cháu xin bà cốc nữa.', { m: 'xau', c: 'cam' }],
        ['chuyen'],
        ['canh', 'pho', { gio: 11, dan: 0, tam: [70, 0, 200] }], ['dat', 'ong', 70.5, 200.75, 40, { y: 14.8, khongvali: 1 }], ['dat', 'co', 71.4, 200.2, 0, { y: 14.8, khongvali: 1 }], ['dat', 'abao', 69.5, 200.9, 60, { y: 14.8 }],
        ['may', [92, 27, 226], [70, 15, 200], 36, { p: [81, 19.5, 213], l: [70.6, 15.6, 200.6], s: 6, vao: ['ong', 'co', 'abao'] }], ['ke', 'Đảo Ti Tốp. Hơn bốn trăm bậc đá, nắng như đổ lửa.'],
        ['may', [71.4, 16.2, 206.6], [70.5, 15.9, 200.8], 32, { vao: ['ong', 'co', 'abao'] }], ['noi', 'ong', '我很累！', 'wǒ hěn lèi!', 'Tôi mệt quá!', { m: 'met', d: '爬完山气喘吁吁，累坏了' }], ['noi', 'co', '我想喝水。', 'wǒ xiǎng hē shuǐ.', 'Tôi muốn uống nước.', { m: 'met', d: '有点累，轻声请求' }],
        ['chon', 'Đưa gì cho cô ấy?', [['水', 'shuǐ', 'nước'], ['鱼', 'yú', 'cá'], ['山', 'shān', 'núi']], ['Cô ấy nhìn con cá. Con cá nhìn cô ấy.', 'Núi thì đang đứng trên rồi còn gì.']],
        ['may', [70.2, 16.1, 203.6], [71.3, 16.0, 200.3], 25, { vao: ['co'] }], ['noi', 'co', '有热水吗？', 'yǒu rèshuǐ ma?', 'Có nước nóng không?', { m: 'xau', d: '不好意思地笑着问' }], ['may', [71.2, 16.1, 204.2], [69.6, 16.0, 200.9], 24, { vao: ['abao'] }], ['mat', 'abao', 'ngac'], ['lam', 'abao', 'nhay', .6],
        ['ke', 'Nắng 35 độ mà xin nước nóng! Khách Trung Quốc quen thế.'], ['ke', 'Nhớ nhé: rèshuǐ là nước nóng. Tối nay cần đấy.']
      ] },
      { ca: 4 },
      { tro: 'chill', vi: 'Ngâm suối nóng cho đỡ mỏi chân', zh: '泡温泉', py: 'pào wēnquán', loi: 'Leo núi xong, cả đoàn đi ngâm suối nóng.' },
      { phim: [
        ['canh', 'phong', { gio: 21, mua: 1, xua: 1, aomua: 1 }], ['tieng', 'mua'], ['dat', 'lam', -.70, -.42, 60, { tren: 'phong', ngoi: 1, y: .35, khongvali: 1 }], ['mat', 'lam', 'met'], ['dat', 'batre', 1.7, 1.2, -110, { tren: 'phong' }], P_TOAN, ['ke', 'Đêm bão năm ấy, cậu ấy ướt như chuột lột.', 'ba'],
        ['di', 'batre', .42, .0, 1.2], ['doi', 'batre'], ['cu', 'batre', 'dua'], ['may', [.6, 1.42, 3.7], [-.1, 1.12, -.3], 30, { phong: 1, p: [.5, 1.4, 3.3], s: 6, vao: ['lam', 'batre'] }], ['viet', 'batre', 'Uống đi cháu. Nước nóng cho ấm bụng.', { m: 'hien', c: 'dua' }],
        ['may', [.75, 1.36, 1.35], [-.68, 1.25, -.42], 24, { phong: 1, p: [.62, 1.34, 1.1], s: 6, vao: ['lam'] }], ['noi', 'lam', '热水……谢谢！', 'rèshuǐ… xièxie!', 'Nước nóng… cảm ơn cô!', { m: 'rung', c: 'cam', d: '又冷又累，捧着热水，感动得声音微微发颤' }],
        ['noi', 'lam', '我……我是小林！', 'wǒ… wǒ shì Xiǎo Lín!', 'Tôi… tôi là Tiểu Lâm!', { m: 'vui', c: 'omnguc', d: '指着自己，慢慢地认真地自我介绍' }],
        ['may', [-1.2, 1.45, 1.35], [.42, 1.3, 0], 25, { phong: 1, vao: ['batre'] }], ['viet', 'batre', 'Ủa? Cháu tên là Ủa à?', { m: 'ngac', c: 'chemieng' }], ['mat', 'lam', 'cuoi'], ['mat', 'batre', 'cuoi'], ['may', [.6, 1.42, 3.6], [-.1, 1.12, -.3], 29, { phong: 1, vao: ['lam', 'batre'] }], ['fx', 'tim', 'batre'], ['lam', 'batre', 'joy', 1.4], ['nghi', 1.2],
        ['chuyen'],
        ['canh', 'phong', { gio: 20.4 }], ['dat', 'abao', .42, -.25, 20, { tren: 'phong' }], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['mat', 'ba', 'hien'], ['may', [-.4, 1.42, 1.9], [.42, 1.3, -.25], 24, { phong: 1, p: [-.25, 1.4, 1.5], s: 5, vao: ['abao'] }], ['mat', 'abao', 'ngac'], ['ke', 'Không phải "ủa"! Là "wǒ". Nghĩa là "tôi".'], ['chu', '我', 'wǒ', 'tôi'], ['manh', 2],
        ['dat', 'ba', -2, 3, 0, { tren: 'phong' }], ['dat', 'co', 1.05, -.35, 60, { tren: 'phong' }], ['dat', 'abao', -.4, .5, 90, { tren: 'phong' }], ['may', [2.3, 1.25, 1.5], [1.5, .95, -1.1], 30, { phong: 1, p: [2, 1.12, .7], l: [1.62, .92, -1.1], s: 4, fov: 20, vao: [] }],
        ['ke', 'Cô gái mở va li đỏ, đặt lên bàn một chiếc cốc cũ.'], ['cham', [1.65, .92, -1.07], 'Nhìn kỹ chiếc cốc', ['杯子', 'bēizi', 'cái cốc']], ['ke', 'Trên cốc in hai chữ: BÃI CHÁY.'], ['ke', 'Đây là cốc của nhà bà. Sao nó lại đi cả nghìn cây số rồi quay về đây?'], ['toi']
      ] },
      { thu: 4 }
    ] },
    /* ============ TẬP 5 ============ */
    { vi: 'Hai người không hiểu nhau', zh: '看左边', py: 'kàn zuǒbian', moc: 'Bà gọi cô gái bằng tên một người khác. Cô ấy bật khóc.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 14.5, dan: 0, tam: [140, 0, 246] }], ['dat', 'abao', 139.9, 247.4, 30, { y: .22 }], ['dat', 'co', 141.4, 247.3, -10, { y: .22, khongvali: 1 }], ['dat', 'k3', 142.7, 247.9, -40, { y: .22 }],
        ['may', [160, 9, 272], [138, 8, 240], 38, { p: [150, 4.2, 260], l: [139.6, 4, 243], s: 6, vao: ['abao', 'k3'] }], ['ke', 'Hang Sửng Sốt. Hôm nay bạn làm hướng dẫn viên.'],
        ['may', [142.2, 1.8, 254], [141.2, 1.35, 247.5], 30, { vao: ['co', 'abao', 'k3'] }], ['noi', 'co', '在哪儿？', 'zài nǎr?', 'Ở đâu cơ?', { m: 'nghi', d: '好奇地东张西望地问' }],
        ['chon', 'Cửa hang ở bên trái. Chỉ đường đi!', [['左边！', 'zuǒbian!', 'Bên trái!'], ['右边！', 'yòubian!', 'Bên phải!']], ['Cả đoàn rẽ phải. Phía ấy là… biển.']],
        ['lam', 'co', 'joy'], ['quay', 'co', -140], ['noi', 'co', '看！很漂亮！', 'kàn! hěn piàoliang!', 'Nhìn kìa! Đẹp quá!', { m: 'vui', c: 'tro', d: '惊喜地赞叹美景' }], ['ke', 'Mải ngắm quên cả đói. Tới tối thì cả đoàn cùng nhớ ra một lúc.']
      ] },
      { ca: 5 },
      { phim: [
        ['canh', 'phong', { gio: 10, mua: .8, xua: 1, aomua: 1 }], ['tieng', 'mua'], ['dat', 'lam', -.32, .75, 70, { tren: 'phong', khongvali: 1 }], ['dat', 'batre', 1.02, .75, -70, { tren: 'phong' }], ['may', [.35, 1.4, 4.9], [.35, 1.12, .6], 31, { phong: 1, p: [.35, 1.38, 4.4], s: 7, vao: ['lam', 'batre'] }],
        ['ke', 'Hôm sau vẫn bão. Bà với cậu ấy cứ ngồi nhìn nhau.', 'ba'], ['may', [-.65, 1.42, 2.65], [1.0, 1.3, .75], 25, { phong: 1, vao: ['batre'] }], ['viet', 'batre', 'Đói chưa? Ăn cơm nhá? Măm măm?', { m: 'vui', c: 'chemieng' }],
        ['may', [1.3, 1.42, 2.65], [-.3, 1.32, .75], 25, { phong: 1, vao: ['lam'] }], ['lam', 'lam', 'nhay', .6], ['noi', 'lam', '猫？猫在哪儿？', 'māo? māo zài nǎr?', 'Mèo á? Mèo đâu?', { m: 'ngac', c: 'look', d: '完全听错了，又困惑又认真地到处找猫' }],
        ['may', [.35, 1.4, 4.6], [.35, 1.12, .6], 30, { phong: 1, vao: ['lam', 'batre'] }], ['mat', 'batre', 'cuoi'], ['mat', 'lam', 'cuoi'], ['lam', 'batre', 'joy'], ['lam', 'lam', 'joy'], ['fx', 'tim', 'lam'], ['fx', 'tim', 'batre'], ['ke', 'Chả ai hiểu ai. Mà cười mãi không thôi.', 'ba'],
        ['chuyen'],
        ['canh', 'phong', { gio: 19.2, sang: 1 }], ['dat', 'co', -.32, .75, 70, { tren: 'phong', khongvali: 1 }], ['dat', 'ba', 1.02, .75, -70, { tren: 'phong' }], ['may', [.35, 1.4, 4.9], [.35, 1.12, .6], 31, { phong: 1, p: [.35, 1.38, 4.4], s: 7, vao: ['co', 'ba'] }], ['ke', 'Bây giờ. Vẫn căn phòng ấy, bà bưng cơm lên.'],
        ['may', [-.5, 1.36, 2.5], [1.0, 1.18, .75], 24, { phong: 1, p: [-.38, 1.34, 2.25], s: 5, vao: ['ba'] }], ['viet', 'ba', 'Cậu Lâm ăn đi. Gầy thế này thì đi biển làm sao được.', { m: 'hien', c: 'dua' }],
        ['may', [1.1, 1.38, 2.2], [-.3, 1.28, .75], 22, { phong: 1, p: [.95, 1.36, 1.95], s: 6, vao: ['co'] }], ['mat', 'co', 'sung'], ['nghi', .8], ['noi', 'co', '您说……小林？', 'nín shuō… Xiǎo Lín?', 'Bà vừa nói… Tiểu Lâm ạ?', { m: 'rung', d: '震惊，不敢相信自己听到的名字，声音发抖' }],
        ['may', [2.1, 1.5, 3.7], [.35, 1.14, .8], 34, { phong: 1, vao: ['ba'] }], ['di', 'co', -.7, 3.7, 2.3], ['nhin', 'ba', 'co'], ['mat', 'ba', 'lo'], ['ke', 'Cô ấy đặt bát xuống, chạy vụt ra ngoài.'],
        ['chuyen'],
        ['canh', 'pho', { gio: 20, dan: 0, ks: KS2, den: [3, 4, O203] }], ['tieng', 'song'], ['dat', 'co', 4.6, 24.6, 30, { khongvali: 1, act: 'phone' }], ['mat', 'co', 'cuoikhoc'], ['dat', 'abao', 9.6, 18.2, -30], ['may', [1.8, 1, 29.4], [5.6, 2.2, 20], 34, { s: 6, p: [2.6, 1, 28.4], vao: ['co'] }], ['ke', 'Ngoài bãi biển, cô ấy gọi điện cho ai đó.'],
        ['may', [5.6, 1.35, 27.6], [4.6, 1.3, 24.6], 24, { p: [5.4, 1.34, 27.1], s: 6, vao: ['co'] }], ['noi', 'co', '爸爸，我找到了。', 'bàba, wǒ zhǎodào le.', 'Bố ơi, con tìm thấy rồi.', { m: 'cuoikhoc', d: '打电话给爸爸，又哭又笑，哽咽着说出好消息' }],
        ['may', [7.6, 1.35, 21.4], [9.6, 1.28, 18.2], 24, { vao: ['abao'] }], ['mat', 'abao', 'sung'], ['ke', 'Bố cô ấy? Tìm thấy… ai?'], ['toi']
      ] },
      { thu: 5 }
    ] },
    /* ============ TẬP 6 ============ */
    { vi: 'Tấm ảnh trong va li đỏ', zh: '她在哪儿？', py: 'tā zài nǎr?', moc: 'Hai tấm ảnh giống hệt nhau. Cô ấy là ai?', buoc: [
      { phim: [
        ['canh', 'thuyen', { gio: 16.2, x: 236, z: 217, goc: 0, v: .35 }], ['tieng', 'song'], ['dat', 'abao', .1, .1, 60, { tren: 'thuyen' }], ['dat', 'co', 1.5, .1, 20, { tren: 'thuyen', khongvali: 1 }], ['dat', 'be', 2.9, .5, -60, { tren: 'thuyen' }],
        ['may', [-9, 6.5, 15], [3, 1.4, -8], 38, { tren: 'thuyen', p: [-5, 3.6, 10], l: [2, 1.4, -4], s: 6, vao: ['abao', 'co', 'be'] }], ['ke', 'Làng chài Cửa Vạn. Một em bé nhảy phắt sang thuyền.'],
        ['may', [1.4, 1.75, 6.4], [1.5, 1.2, 0], 32, { tren: 'thuyen', vao: ['abao', 'co', 'be'] }],
        ['chon', 'Hỏi nhà em ở đâu.', [['你家在哪儿？', 'nǐ jiā zài nǎr?', 'Nhà em ở đâu?'], ['你是鱼吗？', 'nǐ shì yú ma?', 'Em là cá à?']], ['Em bé cười ngặt nghẽo: em có phải cá đâu!']],
        ['lam', 'be', 'wave'], ['noi', 'be', '我家在船上！', 'wǒ jiā zài chuán shang!', 'Nhà em ở trên thuyền!', { m: 'vui', d: '骄傲又调皮地大声说' }],
        ['may', [.6, 1.42, 3.0], [1.5, 1.28, .1], 23, { tren: 'thuyen', p: [.75, 1.4, 2.7], s: 5, vao: ['co'] }], ['nhin', 'co', [8, 1.2, -9]], ['noi', 'co', '我想家。', 'wǒ xiǎng jiā.', 'Tôi nhớ nhà.', { m: 'buon', d: '望着海面，轻声说，思念家人' }],
        ['may', [1.7, 1.3, 3.3], [2.9, 1.05, .5], 24, { tren: 'thuyen', vao: ['be'] }], ['noi', 'be', '那就回家！', 'nà jiù huí jiā!', 'Thế thì về nhà thôi!', { m: 'tinh', c: 'tro', d: '小孩子天真地，理所当然地大声说' }],
        ['may', [1.5, 1.5, 2.9], [.1, 1.3, .1], 22, { tren: 'thuyen', p: [1.2, 1.48, 2.4], s: 5, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['ke', '"Huí"… Bà vẫn đọc là "huấy".'], ['chu', '回', 'huí', 'về, quay về'], ['manh', 3],
        ['mat', 'abao', 'quyet'], ['ke', 'Tôi… gì đó… quay về. Chỉ còn thiếu một tiếng!']
      ] },
      { ca: 6 },
      { thu: 6 },
      { phim: [
        ['canh', 'pho', { gio: 18.4, dan: 0, ks: KS2, den: [3, O203], cua: 1 }], ['dat', 'ba', 9.25, 8.9, 40], ['dat', 'abao', 8.3, 10.1, 60], ['may', [10.4, 1.4, 13.2], [8.9, 1.2, 9.4], 28, { vao: ['ba', 'abao'] }], ['viet', 'ba', 'Hôm nay thứ mấy rồi cháu nhỉ?', { m: 'nghi', c: 'nghi' }], ['ke', 'Lần thứ ba trong ngày bà hỏi câu ấy.'], ['mat', 'abao', 'lo'],
        ['dat', 'co', 13.2, 10.3, -90], ['di', 'co', 10.7, 10.2, 1.3], ['may', [9.8, 1.4, 15.2], [9.8, 1.15, 10], 30, { vao: ['co', 'abao'] }], ['doi', 'co'], ['ke', 'Hết ba ngày. Cô ấy mở va li, lấy ra một tấm ảnh.'], ['cu', 'co', 'dua'], ['tieng', 'thu'],
        ['anh', 'Giống hệt tấm ảnh dưới gối.', ['一样', 'yíyàng', 'giống nhau']], ['may', [9.3, 1.34, 12.4], [10.7, 1.28, 10.2], 23, { vao: ['co'] }], ['noi', 'co', '她在哪儿？', 'tā zài nǎr?', 'Bà ấy ở đâu ạ?', { m: 'rung', c: 'dua', d: '急切又小心翼翼地问，声音微颤' }],
        ['may', [10.5, 1.34, 11.6], [9.25, 1.18, 8.9], 22, { p: [10.25, 1.32, 11.1], s: 6, vao: ['ba'] }], ['nhin', 'ba', 'co'], ['mat', 'ba', 'sung'], ['tieng', 'chuong'], ['nghi', 1], ['viet', 'ba', 'Ảnh này… Cháu là gì của cậu Lâm?', { m: 'ngong', c: 'dua' }],
        ['may', [9.55, 1.33, 12.1], [10.7, 1.3, 10.2], 20, { p: [9.8, 1.32, 11.7], s: 6, vao: ['co'] }], ['noi', 'co', '我是他的……', 'wǒ shì tā de…', 'Cháu là… của ông ấy…', { m: 'cuoikhoc', c: 'omnguc', d: '哽咽，欲言又止，话说到一半停住' }], ['set'], ['toi']
      ] }
    ] },
    /* ============ TẬP 7 ============ */
    { vi: 'Con gái cậu Lâm', zh: '女儿', py: 'nǚ\'ér', moc: 'Cô ấy là ai? Bà nhìn nốt ruồi là biết.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 18.5, dan: 0, ks: KS2, den: [3, O203], cua: 1 }], ['dat', 'co', 10.7, 10.2, -120], ['dat', 'ba', 9.25, 8.9, 50], ['dat', 'abao', 8.3, 10.1, 70], ['mat', 'co', 'cuoikhoc'], ['mat', 'ba', 'ngong'], ['mat', 'abao', 'ngac'],
        ['may', [9.55, 1.33, 12.1], [10.7, 1.3, 10.2], 21, { p: [9.75, 1.32, 11.8], s: 6, vao: ['co'] }], ['noi', 'co', '我是他的女儿。', 'wǒ shì tā de nǚ\'ér.', 'Cháu là con gái của ông ấy.', { m: 'cuoikhoc', c: 'omnguc', d: '哽咽着终于把话说完，又难过又激动' }],
        ['may', [10.0, 1.36, 12.3], [8.4, 1.28, 10.1], 24, { vao: ['abao'] }], ['viet', 'abao', 'Bà ơi… cô ấy là con gái cậu Lâm.', { m: 'rung' }],
        ['di', 'ba', 9.95, 9.5, .8], ['may', [10.25, 1.42, 13.7], [10.3, 1.2, 9.85], 25, { s: 7, p: [10.27, 1.38, 13.0], vao: ['ba', 'co'] }], ['doi', 'ba'], ['quay', 'ba', 60], ['quay', 'co', -115], ['viet', 'ba', 'Cái nốt ruồi này… Giống bố như đúc.', { m: 'rung', c: 'dua' }], ['cu', 'ba', 'om'], ['fx', 'tim', 'ba'], ['nghi', .8], ['cu', 'ba', null],
        ['viet', 'ba', 'Hỏi nó hộ bà: bố nó có khoẻ không?', { m: 'ngong' }],
        ['chon', 'Dịch giúp bà nào!', [['他好吗？', 'tā hǎo ma?', 'Ông ấy có khoẻ không?'], ['他贵吗？', 'tā guì ma?', 'Ông ấy có đắt không?']], ['"Ông ấy có đắt không?" Bà mà hiểu được là bạn no đòn.']],
        ['noi', 'co', '他很好！他很想您。', 'tā hěn hǎo! tā hěn xiǎng nín.', 'Bố cháu khoẻ lắm! Bố nhớ bà lắm.', { m: 'cuoikhoc', c: 'chap', d: '含着泪笑着说，充满感情' }],
        ['may', [9.75, 1.33, 11.9], [10.7, 1.3, 10.2], 21, { vao: ['co'] }], ['noi', 'co', '他找了您很多年。', 'tā zhǎo le nín hěn duō nián.', 'Bố cháu tìm bà rất nhiều năm.', { m: 'buon', d: '低声，心疼父亲，语速慢' }], ['ke', 'Phố cũ làm lại, nhà nghỉ đổi biển. Thư gửi sang, lần nào cũng bị trả về.'],
        ['may', [9.5, 1.34, 12.0], [9.95, 1.18, 9.5], 22, { p: [9.6, 1.33, 11.6], s: 6, vao: ['ba'] }], ['nhin', 'ba', [12, 1.5, 14]], ['viet', 'ba', 'Hôm cậu ấy đến là thứ Ba. Áo len xanh, ướt hết cả gấu quần.', { m: 'hien', c: 'nghi' }], ['ke', 'Chuyện hơn hai mươi năm trước, bà nhớ không sót một thứ.'],
        ['chuyen'],
        ['canh', 'pho', { gio: 7.2, dan: 0, tam: [238, 0, 86] }], ['dat', 'anhho', 238.4, 84, 60, { y: 0 }], ['dat', 'abao', 239.9, 84.2, -60, { y: 0 }], ['dat', 'co', 241.1, 84, -80, { y: 0, khongvali: 1 }],
        ['may', [256, 26, 108], [238, 6, 62], 40, { p: [246, 10, 98], l: [239.5, 4, 76], s: 6, vao: ['anhho', 'co'] }], ['ke', 'Cẩm Phả, bảy giờ sáng. Ngày trước ông Lâm làm kỹ sư ở nhà máy này.'],
        ['may', [240, 1.7, 90.6], [239.8, 1.2, 84], 30, { vao: ['anhho', 'abao', 'co'] }], ['noi', 'anhho', '早上好！我们七点上班。', 'zǎoshang hǎo! wǒmen qī diǎn shàngbān.', 'Chào buổi sáng! Bảy giờ bọn anh vào ca.', { m: 'vui', c: 'vay2', d: '精神饱满地打招呼，爽快' }],
        ['dat', 'sep', 238.2, 85.4, 80, { y: 0 }], ['may', [240.6, 1.55, 89.2], [238.5, 1.3, 85.4], 26, { vao: ['sep'] }], ['noi', 'sep', '小林？我的老朋友！', 'Xiǎo Lín? wǒ de lǎo péngyou!', 'Tiểu Lâm à? Bạn cũ của tôi đấy!', { m: 'cuoi', d: '惊喜，爽朗大笑，像听到多年老友的名字' }],
        ['ke', 'Quản lý Vương nhờ bạn đi cùng một chuyến hàng. Sáng hôm sau, xe hỏng giữa đường.'], ['tieng', 'dienthoai'], ['ke', 'Bảy rưỡi. Điện thoại rung.']
      ] },
      { noi: 'sep730' },
      { phim: [
        ['canh', 'pho', { gio: 18.6, dan: 0, ks: KS2, den: [3, O203] }], ['dat', 'sep', 9.1, 10.2, 70], ['dat', 'anhho', 7.9, 10.0, 60], ['dat', 'abao', 10.6, 10.1, -90], ['may', [9.6, 1.4, 15.2], [9.3, 1.15, 10], 30, { vao: ['sep', 'anhho', 'abao'] }], ['mat', 'sep', 'cuoi', 4], ['cu', 'sep', 'vay2'], ['ke', 'Hàng tới kịp. Tối ấy, sếp Vương kéo cả hội bạn cũ của ông Lâm tới khách sạn.']
      ] },
      { ca: 7 },
      { phim: [
        ['canh', 'phong', { gio: 6.6, mua: .5, xua: 1, sang: 0, aomua: 1 }], ['dat', 'lam', -.70, -.42, 60, { tren: 'phong', ngoi: 1, y: .35, khongvali: 1 }], ['mat', 'lam', 'met'], ['may', [1.3, 1.4, 2.6], [-.4, 1.05, -.9], 32, { phong: 1, p: [1.1, 1.38, 2.2], s: 6, vao: ['lam'] }], ['tieng', 'dienthoai'], ['fx', 'chuong'], ['ke', 'Sáng hôm sau nữa, cái điện thoại đổ chuông.', 'ba'],
        ['cham', [-.03, .8, -1.72], 'Nhấc máy', ['电话', 'diànhuà', 'điện thoại']], ['lam', 'lam', 'phone'], ['noi', 'lam', '喂？……女儿？', 'wéi? …nǚ\'ér?', 'A lô? …Con gái?', { m: 'ngac', d: '接电话，先是困倦，听到消息后猛地愣住，不敢相信' }],
        ['dat', 'lam', -.32, .75, 30, { tren: 'phong', khongvali: 1 }], ['may', [.2, 1.38, 2.9], [-.3, 1.28, .75], 25, { phong: 1, p: [.15, 1.36, 2.6], s: 5, vao: ['lam'] }], ['noi', 'lam', '我的女儿出生了！', 'wǒ de nǚ\'ér chūshēng le!', 'Con gái tôi chào đời rồi!', { m: 'cuoikhoc', c: 'omnguc', d: '喜极而泣，激动地大声喊出来' }], ['lam', 'lam', 'joy', 2.5], ['tieng', 'xong'],
        ['dat', 'batre', 2.0, 1.9, -120, { tren: 'phong' }], ['di', 'batre', 1.02, .75, 2.2], ['may', [.35, 1.4, 4.7], [.35, 1.12, .6], 31, { phong: 1, vao: ['lam', 'batre'] }], ['doi', 'batre'], ['quay', 'batre', -70], ['viet', 'batre', 'Đẻ rồi à? Con gái hả? Mẹ tròn con vuông chưa?', { m: 'vui', c: 'chemieng' }], ['lam', 'batre', 'joy', 2], ['fx', 'giay', .3, 2.6, .6], ['ke', 'Lần này thì bà hiểu. Chả cần ai dịch.', 'ba']
      ] },
      { thu: 7 },
      { phim: [
        ['canh', 'pho', { gio: 20, dan: 0, ks: KS2, den: [3, 4, O203], cua: 1 }], ['dat', 'ba', 9.25, 8.9, 50], ['dat', 'co', 10.7, 10.0, -120, { khongvali: 1 }], ['dat', 'abao', 8.3, 10.1, 70], ['mat', 'co', 'hien'],
        ['may', [9.85, 1.42, 13.7], [9.95, 1.18, 9.4], 26, { vao: ['ba', 'co'] }], ['viet', 'ba', 'Cháu gái này xinh quá. Cháu ở đâu đến chơi thế?', { m: 'hien', c: 'dua' }],
        ['may', [10.0, 1.36, 12.3], [8.4, 1.28, 10.1], 23, { p: [9.7, 1.35, 11.9], s: 5, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['nghi', .8], ['ke', 'Tối qua bà vừa ôm cô ấy.'],
        ['may', [9.55, 1.33, 12.0], [10.7, 1.28, 10.0], 21, { vao: ['co'] }], ['noi', 'co', '明天是我的生日。', 'míngtiān shì wǒ de shēngrì.', 'Ngày mai là sinh nhật cháu.', { m: 'hien', d: '温柔地说，有一点害羞' }],
        ['may', [9.5, 1.35, 14.2], [9.5, 1.15, 9.7], 35, { p: [9.5, 1.33, 13.7], s: 6, vao: ['ba', 'co', 'abao'] }], ['viet', 'abao', 'Mai là sinh nhật cô ấy, bà ạ.', { m: 'vui' }], ['viet', 'ba', 'Thế thì phải nấu một bữa thật to!', { m: 'vui', c: 'chemieng' }], ['fx', 'tim', 'ba'], ['nghi', .6]
      ] }
    ] },
    /* ============ TẬP 8 ============ */
    { vi: 'Món nợ ba ngày', zh: '不要钱', py: 'bú yào qián', moc: 'Món nợ ba ngày, hơn hai mươi năm mới có người tới trả.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 8, dan: 1, tam: [158, 0, 10] }], ['dat', 'chiban', 157.2, 9.6, 40], ['dat', 'abao', 158.8, 10.2, -80], ['dat', 'co', 160.2, 10.1, -80, { khongvali: 1 }],
        ['may', [172, 9, 30], [157, 3, 2], 38, { p: [164, 3.2, 20], l: [158, 1.8, 6], s: 5, vao: ['chiban', 'abao', 'co'] }], ['ke', 'Chợ Hạ Long. Mua tôm cho tiệc sinh nhật.'], ['may', [158.8, 1.5, 15.8], [158.6, 1.1, 10], 31, { vao: ['chiban', 'abao', 'co'] }],
        ['noi', 'chiban', '八十块！', 'bāshí kuài!', 'Tám mươi đồng!', { m: 'tinh', d: '市场里大声吆喝报价' }], ['chon', 'Trả giá đi!', [['太贵了！', 'tài guì le!', 'Đắt quá!'], ['太好了！', 'tài hǎo le!', 'Tốt quá!']], ['Bạn khen giá tốt. Chị bán hàng định lấy thêm hai mươi.']],
        ['noi', 'chiban', '七十块？', 'qīshí kuài?', 'Bảy mươi?', { m: 'nghi', d: '试探着降价' }], ['chon', 'Gần được rồi, thêm câu nữa!', [['便宜一点吧！', 'piányi yìdiǎn ba!', 'Rẻ thêm chút đi!'], ['贵一点吧！', 'guì yìdiǎn ba!', 'Đắt thêm chút đi!']], ['Cả chợ quay lại nhìn người xin mua đắt hơn.']],
        ['lam', 'chiban', 'joy'], ['noi', 'chiban', '好，六十！', 'hǎo, liùshí!', 'Được, sáu mươi!', { m: 'cuoi', d: '爽快地答应，哈哈笑' }], ['ke', 'Tôm tươi về tới bếp thì khách đã đứng kín quầy.']
      ] },
      { ca: 8 },
      { phim: [
        ['canh', 'pho', { gio: 20.2, dan: 0, ks: KS3, den: [3, 4, O203], cua: 1 }], ['dat', 'ba', 9.2, 8.95, 40], ['dat', 'co', 10.3, 10.0, -115, { khongvali: 1 }], ['dat', 'abao', 8.1, 10.35, 75], ['mat', 'ba', 'cuoi'], ['mat', 'abao', 'cuoi'],
        ['may', [9.25, 1.35, 14.4], [9.25, 1.15, 9.7], 31, { p: [9.25, 1.33, 13.7], s: 6, vao: ['ba', 'co', 'abao'] }], ['fx', 'giay', 9.3, 3.0, 10.4], ['noi', 'co', '谢谢大家！', 'xièxie dàjiā!', 'Cảm ơn cả nhà!', { m: 'cuoi', c: 'chap', d: '过生日，幸福地感谢大家' }], ['ke', 'Tiệc sinh nhật tan. Ai cũng no căng.'],
        ['may', [9.3, 1.34, 11.9], [9.2, 1.18, 8.95], 23, { vao: ['ba'] }], ['viet', 'ba', 'Cả nhà ăn cơm chưa? Để bà đi nấu.', { m: 'hien', c: 'dua' }], ['may', [9.3, 1.36, 12.7], [8.1, 1.28, 10.35], 24, { vao: ['abao'] }], ['mat', 'abao', 'lo'], ['ke', 'Bà vừa ăn xong. Hai bát.'],
        ['may', [9.35, 1.34, 12.0], [10.3, 1.26, 10.0], 23, { vao: ['co'] }], ['noi', 'co', '这是三天的房钱。', 'zhè shì sān tiān de fángqián.', 'Đây là tiền phòng ba ngày.', { m: 'hien', c: 'dua', d: '双手递上旧信封，郑重又温柔' }], ['ke', 'Một phong bì cũ. Ông Lâm giữ nó hơn hai mươi năm.'],
        ['may', [9.6, 1.42, 13.4], [9.75, 1.18, 9.4], 26, { vao: ['ba', 'co'] }], ['viet', 'ba', 'Đã bảo không lấy mà! Bố con nhà này cứng đầu thế.', { m: 'cuoi', c: 'vay2' }], ['ke', 'Chuyện ấy thì bà nhớ.'],
        ['chuyen'],
        ['canh', 'phong', { gio: 9, mua: .5, xua: 1, sang: 0, aomua: 1 }], ['dat', 'lam', -.32, .75, 70, { tren: 'phong' }], ['dat', 'batre', 1.02, .75, -70, { tren: 'phong' }], ['may', [.35, 1.4, 4.9], [.35, 1.12, .6], 31, { phong: 1, p: [.35, 1.38, 4.4], s: 7, vao: ['lam', 'batre'] }], ['ke', 'Hôm cậu ấy đi, giời vẫn còn mưa.', 'ba'],
        ['may', [1.3, 1.42, 2.65], [-.3, 1.32, .75], 25, { phong: 1, vao: ['lam'] }], ['noi', 'lam', '多少钱？', 'duōshao qián?', 'Bao nhiêu tiền ạ?', { m: 'lo', c: 'dua', d: '不好意思地掏出钱包，诚恳地问' }],
        ['may', [-.65, 1.42, 2.65], [1.0, 1.3, .75], 25, { phong: 1, vao: ['batre'] }], ['viet', 'batre', 'Thôi! Để tiền mua sữa cho con.', { m: 'hien', c: 'vay2' }],
        ['chon', 'Câu của bà, nói bằng tiếng Trung?', [['不要钱！', 'bú yào qián!', 'Không lấy tiền!'], ['要钱！', 'yào qián!', 'Đưa tiền đây!']], ['Đúng ngược lại. Tiểu Lâm hoảng hốt móc ví.']],
        ['may', [-.75, 1.62, .9], [-2.0, 1.5, -2.0], 30, { phong: 1, p: [-1.0, 1.6, .45], s: 6, vao: [] }], ['ke', 'Cái áo ấy bà treo đấy mấy năm, chả cho ai động vào.', 'ba'],
        ['canh', 'phong', { gio: 9, mua: .5, xua: 1, sang: 0 }], ['dat', 'lamao', -.32, .75, 70, { tren: 'phong' }], ['dat', 'batre', .72, .75, -70, { tren: 'phong' }], ['mat', 'lamao', 'rung'], ['may', [.2, 1.4, 4.1], [.2, 1.14, .6], 29, { phong: 1, p: [.2, 1.38, 3.7], s: 7, vao: ['lamao', 'batre'] }], ['viet', 'batre', 'Mặc vào cháu. Ngoài ấy còn mưa.', { m: 'rung', c: 'dua' }],
        ['may', [1.0, 1.38, 2.3], [-.3, 1.3, .75], 22, { phong: 1, p: [.85, 1.36, 2.05], s: 5, vao: ['lamao'] }], ['noi', 'lamao', '谢谢……谢谢您！', 'xièxie… xièxie nín!', 'Cảm ơn… cảm ơn cô!', { m: 'cuoikhoc', c: 'chap', d: '哽咽，深深感激，几乎说不出话' }], ['lam', 'lamao', 'bow', 2]
      ] },
      { thu: 8 },
      { phim: [
        ['canh', 'phong', { gio: 21, mua: .4 }], ['tieng', 'mua'], ['dat', 'co', -.32, .75, 70, { tren: 'phong', khongvali: 1 }], ['dat', 'ba', 1.02, .75, -70, { tren: 'phong' }], ['may', [1.1, 1.38, 2.4], [-.3, 1.28, .75], 23, { phong: 1, vao: ['co'] }], ['noi', 'co', '爸爸说，还给您。', 'bàba shuō, huán gěi nín.', 'Bố cháu dặn, trả lại cho bà.', { m: 'rung', c: 'omnguc', d: '轻声，郑重，替父亲完成心愿' }],
        ['chuyen'],
        ['canh', 'phong', { gio: 21, mua: .4, aomua: 2 }], ['tieng', 'mua'], ['dat', 'coao', 1.6, .9, -130, { tren: 'phong', khongvali: 1 }], ['dat', 'ba', -.30, -.5, -125, { tren: 'phong' }], ['dat', 'abao', 1.5, -.3, -110, { tren: 'phong' }], ['nhin', 'ba', [-2.06, 1.5, -2.1]], ['nhin', 'abao', [-2.06, 1.5, -2.1]], ['nhin', 'coao', 'ba'],
        ['may', [.9, 1.6, 3.7], [-1.2, 1.3, -1.5], 33, { phong: 1, p: [.7, 1.58, 3.1], s: 6, vao: [] }], ['ke', 'Chiếc móc trống hơn hai mươi năm, đêm nay lại có áo.'],
        ['lam', 'ba', 'an'], ['may', [-1.35, 1.66, -.55], [-2.05, 1.5, -2.1], 26, { phong: 1, p: [-1.72, 1.6, -1.2], l: [-2.06, 1.54, -2.1], s: 5, vao: [] }], ['cham', [-2.06, 1.5, -2.0], 'Nhìn cổ áo', ['雨衣', 'yǔyī', 'áo mưa']], ['ke', 'Trong cổ áo có chữ thêu bằng chỉ đỏ: HẢI.'],
        ['lam', 'coao', 'an'], ['may', [.15, 1.4, 1.75], [1.5, 1.28, -.3], 23, { phong: 1, vao: ['abao'] }], ['quay', 'abao', -50], ['mat', 'abao', 'sung'], ['ke', 'Áo này không phải của cô ấy. Cũng không phải của ông Lâm.'],
        ['dat', 'ba', -.32, -.6, 0, { tren: 'phong' }], ['nhin', 'ba', [-2.0, 1.45, -1.2]], ['may', [.45, 1.36, 1.5], [-.32, 1.2, -.6], 22, { phong: 1, p: [.28, 1.34, 1.15], s: 7, vao: ['ba'] }], ['viet', 'ba', 'Áo của nó đấy. Hôm ấy nó quên không mang.', { m: 'khoc', c: 'omnguc' }], ['nghi', .8], ['set'], ['toi']
      ] }
    ] },
    /* ============ TẬP 9 ============ */
    { vi: 'Câu bà sợ quên', zh: '一定', py: 'yídìng', moc: 'Còn thiếu đúng một tiếng. Hôm nay bạn nghe ra.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 17.6, dan: 1, tam: [101, 0, 12] }], ['dat', 'abao', 100.4, 11.1, 30], ['dat', 'coao', 102, 11.1, -20, { khongvali: 1 }], ['may', [70, 20, 62], [100, 9, 14], 38, { p: [88, 13, 36], l: [101, 8, 12], s: 7, vao: [] }], ['ke', 'Cầu Bãi Cháy, lúc hoàng hôn.'],
        ['may', [101.2, 8.0, 14.7], [101.2, 7.75, 11.1], 46, { vao: ['abao', 'coao'] }], ['noi', 'coao', '以前没有桥。', 'yǐqián méiyǒu qiáo.', 'Ngày trước không có cầu.', { m: 'nghi', d: '看着远方，若有所思' }], ['chon', 'Vậy ông Lâm qua đây bằng gì?', [['坐船', 'zuò chuán', 'đi tàu thuyền'], ['坐飞机', 'zuò fēijī', 'đi máy bay']], ['Máy bay đậu giữa vịnh? Cô ấy cười to quá, xe cũng ngoái lại.']],
        ['tieng', 'dienthoai'], ['lam', 'coao', 'phone'], ['may', [100.9, 8.0, 13.6], [102, 7.8, 11.1], 30, { vao: ['coao'] }], ['noi', 'coao', '爸爸，你一定要来！', 'bàba, nǐ yídìng yào lái!', 'Bố ơi, bố nhất định phải đến nhé!', { m: 'rung', d: '打电话恳求爸爸，语气急切、坚定，"一定"两个字说得很重' }],
        ['may', [101.7, 8.0, 13.4], [100.4, 7.8, 11.1], 28, { p: [101.4, 7.97, 13.0], s: 4, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['ke', '"Yídìng"… "Í-tinh"!'], ['chu', '一定', 'yídìng', 'nhất định'], ['manh', 4],
        ['mat', 'abao', 'cuoikhoc'], ['viet', 'abao', 'Cháu nhất định quay lại… Bà ơi, cháu hiểu rồi!', { m: 'cuoikhoc', c: 'omnguc' }], ['ke', 'Bạn chạy một mạch về. Vừa tới cửa thì cả đoàn khách ùa vào.']
      ] },
      { ca: 9 },
      { phim: [
        ['canh', 'phong', { gio: 20.6, aomua: 2 }], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['dat', 'abao', 1.9, 1.3, -110, { tren: 'phong' }], ['di', 'abao', .42, -.1, 2.2], ['may', [-.7, 1.5, 4.4], [-.1, 1.14, -.4], 31, { phong: 1, p: [-.55, 1.45, 3.8], s: 6, vao: ['ba', 'abao'] }], ['doi', 'abao'], ['quay', 'abao', -75], ['viet', 'abao', 'Bà ơi! Cháu hiểu câu trên tàu rồi!', { m: 'vui', c: 'chemieng' }],
        ['may', [.75, 1.32, 1.35], [-.68, 1.2, -.42], 24, { phong: 1, p: [.6, 1.3, 1.05], s: 6, vao: ['ba'] }], ['viet', 'ba', 'Câu nào hả cháu?', { m: 'nghi' }],
        ['may', [-1.2, 1.42, 1.15], [.42, 1.28, -.1], 23, { phong: 1, p: [-1.0, 1.4, .95], s: 4, vao: ['abao'] }], ['mat', 'abao', 'sung'], ['nghi', 1.2], ['viet', 'abao', 'Câu… "ủa, í-tinh" ấy ạ.', { m: 'lo' }],
        ['may', [.55, 1.3, 1.0], [-.68, 1.22, -.42], 21, { phong: 1, p: [.36, 1.28, .64], s: 7, vao: ['ba'] }], ['viet', 'ba', 'Ủa… rồi gì nữa ấy nhỉ?', { m: 'lo', c: 'nghi' }], ['ke', 'Câu bà giữ hơn hai mươi năm, bà đang đánh rơi từng tiếng.'], ['mat', 'ba', 'buon'], ['nghi', .6], ['ke', 'Bạn vội mở bức thư. Dòng này viết đúng hôm cậu Lâm lên tàu.']
      ] },
      { thu: 9 },
      { phim: [
        ['canh', 'thuyen', { gio: 17.1, xua: 1, x: -3, z: 41, goc: -14, v: .55 }], ['tieng', 'song'], ['dat', 'lamao', 2.55, .2, 175, { tren: 'thuyen', khongvali: 1 }], ['dat', 'batre', -1.2, 26.8, 0], ['mat', 'lamao', 'rung'], ['mat', 'batre', 'lo'], ['nhin', 'lamao', 'batre'], ['nhin', 'batre', 'lamao'],
        ['may', [-3.9, 1.75, 22.2], [-1.7, 1.45, 32], 36, { p: [-3.3, 1.6, 22.9], s: 6, vao: ['batre'] }], ['ke', 'Vẫn chuyến tàu ấy. Lần này, bạn hiểu.'],
        ['may', [1.5, 1.5, -4.2], [2.5, 1.35, .2], 27, { tren: 'thuyen', p: [1.8, 1.46, -3.1], s: 6, vao: ['lamao'] }], ['cu', 'lamao', 'vay2'], ['noi', 'lamao', '阿姨！我一定回来！', 'āyí! wǒ yídìng huílái!', 'Cô ơi! Cháu nhất định quay lại!', { m: 'goi', xa: 1 }],
        ['may', [-.2, 1.45, 30.4], [-1.2, 1.2, 26.8], 27, { vao: ['batre'] }], ['mat', 'batre', 'ngac'], ['viet', 'batre', 'Cậu bảo gì cơ? Cô nghe chả hiểu!', { c: 'chemieng' }],
        ['may', [2.9, 1.5, -2.6], [2.55, 1.42, .2], 23, { tren: 'thuyen', p: [2.8, 1.46, -2.1], s: 5, vao: ['lamao'] }], ['noi', 'lamao', '我一定回来！', 'wǒ yídìng huílái!', 'Cháu nhất định quay lại!', { m: 'goi', xa: 1 }], ['tieng', 'coi'],
        ['ke', 'Cậu ấy không chào tạm biệt. Cậu ấy hứa.']
      ] },
      { noi: 'quaylai' },
      { phim: [
        ['canh', 'pho', { gio: 20.8, dan: 0, ks: KS3, den: [3, 4, O203, 7] }], ['dat', 'coao', 10.4, 10.1, -70, { khongvali: 1, act: 'phone' }], ['dat', 'abao', 8.7, 10, 80], ['may', [9.5, 1.35, 13.9], [9.5, 1.15, 10], 33, { vao: ['coao', 'abao'] }], ['noi', 'coao', '爸爸已经出发了！', 'bàba yǐjīng chūfā le!', 'Bố cháu lên đường rồi!', { m: 'vui', d: '又惊又喜地报告好消息' }], ['lam', 'abao', 'joy'],
        ['may', [9.3, 1.33, 12.1], [10.4, 1.28, 10.1], 23, { vao: ['coao'] }], ['noi', 'coao', '他坐船来！', 'tā zuò chuán lái!', 'Bố đi tàu tới!', { m: 'cuoikhoc', c: 'omnguc', d: '激动，眼里含着泪' }], ['ke', 'Ông muốn về bằng đúng con đường ngày ra đi.'],
        ['may', [6, 2.2, 21], [2, 4.5, 60], 40, { s: 7, p: [6, 2.6, 22], l: [2, 6, 60], vao: [] }], ['gio', 19.6], ['set'], ['ke', 'Ngoài khơi xa, một cơn bão vừa đổi hướng.'], ['toi']
      ] }
    ] },
    /* ============ TẬP 10 ============ */
    { vi: 'Đêm bão ấy', zh: '照顾', py: 'zhàogù', moc: 'Bà ốm. Đêm nay, bà kể về Hải.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 8.6, dan: 0, tam: [-113, 0, 88] }], ['dat', 'abao', -113, 90.6, 20, { y: .32 }], ['dat', 'k1', -111.2, 91, -60, { y: .32 }], ['dat', 'k2', -110, 90.6, -70, { y: .32 }], ['dat', 'k3', -114.8, 91, 70, { y: .32 }],
        ['may', [-90, 16, 124], [-112, 3, 84], 38, { p: [-102, 6, 106], l: [-112, 1.8, 89], s: 6, vao: ['k3', 'k2'] }], ['ke', 'Cảng Tuần Châu. Đoàn khách chờ bạn ra lệnh.'], ['may', [-112.4, 2, 97.4], [-112.5, 1.45, 90.8], 31, { vao: ['k3', 'abao', 'k1'] }],
        ['chon', 'Tàu sắp chạy. Hô lên!', [['出发！', 'chūfā!', 'Xuất phát!'], ['下班！', 'xiàbān!', 'Tan làm!']], ['Cả đoàn vỗ tay rồi… đi về thật.']], ['lam', 'k1', 'joy'], ['lam', 'k2', 'joy'], ['lam', 'k3', 'joy'],
        ['tieng', 'dienthoai'], ['lam', 'abao', 'phone'], ['may', [-111.6, 1.75, 93.6], [-113, 1.6, 90.6], 25, { vao: ['abao'] }], ['ke', 'Khách sạn gọi: bà ốm rồi.'], ['mat', 'abao', 'lo'], ['ke', 'Quầy đang đông. Xong ca này là chạy lên với bà!']
      ] },
      { ca: 10 },
      { phim: [
        ['canh', 'phong', { gio: 21, mua: .9, aomua: 2 }], ['tieng', 'mua'], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['mat', 'ba', 'met'], ['dat', 'coao', 1.9, 1.2, -115, { tren: 'phong', khongvali: 1 }], ['dat', 'abao', 1.35, .6, -120, { tren: 'phong' }], ['cu', 'coao', 'cam'], P_TOAN, ['di', 'coao', .42, -.1, 1], ['doi', 'coao'], ['quay', 'coao', -100],
        ['may', [-.95, 1.42, 1.5], [.4, 1.26, -.1], 24, { phong: 1, vao: ['coao'] }], ['noi', 'coao', '喝点儿热水吧。', 'hē diǎnr rèshuǐ ba.', 'Bà uống chút nước nóng đi ạ.', { m: 'hien', c: 'dua', d: '轻轻地，像哄老人一样温柔' }],
        ['nhin', 'abao', 'ba'], ['may', [.62, 1.3, 1.2], [-.68, 1.2, -.42], 23, { phong: 1, p: [.5, 1.29, .95], s: 6, vao: ['ba'] }], ['nhin', 'ba', 'abao'], ['viet', 'ba', 'Hải… về rồi đấy à con?', { m: 'ngong', c: 'dua' }], ['ke', 'Bà đang nhìn bạn.'],
        ['may', [.35, 1.42, 2.7], [1.35, 1.28, .6], 24, { phong: 1, p: [.45, 1.4, 2.4], s: 6, vao: ['abao'] }], ['quay', 'abao', -70], ['mat', 'abao', 'sung'], ['nghi', 1.6], ['viet', 'abao', 'Dạ… con về rồi đây ạ.', { m: 'rung' }],
        ['may', [.5, 1.29, .95], [-.68, 1.22, -.42], 22, { phong: 1, p: [.36, 1.28, .7], s: 6, vao: ['ba'] }], ['viet', 'ba', 'Áo mưa con để đâu rồi?', { m: 'rung' }], ['viet', 'abao', 'Con treo lên móc rồi ạ.', { m: 'rung' }], ['mat', 'ba', 'hien'], ['nghi', 1],
        ['chuyen'],
        ['canh', 'phong', { gio: 21, mua: 1, xua: 1, aomua: 1 }], ['tieng', 'mua'], ['dat', 'batre', .5, -.95, -160, { tren: 'phong' }], ['nhin', 'batre', [.35, 1.6, -2.2]], ['mat', 'batre', 'lo'], ['may', [2.0, 1.55, 3.4], [-.6, 1.3, -1.4], 36, { phong: 1, p: [1.6, 1.5, 2.6], s: 7, vao: ['batre'] }],
        ['ke', 'Thằng Hải nhà bà đi biển. Hôm ấy nó quên mang áo mưa.', 'ba'], ['set'], ['quay', 'batre', -70], ['nhin', 'batre', [-2.0, 1.5, -2.0]], ['may', [-.55, 1.42, 1.3], [.5, 1.28, -.95], 24, { phong: 1, p: [-.4, 1.4, 1.0], s: 7, vao: ['batre'] }], ['mat', 'batre', 'buon'], ['ke', 'Đêm ấy bão. Bà bật đèn phòng nó, chờ.', 'ba'], ['may', [-.75, 1.62, .9], [-2.0, 1.5, -2.0], 30, { phong: 1, p: [-1.0, 1.6, .45], s: 6, vao: [] }], ['ke', 'Chờ ba năm. Nó chả về.', 'ba'],
        ['canh', 'pho', { gio: 21, mua: 1, dan: 0, xua: 1, ks: XUA, den: [O203] }], ['tieng', 'mua'], ['dat', 'lam', 10.6, 10.6, -135], ['mat', 'lam', 'met'], ['cu', 'lam', 'om'], ['may', [13.8, 1.1, 16.6], [10, 3.0, 9], 34, { p: [13, 1.1, 15.4], l: [10, 2.2, 9], s: 6, vao: [] }], ['ke', 'Rồi một đêm bão khác, có người gõ cửa. Bà cứ tưởng là nó.', 'ba'],
        ['cua', 1], ['tieng', 'cua'], ['dat', 'batre', 9.25, 8.9, 45], ['nhin', 'batre', 'lam'], ['may', [9.0, 1.36, 11.9], [9.25, 1.24, 8.9], 23, { p: [9.05, 1.35, 11.5], s: 4, vao: ['batre'] }], ['viet', 'batre', 'Hải! Hải về đấy à con?', { m: 'goi', c: 'dua' }],
        ['may', [9.4, 1.36, 12.9], [10.6, 1.26, 10.6], 23, { p: [9.5, 1.35, 12.6], s: 5, vao: ['lam'] }], ['mat', 'lam', 'lo'], ['ke', 'Hoá ra là cậu Lâm. Ướt sũng, trạc tuổi nó.', 'ba'],
        ['quay', 'lam', -100], ['may', [10.0, 1.42, 14.0], [10.1, 1.2, 10.2], 26, { p: [10.0, 1.4, 13.4], s: 7, vao: ['batre', 'lam'] }], ['di', 'batre', 9.7, 10.15, .9], ['mat', 'batre', 'khoc'], ['doi', 'batre'], ['quay', 'batre', 75], ['cu', 'batre', 'dua'], ['ke', 'Con mình, bà không giữ được. Thì bà giữ con người ta.', 'ba'], ['nghi', .8],
        ['chuyen'],
        ['canh', 'phong', { gio: 21.6, mua: .8, aomua: 2 }], ['tieng', 'mua'], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['dat', 'coao', .42, -.1, -100, { tren: 'phong', khongvali: 1 }], ['dat', 'abao', 1.35, .6, -120, { tren: 'phong' }], ['mat', 'ba', 'rung'], ['mat', 'coao', 'rung'],
        ['may', [-.95, 1.42, 1.5], [.4, 1.26, -.1], 23, { phong: 1, p: [-.8, 1.4, 1.25], s: 8, vao: ['coao'] }], ['noi', 'coao', '您照顾了爸爸。', 'nín zhàogù le bàba.', 'Bà đã chăm sóc bố cháu.', { m: 'rung', d: '含着泪，轻声，真挚' }], ['noi', 'coao', '我来照顾您。', 'wǒ lái zhàogù nín.', 'Giờ để cháu chăm sóc bà.', { m: 'cuoikhoc', c: 'omnguc', d: '温柔而坚定' }], ['fx', 'tim', 'coao'],
        ['may', [.6, 1.3, 1.1], [-.68, 1.22, -.42], 22, { phong: 1, p: [.45, 1.29, .85], s: 6, vao: ['ba'] }], ['noi', 'ba', '谢……谢谢。', 'xiè… xièxie.', 'Cảm… cảm ơn cháu.', { m: 'cuoikhoc', d: '不会说中文的老奶奶，第一次努力说出这个词，很慢，很感动' }], ['ke', 'Lần đầu tiên, bà nói tiếng Trung mà hiểu mình nói gì.'],
        ['viet', 'ba', 'Thế cháu tên gì nhỉ?', { m: 'hien', c: 'dua' }], ['may', [1.3, 1.45, 3.3], [.5, 1.2, .1], 31, { phong: 1, vao: ['coao', 'abao'] }], ['mat', 'abao', 'ngac'], ['ke', 'Bao nhiêu ngày rồi, chưa ai hỏi cô ấy câu đó.'], ['toi']
      ] },
      { thu: 10 }
    ] },
    /* ============ TẬP 11 ============ */
    { vi: 'Tên của mưa', zh: '你叫什么名字？', py: 'nǐ jiào shénme míngzi?', moc: 'Cô ấy tên gì? Câu trả lời đang rơi xuống từ trên trời.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 15.2, dan: 0, tam: [-168, 0, -26] }], ['dat', 'abao', -167.6, -20, 40], ['dat', 'coao', -166, -19.8, -30, { khongvali: 1 }], ['dat', 'ong', -164.6, -20.2, -60, { khongvali: 1 }],
        ['may', [-140, 16, 14], [-176, 1, -36], 40, { p: [-156, 7, 0], l: [-172, 1, -30], s: 6, vao: [] }], ['ke', 'Bãi cọc Bạch Đằng, phía tây vịnh.'], ['may', [-165.8, 1.7, -12.8], [-166, 1.2, -20], 30, { vao: ['abao', 'coao', 'ong'] }], ['noi', 'ong', '他们为什么赢了？', 'tāmen wèishénme yíng le?', 'Vì sao họ thắng?', { m: 'nghi', d: '好奇地问导游' }],
        ['chon', 'Quân ta cắm cọc dưới sông, chờ nước rút. Trả lời sao?', [['因为他们很聪明！', 'yīnwèi tāmen hěn cōngming!', 'Vì họ rất mưu trí!'], ['因为今天很热！', 'yīnwèi jīntiān hěn rè!', 'Vì hôm nay rất nóng!']], ['"Vì hôm nay rất nóng." Ông khách gật gù, lấy khăn lau mồ hôi.']], ['lam', 'ong', 'joy'],
        ['mua', .5], ['gio', 17.8], ['set'], ['ke', 'Mây đen kéo về vịnh. Loa ngoài bến báo bão.']
      ] },
      { ca: 11 },
      { phim: [
        ['canh', 'pho', { gio: 19.4, dan: 0, ks: KS3, mua: .7, den: [3, 4, O203, 7], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 9.25, 8.9, 45, { act: 'docthu' }], ['dat', 'abao', 8.3, 10.1, 70], ['dat', 'coao', 12.2, 11.2, 30, { khongvali: 1 }], ['mat', 'ba', 'nghi'],
        ['may', [9.5, 1.36, 12.0], [9.25, 1.12, 8.9], 24, { p: [9.45, 1.34, 11.6], s: 5, vao: ['ba'] }], ['viet', 'ba', 'Tờ giấy này của ai ấy nhỉ? Toàn chữ gì đâu.', { m: 'nghi' }], ['ke', 'Bức thư bà cất hơn hai mươi năm.'],
        ['may', [10.0, 1.36, 12.3], [8.4, 1.28, 10.1], 24, { vao: ['abao'] }], ['viet', 'abao', 'Của bà đấy ạ. Để cháu đọc cho bà nghe.', { m: 'rung', c: 'dua' }],
        ['may', [11.0, 1.35, 14.0], [12.2, 1.28, 11.2], 25, { p: [11.2, 1.34, 13.6], s: 7, vao: ['coao'] }], ['nhin', 'coao', [12.8, 3.2, 14]], ['cu', 'coao', 'dua'], ['mat', 'coao', 'hien'], ['ke', 'Ngoài hiên, cô ấy đưa tay hứng mưa, mỉm cười.'], ['cu', 'coao', null], ['nhin', 'coao', null],
        ['dat', 'abao', 10.9, 11.0, 70], ['may', [11.5, 1.35, 15.2], [11.6, 1.18, 11.1], 30, { vao: ['abao', 'coao'] }],
        ['chon', 'Hỏi tên cô ấy đi. Muộn lắm rồi đấy!', [['你叫什么名字？', 'nǐ jiào shénme míngzi?', 'Bạn tên là gì?'], ['你叫什么鱼？', 'nǐ jiào shénme yú?', 'Bạn tên là cá gì?']], ['Cô ấy nghĩ một lúc: chắc là cá vàng.']],
        ['may', [11.1, 1.34, 13.3], [12.2, 1.3, 11.2], 21, { p: [11.3, 1.33, 13.0], s: 5, vao: ['coao'] }], ['quay', 'coao', -40], ['noi', 'coao', '我叫小雨。', 'wǒ jiào Xiǎoyǔ.', 'Mình tên là Tiểu Vũ.', { m: 'cuoi', d: '微笑着，轻轻地说出自己的名字' }], ['chu', '小雨', 'Xiǎoyǔ', 'mưa nhỏ'], ['ke', 'Mưa nhỏ. Vì sao lại là mưa? Dòng thứ mười một có câu trả lời.']
      ] },
      { thu: 11 },
      { phim: [
        ['canh', 'pho', { gio: 21, dan: 0, ks: KS3, mua: 1, den: [3, 4, O203, 7] }], ['tieng', 'mua'], ['dat', 'coao', 10.6, 10.4, -40, { khongvali: 1, act: 'phone' }], ['dat', 'abao', 8.7, 10, 70], ['mat', 'abao', 'lo'], ['mat', 'coao', 'lo'], ['set'], ['may', [9.5, 1.34, 12.7], [10.6, 1.28, 10.4], 23, { p: [9.7, 1.33, 12.3], s: 5, vao: ['coao'] }],
        ['noi', 'coao', '爸爸的船还在海上！', 'bàba de chuán hái zài hǎi shang!', 'Tàu của bố còn ngoài khơi!', { m: 'goi', d: '惊慌失措，带着哭腔' }], ['mat', 'coao', 'khoc'], ['ke', 'Sóng cao quá đầu người. Tàu không tìm được đường vào bến.'],
        ['may', [16.5, 1.6, 21], [7, 6.2, 6], 38, { p: [15.6, 1.6, 19.6], l: [7.6, 5.6, 7], s: 6, vao: [] }], ['set'], ['nghi', .3], ['dien', 0], ['den', 3, 0], ['den', 4, 0], ['den', 7, 0], ['tieng', 'den'], ['nghi', .9], ['ke', 'Cả phố mất điện.'],
        ['may', [13, 1.5, 15.5], [8.4, 5.4, 8.4], 26, { fov: 20, s: 5, vao: [] }], ['nghi', 1.2], ['den', O203, 0], ['tieng', 'den'], ['nghi', .8], ['ke', 'Hơn hai mươi năm, đây là đêm mưa đầu tiên phòng 203 không sáng đèn.'], ['set'], ['toi']
      ] }
    ] },
    /* ============ TẬP 12 ============ */
    { vi: 'Mừng con về nhà', zh: '欢迎回家', py: 'huānyíng huí jiā', moc: 'Cả phố mất điện. Ngoài khơi, một con tàu đang tìm đường về.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 21, dan: 0, ks: KS3, mua: 1, dien: 0, den: [], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 9.2, 8.95, 40], ['dat', 'coao', 10.3, 10.0, -115, { khongvali: 1 }], ['dat', 'abao', 8.1, 10.35, 75], ['mat', 'coao', 'khoc'], ['mat', 'abao', 'lo'], ['may', [9.3, 1.4, 15.0], [9.25, 1.2, 9.7], 31, { p: [9.3, 1.36, 14.0], s: 7, vao: ['ba', 'coao', 'abao'] }], ['set'], ['ke', 'Tối đen. Gió giật. Từ ngoài khơi, chẳng ai thấy được bờ.'],
        ['may', [9.4, 1.34, 11.9], [9.2, 1.18, 8.95], 22, { p: [9.35, 1.33, 11.4], s: 5, vao: ['ba'] }], ['nhin', 'ba', [11, 1.6, 20]], ['viet', 'ba', 'Tối thế này, nó biết đường nào mà về.', { m: 'lo', c: 'omnguc' }],
        ['may', [9.2, 1.36, 12.7], [8.1, 1.28, 10.35], 22, { p: [9.0, 1.35, 12.3], s: 4, vao: ['abao'] }], ['mat', 'abao', 'quyet'], ['ke', 'Phố không có điện. Nhưng nhà nào cũng còn một ngọn đèn.'],
        ['chon', 'Hô cho cả phố nghe!', [['开灯！', 'kāi dēng!', 'Bật đèn lên!'], ['关灯！', 'guān dēng!', 'Tắt đèn đi!']], ['Tối om thế này rồi, còn đèn nào mà tắt!']], ['chu', '开灯', 'kāi dēng', 'bật đèn'],
        ['dentay', 'abao', 1], ['tieng', 'den'], ['nghi', .7], ['dat', 'co', 10.05, 9.35, -110, { khongvali: 1 }], ['lam', 'coao', 'an'], ['mat', 'co', 'rung'], ['mat', 'ba', 'hien'], ['may', [9.7, 1.42, 13.0], [9.65, 1.18, 9.2], 25, { p: [9.7, 1.4, 12.5], s: 6, vao: ['ba', 'co'] }], ['viet', 'ba', 'Mặc vào con. Ngoài ấy còn mưa.', { m: 'hien', c: 'dua' }], ['ke', 'Chiếc áo mưa của Hải. Lần thứ hai, bà khoác nó cho con người ta.'],
        ['dat', 'abao', 7.6, 12.3, 0], ['dentay', 'abao', 1], ['dat', 'k1', 9.0, 12.7, 0, { khongvali: 1 }], ['dat', 'k2', 10.4, 12.3, 0, { khongvali: 1 }], ['dat', 'k3', 11.8, 12.6, 0], ['may', [9.8, 1.5, 17.6], [9.7, 1.4, 12.4], 32, { p: [9.8, 1.6, 18.4], s: 7, vao: ['k1', 'k2', 'k3'] }], ['nghi', .4], ['dentay', 'k1', 1], ['tieng', 'den'], ['nghi', .4], ['dentay', 'k2', 1], ['nghi', .3], ['dentay', 'k3', 1], ['tieng', 'den'], ['den', 3, 1], ['den', O203, 1], ['ke', 'Vị khách đầu tiên của bạn bật đèn. Rồi người thứ hai, thứ ba.'],
        ['dat', 'laido', 2.0, 20.6, 0], ['dat', 'ong', 3.3, 21.0, 0, { khongvali: 1 }], ['dat', 'be', 4.5, 21.3, 0], ['dat', 'chiban', 5.7, 20.9, 0], ['dat', 'anhho', 7.0, 21.1, 0], ['dat', 'sep', 8.3, 20.8, 0], ['may', [5.1, 1.55, 28.2], [5.1, 1.35, 20.9], 33, { p: [5.1, 1.7, 29.4], s: 7, vao: ['laido', 'ong', 'be', 'chiban', 'anhho', 'sep'] }], ['dentay', 'laido', 1], ['nghi', .3], ['dentay', 'be', 1], ['tieng', 'den'], ['nghi', .3], ['dentay', 'chiban', 1], ['dentay', 'ong', 1], ['nghi', .3], ['dentay', 'anhho', 1], ['dentay', 'sep', 1], ['tieng', 'den'], ['ke', 'Bác lái đò. Em bé làng chài. Chị bán tôm. Cả sếp Vương.'],
        ['den', 4, 1], ['den', 6, 1], ['den', 7, 1], ['may', [24, 5, 46], [4, 7, 4], 40, { s: 9, p: [30, 11, 58], l: [14, 8, 6], vao: [] }], ['dien', 1, 5], ['tieng', 'chuong'], ['ke', 'Rồi cả phố.'],
        ['canh', 'pho', { gio: 21, mua: 1, dien: 0, ks: KS3, den: [3, 4, O203, 6, 7], tam: [101, 0, 12] }], ['tieng', 'mua'], ['may', [74, 7, 56], [101, 9, 12], 40, { p: [80, 8, 48], l: [101, 9.5, 12], s: 6, vao: [] }], ['nghi', .4], ['dien', 1, 1.6], ['tieng', 'chuong'], ['ke', 'Rồi cả cây cầu.'], ['nghi', 1.1],
        ['canh', 'thuyen', { gio: 21, mua: 1, ks: KS3, dien: 1, x: 4, z: 68, goc: 90, v: .9, den: [3, 4, O203, 6, 7] }], ['tieng', 'mua'], ['dat', 'lamgia', 3.0, 0, 90, { tren: 'thuyen', khongvali: 1 }], ['mat', 'lamgia', 'lo'], ['may', [1.1, 2.0, .6], [-.1, 2.3, -14], 42, { tren: 'thuyen', s: 7, p: [.9, 1.9, 0], vao: [] }], ['ke', 'Trên tàu, có người đang nhìn về phía bờ.'],
        ['may', [1.0, 1.65, -6.6], [0, 1.4, -3.0], 25, { tren: 'thuyen', p: [.85, 1.6, -6.1], s: 6, vao: ['lamgia'] }], ['noi', 'lamgia', '灯……亮了！', 'dēng… liàng le!', 'Đèn… sáng rồi!', { m: 'cuoikhoc', d: '在风雨中的船上，看到岸边亮起灯光，激动得哽咽' }], ['tieng', 'coi'], ['toi'],
        ['canh', 'pho', { gio: 21.6, dan: 0, ks: KS3, mua: .8, den: [3, 4, O203, 6, 7], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 8.75, 9.3, 80], ['dat', 'lamgia', 12.4, 13.2, -145], ['dat', 'co', 13.6, 13.6, -130, { khongvali: 1 }], ['may', [14.6, 1.2, 17.6], [10.6, 2.6, 8.8], 36, { p: [13.2, 1.25, 16.4], l: [10.2, 1.9, 9], s: 6, vao: [] }], ['di', 'lamgia', 10.2, 9.75, 1.2], ['di', 'co', 11.7, 11.0, 1.2], ['doi', 'lamgia', 'co'], ['quay', 'lamgia', -95],
        ['may', [8.9, 1.4, 12.0], [10.2, 1.3, 9.75], 23, { vao: ['lamgia'] }], ['noi', 'lamgia', '阿姨，您好！我是小林。', 'āyí, nín hǎo! wǒ shì Xiǎo Lín.', 'Chào cô ạ! Cháu là Tiểu Lâm.', { m: 'rung', d: '六十岁的男人，像当年的年轻人一样恭敬地问候，声音颤抖' }], ['ke', 'Câu đầu tiên của bức thư.'],
        ['may', [9.7, 1.34, 12.1], [8.75, 1.18, 9.3], 22, { p: [9.6, 1.33, 11.7], s: 5, vao: ['ba'] }], ['viet', 'ba', 'Ông… ông tìm ai đấy ạ?', { m: 'nghi' }], ['may', [9.0, 1.38, 11.8], [10.2, 1.3, 9.75], 21, { vao: ['lamgia'] }], ['mat', 'lamgia', 'sung'], ['nghi', 1.2], ['ke', 'Bà không nhận ra ông. Bà quên hết rồi.'],
        ['noi', 'lamgia', '阿姨……我一定……', 'āyí… wǒ yídìng…', 'Cô ơi… cháu nhất định…', { m: 'khoc', c: 'omnguc', d: '哽咽，说到一半说不下去' }],
        ['may', [9.5, 1.33, 11.5], [8.75, 1.2, 9.3], 20, { p: [9.4, 1.32, 11.15], s: 8, vao: ['ba'] }], ['mat', 'ba', 'sung'], ['nghi', 1.8], ['noi', 'ba', '……回来。', '…huílái.', '…quay lại.', { m: 'khoc', d: '七十多岁的老奶奶，像从很深的记忆里找回这两个字，声音沙哑、发抖、很轻' }], ['ke', 'Quên hết. Chỉ còn đúng một câu.'],
        ['cu', 'ba', 'dua'], ['nghi', .8]
      ] },
      { noi: 'venha' },
      { phim: [
        ['canh', 'pho', { gio: 21.6, dan: 0, ks: KS3, mua: .8, den: [3, 4, O203, 6, 7], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 8.95, 9.4, 80], ['dat', 'lamgia', 9.9, 9.45, -80, { khongvali: 1 }], ['mat', 'lamgia', 'cuoikhoc'],
        ['may', [9.5, 1.38, 12.7], [9.5, 1.2, 9.25], 23, { p: [9.5, 1.36, 12.3], s: 6, vao: ['ba', 'lamgia'] }], ['noi', 'ba', '欢迎……回家！', 'huānyíng… huí jiā!', 'Mừng con về nhà!', { m: 'cuoikhoc', c: 'om', d: '七十多岁的老奶奶，一个字一个字地说，又哭又笑，等了二十多年' }], ['fx', 'tim', 'ba'],
        ['dat', 'co', 10.55, 9.6, -90, { khongvali: 1 }], ['dat', 'abao', 8.1, 9.9, 80], ['mat', 'co', 'cuoikhoc'], ['mat', 'abao', 'cuoikhoc'], ['cu', 'ba', 'om'], ['may', [9.4, 1.42, 13.9], [9.4, 1.2, 9.4], 30, { s: 9, p: [9.4, 2.2, 17.0], l: [9.3, 2.3, 9], vao: ['abao', 'ba', 'lamgia', 'co'] }], ['lam', 'lamgia', 'bow', 2.4], ['mua', 0], ['ke', 'Mưa tạnh.'], ['cu', 'ba', null], ['lam', 'co', 'joy', 2], ['lam', 'abao', 'joy', 2], ['ke', 'Tối nay khách sạn mở tiệc. Ca trực lớn nhất đời bạn!']
      ] },
      { ca: 12 },
      { thu: 12 },
      { phim: [
        ['canh', 'pho', { gio: 20.6, dan: 1, ks: Object.assign({}, KS5, { own: Object.assign({}, KS5.own, { umbrella: 0 }) }), den: [3, 4, O203, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] }],
        ['dat', 'ba', .6, 26.6, 0], ['dat', 'lamgia', 1.7, 26.6, 0, { khongvali: 1 }], ['dat', 'co', 2.8, 26.7, 0, { khongvali: 1 }], ['dat', 'abao', -.5, 26.7, 0], ['dat', 'laido', -1.8, 26.4, 5], ['dat', 'ong', 4, 26.5, -5, { khongvali: 1 }], ['mat', 'ba', 'hien'], ['mat', 'lamgia', 'hien'], ['mat', 'co', 'cuoi'], ['mat', 'abao', 'cuoi'],
        ['may', [1.2, 1.5, 35.4], [1.1, 1.6, 26.6], 34, { s: 7, p: [1.2, 1.9, 37.6], l: [1.1, 4.6, 22], vao: ['laido', 'ong'] }], ['ke', 'Bà nhờ bạn đọc to bức thư. Từ đầu đến cuối.'], ['may', [1.1, 2.3, 22.6], [1.1, 2.9, 40], 40, { s: 38, p: [1.1, 2.6, 21.6], l: [1.1, 10, 44], vao: [] }], ['docThu'], ['ke', 'Hơn hai mươi năm. Mười hai dòng.'], ['fx', 'phaohoa', 24], ['nghi', 3], ['ke', 'Và bạn đã tự đọc hết.'],
        ['may', [20, 3.4, 34], [6, 9, 6], 40, { s: 9, p: [28, 9, 44], l: [5, 9, 6], vao: [] }], ['nghi', 4.5],
        ['chuyen'],
        ['canh', 'phong', { gio: 22, aomua: 2 }], ['dat', 'ba', -.70, -.42, 55, { tren: 'phong', ngoi: 1, y: .35 }], ['dat', 'abao', .42, -.1, -80, { tren: 'phong' }], ['mat', 'ba', 'hien'], ['mat', 'abao', 'hien'], ['may', [1.4, 1.5, 4.2], [-.1, 1.15, -.6], 32, { phong: 1, p: [1.15, 1.45, 3.6], s: 7, vao: ['ba', 'abao'] }], ['ke', 'Khuya. Bạn định tắt đèn phòng 203.'],
        ['may', [.6, 1.3, 1.1], [-.68, 1.22, -.42], 22, { phong: 1, p: [.45, 1.29, .85], s: 7, vao: ['ba'] }], ['viet', 'ba', 'Cứ để đèn đấy cháu. Nhỡ đâu còn ai chưa về.', { m: 'hien' }],
        ['canh', 'pho', { gio: 22.5, dan: 0, ks: KS3, den: [O203] }], ['tieng', 'song'], ['may', [13, 1.5, 15.5], [8.4, 5.4, 8.4], 24, { p: [15.5, 1.7, 21], l: [8, 6.4, 7], fov: 36, s: 9, vao: [] }], ['nghi', 2.4], ['chu', '剧终', 'jùzhōng', 'hết phim'], ['ketPhim']
      ] }
    ] }
  ];
  /** điền sẵn cho mỗi góc máy danh sách người sẽ nói trong góc ấy (vao), để máy giữ họ trong khung ở mọi cỡ màn; góc nào ghi vao thì giữ nguyên */
  for (const T of TAP) for (const b of T.buoc) if (b.phim) b.phim.forEach((o, i) => {
    if (o[0] !== 'may' && o[0] !== 'lia') return; const v = new Set(); for (let k = i + 1; k < b.phim.length; k++) { const x = b.phim[k]; if (/^(may|canh|lia)$/.test(x[0])) break; if (/^(noi|viet)$/.test(x[0])) v.add(x[1]); else if (x[0] === 'chon') v.add('abao'); }
    if (o[0] === 'may') { o[4] = Object.assign({}, o[4]); if (!o[4].vao) o[4].vao = [...v]; } else if (!o[5] && v.size) o[5] = [...v];
  });
  /** chữ viết trên 12 chiếc đèn trời ở cảnh kết */
  const DEN = ['您好', '下龙湾', '三天', '热水', '笑', '想家', '女儿', '不要钱', '回家', '谢谢', '小雨', '来看您'];
  /** câu cậu Lâm hét trên tàu, tách thành bốn mảnh; ok = từ mảnh thứ mấy thì hiện chữ. nghe: bà bắt chước ra sao */
  const MANH = [{ zh: '我', py: 'wǒ', vi: 'tôi', nghe: 'ủa', ok: 2 }, { zh: '一定', py: 'yídìng', vi: 'nhất định', nghe: 'í-tinh', ok: 4 }, { zh: '回', py: 'huí', vi: 'về', nghe: 'huấy', ok: 3 }, { zh: '来', py: 'lái', vi: 'đến', nghe: 'lái', ok: 1 }];
  const PHIM = { THU, TAP, O203, DEN, MANH };
  if (typeof module !== 'undefined' && module.exports) module.exports = PHIM; root.BKPhim = PHIM;
})(typeof window !== 'undefined' ? window : globalThis);
