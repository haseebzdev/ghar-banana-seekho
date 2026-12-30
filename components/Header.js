"use client";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";
import Logo from "./Logo";

const BAR = [
  ["Hisaab", "#calculator", "M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"],
  ["Rates", "#rates", "M3 20h18M5 16l5-6 4 3 6-8"],
  ["Checklist", "#checklist", "M4 6l2 2 3-4M4 14l2 2 3-4M13 7h7M13 15h7"],
  ["Videos", "#videos", "M3 5h18v14H3zM10 9l5 3-5 3z"],
];

export default function Header({ base = "" }) {
  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState(base ? "" : "#top");

  useEffect(() => {
    setBig(document.documentElement.dataset.bara === "1");
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    if (!base) nav.forEach(([, h]) => { const el = document.querySelector(h); if (el) io.observe(el); });
    const esc = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", esc); io.disconnect(); };
  }, []);

  useEffect(() => { document.documentElement.classList.toggle("lock", open); }, [open]);

  const toggleBig = () => {
    const v = !big;
    setBig(v);
    if (v) document.documentElement.dataset.bara = "1"; else delete document.documentElement.dataset.bara;
    try { localStorage.setItem("bara", v ? "1" : ""); } catch {}
  };

  return (
    <>
      <header className="head" data-solid={solid || open}>
        <div className="wrap head-in">
          <a href={base || "#top"} className="brand" onClick={() => setOpen(false)}><Logo /><span>Ghar Banana Seekho</span></a>
          <nav className="nav" data-open={open} id="menu" aria-label="Menu">
            {nav.map(([t, h]) => (
              <a key={h} href={base + h} aria-current={active === h ? "true" : undefined} onClick={() => setOpen(false)}>{t}</a>
            ))}
          </nav>
          <button type="button" className="bara" aria-pressed={big} onClick={toggleBig}>
            <span aria-hidden="true">A<b>A</b></span> Bara font
          </button>
          <button type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? "Band" : "Menu"}
          </button>
        </div>
      </header>
      <nav className="bar" aria-label="Jaldi links">
        {BAR.map(([t, h, d]) => (
          <a key={h} href={base + h} aria-current={active === h ? "true" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{t}
          </a>
        ))}
      </nav>
    </>
  );
}
