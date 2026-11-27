import React from "react";
import { useLanding } from "@/features/landing/useLanding.js";
import { useCountUp } from "@/hooks/useReveal.js";

function Num({ value, suffix = "" }) {
  const n = parseInt(value, 10);
  const [ref, val] = useCountUp(Number.isNaN(n) ? 0 : n);
  // Si el valor no es un número simple (ej. "24/7"), se muestra tal cual.
  const plain = Number.isNaN(n) || String(value).trim() !== String(n);
  return <span ref={ref} className="s-stat-n">{plain ? value : val}{!plain && suffix}</span>;
}

export default function Stats() {
  const { c, services, schedule } = useLanding();
  const s = c.stats;
  if (!s.visible) return null;
  const weekly = Object.values(schedule).reduce((a, d) => a + d.length, 0);
  const items = [[String(services.length), s.s1Label], [String(weekly), s.s2Label], [s.s3Value, s.s3Label], [s.s4Value, s.s4Label]];
  return (
    <section className="s-stats" aria-label="Cifras">
      <div className="container s-stats-grid">
        {items.map(([v, l]) => <div key={l} className="reveal"><Num value={v} /><span>{l}</span></div>)}
      </div>
    </section>
  );
}
