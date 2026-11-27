import React, { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, FileText, Stethoscope, CalendarDays, CalendarRange, Users, Clock, KeyRound, ExternalLink, LogOut, Menu, X, Newspaper } from "lucide-react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useSite } from "@/context/SiteContext.jsx";

const LINKS = [
  { to: "/admin", end: true, icon: LayoutDashboard, label: "Resumen" },
  { to: "/admin/contenido", icon: FileText, label: "Contenido del sitio" },
  { to: "/admin/blog", icon: Newspaper, label: "Blog" },
  { to: "/admin/tratamientos", icon: Stethoscope, label: "Tratamientos" },
  { to: "/admin/calendario", icon: CalendarRange, label: "Calendario de turnos" },
  { to: "/admin/citas", icon: CalendarDays, label: "Lista de citas" },
  { to: "/admin/pacientes", icon: Users, label: "Pacientes" },
  { to: "/admin/horarios", icon: Clock, label: "Horarios y días libres" },
  { to: "/admin/cuenta", icon: KeyRound, label: "Mi cuenta" }
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { content } = useSite();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const logout = async () => { await signOut(); nav("/"); };

  return (
    <div className="admin">
      <aside className={open ? "admin-side open" : "admin-side"}>
        <div className="admin-brand">
          <img src={content.general.logo} alt={content.general.name} />
          <small>Panel de control</small>
        </div>
        <nav onClick={() => setOpen(false)}>
          {LINKS.map(({ to, end, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "on" : "")}><Icon size={17} /> {label}</NavLink>
          ))}
        </nav>
        <div className="admin-side-foot">
          <Link to="/" target="_blank"><ExternalLink size={15} /> Ver la página</Link>
          <Link to="/portal">Ver portal de pacientes</Link>
          <button onClick={logout}><LogOut size={15} /> Salir</button>
          <small>{user?.email}</small>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-mobilebar">
          <button onClick={() => setOpen(!open)} aria-label="Abrir menú">{open ? <X /> : <Menu />}</button>
          <strong>Panel de control</strong>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
