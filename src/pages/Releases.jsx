import React from 'react';
import { useApi, Badge, Forbidden, Stat } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { api } from '../api.js';
import { fmtDT, num } from '../util.js';

export default function Releases() {
  const { role, notify } = useCtx();
  const [d, reload, err] = useApi('/releases');
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  const done = d.items.filter((r) => ['Hoàn tất', 'Đã quay lui'].includes(r.status));
  const failed = done.filter((r) => r.status === 'Đã quay lui').length;
  const act = async (r, kind) => {
    if (kind === 'rollback' && !confirm(`Quay lui ${r.system} ${r.version} về ${r.previous} trên toàn chuỗi?`)) return;
    if (kind === 'approve' && !confirm(d.freeze.active ? 'Đang trong lịch đóng băng thay đổi, bản này không phải sửa lỗi khẩn cấp. Vẫn duyệt?' : `Duyệt ${r.system} ${r.version} và bắt đầu đợt 1 (5 cửa hàng)?`)) return;
    try { await api(`/releases/${r.id}/${kind}`, {}); notify(kind === 'rollback' ? `Đã quay lui ${r.system} về ${r.previous}. Theo dõi màn hình Giám sát.` : kind === 'approve' ? 'Đã duyệt, bắt đầu đợt 1' : 'Đã chuyển sang đợt tiếp theo'); reload(); }
    catch (e) { notify(e.message); }
  };
  return (
    <>
      <h1>Phát hành và quản lý thay đổi</h1>
      <p className="sub">Mỗi bản cập nhật đi qua 3 đợt: 5 cửa hàng thí điểm → 50 cửa hàng → toàn chuỗi. Bản nào lỗi thì quay lui về phiên bản trước.</p>
      <div className={'alertbox' + (d.freeze.active ? '' : ' red')}>{d.freeze.text}</div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Bản phát hành 30 ngày" value={d.items.length} />
        <Stat label="Hoàn tất" value={done.length - failed} tone="green" />
        <Stat label="Phải quay lui" value={failed} tone={failed ? 'red' : null} hint={`Tỷ lệ ${num((100 * failed) / done.length, 1)}%`} />
        <Stat label="Chờ duyệt" value={d.items.filter((r) => r.status === 'Chờ duyệt').length} tone="amber" />
      </div>
      <div className="grid">
        {d.items.map((r) => {
          const live = r.id === 'REL-2628' && r.status === 'Hoàn tất';
          return (
            <div key={r.id} className="card" style={live ? { borderColor: 'var(--red)' } : null}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div><b>{r.system} {r.version}</b> <span className="muted small">({r.id}, trước đó {r.previous})</span><div className="small">{r.note}</div></div>
                <div className="row">
                  <Badge>{r.status}</Badge>
                  {r.status === 'Chờ duyệt' && role === 'cio' && <button className="primary" onClick={() => act(r, 'approve')}>Duyệt phát hành</button>}
                  {r.status === 'Đang triển khai' && <button onClick={() => act(r, 'promote')}>Chuyển đợt tiếp</button>}
                  {['Hoàn tất', 'Đang triển khai'].includes(r.status) && (role === 'cio' || role === 'ops') && <button className="danger" onClick={() => act(r, 'rollback')}>Quay lui về {r.previous}</button>}
                </div>
              </div>
              {live && <div className="alertbox red small" style={{ margin: '8px 0 0' }}>Bản này chạy toàn chuỗi lúc 22:00 tối qua. Từ 08:01 sáng nay nhiều cửa hàng báo không thanh toán được.</div>}
              <div className="stages" style={{ marginTop: 10 }}>
                {r.stages.map((s, i) => {
                  const reached = i < r.currentStage;
                  const cls = r.status === 'Đã quay lui' && reached ? 'rb' : reached ? 'done' : i === r.currentStage && r.status === 'Đang triển khai' ? 'cur' : '';
                  return <div key={i} className={'stage ' + cls}><b>{s.name}</b> · {num(s.stores)} cửa hàng<br />{s.at ? fmtDT(s.at) : 'Chưa chạy'}</div>;
                })}
              </div>
              <div className="small muted" style={{ marginTop: 6 }}>
                Phụ trách: {r.owner} · Người duyệt: {r.approver || 'chưa duyệt'}{r.rolledBackAt ? ` · Quay lui lúc ${fmtDT(r.rolledBackAt)} bởi ${r.rolledBackBy}` : ''}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
