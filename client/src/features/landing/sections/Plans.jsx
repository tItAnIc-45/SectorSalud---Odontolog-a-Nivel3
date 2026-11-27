import React from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Plans({ bare }) {
  const { c, ctaTo } = useLanding();
  const p = c.plans;
  if (!p.visible) return null;
  return (
    <section className="s-section" id="planes">
      <div className="container">
        {!bare && <header className="s-head s-center reveal"><span className="s-eyebrow">{p.eyebrow}</span><h2>{p.title}</h2><p>{p.text}</p></header>}
        <div className="s-plans">
          {[1, 2, 3].map((i) => (
            <article key={i} className={i === 2 ? "s-plan hot reveal" : "s-plan reveal"} style={{ "--d": `${i * 80}ms` }}>
              {i === 2 && <span className="s-hot">Más elegido</span>}
              <h3>{p[`p${i}Name`]}</h3>
              <div className="s-price"><strong>{p[`p${i}Price`]}</strong><span>{p[`p${i}Note`]}</span></div>
              <ul>{p[`p${i}Items`].split("|").filter(Boolean).map((it) => <li key={it}><Check size={16} /> {it.trim()}</li>)}</ul>
              <Link className={i === 2 ? "btn btn-gold" : "btn btn-dark"} to={ctaTo}>Elegir {p[`p${i}Name`].toLowerCase()}</Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
