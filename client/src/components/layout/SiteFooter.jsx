import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { MAIN_LINKS, MORE_LINKS } from "@/components/layout/SiteHeader.jsx";
import { useLanding } from "@/features/landing/useLanding.js";

export default function SiteFooter() {
  const { g } = useLanding();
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
      <nav className="container footer-links" aria-label="Mapa del sitio">{[...MAIN_LINKS, ...MORE_LINKS].map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}</nav>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {g.name}.</span>
        <a href="#contenido">Volver arriba</a>
      </div>
    </footer>
  );
}
