import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  createState, SIM_START, TOTAL_STORES, REGIONS, PROVINCES, DOMAINS, STAFF_ROLES, PERMISSIONS, MATRIX, IT_STAFF, SLA, MIN, HOUR, DAY,
} from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

let S = createState();
const simNow = () => SIM_START + (Date.now() - S.startedReal) + (S.skew || 0);
const storeById = () => Object.fromEntries(S.stores.map((s) => [s.id, s]));
const event = (type, text) => S.events.push({ at: simNow(), type, text });
S.events.push({ at: SIM_START - 9 * MIN, type: 'giam-sat', text: 'Cảnh báo tự động: tỷ lệ giao dịch thanh toán lỗi vượt ngưỡng 5% (đang 23%)' });

// Cửa hàng trưởng dùng trong demo: một cửa hàng có báo lỗi thanh toán
const demoStoreId = () => S.incidents.find((i) => i.scenario).storeId;

// ---------- phân quyền đơn giản theo vai
const IT_ROLES = ['cio', 'ops', 'sec'];
const vn = (x, d = 1) => Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const role = (req) => req.header('x-role') || 'cio';
const allow = (...roles) => (req, res, next) => (roles.includes(role(req)) ? next() : res.status(403).json({ error: 'Vai hiện tại không được truy cập khu quản trị hệ thống' }));

// ---------- trạng thái sự cố kịch bản
const posRelease = () => S.releases.find((r) => r.id === 'REL-2628');
const scenarioActive = () => posRelease().status !== 'Đã quay lui';
const scenarioWindow = () => {
  const start = SIM_START - 11 * MIN; // 08:01
  const end = posRelease().rolledBackAt || simNow();
  return { start, end, minutes: Math.max(0, Math.round((end - start) / MIN)) };
};

function domainStatus() {
  const offline = S.stores.filter((s) => !s.online).length;
  const active = scenarioActive();
  const now = simNow();
  return DOMAINS.map((d) => {
    let status = 'xanh', latency = 180 + (d.id.length * 17) % 90, errorRate = 0.3, note = 'Hoạt động bình thường';
    if (d.id === 'taichinh' && active) { status = 'do'; latency = 8400; errorRate = 23.4; note = 'Giao dịch thẻ và VietQR tại POS lỗi hàng loạt, cạn kết nối tới cổng thanh toán'; }
    if (d.id === 'taichinh' && !active) { latency = 310; errorRate = 0.6; note = 'Đã phục hồi sau khi quay lui POS 5.12.0 về 5.11.3'; }
    if (d.id === 'banhang') {
      if (active) { status = 'vang'; latency = 1350; errorRate = 6.8; note = `Đơn tại POS chờ thanh toán tăng; ${offline} cửa hàng mất kết nối mạng`; }
      else { note = `${offline} cửa hàng đang mất kết nối mạng, đã chuyển chế độ bán ngoại tuyến`; }
    }
    if (d.id === 'baocao') { status = 'vang'; latency = 420; errorRate = 0.2; note = 'Nạp dữ liệu vào kho dữ liệu trễ 25 phút do lượng đơn tăng'; }
    // chuỗi thời gian phản hồi 2 giờ gần nhất, mỗi 5 phút
    const series = [];
    for (let t = now - 120 * MIN; t <= now; t += 5 * MIN) {
      const wave = Math.sin(t / (17 * MIN) + d.id.length) * 25;
      let v = (d.id === 'taichinh' ? 290 : d.id === 'banhang' ? 240 : latency) + wave;
      const rb = posRelease().rolledBackAt;
      if ((d.id === 'taichinh' || d.id === 'banhang') && t >= SIM_START - 12 * MIN && (!rb || t < rb)) v = d.id === 'taichinh' ? 7600 + wave * 20 : 1200 + wave * 4;
      series.push({ t, v: Math.round(v) });
    }
    return { ...d, status, latency, errorRate, note, series, availability: availability(d.id) };
  });
}

function availability(domainId) {
  const total = 30 * 24 * 60;
  let down = 0;
  S.incidents.forEach((i) => { if (i.domain === domainId && i.downtime) down += i.downtime; });
  if (domainId === 'taichinh') down += scenarioWindow().minutes;
  if (domainId === 'banhang') down += Math.round(scenarioWindow().minutes * 0.3) + 18;
  return +(100 * (1 - down / total)).toFixed(3);
}

// ---------- API chung
app.get('/api/meta', (req, res) => {
  res.json({
    now: simNow(), simStart: SIM_START, totalStores: TOTAL_STORES, regions: REGIONS, provinces: PROVINCES, domains: DOMAINS,
    staffRoles: STAFF_ROLES, itStaff: IT_STAFF, sla: SLA, demoStoreId: demoStoreId(),
    stores: S.stores.map(({ id, name, province, region }) => ({ id, name, province, region })),
  });
});

app.post('/api/reset', (req, res) => {
  S = createState();
  S.events.push({ at: SIM_START - 9 * MIN, type: 'giam-sat', text: 'Cảnh báo tự động: tỷ lệ giao dịch thanh toán lỗi vượt ngưỡng 5% (đang 23%)' });
  res.json({ ok: true });
});

app.post('/api/advance', (req, res) => { S.skew = (S.skew || 0) + (Number(req.body.minutes) || 5) * MIN; res.json({ now: simNow() }); });

// ---------- 1. Giám sát
app.get('/api/monitor', allow(...IT_ROLES), (req, res) => {
  const byId = storeById();
  const prov = {};
  PROVINCES.forEach((p) => { prov[p.name] = { ...p, stores: 0, offline: 0, paymentIssue: 0 }; });
  S.stores.forEach((s) => { prov[s.province].stores++; if (!s.online) prov[s.province].offline++; });
  const issueStores = new Set(S.incidents.filter((i) => i.scenario && !['Đã xử lý', 'Đã đóng'].includes(i.status)).map((i) => i.storeId));
  if (scenarioActive()) issueStores.forEach((id) => prov[byId[id].province].paymentIssue++);
  res.json({ now: simNow(), domains: domainStatus(), provinces: Object.values(prov), offline: S.stores.filter((s) => !s.online).length, paymentIssueStores: scenarioActive() ? issueStores.size : 0, events: S.events.slice(-12).reverse() });
});

// ---------- 2. Sự cố
app.get('/api/incidents', (req, res) => {
  const r = role(req);
  const byId = storeById();
  let list = S.incidents;
  if (r === 'cht') list = list.filter((i) => i.storeId === demoStoreId());
  else if (!IT_ROLES.includes(r)) return res.status(403).json({ error: 'Không có quyền' });
  const open = req.query.scope !== 'all';
  if (open) list = list.filter((i) => !['Đã đóng'].includes(i.status) && (i.status !== 'Đã xử lý' || simNow() - i.resolvedAt < 6 * HOUR));
  list = [...list].sort((a, b) => (a.priority === b.priority ? b.createdAt - a.createdAt : a.priority.localeCompare(b.priority)));
  res.json({ now: simNow(), items: list.slice(0, 400).map((i) => ({ ...i, store: byId[i.storeId] ? { name: byId[i.storeId].name, province: byId[i.storeId].province } : null, children: S.incidents.filter((c) => c.parentId === i.id).length })) });
});

app.post('/api/incidents', (req, res) => {
  const { title, category, priority, detail } = req.body;
  const storeId = role(req) === 'cht' ? demoStoreId() : req.body.storeId;
  const id = 'INC' + S.incSeq++;
  const inc = { id, storeId, title, category: category || title, domain: req.body.domain || 'banhang', priority: priority || 'P3', createdAt: simNow(), firstResponseAt: null, resolvedAt: null, status: 'Mới', assignee: null, reporter: 'Cửa hàng trưởng', parentId: null, notes: detail ? [detail] : [] };
  S.incidents.push(inc);
  event('su-co', `${id}: cửa hàng gửi phiếu "${title}"`);
  res.json(inc);
});

app.post('/api/incidents/merge', allow(...IT_ROLES), (req, res) => {
  const { ids, title } = req.body;
  const kids = S.incidents.filter((i) => ids.includes(i.id));
  if (kids.length < 2) return res.status(400).json({ error: 'Cần chọn ít nhất 2 phiếu' });
  const id = 'INC' + S.incSeq++;
  const parent = { id, storeId: kids[0].storeId, title: title || `Sự cố lớn: ${kids[0].category}`, category: kids[0].category, domain: kids[0].domain, priority: 'P1', createdAt: Math.min(...kids.map((k) => k.createdAt)), firstResponseAt: simNow(), resolvedAt: null, status: 'Đang xử lý', assignee: 'IT01', reporter: 'Helpdesk gộp phiếu', parentId: null, notes: [`Gộp ${kids.length} phiếu cùng nguyên nhân, nâng mức P1`], major: true, mergedAt: simNow(), scenario: kids.some((k) => k.scenario) };
  kids.forEach((k) => { k.parentId = id; k.status = 'Đã gộp'; k.firstResponseAt = k.firstResponseAt || simNow(); });
  S.incidents.push(parent);
  event('su-co', `Gộp ${kids.length} phiếu thành sự cố lớn ${id} (P1), giao Lê Minh Khoa - tổ Vận hành`);
  res.json(parent);
});

app.post('/api/incidents/:id/assign', allow(...IT_ROLES), (req, res) => {
  const inc = S.incidents.find((i) => i.id === req.params.id);
  inc.assignee = req.body.assignee; inc.status = inc.status === 'Mới' ? 'Đang xử lý' : inc.status;
  inc.firstResponseAt = inc.firstResponseAt || simNow();
  const who = IT_STAFF.find((x) => x.id === req.body.assignee);
  event('su-co', `${inc.id} giao cho ${who ? who.name : req.body.assignee}`);
  res.json(inc);
});

app.post('/api/incidents/:id/status', allow(...IT_ROLES), (req, res) => {
  const inc = S.incidents.find((i) => i.id === req.params.id);
  inc.status = req.body.status;
  if (req.body.note) inc.notes.push(req.body.note);
  if (['Đã xử lý', 'Đã đóng'].includes(inc.status)) {
    inc.resolvedAt = inc.resolvedAt || simNow();
    S.incidents.filter((c) => c.parentId === inc.id).forEach((c) => { c.status = inc.status; c.resolvedAt = inc.resolvedAt; });
    if (inc.major) event('su-co', `${inc.id} đã xử lý xong, ${S.incidents.filter((c) => c.parentId === inc.id).length} phiếu con đóng theo`);
  }
  res.json(inc);
});

app.get('/api/incidents/:id/report', allow(...IT_ROLES), (req, res) => {
  const inc = S.incidents.find((i) => i.id === req.params.id);
  const kids = S.incidents.filter((c) => c.parentId === inc.id);
  const stores = new Set(kids.map((k) => k.storeId));
  const rel = posRelease();
  const end = inc.resolvedAt || simNow();
  res.json({
    incident: inc, tickets: kids.length, stores: stores.size, durationMin: Math.round((end - (SIM_START - 11 * MIN)) / MIN),
    timeline: [
      { at: rel.stages[2].at, text: 'POS 5.12.0 triển khai đợt 3 cho toàn chuỗi (đã qua đợt 5 và 50 cửa hàng)' },
      { at: SIM_START - 11 * MIN, text: 'Cửa hàng đầu tiên báo không thanh toán được thẻ/VietQR khi lượng khách tăng' },
      { at: SIM_START - 9 * MIN, text: 'Hệ thống giám sát cảnh báo tỷ lệ giao dịch lỗi 23%' },
      ...(inc.mergedAt ? [{ at: inc.mergedAt, text: `Helpdesk gộp ${kids.length} phiếu, nâng P1, báo Giám đốc CNTT` }] : []),
      ...(rel.rolledBackAt ? [{ at: rel.rolledBackAt, text: 'Quay lui POS về 5.11.3 trên toàn chuỗi' }] : []),
      ...(inc.resolvedAt ? [{ at: inc.resolvedAt, text: 'Giao dịch thanh toán trở lại bình thường, đóng sự cố' }] : []),
    ],
    rootCause: 'Bản POS 5.12.0 thay thư viện kết nối cổng thanh toán nhưng giới hạn số kết nối đồng thời thấp. Ở đợt 1 và đợt 2 lượng giao dịch nhỏ nên lỗi chưa lộ; sáng ngày mở bán lượng giao dịch tăng gấp nhiều lần, kết nối bị dùng hết và giao dịch bị treo.',
    actions: [
      'Đưa ngày mở bán sản phẩm lớn vào lịch đóng băng thay đổi (không phát hành 3 ngày trước đó)',
      'Bổ sung kiểm thử tải ở mức gấp 10 lần ngày thường trước khi duyệt đợt 3',
      'Thêm chỉ số "số kết nối tới cổng thanh toán" vào màn hình giám sát, cảnh báo ở 80%',
      'Giữ quy định: mọi bản cập nhật POS phải có gói quay lui đã thử',
    ],
  });
});

// ---------- 3. Phát hành
app.get('/api/releases', allow(...IT_ROLES), (req, res) => res.json({ now: simNow(), items: [...S.releases].reverse(), freeze: scenarioActive() ? { active: false, text: 'Chưa có lịch đóng băng thay đổi cho đợt mở bán iPhone: bản POS 5.12.0 vẫn được chạy toàn chuỗi lúc 22:00 tối qua.' } : { active: true, text: 'Đóng băng thay đổi đến hết 18/10 sau sự cố POS 5.12.0: chỉ phát hành bản sửa lỗi khẩn cấp có Giám đốc CNTT duyệt.' } }));

app.post('/api/releases/:id/rollback', allow('cio', 'ops'), (req, res) => {
  const rel = S.releases.find((r) => r.id === req.params.id);
  rel.status = 'Đã quay lui'; rel.rolledBackAt = simNow(); rel.rolledBackBy = role(req) === 'cio' ? 'Giám đốc CNTT' : 'Lê Minh Khoa (Vận hành)';
  if (rel.id === 'REL-2628') S.stores.forEach((s) => { s.posVersion = rel.previous; });
  event('phat-hanh', `Quay lui ${rel.system} ${rel.version} về ${rel.previous} trên ${TOTAL_STORES} cửa hàng (mất 14 phút)`);
  res.json(rel);
});

app.post('/api/releases/:id/approve', allow('cio'), (req, res) => {
  const rel = S.releases.find((r) => r.id === req.params.id);
  rel.approver = 'Giám đốc CNTT'; rel.status = 'Đang triển khai'; rel.currentStage = 1; rel.stages[0].at = simNow();
  event('phat-hanh', `Giám đốc CNTT duyệt ${rel.system} ${rel.version}, bắt đầu đợt 1 (5 cửa hàng)`);
  res.json(rel);
});

app.post('/api/releases/:id/promote', allow('cio', 'ops'), (req, res) => {
  const rel = S.releases.find((r) => r.id === req.params.id);
  if (rel.currentStage < 3) { rel.stages[rel.currentStage].at = simNow(); rel.currentStage++; }
  if (rel.currentStage === 3) rel.status = 'Hoàn tất';
  event('phat-hanh', `${rel.system} ${rel.version} chuyển sang ${rel.stages[rel.currentStage - 1].name}`);
  res.json(rel);
});

// ---------- 4. Tài khoản
app.get('/api/accounts', (req, res) => {
  const r = role(req);
  if (r === 'cht') return res.json({ requests: S.onboarding.filter((o) => o.storeId === demoStoreId()), staff: S.employees.filter((e) => e.storeId === demoStoreId()) });
  if (!IT_ROLES.includes(r)) return res.status(403).json({ error: 'Không có quyền' });
  const byId = storeById();
  const now = simNow();
  const active = S.employees.filter((e) => e.status === 'active').length;
  const toLock = S.employees.filter((e) => e.status === 'left' && !e.lockedAt).map((e) => ({ ...e, store: byId[e.storeId]?.name, overdueH: Math.round((now - e.leftAt) / HOUR) }));
  const off = S.offboard.map((id) => S.employees.find((e) => e.id === id));
  const ontime = off.filter((e) => e.lockedAt && e.lockedAt - e.leftAt <= 24 * HOUR).length;
  res.json({
    summary: { total: S.employees.length, active, pending: S.onboarding.filter((o) => o.status === 'pending').length, toLock: toLock.length, offboard30: off.length, lockedOnTimePct: +(100 * ontime / off.length).toFixed(1) },
    onboarding: S.onboarding.map((o) => ({ ...o, store: byId[o.storeId]?.name })).sort((a, b) => (a.status === b.status ? a.startDate - b.startDate : a.status === 'pending' ? -1 : 1)),
    toLock, matrix: { roles: STAFF_ROLES, permissions: PERMISSIONS, values: MATRIX },
    reviews: S.reviews.map((x) => ({ ...x, name: REGIONS.find((r) => r.id === x.region).name })),
  });
});

app.post('/api/accounts/onboarding/:id/approve', allow(...IT_ROLES), (req, res) => {
  const o = S.onboarding.find((x) => x.id === req.params.id);
  const store = S.stores.find((s) => s.id === o.storeId);
  o.status = 'done'; o.doneAt = simNow();
  const id = 'NV' + String(S.employees.length + 1).padStart(5, '0');
  S.employees.push({ id, username: 'nv' + id.slice(2), name: o.empName, role: o.role, storeId: o.storeId, region: store.region, status: 'active', hiredAt: o.startDate });
  o.username = 'nv' + id.slice(2);
  event('tai-khoan', `Cấp tài khoản ${o.username} (${o.empName}) cho ${store.name}`);
  res.json(o);
});

app.post('/api/accounts/:id/lock', allow(...IT_ROLES), (req, res) => {
  const e = S.employees.find((x) => x.id === req.params.id);
  e.lockedAt = simNow();
  event('tai-khoan', `Khóa tài khoản ${e.username} (${e.name}) do nghỉ việc, thu hồi toàn bộ phiên đăng nhập`);
  res.json(e);
});

app.post('/api/accounts/request', (req, res) => {
  const storeId = role(req) === 'cht' ? demoStoreId() : req.body.storeId;
  const o = { id: 'YC' + S.reqSeq++, empName: req.body.empName, role: req.body.role || 'NVBH', storeId, requestedBy: 'Cửa hàng trưởng', requestedAt: simNow(), startDate: Date.parse(req.body.startDate + 'T00:00:00+07:00') || simNow(), status: 'pending' };
  S.onboarding.push(o);
  event('tai-khoan', `Cửa hàng gửi yêu cầu cấp tài khoản cho ${o.empName}`);
  res.json(o);
});

// ---------- 5. Nhật ký và cảnh báo bảo mật
app.get('/api/security', allow(...IT_ROLES), (req, res) => {
  const byId = storeById();
  const q = (req.query.action || '').trim();
  const logs = S.logs.filter((l) => !q || l.action === q).slice(0, 150).map((l) => ({ ...l, store: byId[l.storeId]?.name }));
  res.json({ alerts: S.alerts.map((a) => ({ ...a, store: byId[a.storeId]?.name })), logs, counts: Object.entries(S.logs.reduce((m, l) => ((m[l.action] = (m[l.action] || 0) + 1), m), {})) });
});
app.post('/api/security/alerts/:id', allow(...IT_ROLES), (req, res) => {
  const a = S.alerts.find((x) => x.id === req.params.id);
  a.status = req.body.status; a.handledAt = simNow();
  if (a.type === 'Tài khoản đã nghỉ việc vẫn đăng nhập') {
    const e = S.employees.find((x) => x.username === a.user);
    if (e && !e.lockedAt) e.lockedAt = simNow();
  }
  event('bao-mat', `${a.id} "${a.type}" chuyển sang ${a.status}`);
  res.json(a);
});

// ---------- 6. Dashboard theo cấp quản lý
function sumDays(storeIds) {
  return S.days.map((d, i) => {
    let revenue = 0, orders = 0, installment = 0, online = 0;
    storeIds.forEach((id) => { const r = S.daily[id][i]; revenue += r.revenue; orders += r.orders; installment += r.installment; online += r.online; });
    return { date: d, revenue, orders, installment, online };
  });
}
function agg(rows) {
  const t = rows.reduce((a, r) => ({ revenue: a.revenue + r.revenue, orders: a.orders + r.orders, installment: a.installment + r.installment, online: a.online + r.online }), { revenue: 0, orders: 0, installment: 0, online: 0 });
  return { ...t, aov: t.revenue / t.orders, installmentPct: (100 * t.installment) / t.revenue, onlinePct: (100 * t.online) / t.orders };
}
app.get('/api/dashboard', (req, res) => {
  const r = role(req);
  let level = req.query.level || 'hq';
  let id = req.query.id;
  if (r === 'cht') { level = 'store'; id = demoStoreId(); }
  const byId = storeById();
  const openInc = (ids) => S.incidents.filter((i) => ids.includes(i.storeId) && !['Đã đóng', 'Đã xử lý', 'Đã gộp'].includes(i.status) && !i.major).length;
  if (level === 'hq') {
    const ids = S.stores.map((s) => s.id);
    const trend = sumDays(ids);
    const regions = REGIONS.map((rg) => {
      const sids = S.stores.filter((s) => s.region === rg.id).map((s) => s.id);
      const a = agg(sumDays(sids));
      return { id: rg.id, name: rg.name, stores: sids.length, ...a, perStoreDay: a.revenue / sids.length / 30 };
    });
    return res.json({ level, title: 'Toàn chuỗi Thế Giới Di Động', stores: ids.length, total: agg(trend), trend, rows: regions, openIncidents: openInc(ids), questions: ['Vùng nào doanh thu trên mỗi cửa hàng thấp, cần xem lại?', 'Tỷ lệ trả góp, đơn online đang đi theo hướng nào?', 'Có nên đóng, mở hay chuyển đổi cửa hàng?'] });
  }
  if (level === 'region') {
    id = id || 'V6';
    const sids = S.stores.filter((s) => s.region === id).map((s) => s.id);
    const trend = sumDays(sids);
    const rows = sids.map((sid) => ({ id: sid, name: byId[sid].name, province: byId[sid].province, ...agg(S.daily[sid]) })).map((x) => ({ ...x, perStoreDay: x.revenue / 30 })).sort((a, b) => b.revenue - a.revenue);
    return res.json({ level, title: REGIONS.find((x) => x.id === id).name, stores: sids.length, total: agg(trend), trend, rows, openIncidents: openInc(sids), questions: ['Cửa hàng nào trong vùng dưới trung bình, cần hỗ trợ?', 'Có cần điều chuyển hàng giữa các cửa hàng trong vùng?', 'Phiếu sự cố nào của vùng đang quá hạn?'] });
  }
  id = id || demoStoreId();
  const st = byId[id];
  const regionIds = S.stores.filter((s) => s.region === st.region).map((s) => s.id);
  const regionAvg = agg(sumDays(regionIds)).revenue / regionIds.length;
  const staff = S.employees.filter((e) => e.storeId === id && e.status === 'active');
  const total = agg(S.daily[id]);
  const rows = staff.filter((e) => e.role === 'NVBH' || e.role === 'CHT').map((e, i) => ({ id: e.id, name: e.name, role: STAFF_ROLES.find((x) => x.id === e.role).name, revenue: Math.round(total.revenue * (0.12 + ((i * 37) % 11) / 100)) })).sort((a, b) => b.revenue - a.revenue);
  res.json({ level, title: st.name, store: st, total, trend: S.daily[id], regionAvg, rows, openIncidents: openInc([id]), questions: ['Hôm nay cửa hàng đạt bao nhiêu % chỉ tiêu?', 'Nhân viên nào cần kèm thêm?', 'Phiếu sự cố của cửa hàng đã được xử lý chưa?'] });
});

// ---------- 7. Quản trị dữ liệu
app.get('/api/data', allow(...IT_ROLES), (req, res) => {
  const p = S.products;
  const pct = (n, d) => +((100 * n) / d).toFixed(2);
  const missSpec = p.filter((x) => x.missingSpec).length, missImg = p.filter((x) => x.missingImg).length, missW = p.filter((x) => x.missingWarranty).length;
  const missAny = p.filter((x) => x.missingSpec || x.missingImg || x.missingWarranty).length;
  const left = S.employees.filter((e) => e.status === 'left' && !e.lockedAt).length;
  res.json({
    catalog: [
      { entity: 'Sản phẩm, thông số', domain: 'Hàng hóa, giá, khuyến mãi', owner: 'Phòng Ngành hàng', source: 'Danh mục sản phẩm (master)', records: p.length, quality: +(100 - pct(missAny, p.length)).toFixed(1) },
      { entity: 'Giá bán, khuyến mãi', domain: 'Hàng hóa, giá, khuyến mãi', owner: 'Phòng Ngành hàng', source: 'Bảng giá và khuyến mãi', records: 18240, quality: 99.6 },
      { entity: 'Tồn kho theo IMEI', domain: 'Kho vận và chuỗi cung ứng', owner: 'Phòng Kho vận', source: 'Kho vận', records: 1462000, quality: 99.3 },
      { entity: 'Cửa hàng', domain: 'Bán hàng đa kênh', owner: 'Phòng Phát triển mạng lưới', source: 'Danh mục cửa hàng (master)', records: S.stores.length, quality: 100 },
      { entity: 'Đơn hàng', domain: 'Bán hàng đa kênh', owner: 'Khối Vận hành bán hàng', source: 'POS, website, app', records: S.days.length * Object.values(S.daily).reduce((a, d) => a + d[0].orders, 0), quality: 99.8 },
      { entity: 'Giao dịch thanh toán, trả góp', domain: 'Tài chính, trả góp, kế toán', owner: 'Phòng Kế toán', source: 'Cổng thanh toán, trả góp', records: 512000, quality: 99.1 },
      { entity: 'Khách hàng thành viên', domain: 'Dịch vụ sau bán và CRM', owner: 'Phòng Chăm sóc khách hàng', source: 'CRM', records: S.customerSample, quality: +(100 - pct(S.duplicateCustomers, S.customerSample)).toFixed(1), note: 'Số liệu tính trên mẫu 50.000 hồ sơ' },
      { entity: 'Nhân viên, ca làm', domain: 'Nhân sự, ca, lương thưởng', owner: 'Phòng Nhân sự', source: 'Hồ sơ nhân sự (master)', records: S.employees.length, quality: +(100 - pct(left, S.employees.length)).toFixed(2) },
    ],
    checks: [
      { name: 'Sản phẩm thiếu thông số kỹ thuật', value: pct(missSpec, p.length), unit: '%', target: '< 1%', count: missSpec },
      { name: 'Sản phẩm thiếu hình ảnh', value: pct(missImg, p.length), unit: '%', target: '< 0,5%', count: missImg },
      { name: 'Sản phẩm thiếu thời hạn bảo hành', value: pct(missW, p.length), unit: '%', target: '0%', count: missW },
      { name: 'Khách hàng trùng hồ sơ (cùng số điện thoại)', value: pct(S.duplicateCustomers, S.customerSample), unit: '%', target: '< 1%', count: S.duplicateCustomers },
      { name: 'Nhân viên đã nghỉ nhưng tài khoản còn mở', value: left, unit: 'tài khoản', target: '0', count: left },
    ],
    dictionary: [
      { name: 'Doanh thu thuần', def: 'Tổng tiền hàng đã giao trừ hàng trả lại và chiết khấu', formula: 'Σ (đơn giá × số lượng) - trả lại - chiết khấu', source: 'Đơn hàng', owner: 'Phòng Kế toán', freq: 'Mỗi 15 phút' },
      { name: 'Doanh thu trên cửa hàng/ngày', def: 'Doanh thu thuần chia số cửa hàng hoạt động và số ngày', formula: 'Doanh thu thuần / (số cửa hàng × số ngày)', source: 'Đơn hàng, cửa hàng', owner: 'Khối Vận hành bán hàng', freq: 'Hằng ngày' },
      { name: 'Tỷ lệ trả góp', def: 'Phần doanh thu bán theo hình thức trả góp', formula: 'Doanh thu đơn trả góp / doanh thu thuần', source: 'Đơn hàng, trả góp', owner: 'Phòng Kế toán', freq: 'Hằng ngày' },
      { name: 'Tỷ lệ đơn online', def: 'Phần đơn đặt qua website, app, tổng đài', formula: 'Số đơn kênh online / tổng số đơn', source: 'Đơn hàng', owner: 'Khối Vận hành bán hàng', freq: 'Hằng ngày' },
      { name: 'Giá trị trung bình đơn', def: 'Doanh thu thuần trên một đơn', formula: 'Doanh thu thuần / số đơn', source: 'Đơn hàng', owner: 'Khối Vận hành bán hàng', freq: 'Hằng ngày' },
      { name: 'Độ sẵn sàng hệ thống', def: 'Thời gian hệ thống phục vụ được trên tổng thời gian', formula: '1 - phút gián đoạn / tổng số phút', source: 'Giám sát, phiếu sự cố', owner: 'Khối CNTT', freq: 'Hằng tháng' },
      { name: 'Tỷ lệ phiếu đúng SLA', def: 'Phiếu xử lý xong trong thời gian cam kết', formula: 'Phiếu đúng hạn / phiếu đã đóng', source: 'Phiếu sự cố', owner: 'Khối CNTT', freq: 'Hằng tuần' },
    ],
  });
});

// ---------- 8. Sao lưu
app.get('/api/backups', allow(...IT_ROLES), (req, res) => res.json({ now: simNow(), items: S.backups }));
app.post('/api/backups/:id/test', allow('cio', 'ops', 'sec'), (req, res) => {
  const b = S.backups.find((x) => x.id === req.params.id);
  b.lastTest = simNow(); b.lastTestMinutes = Math.round(b.rto * 0.7); b.lastTestResult = 'Đạt';
  event('sao-luu', `Thử khôi phục ${b.name} sang máy chủ dự phòng: đạt, mất ${b.lastTestMinutes} phút`);
  res.json(b);
});

// ---------- 9. KPI khối CNTT
app.get('/api/kpi', allow('cio', 'ops', 'sec'), (req, res) => {
  const now = simNow();
  const closed = S.incidents.filter((i) => i.resolvedAt && !i.parentId);
  const met = closed.filter((i) => i.resolvedAt - i.createdAt <= SLA[i.priority].resolve * MIN).length;
  const mttr = Object.fromEntries(['P1', 'P2', 'P3', 'P4'].map((p) => {
    const l = closed.filter((i) => i.priority === p);
    return [p, l.length ? Math.round(l.reduce((a, i) => a + (i.resolvedAt - i.createdAt) / MIN, 0) / l.length) : null];
  }));
  const rels = S.releases.filter((r) => ['Hoàn tất', 'Đã quay lui'].includes(r.status));
  const failed = rels.filter((r) => r.status === 'Đã quay lui').length;
  const off = S.offboard.map((id) => S.employees.find((e) => e.id === id));
  const ontime = off.filter((e) => e.lockedAt && e.lockedAt - e.leftAt <= 24 * HOUR).length;
  const core = (availability('banhang') + availability('taichinh')) / 2;
  const weeks = [3, 2, 1, 0].map((w) => {
    const from = now - (w + 1) * 7 * DAY, to = now - w * 7 * DAY;
    const l = S.incidents.filter((i) => i.createdAt >= from && i.createdAt < to && !i.parentId);
    const c = l.filter((i) => i.resolvedAt);
    return { label: w === 0 ? 'Tuần này' : `${w} tuần trước`, tickets: l.length, slaPct: c.length ? +((100 * c.filter((i) => i.resolvedAt - i.createdAt <= SLA[i.priority].resolve * MIN).length) / c.length).toFixed(1) : null };
  });
  res.json({
    kpis: [
      { name: 'Độ sẵn sàng bán hàng và thanh toán (tháng)', value: vn(core, 2) + '%', target: '≥ 99,90%', ok: core >= 99.9 },
      { name: 'Tỷ lệ phiếu xử lý đúng SLA', value: vn((100 * met) / closed.length) + '%', target: '≥ 90%', ok: met / closed.length >= 0.9 },
      { name: 'Thời gian xử lý trung bình sự cố P1', value: mttr.P1 + ' phút', target: '≤ 240 phút', ok: mttr.P1 <= 240 },
      { name: 'Tỷ lệ bản cập nhật phải quay lui', value: vn((100 * failed) / rels.length) + '%', target: '≤ 10%', ok: failed / rels.length <= 0.1 },
      { name: 'Tài khoản nghỉ việc khóa trong 24 giờ', value: vn((100 * ontime) / off.length) + '%', target: '100%', ok: ontime === off.length },
      { name: 'Phiếu sự cố trên 100 cửa hàng (30 ngày)', value: vn((100 * S.incidents.filter((i) => !i.parentId).length) / TOTAL_STORES), target: '≤ 45', ok: S.incidents.filter((i) => !i.parentId).length / TOTAL_STORES <= 0.45 },
    ],
    mttr, weeks, releases: { total: rels.length, failed },
    byDomain: DOMAINS.map((d) => ({ name: d.name, tickets: S.incidents.filter((i) => i.domain === d.id && !i.parentId).length, availability: availability(d.id) })),
  });
});

// ---------- phục vụ giao diện đã build
const dist = path.join(__dirname, '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Demo quản trị HTTT đang chạy: http://localhost:${PORT}`));
