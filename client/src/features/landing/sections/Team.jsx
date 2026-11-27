import { Link } from "react-router-dom";
import React from "react";
import { ArrowRight, Check } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import { BIRD_WINK } from "@/lib/birds.js";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Team() {
  const { c, num } = useLanding();
  if (!c.team.visible) return null;
  const checks = [c.team.check1, c.team.check2, c.team.check3].filter(Boolean);
  return (
    <section className="team section" id="equipo">
      <div className="container team-grid">
        <div className="team-copy">
          <Tag n={num.team}>{c.team.eyebrow}</Tag>
          <h2>{c.team.title}</h2>
          <p>{c.team.text}</p>
          <ul className="check-list">
            {checks.map((t) => <li key={t}><span><Check size={14} strokeWidth={3} /></span> {t}</li>)}
          </ul>
          {c.contact.visible && <Link className="under-link" to="/contacto">{c.team.linkText} <ArrowRight size={16} /></Link>}
        </div>
        <div className="team-photo">
          <div className="team-frame"><img src={c.team.image} alt="Profesionales de la clínica" loading="lazy" decoding="async" /></div>
          <div className="team-stamp"><img src={BIRD_WINK} alt="" /><small>SONRÍE CON CONFIANZA</small></div>
        </div>
      </div>
    </section>
  );
}
