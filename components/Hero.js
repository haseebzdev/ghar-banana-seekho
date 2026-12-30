"use client";
import { useEffect, useState } from "react";
import House, { STAGES } from "./house/House";

const LINES = [
  "Khareedne se pehle kaghaz aur paimaish check karein.",
  "Zameen ke neeche ki ghalti upar theek nahi hoti.",
  "Pillar aur plinth poore ghar ka wazan uthate hain.",
  "Eent, cement aur mazdoori ka hisaab yahin banta hai.",
  "Sariya aur cement ka sab se bara din.",
  "Finishing mein kharcha sab se zyada phailta hai.",
];

export default function Hero({ rates, stats }) {
  const [stage, setStage] = useState(0);
  useEffect(() => { const t = setTimeout(() => setStage(4), 350); return () => clearTimeout(t); }, []);

  const labels = [
    { name: "Sariya, fi kilo", value: rates.sariya, at: [6, 11.3, 27], from: 3.5, to: 4.2, side: "up-left" },
    { name: "Cement, fi bori", value: rates.cement, at: [17, 11.5, 9], from: 3.9, to: 4.3, side: "up" },
    { name: "Mazdoori, fi sq ft", value: rates.mazdoori, at: [24.6, 4, 27], from: 2.8, to: 4.2, side: "right" },
    { name: "Grey structure, fi sq ft", value: rates.grey, at: [25, 12, 22], from: 4.9, to: 9, side: "right" },
  ];

  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1>Ghar banana hai? Pehle hisaab seekho.</h1>
          <p>Kharcha, rates aur har qadam ki rehnumai, plot se finishing tak. Asaan zaban mein, bilkul muft.</p>
          <div className="btns">
            <a className="btn btn-yellow" href="#calculator">Apna kharcha nikalein</a>
            <a className="btn btn-line" href="#rates">Rates dekhein</a>
          </div>
        </div>

        <div className="hero-house">
          <House stage={stage} labels={labels} alt={`5 marla ghar ka model, marhala: ${STAGES[stage]}`} />
        </div>

        <div className="stager" role="group" aria-label="Ghar ka marhala chunein">
          <div className="stager-track">
            <i style={{ transform: `scaleX(${stage / 5})` }} />
            {STAGES.map((s, i) => (
              <button key={s} type="button" aria-pressed={i === stage} data-done={i <= stage} onClick={() => setStage(i)}>
                <span className="node" /><span className="node-name">{s}</span>
              </button>
            ))}
          </div>
          <p aria-live="polite">{LINES[stage]}</p>
        </div>

        <dl className="stats">
          {stats.map(([v, l]) => (
            <div key={l}><dt>{l}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}
