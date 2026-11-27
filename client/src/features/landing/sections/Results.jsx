import React, { useState } from "react";
import { useLanding } from "@/features/landing/useLanding.js";

// Comparador antes y después: la barra se mueve con el mouse, el dedo o el teclado (flechas).
export default function Results() {
  const { c } = useLanding();
  const r = c.results;
  const [pos, setPos] = useState(50);
  if (!r.visible) return null;
  const facts = [1, 2, 3].map((i) => [r[`b${i}Title`], r[`b${i}Text`]]);
  return (
    <section className="s-section s-alt" id="resultados">
      <div className="container s-results">
        <div className="reveal">
          <span className="s-eyebrow">{r.eyebrow}</span>
          <h2>{r.title}</h2>
          <p className="s-lead">{r.text}</p>
          <ul className="s-facts">{facts.map(([t, d], i) => <li key={t}><b>{i + 1}</b><div><strong>{t}</strong><span>{d}</span></div></li>)}</ul>
        </div>
        <div className="s-compare reveal" style={{ "--pos": `${pos}%` }}>
          <img className="s-cmp-after" src={r.after} alt="Resultado después del tratamiento" />
          <img className="s-cmp-before" src={r.before} alt="Estado antes del tratamiento" />
          <span className="s-cmp-tag l">{r.beforeLabel}</span><span className="s-cmp-tag r">{r.afterLabel}</span>
          <span className="s-cmp-line" aria-hidden="true"><i>⇆</i></span>
          <input type="range" min="0" max="100" value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Comparar antes y después" />
        </div>
      </div>
    </section>
  );
}
