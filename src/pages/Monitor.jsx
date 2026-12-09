import React from 'react';
import { useApi, Stat, Spark, LineChart, Forbidden } from '../ui.jsx';
import { useCtx } from '../ctx.js';
import { num, fmtTime } from '../util.js';

const ST = { xanh: ['b-green', 'Bình thường', '#1f8a4c'], vang: ['b-amber', 'Cảnh báo', '#b7791f'], do: ['b-red', 'Sự cố', '#c0392b'] };

function tileColor(p) {
  if (p.paymentIssue >= 3) return '#e8a49b';
  if (p.paymentIssue > 0) return '#f6cfc9';
  if (p.offline > 0) return '#f7e2b5';
  return '#d5ece1';
}

export default function Monitor() {
  const { go, meta } = useCtx();
  const [d, , err] = useApi('/monitor', [], 5000);
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  const red = d.domains.filter((x) => x.status === 'do');
  const core = d.domains.filter((x) => x.id === 'banhang' || x.id === 'taichinh');
  const avail = core.reduce((a, x) => a + x.availability, 0) / core.length;
  return (
    <>
      <h1>Giám sát hệ thống</h1>
      <p className="sub">Trạng thái 7 mảng hệ thống phục vụ {num(meta.totalStores)} cửa hàng, cập nhật mỗi 5 giây.</p>
      {red.length > 0 ? (
        <div className="alertbox red row" style={{ justifyContent: 'space-between' }}>
          <span><b>Đang có sự cố:</b> {red.map((x) => x.name).join(', ')}. {red[0].note}. Có {d.paymentIssueStores} cửa hàng đang báo lỗi.</span>
          <button className="danger" onClick={() => go('incidents')}>Mở hàng đợi sự cố</button>
        </div>
      ) : (
        <div className="alertbox green">Không có mảng nào ở trạng thái đỏ.</div>
      )}
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Cửa hàng đang kết nối" value={`${num(meta.totalStores - d.offline)} / ${num(meta.totalStores)}`} />
        <Stat label="Cửa hàng mất kết nối mạng" value={d.offline} tone={d.offline ? 'amber' : null} hint="Đang bán ở chế độ ngoại tuyến" />
        <Stat label="Cửa hàng báo lỗi thanh toán" value={d.paymentIssueStores} tone={d.paymentIssueStores ? 'red' : 'green'} />
        <Stat label="Độ sẵn sàng bán hàng + thanh toán (tháng)" value={num(avail, 2) + '%'} hint="Mục tiêu ≥ 99,90%" tone={avail >= 99.9 ? 'green' : 'red'} />
      </div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        {d.domains.map((x) => (
          <div key={x.id} className={'card domain ' + x.status}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b>{x.name}</b><span className={'badge ' + ST[x.status][0]}>{ST[x.status][1]}</span>
            </div>
            <div className="small muted" style={{ margin: '4px 0 6px' }}>{x.systems}</div>
            <Spark values={x.series.map((p) => p.v)} color={ST[x.status][2]} />
            <div className="row small" style={{ justifyContent: 'space-between' }}>
              <span>Phản hồi <b>{num(x.latency)} ms</b></span><span>Lỗi <b>{num(x.errorRate, 1)}%</b></span><span>Sẵn sàng <b>{num(x.availability, 2)}%</b></span>
            </div>
            <div className="small" style={{ marginTop: 6 }}>{x.note}</div>
          </div>
        ))}
      </div>
      <div className="grid" style={{ gridTemplateColumns: '470px 1fr' }}>
        <div className="card">
          <h2>Bản đồ cửa hàng theo 34 tỉnh, thành</h2>
          <div className="tilemap">
            {d.provinces.map((p) => (
              <div key={p.name} className="tile" style={{ gridColumn: p.x + 1, gridRow: p.y + 1, background: tileColor(p) }} title={`${p.name}: ${p.stores} cửa hàng, ${p.offline} mất kết nối, ${p.paymentIssue} lỗi thanh toán`}>
                <b>{p.name.replace('TP. Hồ Chí Minh', 'TP.HCM')}</b>{p.stores} CH{p.paymentIssue ? ` · ${p.paymentIssue} lỗi TT` : ''}{p.offline ? ` · ${p.offline} mất mạng` : ''}
              </div>
            ))}
          </div>
          <div className="row small muted" style={{ marginTop: 10 }}>
            <span><span className="dot" style={{ background: '#d5ece1' }} /> Bình thường</span>
            <span><span className="dot" style={{ background: '#f7e2b5' }} /> Có cửa hàng mất mạng</span>
            <span><span className="dot" style={{ background: '#e8a49b' }} /> Có cửa hàng lỗi thanh toán</span>
          </div>
        </div>
        <div className="grid">
          <div className="card">
            <h2>Thời gian phản hồi 2 giờ gần nhất (ms)</h2>
            <LineChart series={core.map((x) => ({ name: x.name, points: x.series.map((p) => ({ y: p.v })) }))} labels={core[0].series.map((p) => fmtTime(p.t))} fmt={(v) => num(v)} colors={['#127a74', '#c0392b']} />
            <div className="row small"><span style={{ color: '#127a74' }}>━ Bán hàng đa kênh</span><span style={{ color: '#c0392b' }}>━ Tài chính, trả góp, kế toán</span></div>
          </div>
          <div className="card">
            <h2>Sự kiện gần đây</h2>
            <ul className="timeline">{d.events.map((e, i) => <li key={i}><b>{fmtTime(e.at)}</b> {e.text}</li>)}</ul>
          </div>
        </div>
      </div>
    </>
  );
}
