// Sinh dữ liệu giả lập cho demo. Dùng bộ sinh số ngẫu nhiên có hạt giống cố định
// nên mỗi lần khởi động đều ra cùng một bộ số liệu, các màn hình khớp nhau.

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// Thời điểm giả lập: 08:12 sáng ngày mở bán iPhone thế hệ mới
export const SIM_START = Date.parse('2026-10-16T08:12:00+07:00');
export const TOTAL_STORES = 919; // số cửa hàng Thế Giới Di Động cuối tháng 9/2026 (không gồm TopZone)

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const REGIONS = [
  { id: 'V1', name: 'Vùng Hà Nội' },
  { id: 'V2', name: 'Vùng Đồng bằng và Đông Bắc Bộ' },
  { id: 'V3', name: 'Vùng Tây Bắc và Trung du' },
  { id: 'V4', name: 'Vùng Bắc Trung Bộ' },
  { id: 'V5', name: 'Vùng Nam Trung Bộ và Tây Nguyên' },
  { id: 'V6', name: 'Vùng TP. Hồ Chí Minh' },
  { id: 'V7', name: 'Vùng Đông Nam Bộ' },
  { id: 'V8', name: 'Vùng Đồng bằng sông Cửu Long' },
];

// [tên, vùng, trọng số số cửa hàng, cột, hàng] — cột/hàng dùng cho bản đồ ô
export const PROVINCES = [
  ['Lai Châu', 'V3', 3, 1, 0], ['Lào Cai', 'V3', 9, 2, 0], ['Tuyên Quang', 'V2', 9, 3, 0], ['Cao Bằng', 'V2', 4, 4, 0],
  ['Điện Biên', 'V3', 4, 0, 1], ['Sơn La', 'V3', 7, 1, 1], ['Phú Thọ', 'V3', 22, 2, 1], ['Thái Nguyên', 'V2', 16, 3, 1], ['Lạng Sơn', 'V2', 6, 4, 1],
  ['Hà Nội', 'V1', 115, 2, 2], ['Bắc Ninh', 'V2', 24, 3, 2], ['Quảng Ninh', 'V2', 14, 4, 2],
  ['Ninh Bình', 'V2', 20, 2, 3], ['Hưng Yên', 'V2', 20, 3, 3], ['Hải Phòng', 'V2', 28, 4, 3],
  ['Thanh Hóa', 'V4', 26, 2, 4],
  ['Nghệ An', 'V4', 24, 2, 5], ['Hà Tĩnh', 'V4', 9, 3, 5],
  ['Quảng Trị', 'V4', 10, 3, 6],
  ['Huế', 'V4', 10, 3, 7], ['Đà Nẵng', 'V5', 24, 4, 7],
  ['Quảng Ngãi', 'V5', 13, 4, 8],
  ['Gia Lai', 'V5', 18, 3, 9],
  ['Đắk Lắk', 'V5', 18, 3, 10], ['Khánh Hòa', 'V5', 16, 4, 10],
  ['Lâm Đồng', 'V5', 23, 3, 11],
  ['Tây Ninh', 'V7', 30, 1, 12], ['Đồng Nai', 'V7', 43, 2, 12],
  ['Đồng Tháp', 'V8', 22, 0, 13], ['TP. Hồ Chí Minh', 'V6', 165, 1, 13],
  ['An Giang', 'V8', 27, 0, 14], ['Cần Thơ', 'V8', 22, 1, 14], ['Vĩnh Long', 'V8', 22, 2, 14],
  ['Cà Mau', 'V8', 14, 0, 15],
].map(([name, region, w, x, y]) => ({ name, region, w, x, y }));

export const DOMAINS = [
  { id: 'banhang', name: 'Bán hàng đa kênh', systems: 'POS cửa hàng, website, app, tổng đài' },
  { id: 'hanghoa', name: 'Hàng hóa, giá, khuyến mãi', systems: 'Danh mục sản phẩm, bảng giá, khuyến mãi' },
  { id: 'khovan', name: 'Kho vận và chuỗi cung ứng', systems: 'Kho, IMEI, điều chuyển, nhà cung cấp' },
  { id: 'taichinh', name: 'Tài chính, trả góp, kế toán', systems: 'Cổng thanh toán, trả góp, hóa đơn điện tử, kế toán' },
  { id: 'nhansu', name: 'Nhân sự, ca, lương thưởng', systems: 'Hồ sơ nhân sự, chia ca, chấm công, thưởng' },
  { id: 'saubanhang', name: 'Dịch vụ sau bán và CRM', systems: 'Bảo hành, giao lắp, thành viên, khiếu nại' },
  { id: 'baocao', name: 'Báo cáo, ra quyết định', systems: 'Kho dữ liệu, dashboard, dự báo' },
];

const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'];
const DEM = ['Văn', 'Thị', 'Minh', 'Hoàng', 'Thanh', 'Ngọc', 'Quang', 'Thu', 'Đức', 'Gia', 'Hữu', 'Khánh', 'Bảo', 'Phương'];
const TEN = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Hải', 'Hiếu', 'Hùng', 'Huy', 'Khoa', 'Lan', 'Linh', 'Long', 'Mai', 'Nam', 'Ngân', 'Nhi', 'Phát', 'Phúc', 'Quân', 'Sơn', 'Tâm', 'Thảo', 'Thịnh', 'Trang', 'Trí', 'Tuấn', 'Vy', 'Yến'];

export const STAFF_ROLES = [
  { id: 'NVBH', name: 'Nhân viên bán hàng' },
  { id: 'THUNGAN', name: 'Thu ngân' },
  { id: 'THUKHO', name: 'Thủ kho' },
  { id: 'KYTHUAT', name: 'Kỹ thuật viên' },
  { id: 'CHT', name: 'Cửa hàng trưởng' },
  { id: 'QLV', name: 'Quản lý vùng' },
];

export const PERMISSIONS = [
  'Tạo đơn hàng', 'Áp khuyến mãi', 'Sửa giá bán', 'Hủy đơn', 'Hoàn tiền', 'Thu tiền, xuất hóa đơn',
  'Nhập, xuất kho', 'Điều chuyển hàng', 'Tiếp nhận bảo hành', 'Xem báo cáo cửa hàng', 'Xem báo cáo vùng', 'Duyệt yêu cầu đặc biệt',
];
// F = toàn quyền, S = có điều kiện (theo ngưỡng/duyệt), '' = không có
export const MATRIX = {
  NVBH: ['F', 'F', '', 'S', '', '', '', '', 'F', '', '', ''],
  THUNGAN: ['', '', '', 'S', 'S', 'F', '', '', '', '', '', ''],
  THUKHO: ['', '', '', '', '', '', 'F', 'F', '', '', '', ''],
  KYTHUAT: ['', '', '', '', '', '', '', '', 'F', '', '', ''],
  CHT: ['F', 'F', 'S', 'F', 'F', 'F', 'S', 'F', 'F', 'F', '', 'F'],
  QLV: ['', '', 'S', 'S', 'S', '', '', 'F', '', 'F', 'F', 'F'],
};

export const IT_STAFF = [
  { id: 'IT01', name: 'Lê Minh Khoa', team: 'Vận hành hệ thống' },
  { id: 'IT02', name: 'Phạm Thu Hà', team: 'Vận hành hệ thống' },
  { id: 'IT03', name: 'Nguyễn Đức Huy', team: 'Vận hành hệ thống' },
  { id: 'IT04', name: 'Trần Ngọc Linh', team: 'Helpdesk' },
  { id: 'IT05', name: 'Võ Quang Nam', team: 'Helpdesk' },
  { id: 'IT06', name: 'Đỗ Thanh Tâm', team: 'Helpdesk' },
  { id: 'IT07', name: 'Bùi Gia Bảo', team: 'Helpdesk' },
  { id: 'IT08', name: 'Hoàng Khánh Vy', team: 'Bảo mật' },
  { id: 'IT09', name: 'Ngô Hữu Phúc', team: 'Bảo mật' },
  { id: 'IT10', name: 'Dương Bảo Ngân', team: 'Dữ liệu' },
  { id: 'IT11', name: 'Huỳnh Minh Trí', team: 'Phát triển' },
  { id: 'IT12', name: 'Lý Thanh Sơn', team: 'Phát triển' },
];

export const SLA = {
  P1: { response: 15, resolve: 4 * 60, label: 'Khẩn cấp' },
  P2: { response: 30, resolve: 8 * 60, label: 'Cao' },
  P3: { response: 4 * 60, resolve: 24 * 60, label: 'Trung bình' },
  P4: { response: 8 * 60, resolve: 72 * 60, label: 'Thấp' },
};

const CATEGORIES = [
  { name: 'Máy POS treo, chậm', domain: 'banhang', p: [0.02, 0.2, 0.6, 0.18] },
  { name: 'Mất kết nối mạng cửa hàng', domain: 'banhang', p: [0.05, 0.45, 0.4, 0.1] },
  { name: 'Máy in hóa đơn lỗi', domain: 'taichinh', p: [0, 0.05, 0.5, 0.45] },
  { name: 'Không xuất được hóa đơn điện tử', domain: 'taichinh', p: [0, 0.3, 0.55, 0.15] },
  { name: 'Lỗi hồ sơ trả góp', domain: 'taichinh', p: [0, 0.25, 0.6, 0.15] },
  { name: 'Sai tồn kho, IMEI', domain: 'khovan', p: [0, 0.1, 0.6, 0.3] },
  { name: 'Không áp được khuyến mãi', domain: 'hanghoa', p: [0, 0.35, 0.5, 0.15] },
  { name: 'Quên mật khẩu, khóa tài khoản', domain: 'nhansu', p: [0, 0.05, 0.35, 0.6] },
  { name: 'Lỗi chấm công, chia ca', domain: 'nhansu', p: [0, 0, 0.4, 0.6] },
  { name: 'Lỗi tra cứu bảo hành', domain: 'saubanhang', p: [0, 0.05, 0.5, 0.45] },
  { name: 'Báo cáo cửa hàng sai số liệu', domain: 'baocao', p: [0, 0.05, 0.45, 0.5] },
];

export function createState() {
  const rnd = mulberry32(20261016);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const name = () => `${pick(HO)} ${pick(DEM)} ${pick(TEN)}`;
  const pickP = (p) => { let r = rnd(), s = 0; for (let i = 0; i < 4; i++) { s += p[i]; if (r < s) return 'P' + (i + 1); } return 'P4'; };
  const now = SIM_START;
  const today0 = Date.parse('2026-10-16T00:00:00+07:00');

  // ---- Cửa hàng: chia 919 cửa hàng theo trọng số tỉnh (phần dư lớn nhất)
  const wsum = PROVINCES.reduce((s, p) => s + p.w, 0);
  const raw = PROVINCES.map((p) => (p.w / wsum) * TOTAL_STORES);
  const counts = raw.map(Math.floor);
  let left = TOTAL_STORES - counts.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => counts[i]++);
  const stores = [];
  PROVINCES.forEach((p, i) => {
    for (let k = 1; k <= counts[i]; k++) {
      const id = 'CH' + String(stores.length + 1).padStart(4, '0');
      const size = rnd() < 0.15 ? 'lớn' : rnd() < 0.6 ? 'vừa' : 'nhỏ';
      stores.push({ id, name: `TGDĐ ${p.name} ${String(k).padStart(2, '0')}`, province: p.name, region: p.region, size, online: true, posVersion: '5.12.0' });
    }
  });
  // Một vài cửa hàng mất kết nối mạng sáng nay (không liên quan sự cố thanh toán)
  for (let i = 0; i < 6; i++) pick(stores).online = false;

  // ---- Nhân viên và tài khoản
  const employees = [];
  let empSeq = 1;
  const newEmp = (store, role, extra = {}) => {
    const e = { id: 'NV' + String(empSeq++).padStart(5, '0'), name: name(), role, storeId: store ? store.id : null, region: store ? store.region : extra.region, status: 'active', hiredAt: now - int(30, 2000) * DAY, ...extra };
    e.username = 'nv' + e.id.slice(2);
    employees.push(e);
    return e;
  };
  stores.forEach((s) => {
    const n = s.size === 'lớn' ? 9 : s.size === 'vừa' ? 7 : 5;
    newEmp(s, 'CHT');
    newEmp(s, 'THUNGAN');
    newEmp(s, 'THUKHO');
    if (n >= 7) newEmp(s, 'KYTHUAT');
    for (let i = 0; i < n - (n >= 7 ? 4 : 3); i++) newEmp(s, 'NVBH');
  });
  REGIONS.forEach((r) => newEmp(null, 'QLV', { region: r.id }));

  // Nghỉ việc trong 30 ngày: phần lớn khóa trong 24 giờ, một số trễ, 9 người vẫn chưa khóa
  const offboard = [];
  for (let i = 0; i < 126; i++) {
    const e = pick(employees.filter((x) => x.status === 'active' && x.role !== 'CHT' && x.role !== 'QLV'));
    const leftAt = now - int(1, 30 * 24) * HOUR;
    e.status = 'left';
    e.leftAt = leftAt;
    const r = rnd();
    if (i < 9) { e.lockedAt = null; e.leftAt = now - int(26, 140) * HOUR; }
    else if (r < 0.88) e.lockedAt = leftAt + int(10, 23 * 60) * MIN;
    else e.lockedAt = leftAt + int(25, 96) * HOUR;
    offboard.push(e.id);
  }
  // Hàng chờ cấp tài khoản cho nhân viên mới
  const onboarding = [];
  for (let i = 0; i < 27; i++) {
    const s = pick(stores);
    const role = rnd() < 0.7 ? 'NVBH' : pick(['THUNGAN', 'THUKHO', 'KYTHUAT']);
    onboarding.push({ id: 'YC' + String(1200 + i), empName: name(), role, storeId: s.id, requestedBy: 'Phòng Nhân sự', requestedAt: now - int(1, 60) * HOUR, startDate: today0 + int(0, 5) * DAY, status: 'pending' });
  }

  // ---- Sản phẩm (để tính chất lượng dữ liệu)
  const brands = ['Apple', 'Samsung', 'OPPO', 'Xiaomi', 'vivo', 'realme', 'HONOR', 'Nokia', 'Lenovo', 'ASUS', 'Acer', 'HP', 'Dell', 'JBL', 'Anker'];
  const cats = ['Điện thoại', 'Máy tính bảng', 'Laptop', 'Đồng hồ thông minh', 'Phụ kiện'];
  const products = [];
  for (let i = 0; i < 3240; i++) {
    const missingSpec = rnd() < 0.031, missingImg = rnd() < 0.012, missingWarranty = rnd() < 0.009;
    products.push({ id: 'SP' + (10000 + i), brand: pick(brands), cat: pick(cats), missingSpec, missingImg, missingWarranty });
  }
  // Khách hàng mẫu: tỷ lệ hồ sơ trùng (cùng SĐT khác mã) khoảng 2,4%
  const customerSample = 50000;
  const duplicateCustomers = 1187;

  // ---- Doanh thu giả lập theo cửa hàng theo ngày (30 ngày + hôm nay)
  // Quy mô: chuỗi khoảng 90 tỷ đồng/ngày (ước tính từ doanh thu năm 2025 của TGDĐ, bỏ phần TopZone)
  const sizeFactor = { lớn: 1.7, vừa: 1.0, nhỏ: 0.65 };
  const days = [];
  for (let d = 30; d >= 1; d--) days.push(today0 - d * DAY);
  const daily = {}; // storeId -> [{date, revenue, orders, installment, online}]
  const base = 90e9 / stores.reduce((s, x) => s + sizeFactor[x.size], 0);
  stores.forEach((s) => {
    daily[s.id] = days.map((d) => {
      const wd = new Date(d + 7 * HOUR).getUTCDay();
      const wk = wd === 0 || wd === 6 ? 1.25 : 1;
      const rev = base * sizeFactor[s.size] * wk * (0.75 + rnd() * 0.5);
      const aov = 6.5e6 + rnd() * 3e6;
      const orders = Math.max(3, Math.round(rev / aov));
      return { date: d, revenue: Math.round(rev), orders, installment: Math.round(rev * (0.26 + rnd() * 0.12)), online: Math.round(orders * (0.12 + rnd() * 0.1)) };
    });
  });

  // ---- Phiếu sự cố 30 ngày qua
  const incidents = [];
  let incSeq = 52000;
  const helpdesk = IT_STAFF.filter((x) => x.team === 'Helpdesk' || x.team === 'Vận hành hệ thống');
  for (let i = 0; i < 386; i++) {
    const c = pick(CATEGORIES);
    const pr = pickP(c.p);
    const created = now - int(9 * 60, 30 * 24 * 60) * MIN;
    const sla = SLA[pr];
    const inSla = rnd() < 0.9;
    const dur = inSla ? int(Math.round(sla.resolve * 0.15), Math.round(sla.resolve * 0.95)) : int(sla.resolve + 10, sla.resolve * 2);
    const s = pick(stores);
    incidents.push({ id: 'INC' + incSeq++, storeId: s.id, title: c.name, category: c.name, domain: c.domain, priority: pr, createdAt: created, firstResponseAt: created + int(3, sla.response) * MIN, resolvedAt: created + dur * MIN, status: 'Đã đóng', assignee: pick(helpdesk).id, reporter: 'Cửa hàng trưởng', parentId: null, notes: [] });
  }
  // Một sự cố P1 trước đó trong tháng (do bản cập nhật Kho vận 3.7.2 phải quay lui)
  incidents.push({ id: 'INC' + incSeq++, storeId: stores[10].id, title: 'Không điều chuyển được hàng giữa các kho sau bản cập nhật Kho vận 3.7.2', category: 'Sai tồn kho, IMEI', domain: 'khovan', priority: 'P1', createdAt: now - 12 * DAY - 3 * HOUR, firstResponseAt: now - 12 * DAY - 3 * HOUR + 9 * MIN, resolvedAt: now - 12 * DAY - 3 * HOUR + 95 * MIN, status: 'Đã đóng', assignee: 'IT01', reporter: 'Giám sát hệ thống', parentId: null, notes: ['Quay lui về Kho vận 3.7.1, khôi phục trong 95 phút'], downtime: 95 });
  // Phiếu thông thường sáng nay
  for (let i = 0; i < 9; i++) {
    const c = pick(CATEGORIES.filter((x) => x.domain !== 'taichinh'));
    const created = today0 + 7 * HOUR + int(0, 70) * MIN;
    incidents.push({ id: 'INC' + incSeq++, storeId: pick(stores).id, title: c.name, category: c.name, domain: c.domain, priority: pickP(c.p), createdAt: created, firstResponseAt: i < 5 ? created + 6 * MIN : null, resolvedAt: null, status: i < 5 ? 'Đang xử lý' : 'Mới', assignee: i < 5 ? pick(helpdesk).id : null, reporter: 'Cửa hàng trưởng', parentId: null, notes: [] });
  }
  // Mất kết nối mạng của 6 cửa hàng offline
  stores.filter((s) => !s.online).forEach((s, i) => {
    incidents.push({ id: 'INC' + incSeq++, storeId: s.id, title: 'Mất kết nối mạng cửa hàng', category: 'Mất kết nối mạng cửa hàng', domain: 'banhang', priority: 'P2', createdAt: today0 + 7 * HOUR + (20 + i * 7) * MIN, firstResponseAt: today0 + 7 * HOUR + (28 + i * 7) * MIN, resolvedAt: null, status: 'Đang xử lý', assignee: 'IT03', reporter: 'Giám sát hệ thống', parentId: null, notes: ['Đã liên hệ nhà mạng'] });
  });
  // ---- Kịch bản: từ 08:01, cửa hàng báo POS không thanh toán được thẻ/QR
  const hit = [];
  const bigProv = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đồng Nai', 'Hải Phòng', 'Đà Nẵng', 'Cần Thơ', 'Bắc Ninh', 'Nghệ An', 'Thanh Hóa', 'Tây Ninh', 'An Giang', 'Lâm Đồng'];
  while (hit.length < 31) {
    const s = pick(stores.filter((x) => bigProv.includes(x.province) && x.size !== 'nhỏ' && x.online));
    if (!hit.includes(s)) hit.push(s);
  }
  const scenarioIds = [];
  for (let i = 0; i < 38; i++) {
    const s = hit[i % hit.length];
    const created = today0 + 8 * HOUR + 1 * MIN + Math.round((i / 38) * 10 * MIN);
    const id = 'INC' + incSeq++;
    scenarioIds.push(id);
    incidents.push({ id, storeId: s.id, title: pick(['POS báo lỗi khi thanh toán thẻ', 'Không tạo được mã VietQR thanh toán', 'Thanh toán thẻ bị treo, khách chờ lâu', 'POS báo "Lỗi kết nối cổng thanh toán"']), category: 'Lỗi thanh toán tại POS', domain: 'taichinh', priority: rnd() < 0.6 ? 'P2' : 'P3', createdAt: created, firstResponseAt: null, resolvedAt: null, status: 'Mới', assignee: null, reporter: 'Cửa hàng trưởng', parentId: null, notes: [], scenario: true });
  }

  // ---- Lịch sử phát hành
  const R = (id, system, domain, version, prev, owner, approver, t0, status, note, stage = 3) => ({
    id, system, domain, version, previous: prev, owner, approver, status, note, currentStage: stage,
    stages: [
      { name: 'Đợt 1 - thí điểm', stores: 5, at: t0 },
      { name: 'Đợt 2 - mở rộng', stores: 50, at: stage >= 2 ? t0 + 1 * DAY : null },
      { name: 'Đợt 3 - toàn chuỗi', stores: TOTAL_STORES, at: stage >= 3 ? t0 + 2 * DAY : null },
    ],
  });
  const releases = [
    R('REL-2611', 'Ứng dụng bán hàng POS', 'banhang', '5.11.3', '5.11.2', 'Tổ Phát triển', 'Giám đốc CNTT', now - 27 * DAY, 'Hoàn tất', 'Sửa lỗi in phiếu bảo hành'),
    R('REL-2614', 'Website và app khách hàng', 'banhang', '8.4.0', '8.3.7', 'Tổ Phát triển', 'Giám đốc CNTT', now - 25 * DAY, 'Hoàn tất', 'Trang đặt trước sản phẩm mới'),
    R('REL-2617', 'Bảng giá và khuyến mãi', 'hanghoa', '2.9.0', '2.8.4', 'Tổ Phát triển', 'Giám đốc CNTT', now - 22 * DAY, 'Hoàn tất', 'Khuyến mãi theo vùng'),
    R('REL-2619', 'Chấm công, chia ca', 'nhansu', '1.6.2', '1.6.1', 'Tổ Phát triển', 'Giám đốc CNTT', now - 20 * DAY, 'Hoàn tất', 'Ca gãy cho ngày cao điểm'),
    R('REL-2620', 'Kho vận', 'khovan', '3.7.2', '3.7.1', 'Tổ Phát triển', 'Giám đốc CNTT', now - 14 * DAY, 'Đã quay lui', 'Lỗi điều chuyển giữa kho khi chạy toàn chuỗi, quay lui về 3.7.1'),
    R('REL-2623', 'Bảo hành, giao lắp', 'saubanhang', '4.2.0', '4.1.5', 'Tổ Phát triển', 'Giám đốc CNTT', now - 11 * DAY, 'Hoàn tất', 'Tra cứu bảo hành theo IMEI'),
    R('REL-2625', 'Báo cáo quản trị (BI)', 'baocao', '3.3.0', '3.2.6', 'Tổ Dữ liệu', 'Giám đốc CNTT', now - 9 * DAY, 'Hoàn tất', 'Báo cáo doanh thu theo giờ'),
    R('REL-2626', 'Hóa đơn điện tử', 'taichinh', '2.1.1', '2.1.0', 'Tổ Phát triển', 'Giám đốc CNTT', now - 7 * DAY, 'Hoàn tất', 'Cập nhật mẫu hóa đơn'),
    R('REL-2628', 'Ứng dụng bán hàng POS', 'taichinh', '5.12.0', '5.11.3', 'Tổ Phát triển', 'Giám đốc CNTT', now - 2 * DAY - 10 * HOUR, 'Hoàn tất', 'Thay thư viện kết nối cổng thanh toán, thêm ví điện tử mới'),
    R('REL-2629', 'CRM, thành viên', 'saubanhang', '2.4.1', '2.4.0', 'Tổ Phát triển', 'Giám đốc CNTT', now - 1 * DAY, 'Đang triển khai', 'Tích điểm cho đơn đặt trước', 2),
    { ...R('REL-2630', 'Kho vận', 'khovan', '3.8.0', '3.7.1', 'Tổ Phát triển', null, null, 'Chờ duyệt', 'Giữ hàng theo IMEI cho đơn đặt trước', 0), requestedAt: now - 5 * HOUR },
  ];
  // Đợt 3 của POS 5.12.0 chạy lúc 22:00 tối qua
  const pos = releases.find((r) => r.id === 'REL-2628');
  pos.stages[0].at = now - 3 * DAY + 13 * HOUR; pos.stages[1].at = now - 2 * DAY + 14 * HOUR; pos.stages[2].at = today0 - 2 * HOUR;

  // ---- Nhật ký thao tác nhạy cảm và cảnh báo
  const actions = ['Sửa giá bán', 'Hủy đơn', 'Hoàn tiền', 'Xuất kho điều chỉnh', 'Thay đổi quyền', 'Xem hồ sơ khách hàng hàng loạt'];
  const logs = [];
  const storeStaff = employees.filter((e) => e.storeId);
  for (let i = 0; i < 420; i++) {
    const e = pick(storeStaff.filter((x) => x.role === 'CHT' || x.role === 'THUNGAN' || x.role === 'NVBH'));
    const a = pick(actions);
    const t = now - int(1, 7 * 24 * 60) * MIN;
    const amount = a === 'Hoàn tiền' || a === 'Hủy đơn' ? int(2, 45) * 1e6 : a === 'Sửa giá bán' ? int(1, 20) * 1e5 : null;
    logs.push({ id: 'LOG' + (900000 + i), at: t, user: e.username, userName: e.name, role: e.role, storeId: e.storeId, action: a, amount, detail: a === 'Sửa giá bán' ? 'Giảm giá ngoài khuyến mãi' : a === 'Hủy đơn' ? 'Khách đổi ý' : a === 'Hoàn tiền' ? 'Hoàn tiền đơn đã thanh toán' : '' });
  }
  logs.sort((a, b) => b.at - a.at);
  const leftNotLocked = employees.filter((e) => e.status === 'left' && !e.lockedAt);
  const alerts = [
    { id: 'AL-301', at: now - 35 * MIN, level: 'Cao', type: 'Tài khoản đã nghỉ việc vẫn đăng nhập', user: leftNotLocked[0].username, storeId: leftNotLocked[0].storeId, detail: `${leftNotLocked[0].name} nghỉ việc nhưng tài khoản chưa khóa, đăng nhập lúc 07:37`, status: 'Mới' },
    { id: 'AL-302', at: now - 50 * MIN, level: 'Cao', type: 'Hủy đơn hàng loạt', user: logs[3].user, storeId: logs[3].storeId, detail: '14 đơn bị hủy trong 40 phút bởi cùng một tài khoản', status: 'Mới' },
    { id: 'AL-303', at: now - 2 * HOUR, level: 'Trung bình', type: 'Đăng nhập ngoài ca làm việc', user: logs[8].user, storeId: logs[8].storeId, detail: 'Đăng nhập lúc 05:58, ca làm bắt đầu 08:00', status: 'Mới' },
    { id: 'AL-304', at: now - 3 * HOUR, level: 'Trung bình', type: 'Đăng nhập từ thiết bị lạ', user: logs[15].user, storeId: logs[15].storeId, detail: 'Thiết bị chưa đăng ký với cửa hàng, đã yêu cầu OTP', status: 'Đang xử lý' },
    { id: 'AL-305', at: now - 9 * HOUR, level: 'Cao', type: 'Hoàn tiền vượt ngưỡng', user: logs[22].user, storeId: logs[22].storeId, detail: 'Hoàn 42.000.000 đ không có phiếu duyệt của cửa hàng trưởng', status: 'Mới' },
    { id: 'AL-306', at: now - 20 * HOUR, level: 'Thấp', type: 'Sai mật khẩu nhiều lần', user: logs[30].user, storeId: logs[30].storeId, detail: 'Sai 5 lần, tài khoản tự khóa 15 phút', status: 'Đã xử lý' },
    { id: 'AL-307', at: now - 26 * HOUR, level: 'Trung bình', type: 'Sửa giá ngoài khung khuyến mãi', user: logs[41].user, storeId: logs[41].storeId, detail: 'Giảm 1.800.000 đ cho iPhone, không có mã khuyến mãi', status: 'Đã xử lý' },
  ];

  // ---- Đợt rà quyền quý IV/2026
  const reviews = REGIONS.map((r) => {
    const total = employees.filter((e) => e.region === r.id && e.status === 'active').length;
    const done = Math.round(total * (0.45 + rnd() * 0.5));
    return { region: r.id, total, confirmed: done, revoked: Math.round(done * (0.02 + rnd() * 0.03)) };
  });

  // ---- Sao lưu
  const backups = [
    { id: 'DB-ORDER', name: 'CSDL đơn hàng', engine: 'PostgreSQL', domain: 'banhang', size: '4,8 TB', schedule: 'Toàn bộ 01:00 hằng ngày, nhật ký giao dịch mỗi 5 phút', lastOk: today0 + 1 * HOUR + 52 * MIN, rpo: 5, rto: 60, lastTest: now - 19 * DAY, lastTestResult: 'Đạt', lastTestMinutes: 48 },
    { id: 'DB-INV', name: 'CSDL kho và IMEI', engine: 'PostgreSQL', domain: 'khovan', size: '2,1 TB', schedule: 'Toàn bộ 01:30 hằng ngày, nhật ký giao dịch mỗi 5 phút', lastOk: today0 + 2 * HOUR + 4 * MIN, rpo: 5, rto: 60, lastTest: now - 33 * DAY, lastTestResult: 'Đạt', lastTestMinutes: 41 },
    { id: 'DB-PAY', name: 'CSDL thanh toán, trả góp', engine: 'PostgreSQL', domain: 'taichinh', size: '1,3 TB', schedule: 'Toàn bộ 00:30 hằng ngày, nhật ký giao dịch mỗi 5 phút', lastOk: today0 + 1 * HOUR + 9 * MIN, rpo: 5, rto: 60, lastTest: now - 12 * DAY, lastTestResult: 'Đạt', lastTestMinutes: 37 },
    { id: 'DB-CRM', name: 'CSDL khách hàng thành viên', engine: 'PostgreSQL', domain: 'saubanhang', size: '0,9 TB', schedule: 'Toàn bộ 02:00 hằng ngày', lastOk: today0 + 2 * HOUR + 31 * MIN, rpo: 24 * 60, rto: 4 * 60, lastTest: now - 71 * DAY, lastTestResult: 'Đạt', lastTestMinutes: 95 },
    { id: 'DB-HR', name: 'CSDL nhân sự, chấm công', engine: 'SQL Server', domain: 'nhansu', size: '0,3 TB', schedule: 'Toàn bộ 03:00 hằng ngày', lastOk: today0 + 3 * HOUR + 12 * MIN, rpo: 24 * 60, rto: 8 * 60, lastTest: now - 104 * DAY, lastTestResult: 'Chưa đạt', lastTestMinutes: 530 },
    { id: 'DWH', name: 'Kho dữ liệu báo cáo', engine: 'ClickHouse', domain: 'baocao', size: '11,6 TB', schedule: 'Ảnh chụp hằng tuần, nạp lại từ nguồn', lastOk: today0 - 5 * DAY + 4 * HOUR, rpo: 7 * 24 * 60, rto: 24 * 60, lastTest: now - 58 * DAY, lastTestResult: 'Đạt', lastTestMinutes: 610 },
  ];

  return {
    startedReal: Date.now(), stores, employees, onboarding, offboard, products, customerSample, duplicateCustomers,
    days, daily, incidents, scenarioIds, incSeq, releases, logs, alerts, reviews, backups,
    reqSeq: 1300, events: [],
  };
}

export { MIN, HOUR, DAY };
