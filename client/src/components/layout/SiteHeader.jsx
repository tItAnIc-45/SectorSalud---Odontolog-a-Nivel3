import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, LayoutDashboard, Menu, Moon, Sun, X } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { useTheme } from "@/hooks/useTheme.js";
import { useLanding } from "@/features/landing/useLanding.js";

export const MAIN_LINKS = [
  { to: "/", label: "Inicio", end: true },
  { to: "/nosotros", label: "Nosotros" },
  { to: "/tratamientos", label: "Tratamientos" },
  { to: "/resultados", label: "Resultados" },
  { to: "/planes", label: "Planes" },
  { to: "/blog", label: "Blog" },
  { to: "/contacto", label: "Contacto" }
];
export const MORE_LINKS = [
  { to: "/equipo", label: "Equipo" },
  { to: "/primera-visita", label: "Tu primera visita" },
  { to: "/preguntas", label: "Preguntas frecuentes" },
  { to: "/cita", label: "Reservar" },
  { to: "/privacidad", label: "Privacidad" }
];

export default function SiteHeader() {
  const { ctaTo, ctaLabel, isAdmin } = useLanding();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); setMore(false); }, [pathname]);

  return (
    <header className="header">
      <div className="container nav-wrap">
        <Brand />
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Abrir menú" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        <nav className={open ? "nav-links open" : "nav-links"} aria-label="Principal">
          {MAIN_LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          <div className="nav-more">
            <button type="button" onClick={() => setMore(!more)} aria-expanded={more}>Más <ChevronDown size={14} /></button>
            {more && <div className="nav-more-menu">{MORE_LINKS.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}</div>}
          </div>
          {isAdmin && <Link to="/admin"><LayoutDashboard size={14} style={{ verticalAlign: "-2px" }} /> Panel</Link>}
          <button className="theme-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}>
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />} <span>Tema</span>
          </button>
          <Link className="nav-cta" to={ctaTo}>{ctaLabel} <ArrowUpRight size={16} /></Link>
        </nav>
      </div>
    </header>
  );
}
