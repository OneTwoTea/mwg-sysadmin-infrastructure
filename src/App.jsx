import React, { useEffect, useState } from 'react';
import { Ctx } from './ctx.js';
import { api, setApiRole } from './api.js';
import { fmtTime, fmtDate } from './util.js';
import { Toast } from './ui.jsx';
import Monitor from './pages/Monitor.jsx';
import Incidents from './pages/Incidents.jsx';
import Releases from './pages/Releases.jsx';
import Accounts from './pages/Accounts.jsx';
import Security from './pages/Security.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DataGov from './pages/DataGov.jsx';
import Backups from './pages/Backups.jsx';
import Kpi from './pages/Kpi.jsx';


const PAGES = [
  { id: 'monitor', no: 1, name: 'Giám sát hệ thống', C: Monitor, group: 'Vận hành' },
  { id: 'incidents', no: 2, name: 'Sự cố và hỗ trợ', C: Incidents, group: 'Vận hành' },
  { id: 'releases', no: 3, name: 'Phát hành và thay đổi', C: Releases, group: 'Vận hành' },
  { id: 'accounts', no: 4, name: 'Tài khoản và phân quyền', C: Accounts, group: 'An toàn thông tin' },
  { id: 'security', no: 5, name: 'Nhật ký và cảnh báo', C: Security, group: 'An toàn thông tin' },
  { id: 'backups', no: 8, name: 'Sao lưu và khôi phục', C: Backups, group: 'An toàn thông tin' },
  { id: 'data', no: 7, name: 'Quản trị dữ liệu', C: DataGov, group: 'Dữ liệu và đánh giá' },
  { id: 'kpi', no: 9, name: 'KPI khối CNTT', C: Kpi, group: 'Dữ liệu và đánh giá' },
  { id: 'dashboard', no: 6, name: 'Dashboard quản lý', C: Dashboard, group: 'Đầu ra cho quản lý' },
];

export const ROLES = [
  { id: 'cio', name: 'Giám đốc CNTT', pages: ['monitor', 'incidents', 'releases', 'accounts', 'security', 'backups', 'data', 'kpi', 'dashboard'] },
  { id: 'ops', name: 'Kỹ sư vận hành / helpdesk', pages: ['monitor', 'incidents', 'releases', 'backups'] },
  { id: 'sec', name: 'Quản trị bảo mật', pages: ['accounts', 'security', 'backups', 'data', 'monitor'] },
  { id: 'biz', name: 'Giám đốc chuỗi / quản lý vùng', pages: ['dashboard'] },
  { id: 'cht', name: 'Cửa hàng trưởng', pages: ['incidents', 'accounts', 'dashboard'] },
];

export default function App() {
  const [role, setRole] = useState('cio');
  const [page, setPage] = useState('monitor');
  const [meta, setMeta] = useState(null);
  const [offset, setOffset] = useState(0);
  const [tick, setTick] = useState(Date.now());
  const [toast, setToast] = useState('');
  const [ver, setVer] = useState(0);

  const loadMeta = () => api('/meta').then((m) => { setMeta(m); setOffset(m.now - Date.now()); });
  useEffect(() => { loadMeta(); const t = setInterval(() => setTick(Date.now()), 1000); return () => clearInterval(t); }, []);

  const r = ROLES.find((x) => x.id === role);
  const changeRole = (id) => {
    setApiRole(id); setRole(id);
    const pages = ROLES.find((x) => x.id === id).pages;
    if (!pages.includes(page)) setPage(pages[0]);
    setVer((v) => v + 1);
  };
  const reset = async () => {
    if (!confirm('Đặt lại toàn bộ dữ liệu demo về 08:12 sáng ngày mở bán?')) return;
    await api('/reset', {}); await loadMeta(); setVer((v) => v + 1); setToast('Đã đặt lại dữ liệu demo');
  };
  if (!meta) return <div className="content">Đang tải dữ liệu giả lập…</div>;
  const now = tick + offset;
  const Page = PAGES.find((p) => p.id === page).C;
  const visible = PAGES.filter((p) => r.pages.includes(p.id));
  const groups = [...new Set(visible.map((p) => p.group))];

  return (
    <Ctx.Provider value={{ meta, now, role, notify: setToast, go: setPage, refreshKey: ver }}>
      <div className="layout">
        <aside className="side">
          <div className="brand"><b>Cổng quản trị HTTT</b><span>Chuỗi Thế Giới Di Động – bản demo</span></div>
          <nav className="nav">
            {groups.map((g) => (
              <div key={g}>
                <div className="group">{g}</div>
                {visible.filter((p) => p.group === g).map((p) => (
                  <a key={p.id} className={page === p.id ? 'on' : ''} onClick={() => setPage(p.id)}><span className="no">{p.no}</span>{p.name}</a>
                ))}
              </div>
            ))}
          </nav>
        </aside>
        <div className="main">
          <div className="banner">Demo đồ án môn Quản trị HTTT, dữ liệu giả lập, không phải hệ thống của Thế Giới Di Động.</div>
          <div className="top">
            <span className="clock">Thời gian giả lập: <b>{fmtTime(now)}:{String(new Date(now).getSeconds()).padStart(2, '0')}</b> {fmtDate(now)} (ngày mở bán iPhone thế hệ mới)</span>
            <span className="grow" />
            <label className="row small">Vai người dùng
              <select value={role} onChange={(e) => changeRole(e.target.value)}>
                {ROLES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
            <button onClick={async () => { await api('/advance', { minutes: 5 }); await loadMeta(); setVer((v) => v + 1); }} title="Cho đồng hồ giả lập chạy nhanh thêm 5 phút">Tua +5 phút</button>
            <button onClick={reset} title="Đặt lại kịch bản">Đặt lại demo</button>
          </div>
          <div className="content"><Page key={page + ver} /></div>
        </div>
      </div>
      <Toast msg={toast} onDone={() => setToast('')} />
    </Ctx.Provider>
  );
}
