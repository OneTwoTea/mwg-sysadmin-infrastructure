import React, { useState } from 'react';
import { useApi, Pri, Badge, Stat, Forbidden } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { api } from '../api.js';
import { fmtDT, fmtTime, mins } from '../util.js';

const DONE = ['Đã xử lý', 'Đã đóng', 'Đã gộp'];

function slaInfo(i, now, sla) {
  const lim = sla[i.priority].resolve;
  if (i.resolvedAt) {
    const used = (i.resolvedAt - i.createdAt) / 60000;
    return { text: 'Xong trong ' + mins(used), color: used <= lim ? 'var(--green)' : 'var(--red)' };
  }
  const left = lim - (now - i.createdAt) / 60000;
  return { text: left < 0 ? 'Quá hạn ' + mins(-left) : mins(left), color: left < 0 ? 'var(--red)' : left < lim * 0.25 ? 'var(--amber)' : 'var(--text)' };
}

function StoreForm({ onSent }) {
  const { notify } = useCtx();
  const [f, setF] = useState({ title: 'POS báo lỗi khi thanh toán thẻ', priority: 'P2', detail: '' });
  const send = async () => {
    const r = await api('/incidents', { ...f, domain: f.title.includes('thanh toán') ? 'taichinh' : 'banhang' });
    notify(`Đã gửi phiếu ${r.id}. Helpdesk sẽ phản hồi theo cam kết của mức ${r.priority}.`);
    setF({ ...f, detail: '' }); onSent();
  };
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <h2>Gửi phiếu sự cố cho khối CNTT</h2>
      <div className="row">
        <select value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })}>
          {['POS báo lỗi khi thanh toán thẻ', 'Máy POS treo, chậm', 'Mất kết nối mạng cửa hàng', 'Máy in hóa đơn lỗi', 'Không áp được khuyến mãi', 'Sai tồn kho, IMEI', 'Quên mật khẩu, khóa tài khoản'].map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}>
          <option value="P1">P1 - cả cửa hàng không bán được</option><option value="P2">P2 - ảnh hưởng nhiều khách</option><option value="P3">P3 - ảnh hưởng một quầy</option><option value="P4">P4 - hỏi đáp, yêu cầu</option>
        </select>
        <input style={{ flex: 1, minWidth: 220 }} placeholder="Mô tả ngắn (máy nào, từ lúc nào)" value={f.detail} onChange={(e) => setF({ ...f, detail: e.target.value })} />
        <button className="primary" onClick={send}>Gửi phiếu</button>
      </div>
    </div>
  );
}

function Report({ id }) {
  const [r] = useApi(`/incidents/${id}/report`);
  if (!r) return null;
  return (
    <div style={{ marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
      <h2>Báo cáo sự cố gửi Ban giám đốc</h2>
      <p className="small">Ảnh hưởng: <b>{r.stores}</b> cửa hàng, <b>{r.tickets}</b> phiếu, thời gian gián đoạn <b>{mins(r.durationMin)}</b>{r.incident.resolvedAt ? '' : ' (đang tiếp diễn)'}.</p>
      <ul className="timeline small">{r.timeline.map((t, i) => <li key={i}><b>{fmtDT(t.at)}</b> {t.text}</li>)}</ul>
      <p className="small"><b>Nguyên nhân gốc:</b> {r.rootCause}</p>
      <b className="small">Biện pháp phòng ngừa:</b>
      <ul className="small">{r.actions.map((a) => <li key={a}>{a}</li>)}</ul>
    </div>
  );
}

function Detail({ inc, reload }) {
  const { meta, go, notify, now, role } = useCtx();
  const [showReport, setShowReport] = useState(false);
  const it = role !== 'cht';
  const act = async (path, body, msg) => { await api(path, body); notify(msg); reload(); };
  const s = slaInfo(inc, now, meta.sla);
  return (
    <div className="card panel-detail">
      <div className="row" style={{ justifyContent: 'space-between' }}><b>{inc.id}</b><span className="row"><Pri p={inc.priority} /><Badge>{inc.status}</Badge></span></div>
      <h2 style={{ marginTop: 8 }}>{inc.title}</h2>
      <table className="small"><tbody>
        <tr><td className="muted">Cửa hàng</td><td>{inc.major ? `${inc.children} phiếu đã gộp` : `${inc.store?.name} (${inc.store?.province})`}</td></tr>
        <tr><td className="muted">Tạo lúc</td><td>{fmtDT(inc.createdAt)}</td></tr>
        <tr><td className="muted">Phản hồi đầu</td><td>{inc.firstResponseAt ? fmtDT(inc.firstResponseAt) : 'Chưa phản hồi'} (cam kết {mins(meta.sla[inc.priority].response)})</td></tr>
        <tr><td className="muted">Cam kết xử lý</td><td>{mins(meta.sla[inc.priority].resolve)} · <span className="sla" style={{ color: s.color }}>{s.text}</span></td></tr>
        <tr><td className="muted">Người xử lý</td><td>{it && !DONE.includes(inc.status) ? (
          <select value={inc.assignee || ''} onChange={(e) => act(`/incidents/${inc.id}/assign`, { assignee: e.target.value }, 'Đã giao phiếu')}>
            <option value="">— chưa giao —</option>
            {meta.itStaff.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.team})</option>)}
          </select>) : (meta.itStaff.find((x) => x.id === inc.assignee)?.name || '—')}</td></tr>
      </tbody></table>
      {inc.notes.length > 0 && <ul className="small">{inc.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      {it && !DONE.includes(inc.status) && (
        <div className="row" style={{ marginTop: 8 }}>
          <button onClick={() => act(`/incidents/${inc.id}/status`, { status: 'Chờ phản hồi', note: 'Chờ cửa hàng xác nhận' }, 'Đã chuyển chờ phản hồi')}>Chờ cửa hàng</button>
          <button className="primary" onClick={() => act(`/incidents/${inc.id}/status`, { status: 'Đã xử lý', note: inc.scenario ? 'Đã quay lui POS về 5.11.3, cửa hàng thanh toán lại bình thường' : 'Đã xử lý tại chỗ' }, 'Đã đánh dấu xử lý xong')}>Đánh dấu đã xử lý</button>
        </div>
      )}
      {it && inc.major && inc.scenario && (
        <div className="alertbox" style={{ marginTop: 12 }}>
          Các phiếu bắt đầu ngay sau khi POS 5.12.0 chạy toàn chuỗi lúc 22:00 tối qua. Hướng xử lý nhanh nhất là quay lui bản cập nhật.
          <div className="row" style={{ marginTop: 8 }}>
            <button onClick={() => go('releases')}>Sang màn hình Phát hành</button>
            <button onClick={() => setShowReport(!showReport)}>{showReport ? 'Ẩn báo cáo' : 'Lập báo cáo cho Ban giám đốc'}</button>
          </div>
        </div>
      )}
      {showReport && <Report id={inc.id} />}
    </div>
  );
}

export default function Incidents() {
  const { now, meta, role, notify } = useCtx();
  const [d, reload, err] = useApi('/incidents', [], 6000);
  const [sel, setSel] = useState([]);
  const [cur, setCur] = useState(null);
  const [fp, setFp] = useState('');
  const [showMerged, setShowMerged] = useState(false);
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  const it = role !== 'cht';
  let items = d.items.filter((i) => showMerged || !i.parentId);
  if (fp) items = items.filter((i) => i.priority === fp);
  const open = d.items.filter((i) => !DONE.includes(i.status));
  const over = open.filter((i) => (now - i.createdAt) / 60000 > meta.sla[i.priority].resolve).length;
  const curInc = d.items.find((i) => i.id === cur);
  const payIds = open.filter((i) => i.category === 'Lỗi thanh toán tại POS' && !i.major).map((i) => i.id);
  const merge = async () => {
    const r = await api('/incidents/merge', { ids: sel, title: 'Sự cố lớn: POS không thanh toán được thẻ/VietQR trên nhiều cửa hàng' });
    notify(`Đã gộp ${sel.length} phiếu thành ${r.id} (P1)`); setSel([]); setCur(r.id); reload();
  };
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  return (
    <>
      <h1>{it ? 'Sự cố và yêu cầu hỗ trợ' : 'Phiếu sự cố của cửa hàng'}</h1>
      <p className="sub">{it ? 'Hàng đợi phiếu từ cửa hàng. Mức P1–P4 quyết định thời gian cam kết phản hồi và xử lý (SLA).' : 'Cửa hàng gửi phiếu và theo dõi tiến độ xử lý của khối CNTT.'}</p>
      {!it && <StoreForm onSent={reload} />}
      {it && (
        <div className="grid g4" style={{ marginBottom: 14 }}>
          <Stat label="Phiếu đang mở" value={open.length} />
          <Stat label="P1, P2 đang mở" value={open.filter((i) => i.priority <= 'P2').length} tone="amber" />
          <Stat label="Chưa giao người xử lý" value={open.filter((i) => !i.assignee).length} tone={open.some((i) => !i.assignee) ? 'red' : null} />
          <Stat label="Đã quá hạn SLA" value={over} tone={over ? 'red' : 'green'} />
        </div>
      )}
      <div className="grid" style={{ gridTemplateColumns: curInc ? 'minmax(0,1fr) 400px' : '1fr' }}>
        <div className="card">
          {it && (
            <div className="row" style={{ marginBottom: 10 }}>
              <select value={fp} onChange={(e) => setFp(e.target.value)}><option value="">Mọi mức ưu tiên</option>{['P1', 'P2', 'P3', 'P4'].map((p) => <option key={p}>{p}</option>)}</select>
              <label className="row small"><input type="checkbox" checked={showMerged} onChange={(e) => setShowMerged(e.target.checked)} /> Hiện phiếu đã gộp</label>
              <span style={{ flex: 1 }} />
              {payIds.length > 1 && <button onClick={() => setSel(payIds)}>Chọn {payIds.length} phiếu lỗi thanh toán</button>}
              <button className="danger" disabled={sel.length < 2} onClick={merge}>Gộp {sel.length || ''} phiếu thành sự cố lớn (P1)</button>
            </div>
          )}
          <div className="scroll">
            <table className="small">
              <thead><tr>{it && <th />}<th>Mã</th><th>Mức</th><th>Nội dung</th><th>Cửa hàng</th><th>Tạo lúc</th><th>SLA xử lý</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {items.map((i) => {
                  const s = slaInfo(i, now, meta.sla);
                  return (
                    <tr key={i.id} className={'click ' + (cur === i.id ? 'sel' : '')} onClick={() => setCur(i.id)}>
                      {it && <td onClick={(e) => e.stopPropagation()}>{!DONE.includes(i.status) && !i.major && <input type="checkbox" checked={sel.includes(i.id)} onChange={() => toggle(i.id)} />}</td>}
                      <td>{i.id}</td><td><Pri p={i.priority} /></td>
                      <td>{i.major ? <b>{i.title}</b> : i.title}{i.major ? <div className="muted">{i.children} phiếu con</div> : null}</td>
                      <td>{i.major ? '—' : <>{i.store?.name}<div className="muted">{i.store?.province}</div></>}</td>
                      <td>{fmtTime(i.createdAt)}<div className="muted">{fmtDT(i.createdAt).slice(6)}</div></td>
                      <td className="sla" style={{ color: s.color }}>{s.text}</td>
                      <td><Badge>{i.status}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        {curInc && <Detail inc={curInc} reload={reload} />}
      </div>
    </>
  );
}
