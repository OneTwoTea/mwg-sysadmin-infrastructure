import React, { useState } from 'react';
import { useApi, Stat, LineChart, BarList } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { ty, trieu, num, fmtDM } from '../util.js';

const LEVELS = [['hq', 'Trụ sở (toàn chuỗi)'], ['region', 'Vùng'], ['store', 'Cửa hàng']];

export default function Dashboard() {
  const { meta, role } = useCtx();
  const [level, setLevel] = useState(role === 'cht' ? 'store' : 'hq');
  const [region, setRegion] = useState('V6');
  const [store, setStore] = useState(meta.demoStoreId);
  const id = level === 'region' ? region : level === 'store' ? store : '';
  const [d] = useApi(`/dashboard?level=${level}&id=${id}`, [level, id]);
  if (!d) return null;
  const t = d.total;
  const days = d.trend.length;
  return (
    <>
      <h1>Dashboard quản lý – {d.title}</h1>
      <p className="sub">Đầu ra của hệ thống cho các cấp quản lý. Mỗi cấp thấy số liệu ở mức chi tiết khác nhau, trả lời câu hỏi quản trị của cấp đó (số liệu giả lập 30 ngày).</p>
      {role !== 'cht' && (
        <div className="row card" style={{ marginBottom: 14 }}>
          <b>Cấp xem:</b>
          {LEVELS.map(([k, l]) => <button key={k} className={level === k ? 'primary' : ''} onClick={() => setLevel(k)}>{l}</button>)}
          {level === 'region' && <select value={region} onChange={(e) => setRegion(e.target.value)}>{meta.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>}
          {level === 'store' && <select value={store} onChange={(e) => setStore(e.target.value)}>{meta.stores.filter((s) => s.region === region || s.id === store).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}
        </div>
      )}
      <div className="card" style={{ marginBottom: 14 }}>
        <b>Câu hỏi quản trị của cấp này:</b>
        <ul className="small" style={{ margin: '6px 0 0' }}>{d.questions.map((q) => <li key={q}>{q}</li>)}</ul>
      </div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label={`Doanh thu ${days} ngày`} value={ty(t.revenue)} hint={level === 'store' ? `Trung bình vùng: ${ty(d.regionAvg)}/cửa hàng` : `${num(d.stores)} cửa hàng · ${ty(t.revenue / days)}/ngày`} />
        <Stat label="Số đơn hàng" value={num(t.orders)} hint={`Giá trị TB đơn ${trieu(t.aov)}`} />
        <Stat label="Tỷ lệ doanh thu trả góp" value={num(t.installmentPct, 1) + '%'} hint="Số liệu giả lập" />
        <Stat label="Tỷ lệ đơn online" value={num(t.onlinePct, 1) + '%'} hint={`Phiếu sự cố đang mở: ${d.openIncidents}`} />
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>Doanh thu theo ngày (tỷ đồng)</h2>
          <LineChart series={[{ points: d.trend.map((x) => ({ y: x.revenue / 1e9 })) }]} labels={d.trend.map((x) => fmtDM(x.date))} fmt={(v) => num(v, level === 'store' ? 2 : 0)} />
        </div>
        <div className="card">
          {level === 'hq' && <><h2>Doanh thu trên mỗi cửa hàng/ngày theo vùng</h2><BarList rows={d.rows.map((r) => ({ label: `${r.name} (${r.stores} CH)`, value: r.perStoreDay }))} fmt={trieu} /></>}
          {level === 'region' && (
            <><h2>Cửa hàng trong vùng ({d.rows.length})</h2>
              <div className="scroll" style={{ maxHeight: 300 }}><table className="small"><thead><tr><th>Cửa hàng</th><th className="n">Doanh thu 30 ngày</th><th className="n">Đơn</th><th className="n">Trả góp</th></tr></thead>
                <tbody>{d.rows.map((r, i) => <tr key={r.id} style={i >= d.rows.length - 5 ? { color: 'var(--red)' } : null}><td>{r.name}</td><td className="n">{ty(r.revenue)}</td><td className="n">{num(r.orders)}</td><td className="n">{num(r.installmentPct, 1)}%</td></tr>)}</tbody></table></div>
              <p className="small muted">5 dòng đỏ cuối bảng: cửa hàng thấp nhất vùng, quản lý vùng cần xem lại.</p></>
          )}
          {level === 'store' && <><h2>Doanh số theo nhân viên ({days} ngày)</h2><BarList rows={d.rows.map((r) => ({ label: `${r.name} – ${r.role}`, value: r.revenue }))} fmt={ty} /></>}
        </div>
      </div>
    </>
  );
}
