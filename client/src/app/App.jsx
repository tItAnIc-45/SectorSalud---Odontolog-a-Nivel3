import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout.jsx";
import BlogPost from "@/features/blog/BlogPost.jsx";
import BlogAdmin from "@/features/admin/Blog.jsx";
import { Home, Tratamientos, Equipo, Planes, Visita, Preguntas, Cita, Privacidad } from "@/pages/pages.jsx";
import AuthPage from "@/features/auth/AuthPage.jsx";
import PortalPage from "@/features/portal/PortalPage.jsx";
import AdminLayout from "@/features/admin/AdminLayout.jsx";
import Dashboard from "@/features/admin/Dashboard.jsx";
import ContentEditor from "@/features/admin/ContentEditor.jsx";
import Services from "@/features/admin/Services.jsx";
import Calendar from "@/features/admin/Calendar.jsx";
import Appointments from "@/features/admin/Appointments.jsx";
import Patients from "@/features/admin/Patients.jsx";
import Schedule from "@/features/admin/Schedule.jsx";
import Account from "@/features/admin/Account.jsx";
import DemoBanner from "@/app/DemoBanner.jsx";
import { RequireAuth, RequireAdmin, RequirePatient, RequireSpecialist } from "@/context/AuthContext.jsx";
import ProfilePage from '@/features/auth/ProfilePage.jsx';
import SpecialistPage from '@/features/specialist/SpecialistPage.jsx';
import Specialists from '@/features/admin/Specialists.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); else { const timer=setTimeout(()=>document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'}),80);return()=>clearTimeout(timer); } }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <DemoBanner />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/nosotros" element={<Navigate to="/" replace />} />
          <Route path="/tratamientos" element={<Tratamientos />} />
          <Route path="/equipo" element={<Equipo />} />
          <Route path="/resultados" element={<Navigate to="/" replace />} />
          <Route path="/planes" element={<Planes />} />
          <Route path="/primera-visita" element={<Visita />} />
          <Route path="/blog" element={<Navigate to="/#articulos" replace />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/preguntas" element={<Preguntas />} />
          <Route path="/contacto" element={<Navigate to="/#sedes" replace />} />
          <Route path="/cita" element={<Cita />} />
          <Route path="/privacidad" element={<Privacidad />} />
        </Route>
        <Route path="/acceso" element={<AuthPage />} />
        <Route path="/portal" element={<RequirePatient><PortalPage /></RequirePatient>} />
        <Route path="/mis-datos" element={<RequireAuth><ProfilePage/></RequireAuth>}/>
        <Route path="/especialista" element={<RequireSpecialist><SpecialistPage/></RequireSpecialist>}/>
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="contenido" element={<ContentEditor />} />
          <Route path="blog" element={<BlogAdmin />} />
          <Route path="tratamientos" element={<Services />} />
          <Route path="calendario" element={<Calendar />} />
          <Route path="citas" element={<Appointments />} />
          <Route path="pacientes" element={<Patients />} />
          <Route path="especialistas" element={<Specialists/>}/>
          <Route path="horarios" element={<Schedule />} />
          <Route path="cuenta" element={<Account />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
