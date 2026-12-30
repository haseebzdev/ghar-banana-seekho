"use client";
import { useState } from "react";
import BrickWall from "./BrickWall";
import { useSmooth } from "./hooks";
import { lakh, num, rs } from "@/lib/rates";
import { waShare, site } from "@/lib/site";

const PLOTS = [["3 marla", 1150], ["5 marla", 1800], ["7 marla", 2600], ["10 marla", 3300], ["1 kanal", 6300]];

export default function Calculator({ grey, labour }) {
  const [area, setArea] = useState("1800");
  const [rate, setRate] = useState(3000);
  const [lab, setLab] = useState(550);

  const a = Math.min(Math.max(parseInt(area.replace(/\D/g, ""), 10) || 0, 0), 50000);
  const total = a * rate;
  const labourTotal = a * lab;
  const shown = useSmooth(total);
  const unit = total > 26000000 ? 5 : 1; // bohat bara ghar ho to 1 eent = 5 lakh
  const bricks = Math.round(total / 100000 / unit);
  const labBricks = Math.round(labourTotal / 100000 / unit);
  const share = `Grey structure ka andaza (${site.name})\nCovered area: ${num(a)} sq ft\nRate: ${rs(rate)} per sq ft\nKul: ${lakh(total)}\nMaterial: ${lakh(total - labourTotal)}\nMazdoori: ${lakh(labourTotal)}\n${site.url}/#calculator`;

  const pair = [["5 marla", 1800], ["10 marla", 3300]];

  return (
    <section className="sec" id="calculator">
      <div className="wrap">
        <h2>Grey structure par kitna kharcha aayega?</h2>
        <p className="lead">Covered area aur rate dalein. Deewar ki har eent {unit} lakh rupay hai.</p>

        <div className="calc">
          <form className="calc-form" onSubmit={(e) => e.preventDefault()}>
            <fieldset>
              <legend>Plot ka size</legend>
              <div className="chips">
                {PLOTS.map(([t, v]) => (
                  <button key={t} type="button" aria-pressed={a === v} onClick={() => setArea(String(v))}>{t}</button>
                ))}
              </div>
              <p className="hint">Yeh double storey ghar ka aam covered area hai. Naqshe mein jo likha ho wohi dalein.</p>
            </fieldset>

            <label className="field">
              <span>Covered area, sq ft</span>
              <input inputMode="numeric" value={area} maxLength={6} onChange={(e) => setArea(e.target.value.replace(/\D/g, ""))} aria-invalid={a < 100} />
            </label>
            {a < 100 && <p className="err" role="alert">Kam az kam 100 sq ft likhein.</p>}

            <Range label="Rate per sq ft, material ke saath" value={rate} set={setRate} min={grey.low} max={grey.high} step={50} />
            <Range label="Is mein se mazdoori per sq ft" value={lab} set={setLab} min={labour.low} max={labour.high} step={10} />
          </form>

          <div className="calc-out">
            <div className="calc-total" aria-live="polite">
              <span>Kul kharcha</span>
              <strong>{lakh(shown)}</strong>
              <small>{rs(total)}</small>
            </div>
            <BrickWall total={bricks} labour={labBricks} cols={bricks > 120 ? 20 : bricks > 70 ? 14 : 10} minRows={5}
              label={`${bricks} eentein, har eent ${unit} lakh rupay. In mein se ${labBricks} mazdoori ki.`} />
            <dl className="split">
              <div className="k-mat"><dt>Material</dt><dd>{lakh(total - labourTotal)}</dd></div>
              <div className="k-lab"><dt>Mazdoori</dt><dd>{lakh(labourTotal)}</dd></div>
            </dl>
            <a className="btn btn-navy" href={waShare(share)} target="_blank" rel="noopener">Hisaab WhatsApp par bhejein</a>
          </div>
        </div>

        <div className="versus">
          <div className="versus-text">
            <h3>5 marla aur 10 marla mein farq</h3>
            <p>Plot dugna hota hai, lekin kharcha poora dugna nahi hota, kyun ke 10 marla mein khuli jagah zyada chhorni parti hai. Dono {rs(rate)} per sq ft par:</p>
          </div>
          {pair.map(([t, ar]) => {
            const n = Math.round((ar * rate) / 100000);
            return (
              <figure key={t}>
                <BrickWall total={n} labour={Math.round((ar * lab) / 100000)} cols={9} minRows={Math.ceil((3300 * rate) / 900000)} label={`${t}: ${lakh(ar * rate)}`} />
                <figcaption><b>{lakh(ar * rate)}</b><span>{t}, {num(ar)} sq ft</span></figcaption>
              </figure>
            );
          })}
        </div>
        <p className="hint">Yeh andaza hai, quotation nahi. Finishing, naqsha fees, bijli aur gas ke connection is mein shamil nahi.</p>
      </div>
    </section>
  );
}

function Range({ label, value, set, min, max, step }) {
  return (
    <label className="field range">
      <span>{label}</span>
      <output>{rs(value)}</output>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))}
        style={{ "--p": `${((value - min) / (max - min)) * 100}%` }} />
      <small><i>{num(min)}</i><i>{num(max)}</i></small>
    </label>
  );
}
