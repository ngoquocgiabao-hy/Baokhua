/* Biên niên sử (phần 5): chuyện thật theo từng tháng của mỗi thời đại – dữ liệu ở chron-<thời đại>.js, nạp khi vào ván.
   Mỗi mục: { y, m, k, vi, text, zh?, py?, mean?, at?, src, die?, approx? } (xem mô tả khuôn ở NOTES.md). */
export const CHRON_K = { chinh: ['🏛️', 'Chính trị'], quan: ['⚔️', 'Quân sự'], ngoai: ['🤝', 'Ngoại giao'], kt: ['🌾', 'Kinh tế – xã hội'], vh: ['📜', 'Văn hóa – khoa học'], tg: ['☸️', 'Tôn giáo'], nv: ['🕯️', 'Nhân vật'] };
const CACHE = {};
export async function loadChron(id) {
  if (CACHE[id]) return CACHE[id];
  try { const m = await import(`./chron-${id}.js`); CACHE[id] = (m.CHRON || []).map((e, i) => ({ ...e, i })); } catch (e) { CACHE[id] = []; }
  return CACHE[id];
}
export const chronSync = id => CACHE[id] || [];
