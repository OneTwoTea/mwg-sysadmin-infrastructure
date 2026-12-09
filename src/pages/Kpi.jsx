import React from 'react';
import { useApi, Forbidden, BarList } from '../ui.jsx';
import { mins, num } from '../util.js';

export default function Kpi() {
  const [d, , err] = useApi('/kpi', [], 8000);
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  return (
    <>
      <h1>KPI khối CNTT</h1>
      <p className="sub">Chỉ số đo chính công việc của khối CNTT trong 30 ngày, dùng cho báo cáo vận hành hằng tháng gửi Ban giám đốc.</p>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        {d.kpis.map((k) => (
          <div key={k.name} className="card stat" style={{ borderTop: `4px solid var(--${k.ok ? 'green' : 'red'})` }}>
            <div className="l">{k.name}</div>
            <div className="v">{k.value}</div>
            <div className="h">Mục tiêu {k.target} · <b style={{ color: `var(--${k.ok ? 'green' : 'red'})` }}>{k.ok ? 'Đạt' : 'Chưa đạt'}</b></div>
          </div>
        ))}
      </div>
      <div className="grid g3">
        <div className="card">
          <h2>Thời gian xử lý trung bình theo mức</h2>
          <BarList rows={['P1', 'P2', 'P3', 'P4'].map((p) => ({ label: p, value: d.mttr[p] || 0 }))} fmt={mins} />
        </div>
        <div className="card">
          <h2>Số phiếu và tỷ lệ đúng SLA theo tuần</h2>
          <table className="small"><thead><tr><th>Tuần</th><th className="n">Số phiếu</th><th className="n">Đúng SLA</th></tr></thead>
            <tbody>{d.weeks.map((w) => <tr key={w.label}><td>{w.label}</td><td className="n">{w.tickets}</td><td className="n">{w.slaPct == null ? '—' : num(w.slaPct, 1) + '%'}</td></tr>)}</tbody></table>
          <p className="small muted">Phát hành 30 ngày: {d.releases.total} bản hoàn tất, {d.releases.failed} bản phải quay lui.</p>
        </div>
        <div className="card">
          <h2>Phiếu sự cố và độ sẵn sàng theo mảng</h2>
          <table className="small"><thead><tr><th>Mảng</th><th className="n">Phiếu</th><th className="n">Sẵn sàng</th></tr></thead>
            <tbody>{d.byDomain.map((x) => <tr key={x.name}><td>{x.name}</td><td className="n">{x.tickets}</td><td className="n">{num(x.availability, 2)}%</td></tr>)}</tbody></table>
        </div>
      </div>
    </>
  );
}
