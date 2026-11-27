import React from "react";
import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import Tag from "@/components/ui/Tag.jsx";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Contact() {
  const { c, g, tel, waLink, mapQuery, num } = useLanding();
  if (!c.contact.visible) return null;
  return (
    <section className="contact section" id="contacto">
      <div className="container">
        <div className="section-heading contact-heading">
          <div><Tag n={num.contact}>{c.contact.eyebrow}</Tag><h2>{c.contact.title}</h2></div>
          <p>{c.contact.text}</p>
        </div>
        <div className="contact-grid">
          <div className="contact-info">
            <div className="contact-item"><span><MapPin /></span><div><strong>Ubicación</strong><p>{g.address || g.city}</p></div></div>
            <div className="contact-item"><span><Clock /></span><div><strong>Horario de atención</strong><p>{g.hoursText}<br /><small>Reserva tu hora desde tu portal.</small></p></div></div>
            <div className="contact-item"><span><Phone /></span><div><strong>Teléfono y WhatsApp</strong><p>
              {g.phone || g.whatsapp ? <>
                {g.phone && <a className="plain-link" href={`tel:${tel}`}>{g.phone}</a>}
                {g.phone && g.whatsapp && <br />}
                {g.whatsapp && <a className="plain-link" href={waLink} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>}
              </> : "Solicita información desde tu portal."}
            </p></div></div>
            <a className="btn btn-dark" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">Abrir mapa <ArrowUpRight size={17} /></a>
          </div>
          <div className="map-frame">
            <iframe title={`Mapa de ${g.name}`} src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            <div className="map-label"><MapPin size={17} /><span><strong>{g.name}</strong><small>{g.address || "Mapa referencial · " + g.city}</small></span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
