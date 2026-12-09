import React, { useState } from 'react';
import { useApi, Forbidden } from '../ui.jsx';
import { num } from '../util.js';

export default function DataGov() {
  const [d, , err] = useApi('/data');
  const [tab, setTab] = useState('cat');
  if (err) return <Forbidden msg={err} />;
  if (!d) return null;
  return (
    <>
      <h1>Quản trị dữ liệu</h1>
      <p className="sub">Mỗi loại dữ liệu có một bộ phận làm chủ và một hệ thống gốc. Khối CNTT đo chất lượng dữ liệu định kỳ và giữ từ điển chỉ số để mọi báo cáo tính cùng một cách.</p>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        {d.checks.slice(0, 3).concat(d.checks.slice(3)).map((c) => (
          <div key={c.name} className="card stat">
            <div className="l">{c.name}</div>
            <div className="v">{c.unit === '%' ? num(c.value, 2) + '%' : num(c.value) + ' ' + c.unit}</div>
            <div className="h">Mục tiêu {c.target} · {num(c.count)} bản ghi lỗi</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="tabs">{[['cat', 'Danh mục dữ liệu'], ['dict', 'Từ điển chỉ số']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
        {tab === 'cat' && (
          <table className="small"><thead><tr><th>Dữ liệu</th><th>Mảng</th><th>Bộ phận làm chủ</th><th>Hệ thống gốc</th><th className="n">Số bản ghi</th><th style={{ width: 170 }}>Điểm chất lượng</th></tr></thead>
            <tbody>{d.catalog.map((c) => (
              <tr key={c.entity}><td>{c.entity}{c.note && <div className="muted">{c.note}</div>}</td><td>{c.domain}</td><td>{c.owner}</td><td>{c.source}</td><td className="n">{num(c.records)}</td>
                <td><div className="row"><div className="bar" style={{ flex: 1 }}><i style={{ width: `${c.quality}%`, background: c.quality >= 99 ? 'var(--green)' : c.quality >= 97 ? 'var(--amber)' : 'var(--red)' }} /></div><b>{num(c.quality, 1)}</b></div></td></tr>
            ))}</tbody></table>
        )}
        {tab === 'dict' && (
          <table className="small"><thead><tr><th>Chỉ số</th><th>Định nghĩa</th><th>Cách tính</th><th>Nguồn</th><th>Làm chủ</th><th>Tần suất</th></tr></thead>
            <tbody>{d.dictionary.map((x) => <tr key={x.name}><td><b>{x.name}</b></td><td>{x.def}</td><td>{x.formula}</td><td>{x.source}</td><td>{x.owner}</td><td>{x.freq}</td></tr>)}</tbody></table>
        )}
      </div>
    </>
  );
}
