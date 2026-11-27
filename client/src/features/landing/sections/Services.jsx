import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Services({ limit }) {
  const { c, services, ctaTo, num } = useLanding();
  if (!c.servicesHead.visible) return null;
  const list = limit ? services.slice(0, limit) : services;
  return (
    <section className="services section" id="servicios">
      <div className="container">
        <div className="section-heading">
          <div><Tag n={num.services}>{c.servicesHead.eyebrow}</Tag><h2>{c.servicesHead.title}</h2></div>
          <p>{c.servicesHead.text}</p>
        </div>
        <div className="service-index">
          {list.map((s, i) => {
            return (
              <Link className="service-row" to={ctaTo} key={s.id} aria-label={`Consultar por ${s.title}`}>
                <span className="service-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="service-art"><img src={`/img/art/${String(s.icon).toLowerCase()}.svg`} alt="" loading="lazy" /></span>
                <span className="service-body"><h3>{s.title}</h3><p>{s.text}</p></span>
                <span className="service-go"><ArrowUpRight size={18} /></span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
