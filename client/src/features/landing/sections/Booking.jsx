import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, MousePointerClick, UserPlus } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import { BIRD_FLY } from "@/lib/birds.js";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Booking() {
  const { c, user, ctaTo, num } = useLanding();
  if (!c.appointment.visible) return null;
  const a = c.appointment;
  const steps = [
    [UserPlus, a.s1Title, a.s1Text],
    [MousePointerClick, a.s2Title, a.s2Text],
    [BadgeCheck, a.s3Title, a.s3Text]
  ];
  return (
    <section className="appointment section" id="cita">
      <div className="container appointment-grid">
        <div className="appointment-copy">
          <Tag n={num.appointment}>{a.eyebrow}</Tag>
          <h2>{a.title}</h2>
          <p>{a.text}</p>
          <Link className="btn btn-gold" to={user ? "/portal" : "/acceso"}>{user ? "Ir a mi portal" : "Registrarme"} <ArrowUpRight size={18} /></Link>
          {!user && <p className="have-account">¿Ya tienes cuenta? <Link to="/acceso?modo=ingreso">Ingresa aquí</Link></p>}
        </div>
        <ol className="how-steps">
          {steps.map(([Icon, title, text], i) => (
            <li key={title}><span><Icon size={20} /></span><div><strong>{title}</strong><small>{text}</small></div><em>{i + 1}</em></li>
          ))}
          <img src={BIRD_FLY} alt="" className="steps-bird" />
        </ol>
      </div>
    </section>
  );
}
