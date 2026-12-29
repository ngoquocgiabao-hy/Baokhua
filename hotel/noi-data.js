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
  const api = { CANH, HOI_LAI, DIEN, VIET, VIET_TOI_DA, loiViet, khauHinh, amCau, amTiet, tach, thanh, boDau, doiThanh, cauCham };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BKNoi = api;
})(typeof self !== 'undefined' ? self : this);
