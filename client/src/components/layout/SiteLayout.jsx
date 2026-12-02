import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Topbar from "@/components/layout/Topbar.jsx";
import SiteHeader from "@/components/layout/SiteHeader.jsx";
import SiteFooter from "@/components/layout/SiteFooter.jsx";
import FloatingContact from "@/components/layout/FloatingContact.jsx";

// Marco común de las 12 páginas. El movimiento se concentra en el recorrido de Inicio.
export default function SiteLayout() {
  const { pathname } = useLocation();
  return (
    <div className={`site-shell ${pathname === '/' ? 'is-home' : 'is-interior'}`}>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Topbar />
      <SiteHeader />
      <main id="contenido" tabIndex={-1}><Outlet /></main>
      <SiteFooter />
      <FloatingContact />
    </div>
  );
}
