import React from "react";
import { Link } from "react-router-dom";
import { useSite } from "@/context/SiteContext.jsx";

export default function Brand({ light = false }) {
  const { content } = useSite();
  const g = content.general;
  return (
    <Link className={light ? "brand brand-footer" : "brand"} to="/" aria-label={`${g.name}, inicio`}>
      <img src={g.logo} alt={g.name} className="brand-logo" />
    </Link>
  );
}
