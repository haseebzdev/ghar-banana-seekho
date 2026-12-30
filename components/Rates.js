"use client";
import { useState } from "react";
import PriceChart from "./PriceChart";
import { lastUpdated, materials, niceDate, num, rateOn, rs } from "@/lib/rates";

const PRESETS = [
  ["2020 se ab tak", "2020-07-23", lastUpdated],
  ["Excise se pehle aur baad", "2024-06-27", "2024-07-04"],
  ["Pichle saal se ab", "2025-12-11", lastUpdated],
];

export default function Rates() {
  const [id, setId] = useState("cement");
  const [a, setA] = useState(PRESETS[0][1]);
  const [b, setB] = useState(PRESETS[0][2]);
  const m = materials.find((x) => x.id === id);
  const inRange = (d) => d >= "2020-01-01" && d <= "2099-12-31";
  const ok = inRange(a) && inRange(b);

  return (
    <section className="sec rates" id="rates">
      <div className="wrap">
        <h2>Aaj ka rate, aur 2020 se poora record</h2>
        <p className="lead">Aakhri update {niceDate(lastUpdated)}. Cheez chunein, neeche us ka graph khulega.</p>

        <div className="mats" role="group" aria-label="Material chunein">
          {materials.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>
              <span>{x.name}</span>
              <b>{num(x.marketLow)} <i>se</i> {num(x.marketHigh)}</b>
              <small>Rs fi {x.unit}</small>
            </button>
          ))}
        </div>

        <PriceChart m={m} a={ok ? a : ""} b={ok ? b : ""} />
        <p className="hint">{m.note} Taza record {rs(m.points.at(-1).value)}, {niceDate(m.points.at(-1).date)}. Graph ke har nuqte ka source neeche table mein hai.</p>

        <div className="compare">
          <div>
            <h3>Do tareekhon ka muqabla</h3>
            <div className="dates">
              <label><span><em>A</em> Pehli tareekh</span><input type="date" min="2020-01-01" value={a} onChange={(e) => setA(e.target.value)} /></label>
              <label><span><em>B</em> Doosri tareekh</span><input type="date" min="2020-01-01" value={b} onChange={(e) => setB(e.target.value)} /></label>
            </div>
            <div className="chips">
              {PRESETS.map(([t, x, y]) => <button key={t} type="button" aria-pressed={a === x && b === y} onClick={() => { setA(x); setB(y); }}>{t}</button>)}
            </div>
          </div>
          {ok ? (
            <table>
              <thead><tr><th scope="col">Cheez</th><th scope="col">{niceDate(a)}</th><th scope="col">{niceDate(b)}</th><th scope="col">Farq</th></tr></thead>
              <tbody>
                {materials.map((x) => {
                  const p = rateOn(x, a), q = rateOn(x, b);
                  const d = p && q ? Math.round((q.value / p.value - 1) * 100) : null;
                  return (
                    <tr key={x.id} data-on={x.id === id}>
                      <th scope="row">{x.name}</th><Cell v={p} /><Cell v={q} />
                      <td className="diff">{d === null ? "" : d > 0 ? `${d}% izafa` : d < 0 ? `${-d}% kami` : "Barabar"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : <p className="err" role="alert">2020 ya us ke baad ki dono tareekhein chunein.</p>}
          <p className="hint">Jis din ka likha hua record nahi, wahan do qareebi records ke darmiyan ka andaza dikhaya jata hai. Records alag shehron aur sources ke hain, is liye percent ko andaza samjhein.</p>
        </div>

        <details className="records">
          <summary>{m.name} ke tamam records aur sources</summary>
          <div className="scroll">
            <table>
              <thead><tr><th scope="col">Tareekh</th><th scope="col">Rate</th><th scope="col">Range</th><th scope="col">Source</th></tr></thead>
              <tbody>
                {[...m.points].reverse().map((p) => (
                  <tr key={p.date}><td>{niceDate(p.date)}</td><td>{rs(p.value)}</td><td>{p.low ? `${num(p.low)} se ${num(p.high)}` : ""}</td>
                    <td><a href={p.url} target="_blank" rel="noopener nofollow">{p.source}</a></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}

const Cell = ({ v }) => <td>{v ? <>{rs(v.value)}{v.estimate && <small> andaza</small>}</> : <small>record nahi</small>}</td>;
