import React from "react";
import { Link } from "react-router-dom";
import { useSite } from "@/context/SiteContext.jsx";

export default function Brand({ light = false }) {
  const { content } = useSite();
  const g = content.general;
  return (
    <Link className={light ? "brand brand-footer" : "brand"} to="/" aria-label={`${g.name}, inicio`}>
      {g.logo && !["/img/logo-tuplus.png", "/img/ilustraciones/logo-claro.svg"].includes(g.logo) ? <img src={g.logo} alt={g.name} className="brand-logo" /> : <><img src="/img/ilustraciones/logo-claro.svg" alt={g.name} className="brand-logo brand-on-light" /><img src="/img/ilustraciones/logo-oscuro.svg" alt={g.name} className="brand-logo brand-on-dark" /></>}
    </Link>
  );
}
