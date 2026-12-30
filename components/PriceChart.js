"use client";
import { useEffect, useRef, useState } from "react";
import { niceDate, num, rs, toTime, rateOn } from "@/lib/rates";
import { useInView } from "./hooks";

const X0 = toTime("2020-01-01");
const EVENTS = [
  { from: "2021-06-01", to: "2023-12-31", text: "2021 se 23, jhatka", short: "2021-23 jhatka" },
  { from: "2024-07-01", text: "Jul 2024, excise", short: "Excise" },
  { from: "2026-03-01", to: "2026-12-31", text: "2026, phir mehnga", short: "2026" },
];

const niceStep = (max) => {
  const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw);
};

export default function PriceChart({ m, a, b }) {
  const [ref, seen] = useInView();
  const [w, setW] = useState(900);
  const [hover, setHover] = useState(null);
  const box = useRef(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const small = w < 560;
  const H = small ? 290 : 380, L = small ? 42 : 54, R = 14, T = 34, B = 30;
  const lastYear = new Date(toTime(m.points.at(-1).date)).getUTCFullYear();
  const X1 = toTime(`${lastYear + 1}-01-01`);
  const step = niceStep(Math.max(...m.points.map((p) => p.high ?? p.value)) * 1.04);
  const top = Math.ceil((Math.max(...m.points.map((p) => p.high ?? p.value)) * 1.04) / step) * step;
  const x = (t) => L + ((t - X0) / (X1 - X0)) * (w - L - R);
  const y = (v) => T + (1 - v / top) * (H - T - B);
  const pts = m.points.map((p) => [x(toTime(p.date)), y(p.value), p]);
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join("");
  const area = `${line}L${pts.at(-1)[0].toFixed(1)} ${y(0)}L${pts[0][0].toFixed(1)} ${y(0)}Z`;
  const years = []; for (let i = 2020; i <= lastYear; i++) years.push(i);

  const pick = (e) => {
    const r = box.current.getBoundingClientRect(), mx = e.clientX - r.left;
    setHover(pts.reduce((best, p) => (Math.abs(p[0] - mx) < Math.abs(best[0] - mx) ? p : best)));
  };
  const mark = (date, name) => {
    const v = rateOn(m, date);
    if (!v) return null;
    const mx = Math.min(x(toTime(date)), w - R), my = y(v.value);
    return (
      <g key={name} className="mark">
        <line x1={mx} x2={mx} y1={my} y2={y(0)} />
        <circle cx={mx} cy={my} r="11" /><text x={mx} y={my + 4.5}>{name}</text>
      </g>
    );
  };

  return (
    <div className="chart" ref={ref}>
      <div ref={box} className="chart-box" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setHover(null)}>
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img"
          aria-label={`${m.name} ka rate 2020 se ${lastYear} tak. Pehla record ${rs(m.points[0].value)}, naya ${rs(m.points.at(-1).value)}.`}>
          {EVENTS.map((ev) => {
            const ex = x(toTime(ev.from)), e2 = ev.to ? Math.min(x(toTime(ev.to)), w - R) : ex;
            return (
              <g key={ev.text} className="event">
                {ev.to ? <rect x={ex} y={T} width={e2 - ex} height={H - T - B} /> : <line x1={ex} x2={ex} y1={T} y2={y(0)} />}
                <text x={ev.to ? (ex + e2) / 2 : ex} y={T - 12} textAnchor="middle">{small ? ev.short : ev.text}</text>
              </g>
            );
          })}
          {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((v) => (
            <g key={v} className="grid"><line x1={L} x2={w - R} y1={y(v)} y2={y(v)} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{num(v)}</text></g>
          ))}
          {years.map((yr) => (
            <text key={yr} className="year" x={(x(toTime(`${yr}-01-01`)) + x(toTime(`${yr + 1}-01-01`))) / 2} y={H - 8} textAnchor="middle">{small ? `'${String(yr).slice(2)}` : yr}</text>
          ))}
          <g key={m.id} className="series" data-seen={seen}>
            <path className="area" d={area} />
            <path className="line" d={line} pathLength="1" />
            {pts.map(([px, py, p]) => <circle key={p.date} cx={px} cy={py} r={small ? 3 : 4} />)}
          </g>
          {mark(a, "A")}{mark(b, "B")}
          {hover && <g className="cross"><line x1={hover[0]} x2={hover[0]} y1={T} y2={y(0)} /><circle cx={hover[0]} cy={hover[1]} r="6" /></g>}
        </svg>
        {hover && (
          <div className="tip" style={{ left: Math.min(Math.max(hover[0], 95), w - 95), top: Math.max(hover[1] - 14, 78) }}>
            <b>{rs(hover[2].value)}</b><span>{niceDate(hover[2].date)}</span><span>{hover[2].source}</span>
          </div>
        )}
      </div>
    </div>
  );
}
