"use client";
import { useEffect, useState } from "react";
import { checklists } from "@/data/checklists";
import { site, waShare } from "@/lib/site";

const KEY = "gbs-checklist";

export default function Checklists() {
  const [tab, setTab] = useState("contractor");
  const [done, setDone] = useState({});
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(KEY)) || {}); } catch {} }, []);
  const save = (d) => { setDone(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };

  const list = checklists.find((c) => c.id === tab);
  const count = (c) => c.items.filter((_, i) => done[`${c.id}-${i}`]).length;
  const n = count(list), all = n === list.items.length;
  const text = `${list.title}\n\n${list.items.map(([t], i) => `${done[`${list.id}-${i}`] ? "✅" : "⬜"} ${t}`).join("\n")}\n\n${site.url}/#checklist`;
  const clear = () => save(Object.fromEntries(Object.entries(done).filter(([k]) => !k.startsWith(`${list.id}-`))));

  const onKey = (e) => {
    const i = checklists.findIndex((c) => c.id === tab);
    const d = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = checklists[(i + d + checklists.length) % checklists.length].id;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <section className="sec checks" id="checklist">
      <div className="wrap checks-grid">
        <div className="checks-side">
          <h2>Site par jane se pehle yeh list saath rakhein</h2>
          <div className="tabs" role="tablist" aria-label="Checklist select karein" onKeyDown={onKey}>
            {checklists.map((c) => (
              <button key={c.id} id={`tab-${c.id}`} type="button" role="tab" aria-selected={c.id === tab} aria-controls="sheet" tabIndex={c.id === tab ? 0 : -1} onClick={() => setTab(c.id)}>
                {c.tab}<span>{count(c)}/{c.items.length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sheet" id="sheet" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          <h3>{list.title}</h3>
          <p>{list.intro}</p>
          <ul key={list.id}>
            {list.items.map(([t, d], i) => {
              const k = `${list.id}-${i}`;
              return (
                <li key={k}>
                  <label>
                    <input type="checkbox" checked={!!done[k]} onChange={() => save({ ...done, [k]: !done[k] })} />
                    <svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="24" height="24" rx="3" /><path d="M7 14.5l5 5L21.5 9" pathLength="1" /></svg>
                    <span><b>{t}</b>{d}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="sheet-state" aria-live="polite">{all ? "Sab ho gaya. Ab kaam shuru karwa sakte hain." : `${list.items.length} mein se ${n} ho gaye`}</p>
          <div className="btns">
            <a className="btn btn-navy" href={waShare(text)} target="_blank" rel="noopener">WhatsApp par bhejein</a>
            {list.video && <a className="btn btn-ghost" href={`https://www.youtube.com/watch?v=${list.video}`} target="_blank" rel="noopener">Is ki video dekhein</a>}
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>Print karein</button>
            {n > 0 && <button type="button" className="btn btn-ghost" onClick={clear}>Sab saaf karein</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
