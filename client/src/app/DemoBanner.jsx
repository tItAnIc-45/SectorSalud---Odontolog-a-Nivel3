import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass, RotateCcw, X } from "lucide-react";
import { USE_BACKEND } from "@/lib/config.js";
import { demoAccounts, resetDemo } from "@/lib/mockApi.js";
import { useAuth } from "@/context/AuthContext.jsx";

// Guía de la demostración: en este modo todo funciona de verdad, pero los datos viven solo en el navegador.
export default function DemoBanner() {
  const [open, setOpen] = useState(false);
  const { user, signIn, signOut } = useAuth();
  const nav = useNavigate();
  if (USE_BACKEND) return null;

  const go = async (role, to) => {
    const acc = demoAccounts.find((a) => a.label === role);
    if (user?.email !== acc.email) { if (user) await signOut(); await signIn({ email: acc.email, password: acc.password }); }
    setOpen(false); nav(to);
  };
  const reset = () => { if (window.confirm("¿Borrar los datos de prueba y volver a empezar?")) { resetDemo(); window.location.assign("/"); } };

  if (!open) return <button type="button" className="demo-fab" onClick={() => setOpen(true)}><Compass size={16} /> Probar la demo</button>;
  return (
    <aside className="demo-panel" aria-label="Guía de la demostración">
      <header><strong>Demostración interactiva</strong><button type="button" onClick={() => setOpen(false)} aria-label="Cerrar"><X size={16} /></button></header>
      <p>Todo funciona de verdad. Lo que hagas se guarda solo en este navegador.</p>
      <h3>Como visitante</h3>
      <div className="demo-links"><Link to="/blog" onClick={() => setOpen(false)}>Leer el blog</Link><Link to="/resultados" onClick={() => setOpen(false)}>Ver resultados</Link><Link to="/cita" onClick={() => setOpen(false)}>Cómo reservar</Link></div>
      <h3>Como paciente</h3>
      <div className="demo-links"><button type="button" onClick={() => go("Paciente", "/portal")}>Reservar y reprogramar una cita</button></div>
      <h3>Como administrador</h3>
      <div className="demo-links">
        <button type="button" onClick={() => go("Administrador", "/admin/blog")}>Publicar un artículo</button>
        <button type="button" onClick={() => go("Administrador", "/admin/contenido")}>Cambiar colores y textos</button>
        <button type="button" onClick={() => go("Administrador", "/admin/calendario")}>Ver el calendario de turnos</button>
        <button type="button" onClick={() => go("Administrador", "/admin/citas")}>Marcar asistencias</button>
      </div>
      <button type="button" className="demo-reset" onClick={reset}><RotateCcw size={13} /> Reiniciar la demo</button>
    </aside>
  );
}
