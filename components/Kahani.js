"use client";
import { useEffect, useRef, useState } from "react";
import { kahani } from "@/data/kahani";
import { material, num, rateOn } from "@/lib/rates";
import { useSmooth } from "./hooks";

// [saal, sariya ki tareekh, cement ki tareekh]
const DATES = [["2020", "2020-02-01", "2020-01-05"], ["2021", "2021-12-07", "2021-11-15"], ["2022", "2022-06-13", "2022-06-30"], ["2023", "2023-02-09", "2023-12-01"], ["2024", "2024-07-04", "2024-07-04"], ["2025", "2025-11-27", "2025-10-09"], ["2026", "2026-10-20", "2026-10-08"]];
const cement = material("cement"), sariya = material("sariya");

export default function Kahani() {
  const [on, setOn] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(Number(e.target.dataset.i))), { rootMargin: "-50% 0px -49% 0px" });
    [...list.current.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  const c = useSmooth(rateOn(cement, DATES[on][2])?.value ?? 0, 700);
  const s = useSmooth(rateOn(sariya, DATES[on][1])?.value ?? 0, 700);

  return (
    <section className="kahani" id="kahani">
      <div className="wrap">
        <h2>Mehngai ki kahani</h2>
        <div className="kahani-grid">
          <div className="gauge" aria-hidden="true">
            <div className="gauge-year">{DATES[on][0]}</div>
            <div className="gauge-row"><span>Sariya, per kilo</span><b>Rs {num(s)}</b><div className="rod" style={{ width: `${(s / 300) * 100}%` }} /></div>
            <div className="gauge-row"><span>Cement, per bori</span><b>Rs {num(c)}</b><div className="sack" style={{ width: `${(c / 1700) * 100}%` }} /></div>
          </div>
          <ol ref={list}>
            {kahani.map((k, i) => (
              <li key={k.when} data-i={i} data-on={i === on}>
                <time>{k.when}</time>
                <h3>{k.title}</h3>
                <p>{k.text}</p>
                <p className="src">Source: {k.sources.map(([n, u], j) => <span key={u}>{j > 0 && ", "}<a href={u} target="_blank" rel="noopener nofollow">{n}</a></span>)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
