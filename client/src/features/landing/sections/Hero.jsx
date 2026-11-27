import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import Trail from "@/components/ui/Trail.jsx";
import { BIRD_FLY, BIRD_OPEN, BIRD_WINK } from "@/lib/birds.js";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Hero() {
  const { c, g, ctaTo, num } = useLanding();
  const ticker = [c.hero.bandLeft, c.hero.bandRight, g.footerText].filter(Boolean);

  return (
    <section className="hero" id="inicio">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <Tag n={num.hero}>{c.hero.eyebrow}</Tag>
          <h1>{c.hero.title} <em>{c.hero.titleEm}</em></h1>
          <p>{c.hero.text}</p>
          <div className="hero-actions">
            <Link className="btn btn-gold" to={ctaTo}>{c.hero.buttonText} <ArrowUpRight size={18} /></Link>
            {c.servicesHead.visible && <Link className="text-link" to="/tratamientos">{c.hero.linkText} <ArrowRight size={16} /></Link>}
          </div>
          <div className="hero-proof">
            <img src={BIRD_WINK} alt="" className="proof-bird" />
            <div><strong>{c.hero.proofTitle}</strong><small>{c.hero.proofText}</small></div>
          </div>
        </div>

        <div className="hero-visual">
          <Trail />
          <div className="arch"><img src={c.hero.image} alt="Atención odontológica profesional" /></div>
          <img className="hero-bird" src={BIRD_FLY} alt="" />
          <div className="hero-note">
            <span className="note-icon"><Sparkles size={18} /></span>
            <div><strong>{c.hero.noteTitle}</strong><small>{c.hero.noteText}</small></div>
          </div>
          <span className="vertical-label">{g.name.toUpperCase()}</span>
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <div className="ticker-set" key={k}>
              {ticker.map((t, i) => <span key={i}>{t}<img src={BIRD_OPEN} alt="" /></span>)}
              {ticker.map((t, i) => <span key={`b${i}`}>{t}<img src={BIRD_OPEN} alt="" /></span>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
