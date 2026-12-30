"use client";
import { useEffect, useRef, useState } from "react";
import House, { STAGES } from "./house/House";
import { steps } from "@/data/guide";
import { channelSearch } from "@/lib/site";

export default function Guide() {
  const [on, setOn] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number(e.target.dataset.i))),
      { rootMargin: "-50% 0px -49% 0px" }
    );
    [...list.current.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section className="sec guide" id="guide">
      <div className="wrap">
        <h2>Plot se finishing tak, das qadam</h2>
        <p className="lead">Neeche jate jayein, ghar saath saath banta jayega.</p>
        <div className="guide-grid">
          <div className="guide-view">
            <House stage={steps[on].stage} yaw={-0.42 + on * 0.09} minWidth={900} alt={`Ghar ka marhala: ${STAGES[Math.max(0, Math.round(steps[on].stage))]}`} />
          </div>
          <ol className="steps" ref={list}>
            {steps.map((s, i) => (
              <li key={s.title} data-i={i} data-on={i === on}>
                <span className="step-n">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.what}</p>
                  <p className="care"><b>Dhyan dein:</b> {s.care}</p>
                  <a className="link" target="_blank" rel="noopener"
                    href={s.video ? `https://www.youtube.com/watch?v=${s.video}` : channelSearch(s.search)}>
                    <PlayIcon /> {s.title} ki video
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

const PlayIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" /></svg>
);
