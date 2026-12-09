import React, { useState } from 'react';
import { useApi, Badge, Forbidden, BarList } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { api } from '../api.js';
import { fmtDT, num } from '../util.js';

export default function Security() {
  const { notify } = useCtx();
  const [action, setAction] = useState('');
  const [d, reload, err] = useApi('/security?action=' + encodeURIComponent(action), [action]);
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  const handle = async (a, status) => { await api(`/security/alerts/${a.id}`, { status }); notify(a.type === 'Tài khoản đã nghỉ việc vẫn đăng nhập' && status === 'Đã xử lý' ? 'Đã xử lý cảnh báo và khóa tài khoản liên quan' : 'Đã cập nhật cảnh báo'); reload(); };
  const open = d.alerts.filter((a) => a.status !== 'Đã xử lý');
  return (
    <>
      <h1>Nhật ký và cảnh báo bảo mật</h1>
      <p className="sub">Mọi thao tác nhạy cảm (sửa giá, hủy đơn, hoàn tiền, đổi quyền) đều được ghi lại theo đúng người, đúng cửa hàng. Quy tắc tự động phát hiện hành vi bất thường.</p>
      <div className="card" style={{ marginBottom: 14 }}>
        <h2>Cảnh báo ({open.length} chưa xử lý)</h2>
        <table className="small"><thead><tr><th>Mã</th><th>Lúc</th><th>Mức</th><th>Loại</th><th>Tài khoản</th><th>Cửa hàng</th><th>Chi tiết</th><th>Trạng thái</th><th /></tr></thead>
          <tbody>{d.alerts.map((a) => (
            <tr key={a.id}><td>{a.id}</td><td>{fmtDT(a.at)}</td><td><Badge>{a.level}</Badge></td><td>{a.type}</td><td>{a.user}</td><td>{a.store}</td><td>{a.detail}</td><td><Badge>{a.status}</Badge></td>
              <td>{a.status !== 'Đã xử lý' && <div className="row">{a.status === 'Mới' && <button onClick={() => handle(a, 'Đang xử lý')}>Nhận</button>}<button className="primary" onClick={() => handle(a, 'Đã xử lý')}>Xong</button></div>}</td></tr>
          ))}</tbody></table>
      </div>
      <div className="grid" style={{ gridTemplateColumns: '300px minmax(0,1fr)' }}>
        <div className="card">
          <h2>Thao tác nhạy cảm 7 ngày</h2>
          <BarList rows={d.counts.map(([label, value]) => ({ label, value }))} fmt={(v) => num(v)} />
        </div>
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <h2 style={{ margin: 0 }}>Nhật ký thao tác</h2>
            <select value={action} onChange={(e) => setAction(e.target.value)}><option value="">Mọi thao tác</option>{d.counts.map(([a]) => <option key={a}>{a}</option>)}</select>
          </div>
          <div className="scroll"><table className="small"><thead><tr><th>Lúc</th><th>Tài khoản</th><th>Cửa hàng</th><th>Thao tác</th><th className="n">Số tiền</th><th>Ghi chú</th></tr></thead>
            <tbody>{d.logs.map((l) => <tr key={l.id}><td>{fmtDT(l.at)}</td><td>{l.user}<div className="muted">{l.userName}</div></td><td>{l.store}</td><td>{l.action}</td><td className="n">{l.amount ? num(l.amount) + ' đ' : ''}</td><td>{l.detail}</td></tr>)}</tbody></table></div>
        </div>
      </div>
    </>
  );
}
