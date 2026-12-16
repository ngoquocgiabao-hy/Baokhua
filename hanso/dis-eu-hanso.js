/* Hán Sở tranh hùng · thiên tai châu Âu – Bắc Phi thời 206–141 TCN (phần 6). Khuôn như DISASTERS / RISK trong history.js:
   DIS_EU  – sự kiện có ghi chép: { sc: 'hanso', y (năm TCN), m (tháng dương lịch; sử chỉ ghi năm thì để 6), k (khoá DIS_TYPES), at: [[kinh, vĩ, bán kính độ], …], sev 1–3, vi, text, src }
   RISK_EU – vùng hay gặp thiên tai ở châu Âu – Bắc Phi (sinh sự kiện ngẫu nhiên): { k, at, p (xác suất mỗi tháng thuộc months), months, vi } */

export const DIS_EU = [
  { sc: 'hanso', y: 197, m: 6, k: 'dongdat', at: [[25.4, 36.4, 0.8], [28.2, 36.4, 1.0]], sev: 2,
    vi: 'Núi lửa ngầm giữa Thera, một đảo mới nhô lên',
    text: 'Giữa hai đảo Thera và Therasia, lửa phun từ đáy biển suốt bốn ngày, nước biển sôi, rồi một hòn đảo mới chu vi chừng 12 stadia nhô lên (người Rhodes tới dựng đền thờ thần Poseidon trên đó). Cùng năm động đất làm hư hại nhiều thành ở Rhodes và Tiểu Á.',
    src: 'Strabon – Địa lý, quyển 1; Justinus – Tóm lược Trogus, quyển 30' },
  { sc: 'hanso', y: 197, m: 8, k: 'lu', at: [[31.0, 30.6, 1.2]], sev: 1,
    vi: 'Nước sông Nile dâng cao bất thường',
    text: 'Năm thứ tám đời Ptolemaios V, sông Nile lên rất to, đe dọa nhấn chìm đồng ruộng; nhà vua cho quân đắp chặn miệng các kênh. Việc này được ghi công trong sắc lệnh Memphis khắc trên bia Rosetta.',
    src: 'Bia Rosetta (sắc lệnh Memphis, 196 TCN)' },
  { sc: 'hanso', y: 193, m: 3, k: 'dongdat', at: [[12.5, 41.9, 1.5]], sev: 1,
    vi: 'Động đất liên miên ở Roma và miền trung Italia',
    text: 'Đầu năm, tin động đất báo về liên tục tới mức Viện Nguyên lão mệt mỏi vì phải nghỉ họp để làm lễ cầu yên; các quan chấp chính cấm báo thêm động đất vào những ngày đã định làm lễ.',
    src: 'Livius – Lịch sử La Mã, quyển 34' },
  { sc: 'hanso', y: 193, m: 6, k: 'lu', at: [[12.5, 41.9, 0.6]], sev: 1,
    vi: 'Sông Tiberis tràn vào Roma',
    text: 'Năm ấy nước lớn, sông Tiberis tràn ngập các khu thấp của Roma; quanh cổng Flumentana nhiều nhà sập đổ.',
    src: 'Livius – Lịch sử La Mã, quyển 35' },
  { sc: 'hanso', y: 192, m: 6, k: 'lu', at: [[12.5, 41.9, 0.7]], sev: 2,
    vi: 'Lũ Tiberis cuốn trôi hai cây cầu',
    text: 'Sông Tiberis tràn vào Roma dữ hơn năm trước, cuốn trôi hai cây cầu và nhiều nhà cửa, nhất là quanh cổng Flumentana; một tảng đá lớn từ đồi Capitolium lăn xuống phố Iugarius đè chết nhiều người.',
    src: 'Livius – Lịch sử La Mã, quyển 35' },
  { sc: 'hanso', y: 189, m: 6, k: 'lu', at: [[12.5, 41.9, 0.7]], sev: 2,
    vi: 'Sông Tiberis lụt mười hai lần trong một năm',
    text: 'Trong một năm, sông Tiberis mười hai lần tràn ngập bãi Campus Martius và các khu thấp của Roma.',
    src: 'Livius – Lịch sử La Mã, quyển 38' },
  { sc: 'hanso', y: 181, m: 6, k: 'dich', at: [[12.5, 41.9, 2.0]], sev: 2,
    vi: 'Dịch bệnh khắp thành và thôn quê Italia',
    text: 'Dịch bệnh lan khắp đồng ruộng, chợ phiên, làng mạc và cả Roma; Viện Nguyên lão sai các thầy tế tra sách Sibylla, lập lễ cầu khắp nơi.',
    src: 'Livius – Lịch sử La Mã, quyển 40' },
  { sc: 'hanso', y: 180, m: 6, k: 'dich', at: [[12.5, 41.9, 2.5]], sev: 3,
    vi: 'Đại dịch ở Roma, quan chấp chính cũng chết',
    text: 'Dịch kéo sang năm thứ ba, giết cả quan pháp chính Ti. Minucius, quan chấp chính C. Calpurnius Piso và nhiều người có danh vọng; Roma phải hứa dâng lễ, dựng tượng mạ vàng để cầu thần.',
    src: 'Livius – Lịch sử La Mã, quyển 40' },
  { sc: 'hanso', y: 179, m: 1, k: 'tuyet', at: [[12.5, 42.5, 2.5]], sev: 1,
    vi: 'Mùa đông tuyết dày ở Italia',
    text: 'Mùa đông năm ấy tuyết nhiều và đủ thứ bão gió; rét làm chết khô các loài cây không chịu được lạnh, và mùa đông kéo dài hơn mọi năm.',
    src: 'Livius – Lịch sử La Mã, quyển 40' },
  { sc: 'hanso', y: 174, m: 6, k: 'dich', at: [[12.5, 41.9, 2.5]], sev: 3,
    vi: 'Dịch chết người, xác nằm đầy đường',
    text: 'Năm trước dịch giết trâu bò, năm nay sang người: người mắc ít ai sống quá bảy ngày, nô lệ chết nhiều tới mức xác nằm đầy đường, nhà đòn không lo xuể; xác người và trâu bò tự rữa ra mà chó, kền kền cũng không đụng tới.',
    src: 'Livius – Lịch sử La Mã, quyển 41' },
  { sc: 'hanso', y: 173, m: 6, k: 'chauchau', at: [[16.0, 41.2, 1.3]], sev: 2,
    vi: 'Mây châu chấu từ biển tràn vào Apulia',
    text: 'Những đám mây châu chấu từ biển bất ngờ kéo vào xứ Apulia, phủ kín đồng ruộng; quan pháp chính Cn. Sicinius được phái tới, huy động đông người đi bắt cho hết.',
    src: 'Livius – Lịch sử La Mã, quyển 42' }
];

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const RISK_EU = [
  // lũ lụt
  { k: 'lu', at: [[12.5, 41.9, 0.8]], p: 0.012, months: [11, 12, 1, 2, 3], vi: 'Sông Tiberis – Roma' },
  { k: 'lu', at: [[10.5, 45.0, 1.8]], p: 0.008, months: [4, 5, 10, 11], vi: 'Đồng bằng sông Padus (Po)' },
  { k: 'lu', at: [[31.0, 30.5, 1.2], [32.6, 25.7, 1.0]], p: 0.01, months: [8, 9, 10], vi: 'Thung lũng sông Nile' },
  { k: 'lu', at: [[26.0, 44.0, 2.0]], p: 0.006, months: [4, 5, 6], vi: 'Hạ lưu sông Danube' },
  { k: 'lu', at: [[5.0, 52.5, 1.5], [8.5, 53.8, 1.2]], p: 0.006, months: [11, 12, 1, 2], vi: 'Bờ biển Bắc trũng (Vùng thấp – Frisia)' },
  // hạn hán
  { k: 'han', at: [[-3.5, 40.0, 3.0]], p: 0.008, months: [6, 7, 8], vi: 'Cao nguyên Iberia' },
  { k: 'han', at: [[3.0, 35.5, 3.0], [10.0, 35.0, 2.5], [15.0, 32.5, 2.0]], p: 0.01, months: [5, 6, 7, 8], vi: 'Bắc Phi – rìa Sahara' },
  { k: 'han', at: [[22.5, 38.5, 2.0], [14.5, 37.5, 1.2]], p: 0.006, months: [6, 7, 8], vi: 'Hy Lạp – Sicilia' },
  // châu chấu
  { k: 'chauchau', at: [[8.0, 35.5, 3.0], [20.0, 32.0, 2.5]], p: 0.006, months: [4, 5, 6], vi: 'Numidia – Kyrene' },
  { k: 'chauchau', at: [[16.0, 41.2, 1.2]], p: 0.003, months: [5, 6, 7], vi: 'Apulia' },
  { k: 'chauchau', at: [[31.0, 30.0, 2.0]], p: 0.004, months: [3, 4, 5], vi: 'Ai Cập' },
  // dịch bệnh
  { k: 'dich', at: [[12.5, 41.9, 1.5]], p: 0.008, months: [7, 8, 9, 10], vi: 'Roma đông dân, đầm lầy Latium (sốt rét)' },
  { k: 'dich', at: [[29.9, 31.2, 1.0], [10.3, 36.85, 1.0]], p: 0.005, months: [4, 5, 6, 7, 8, 9], vi: 'Alexandria – Carthage (thành cảng lớn)' },
  { k: 'dich', at: [[23.7, 38.0, 1.2]], p: 0.004, months: [5, 6, 7, 8], vi: 'Athens – Corinth' },
  // động đất, núi lửa
  { k: 'dongdat', at: [[22.5, 38.0, 2.5], [26.5, 37.0, 2.0]], p: 0.008, months: ALL, vi: 'Hy Lạp – biển Aegean' },
  { k: 'dongdat', at: [[15.0, 37.75, 1.0], [14.43, 40.82, 0.8], [15.65, 38.1, 0.8]], p: 0.006, months: ALL, vi: 'Etna – Vesuvius – eo Messina' },
  { k: 'dongdat', at: [[25.2, 35.3, 1.0], [28.2, 36.4, 0.8], [25.4, 36.4, 0.6]], p: 0.006, months: ALL, vi: 'Crete – Rhodes – Thera' },
  { k: 'dongdat', at: [[21.5, 42.0, 1.8], [19.5, 41.5, 1.2]], p: 0.004, months: ALL, vi: 'Balkan – Illyria' },
  // bão biển
  { k: 'bao', at: [[3.0, 53.5, 2.5], [8.0, 55.0, 2.0]], p: 0.01, months: [10, 11, 12, 1, 2], vi: 'Biển Bắc' },
  { k: 'bao', at: [[-3.0, 46.0, 2.5], [-5.0, 49.5, 1.5]], p: 0.008, months: [10, 11, 12, 1, 2, 3], vi: 'Vịnh Biscay – eo Manche' },
  { k: 'bao', at: [[4.5, 42.5, 1.5], [9.0, 39.5, 1.5]], p: 0.006, months: [11, 12, 1, 2, 3], vi: 'Vịnh Sư Tử – biển Sardinia (gió mistral)' },
  { k: 'bao', at: [[31.0, 43.5, 3.0]], p: 0.006, months: [11, 12, 1, 2], vi: 'Biển Đen mùa đông' },
  // bão tuyết, rét hại
  { k: 'tuyet', at: [[38.0, 56.0, 5.0], [46.0, 57.0, 4.0]], p: 0.02, months: [12, 1, 2, 3], vi: 'Rừng Nga' },
  { k: 'tuyet', at: [[15.0, 61.0, 4.0], [25.0, 62.0, 3.0]], p: 0.015, months: [12, 1, 2, 3], vi: 'Scandinavia – Phần Lan' },
  { k: 'tuyet', at: [[35.0, 48.0, 4.0]], p: 0.008, months: [12, 1, 2], vi: 'Thảo nguyên Biển Đen' },
  { k: 'tuyet', at: [[10.0, 46.5, 2.0], [14.0, 47.0, 1.5]], p: 0.006, months: [11, 12, 1, 2, 3], vi: 'Núi Alpes' }
];
