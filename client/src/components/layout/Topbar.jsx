import { Link } from "react-router-dom";
import React from "react";
import { MapPin, Clock, Phone } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Topbar() {
  const { g, tel } = useLanding();
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <span><MapPin size={13} /> {g.city}</span>
        <span className="sep" />
        <span><Clock size={13} /> {g.topbarText}</span>
        <span className="sep" />
        {g.phone
          ? <a href={`tel:${tel}`}><Phone size={13} /> {g.phone}</a>
          : <Link to="/contacto"><Phone size={13} /> Contáctanos</Link>}
      </div>
    </div>
  );
}
