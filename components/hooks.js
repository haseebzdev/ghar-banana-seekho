"use client";
import { useEffect, useRef, useState } from "react";

export function useInView(margin = "0px 0px -20% 0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen];
}

/* Number ko naram tareeqe se badalta hai */
export function useSmooth(value, ms = 450) {
  const [shown, setShown] = useState(value);
  const cur = useRef(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.current = value; setShown(value); return; }
    const from = cur.current, t0 = performance.now();
    let raf;
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      cur.current = k === 1 ? value : from + (value - from) * (1 - Math.pow(1 - k, 3));
      setShown(cur.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}
