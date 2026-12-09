const TZ = 'Asia/Ho_Chi_Minh';
export const fmtTime = (t) => new Date(t).toLocaleTimeString('vi-VN', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export const fmtDate = (t) => new Date(t).toLocaleDateString('vi-VN', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
export const fmtDM = (t) => new Date(t).toLocaleDateString('vi-VN', { timeZone: TZ, day: '2-digit', month: '2-digit' });
export const fmtDT = (t) => (t ? `${fmtTime(t)} ${fmtDM(t)}` : '—');
export const num = (x, d = 0) => Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
export const ty = (x) => num(x / 1e9, 1) + ' tỷ';
export const trieu = (x) => num(x / 1e6, 1) + ' tr';
export const mins = (m) => {
  const s = m < 0 ? '-' : '';
  m = Math.abs(Math.round(m));
  if (m < 60) return `${s}${m} phút`;
  const h = Math.floor(m / 60);
  return h < 48 ? `${s}${h} giờ ${m % 60} phút` : `${s}${Math.floor(h / 24)} ngày ${h % 24} giờ`;
};
