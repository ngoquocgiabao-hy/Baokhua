/* =====================================================================
   PHIM TƯƠNG TÁC "BỨC THƯ PHÒNG 203" 二零三号房的信 èr líng sān hào fáng de xìn (v10 · 27/12/2026)
   12 tập, mỗi tập ứng với 1 chương Hành trình (STORY c1–c12), 1 ca trực (ca-data.js) và 1 dòng thư.
   Truyện hư cấu. Bà không biết tiếng Trung; người chơi học tới đâu thì đọc được thư tới đó.
   THU : 12 dòng thư {zh, py, vi, tu: [[chữ, pinyin, nghĩa]…], nhieu: [2 cách hiểu sai]}
   TAP : 12 tập {vi, zh, py, moc (câu mời xem), buoc: […]}; mỗi bước là {phim:[lệnh…]} | {ca:n} | {tro:'xiao'|'chill'} | {thu:n} | {noi:'mã cảnh nói'} (người chơi nói ra miệng, noi.html)
   Lệnh phim (chạy lần lượt, hotel/phim.js đọc):
     ['canh', nơi, {gio, mua, dan, ks:{star, floors, open, own}, den:[ô cửa sổ], xua, cua, bui}]   nơi: pho | phong | thuyen
     ['dat', vai, x, z, hướng°, {ngoi, nam, tren, khongvali, act}] · ['di', vai, x, z, tốc độ] · ['doi', vai…] · ['quay', vai, hướng°] · ['lam', vai, động tác, giây]
     ['may', [máy], [nhìn], góc, {p, l, s, fov, phong, tren, theo}] · ['lia', [máy], [nhìn], giây, góc]
     ['ke', lời dẫn, người kể?] · ['viet', vai, câu tiếng Việt, {m, c}] (chỉ bà có giọng Việt: 'ke' ghi thêm 'ba' là bà kể; thu bằng tools/phim/giong_viet.py) · ['noi', vai, chữ, pinyin, nghĩa, {m, c, d}]
     ['kin', vai, chữ, dòng hiện ra, {m, c, d, xa}]   câu nhân vật chưa hiểu: chỉ nghe tiếng, KHÔNG hiện chữ Hán (giải nghĩa ở tập 9)
       m: nét mặt (KIEU trong w-mat.js) · c: cử chỉ (CU trong w-nguoi.js) · d: lời dặn diễn cảm cho giọng đọc (tools/phim/giong.py) · xa: tiếng vọng từ xa
     ['mat', vai, nét mặt, giây] · ['cu', vai, cử chỉ] · ['nhin', vai, vai khác | [x, y, z] | null] · ['cui', vai, độ] · ['nghieng', vai, độ]
     ['moMan'] màn tên phim, chạm để bật tiếng · ['moThu'] chạm chữ đầu tiên của bức thư
     ['chon', tình huống, [[chữ, pinyin, nghĩa]…] (câu đầu là câu đúng), [phản ứng khi chọn sai…]] · ['cham', [x,y,z], nhãn, [chữ, pinyin, nghĩa]]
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
    { vi: 'Rồng và mưa', zh: '下龙湾', py: 'Xiàlóng Wān', moc: 'Ai bật đèn phòng 203 mỗi đêm mưa?', buoc: [
      { phim: [
        ['canh', 'phong', { gio: 21, mua: 1, bui: 1 }], ['tieng', 'mua'], ['dat', 'ba', -1.0, -.2, 60, { tren: 'phong', ngoi: 1 }], P_TOAN,
        ['ke', 'Bạn chạy lên tầng. Cửa phòng 203 mở.'],
        ['dat', 'abao', 1.9, 1.5, -110, { tren: 'phong' }], ['di', 'abao', .6, .5, 1.5], ['doi', 'abao'],
        ['may', [1.9, 1.35, 2.9], [-.8, .95, -.3], 32, { phong: 1 }],
        ['viet', 'ba', 'Đêm nào mưa, bà cũng bật đèn phòng này.'], ['viet', 'ba', 'Để cậu ấy còn biết đường quay lại.'],
        ['may', [-1.9, 1.3, 2.8], [.5, 1.05, .3], 30, { phong: 1 }], ['viet', 'abao', 'Cậu ấy viết gì trong thư hả bà?'],
        ['may', [.6, 1.15, 2], [-1, .95, -.2], 26, { phong: 1 }], ['lam', 'ba', 'sad', 2], ['viet', 'ba', 'Bà có biết chữ Trung đâu. Cháu đọc tiếp giúp bà.'],
        ['chuyen'],
        ['canh', 'thuyen', { gio: 9.5, x: 30, z: 96, goc: 0, v: .9 }], ['dat', 'laido', -2.4, -.5, 80, { tren: 'thuyen' }], ['dat', 'abao', .4, .3, 100, { tren: 'thuyen' }], ['dat', 'co', 1.9, -.2, 160, { tren: 'thuyen', khongvali: 1 }],
        ['may', [-11, 7.5, 13], [4, 3, -14], 40, { tren: 'thuyen', p: [-6, 3, 9], l: [2, 1.6, -6], s: 6, vao: ['laido', 'abao', 'co'] }],
        ['ke', 'Sáng hôm sau, bạn đưa khách ra vịnh.'],
        ['viet', 'laido', 'Ngày xưa rồng mẹ đáp xuống đây, nhả ngọc thành đảo.'],
        ['may', [2.6, 1.7, 5.6], [.4, 1.35, -.4], 34, { tren: 'thuyen' }], ['lam', 'co', 'joy'],
        ['noi', 'co', '下龙湾很大！', 'Xiàlóng Wān hěn dà!', 'Vịnh Hạ Long rất lớn!'], ['quay', 'co', -90],
        ['chon', 'Cô ấy chỉ hòn đảo bé xíu. Bạn nói sao?', [['很小！', 'hěn xiǎo!', 'Rất nhỏ!'], ['很大！', 'hěn dà!', 'Rất lớn!']], ['Lớn á? Bác lái đò cười đến rơi cả nón.']],
        ['lam', 'laido', 'joy'], ['mua', 1], ['gio', 17.5], ['tieng', 'mua'], ['nghi', .8], ['noi', 'co', '下雨了！', 'xià yǔ le!', 'Mưa rồi!'], ['lam', 'co', 'nhay'],
        ['ke', 'Cả đoàn ướt sũng kéo về khách sạn.']
      ] },
      { ca: 2 },
      { phim: [
        ['canh', 'pho', { gio: 19.6, mua: .7, dan: 0, ks: KS1, den: [3, O203] }], ['tieng', 'mua'], ['dat', 'ba', 8.7, 9.3, 60], ['dat', 'abao', 10, 9.6, -80],
        ['may', [9.5, 1.3, 14.4], [9.3, 1.05, 9.4], 30, { vao: ['ba', 'abao'] }],
        ['viet', 'ba', 'Chìa khoá phòng 203 đây. Cháu lên dọn đi.'], ['tieng', 'thu'], ['lam', 'abao', 'joy'],
        ['viet', 'ba', 'À, dưới gối… còn một thứ nữa.'], ['lam', 'ba', 'bow'], ['ke', 'Nói rồi bà đi mất.']
      ] },
      { thu: 2 }
    ] },
    /* ============ TẬP 3 ============ */
    { vi: 'Phòng này, đúng phòng này', zh: '二零三', py: 'èr líng sān', moc: 'Cô gái áo vàng quay lại, và chỉ xin đúng phòng 203.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 10, dan: 1, ks: KS1 }], ['dat', 'abao', 8.8, 9.8, 70], ['dat', 'co', 14, 10.3, -90], ['di', 'co', 10.3, 10.1, 1.8],
        ['may', [9.6, 1.4, 15.8], [9.6, 1.1, 10], 31], ['ke', 'Cô gái áo mưa vàng quay lại.'], ['doi', 'co'],
        ['noi', 'co', '我要一个房间。', 'wǒ yào yí ge fángjiān.', 'Tôi muốn một phòng.'],
        ['chon', 'Hỏi cô ấy ở mấy ngày.', [['几天？', 'jǐ tiān?', 'Mấy ngày?'], ['几岁？', 'jǐ suì?', 'Mấy tuổi?']], ['Bạn vừa hỏi tuổi. Cô ấy đỏ mặt.']],
        ['noi', 'co', '三天。', 'sān tiān.', 'Ba ngày.'], ['ke', 'Bạn đưa chìa khoá phòng 201. Cô ấy lắc đầu.'],
        ['may', [8.5, 1.3, 13], [10.2, 1.2, 10], 24], ['noi', 'co', '不要。二零三。', 'bú yào. èr líng sān.', 'Không. Phòng 203.'],
        ['may', [10.5, 1.3, 13], [8.9, 1.2, 9.8], 24, { vao: ['abao'] }], ['lam', 'abao', 'nhay', .6], ['ke', 'Sao cô ấy biết có phòng 203?'],
        ['ke', 'Mà phòng ấy bụi hơn hai mươi năm. Dọn mau!']
      ] },
      { tro: 'xiao', vi: 'Dọn phòng 203', zh: '消消乐', py: 'xiāoxiāolè', loi: 'Ghép 3 để quét bụi phòng 203.' },
      { phim: [
        ['canh', 'phong', { gio: 15, bui: 0, sang: 0 }], ['dat', 'abao', .1, .3, -120, { tren: 'phong' }], P_TOAN, ['tieng', 'xong'], ['ke', 'Phòng 203 sáng bóng như ngày xưa.'], ['dat', 'abao', .15, -1.1, -90, { tren: 'phong' }],
        ['may', [.3, 1.5, 2.2], [-1.3, .7, -1.4], 30, { phong: 1 }],
        ['cham', [-1.45, .72, -1.6], 'Nhấc cái gối lên', ['枕头', 'zhěntou', 'cái gối']], ['tieng', 'thu'],
        ['anh', 'Dưới gối là một tấm ảnh.', ['照片', 'zhàopiàn', 'tấm ảnh']],
        ['ke', 'Bà hồi trẻ. Và một người khách lạ, đeo kính.']
      ] },
      { ca: 3 },
      { phim: [
        ['canh', 'phong', { gio: 18.6, sang: 1 }], ['dat', 'abao', 1.7, .9, -110, { tren: 'phong' }], ['dat', 'co', 1.0, 1.7, -150, { tren: 'phong' }], P_TOAN, ['di', 'co', -.2, -.1, .9],
        ['ke', 'Tối đó, cô ấy bước vào phòng 203.'], ['doi', 'co'], ['quay', 'co', -160], ['may', [-1.7, 1.3, 1.9], [-.1, 1.05, -.2], 28, { phong: 1, vao: ['co'] }],
        ['ke', 'Cô ấy đứng im rất lâu.'], ['quay', 'co', 20], ['nghi', .6], ['noi', 'co', '就是这儿。', 'jiù shì zhèr.', 'Chính là chỗ này.'], ['lam', 'co', 'sad', 3], ['ke', 'Cô ấy chưa từng tới đây. Hay là đã từng?']
      ] },
      { thu: 3 }
    ] },
    /* ============ TẬP 4 ============ */
    { vi: 'Một cốc nước nóng', zh: '一杯热水', py: 'yì bēi rèshuǐ', moc: 'Trong va li đỏ có một chiếc cốc của nhà bà.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 11, dan: 0, tam: [70, 0, 200] }], ['dat', 'ong', 70.5, 200.75, 40, { y: 14.8, khongvali: 1 }], ['dat', 'co', 71.4, 200.2, 0, { y: 14.8, khongvali: 1 }], ['dat', 'abao', 69.5, 200.9, 60, { y: 14.8 }],
        ['may', [92, 27, 226], [70, 15, 200], 36, { p: [81, 19.5, 213], l: [70.6, 15.6, 200.6], s: 6, vao: ['ong', 'co', 'abao'] }], ['ke', 'Đảo Ti Tốp. Hơn bốn trăm bậc đá.'],
        ['may', [71.4, 16.2, 206.6], [70.5, 15.9, 200.8], 32], ['lam', 'ong', 'sad', 4], ['noi', 'ong', '我很累！', 'wǒ hěn lèi!', 'Tôi mệt quá!'], ['noi', 'co', '我想喝水。', 'wǒ xiǎng hē shuǐ.', 'Tôi muốn uống nước.'],
        ['chon', 'Đưa gì cho cô ấy?', [['水', 'shuǐ', 'nước'], ['鱼', 'yú', 'cá'], ['山', 'shān', 'núi']], ['Cô ấy nhìn con cá. Con cá nhìn cô ấy.', 'Núi thì đang đứng trên rồi còn gì.']],
        ['noi', 'co', '有热水吗？', 'yǒu rèshuǐ ma?', 'Có nước nóng không?'], ['lam', 'abao', 'nhay', .6],
        ['ke', 'Nắng 35 độ mà xin nước nóng! Khách Trung Quốc quen thế.'], ['ke', 'Nhớ nhé: rèshuǐ là nước nóng. Tối nay cần đấy.']
      ] },
      { ca: 4 },
      { tro: 'chill', vi: 'Ngâm suối nóng cho đỡ mỏi chân', zh: '泡温泉', py: 'pào wēnquán', loi: 'Leo núi xong, cả đoàn đi ngâm suối nóng.' },
      { phim: [
        ['canh', 'phong', { gio: 21, mua: 1, xua: 1 }], ['tieng', 'mua'], ['dat', 'lam', -1.05, -.35, 70, { tren: 'phong', ngoi: 1, khongvali: 1 }], ['dat', 'batre', 1.3, .4, -90, { tren: 'phong', act: 'play' }], P_TOAN,
        ['ke', 'Phòng này, đêm bão năm ấy.'], ['di', 'batre', .05, -.1, 1], ['doi', 'batre'], ['lam', 'batre', 'dung'], ['quay', 'batre', -100], ['may', [-.5, 1.3, 3.3], [-.5, .95, -.2], 29, { phong: 1, vao: ['lam', 'batre'] }],
        ['viet', 'batre', 'Uống đi con. Nước nóng cho ấm bụng.'], ['noi', 'lam', '热水……谢谢！', 'rèshuǐ… xièxie!', 'Nước nóng… cảm ơn!'], ['fx', 'tim', 'batre'],
        ['chuyen'],
        ['canh', 'phong', { gio: 20.4 }], ['dat', 'co', 1.05, -.35, 60, { tren: 'phong' }], ['dat', 'abao', -.4, .5, 90, { tren: 'phong' }], ['may', [2.3, 1.25, 1.5], [1.5, .95, -1.1], 30, { phong: 1, p: [2, 1.12, .7], l: [1.62, .92, -1.1], s: 4, fov: 20 }],
        ['ke', 'Bây giờ. Trên bàn cô ấy có một chiếc cốc cũ.'], ['cham', [1.65, .92, -1.07], 'Nhìn kỹ chiếc cốc', ['杯子', 'bēizi', 'cái cốc']], ['ke', 'Trên cốc in hai chữ: BÃI CHÁY.'], ['ke', 'Cốc của nhà bà. Sao cô ấy lại có?']
      ] },
      { thu: 4 }
    ] },
    /* ============ TẬP 5 ============ */
    { vi: 'Hai người không hiểu nhau', zh: '看左边', py: 'kàn zuǒbian', moc: 'Không chung một chữ nào, họ nói chuyện bằng cách gì?', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 14.5, dan: 0, tam: [140, 0, 246] }], ['dat', 'abao', 139.9, 247.4, 30, { y: .22 }], ['dat', 'co', 141.4, 247.3, -10, { y: .22, khongvali: 1 }], ['dat', 'k3', 142.7, 247.9, -40, { y: .22 }],
        ['may', [160, 9, 272], [138, 8, 240], 38, { p: [150, 4.2, 260], l: [139.6, 4, 243], s: 6, vao: ['abao', 'k3'] }], ['ke', 'Hang Sửng Sốt. Bạn làm hướng dẫn viên.'],
        ['may', [142.2, 1.8, 254], [141.2, 1.35, 247.5], 30], ['noi', 'co', '在哪儿？', 'zài nǎr?', 'Ở đâu cơ?'],
        ['chon', 'Cửa hang ở bên trái. Chỉ đường đi!', [['左边！', 'zuǒbian!', 'Bên trái!'], ['右边！', 'yòubian!', 'Bên phải!']], ['Cả đoàn rẽ phải. Phía ấy là… biển.']],
        ['lam', 'co', 'joy'], ['quay', 'co', -140], ['noi', 'co', '看！很漂亮！', 'kàn! hěn piàoliang!', 'Nhìn kìa! Đẹp quá!'], ['ke', 'Ai cũng quên cả đói. Tới tối thì nhớ ra hết.']
      ] },
      { ca: 5 },
      { phim: [
        ['canh', 'phong', { gio: 10, mua: .8, xua: 1 }], ['tieng', 'mua'], ['dat', 'lam', -.9, .2, 70, { tren: 'phong', khongvali: 1 }], ['dat', 'batre', .9, .2, -70, { tren: 'phong' }], ['may', [0, 1.35, 4.1], [0, 1.0, 0], 32, { phong: 1, vao: ['lam', 'batre'] }],
        ['ke', 'Ngày thứ hai của cơn bão.'], ['lam', 'batre', 'wave'], ['viet', 'batre', 'Đói chưa? Ăn… cơm? Măm măm?'], ['lam', 'lam', 'nhay', .6], ['noi', 'lam', '……猫？', '…māo?', '…Con mèo?'],
        ['lam', 'batre', 'joy'], ['lam', 'lam', 'joy'], ['fx', 'tim', 'lam'], ['fx', 'tim', 'batre'], ['ke', 'Chẳng ai hiểu ai. Mà cười mãi không thôi.'],
        ['chuyen'],
        ['canh', 'pho', { gio: 20, dan: 0, ks: KS2, den: [3, 4, O203] }], ['dat', 'co', 4.6, 24.6, 30, { khongvali: 1, act: 'phone' }], ['dat', 'abao', 9.6, 18.2, -30], ['may', [1.8, 1, 29.4], [5.6, 2.2, 20], 34, { s: 6, p: [2.6, 1, 28.4] }],
        ['ke', 'Tối. Cô ấy gọi điện ngoài bãi biển.'], ['noi', 'co', '爸爸，我找到了。', 'bàba, wǒ zhǎodào le.', 'Bố ơi, con tìm thấy rồi.'], ['may', [7.4, 1.3, 21.6], [9.6, 1.3, 18.3], 26, { vao: ['abao'] }], ['ke', 'Tìm thấy cái gì?']
      ] },
      { thu: 5 }
    ] },
    /* ============ TẬP 6 ============ */
    { vi: 'Tấm ảnh trong va li đỏ', zh: '她在哪儿？', py: 'tā zài nǎr?', moc: 'Cô ấy rút ra một tấm ảnh. Người trong ảnh là bà.', buoc: [
      { phim: [
        ['canh', 'thuyen', { gio: 16.2, x: 236, z: 217, goc: 0, v: .35 }], ['dat', 'abao', .1, .1, 60, { tren: 'thuyen' }], ['dat', 'co', 1.5, .1, 20, { tren: 'thuyen', khongvali: 1 }], ['dat', 'be', 2.9, .5, -60, { tren: 'thuyen' }],
        ['may', [-9, 6.5, 15], [3, 1.4, -8], 38, { tren: 'thuyen', p: [-5, 3.6, 10], l: [2, 1.4, -4], s: 6, vao: ['abao', 'co', 'be'] }], ['ke', 'Làng chài Cửa Vạn. Một em bé nhảy sang thuyền.'],
        ['may', [1.4, 1.75, 6.4], [1.5, 1.2, 0], 32, { tren: 'thuyen', vao: ['abao', 'co', 'be'] }],
        ['chon', 'Hỏi nhà em ở đâu.', [['你家在哪儿？', 'nǐ jiā zài nǎr?', 'Nhà em ở đâu?'], ['你是鱼吗？', 'nǐ shì yú ma?', 'Em là cá à?']], ['Em bé cười ngặt nghẽo: em có phải cá đâu!']],
        ['lam', 'be', 'wave'], ['noi', 'be', '我家在船上！', 'wǒ jiā zài chuán shang!', 'Nhà em ở trên thuyền!'], ['quay', 'co', 160], ['lam', 'co', 'sad', 3], ['noi', 'co', '我想家。', 'wǒ xiǎng jiā.', 'Tôi nhớ nhà.'], ['ke', 'Ngày mai cô ấy phải trả phòng.']
      ] },
      { ca: 6 },
      { thu: 6 },
      { phim: [
        ['canh', 'pho', { gio: 18.4, dan: 0, ks: KS2, den: [3, O203] }], ['dat', 'co', 10.6, 10.1, -90], ['dat', 'abao', 9.1, 10.2, 80], ['may', [9.8, 1.35, 15.4], [9.8, 1.1, 10], 30, { vao: ['co', 'abao'] }], ['ke', 'Hết ba ngày. Cô ấy mở va li, lấy ra một tấm ảnh.'], ['tieng', 'thu'],
        ['anh', 'Giống hệt tấm ảnh dưới gối.', ['一样', 'yíyàng', 'giống nhau']], ['noi', 'co', '她在哪儿？', 'tā zài nǎr?', 'Bà ấy ở đâu?'],
        ['cua', 1], ['dat', 'ba', 9.25, 8.75, 20], ['may', [10.9, 1.35, 13.6], [9.4, 1.25, 8.9], 26, { fov: 18, s: 5, vao: ['ba'] }], ['tieng', 'chuong'], ['ke', 'Sau lưng bạn, có tiếng rơi vỡ.'], ['lam', 'ba', 'sad', 4],
        ['viet', 'ba', 'Tấm ảnh ấy… cháu là gì của cậu Lâm?'], ['may', [8.9, 1.3, 12.6], [10.6, 1.25, 10.1], 22], ['noi', 'co', '我是他的……', 'wǒ shì tā de…', 'Cháu là… của ông ấy.'], ['set'], ['toi']
      ] }
    ] },
    /* ============ TẬP 7 ============ */
    { vi: 'Con gái', zh: '女儿', py: 'nǚ\'ér', moc: 'Cô ấy là ai? Câu trả lời nằm ở dòng thứ bảy.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 18.5, dan: 0, ks: KS2, den: [3, O203], cua: 1 }], ['dat', 'co', 10.4, 10, -120], ['dat', 'ba', 9.2, 9.3, 50], ['dat', 'abao', 8.2, 10.1, 80], ['may', [9.9, 1.35, 14.8], [9.5, 1.1, 9.7], 30],
        ['noi', 'co', '我是小林的女儿。', 'wǒ shì Xiǎo Lín de nǚ\'ér.', 'Cháu là con gái của Tiểu Lâm.'], ['lam', 'ba', 'joy', 2], ['fx', 'tim', 'ba'], ['viet', 'ba', 'Trời ơi! Hỏi nó giúp bà: bố nó có khoẻ không?'],
        ['chon', 'Dịch giúp bà nào!', [['他好吗？', 'tā hǎo ma?', 'Ông ấy có khoẻ không?'], ['他贵吗？', 'tā guì ma?', 'Ông ấy có đắt không?']], ['"Ông ấy có đắt không?" Bà mà hiểu được là bạn no đòn.']],
        ['noi', 'co', '他很好！', 'tā hěn hǎo!', 'Bố cháu rất khoẻ!'], ['noi', 'co', '以前他在工厂上班。', 'yǐqián tā zài gōngchǎng shàngbān.', 'Trước đây bố cháu làm ở nhà máy.'],
        ['chuyen'],
        ['canh', 'pho', { gio: 7.2, dan: 0, tam: [238, 0, 86] }], ['dat', 'anhho', 238.4, 84, 60, { y: 0 }], ['dat', 'abao', 239.9, 84.2, -60, { y: 0 }], ['dat', 'co', 241.1, 84, -80, { y: 0, khongvali: 1 }],
        ['may', [256, 26, 108], [238, 6, 62], 40, { p: [246, 10, 98], l: [239.5, 4, 76], s: 6, vao: ['anhho', 'co'] }], ['ke', 'Cẩm Phả, bảy giờ sáng. Nhà máy cũ của ông Lâm.'],
        ['may', [240, 1.7, 90.6], [239.8, 1.2, 84], 30, { vao: ['anhho', 'abao', 'co'] }], ['noi', 'anhho', '早上好！我们七点上班。', 'zǎoshang hǎo! wǒmen qī diǎn shàngbān.', 'Chào buổi sáng! Bảy giờ bọn anh vào ca.'], ['lam', 'anhho', 'wave'], ['ke', 'Kỹ sư Lâm từng làm ở đây. Mưa bão, ông lạc đường tới nhà bà.'],
        ['dat', 'sep', 238.2, 85.4, 80, { y: 0 }], ['may', [237.0, 1.6, 89.8], [238.9, 1.2, 84.8], 32, { vao: ['sep', 'abao'] }], ['mat', 'sep', 'cuoi', 3], ['cu', 'sep', 'vay2'], ['ke', 'Quản lý Vương là bạn cũ của ông. Ông ấy nhờ bạn đi cùng một chuyến hàng.'], ['cu', 'sep', null], ['ke', 'Sáng hôm sau, xe hỏng giữa đường. Bảy rưỡi, điện thoại rung.']
      ] },
      { noi: 'sep730' },
      { phim: [
        ['canh', 'pho', { gio: 18.6, dan: 0, ks: KS2, den: [3, O203] }], ['dat', 'sep', 9.1, 10.2, 70], ['dat', 'anhho', 7.9, 10.0, 60], ['dat', 'abao', 10.6, 10.1, -90], ['may', [9.6, 1.4, 15.2], [9.3, 1.15, 10], 30, { vao: ['sep', 'anhho', 'abao'] }], ['mat', 'sep', 'cuoi', 4], ['cu', 'sep', 'vay2'], ['ke', 'Hàng tới kịp. Tối nay sếp Vương kéo cả đồng nghiệp cũ của ông Lâm tới khách sạn.']
      ] },
      { ca: 7 },
      { phim: [
        ['canh', 'phong', { gio: 6.6, mua: .5, xua: 1, sang: 0 }], ['dat', 'lam', -1.05, -.35, 70, { tren: 'phong', ngoi: 1, khongvali: 1 }], ['may', [1.3, 1.35, 2.4], [-.5, .95, -1], 34, { phong: 1, vao: ['lam'] }], ['ke', 'Sáng thứ ba. Chiếc điện thoại đổ chuông.'], ['tieng', 'dienthoai'], ['fx', 'chuong'], ['nghi', 1.2],
        ['cham', [-.03, .8, -1.72], 'Nhấc máy', ['电话', 'diànhuà', 'điện thoại']], ['lam', 'lam', 'dung'], ['lam', 'lam', 'phone'], ['noi', 'lam', '……女儿？', '…nǚ\'ér?', '…Con gái?'], ['lam', 'lam', 'dung'], ['lam', 'lam', 'joy', 3], ['tieng', 'xong'], ['noi', 'lam', '我的女儿出生了！', 'wǒ de nǚ\'ér chūshēng le!', 'Con gái tôi chào đời rồi!'],
        ['dat', 'batre', 1.5, .5, -90, { tren: 'phong' }], ['di', 'batre', .2, .1, 2.2], ['may', [-.4, 1.4, 3.9], [-.4, 1.0, -.2], 32, { phong: 1, vao: ['lam', 'batre'] }], ['doi', 'batre'], ['lam', 'batre', 'joy', 2.5], ['fx', 'giay', -.3, 2.6, 0], ['viet', 'batre', 'Đẻ rồi hả? Con gái hả? Mẹ tròn con vuông chưa?'], ['ke', 'Lần này thì bà hiểu.']
      ] },
      { thu: 7 },
      { phim: [
        ['canh', 'pho', { gio: 19.4, dan: 0, ks: KS2, den: [3, 4, O203] }], ['dat', 'co', 5.4, 18.1, 60, { khongvali: 1 }], ['dat', 'abao', 6.8, 18.2, -60], ['may', [5.2, 1.4, 22.6], [6, 1.2, 18], 30, { vao: ['co', 'abao'] }], ['ke', 'Đứa bé ấy đang đứng cạnh bạn.'], ['noi', 'co', '明天是我的生日。', 'míngtiān shì wǒ de shēngrì.', 'Ngày mai là sinh nhật tôi.'], ['lam', 'abao', 'nhay', .8], ['ke', 'Mai á? Phải đi chợ ngay!']
      ] }
    ] },
    /* ============ TẬP 8 ============ */
    { vi: 'Không lấy tiền', zh: '不要钱', py: 'bú yào qián', moc: 'Món nợ ba ngày, hơn hai mươi năm mới có người tới trả.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 8, dan: 1, tam: [158, 0, 10] }], ['dat', 'chiban', 157.2, 9.6, 40], ['dat', 'abao', 158.8, 10.2, -80], ['dat', 'co', 160.2, 10.1, -80, { khongvali: 1 }],
        ['may', [172, 9, 30], [157, 3, 2], 38, { p: [164, 3.2, 20], l: [158, 1.8, 6], s: 5, vao: ['chiban', 'abao', 'co'] }], ['ke', 'Chợ Hạ Long. Mua tôm cho tiệc sinh nhật.'], ['may', [158.8, 1.5, 15.8], [158.6, 1.1, 10], 31],
        ['noi', 'chiban', '八十块！', 'bāshí kuài!', 'Tám mươi đồng!'], ['chon', 'Trả giá đi!', [['太贵了！', 'tài guì le!', 'Đắt quá!'], ['太好了！', 'tài hǎo le!', 'Tốt quá!']], ['Bạn khen giá tốt. Chị bán hàng định lấy thêm hai mươi.']],
        ['noi', 'chiban', '七十块？', 'qīshí kuài?', 'Bảy mươi?'], ['chon', 'Gần được rồi, thêm câu nữa!', [['便宜一点吧！', 'piányi yìdiǎn ba!', 'Rẻ thêm chút đi!'], ['贵一点吧！', 'guì yìdiǎn ba!', 'Đắt thêm chút đi!']], ['Cả chợ quay lại nhìn người xin mua đắt hơn.']],
        ['lam', 'chiban', 'joy'], ['noi', 'chiban', '好，六十！', 'hǎo, liùshí!', 'Được, sáu mươi!'], ['fx', 'giay', 158.6, 2.6, 10], ['ke', 'Tôm tươi về tới bếp thì khách đã đứng kín quầy.']
      ] },
      { ca: 8 },
      { phim: [
        ['canh', 'phong', { gio: 9, xua: 1, sang: 0 }], ['dat', 'lam', -.7, .3, 80, { tren: 'phong' }], ['dat', 'batre', .8, .3, -80, { tren: 'phong' }], ['may', [.1, 1.35, 4], [0, 1.0, 0], 31, { phong: 1, vao: ['lam', 'batre'] }], ['ke', 'Sáng cuối cùng. Mưa ngớt.'],
        ['noi', 'lam', '多少钱？', 'duōshao qián?', 'Bao nhiêu tiền ạ?'], ['viet', 'batre', 'Thôi! Để tiền mua sữa cho con.'], ['lam', 'batre', 'wave'],
        ['chon', 'Câu của bà, nói bằng tiếng Trung?', [['不要钱！', 'bú yào qián!', 'Không lấy tiền!'], ['要钱！', 'yào qián!', 'Đưa tiền đây!']], ['Đúng ngược lại. Tiểu Lâm hoảng hốt móc ví.']], ['lam', 'lam', 'bow', 2.5], ['fx', 'tim', 'lam']
      ] },
      { thu: 8 },
      { phim: [
        ['canh', 'pho', { gio: 19.8, dan: 0, ks: KS3, den: [3, 4, O203] }], ['dat', 'ba', 8.6, 9.6, 80], ['dat', 'co', 10.1, 9.8, -90, { khongvali: 1 }], ['dat', 'abao', 11.6, 10.1, -100], ['may', [9.9, 1.35, 15], [9.9, 1.1, 9.7], 30],
        ['noi', 'co', '这是三天的房钱。', 'zhè shì sān tiān de fángqián.', 'Đây là tiền phòng ba ngày.'], ['ke', 'Một phong bì cũ. Ông Lâm giữ nó hơn hai mươi năm.'], ['viet', 'ba', 'Đã bảo không lấy mà! Cả bố lẫn con đều cứng đầu.'], ['lam', 'ba', 'joy'], ['lam', 'co', 'joy'], ['fx', 'tim', 'ba'], ['ke', 'Bà xếp phong bì vào ngăn kéo, cạnh bức thư.']
      ] }
    ] },
    /* ============ TẬP 9 ============ */
    { vi: 'Mưa tạnh', zh: '雨停了', py: 'yǔ tíng le', moc: 'Ngày cậu ấy đi, bà đứng trên bến tới khi khuất tàu.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 17.6, dan: 1, tam: [101, 0, 12] }], ['dat', 'abao', 100.4, 11.1, 30], ['dat', 'co', 102, 11.1, -20, { khongvali: 1 }], ['may', [70, 20, 62], [100, 9, 14], 38, { p: [88, 13, 36], l: [101, 8, 12], s: 7 }], ['ke', 'Cầu Bãi Cháy, lúc hoàng hôn.'],
        ['may', [101.2, 8.0, 14.7], [101.2, 7.75, 11.1], 46], ['noi', 'co', '以前没有桥。', 'yǐqián méiyǒu qiáo.', 'Ngày trước không có cầu.'], ['chon', 'Vậy ông Lâm qua đây bằng gì?', [['坐船', 'zuò chuán', 'đi tàu thuyền'], ['坐飞机', 'zuò fēijī', 'đi máy bay']], ['Máy bay đậu giữa vịnh? Cô ấy cười to quá, xe cũng ngoái lại.']],
        ['noi', 'co', '现在只要几分钟。', 'xiànzài zhǐ yào jǐ fēnzhōng.', 'Bây giờ chỉ mất vài phút.'], ['ke', 'Tin nhắn từ khách sạn: đoàn mới đang tới!']
      ] },
      { ca: 9 },
      { phim: [
        ['canh', 'thuyen', { gio: 16.8, xua: 1, x: -4, z: 40, goc: -14, v: .8 }], ['dat', 'lam', -.4, .3, -30, { tren: 'thuyen' }], ['dat', 'batre', -1.2, 26.6, 0], ['may', [2.6, 1.5, 21.6], [-2, 1.2, 32], 34, { vao: ['batre'] }], ['ke', 'Mưa tạnh. Tàu rời bến.'], ['lam', 'batre', 'wave', 1.6],
        ['viet', 'batre', 'Về với vợ con đi! Đi cẩn thận nhé!'], ['may', [2.6, 1.7, 5.4], [-.3, 1.35, .2], 30, { tren: 'thuyen' }], ['lam', 'lam', 'wave', 1.6], ['noi', 'lam', '再见！我一定回来！', 'zàijiàn! wǒ yídìng huílái!', 'Tạm biệt! Cháu nhất định sẽ quay lại!'], ['may', [-1.2, 1.7, 21.6], [-1.2, 1.4, 30], 30, { s: 6, p: [-1.2, 2.1, 20.4], vao: ['batre'] }], ['ke', 'Bà không hiểu câu ấy. Nên bà đợi.']
      ] },
      { thu: 9 },
      { noi: 'quaylai' },
      { phim: [
        ['canh', 'pho', { gio: 20.2, dan: 0, ks: KS3, den: [3, 4, O203, 7] }], ['dat', 'co', 10.2, 10, -60, { khongvali: 1, act: 'phone' }], ['dat', 'abao', 8.7, 10, 80], ['may', [9.4, 1.35, 13.6], [9.4, 1.1, 10], 34, { vao: ['co', 'abao'] }], ['noi', 'co', '爸爸已经出发了！', 'bàba yǐjīng chūfā le!', 'Bố cháu đã lên đường rồi!'], ['lam', 'abao', 'joy'], ['ke', 'Đừng nói cho bà biết vội.']
      ] }
    ] },
    /* ============ TẬP 10 ============ */
    { vi: 'Đến lượt cháu', zh: '照顾', py: 'zhàogù', moc: 'Bà ốm. Có người pha cho bà một cốc nước nóng.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 8.6, dan: 0, tam: [-113, 0, 88] }], ['dat', 'abao', -113, 90.6, 20, { y: .32 }], ['dat', 'k1', -111.2, 91, -60, { y: .32 }], ['dat', 'k2', -110, 90.6, -70, { y: .32 }], ['dat', 'k3', -114.8, 91, 70, { y: .32 }],
        ['may', [-90, 16, 124], [-112, 3, 84], 38, { p: [-102, 6, 106], l: [-112, 1.8, 89], s: 6, vao: ['k3', 'k2'] }], ['ke', 'Cảng Tuần Châu. Đoàn khách chờ lệnh.'], ['may', [-112.4, 2, 97.4], [-112.5, 1.45, 90.8], 31, { vao: ['k3', 'abao', 'k1'] }],
        ['chon', 'Tàu sắp chạy. Hô lên!', [['出发！', 'chūfā!', 'Xuất phát!'], ['下班！', 'xiàbān!', 'Tan làm!']], ['Cả đoàn vỗ tay rồi… đi về thật.']], ['lam', 'k1', 'joy'], ['lam', 'k2', 'joy'], ['lam', 'k3', 'joy'],
        ['tieng', 'dienthoai'], ['lam', 'abao', 'phone'], ['ke', 'Điện thoại khách sạn: bà bị ốm.'], ['lam', 'abao', 'dung'], ['lam', 'abao', 'sad', 3], ['ke', 'Quầy đang đông. Xong ca này rồi chạy lên với bà!']
      ] },
      { ca: 10 },
      { phim: [
        ['canh', 'phong', { gio: 21, mua: .8 }], ['tieng', 'mua'], ['dat', 'ba', -1.05, -.35, 70, { tren: 'phong', ngoi: 1 }], ['dat', 'co', 1.3, .4, -90, { tren: 'phong', act: 'play', khongvali: 1 }], ['dat', 'abao', 2.1, 1.2, -110, { tren: 'phong' }], P_TOAN,
        ['ke', 'Phòng 203. Lại một đêm mưa.'], ['di', 'co', .05, -.1, 1], ['doi', 'co'], ['lam', 'co', 'dung'], ['quay', 'co', -100], ['may', [-.5, 1.3, 3.3], [-.5, .95, -.2], 29, { phong: 1, vao: ['ba', 'co'] }],
        ['noi', 'co', '喝点儿热水吧。', 'hē diǎnr rèshuǐ ba.', 'Bà uống chút nước nóng đi ạ.'], ['noi', 'co', '我来照顾您。', 'wǒ lái zhàogù nín.', 'Để cháu chăm sóc bà.'], ['fx', 'tim', 'co'],
        ['chuyen'], ['canh', 'phong', { gio: 21, mua: 1, xua: 1 }], ['dat', 'lam', -1.05, -.35, 70, { tren: 'phong', ngoi: 1, khongvali: 1 }], ['dat', 'batre', .05, -.1, -100, { tren: 'phong' }], ['may', [-.5, 1.3, 3.3], [-.5, .95, -.2], 29, { phong: 1, vao: ['lam', 'batre'] }],
        ['ke', 'Cùng căn phòng. Cùng chiếc cốc.'], ['chuyen'],
        ['canh', 'phong', { gio: 21, mua: .8 }], ['dat', 'ba', -1.05, -.35, 70, { tren: 'phong', ngoi: 1 }], ['dat', 'co', .05, -.1, -100, { tren: 'phong', khongvali: 1 }], ['may', [-.5, 1.3, 3.3], [-.5, .95, -.2], 29, { phong: 1, vao: ['ba', 'co'] }], ['ke', 'Chỉ khác là lần này, bà hiểu.'], ['lam', 'ba', 'joy', 1.4], ['viet', 'ba', 'Xiè… xièxie con nhé.']
      ] },
      { thu: 10 }
    ] },
    /* ============ TẬP 11 ============ */
    { vi: 'Tên của mưa', zh: '你叫什么名字？', py: 'nǐ jiào shénme míngzi?', moc: 'Mười tập rồi, bạn vẫn chưa hỏi tên cô ấy.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 15.2, dan: 0, tam: [-168, 0, -26] }], ['dat', 'abao', -167.6, -20, 40], ['dat', 'co', -166, -19.8, -30, { khongvali: 1 }], ['dat', 'ong', -164.6, -20.2, -60, { khongvali: 1 }],
        ['may', [-140, 16, 14], [-176, 1, -36], 40, { p: [-156, 7, 0], l: [-172, 1, -30], s: 6 }], ['ke', 'Bãi cọc Bạch Đằng, phía tây vịnh.'], ['may', [-165.8, 1.7, -12.8], [-166, 1.2, -20], 30], ['noi', 'ong', '他们为什么赢了？', 'tāmen wèishénme yíng le?', 'Vì sao họ thắng?'],
        ['chon', 'Quân ta cắm cọc dưới sông, chờ nước rút. Trả lời sao?', [['因为他们很聪明！', 'yīnwèi tāmen hěn cōngming!', 'Vì họ rất mưu trí!'], ['因为今天很热！', 'yīnwèi jīntiān hěn rè!', 'Vì hôm nay rất nóng!']], ['"Vì hôm nay rất nóng." Ông khách gật gù, lấy khăn lau mồ hôi.']], ['lam', 'ong', 'joy'], ['ke', 'Chiều xuống. Mây đen kéo về vịnh.']
      ] },
      { ca: 11 },
      { phim: [
        ['canh', 'pho', { gio: 19.4, dan: 0, ks: KS3, mua: .8, den: [3, 4, O203, 7] }], ['tieng', 'mua'], ['dat', 'co', 10.2, 10.4, 20, { khongvali: 1 }], ['dat', 'abao', 8.7, 9.6, 60], ['may', [10.6, 1.4, 16], [9.6, 1.2, 9.9], 30, { s: 6, p: [10.4, 1.35, 15], vao: ['co', 'abao'] }],
        ['ke', 'Trời lại mưa. Cô ấy đưa tay ra hứng, mỉm cười.'], ['lam', 'co', 'joy', 1.4], ['ke', 'Bạn mở bức thư. Dòng này, bạn đọc được rồi.']
      ] },
      { thu: 11 },
      { phim: [
        ['canh', 'pho', { gio: 19.5, dan: 0, ks: KS3, mua: .8, den: [3, 4, O203, 7] }], ['tieng', 'mua'], ['dat', 'co', 10.2, 10.4, 20, { khongvali: 1 }], ['dat', 'abao', 8.7, 9.6, 60], ['may', [8.3, 1.3, 14.2], [9.6, 1.2, 10.1], 30, { vao: ['co', 'abao'] }],
        ['chon', 'Bạn chợt nhớ: chưa từng hỏi tên cô ấy.', [['你叫什么名字？', 'nǐ jiào shénme míngzi?', 'Bạn tên là gì?'], ['你叫什么鱼？', 'nǐ jiào shénme yú?', 'Bạn tên là cá gì?']], ['Cô ấy nghĩ một lúc: chắc là cá vàng.']],
        ['quay', 'co', -60], ['nghi', .6], ['may', [9.0, 1.25, 12.8], [10.2, 1.25, 10.4], 22, { fov: 18, s: 5 }], ['noi', 'co', '我叫小雨。', 'wǒ jiào Xiǎoyǔ.', 'Tôi tên là Tiểu Vũ.'], ['chu', '小雨', 'Xiǎoyǔ', 'mưa nhỏ'],
        ['xe', 34, 14.2], ['may', [5.6, 1.6, 12.4], [14, 1.5, 12.2], 40, { p: [6.2, 1.5, 12.2], s: 3 }], ['tieng', 'xe'], ['quay', 'co', 90], ['nghi', 1.6], ['ke', 'Một chiếc xe buýt dừng lại trong mưa.'], ['ke', 'Tiểu Vũ buông rơi chiếc ô.'], ['toi']
      ] }
    ] },
    /* ============ TẬP 12 ============ */
    { vi: 'Chào mừng về nhà', zh: '欢迎回家', py: 'huānyíng huí jiā', moc: 'Đêm mưa. Đèn phòng 203 vẫn sáng.', buoc: [
      { phim: [
        ['canh', 'pho', { gio: 20.4, dan: 0, ks: KS3, mua: 1, den: [O203] }], ['tieng', 'mua'], ['xe', 23, null], ['dat', 'lamgia', 11.2, 11.2, -100], ['may', [14.4, .9, 17], [10, 3.8, 8.8], 36, { p: [13.2, 1, 16], l: [10, 2.6, 9], s: 6 }], ['set'],
        ['ke', 'Hơn hai mươi năm sau. Lại một đêm mưa.'], ['di', 'lamgia', 10.5, 10, 1.1], ['doi', 'lamgia'], ['cua', 1], ['dat', 'ba', 9.1, 8.9, 50], ['tieng', 'cua'], ['may', [9.4, 1.3, 14.2], [9.8, 1.05, 9.6], 30, { vao: ['lamgia', 'ba'] }], ['quay', 'lamgia', -110],
        ['noi', 'lamgia', '阿姨，您好！我是小林。', 'āyí, nín hǎo! wǒ shì Xiǎo Lín.', 'Chào cô ạ! Cháu là Tiểu Lâm.'], ['ke', 'Câu đầu tiên của bức thư.'], ['lam', 'ba', 'sad', 3], ['ke', 'Bà quay sang bạn. Bà muốn nói một câu mà bà chưa từng biết nói.']
      ] },
      { noi: 'venha' },
      { phim: [
        ['canh', 'pho', { gio: 20.4, dan: 0, ks: KS3, mua: 1, den: [O203], cua: 1 }], ['tieng', 'mua'], ['dat', 'ba', 9.1, 8.9, 50], ['dat', 'lamgia', 10.5, 10, -110],
        ['may', [10.9, 1.25, 13], [9.3, 1.15, 9.1], 24], ['noi', 'ba', '欢迎……回家！', 'huānyíng… huí jiā!', 'Mừng con về nhà!'], ['fx', 'tim', 'ba'],
        ['dat', 'co', 11.9, 9.9, -100, { khongvali: 1 }], ['dat', 'abao', 7.9, 9.9, 70], ['may', [9.9, 1.45, 15.4], [9.9, 1.2, 9.6], 31, { s: 6, p: [9.9, 2.2, 17.5], l: [9.8, 2.2, 9], vao: ['abao', 'ba', 'lamgia', 'co'] }], ['lam', 'lamgia', 'bow', 2.4], ['fx', 'tim', 'lamgia'], ['mua', 0], ['lam', 'co', 'joy', 2], ['lam', 'abao', 'joy', 2], ['ke', 'Mưa tạnh.'], ['ke', 'Tối nay khách sạn mở tiệc. Ca trực lớn nhất đời bạn!']
      ] },
      { ca: 12 },
      { thu: 12 },
      { phim: [
        ['canh', 'pho', { gio: 20.6, dan: 1, ks: Object.assign({}, KS5, { own: Object.assign({}, KS5.own, { umbrella: 0 }) }), den: [3, 4, O203, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] }],
        ['dat', 'ba', .6, 26.6, 0], ['dat', 'lamgia', 1.7, 26.6, 0, { khongvali: 1 }], ['dat', 'co', 2.8, 26.7, 0, { khongvali: 1 }], ['dat', 'abao', -.5, 26.7, 0], ['dat', 'laido', -1.8, 26.4, 5], ['dat', 'ong', 4, 26.5, -5, { khongvali: 1 }],
        ['may', [1.2, 1.5, 35.4], [1.1, 1.6, 26.6], 34, { s: 7, p: [1.2, 1.9, 37.6], l: [1.1, 4.6, 22], vao: ['laido', 'ong'] }], ['ke', 'Bà nhờ bạn đọc to bức thư. Từ đầu đến cuối.'], ['may', [1.1, 2.3, 22.6], [1.1, 2.9, 40], 40, { s: 38, p: [1.1, 2.6, 21.6], l: [1.1, 10, 44] }], ['docThu'], ['ke', 'Hơn hai mươi năm. Mười hai dòng.'], ['fx', 'phaohoa', 24], ['nghi', 3], ['ke', 'Và bạn đã tự đọc hết.'],
        ['may', [20, 3.4, 34], [6, 9, 6], 40, { s: 9, p: [28, 9, 44], l: [5, 9, 6] }], ['nghi', 5], ['chu', '完', 'wán', 'hết truyện'], ['ketPhim']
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
  const PHIM = { THU, TAP, O203, DEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = PHIM; root.BKPhim = PHIM;
})(typeof window !== 'undefined' ? window : globalThis);
