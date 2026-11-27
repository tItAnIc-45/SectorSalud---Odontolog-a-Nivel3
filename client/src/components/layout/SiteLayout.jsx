import React, { useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useReveal } from "@/hooks/useReveal.js";
import Topbar from "@/components/layout/Topbar.jsx";
import SiteHeader from "@/components/layout/SiteHeader.jsx";
import SiteFooter from "@/components/layout/SiteFooter.jsx";
import FloatingContact from "@/components/layout/FloatingContact.jsx";

// Marco común de todas las páginas públicas. Reinicia las animaciones de aparición en cada página.
export default function SiteLayout() {
  const shell = useRef(null);
  const { pathname } = useLocation();
  useReveal(shell, pathname);
  return (
    <div className="site-shell" ref={shell}>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Topbar />
      <SiteHeader />
      <main id="contenido"><Outlet /></main>
      <SiteFooter />
      <FloatingContact />
    </div>
  );
}
