import React, { useEffect, useState } from "react";
import { Save, Trash2, CalendarOff } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { useSite } from "@/context/SiteContext.jsx";
import { fmtLong, toISO } from "@/lib/dates.js";
import { Notice, PageHead } from "@/features/admin/ui.jsx";

const DAYS = [[1, "Lunes"], [2, "Martes"], [3, "Miércoles"], [4, "Jueves"], [5, "Viernes"], [6, "Sábado"], [0, "Domingo"]];

export default function Schedule() {
  const { reload } = useSite();
  const [hours, setHours] = useState(null);
  const [weeks, setWeeks] = useState(6);
  const [blocked, setBlocked] = useState([]);
  const [b, setB] = useState({ day: "", reason: "" });
  const [msg, setMsg] = useState(null);
  const [bmsg, setBmsg] = useState(null);

  useEffect(() => {
    api.admin.schedule().then(({ schedule, weeksAhead }) => {
      setHours(Object.fromEntries(Object.entries(schedule).map(([k, v]) => [k, v.join(", ")]))); setWeeks(weeksAhead);
    }).catch((e) => setMsg({ type: "error", text: friendlyError(e) }));
    api.admin.blocked().then(setBlocked).catch(() => {});
  }, []);

  async function save(e) {
    e.preventDefault(); setMsg(null);
    const schedule = Object.fromEntries(Object.entries(hours).map(([k, v]) => [k, v.split(/[,\s]+/).filter(Boolean).map((h) => (/^\d:\d{2}$/.test(h) ? "0" + h : h))]));
    try { await api.admin.saveSchedule(schedule, Number(weeks)); await reload(); setMsg({ type: "ok", text: "Horario guardado. Los pacientes ya ven las nuevas horas." }); }
    catch (er) { setMsg({ type: "error", text: friendlyError(er) }); }
  }
  async function block(e) {
    e.preventDefault(); setBmsg(null);
    try { setBlocked(await api.admin.block(b.day, b.reason)); setB({ day: "", reason: "" }); setBmsg({ type: "ok", text: "Día bloqueado." }); }
    catch (er) { setBmsg({ type: "error", text: friendlyError(er) }); }
  }

  return (
    <div className="admin-page">
      <PageHead title="Horarios y días libres">Define a qué horas atiendes y bloquea los días en que no habrá atención.</PageHead>

      <form className="panel" onSubmit={save}>
        <h2>Horario semanal</h2>
        <p className="muted">Escribe la hora de inicio de cada cita de 1 hora, separadas por comas (ej. <code>09:00, 10:00, 15:00</code>). Deja vacío un día en que no atiendes.</p>
        {hours && DAYS.map(([i, name]) => (
          <label key={i} className="field day-row"><span className="lbl">{name}</span>
            <input value={hours[i] ?? ""} onChange={(e) => setHours({ ...hours, [i]: e.target.value })} placeholder="Cerrado" /></label>
        ))}
        <label className="field day-row"><span className="lbl">Reservas hasta</span>
          <span className="inline"><input type="number" min="1" max="26" value={weeks} onChange={(e) => setWeeks(e.target.value)} style={{ width: 90 }} /> semanas por adelantado</span></label>
        <Notice msg={msg} />
        <div className="editor-actions"><button className="btn btn-gold"><Save size={16} /> Guardar horario</button></div>
      </form>

      <section className="panel">
        <h2>Días sin atención</h2>
        <p className="muted">Feriados, vacaciones, etc. El portal los muestra como “Sin atención”.</p>
        <form className="treat-form" onSubmit={block}>
          <label className="field"><span className="lbl">Día</span><input type="date" min={toISO(new Date())} value={b.day} onChange={(e) => setB({ ...b, day: e.target.value })} required /></label>
          <label className="field wide"><span className="lbl">Motivo (opcional)</span><input value={b.reason} maxLength={100} onChange={(e) => setB({ ...b, reason: e.target.value })} placeholder="Feriado, capacitación…" /></label>
          <button className="btn btn-dark"><CalendarOff size={16} /> Bloquear</button>
        </form>
        <Notice msg={bmsg} />
        {blocked.length ? <ul className="list">{blocked.map((d) => (
          <li key={d.day}><div><strong>{fmtLong(d.day)}</strong><small>{d.reason || "Sin atención"}</small></div>
            <button className="row-icon danger" onClick={async () => setBlocked(await api.admin.unblock(d.day))} aria-label="Quitar bloqueo"><Trash2 size={15} /></button></li>
        ))}</ul> : <p className="empty">No hay días bloqueados.</p>}
      </section>
    </div>
  );
}
