import React, { useState } from 'react';
import { useApi, Stat, Badge, Forbidden } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { api } from '../api.js';
import { fmtDT, fmtDate, num } from '../util.js';

const roleName = (meta, id) => meta.staffRoles.find((r) => r.id === id)?.name || id;

function StoreView({ d, reload }) {
  const { meta, notify } = useCtx();
  const [f, setF] = useState({ empName: '', role: 'NVBH', startDate: '2026-10-19' });
  const send = async () => {
    if (!f.empName.trim()) return notify('Nhập họ tên nhân viên mới');
    await api('/accounts/request', f); notify('Đã gửi yêu cầu cấp tài khoản'); setF({ ...f, empName: '' }); reload();
  };
  return (
    <>
      <h1>Tài khoản nhân viên cửa hàng</h1>
      <p className="sub">Cửa hàng trưởng gửi yêu cầu cấp tài khoản cho nhân viên mới; khối CNTT duyệt và cấp đúng vai.</p>
      <div className="card" style={{ marginBottom: 14 }}>
        <h2>Yêu cầu cấp tài khoản</h2>
        <div className="row">
          <input placeholder="Họ tên nhân viên mới" value={f.empName} onChange={(e) => setF({ ...f, empName: e.target.value })} />
          <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{meta.staffRoles.filter((r) => !['CHT', 'QLV'].includes(r.id)).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
          <label className="row small">Ngày bắt đầu <input type="date" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} /></label>
          <button className="primary" onClick={send}>Gửi yêu cầu</button>
        </div>
      </div>
      <div className="grid g2">
        <div className="card"><h2>Yêu cầu đã gửi</h2>
          <table className="small"><thead><tr><th>Mã</th><th>Nhân viên</th><th>Vai</th><th>Trạng thái</th></tr></thead>
            <tbody>{d.requests.map((o) => <tr key={o.id}><td>{o.id}</td><td>{o.empName}</td><td>{roleName(meta, o.role)}</td><td>{o.status === 'done' ? <span className="badge b-green">Đã cấp {o.username}</span> : <span className="badge b-amber">Chờ CNTT duyệt</span>}</td></tr>)}
              {!d.requests.length && <tr><td colSpan="4" className="muted">Chưa có yêu cầu</td></tr>}</tbody></table>
        </div>
        <div className="card"><h2>Nhân viên của cửa hàng</h2>
          <table className="small"><thead><tr><th>Tài khoản</th><th>Họ tên</th><th>Vai</th><th>Trạng thái</th></tr></thead>
            <tbody>{d.staff.map((e) => <tr key={e.id}><td>{e.username}</td><td>{e.name}</td><td>{roleName(meta, e.role)}</td><td>{e.status === 'active' ? <span className="badge b-green">Đang làm</span> : <span className="badge b-gray">Đã nghỉ</span>}</td></tr>)}</tbody></table>
        </div>
      </div>
    </>
  );
}

export default function Accounts() {
  const { meta, role, notify } = useCtx();
  const [d, reload, err] = useApi('/accounts');
  const [tab, setTab] = useState('on');
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  if (role === 'cht') return <StoreView d={d} reload={reload} />;
  const s = d.summary;
  const approve = async (o) => { await api(`/accounts/onboarding/${o.id}/approve`, {}); notify(`Đã cấp tài khoản cho ${o.empName}`); reload(); };
  const lock = async (e) => { await api(`/accounts/${e.id}/lock`, {}); notify(`Đã khóa ${e.username}`); reload(); };
  return (
    <>
      <h1>Tài khoản và phân quyền</h1>
      <p className="sub">Vòng đời tài khoản gắn với hồ sơ nhân sự: vào làm thì cấp, đổi vị trí thì đổi quyền, nghỉ việc thì khóa trong 24 giờ.</p>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Tài khoản đang hoạt động" value={num(s.active)} hint={`Tổng ${num(s.total)} tài khoản`} />
        <Stat label="Chờ cấp cho nhân viên mới" value={s.pending} tone="amber" />
        <Stat label="Nghỉ việc nhưng chưa khóa" value={s.toLock} tone={s.toLock ? 'red' : 'green'} />
        <Stat label="Khóa đúng hạn 24 giờ (30 ngày)" value={num(s.lockedOnTimePct, 1) + '%'} hint={`${s.offboard30} người nghỉ việc`} tone={s.lockedOnTimePct >= 100 ? 'green' : 'red'} />
      </div>
      <div className="card">
        <div className="tabs">
          {[['on', `Hàng chờ cấp (${s.pending})`], ['off', `Cần khóa (${s.toLock})`], ['mx', 'Ma trận vai × quyền'], ['rv', 'Đợt rà quyền quý IV']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        {tab === 'on' && (
          <div className="scroll"><table className="small"><thead><tr><th>Mã</th><th>Nhân viên mới</th><th>Vai</th><th>Cửa hàng</th><th>Ngày bắt đầu</th><th>Người yêu cầu</th><th /></tr></thead>
            <tbody>{d.onboarding.map((o) => <tr key={o.id}><td>{o.id}</td><td>{o.empName}</td><td>{roleName(meta, o.role)}</td><td>{o.store}</td><td>{fmtDate(o.startDate)}</td><td>{o.requestedBy}</td>
              <td>{o.status === 'pending' ? <button className="primary" onClick={() => approve(o)}>Cấp tài khoản</button> : <span className="badge b-green">Đã cấp {o.username}</span>}</td></tr>)}</tbody></table></div>
        )}
        {tab === 'off' && (
          <>
            <p className="small muted">Danh sách lấy tự động từ sự kiện "nghỉ việc" của hệ thống nhân sự. Quy định: khóa trong 24 giờ.</p>
            <table className="small"><thead><tr><th>Tài khoản</th><th>Họ tên</th><th>Vai</th><th>Cửa hàng</th><th>Nghỉ việc lúc</th><th className="n">Đã quá</th><th /></tr></thead>
              <tbody>{d.toLock.map((e) => <tr key={e.id}><td>{e.username}</td><td>{e.name}</td><td>{roleName(meta, e.role)}</td><td>{e.store}</td><td>{fmtDT(e.leftAt)}</td><td className="n" style={{ color: e.overdueH > 24 ? 'var(--red)' : null }}>{e.overdueH} giờ</td><td><button className="danger" onClick={() => lock(e)}>Khóa ngay</button></td></tr>)}
                {!d.toLock.length && <tr><td colSpan="7" className="muted">Không còn tài khoản nào cần khóa.</td></tr>}</tbody></table>
          </>
        )}
        {tab === 'mx' && (
          <div className="scroll">
            <table className="small matrix"><thead><tr><th>Quyền</th>{d.matrix.roles.map((r) => <th key={r.id} style={{ textAlign: 'center' }}>{r.name}</th>)}</tr></thead>
              <tbody>{d.matrix.permissions.map((p, i) => <tr key={p}><td>{p}</td>{d.matrix.roles.map((r) => { const v = d.matrix.values[r.id][i]; return <td key={r.id}>{v === 'F' ? <span className="badge b-green">Có</span> : v === 'S' ? <span className="badge b-amber">Có điều kiện</span> : <span className="muted">—</span>}</td>; })}</tr>)}</tbody></table>
            <p className="small muted">"Có điều kiện": chỉ trong phạm vi cửa hàng/vùng được giao, hoặc dưới ngưỡng tiền, trên ngưỡng phải có người duyệt.</p>
          </div>
        )}
        {tab === 'rv' && (
          <>
            <p className="small muted">Mỗi quý, cửa hàng trưởng và quản lý vùng xác nhận lại quyền của nhân viên mình phụ trách; quyền không còn cần thì thu hồi.</p>
            <table className="small"><thead><tr><th>Vùng</th><th className="n">Tài khoản cần rà</th><th className="n">Đã xác nhận</th><th style={{ width: 200 }}>Tiến độ</th><th className="n">Quyền thu hồi</th></tr></thead>
              <tbody>{d.reviews.map((r) => <tr key={r.region}><td>{r.name}</td><td className="n">{num(r.total)}</td><td className="n">{num(r.confirmed)}</td><td><div className="bar"><i style={{ width: `${(100 * r.confirmed) / r.total}%` }} /></div></td><td className="n">{r.revoked}</td></tr>)}</tbody></table>
          </>
        )}
      </div>
    </>
  );
}
