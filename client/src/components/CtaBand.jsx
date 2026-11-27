import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

export default function CtaBand() {
  const { c, ctaTo } = useLanding();
  return (
    <section className="cta-band">
      <div className="container cta-inner">
        <div><h2>{c.cta.title}</h2><p>{c.cta.text}</p></div>
        <Link className="btn btn-gold" to={ctaTo}>{c.cta.buttonText} <ArrowUpRight size={18} /></Link>
      </div>
    </section>
  );
}
