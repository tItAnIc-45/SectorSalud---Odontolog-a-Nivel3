import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import { BIRD_OPEN } from "@/lib/birds.js";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Feature() {
  const { c, ctaTo, num } = useLanding();
  if (!c.feature.visible) return null;
  return (
    <section className="feature-band">
      <div className="rings" aria-hidden="true"><i /><i /><i /></div>
      <div className="container feature-grid">
        <div className="feature-copy">
          <Tag n={num.feature}>{c.feature.eyebrow}</Tag>
          <h2>{c.feature.title}</h2>
          <p>{c.feature.text}</p>
          <Link className="btn btn-gold" to={ctaTo}>{c.feature.buttonText} <ArrowUpRight size={18} /></Link>
        </div>
        <div className="feature-photo">
          <div className="feature-disc"><img src={c.feature.image} alt="Paciente recibiendo atención dental" loading="lazy" decoding="async" /></div>
          <img src={BIRD_OPEN} alt="" className="feature-bird" />
        </div>
      </div>
    </section>
  );
}
