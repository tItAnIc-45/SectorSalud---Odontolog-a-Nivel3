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
    if (user?.email !== acc.email) { if (user) await signOut(); await signIn(acc); }
    setOpen(false); nav(to);
  };
  const reset = () => { if (window.confirm("¿Borrar los datos de prueba y volver a empezar?")) { resetDemo(); window.location.assign("/"); } };

  if (!open) return <button type="button" className="demo-fab" aria-label="Probar la demo" title="Probar la demo" onClick={() => setOpen(true)}><Compass size={16} /><span>Probar la demo</span></button>;
  return (
    <aside className="demo-panel" aria-label="Guía de la demostración">
      <header><strong>Demostración interactiva</strong><button type="button" onClick={() => setOpen(false)} aria-label="Cerrar"><X size={16} /></button></header>
      <p>Explora con datos de prueba. Los cambios se guardan solo en este navegador: no se envían correos ni se crean citas reales.</p>
      <ol><li>Explora el mapa de sedes y selecciona un personaje del equipo.</li><li>Agenda una cita con datos de prueba y descarga su PDF, sin crear una cuenta.</li><li>Entra como administrador para gestionar las sedes, las fichas y la Apariencia. Prueba los colores antes de guardar.</li></ol><h3>Como visitante</h3>
      <div className="demo-links"><Link to="/#sedes" onClick={() => setOpen(false)}>Explorar las sedes</Link><Link to="/equipo" onClick={() => setOpen(false)}>Seleccionar un perfil</Link><Link to="/cita" onClick={() => setOpen(false)}>Probar la reserva y el PDF</Link></div>
      <h3>Como paciente</h3>
      <div className="demo-links"><button type="button" onClick={() => go("Paciente", "/portal")}>Reservar y reprogramar una cita</button></div>
      <h3>Como administrador</h3>
      <div className="demo-links"><button type="button" onClick={() => go('Especialista','/especialista')}>Explorar la agenda de especialista</button></div>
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
