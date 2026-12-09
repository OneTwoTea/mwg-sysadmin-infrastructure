import React, { useEffect, useState, useCallback } from 'react';
import { api } from './api.js';

export function useApi(path, deps = [], interval = 0) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    api(path).then((d) => { setData(d); setError(null); }).catch((e) => setError(e.message));
  }, [path]);
  useEffect(() => {
    load();
    if (!interval) return undefined;
    const t = setInterval(load, interval);
    return () => clearInterval(t);
  }, [load, ...deps]);
  return [data, load, error];
}

export const Stat = ({ label, value, hint, tone }) => (
  <div className="card stat">
    <div className="l">{label}</div>
    <div className="v" style={tone ? { color: `var(--${tone})` } : null}>{value}</div>
    {hint && <div className="h">{hint}</div>}
  </div>
);

const PRI = { P1: 'b-red', P2: 'b-amber', P3: 'b-blue', P4: 'b-gray' };
export const Pri = ({ p }) => <span className={'badge ' + PRI[p]}>{p}</span>;

const ST = { 'Mới': 'b-red', 'Đang xử lý': 'b-amber', 'Chờ phản hồi': 'b-blue', 'Đã xử lý': 'b-green', 'Đã đóng': 'b-gray', 'Đã gộp': 'b-gray', 'Hoàn tất': 'b-green', 'Đang triển khai': 'b-blue', 'Chờ duyệt': 'b-amber', 'Đã quay lui': 'b-red', 'Đạt': 'b-green', 'Chưa đạt': 'b-red', 'Cao': 'b-red', 'Trung bình': 'b-amber', 'Thấp': 'b-gray' };
export const Badge = ({ children }) => <span className={'badge ' + (ST[children] || 'b-gray')}>{children}</span>;

export const Forbidden = ({ msg }) => <div className="card forbidden">{msg || 'Vai hiện tại không được truy cập màn hình này.'}</div>;

export function LineChart({ series, height = 170, color = '#127a74', fmt = (v) => v, labels, refLine, colors }) {
  // series: [{name, points:[{x,y}]}] hoặc mảng số đơn
  const sets = Array.isArray(series[0]) || typeof series[0] === 'number' ? [{ name: '', points: series.map((y, x) => ({ x, y })) }] : series;
  const W = 640, H = height, P = { l: 56, r: 10, t: 10, b: 24 };
  const all = sets.flatMap((s) => s.points);
  const maxY = Math.max(...all.map((p) => p.y), refLine || 0) * 1.08 || 1;
  const n = Math.max(...sets.map((s) => s.points.length));
  const X = (i) => P.l + (i / Math.max(1, n - 1)) * (W - P.l - P.r);
  const Y = (v) => H - P.b - (v / maxY) * (H - P.t - P.b);
  const ticks = [0, 0.5, 1].map((f) => f * maxY);
  const pal = colors || [color, '#2b6cb0', '#b7791f'];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={P.l} x2={W - P.r} y1={Y(t)} y2={Y(t)} stroke="#e8ecf1" />
          <text x={P.l - 6} y={Y(t) + 4} fontSize="10.5" textAnchor="end" fill="#66758a">{fmt(t)}</text>
        </g>
      ))}
      {refLine != null && <line x1={P.l} x2={W - P.r} y1={Y(refLine)} y2={Y(refLine)} stroke="#c0392b" strokeDasharray="4 4" />}
      {sets.map((s, k) => (
        <polyline key={k} fill="none" stroke={pal[k % pal.length]} strokeWidth="2" points={s.points.map((p, i) => `${X(i)},${Y(p.y)}`).join(' ')} />
      ))}
      {labels && labels.map((l, i) => (i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1) && (
        <text key={i} x={X(i)} y={H - 6} fontSize="10.5" textAnchor="middle" fill="#66758a">{l}</text>
      ))}
    </svg>
  );
}

export function Spark({ values, color = '#127a74', h = 34 }) {
  const W = 160, max = Math.max(...values) * 1.1 || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${h - (v / max) * h}`).join(' ');
  return <svg viewBox={`0 0 ${W} ${h}`} style={{ width: '100%', height: h }}><polyline points={pts} fill="none" stroke={color} strokeWidth="2" /></svg>;
}

export function BarList({ rows, fmt = (v) => v, max }) {
  const m = max || Math.max(...rows.map((r) => r.value)) || 1;
  return (
    <div className="grid" style={{ gap: 8 }}>
      {rows.map((r) => (
        <div key={r.label}>
          <div className="row small" style={{ justifyContent: 'space-between' }}><span>{r.label}</span><b>{fmt(r.value)}</b></div>
          <div className="bar"><i style={{ width: `${(100 * r.value) / m}%`, background: r.color }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Toast({ msg, onDone }) {
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(onDone, 3800); return () => clearTimeout(t); }, [msg]);
  return msg ? <div className="toast">{msg}</div> : null;
}
