/* =====================================================================
   CẢNH NÓI · 开口说 (kāikǒu shuō – mở miệng nói) · lời thoại
   Người chơi NÓI TO câu trả lời; máy chấm ngay trên điện thoại (noi-core.js), giọng không gửi đi đâu.
   Sửa lời, thêm cảnh ở đây, rồi: node tools/noi/tieng.js (đọc lại giọng) và node tools/test/noi-data.js
   - `py`  : pinyin hiện cho người học (biến điệu 一/不 viết như sách dạy)
   - `doc` : (không bắt buộc) pinyin từng âm tiết để chấm, khi khác `py`; mặc định tách từ `py`
   - `y`   : điểm xử lý việc 2 = khéo, 1 = tạm được, 0 = hỏng việc
   - `sao` : vì sao câu này được / không được (hiện ở kết quả)
   Tình huống hư cấu, kiến thức chung của nghề. Không tên công ty, không tài liệu nội bộ.
   ===================================================================== */
(function (root) {
  'use strict';
  const CANH = {
    sep730: {
      ten: 'Sếp gọi lúc 7:30', zh: '老板来电', py: 'lǎobǎn láidiàn', vi: 'sếp gọi tới', nghe: 'Nhà máy, kho hàng', muc: 'HSK 2–3',
      gio: '07:30', nen: 'sep', ai: { ten: 'Quản lý Vương', zh: '王经理', py: 'Wáng jīnglǐ' },
      mo: 'Xe chở hàng hỏng giữa đường. Bạn là tổ trưởng kho, và sếp đang gọi.',
      viec: ['Nói được vì sao hàng trễ', 'Hẹn được giờ hàng tới', 'Để sếp yên tâm cúp máy'], viecLuot: [1, 2, null],   // xong khi lượt này trả lời khéo; null = lúc cúp máy
      luot: [
        { sep: { a: 's1', zh: '喂，早上好。你在哪里？', py: 'Wéi, zǎoshang hǎo. Nǐ zài nǎlǐ?', vi: 'A lô, chào buổi sáng. Em đang ở đâu?' },
          chon: [
            { id: '1a', zh: '王经理早上好，我在路上。', py: 'Wáng jīnglǐ zǎoshang hǎo, wǒ zài lùshang.', vi: 'Chào quản lý Vương, em đang trên đường ạ.', y: 2, sao: 'Chào có chức danh rồi nói ngay mình đang ở đâu.',
              dap: { a: 'r1a', zh: '好。', py: 'Hǎo.', vi: 'Tốt.' } },
            { id: '1b', zh: '我还没起床。', py: 'Wǒ hái méi qǐchuáng.', vi: 'Em chưa ngủ dậy.', y: 0, sao: '7:30 rồi. Câu này chỉ nên nói với mẹ.',
              dap: { a: 'r1b', zh: '什么？七点半了！', py: 'Shénme? Qī diǎn bàn le!', vi: 'Cái gì? Bảy rưỡi rồi!' } } ] },
        { sep: { a: 's2', zh: '今天的货为什么还没到？', py: 'Jīntiān de huò wèishénme hái méi dào?', vi: 'Hàng hôm nay sao vẫn chưa tới?' },
          chon: [
            { id: '2a', zh: '对不起，车坏了。', py: 'Duìbuqǐ, chē huài le.', vi: 'Xin lỗi, xe bị hỏng ạ.', y: 2, sao: 'Xin lỗi rồi nói ngay lý do.',
              dap: { a: 'r2a', zh: '车坏了？', py: 'Chē huài le?', vi: 'Xe hỏng à?' } },
            { id: '2b', zh: '我不知道。', py: 'Wǒ bù zhīdào.', vi: 'Em không biết.', y: 0, sao: 'Xe hỏng ngay sau lưng mà nói không biết thì sếp nóng nhất. Chưa rõ thì nói 我马上去问 (wǒ mǎshàng qù wèn · em đi hỏi ngay).',
              dap: { a: 'r2b', zh: '不知道？马上去问！', py: 'Bù zhīdào? Mǎshàng qù wèn!', vi: 'Không biết? Đi hỏi ngay!' } } ] },
        { sep: { a: 's3', zh: '那什么时候能到？', py: 'Nà shénme shíhou néng dào?', vi: 'Thế bao giờ mới tới được?' },
          chon: [
            { id: '3a', zh: '今天下午三点以前。', py: 'Jīntiān xiàwǔ sān diǎn yǐqián.', vi: 'Trước ba giờ chiều nay ạ.', y: 2, sao: 'Có giờ cụ thể thì sếp mới báo lại khách được.',
              dap: { a: 'r3a', zh: '三点以前，好。', py: 'Sān diǎn yǐqián, hǎo.', vi: 'Trước ba giờ, được.' } },
            { id: '3b', zh: '可能明天吧。', py: 'Kěnéng míngtiān ba.', vi: 'Chắc là ngày mai.', y: 0, sao: 'Hẹn mơ hồ. Sếp cần một giờ cụ thể.',
              dap: { a: 'r3b', zh: '不行！客户今天就要。', py: 'Bùxíng! Kèhù jīntiān jiù yào.', vi: 'Không được! Khách cần ngay hôm nay.' } } ] },
        { sep: { a: 's4', zh: '货一共多少箱？', py: 'Huò yígòng duōshao xiāng?', vi: 'Hàng tổng cộng bao nhiêu thùng?' },
          phieu: { dong: [['Mã hàng', 'A-07'], ['Số thùng', '240'], ['Tình trạng', 'Đang trên xe']] },
          chon: [
            { id: '4a', zh: '一共两百四十箱。', py: 'Yígòng liǎng bǎi sìshí xiāng.', vi: 'Tổng cộng 240 thùng ạ.', y: 2, sao: 'Đọc đúng số trên phiếu.',
              dap: { a: 'r4a', zh: '两百四十箱，对。', py: 'Liǎng bǎi sìshí xiāng, duì.', vi: '240 thùng, đúng rồi.' } },
            { id: '4b', zh: '一共两百一十四箱。', py: 'Yígòng liǎng bǎi yīshísì xiāng.', vi: 'Tổng cộng 214 thùng ạ.', y: 0, sao: 'Phiếu ghi 240. 四十 (sìshí) là 40, 十四 (shísì) là 14, rất dễ lẫn.',
              dap: { a: 'r4b', zh: '不对，你再看看。', py: 'Bú duì, nǐ zài kànkan.', vi: 'Không đúng, em xem lại đi.' } } ] },
        { sep: { a: 's5', zh: '客户很着急，怎么办？', py: 'Kèhù hěn zháojí, zěnme bàn?', vi: 'Khách đang sốt ruột lắm, làm sao đây?' },
          chon: [
            { id: '5a', zh: '我马上给客户打电话。', py: 'Wǒ mǎshàng gěi kèhù dǎ diànhuà.', vi: 'Em gọi cho khách ngay ạ.', y: 2, sao: 'Nhận việc và làm ngay, đúng điều sếp chờ.',
              dap: { a: 'r5a', zh: '好，快打。', py: 'Hǎo, kuài dǎ.', vi: 'Được, gọi nhanh đi.' } },
            { id: '5b', zh: '请等一下。', py: 'Qǐng děng yíxià.', vi: 'Xin chờ một chút.', y: 1, sao: 'Lịch sự, nhưng khách đang gấp mà chưa thấy cách giải quyết.',
              dap: { a: 'r5b', zh: '客户不想等！', py: 'Kèhù bù xiǎng děng!', vi: 'Khách không muốn chờ!' } } ] },
        { sep: { a: 's6', zh: '好，下午三点我等你的电话。', py: 'Hǎo, xiàwǔ sān diǎn wǒ děng nǐ de diànhuà.', vi: 'Được, ba giờ chiều tôi chờ điện thoại của em.' },
          chon: [
            { id: '6a', zh: '好的，请您放心。', py: 'Hǎo de, qǐng nín fàngxīn.', vi: 'Vâng, xin sếp yên tâm.', y: 2, sao: 'Dùng 您 (nín) và câu trấn an trước khi cúp máy.' },
            { id: '6b', zh: '好的，再见。', py: 'Hǎo de, zàijiàn.', vi: 'Vâng, chào sếp.', y: 1, sao: 'Đủ lịch sự, thiếu một câu cho sếp yên tâm.' } ] },
      ],
      ket: {
        tot: { a: 'kt', zh: '很好，辛苦了！', py: 'Hěn hǎo, xīnkǔ le!', vi: 'Tốt lắm, vất vả rồi!' },
        vua: { a: 'kv', zh: '下次早一点告诉我。', py: 'Xià cì zǎo yìdiǎn gàosu wǒ.', vi: 'Lần sau báo tôi sớm hơn một chút.' },
      },
    },
    /* ba cảnh ngắn để phim "Bức thư phòng 203" gọi trong khung: noi.html?in=1&canh=chao | quaylai | venha
       truoc / sau: lời dẫn bằng tiếng Việt [ai nói, câu, nét mặt, cử chỉ, góc máy, mã tệp giọng]; ai = 'ke' là lời kể; chỉ bà có giọng Việt */
    chao: { ten: 'Chào khách', ngan: true, zh: '你好', py: 'nǐ hǎo', vi: 'xin chào', nen: 'phim/tap1.webp', noi: 'hien', nv: [['toi', 'abao', .48, 0, -38], ['co', 'co', -.46, 0, 40, { vali: 1 }]], mo: 'Khách vừa bước vào sảnh. Chào khách bằng giọng của bạn.', luot: [
      { nhac: 'Khách vừa bước vào. Chào khách đi.', chon: [{ id: 'c1', zh: '你好！', py: 'Nǐ hǎo!', vi: 'Xin chào!', y: 2, dap: { a: 'rc1', ai: 'co', zh: '你好！请问有房间吗？', py: 'Nǐ hǎo! Qǐngwèn yǒu fángjiān ma?', vi: 'Chào bạn! Cho mình hỏi còn phòng không?' } }] },
      { nhac: 'Khách nhận chìa khoá, quay đi. Chào tạm biệt.', chon: [{ id: 'c2', zh: '再见！', py: 'Zàijiàn!', vi: 'Hẹn gặp lại!', y: 2, dap: { a: 'rc2', ai: 'co', zh: '明天见！', py: 'Míngtiān jiàn!', vi: 'Mai gặp nhé!' } }] } ] },
    quaylai: { ten: 'Câu bà nhớ hơn hai mươi năm', ngan: true, zh: '我一定回来', py: 'wǒ yídìng huílái', vi: 'cháu nhất định quay lại', nen: 'phim/tap9.webp', noi: 'hien', nv: [['toi', 'abao', .48, 0, -38], ['ba', 'ba', -.42, 0, 40]], mo: 'Câu cậu Lâm hét trên tàu, bà nhớ mà không hiểu. Hôm nay bạn nói được rồi.', luot: [
      { truoc: [['ba', 'Câu cậu ấy gào trên tàu, bà nhớ hơn hai mươi năm nay rồi.', 'nghi', 'omnguc', 'hienKia', 'b1'], ['ba', 'Cháu nói lại cho bà nghe thử xem nào.', 'hien', 'dua', 'hienHai', 'b2']],
        nhac: 'Nói to lên, như đang đứng trên con tàu ấy.', chon: [{ id: 'q1', zh: '我一定回来！', py: 'Wǒ yídìng huílái!', vi: 'Cháu nhất định quay lại!', y: 2 }],
        sau: [['ba', 'Đúng rồi… Đúng câu ấy rồi!', 'ngac', 'chap', 'hienKia', 'b3'], ['toi', 'Bà ơi, câu đó nghĩa là: cháu nhất định quay lại.', 'hien', 'omnguc', 'hienToi'], ['ba', 'Thế ra cậu ấy có hứa… Thế mà bà cứ tưởng là câu chào.', 'cuoikhoc', 'omnguc', 'hienKia', 'b4']] },
      { truoc: [['ba', 'Cháu nhắn hộ bà cho cậu ấy một câu. Bảo là bà vẫn đợi.', 'rung', 'cam', 'hienKia', 'b5']],
        nhac: 'Gửi tin thoại cho ông Lâm, bằng giọng của bạn.', chon: [{ id: 'q2', zh: '奶奶一直在等您。', py: 'Nǎinai yìzhí zài děng nín.', vi: 'Bà vẫn luôn đợi ông.', y: 2 }],
        sau: [['ke', 'Đã gửi.', null, null, 'hienHai'], ['ba', 'Chả biết cậu ấy còn nhớ bà không…', 'buon', 'nghi', 'hienKia', 'b6']] } ] },
    venha: { ten: 'Mừng về nhà', ngan: true, zh: '欢迎回家', py: 'huānyíng huí jiā', vi: 'mừng về nhà', nen: 'phim/tap12.webp', noi: 'hien', nv: [['ba', 'ba', -.42, 0, 40], ['lamgia', 'lamgia', .50, 0, -40], ['toi', 'abao', -1.25, -.35, 48]], mo: 'Người khách năm xưa đứng trước cửa. Câu cuối cùng là của bạn.', luot: [
      { truoc: [['ba', 'Cháu ơi… "mừng con về nhà" thì nói thế nào hả cháu?', 'rung', 'cam', 'hienKia', 'b7']],
        nhac: 'Nói hộ bà câu bà để dành hơn hai mươi năm.', chon: [{ id: 'v1', zh: '欢迎回家。', py: 'Huānyíng huí jiā.', vi: 'Mừng con về nhà.', y: 2, dap: { a: 'rv1', ai: 'lamgia', zh: '阿姨，我回来了。', py: 'Āyí, wǒ huílái le.', vi: 'Cô ơi, cháu về rồi.' } }],
        sau: [['ba', 'Đi đâu mà lâu thế hả con.', 'cuoikhoc', 'om', 'hienHai', 'b8']] } ] },
  };
  /** khi máy nghe chưa ra câu nào */
  const HOI_LAI = [
    { a: 'h1', zh: '你说什么？再说一遍。', py: 'Nǐ shuō shénme? Zài shuō yí biàn.', vi: 'Em nói gì? Nói lại một lần nữa.' },
    { a: 'h2', zh: '我没听清楚，慢慢说。', py: 'Wǒ méi tīng qīngchu, mànmàn shuō.', vi: 'Tôi nghe chưa rõ, nói từ từ thôi.' },
  ];

  /* ===== CẢNH THEO NGHỀ (30/12/2026) · đứng đối mặt trong một phim trường, không qua điện thoại =====
     C(mã, chữ Hán, pinyin, nghĩa, [nét mặt, cử chỉ, góc máy])          câu của người đối diện
     T(mã, chữ Hán, pinyin, nghĩa, điểm việc, vì sao, diễn, câu đáp)     câu của người học
     Người đối diện luôn có id 'sep' trong phim trường; góc máy chung: kia, kiaSat, toi, toiSat, hai, xa (noi-canh.js, MAY_CHUNG). mo1: chơi được khi chưa có thẻ. */
  const C = (a, zh, py, vi, d) => ({ a, zh, py, vi, d }), T = (id, zh, py, vi, y, sao, d, dap) => Object.assign({ id, zh, py, vi, y, sao, d }, dap ? { dap } : {});
  const HOI_NAM = [C('hn1', '不好意思，我没听清楚。', 'Bù hǎoyìsi, wǒ méi tīng qīngchu.', 'Xin lỗi, tôi nghe chưa rõ.', ['nghi', null, 'kia']), C('hn2', '你能再说一遍吗？', 'Nǐ néng zài shuō yí biàn ma?', 'Bạn nói lại một lần nữa được không?', ['ngac', 'dua', 'kia'])];
  const HOI_NU = [C('hv1', '不好意思，我没听清楚。', 'Bù hǎoyìsi, wǒ méi tīng qīngchu.', 'Xin lỗi, tôi nghe chưa rõ.', ['nghi', null, 'kia']), C('hv2', '你能再说一遍吗？', 'Nǐ néng zài shuō yí biàn ma?', 'Bạn nói lại một lần nữa được không?', ['ngac', 'dua', 'kia'])];
  Object.assign(CANH, {
    letan: {
      ten: 'Khách tới quầy lúc 22:40', zh: '办理入住', py: 'bànlǐ rùzhù', vi: 'làm thủ tục nhận phòng', nghe: 'Khách sạn, lễ tân', muc: 'HSK 2–3', gio: '22:40', mo1: 1, noi: 'sanh', nen: 'noi/nen/letan.webp', giong: 'nam', ai: { ten: 'Anh Trần', zh: '陈先生', py: 'Chén xiānsheng' },
      nguoi: 'Khách', vaiTen: ['Vai anh lễ tân', 'Vai chị lễ tân'], phim: ['Khách Trung tới quầy', 'lúc 22:40'], ke: 'vừa tiếp khách ở quầy lễ tân', xong: ['Khách lên phòng, rất vui', 'Khách lên phòng, chưa vui lắm'], phieu: 'PHIẾU ĐẶT PHÒNG', nv: [['sep', 'chen', -.66, 0, 42, { vali: 1 }], ['toi', 'abao', .66, 0, -42]], hoi: HOI_NAM,
      mo: 'Khách vừa xuống xe, vừa mệt vừa đói. Quầy lễ tân đêm nay chỉ có mình bạn.', viec: ['Xin được hộ chiếu để làm thủ tục', 'Chỉ đúng giờ và chỗ ăn sáng', 'Khách lên phòng trong lòng vui'], viecLuot: [0, 2, null],
      luot: [
        { sep: C('lt-s1', '你好，我姓陈，我订了一个房间。', 'Nǐ hǎo, wǒ xìng Chén, wǒ dìng le yí gè fángjiān.', 'Chào em, anh họ Trần, anh có đặt một phòng.', ['met', null, 'hai']), chon: [
          T('lt-1a', '陈先生，晚上好，请给我您的护照。', 'Chén xiānsheng, wǎnshang hǎo, qǐng gěi wǒ nín de hùzhào.', 'Chào buổi tối anh Trần, cho em xin hộ chiếu ạ.', 2, 'Gọi đúng họ khách, chào, rồi xin hộ chiếu ngay.', ['vui', 'dua', 'toi'], C('lt-r1a', '好，给你。', 'Hǎo, gěi nǐ.', 'Đây, của em.', ['hien', 'dua', 'kia'])),
          T('lt-1b', '你叫什么名字？', 'Nǐ jiào shénme míngzi?', 'Bạn tên là gì?', 0, 'Khách vừa nói mình họ Trần. Hỏi lại trống không như vậy là chưa nghe khách nói.', ['nghi', null, 'toi'], C('lt-r1b', '我刚才说了，我姓陈！', 'Wǒ gāngcái shuō le, wǒ xìng Chén!', 'Anh vừa nói rồi, anh họ Trần!', ['gian', 'chong', 'kiaSat'])) ] },
        { sep: C('lt-s2', '我订的是海景房，对吗？', 'Wǒ dìng de shì hǎijǐng fáng, duì ma?', 'Anh đặt phòng nhìn ra biển, đúng không?', ['nghi', null, 'kia']), phieu: { dong: [['Loại phòng', 'Nhìn ra biển'], ['Số phòng', '806 (tầng 8)'], ['Số đêm', '2']] }, chon: [
          T('lt-2a', '对，您的房间在八楼，可以看到海。', 'Duì, nín de fángjiān zài bā lóu, kěyǐ kàndào hǎi.', 'Đúng ạ, phòng anh ở tầng 8, nhìn thấy biển.', 2, 'Xác nhận, nói số tầng, rồi nhắc đúng điều khách mong.', ['vui', 'tro', 'toi'], C('lt-r2a', '太好了！我住两个晚上。', 'Tài hǎo le! Wǒ zhù liǎng gè wǎnshang.', 'Tuyệt quá! Anh ở hai đêm.', ['cuoi', null, 'kia'])),
          T('lt-2b', '对不起，没有海景房了。', 'Duìbuqǐ, méiyǒu hǎijǐng fáng le.', 'Xin lỗi, hết phòng nhìn ra biển rồi.', 0, 'Phiếu ghi rõ phòng nhìn ra biển. Nhìn phiếu trước rồi hãy trả lời.', ['lo', null, 'toi'], C('lt-r2b', '怎么会没有？我上个月就订了！', 'Zěnme huì méiyǒu? Wǒ shàng gè yuè jiù dìng le!', 'Sao lại hết? Anh đặt từ tháng trước rồi!', ['gian', 'tro', 'kiaSat'])) ] },
        { sep: C('lt-s3', '早饭几点开始？在哪里吃？', 'Zǎofàn jǐ diǎn kāishǐ? Zài nǎlǐ chī?', 'Mấy giờ có bữa sáng? Ăn ở đâu?', ['nghi', 'nghi', 'kia']), phieu: { dong: [['Bữa sáng', '6:30 tới 9:30'], ['Nhà ăn', 'Tầng 2']] }, chon: [
          T('lt-3a', '早上六点半开始，在二楼。', 'Zǎoshang liù diǎn bàn kāishǐ, zài èr lóu.', 'Bắt đầu lúc sáu rưỡi sáng, ở tầng hai ạ.', 2, 'Đủ cả giờ lẫn chỗ, khách không phải hỏi thêm.', ['hien', 'tro', 'toi'], C('lt-r3a', '六点半，二楼，明白了。', 'Liù diǎn bàn, èr lóu, míngbai le.', 'Sáu rưỡi, tầng hai, anh hiểu rồi.', ['hien', null, 'kia'])),
          T('lt-3b', '早上七点开始，在三楼。', 'Zǎoshang qī diǎn kāishǐ, zài sān lóu.', 'Bắt đầu lúc bảy giờ sáng, ở tầng ba ạ.', 0, 'Phiếu ghi 6:30 và tầng 2. Nói sai là sáng mai khách đi lạc.', ['thuong', 'tro', 'toi'], C('lt-r3b', '可是卡上写的是二楼。', 'Kěshì kǎ shang xiě de shì èr lóu.', 'Nhưng trên thẻ ghi là tầng hai mà.', ['nghi', 'docthu', 'kia'])) ] },
        { sep: C('lt-s4', '我的箱子很重，有人帮忙吗？', 'Wǒ de xiāngzi hěn zhòng, yǒu rén bāngmáng ma?', 'Vali của anh nặng lắm, có ai giúp không?', ['met', 'chong', 'hai']), chon: [
          T('lt-4a', '有，我马上叫人帮您拿。', 'Yǒu, wǒ mǎshàng jiào rén bāng nín ná.', 'Có ạ, em gọi người xách giúp anh ngay.', 2, 'Nhận lời rồi làm ngay.', ['quyet', null, 'toi'], C('lt-r4a', '谢谢，你真热情。', 'Xièxie, nǐ zhēn rèqíng.', 'Cảm ơn, em nhiệt tình quá.', ['cuoi', 'chap', 'kia'])),
          T('lt-4b', '电梯在那边。', 'Diàntī zài nàbiān.', 'Thang máy ở đằng kia.', 1, 'Không sai, nhưng khách đang nhờ người giúp chứ không hỏi đường.', ['thuong', 'tro', 'toi'], C('lt-r4b', '我是说箱子很重。', 'Wǒ shì shuō xiāngzi hěn zhòng.', 'Ý anh là cái vali nặng.', ['xau', 'chong', 'kia'])) ] },
        { sep: C('lt-s5', '好，我先上去休息了。', 'Hǎo, wǒ xiān shàngqu xiūxi le.', 'Được rồi, anh lên nghỉ trước đây.', ['met', null, 'kia']), chon: [
          T('lt-5a', '祝您晚安，有事请打前台电话。', "Zhù nín wǎn'ān, yǒu shì qǐng dǎ qiántái diànhuà.", 'Chúc anh ngủ ngon, có việc gì anh cứ gọi lễ tân ạ.', 2, 'Vừa chúc ngủ ngon vừa cho khách biết luôn có người giúp.', ['vui', 'vay2', 'toi']),
          T('lt-5b', '好的，再见。', 'Hǎo de, zàijiàn.', 'Vâng, chào anh.', 1, 'Lịch sự, nhưng buổi tối thì câu chúc ngủ ngon ấm hơn nhiều.', ['hien', 'vay2', 'toi']) ] } ],
      ket: { tot: C('lt-kt', '你们的服务真好！', 'Nǐmen de fúwù zhēn hǎo!', 'Bên em phục vụ tốt thật!', ['cuoi', 'vay2', 'hai']), vua: C('lt-kv', '我太累了，明天再说吧。', 'Wǒ tài lèi le, míngtiān zài shuō ba.', 'Anh mệt quá, mai nói tiếp vậy.', ['met', 'chong', 'kia']) }
    },
    phongvan: {
      ten: 'Phỏng vấn xin việc', zh: '面试', py: 'miànshì', vi: 'phỏng vấn', nghe: 'Xin việc công ty Trung Quốc', muc: 'HSK 3', gio: '09:00', noi: 'vanphong', nen: 'noi/nen/phongvan.webp', giong: 'nu', ai: { ten: 'Quản lý Lý', zh: '李经理', py: 'Lǐ jīnglǐ' },
      nguoi: 'Quản lý Lý', vaiTen: ['Vai nam', 'Vai nữ'], phim: ['Phỏng vấn xin việc', 'bằng tiếng Trung'], ke: 'vừa phỏng vấn thử bằng tiếng Trung', xong: ['Được hẹn ngày đi làm', 'Họ hẹn sẽ gọi lại'], nv: [['sep', 'ly', -.66, 0, 42], ['toi', 'abao', .66, 0, -42]], hoi: HOI_NU,
      mo: 'Công ty Trung Quốc hẹn bạn 9 giờ. Cửa mở, quản lý Lý đang chờ bên bàn.', viec: ['Tự giới thiệu gọn, đúng việc', 'Nói được vì sao muốn làm ở đây', 'Được hẹn ngày đi làm'], viecLuot: [0, 2, null],
      luot: [
        { sep: C('pv-s1', '你好，先介绍一下自己吧。', 'Nǐ hǎo, xiān jièshào yíxià zìjǐ ba.', 'Chào em, em giới thiệu bản thân trước đi.', ['hien', 'dua', 'hai']), chon: [
          T('pv-1a', '您好，我姓阮，学了两年汉语。', 'Nín hǎo, wǒ xìng Ruǎn, xué le liǎng nián Hànyǔ.', 'Chào chị, em họ Nguyễn, em học tiếng Trung hai năm rồi ạ.', 2, 'Chào, nói họ, rồi nói ngay điều công ty cần: biết tiếng Trung. Họ khác thì tra trong từ điển rồi thay chữ 阮.', ['quyet', 'omnguc', 'toi'], C('pv-r1a', '两年？你说得不错。', 'Liǎng nián? Nǐ shuō de búcuò.', 'Hai năm? Em nói khá đấy.', ['vui', null, 'kia'])),
          T('pv-1b', '我没什么好介绍的。', 'Wǒ méi shénme hǎo jièshào de.', 'Em chẳng có gì để giới thiệu cả.', 0, 'Khiêm tốn kiểu này làm người phỏng vấn hết muốn hỏi tiếp.', ['xau', null, 'toi'], C('pv-r1b', '那你为什么来面试？', 'Nà nǐ wèishénme lái miànshì?', 'Thế em tới phỏng vấn làm gì?', ['ngac', null, 'kiaSat'])) ] },
        { sep: C('pv-s2', '你以前做过什么工作？', 'Nǐ yǐqián zuò guo shénme gōngzuò?', 'Trước đây em làm việc gì?', ['thuong', 'docthu', 'kia']), chon: [
          T('pv-2a', '我在酒店做过一年前台。', 'Wǒ zài jiǔdiàn zuò guo yì nián qiántái.', 'Em làm lễ tân khách sạn một năm ạ.', 2, 'Có nơi làm, có việc, có thời gian. Thay bằng việc thật của bạn.', ['quyet', null, 'toi'], C('pv-r2a', '很好，你会跟客人说话。', 'Hěn hǎo, nǐ huì gēn kèrén shuōhuà.', 'Tốt, em biết nói chuyện với khách.', ['hien', null, 'kia'])),
          T('pv-2b', '我做过很多工作。', 'Wǒ zuò guo hěn duō gōngzuò.', 'Em làm nhiều việc lắm rồi.', 1, 'Nghe chung chung. Nói rõ một việc và làm bao lâu thì đáng tin hơn.', ['hien', null, 'toi'], C('pv-r2b', '很多？比如呢？', 'Hěn duō? Bǐrú ne?', 'Nhiều à? Ví dụ?', ['nghi', 'nghi', 'kia'])) ] },
        { sep: C('pv-s3', '你为什么想来我们公司？', 'Nǐ wèishénme xiǎng lái wǒmen gōngsī?', 'Vì sao em muốn vào công ty chúng tôi?', ['thuong', null, 'kiaSat']), chon: [
          T('pv-3a', '因为我想用汉语工作。', 'Yīnwèi wǒ xiǎng yòng Hànyǔ gōngzuò.', 'Vì em muốn được làm việc bằng tiếng Trung.', 2, 'Lý do gắn với công việc, lại khoe được điểm mạnh.', ['quyet', 'omnguc', 'toi'], C('pv-r3a', '不错，我们就需要这样的人。', 'Búcuò, wǒmen jiù xūyào zhèyàng de rén.', 'Tốt, chúng tôi đang cần đúng người như vậy.', ['vui', null, 'kia'])),
          T('pv-3b', '因为我家离这里很近。', 'Yīnwèi wǒ jiā lí zhèlǐ hěn jìn.', 'Vì nhà em gần đây ạ.', 1, 'Lý do thật, nhưng chưa cho thấy bạn hợp với công việc.', ['hien', null, 'toi'], C('pv-r3b', '只是因为近吗？', 'Zhǐ shì yīnwèi jìn ma?', 'Chỉ vì gần thôi à?', ['nghi', null, 'kia'])) ] },
        { sep: C('pv-s4', '有时候周末要加班，可以吗？', 'Yǒu shíhou zhōumò yào jiābān, kěyǐ ma?', 'Có lúc cuối tuần phải tăng ca, được không?', ['nghi', null, 'kia']), chon: [
          T('pv-4a', '可以，请早一点告诉我。', 'Kěyǐ, qǐng zǎo yìdiǎn gàosu wǒ.', 'Được ạ, chị báo em sớm một chút là được.', 2, 'Nhận lời mà vẫn giữ được điều mình cần.', ['hien', null, 'toi'], C('pv-r4a', '没问题，会提前告诉你。', 'Méi wèntí, huì tíqián gàosu nǐ.', 'Không vấn đề gì, sẽ báo em trước.', ['vui', null, 'kia'])),
          T('pv-4b', '不行，周末我要睡觉。', 'Bùxíng, zhōumò wǒ yào shuìjiào.', 'Không được, cuối tuần em phải ngủ.', 0, 'Có quyền từ chối, nhưng nên nói lý do nghiêm túc hơn, ví dụ 周末我要上课 (zhōumò wǒ yào shàngkè · cuối tuần em phải đi học).', ['met', 'stretch', 'toi'], C('pv-r4b', '这样啊，那我们再想想。', 'Zhèyàng a, nà wǒmen zài xiǎngxiang.', 'Thế à, vậy để chúng tôi nghĩ thêm.', ['xau', 'docthu', 'kia'])) ] },
        { sep: C('pv-s5', '你还有什么问题吗？', 'Nǐ hái yǒu shénme wèntí ma?', 'Em còn câu hỏi nào không?', ['hien', 'dua', 'kia']), chon: [
          T('pv-5a', '请问，什么时候可以上班？', 'Qǐngwèn, shénme shíhou kěyǐ shàngbān?', 'Cho em hỏi, khi nào em có thể đi làm ạ?', 2, 'Câu hỏi cho thấy bạn đã sẵn sàng.', ['vui', null, 'toi']),
          T('pv-5b', '没有问题了，谢谢。', 'Méiyǒu wèntí le, xièxie.', 'Em không còn câu hỏi nào, cảm ơn chị.', 1, 'Lịch sự, nhưng bỏ mất cơ hội hỏi một câu cho người ta nhớ mình.', ['hien', null, 'toi']) ] } ],
      ket: { tot: C('pv-kt', '下星期一就来上班吧！', 'Xià xīngqīyī jiù lái shàngbān ba!', 'Thứ hai tuần sau tới làm luôn nhé!', ['cuoi', 'dua', 'hai']), vua: C('pv-kv', '好，我们会给你打电话。', 'Hǎo, wǒmen huì gěi nǐ dǎ diànhuà.', 'Được, chúng tôi sẽ gọi cho em.', ['thuong', 'docthu', 'kia']) }
    },
    nhahang: {
      ten: 'Bàn số 5 gọi món', zh: '点菜', py: 'diǎn cài', vi: 'gọi món', nghe: 'Nhà hàng, quán ăn', muc: 'HSK 2–3', gio: '18:45', noi: 'quan', nen: 'noi/nen/nhahang.webp', giong: 'nu', ai: { ten: 'Chị Chu', zh: '周女士', py: 'Zhōu nǚshì' },
      nguoi: 'Khách', vaiTen: ['Vai anh phục vụ', 'Vai chị phục vụ'], phim: ['Khách Trung gọi món', 'mình phục vụ bàn'], ke: 'vừa phục vụ bàn khách Trung', xong: ['Khách hẹn lần sau lại tới', 'Khách về, chưa hài lòng'], phieu: 'PHIẾU CỦA BÀN SỐ 5', nv: [['sep', 'chu', -.66, 0, 42], ['toi', 'abao', .66, 0, -42]], hoi: HOI_NU,
      mo: 'Quán đang đông. Trên tay bạn có thực đơn tiếng Trung, và bàn số 5 vừa gọi.', viec: ['Gợi ý được một món cụ thể', 'Báo đúng món nào cay', 'Khách hẹn lần sau lại tới'], viecLuot: [1, 2, null],
      luot: [
        { sep: C('nh-s1', '你好，有中文菜单吗？', 'Nǐ hǎo, yǒu Zhōngwén càidān ma?', 'Chào em, có thực đơn tiếng Trung không?', ['hien', 'vay2', 'hai']), chon: [
          T('nh-1a', '有，请看，您几位？', 'Yǒu, qǐng kàn, nín jǐ wèi?', 'Có ạ, mời chị xem, chị đi mấy người?', 2, 'Đưa thực đơn ngay rồi hỏi số người. 位 (wèi) là cách đếm khách lịch sự.', ['vui', 'dua', 'toi'], C('nh-r1a', '两个人，谢谢。', 'Liǎng gè rén, xièxie.', 'Hai người, cảm ơn em.', ['cuoi', null, 'kia'])),
          T('nh-1b', '没有，你看图片吧。', 'Méiyǒu, nǐ kàn túpiàn ba.', 'Không có, chị xem ảnh đi.', 0, 'Thực đơn tiếng Trung đang ở trên tay bạn. Nói cụt như vậy nghe như đuổi khách.', ['thuong', 'tro', 'toi'], C('nh-r1b', '图片上没有价格啊。', 'Túpiàn shang méiyǒu jiàgé a.', 'Trong ảnh làm gì có giá.', ['xau', 'chong', 'kia'])) ] },
        { sep: C('nh-s2', '你们这里什么菜最好吃？', 'Nǐmen zhèlǐ shénme cài zuì hǎochī?', 'Quán em món nào ngon nhất?', ['vui', 'nghi', 'kia']), chon: [
          T('nh-2a', '我们的海鲜很新鲜，您喜欢吃虾吗？', 'Wǒmen de hǎixiān hěn xīnxiān, nín xǐhuan chī xiā ma?', 'Hải sản quán em tươi lắm, chị thích ăn tôm không?', 2, 'Gợi ý một món cụ thể rồi hỏi ý khách.', ['vui', 'dua', 'toi'], C('nh-r2a', '喜欢！来一份大虾。', 'Xǐhuan! Lái yí fèn dàxiā.', 'Thích chứ! Cho chị một phần tôm.', ['cuoi', null, 'kia'])),
          T('nh-2b', '都好吃。', 'Dōu hǎochī.', 'Món nào cũng ngon ạ.', 1, 'Quán nào cũng nói câu này. Gợi ý một món thì khách mới chọn được.', ['hien', null, 'toi'], C('nh-r2b', '那我不知道点什么。', 'Nà wǒ bù zhīdào diǎn shénme.', 'Thế thì chị chẳng biết gọi gì.', ['nghi', 'nghi', 'kia'])) ] },
        { sep: C('nh-s3', '我不能吃辣，这个菜辣不辣？', 'Wǒ bù néng chī là, zhège cài là bu là?', 'Chị không ăn cay được, món này có cay không?', ['lo', 'tro', 'kia']), phieu: { dong: [['Món', 'Tôm rang ớt'], ['Độ cay', 'Hơi cay'], ['Bỏ ớt', 'Được']] }, chon: [
          T('nh-3a', '有一点辣，可以不放辣椒。', 'Yǒu yìdiǎn là, kěyǐ bú fàng làjiāo.', 'Hơi cay ạ, có thể không cho ớt.', 2, 'Nói thật rồi đưa luôn cách giải quyết.', ['hien', null, 'toi'], C('nh-r3a', '太好了，不要放辣椒。', 'Tài hǎo le, bú yào fàng làjiāo.', 'Tốt quá, đừng cho ớt nhé.', ['vui', null, 'kia'])),
          T('nh-3b', '不辣，您放心吃。', 'Bú là, nín fàngxīn chī.', 'Không cay, chị cứ yên tâm ăn.', 0, 'Phiếu ghi hơi cay. Miếng đầu tiên là khách biết ngay.', ['cuoi', null, 'toi'], C('nh-r3b', '真的吗？我看到有辣椒！', 'Zhēn de ma? Wǒ kàndào yǒu làjiāo!', 'Thật không? Chị thấy có ớt mà!', ['ngac', 'tro', 'kiaSat'])) ] },
        { sep: C('nh-s4', '菜怎么还没来？我们等了半个小时了。', 'Cài zěnme hái méi lái? Wǒmen děng le bàn gè xiǎoshí le.', 'Sao món vẫn chưa ra? Bọn chị đợi nửa tiếng rồi.', ['xau', 'chong', 'kiaSat']), chon: [
          T('nh-4a', '真不好意思，我马上去厨房看看。', 'Zhēn bù hǎoyìsi, wǒ mǎshàng qù chúfáng kànkan.', 'Em thật ngại quá, em vào bếp xem ngay ạ.', 2, 'Xin lỗi rồi nói ngay mình sẽ làm gì.', ['lo', null, 'toi'], C('nh-r4a', '好，麻烦你快一点。', 'Hǎo, máfan nǐ kuài yìdiǎn.', 'Ừ, phiền em nhanh một chút.', ['hien', null, 'kia'])),
          T('nh-4b', '今天人很多，请等一下。', 'Jīntiān rén hěn duō, qǐng děng yíxià.', 'Hôm nay đông khách, chị chờ một chút ạ.', 1, 'Đúng sự thật, nhưng khách đã chờ nửa tiếng rồi.', ['met', null, 'toi'], C('nh-r4b', '我们已经等很久了！', 'Wǒmen yǐjīng děng hěn jiǔ le!', 'Bọn chị chờ lâu lắm rồi!', ['gian', 'chong', 'kiaSat'])) ] },
        { sep: C('nh-s5', '你好，买单！', 'Nǐ hǎo, mǎidān!', 'Em ơi, tính tiền!', ['hien', 'vay2', 'hai']), phieu: { dong: [['Bàn', 'Số 5'], ['Tổng cộng', '350.000đ']] }, chon: [
          T('nh-5a', '一共三十五万，欢迎您下次再来。', 'Yígòng sānshíwǔ wàn, huānyíng nín xià cì zài lái.', 'Tổng cộng 350 nghìn ạ, mời chị lần sau lại tới.', 2, 'Tiếng Trung đếm theo vạn: 万 (wàn) là mười nghìn, nên 350 nghìn là 三十五万.', ['vui', 'chap', 'toi']),
          T('nh-5b', '一共三百五十万。', 'Yígòng sānbǎi wǔshí wàn.', 'Tổng cộng 3 triệu rưỡi ạ.', 0, 'Phiếu ghi 350.000đ. 三百五十万 là ba triệu rưỡi, thừa đúng một số không.', ['thuong', null, 'toi'], C('nh-r5b', '三百五十万？太贵了吧！', 'Sānbǎi wǔshí wàn? Tài guì le ba!', 'Ba triệu rưỡi? Đắt thế!', ['ngac', 'stretch', 'kiaSat'])) ] } ],
      ket: { tot: C('nh-kt', '很好吃，下次还来！', 'Hěn hǎochī, xià cì hái lái!', 'Ngon lắm, lần sau lại tới!', ['cuoi', 'vay2', 'hai']), vua: C('nh-kv', '味道不错，就是有点慢。', 'Wèidào búcuò, jiùshì yǒudiǎn màn.', 'Vị thì ngon, chỉ hơi chậm.', ['nghi', null, 'kia']) }
    },
    kiemhang: {
      ten: 'Khách kiểm hàng, thấy hàng lỗi', zh: '验货', py: 'yàn huò', vi: 'kiểm hàng', nghe: 'Nhà máy, kiểm hàng', muc: 'HSK 3', gio: '14:10', noi: 'kho', phu: 'banKiem', nen: 'noi/nen/kiemhang.webp', giong: 'namlon', ai: { ten: 'Anh Triệu', zh: '赵先生', py: 'Zhào xiānsheng' },
      nguoi: 'Khách', vaiTen: ['Vai anh kiểm hàng', 'Vai chị kiểm hàng'], phim: ['Khách kiểm hàng', 'thấy hàng lỗi'], ke: 'vừa làm việc với khách kiểm hàng', xong: ['Khách ký nhận lô hàng', 'Khách chưa ký'], phieu: 'PHIẾU KIỂM HÀNG', nv: [['sep', 'trieu', -.66, 0, 42], ['toi', 'abao', .66, 0, -42]], hoi: HOI_LAI,
      mo: 'Khách sang nhận hàng. Anh Triệu cầm một cái lên, soi dưới đèn rồi nhíu mày.', viec: ['Báo đúng số hàng không đạt', 'Hẹn được giờ làm xong', 'Khách ký nhận lô hàng'], viecLuot: [1, 3, null],
      luot: [
        { sep: C('kh-s1', '你看，这里有一个划痕。', 'Nǐ kàn, zhèlǐ yǒu yí gè huáhén.', 'Em xem, chỗ này có một vết xước.', ['xau', 'tro', 'hai']), chon: [
          T('kh-1a', '对不起，我马上换一个新的。', 'Duìbuqǐ, wǒ mǎshàng huàn yí gè xīn de.', 'Xin lỗi anh, em đổi cái mới ngay ạ.', 2, 'Nhận lỗi rồi sửa ngay, không cãi.', ['lo', null, 'toi'], C('kh-r1a', '好，其他的也要检查。', 'Hǎo, qítā de yě yào jiǎnchá.', 'Được, những cái khác cũng phải kiểm tra.', ['thuong', 'docthu', 'kia'])),
          T('kh-1b', '这个没关系。', 'Zhège méi guānxi.', 'Cái này không sao đâu.', 0, '没关系 (méi guānxi · không sao) là câu của khách, không phải câu của bên làm lỗi.', ['cuoi', null, 'toi'], C('kh-r1b', '怎么没关系？客户不会要的！', 'Zěnme méi guānxi? Kèhù bú huì yào de!', 'Sao lại không sao? Khách họ không nhận đâu!', ['gian', 'chong', 'kiaSat'])) ] },
        { sep: C('kh-s2', '一共有多少个不合格？', 'Yígòng yǒu duōshao gè bù hégé?', 'Tổng cộng bao nhiêu cái không đạt?', ['nghi', 'docthu', 'kia']), phieu: { dong: [['Đã kiểm', '500 cái'], ['Không đạt', '12 cái'], ['Lỗi', 'Vết xước']] }, chon: [
          T('kh-2a', '检查了五百个，十二个不合格。', "Jiǎnchá le wǔbǎi gè, shí'èr gè bù hégé.", 'Đã kiểm 500 cái, 12 cái không đạt ạ.', 2, 'Nói cả số đã kiểm lẫn số lỗi thì khách tự thấy lỗi ít.', ['quyet', 'docthu', 'toi'], C('kh-r2a', '十二个，我记一下。', "Shí'èr gè, wǒ jì yíxià.", 'Mười hai cái, để anh ghi lại.', ['hien', 'docthu', 'kia'])),
          T('kh-2b', '检查了五百个，二十个不合格。', 'Jiǎnchá le wǔbǎi gè, èrshí gè bù hégé.', 'Đã kiểm 500 cái, 20 cái không đạt ạ.', 0, 'Phiếu ghi 12. 十二 (shí\'èr) là 12, 二十 (èrshí) là 20, đảo chỗ là sai số.', ['lo', 'docthu', 'toi'], C('kh-r2b', '二十个？跟表上不一样。', 'Èrshí gè? Gēn biǎo shang bù yíyàng.', 'Hai mươi cái? Không giống trên bảng.', ['ngac', 'docthu', 'kiaSat'])) ] },
        { sep: C('kh-s3', '为什么会有划痕？', 'Wèishénme huì yǒu huáhén?', 'Vì sao lại có vết xước?', ['nghi', 'tro', 'kia']), chon: [
          T('kh-3a', '包装太薄了，路上碰到了。', 'Bāozhuāng tài báo le, lùshang pèngdào le.', 'Bao bì mỏng quá nên trên đường bị va ạ.', 2, 'Nói được nguyên nhân thì mới bàn được cách sửa.', ['quyet', null, 'toi'], C('kh-r3a', '那包装要改。', 'Nà bāozhuāng yào gǎi.', 'Vậy thì phải đổi bao bì.', ['thuong', null, 'kia'])),
          T('kh-3b', '可能是工人不小心。', 'Kěnéng shì gōngrén bù xiǎoxīn.', 'Chắc là công nhân bất cẩn.', 1, 'Đổ cho người làm mà chưa có cách sửa thì khách càng lo lần sau.', ['nghi', null, 'toi'], C('kh-r3b', '那下次还会这样吗？', 'Nà xià cì hái huì zhèyàng ma?', 'Thế lần sau vẫn thế này à?', ['xau', 'chong', 'kia'])) ] },
        { sep: C('kh-s4', '这些什么时候能做好？', 'Zhèxiē shénme shíhou néng zuò hǎo?', 'Mấy cái này bao giờ làm xong?', ['lo', null, 'kia']), chon: [
          T('kh-4a', '明天上午十点以前做好。', 'Míngtiān shàngwǔ shí diǎn yǐqián zuò hǎo.', 'Trước 10 giờ sáng mai là xong ạ.', 2, 'Một giờ cụ thể làm khách yên tâm hơn mọi lời hứa.', ['quyet', null, 'toi'], C('kh-r4a', '好，那我明天再来看。', 'Hǎo, nà wǒ míngtiān zài lái kàn.', 'Được, vậy mai anh lại sang xem.', ['hien', null, 'kia'])),
          T('kh-4b', '我们会尽快。', 'Wǒmen huì jǐnkuài.', 'Bên em sẽ cố làm nhanh ạ.', 1, 'Khách nghe câu này nhiều rồi. Họ cần một giờ cụ thể.', ['hien', null, 'toi'], C('kh-r4b', '尽快是什么时候？', 'Jǐnkuài shì shénme shíhou?', 'Nhanh là bao giờ?', ['xau', 'nghi', 'kiaSat'])) ] },
        { sep: C('kh-s5', '其他的货没问题，在哪里签字？', 'Qítā de huò méi wèntí, zài nǎlǐ qiānzì?', 'Số hàng còn lại không vấn đề gì, ký ở đâu?', ['hien', 'docthu', 'hai']), chon: [
          T('kh-5a', '请在这里签字，谢谢您。', 'Qǐng zài zhèlǐ qiānzì, xièxie nín.', 'Mời anh ký ở đây ạ, cảm ơn anh.', 2, 'Có 请 (qǐng · mời) và lời cảm ơn, khách ký mà thấy thoải mái.', ['vui', 'dua', 'toi']),
          T('kh-5b', '你签这里。', 'Nǐ qiān zhèlǐ.', 'Anh ký vào đây.', 1, 'Đủ ý nhưng như ra lệnh. Thêm 请 (qǐng · mời) là khác hẳn.', ['thuong', 'tro', 'toi']) ] } ],
      ket: { tot: C('kh-kt', '合作愉快，下个月再订！', 'Hézuò yúkuài, xià gè yuè zài dìng!', 'Hợp tác vui vẻ, tháng sau anh đặt tiếp!', ['cuoi', 'dua', 'hai']), vua: C('kh-kv', '我先不签，明天再说。', 'Wǒ xiān bù qiān, míngtiān zài shuō.', 'Anh chưa ký vội, mai nói tiếp.', ['xau', 'chong', 'kia']) }
    },
    dondoan: {
      ten: 'Đón đoàn ở bến tàu', zh: '接团', py: 'jiē tuán', vi: 'đón đoàn khách', nghe: 'Hướng dẫn viên, du lịch', muc: 'HSK 3', gio: '08:20', noi: 'ben', nen: 'noi/nen/dondoan.webp', giong: 'nam', ai: { ten: 'Trưởng đoàn Lưu', zh: '刘领队', py: 'Liú lǐngduì' },
      nguoi: 'Trưởng đoàn', vaiTen: ['Vai anh hướng dẫn', 'Vai chị hướng dẫn'], phim: ['Đón đoàn khách Trung', 'ở bến tàu Hạ Long'], ke: 'vừa đón đoàn khách Trung ở bến tàu', xong: ['Cả đoàn vui vẻ lên tàu', 'Đoàn lên tàu, còn hơi lo'], phieu: 'PHIẾU ĐOÀN HÔM NAY', nv: [['sep', 'luu', -.66, 0, 42], ['toi', 'abao', .66, 0, -42]], hoi: HOI_NAM,
      mo: 'Đoàn 18 khách vừa xuống xe ở bến tàu. Trưởng đoàn đang đi về phía bạn.', viec: ['Đếm đủ người trước khi lên tàu', 'Dặn được chuyện áo phao', 'Cả đoàn vui vẻ lên tàu'], viecLuot: [1, 2, null],
      luot: [
        { sep: C('dd-s1', '你好，你是我们的导游吗？', 'Nǐ hǎo, nǐ shì wǒmen de dǎoyóu ma?', 'Chào em, em là hướng dẫn viên của đoàn mình à?', ['hien', 'vay2', 'hai']), chon: [
          T('dd-1a', '是的，欢迎大家来到下龙湾！', 'Shì de, huānyíng dàjiā láidào Xiàlóng Wān!', 'Vâng, chào mừng cả đoàn tới vịnh Hạ Long!', 2, 'Trả lời rồi chào cả đoàn, không chỉ chào một người.', ['cuoi', 'vay2', 'toi'], C('dd-r1a', '谢谢！这里真漂亮。', 'Xièxie! Zhèlǐ zhēn piàoliang.', 'Cảm ơn em! Ở đây đẹp thật.', ['cuoi', null, 'kia'])),
          T('dd-1b', '对，快上船吧。', 'Duì, kuài shàng chuán ba.', 'Đúng rồi, lên tàu nhanh đi.', 1, 'Đúng việc, nhưng khách vừa tới đã bị giục thì mất vui.', ['thuong', 'tro', 'toi'], C('dd-r1b', '等一下，我们刚到。', 'Děng yíxià, wǒmen gāng dào.', 'Khoan đã, bọn anh vừa tới mà.', ['ngac', 'dua', 'kia'])) ] },
        { sep: C('dd-s2', '人都到了吗？', 'Rén dōu dào le ma?', 'Mọi người tới đủ chưa?', ['nghi', null, 'kia']), phieu: { dong: [['Cả đoàn', '18 người'], ['Đã tới', '16 người']] }, chon: [
          T('dd-2a', '还没有，还少两个人。', 'Hái méiyǒu, hái shǎo liǎng gè rén.', 'Chưa ạ, còn thiếu hai người.', 2, 'Phiếu ghi 18, mới có 16. Đếm người trước khi lên tàu là việc số một.', ['nghi', 'docthu', 'toi'], C('dd-r2a', '他们去洗手间了，马上来。', 'Tāmen qù xǐshǒujiān le, mǎshàng lái.', 'Họ đi vệ sinh, tới ngay đây.', ['hien', 'tro', 'kia'])),
          T('dd-2b', '都到了，走吧。', 'Dōu dào le, zǒu ba.', 'Đủ rồi, đi thôi ạ.', 0, 'Phiếu ghi còn thiếu hai người. Tàu chạy rồi mới biết thì muộn.', ['vui', 'tro', 'toi'], C('dd-r2b', '不对，少了两个人！', 'Bú duì, shǎo le liǎng gè rén!', 'Không đúng, thiếu hai người!', ['gian', 'stretch', 'kiaSat'])) ] },
        { sep: C('dd-s3', '坐船要注意什么？', 'Zuò chuán yào zhùyì shénme?', 'Đi tàu phải chú ý những gì?', ['thuong', 'nghi', 'kia']), chon: [
          T('dd-3a', '请大家穿好救生衣。', 'Qǐng dàjiā chuān hǎo jiùshēngyī.', 'Mời cả đoàn mặc áo phao cẩn thận.', 2, 'Điều quan trọng nhất nói trước, gọn và rõ.', ['quyet', null, 'toi'], C('dd-r3a', '听到了吗？都穿好！', 'Tīngdào le ma? Dōu chuān hǎo!', 'Nghe thấy chưa? Mặc hết vào nhé!', ['vui', 'tro', 'kia'])),
          T('dd-3b', '没什么，很安全。', 'Méi shénme, hěn ānquán.', 'Không có gì đâu, an toàn lắm.', 0, 'Việc an toàn không được nói qua loa, nhất là khi có trẻ em.', ['cuoi', null, 'toi'], C('dd-r3b', '孩子也不用穿救生衣吗？', 'Háizi yě bú yòng chuān jiùshēngyī ma?', 'Trẻ con cũng không cần mặc áo phao à?', ['lo', 'chong', 'kiaSat'])) ] },
        { sep: C('dd-s4', '有人晕船，怎么办？', 'Yǒu rén yùnchuán, zěnme bàn?', 'Có người say sóng, làm sao đây?', ['lo', 'omnguc', 'kia']), chon: [
          T('dd-4a', '请他坐在中间，我去拿水。', 'Qǐng tā zuò zài zhōngjiān, wǒ qù ná shuǐ.', 'Mời anh ấy ngồi giữa tàu, em đi lấy nước.', 2, 'Giữa tàu ít lắc nhất. Có chỗ ngồi, có người lo là khách đỡ sợ.', ['quyet', 'tro', 'toi'], C('dd-r4a', '你想得真周到。', 'Nǐ xiǎng de zhēn zhōudào.', 'Em chu đáo thật.', ['cuoi', 'chap', 'kia'])),
          T('dd-4b', '没关系，很快就到了。', 'Méi guānxi, hěn kuài jiù dào le.', 'Không sao, sắp tới rồi ạ.', 1, 'Lời trấn an, nhưng người đang mệt cần được giúp ngay.', ['hien', null, 'toi'], C('dd-r4b', '可是他很不舒服。', 'Kěshì tā hěn bù shūfu.', 'Nhưng anh ấy mệt lắm.', ['lo', null, 'kia'])) ] },
        { sep: C('dd-s5', '船几点回来？', 'Chuán jǐ diǎn huílái?', 'Mấy giờ tàu về?', ['nghi', null, 'hai']), phieu: { dong: [['Tàu đi', '8:30'], ['Tàu về', '12:30'], ['Ăn trưa', 'Trên tàu']] }, chon: [
          T('dd-5a', '十二点半回来，中午在船上吃饭。', "Shí'èr diǎn bàn huílái, zhōngwǔ zài chuán shang chīfàn.", 'Mười hai rưỡi về, buổi trưa ăn trên tàu ạ.', 2, 'Nói luôn chuyện ăn trưa, đỡ cho khách một câu hỏi.', ['vui', null, 'toi']),
          T('dd-5b', '两点半回来。', 'Liǎng diǎn bàn huílái.', 'Hai rưỡi về ạ.', 0, 'Phiếu ghi 12:30. Sai giờ là cả đoàn lỡ xe về.', ['thuong', null, 'toi'], C('dd-r5b', '不是十二点半吗？', "Bú shì shí'èr diǎn bàn ma?", 'Không phải mười hai rưỡi à?', ['ngac', 'docthu', 'kia'])) ] } ],
      ket: { tot: C('dd-kt', '太好了，大家上船吧！', 'Tài hǎo le, dàjiā shàng chuán ba!', 'Tuyệt quá, cả đoàn lên tàu thôi!', ['cuoi', 'vay2', 'hai']), vua: C('dd-kv', '好吧，我自己再问一下。', 'Hǎo ba, wǒ zìjǐ zài wèn yíxià.', 'Thôi được, để anh tự hỏi lại.', ['nghi', 'docthu', 'kia']) }
    }
  });
  /** thứ tự trên bảng chọn cảnh */
  const NGHE = ['sep730', 'letan', 'phongvan', 'nhahang', 'kiemhang', 'dondoan'];

  /* GIỌNG VIỆT CỦA NGƯỜI KỂ: giọng Bắc vùng biển, cùng một giọng với bà trong phim, và dùng hạn chế.
     Trong một cuộc gọi, máy chỉ tự nói câu mở đầu (lần chơi đầu), nhiều nhất VIET_TOI_DA câu giải thích lỗi và một câu kết; còn lại người học tự bấm nghe.
     Sửa lời ở đây rồi đọc lại: tools/noi/viet.py. Tệp: noi/tieng/v-<mã>.mp3, khẩu hình ở noi/viet.js */
  const VIET_TOI_DA = 2;
  const VIET = {
    mo: 'Bảy rưỡi sáng, xe thì hỏng giữa đường, mà sếp lại gọi. Cứ bình tĩnh mà nói nhá.',
    t1: 'Thanh này giữ thật cao, thật phẳng, như mặt vịnh lúc lặng gió. Đừng để giọng tụt xuống.',
    t2: 'Thanh này đi từ giữa lên cao, như thuyền leo lên đầu sóng. Kéo dài ra, đừng bật ngắn như dấu sắc.',
    t3: 'Thanh này hạ xuống thật thấp rồi nằm im ở đấy, như chân sóng. Trong câu không cần vòng lên.',
    t4: 'Thanh này rơi từ cao xuống thấp, dứt khoát như mỏ neo rơi xuống nước. Đừng kéo dài như dấu huyền.',
    hoi: 'Chữ này phải bật hơi thật mạnh. Để tay trước miệng, thấy gió là đúng.',
    luoi: 'Chữ này phải cong lưỡi lên, đừng nói phẳng như tiếng mình.',
    van: 'Mở miệng rõ ra, giữ vần cho tới hết chữ nhá.',
    cham: 'Nói chậm thôi, từng chữ một. Nghe mẫu đã, rồi nói theo.',
    tot: 'Thế là xong việc rồi đấy. Sếp cúp máy mà vẫn còn khen.',
    vua: 'Mai lại gọi lần nữa. Mỗi hôm khá lên một tí.',
  };
  for (const c of Object.values(CANH)) for (const l of c.luot) for (const v of [...(l.truoc || []), ...(l.sau || [])]) if (v[5]) VIET[v[5]] = v[1];
  /** lỗi của một âm (từ máy chấm) → mã câu giải thích */
  const loiViet = a => a.loi === 'thanh' ? (a.t ? 't' + a.t : '') : a.loi === 'dau' ? (/^(p|t|k|q|c|ch)$/.test(tach(a.py)[0]) ? 'hoi' : /^(zh|sh|r)$/.test(tach(a.py)[0]) ? 'luoi' : '') : a.loi ? 'van' : '';

  /** diễn xuất từng câu: [nét mặt (w-mat.js), cử chỉ (w-nguoi.js), góc máy (MAY trong noi-canh.js)] */
  const DIEN = {
    s1: ['thuong', null, 'sepGan'], r1a: ['hien', null, 'sepGan'], r1b: ['ngac', 'stretch', 'sepSat'],
    s2: ['lo', 'chong', 'sepVua'], r2a: ['ngac', null, 'sepSat'], r2b: ['gian', 'tro', 'sepSat'],
    s3: ['lo', 'tro', 'sepXa'], r3a: ['hien', null, 'sepGan'], r3b: ['gian', 'chong', 'sepVua'],
    s4: ['nghi', 'docthu', 'sepXa'], r4a: ['vui', null, 'sepGan'], r4b: ['xau', 'chong', 'sepSat'],
    s5: ['lo', 'omnguc', 'sepVua'], r5a: ['vui', 'tro', 'sepGan'], r5b: ['gian', 'stretch', 'sepSat'],
    s6: ['hien', null, 'sepGan'], kt: ['cuoi', 'vay2', 'hangVe'], kv: ['met', 'chong', 'sepVua'], h1: ['ngac', 'nghi', 'sepSat'], h2: ['nghi', 'dua', 'sepGan'],
    rc1: ['cuoi', 'vay2', 'hienKia'], rc2: ['vui', 'vay2', 'hienKia'], rv1: ['cuoikhoc', 'chap', 'hienToi'],
    '1a': ['vui', 'phone', 'toiVua'], '1b': ['met', 'phone', 'toiGan'], '2a': ['lo', 'phone', 'toiXa'], '2b': ['ngac', 'phone', 'toiGan'], '3a': ['quyet', 'phone', 'toiGan'], '3b': ['xau', 'phone', 'toiVua'],
    '4a': ['quyet', 'phone', 'toiVua'], '4b': ['nghi', 'phone', 'toiGan'], '5a': ['quyet', 'phone', 'toiGan'], '5b': ['lo', 'phone', 'toiVua'], '6a': ['vui', 'phone', 'toiGan'], '6b': ['thuong', 'phone', 'toiVua'],
    c1: ['vui', 'vay2', 'hienToi'], c2: ['vui', 'vay2', 'hienToi'], q1: ['quyet', 'chemieng', 'hienToi'], q2: ['hien', 'cam', 'hienToi'], v1: ['cuoi', 'dua', 'hienHai'],
  };

  /* cảnh theo nghề: cách diễn nằm ngay trong từng câu */
  for (const q of Object.values(CANH)) if (q.hoi) for (const c of [...q.luot.flatMap(l => [l.sep, ...l.chon, ...l.chon.map(x => x.dap)]), ...Object.values(q.ket), ...q.hoi]) if (c && c.d) DIEN[c.a || c.id] = c.d;

  /* ---- tách pinyin thành âm tiết → ký hiệu của máy chấm ---- */
  const DAU = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
  const boDau = s => s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC');
  const thanh = s => { for (const c of s.normalize('NFD')) if (DAU[c]) return DAU[c]; return 0; };
  const INI = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
  const AM = new Set(('a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai dan dang dao de dei deng di dian diao die ding diu dong dou du duan dui dun duo e ei en eng er fa fan fang fei fen feng fo fou fu ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ka kai kan kang kao ke ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu long lou lu luan lun luo lü lüe ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nuo nü nüe o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ran rang rao re ren reng ri rong rou ru ruan rui run ruo sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo').split(' '));
  /** "Zǎoshang hǎo" → ['zǎo','shang','hǎo']: mỗi từ tách sao cho đủ âm tiết, dấu cách và ' là ranh giới */
  function amTiet(py) {
    const out = [];
    for (const w of py.normalize('NFC').toLowerCase().replace(/[.,?!:;…·"“”()]/g, ' ').split(/[\s'’-]+/)) {
      if (!w) continue;
      const cs = [...w], bs = cs.map(boDau), n = cs.length, tot = Array(n + 1).fill(null); tot[0] = [];
      for (let i = 0; i < n; i++) { if (!tot[i]) continue; for (let k = Math.min(6, n - i); k > 0; k--) { const b = bs.slice(i, i + k).join(''); if (AM.has(b)) { const v = tot[i].concat(cs.slice(i, i + k).join('')); if (!tot[i + k] || v.length < tot[i + k].length) tot[i + k] = v; } } }
      if (!tot[n]) throw new Error('Không tách được pinyin: ' + w);
      out.push(...tot[n]);
    }
    return out;
  }
  /** âm tiết → [phụ âm đầu, vần] theo bảng ký hiệu của máy chấm */
  function tach(a) { const b = boDau(a); for (const i of INI) if (b.startsWith(i)) return [i, a.slice(i.length)]; return [a]; }
  const doiThanh = (a, t) => { if (!t) return boDau(a); const m = ['', '\u0304', '\u0301', '\u030c', '\u0300'][t]; const b = boDau(a); let i = b.search(/[ae]/); if (i < 0) i = b.indexOf('o'); if (i < 0) { i = -1; for (let k = 0; k < b.length; k++) if ('iuü'.includes(b[k])) i = k; } return (b.slice(0, i + 1) + m + b.slice(i + 1)).normalize('NFC'); };
  /** chuẩn bị 1 câu để chấm: mỗi âm tiết có chữ Hán, pinyin, thanh đúng, các thanh chấp nhận (3+3 → 2) */
  function cauCham(c) {
    const am = amTiet(c.doc || c.py), chu = [...c.zh].filter(x => /[\u4e00-\u9fff]/.test(x));
    if (am.length !== chu.length) throw new Error(`${c.zh}: ${chu.length} chữ mà ${am.length} âm tiết (${am.join(' ')})`);
    return am.map((a, i) => { let t = thanh(a), nhan = [t], noi = a; if (t === 3 && i + 1 < am.length && thanh(am[i + 1]) === 3) { nhan = [2, 3]; noi = doiThanh(a, 2); } return { zh: chu[i], py: a, t, nhan, kh: tach(noi) }; });
  }
  /** khẩu hình theo pinyin: am = âm tiết từ cauCham, moc = lúc bắt đầu từng âm (giây), dai = câu dài bao lâu → [[giây, 'a|e|i|o|u|v|m|n']…] cho w-mat.js */
  function khauHinh(am, moc, dai) {
    const ra = [[0, 'm']];
    am.forEach((a, i) => {
      const t0 = Math.max(0, moc[i]), t1 = Math.min(i + 1 < moc.length ? moc[i + 1] : dai, t0 + .42), d = Math.max(.08, t1 - t0), b = boDau(a.py), m = b.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.*)$/), dau = m[1] || '', van = m[2] || b, ds = [];
      if ('bpmf'.includes(dau) && dau) ds.push('m'); else if (['zh', 'ch', 'sh', 'r', 'w'].includes(dau)) ds.push('u'); else if (dau) ds.push('i');
      const g = [...van.replace(/ng$/, 'N').replace(/n$/, 'N')].map(c => c === 'ü' ? 'v' : c === 'N' ? 'n' : c); if (['j', 'q', 'x', 'y'].includes(dau) && g[0] === 'u') g[0] = 'v'; ds.push(...g.filter(c => 'aeiouvn'.includes(c)));
      const w = ds.map((c, k) => k === 0 && dau ? .22 : 'ae'.includes(c) ? 1.3 : c === 'o' ? 1.1 : .55), W = w.reduce((x, y) => x + y, 0); let t = t0; ds.forEach((c, k) => { ra.push([+t.toFixed(3), c]); t += d * w[k] / W; });
      if (i + 1 >= moc.length || moc[i + 1] - t1 > .06) ra.push([+t1.toFixed(3), 'm']);
    });
    return ra;
  }
  /** câu có tiếng Trung → danh sách âm tiết; gọn cho giao diện */
  const amCau = c => c.am || (c.am = cauCham(c));
  const api = { CANH, NGHE, HOI_LAI, DIEN, VIET, VIET_TOI_DA, loiViet, khauHinh, amCau, amTiet, tach, thanh, boDau, doiThanh, cauCham };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BKNoi = api;
})(typeof self !== 'undefined' ? self : this);
