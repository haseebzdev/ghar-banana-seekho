"use client";
import { useInView } from "./hooks";

const TONES = ["#B0452F", "#A33C28", "#BB5038", "#973725"];
const BW = 30, BH = 12, GAP = 2;

/* Har eent = 1 lakh. Neeche material, upar mazdoori. */
export default function BrickWall({ total, labour, cols = 10, label, minRows = 0 }) {
  const [ref, seen] = useInView("0px 0px -10% 0px");
  const rows = Math.max(Math.ceil(total / cols), minRows);
  const w = cols * BW + BW / 2, h = rows * BH;
  return (
    <svg ref={ref} className="wall" data-seen={seen} viewBox={`0 0 ${w} ${h + 3}`} role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols, isLabour = i >= total - labour;
        return (
          <rect key={i} x={c * BW + (r % 2 ? BW / 2 : 0)} y={h - (r + 1) * BH + GAP} width={BW - GAP} height={BH - GAP} rx="1"
            fill={isLabour ? "#F4B71E" : TONES[(i * 7 + r * 3) % 4]} style={{ "--d": `${(i % 160) * 9}ms` }} />
        );
      })}
      <rect x="0" y={h + 1} width={w} height="2" fill="#14233B" />
    </svg>
  );
}
