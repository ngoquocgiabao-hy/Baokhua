/* Hán Sở tranh hùng · phần 6: tên người tài (tên hư cấu, ghép ngẫu nhiên) theo văn hoá của nước người chơi.
   Mỗi mục [tên Việt, chữ Hán, pinyin]. west = tên trước, họ sau (kiểu phương Tây). Người Hán dùng XG_SUR / XG_GIV trong data.js. */
export const NAMES = {
  viet: { sur: [['Nguyễn', '阮', 'Ruǎn'], ['Trần', '陈', 'Chén'], ['Lê', '黎', 'Lí'], ['Phạm', '范', 'Fàn'], ['Hoàng', '黄', 'Huáng'], ['Phan', '潘', 'Pān'], ['Vũ', '武', 'Wǔ'],
    ['Đặng', '邓', 'Dèng'], ['Bùi', '裴', 'Péi'], ['Đỗ', '杜', 'Dù'], ['Ngô', '吴', 'Wú'], ['Dương', '杨', 'Yáng'], ['Lý', '李', 'Lǐ'], ['Đinh', '丁', 'Dīng'], ['Hồ', '胡', 'Hú']],
    giv: [['Văn Thành', '文成', 'Wénchéng'], ['Đức Minh', '德明', 'Démíng'], ['Quang Huy', '光辉', 'Guānghuī'], ['Hữu Nghĩa', '有义', 'Yǒuyì'], ['Bá Kiên', '伯坚', 'Bójiān'],
      ['Đình Phùng', '廷逢', 'Tíngféng'], ['Thế Vinh', '世荣', 'Shìróng'], ['Khắc Chung', '克终', 'Kèzhōng'], ['Như Hải', '如海', 'Rúhǎi'], ['Trọng Tấn', '仲晋', 'Zhòngjìn'],
      ['Minh Triết', '明哲', 'Míngzhé'], ['Sĩ Liên', '士连', 'Shìlián'], ['Công Thắng', '公胜', 'Gōngshèng'], ['Tử Tấn', '子晋', 'Zǐjìn']] },
  wa: { sur: [['Fujiwara', '藤原', 'Téngyuán'], ['Tachibana', '橘', 'Jú'], ['Ōtomo', '大伴', 'Dàbàn'], ['Sakanoue', '坂上', 'Bǎnshàng'], ['Kusunoki', '楠木', 'Nánmù'],
    ['Takeda', '武田', 'Wǔtián'], ['Sanada', '真田', 'Zhēntián'], ['Kuroda', '黑田', 'Hēitián'], ['Ogawa', '小川', 'Xiǎochuān'], ['Yamamoto', '山本', 'Shānběn']],
    giv: [['Kiyomori', '清盛', 'Qīngshèng'], ['Tadamasa', '忠正', 'Zhōngzhèng'], ['Haruki', '春树', 'Chūnshù'], ['Yoshiaki', '义明', 'Yìmíng'], ['Hidenori', '秀则', 'Xiùzé'],
      ['Shigeru', '茂', 'Mào'], ['Hiroshi', '宏', 'Hóng'], ['Tsunenori', '常则', 'Chángzé'], ['Masaharu', '正治', 'Zhèngzhì'], ['Kagemori', '景盛', 'Jǐngshèng']] },
  latin: { west: 1, giv: [['Marcus', '马库斯', 'Mǎkùsī'], ['Lucius', '卢基乌斯', 'Lújīwūsī'], ['Gaius', '盖乌斯', 'Gàiwūsī'], ['Titus', '提图斯', 'Títúsī'], ['Quintus', '昆图斯', 'Kūntúsī'],
    ['Publius', '普布利乌斯', 'Pǔbùlìwūsī'], ['Gnaeus', '格奈乌斯', 'Génàiwūsī'], ['Aulus', '奥卢斯', 'Àolúsī']],
    sur: [['Valerius', '瓦勒留', 'Wǎlèliú'], ['Claudius', '克劳狄', 'Kèláodí'], ['Cornelius', '科尔内利乌斯', 'Kē\'ěrnèilìwūsī'], ['Aemilius', '埃米利乌斯', 'Āimǐlìwūsī'],
      ['Fabius', '法比乌斯', 'Fǎbǐwūsī'], ['Licinius', '李锡尼', 'Lǐxīní'], ['Sempronius', '森普罗尼乌斯', 'Sēnpǔluóníwūsī'], ['Flavius', '弗拉维', 'Fúlāwéi'], ['Antonius', '安东尼', 'Āndōngní']] },
  euro: { west: 1, giv: [['Henri', '亨利', 'Hēnglì'], ['Johann', '约翰', 'Yuēhàn'], ['Pierre', '皮埃尔', 'Pí\'āi\'ěr'], ['Karl', '卡尔', 'Kǎ\'ěr'], ['Wilhelm', '威廉', 'Wēilián'],
    ['Ludwig', '路德维希', 'Lùdéwéixī'], ['Jan', '扬', 'Yáng'], ['Ivan', '伊万', 'Yīwàn'], ['Miguel', '米格尔', 'Mǐgé\'ěr'], ['Antonio', '安东尼奥', 'Āndōngní\'ào'], ['Thomas', '托马斯', 'Tuōmǎsī']],
    sur: [['Müller', '穆勒', 'Mùlè'], ['Dubois', '杜波依斯', 'Dùbōyīsī'], ['Rossi', '罗西', 'Luóxī'], ['Kowalski', '科瓦尔斯基', 'Kēwǎ\'ěrsījī'], ['Petrov', '彼得罗夫', 'Bǐdéluófū'],
      ['García', '加西亚', 'Jiāxīyà'], ['Smith', '史密斯', 'Shǐmìsī'], ['Schmidt', '施密特', 'Shīmìtè'], ['Novák', '诺瓦克', 'Nuòwǎkè'], ['Moreau', '莫罗', 'Mòluó'], ['Romano', '罗马诺', 'Luómǎnuò']] },
  persia: { west: 1, giv: [['Mithradates', '米特拉达梯', 'Mǐtèlādátī'], ['Artabanos', '阿尔达班', 'Ā\'ěrdábān'], ['Tiridates', '梯里达底', 'Tīlǐdádǐ'], ['Pakoros', '帕科鲁斯', 'Pàkēlǔsī'],
    ['Orodes', '奥罗德斯', 'Àoluódésī'], ['Ardashir', '阿尔达希尔', 'Ā\'ěrdáxī\'ěr'], ['Narseh', '纳塞赫', 'Nàsàihè']],
    sur: [['Suren', '苏伦', 'Sūlún'], ['Karen', '卡伦', 'Kǎlún'], ['Mihran', '米赫兰', 'Mǐhèlán'], ['Ispahbudhan', '伊斯帕布丹', 'Yīsīpàbùdān']] },
  islam: { west: 1, giv: [['Ahmad', '艾哈迈德', 'Àihāmàidé'], ['Ali', '阿里', 'Ālǐ'], ['Hasan', '哈桑', 'Hāsāng'], ['Yusuf', '优素福', 'Yōusùfú'], ['Ibrahim', '易卜拉欣', 'Yìbǔlāxīn'],
    ['Mahmud', '马哈茂德', 'Mǎhāmàodé'], ['Umar', '欧麦尔', 'Ōumài\'ěr'], ['Mustafa', '穆斯塔法', 'Mùsītǎfǎ']],
    sur: [['Pasha', '帕夏', 'Pàxià'], ['Bey', '贝伊', 'Bèiyī'], ['Rashid', '拉希德', 'Lāxīdé'], ['Hakim', '哈基姆', 'Hājīmǔ'], ['Isfahani', '伊斯法罕尼', 'Yīsīfǎhǎnní']] },
  india: { west: 1, giv: [['Rama', '罗摩', 'Luómó'], ['Arjuna', '阿周那', 'Āzhōunà'], ['Harsha', '曷利沙', 'Hélìshā'], ['Madhava', '摩陀婆', 'Mótuópó'], ['Vira', '毗罗', 'Píluó'], ['Chandra', '旃陀罗', 'Zhāntuóluó']],
    sur: [['Varma', '跋摩', 'Bámó'], ['Gupta', '笈多', 'Jíduō'], ['Sena', '斯那', 'Sīnà'], ['Deva', '提婆', 'Típó'], ['Simha', '僧诃', 'Sēnghē']] },
  steppe: { west: 1, giv: [['Temür', '帖木儿', 'Tiēmù\'ér'], ['Bayan', '伯颜', 'Bóyán'], ['Toghon', '脱欢', 'Tuōhuān'], ['Arslan', '阿尔斯兰', 'Ā\'ěrsīlán'], ['Batu', '拔都', 'Bádū'], ['Kül', '阙', 'Què']],
    sur: [['Tegin', '特勤', 'Tèqín'], ['Noyan', '那颜', 'Nàyán'], ['Bek', '别克', 'Biékè'], ['Baghatur', '拔都儿', 'Bádū\'ér']] }
};
/* văn hoá → bộ tên (null = tên người Hán) */
export function poolOf(culture, scen) {
  const late = scen === 'minh' || scen === 'canlong';
  if (['viet', 'coloa'].includes(culture)) return NAMES.viet;
  if (culture === 'wa') return NAMES.wa;
  if (['roman', 'greek', 'celt', 'norse'].includes(culture)) return late ? NAMES.euro : NAMES.latin;
  if (['castle', 'rus', 'baroque'].includes(culture)) return NAMES.euro;
  if (['arab', 'persia', 'oasis', 'egypt'].includes(culture)) return late ? NAMES.islam : NAMES.persia;
  if (culture === 'india' || culture === 'seasia') return NAMES.india;
  if (culture === 'steppe' || culture === 'tibet') return NAMES.steppe;
  return null;
}
