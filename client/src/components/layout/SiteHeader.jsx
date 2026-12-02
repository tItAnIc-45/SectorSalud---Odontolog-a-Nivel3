import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, LayoutDashboard, Menu, Moon, Sun, X } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { useTheme } from "@/hooks/useTheme.js";
import { useLanding } from "@/features/landing/useLanding.js";
import AccountMenu from './AccountMenu.jsx';

export const MAIN_LINKS = [
  { to: "/", label: "Inicio", end: true },
  { to: "/tratamientos", label: "Tratamientos" },
  { to: "/planes", label: "Planes" },
  { to: "/equipo", label: "Equipo" },
  { to: "/privacidad", label: "Privacidad" }
];
export const FOOTER_LINKS = [
  { to: "/#sedes", label: "Sedes" },
  { to: "/primera-visita", label: "Tu primera visita" },
  { to: "/preguntas", label: "Preguntas frecuentes" },
  { to: "/portal", label: "Mis citas" }
];

export default function SiteHeader() {
  const { ctaTo, ctaLabel, isAdmin, user } = useLanding();
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null), menuRef = useRef(null);
  const [theme, toggleTheme] = useTheme();
  const { pathname, hash } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname,hash]);
  useEffect(() => {
    const outside = (e) => { if (!headerRef.current?.contains(e.target)) setOpen(false); };
    const resize = () => setOpen(false);
    const mq = window.matchMedia('(max-width: 1100px)');
    document.addEventListener('pointerdown', outside); mq.addEventListener('change', resize);
    return () => { document.removeEventListener('pointerdown', outside); mq.removeEventListener('change', resize); };
  }, []);
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    if (open) { setOpen(false); menuRef.current?.focus(); }
  };

  return (
    <header className="header" ref={headerRef} onKeyDown={onKey}>
      <div className="container nav-wrap">
        <Brand />
        <nav id="navegacion-principal" className={open ? "nav-links open" : "nav-links"} aria-label="Principal" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget !== menuRef.current) setOpen(false); }}>
          {MAIN_LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          {user && <NavLink to={user.role==='specialist'?'/especialista':'/portal'}>{user.role==='specialist'?'Mi agenda':'Mis citas'}</NavLink>}
          {isAdmin && <Link to="/admin"><LayoutDashboard size={14} style={{ verticalAlign: "-2px" }} /> Panel</Link>}
          <button className="theme-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}>
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />} <span>Tema</span>
          </button>
        </nav>
        <div className="header-tools"><Link className="nav-cta" to={ctaTo}>{ctaLabel} <ArrowUpRight size={16}/></Link><AccountMenu/><button ref={menuRef} className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} aria-controls="navegacion-principal">{open ? <X /> : <Menu />}</button></div>
      </div>
    </header>
  );
}
