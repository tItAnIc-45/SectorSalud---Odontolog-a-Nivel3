import { Link } from "react-router-dom";
import React from "react";
import { ArrowRight, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import { BIRD_WINK } from "@/lib/birds.js";
import { useLanding } from "@/features/landing/useLanding.js";

export default function About() {
  const { c, num } = useLanding();
  if (!c.intro.visible) return null;
  const values = [
    [ShieldCheck, c.intro.v1Title, c.intro.v1Text],
    [HeartPulse, c.intro.v2Title, c.intro.v2Text],
    [Sparkles, c.intro.v3Title, c.intro.v3Text]
  ];
  return (
    <section className="intro section" id="nosotros">
      <div className="container intro-grid">
        <div className="intro-image">
          <div className="intro-frame"><img src={c.intro.image} alt="Nuestra clínica" loading="lazy" decoding="async" /></div>
          <img src={BIRD_WINK} alt="" className="intro-bird" />
          <div className="image-caption"><Sparkles size={15} /> {c.intro.caption}</div>
        </div>
        <div className="intro-copy">
          <Tag n={num.intro}>{c.intro.eyebrow}</Tag>
          <h2>{c.intro.title}</h2>
          <p className="lead">{c.intro.lead}</p>
          <p>{c.intro.text}</p>
          {c.team.visible && <Link className="under-link" to="/equipo">{c.intro.linkText} <ArrowRight size={16} /></Link>}
          <div className="values">
            {values.map(([Icon, title, text]) => (
              <div key={title}><span><Icon /></span><strong>{title}</strong><small>{text}</small></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
