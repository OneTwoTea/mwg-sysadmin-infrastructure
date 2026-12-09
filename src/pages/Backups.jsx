import React from 'react';
import { useApi, Badge, Forbidden } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { api } from '../api.js';
import { fmtDT, mins } from '../util.js';

export default function Backups() {
  const { notify, now } = useCtx();
  const [d, reload, err] = useApi('/backups');
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  const test = async (b) => { notify(`Đang khôi phục thử ${b.name} sang máy chủ dự phòng…`); const r = await api(`/backups/${b.id}/test`, {}); setTimeout(() => { notify(`${r.name}: khôi phục thử đạt, mất ${r.lastTestMinutes} phút`); reload(); }, 1200); };
  return (
    <>
      <h1>Sao lưu và khôi phục</h1>
      <p className="sub">RPO là lượng dữ liệu tối đa chấp nhận mất, RTO là thời gian tối đa để hệ thống chạy lại. Sao lưu chỉ có giá trị khi đã thử khôi phục thành công (quy định: ít nhất 90 ngày một lần).</p>
      <div className="card">
        <table className="small"><thead><tr><th>Cơ sở dữ liệu</th><th>Lịch sao lưu</th><th>Lần sao lưu gần nhất</th><th>RPO</th><th>RTO</th><th>Thử khôi phục gần nhất</th><th>Kết quả</th><th /></tr></thead>
          <tbody>{d.items.map((b) => {
            const stale = now - b.lastTest > 90 * 864e5;
            return (
              <tr key={b.id}><td><b>{b.name}</b><div className="muted">{b.engine} · {b.size}</div></td><td>{b.schedule}</td><td>{fmtDT(b.lastOk)}</td><td>{mins(b.rpo)}</td><td>{mins(b.rto)}</td>
                <td style={stale ? { color: 'var(--red)' } : null}>{fmtDT(b.lastTest)}{stale && <div>Quá 90 ngày</div>}</td>
                <td><Badge>{b.lastTestResult}</Badge><div className="muted">{mins(b.lastTestMinutes)}{b.lastTestMinutes > b.rto ? ' (vượt RTO)' : ''}</div></td>
                <td><button onClick={() => test(b)}>Chạy thử khôi phục</button></td></tr>
            );
          })}</tbody></table>
      </div>
    </>
  );
}
