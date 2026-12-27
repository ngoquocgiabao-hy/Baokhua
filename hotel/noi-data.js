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
      mo: 'Hàng hôm nay chưa tới. Quản lý người Trung gọi cho bạn, tổ trưởng kho.',
      viec: ['Nói được vì sao hàng trễ', 'Hẹn được giờ hàng tới', 'Để sếp yên tâm cúp máy'], viecLuot: [1, 2, null],   // xong khi lượt này trả lời khéo; null = lúc cúp máy
      luot: [
        { sep: { a: 's1', zh: '喂，早上好。你到公司了吗？', py: 'Wéi, zǎoshang hǎo. Nǐ dào gōngsī le ma?', vi: 'A lô, chào buổi sáng. Em tới công ty chưa?' },
          chon: [
            { id: '1a', zh: '王经理早上好，我到了。', py: 'Wáng jīnglǐ zǎoshang hǎo, wǒ dào le.', vi: 'Chào quản lý Vương, em tới rồi ạ.', y: 2, sao: 'Chào có chức danh rồi trả lời thẳng.',
              dap: { a: 'r1a', zh: '好。', py: 'Hǎo.', vi: 'Tốt.' } },
            { id: '1b', zh: '我还在路上。', py: 'Wǒ hái zài lùshang.', vi: 'Em còn đang trên đường.', y: 1, sao: 'Nói thật, nhưng 7:30 mà còn trên đường thì sếp sốt ruột.',
              dap: { a: 'r1b', zh: '快一点！', py: 'Kuài yìdiǎn!', vi: 'Nhanh lên!' } } ] },
        { sep: { a: 's2', zh: '今天的货为什么还没到？', py: 'Jīntiān de huò wèishénme hái méi dào?', vi: 'Hàng hôm nay sao vẫn chưa tới?' },
          chon: [
            { id: '2a', zh: '对不起，车坏了。', py: 'Duìbuqǐ, chē huài le.', vi: 'Xin lỗi, xe bị hỏng ạ.', y: 2, sao: 'Xin lỗi rồi nói ngay lý do.',
              dap: { a: 'r2a', zh: '车坏了？', py: 'Chē huài le?', vi: 'Xe hỏng à?' } },
            { id: '2b', zh: '我不知道。', py: 'Wǒ bù zhīdào.', vi: 'Em không biết.', y: 0, sao: 'Câu này làm sếp nóng nhất. Chưa rõ thì nói 我马上去问 (wǒ mǎshàng qù wèn · em đi hỏi ngay).',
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
    /* hai cảnh rất ngắn để phim "Bức thư phòng 203" gọi trong khung: noi.html?in=1&canh=chao | venha */
    chao: { ten: 'Chào khách', ngan: true, zh: '你好', py: 'nǐ hǎo', vi: 'xin chào', nen: 'phim/tap1.webp', mo: 'Khách vừa bước vào sảnh. Chào khách bằng giọng của bạn.', luot: [
      { nhac: 'Khách vừa bước vào. Chào khách đi.', chon: [{ id: 'c1', zh: '你好！', py: 'Nǐ hǎo!', vi: 'Xin chào!', y: 2 }] },
      { nhac: 'Khách nhận chìa khoá, quay đi. Chào tạm biệt.', chon: [{ id: 'c2', zh: '再见！', py: 'Zàijiàn!', vi: 'Hẹn gặp lại!', y: 2 }] } ] },
    venha: { ten: 'Mừng về nhà', ngan: true, zh: '欢迎回家', py: 'huānyíng huí jiā', vi: 'mừng về nhà', nen: 'phim/tap12.webp', mo: 'Người khách năm xưa đứng trước cửa. Câu cuối cùng là của bạn.', luot: [
      { nhac: 'Ông đứng trước cửa. Nói câu cuối cùng của bức thư.', chon: [{ id: 'v1', zh: '欢迎回家。', py: 'Huānyíng huí jiā.', vi: 'Mừng về nhà.', y: 2 }] } ] },
  };
  /** khi máy nghe chưa ra câu nào */
  const HOI_LAI = [
    { a: 'h1', zh: '你说什么？再说一遍。', py: 'Nǐ shuō shénme? Zài shuō yí biàn.', vi: 'Em nói gì? Nói lại một lần nữa.' },
    { a: 'h2', zh: '我没听清楚，慢慢说。', py: 'Wǒ méi tīng qīngchu, mànmàn shuō.', vi: 'Tôi nghe chưa rõ, nói từ từ thôi.' },
  ];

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
  const api = { CANH, HOI_LAI, amTiet, tach, thanh, boDau, doiThanh, cauCham };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BKNoi = api;
})(typeof self !== 'undefined' ? self : this);
