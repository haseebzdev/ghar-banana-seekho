"use client";
import { useEffect, useRef, useState } from "react";

const POSTERS = [0, 1, 2, 3, 4, 5];
export const STAGES = ["Plot", "Bunyaad", "Pillars", "Deewarein", "Lenter", "Tayyar ghar"];

/* 3D ghar. Jab tak 3D load na ho (ya phone par 3D na chale) tasveer dikhti hai. */
export default function House({ stage, labels = [], alt, use3d = true, minWidth = 0, yaw = 0 }) {
  const canvas = useRef(null);
  const api = useRef(null);
  const shot = Math.min(5, Math.max(0, Math.round(stage)));
  const labelRefs = useRef([]);
  const stageRef = useRef(stage);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!use3d || window.innerWidth < minWidth || navigator.connection?.saveData) return;
    let dead = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onFrame = ({ progress, project }) => {
      labels.forEach((l, i) => {
        const el = labelRefs.current[i];
        if (!el) return;
        const [x, y] = project(...l.at);
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        el.dataset.on = progress >= l.from && progress <= l.to;
      });
    };
    const start = async () => {
      try {
        const { createHouse } = await import("./scene");
        if (dead || !canvas.current) return;
        api.current = createHouse(canvas.current, {
          stage: calm ? stageRef.current : 0,
          quality: window.innerWidth < 900 ? 0.5 : 1,
          onFrame,
        });
        api.current.setStage(stageRef.current, calm);
        api.current.calm = calm;
        setReady(true);
      } catch {
        /* WebGL nahi hai: tasveer hi rahegi */
      }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); start(); }
    }, { rootMargin: "300px" });
    io.observe(canvas.current);
    return () => { dead = true; io.disconnect(); api.current?.dispose(); api.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stageRef.current = stage;
    api.current?.setStage(stage, api.current.calm);
  }, [stage]);

  useEffect(() => { api.current?.face(yaw); }, [yaw, ready]);

  return (
    <div className="house" data-ready={ready}>
      {POSTERS.map((i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={`/house/${i}.webp`} alt={i === shot ? alt : ""} aria-hidden={i !== shot} width="1000" height="900"
          loading={i === shot ? "eager" : "lazy"} data-on={i === shot} className="house-poster" />
      ))}
      <canvas ref={canvas} aria-hidden="true" />
      {ready && labels.map((l, i) => (
        <div key={l.name} ref={(el) => { labelRefs.current[i] = el; }} className={`pin ${l.side ?? ""}`} data-on="false">
          <span className="pin-dot" />
          <span className="pin-card"><span>{l.name}</span><b>{l.value}</b></span>
        </div>
      ))}
    </div>
  );
}
