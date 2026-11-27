import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

// Ventana de promoción que aparece al entrar. Se edita desde el panel (Contenido → Ventana de promoción).
export default function PromoModal() {
  const { c, g, ctaTo } = useLanding();
  const seen = () => { try { return sessionStorage.getItem("promo-visto") === "1"; } catch { return false; } };
  const [show, setShow] = useState(c.promo.visible && !seen());
  const closeBtn = useRef(null);
  const close = () => { try { sessionStorage.setItem("promo-visto", "1"); } catch { /* sin almacenamiento */ } setShow(false); };

  useEffect(() => {
    if (!show) return;
    closeBtn.current?.focus();
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  if (!show) return null;
  return (
    <div className="promo-overlay" onClick={close}>
      <div className="promo-modal" role="dialog" aria-modal="true" aria-label={`Promoción de ${g.name}`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeBtn} className="promo-close" onClick={close} aria-label="Cerrar promoción"><X size={20} /></button>
        <div className="promo-content">
          <img src={g.logo} alt={g.name} className="promo-logo" />
          <span className="promo-label">{c.promo.label}</span>
          <h2>{c.promo.title} <em>{c.promo.titleEm}</em></h2>
          <p>{c.promo.text}</p>
          <Link to={ctaTo} className="promo-button" onClick={close}>{c.promo.buttonText} <ArrowUpRight size={19} /></Link>
          <small>{c.promo.note}</small>
        </div>
        <div className="promo-visual">
          <img src={c.promo.image} alt="Paciente sonriendo" className="promo-patient" />
          {c.promo.bird && <img src={c.promo.bird} alt="" className="promo-bird" />}
        </div>
      </div>
    </div>
  );
}
