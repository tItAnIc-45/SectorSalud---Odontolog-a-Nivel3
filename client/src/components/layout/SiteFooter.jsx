import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { MAIN_LINKS, FOOTER_LINKS } from "@/components/layout/SiteHeader.jsx";
import { useLanding } from "@/features/landing/useLanding.js";

export default function SiteFooter() {
  const { g, user } = useLanding();
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand"><Brand light /></div>
        <p className="footer-phrase">{g.footerText}</p>
        {(g.instagram || g.facebook) && (
          <div className="socials">
            {g.instagram && <a href={g.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>}
            {g.facebook && <a href={g.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>}
          </div>
        )}
      </div>
      <nav className="container footer-links" aria-label="Mapa del sitio">{[...MAIN_LINKS, ...FOOTER_LINKS.filter(l=>l.to!=='/portal'||user)].map(l=>l.to==='/portal'&&user?.role==='specialist'?{to:'/especialista',label:'Mi agenda'}:l).map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}</nav>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {g.name}.</span>
        <a href="#contenido" onClick={() => document.getElementById('contenido')?.focus({preventScroll:true})}>Volver arriba</a>
      </div>
    </footer>
  );
}
