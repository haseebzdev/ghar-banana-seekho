"use client";
import { useEffect, useRef, useState } from "react";

export default function GharScroll({ steps }) {
  const canvas = useRef(null), list = useRef(null), api = useRef(null), player = useRef(0);
  const [on, setOn] = useState(0);
  const [state, setState] = useState("load"); // load, ready, fail
  const [night, setNight] = useState(false);
  const [playing, setPlaying] = useState(false);

  const at = () => {
    const li = list.current.children, mid = window.innerHeight / 2;
    const c = [...li].map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 - mid; });
    let i = c.findIndex((y) => y > 0);
    if (i === 0) return 0;
    if (i < 0) return li.length - 1;
    return i - 1 + -c[i - 1] / (c[i] - c[i - 1]);
  };
  const topOf = (i) => { const r = list.current.children[i].getBoundingClientRect(); return r.top + window.scrollY + r.height / 2 - window.innerHeight / 2; };

  useEffect(() => {
    let dead = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScroll = () => { const t = at(); setOn(Math.round(t)); api.current?.go(calm ? Math.round(t) : t, calm); };
    window.addEventListener("scroll", onScroll, { passive: true });
    import("./scene").then(({ createGhar }) => {
      if (dead) return;
      return createGhar(canvas.current, { t: at(), phone: window.innerWidth < 900 || matchMedia("(pointer: coarse)").matches });
    }).then((g) => { if (!g) return; if (dead) return g.dispose(); api.current = g; onScroll(); setState("ready"); }).catch(() => !dead && setState("fail"));
    return () => { dead = true; window.removeEventListener("scroll", onScroll); api.current?.dispose(); api.current = null; cancelAnimationFrame(player.current); };
  }, []);

  useEffect(() => { api.current?.night(night); }, [night, state]);

  const stop = () => { cancelAnimationFrame(player.current); player.current = 0; setPlaying(false); };
  useEffect(() => {
    if (!playing) return;
    const ev = ["wheel", "touchmove", "keydown"];
    ev.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => ev.forEach((e) => window.removeEventListener(e, stop));
  }, [playing]);

  const play = () => {
    if (playing) return stop();
    setPlaying(true);
    const n = steps.length - 1, begin = at() > n - 0.2 ? 0 : at(), t0 = performance.now(), a = topOf(0), z = topOf(n);
    const tick = (now) => {
      const t = Math.min(n, begin + (now - t0) / 2600);
      window.scrollTo({ top: a + ((z - a) * t) / n, behavior: "instant" });
      if (t < n) player.current = requestAnimationFrame(tick); else stop();
    };
    player.current = requestAnimationFrame(tick);
  };
  const jump = (i) => { stop(); window.scrollTo({ top: topOf(i), behavior: "smooth" }); };

  return (
    <section className="gs" id="top" data-night={night}>
      <div className="gs-stick">
        <canvas ref={canvas} aria-hidden="true" data-on={state === "ready"} />
        {state === "load" && <p className="gs-msg">3D ghar khul raha hai</p>}
        {state === "fail" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="gs-still" src="/house/hamara-ghar.webp" alt="Tayyar ghar: kaala gate, neele sheeshay aur chhat par solar" width="1200" height="900" />
        )}
        <div className="gs-bar">
          <button type="button" className="gs-play" onClick={play}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 3l12 7-12 7z"} /></svg>{playing ? "Rokein" : "Ghar banayein"}
          </button>
          <ol className="gs-dots">
            {steps.map((s, i) => (
              <li key={s.name}><button type="button" aria-current={i === on ? "step" : undefined} data-done={i <= on} onClick={() => jump(i)}><i /><span>{s.name}</span></button></li>
            ))}
          </ol>
          <button type="button" className="gs-night" aria-pressed={night} onClick={() => setNight(!night)}>{night ? "Din" : "Raat"}</button>
        </div>
      </div>
      <ol className="gs-list" ref={list}>
        {steps.map((s, i) => (
          <li key={s.name} data-on={i === on}>
            <div className="gs-card">
              {i === 0 ? <h1>Hamara ghar, block block kar ke</h1> : <h2><b>{i}</b>{s.title}</h2>}
              <p>{s.text}</p>
              {s.tip && <p className="gs-tip">{s.tip}</p>}
              {i === 0 && <p className="gs-how">Neeche scroll karein, ghar banta jayega. Ghumane ke liye ghar ko pakar kar kheenchein.</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
