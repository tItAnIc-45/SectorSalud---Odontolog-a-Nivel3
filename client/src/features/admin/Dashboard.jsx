import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Users, CalendarCheck, FileText, Clock, Stethoscope } from "lucide-react";
import { api } from "@/lib/api.js";
import { addDays, fmtChip, fmtHour, startOfWeek, toISO } from "@/lib/dates.js";
import { PageHead } from "@/features/admin/ui.jsx";

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [week, setWeek] = useState(null);
  const [next, setNext] = useState([]);
  useEffect(() => {
    api.admin.stats().then(setS).catch(() => setS({ patients: 0, today: 0, upcoming: 0, todayList: [] }));
    const mon = startOfWeek(new Date());
    api.admin.appointments({ from: toISO(mon), to: toISO(addDays(mon, 5)), status: "confirmed" })
      .then((list) => setWeek(DAYS.map((d, i) => ({ d, n: list.filter((a) => a.day === toISO(addDays(mon, i))).length, iso: toISO(addDays(mon, i)) })))).catch(() => setWeek([]));
    api.admin.appointments({ from: toISO(new Date()), to: toISO(addDays(new Date(), 30)), status: "confirmed" }).then((l) => setNext(l.slice(0, 5))).catch(() => {});
  }, []);
  const max = Math.max(4, ...(week || []).map((w) => w.n));

  return (
    <div className="admin-page">
      <PageHead title="Resumen">Lo más importante de tu clínica de un vistazo.</PageHead>
      <div className="stat-grid">
        <div className="stat"><CalendarCheck /><strong>{s?.today ?? "–"}</strong><span>Citas hoy</span></div>
        <div className="stat"><CalendarDays /><strong>{s?.upcoming ?? "–"}</strong><span>Citas pendientes</span></div>
        <div className="stat"><Users /><strong>{s?.patients ?? "–"}</strong><span>Pacientes registrados</span></div>
      </div>

      <div className="admin-cols">
        <section className="panel">
          <h2>Ocupación de esta semana</h2>
          {week?.length ? (
            <div className="bars" role="img" aria-label="Citas por día de esta semana">
              {week.map((w) => (
                <div key={w.d} className={w.iso === toISO(new Date()) ? "bar today" : "bar"}>
                  <span className="bar-n">{w.n}</span>
                  <i style={{ height: `${Math.max(6, (w.n / max) * 100)}%` }} />
                  <small>{w.d}</small>
                </div>
              ))}
            </div>
          ) : <p className="empty">Cargando…</p>}
          <h2 className="mt">Citas de hoy</h2>
          {s?.todayList?.length ? (
            <ul className="list">{s.todayList.map((a) => (
              <li key={a.id}><div><strong>{fmtHour(a.slot)} · {a.full_name}</strong><small>{a.service} · {a.phone}</small></div></li>
            ))}</ul>
          ) : <p className="empty">No hay citas para hoy.</p>}
        </section>
        <section className="panel">
          <h2>Próximas citas</h2>
          {next.length ? <ul className="list">{next.map((a) => (
            <li key={a.id}><div><strong>{fmtChip(a.day)} · {fmtHour(a.slot)}</strong><small>{a.full_name} · {a.service}</small></div></li>
          ))}</ul> : <p className="empty">Todavía no hay citas próximas.</p>}
          <h2 className="mt">¿Qué quieres hacer?</h2>
          <div className="quick">
            <Link to="/admin/calendario"><CalendarDays size={18} /> Ver el calendario y designar turnos</Link>
            <Link to="/admin/contenido"><FileText size={18} /> Cambiar textos e imágenes de la página</Link>
            <Link to="/admin/tratamientos"><Stethoscope size={18} /> Editar los tratamientos</Link>
            <Link to="/admin/horarios"><Clock size={18} /> Cambiar horarios o bloquear un día</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
