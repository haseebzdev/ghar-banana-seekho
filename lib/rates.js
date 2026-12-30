import data from "@/data/rates.json";

export const toTime = (d) => Date.parse(`${d}T00:00:00Z`);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function niceDate(d) {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

export const num = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const rs = (n) => `Rs ${num(n)}`;

export const materials = data.materials.map((m) => ({
  ...m,
  points: [...m.points].sort((a, b) => (a.date < b.date ? -1 : 1)),
}));

export const material = (id) => materials.find((m) => m.id === id);
export const latest = (id) => material(id).points.at(-1);
export const lastUpdated = materials
  .map((m) => m.points.at(-1).date)
  .sort()
  .at(-1);

/* Kisi bhi tareekh ka rate.
   estimate: false = us din ka likha hua record
   estimate: true  = do records ke darmiyan ka andaza (ya aakhri record)
   null            = us waqt ka koi record nahi */
export function rateOn(m, date) {
  const t = toTime(date);
  const pts = m.points;
  if (Number.isNaN(t) || t < toTime(pts[0].date)) return null;
  const last = pts.at(-1);
  if (t >= toTime(last.date)) return { value: last.value, estimate: t > toTime(last.date) };
  const i = pts.findIndex((p) => toTime(p.date) > t);
  const a = pts[i - 1];
  const b = pts[i];
  if (a.date === date) return { value: a.value, estimate: false };
  const f = (t - toTime(a.date)) / (toTime(b.date) - toTime(a.date));
  return { value: Math.round(a.value + (b.value - a.value) * f), estimate: true };
}

const trim = (x, d) => (x.toFixed(d).includes(".") ? x.toFixed(d).replace(/\.?0+$/, "") : x.toFixed(d));

/* 5400000 -> "54 lakh", 12600000 -> "1.26 crore" */
export function lakh(n) {
  const l = n / 100000;
  return l >= 100 ? `${trim(l / 100, 2)} crore` : `${trim(l, 1)} lakh`;
}
