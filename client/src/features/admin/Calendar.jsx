import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, Mail, Save } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { useSite } from "@/context/SiteContext.jsx";
import { MONTHS, addDays, fmtHour, fmtLong, fromISO, pad, startOfWeek, toISO } from "@/lib/dates.js";
import { Notice, PageHead } from "@/features/admin/ui.jsx";
import {BRANCHES,getProfessionals} from '@shared/experience.js';

const WEEKDAYS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const STATUS_LABEL = { enviado: "Enviado", simulado: "Simulado", error: "Con error" };

// Calendario para quien designa los turnos: se ve el mes completo, quién tiene cada hora
// y se puede asignar una hora libre a un paciente. La base de datos impide turnos duplicados.
export default function Calendar() {
  const { serviceOptions,content } = useSite();
  const professionals=getProfessionals(content.professionals);
  const today = new Date(), todayISO = toISO(today);
  const [month, setMonth] = useState(todayISO.slice(0, 7));
  const [branch,setBranch]=useState('lima');
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(todayISO);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(null);           // { slot, user_id, service }
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notify, setNotify] = useState({ email: "", emails: [] });
  const [notifyMsg, setNotifyMsg] = useState(null);

  const load = useCallback(() => api.admin.calendar(month).then(setData).catch((e) => setMsg({ type: "error", text: friendlyError(e) })), [month]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.admin.patients("").then((p) => setPatients(p.filter((u) => u.role === "patient"))).catch(() => {});
    api.admin.notify().then(setNotify).catch(() => {});
  }, []);

  const byDay = useMemo(() => {
    const map = {};
    (data?.appointments || []).filter(a=>(a.branch_id||'lima')===branch).forEach((a) => { (map[a.day] ||= []).push(a); });
    return map;
  }, [data,branch]);
  const blocked = useMemo(() => Object.fromEntries((data?.blocked || []).map((b) => [b.day, b.reason || "Sin atención"])), [data]);

  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const gridStart = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const weeks = cells.slice(35).some((d) => d.getMonth() === m - 1) ? 6 : 5;
  const capacity = (d) => (data?.schedule?.[d.getDay()] || []).length;

  const goMonth = (n) => { const d = new Date(y, m - 1 + n, 1); setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); setForm(null); setMsg(null); };
  const pick = (iso) => { setSelected(iso); setForm(null); setMsg(null); };

  const dayAppts = byDay[selected] || [];
  const dayHours = data?.schedule?.[fromISO(selected).getDay()] || [];
  const isPast = (slot) => selected < todayISO || (selected === todayISO && slot <= `${pad(today.getHours())}:${pad(today.getMinutes())}`);

  async function assign(e) {
    e.preventDefault();
    if (!form.user_id) return setMsg({ type: "error", text: "Elige un paciente de la lista." });
    setBusy(true); setMsg(null);
    try {
      const a = await api.admin.assignAppointment({ user_id: Number(form.user_id), day: selected, slot: form.slot, service: form.service,branch_id:branch,professional_id:form.professional_id||'any' });
      setMsg({ type: "ok", text: `Turno asignado a ${a.full_name}. Le enviamos la confirmación por correo.` });
      setForm(null);
    } catch (er) { setMsg({ type: "error", text: friendlyError(er) }); setForm(null); }
    finally { setBusy(false); load(); api.admin.notify().then(setNotify).catch(() => {}); }
  }
  async function cancel(a) {
    if (!window.confirm(`¿Cancelar la cita de ${a.full_name} del ${fmtLong(a.day)} a las ${fmtHour(a.slot)}? La hora quedará libre.`)) return;
    try { await api.admin.cancelAppointment(a.id); setMsg({ type: "ok", text: "Cita cancelada. La hora quedó libre." }); }
    catch (er) { setMsg({ type: "error", text: friendlyError(er) }); }
    load(); api.admin.notify().then(setNotify).catch(() => {});
  }
  async function saveNotify(e) {
    e.preventDefault(); setNotifyMsg(null);
    try { const r = await api.admin.saveNotify(notify.email); setNotify(r); setNotifyMsg({ type: "ok", text: r.email ? "Guardado. Recibirá un aviso por cada cita nueva o cancelada." : "Guardado. No se enviarán avisos a la clínica." }); }
    catch (er) { setNotifyMsg({ type: "error", text: friendlyError(er) }); }
  }

  return (
    <div className="admin-page">
      <PageHead title="Calendario de turnos">Mira quién tiene cada hora y designa turnos sin riesgo de duplicarlos.</PageHead>
      <label className="field admin-branch-filter"><span className="lbl">Sede</span><select value={branch} onChange={e=>{setBranch(e.target.value);setForm(null);}}>{BRANCHES.map(b=><option key={b.id} value={b.id}>{b.city}</option>)}</select></label>

      <div className="cal-layout">
        <section className="panel cal" aria-label="Calendario del mes">
          <div className="cal-bar">
            <button onClick={() => goMonth(-1)} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
            <h2>{MONTHS[m - 1]} {y}</h2>
            <button onClick={() => goMonth(1)} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
            <button className="btn-ghost" onClick={() => { setMonth(todayISO.slice(0, 7)); pick(todayISO); }}>Hoy</button>
          </div>
          <div className="cal-grid" role="grid">
            {WEEKDAYS.map((d) => <div key={d} className="cal-dow" role="columnheader">{d}</div>)}
            {cells.slice(0, weeks * 7).map((d) => {
              const iso = toISO(d), inMonth = d.getMonth() === m - 1, n = (byDay[iso] || []).length, cap = capacity(d);
              const off = blocked[iso];
              const state = !inMonth ? "out" : off ? "blocked" : !cap ? "closed" : n >= cap ? "full" : n ? "some" : "empty";
              return (
                <button key={iso} role="gridcell" disabled={!inMonth}
                  className={`cal-cell ${state}${iso === selected ? " sel" : ""}${iso === todayISO ? " today" : ""}`}
                  aria-label={`${fmtLong(iso)}: ${off ? off : cap ? `${n} de ${cap} horas ocupadas` : "sin atención"}`}
                  aria-pressed={iso === selected} onClick={() => pick(iso)}>
                  <span className="cal-num">{d.getDate()}</span>
                  {inMonth && (off ? <small>Libre</small> : cap ? <>
                    <small>{n}/{cap}</small>
                    <i className="cal-bar-fill"><b style={{ width: `${Math.min(100, (n / cap) * 100)}%` }} /></i>
                  </> : null)}
                </button>
              );
            })}
          </div>
          <p className="cal-legend"><i className="dot some" /> Con citas <i className="dot full" /> Completo <i className="dot blocked" /> Día libre</p>
        </section>

        <section className="panel cal-day" aria-live="polite">
          <h2>{fmtLong(selected)}</h2>
          {blocked[selected] && <p className="muted">Día libre: {blocked[selected]}. No se reservan horas.</p>}
          <Notice msg={msg} />
          {!blocked[selected] && !dayHours.length && <p className="empty">Este día no hay atención. Puedes cambiar el horario en “Horarios y días libres”.</p>}
          {!blocked[selected] && (
            <ul className="cal-slots">
              {dayHours.map((slot) => {
                const a = dayAppts.find((x) => x.slot.slice(0, 5) === slot);
                return (
                  <li key={slot} className={a ? "taken" : ""}>
                    <strong>{fmtHour(slot)}</strong>
                    {a ? (
                      <div>
                        <span>{a.full_name}</span>
                        <small>{a.service} · {a.phone || a.email}{a.assigned_by ? " · designado por la clínica" : ""}</small>
                      </div>
                    ) : <span className="free">Libre</span>}
                    {a ? <button className="link-btn" onClick={() => cancel(a)}>Cancelar</button>
                      : <button className="btn-ghost" disabled={isPast(slot)} onClick={() => setForm({ slot, user_id: "", service: serviceOptions[0] })}><CalendarPlus size={14} /> Designar</button>}
                  </li>
                );
              })}
            </ul>
          )}

          {form && (
            <form className="assign-form" onSubmit={assign}>
              <h3>Designar turno de las {fmtHour(form.slot)}</h3>
              <label className="field"><span className="lbl">Paciente</span>
                <select value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })} required>
                  <option value="">Elige un paciente…</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name} · {p.phone || p.email}</option>)}
                </select>
              </label>
              <label className="field"><span className="lbl">Tratamiento</span>
                <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>{serviceOptions.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
              <div className="editor-actions">
                <label className="field"><span className="lbl">Profesional asignado</span><select value={form.professional_id||'any'} onChange={e=>setForm({...form,professional_id:e.target.value})}><option value="any">Pendiente de asignar</option>{professionals.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
                <button className="btn btn-gold" disabled={busy}>{busy ? "Asignando…" : "Confirmar turno"}</button>
                <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancelar</button>
              </div>
              {!patients.length && <p className="muted">Aún no hay pacientes registrados. El paciente debe crear su cuenta primero.</p>}
            </form>
          )}
        </section>
      </div>

      <section className="panel">
        <h2><Mail size={17} style={{ verticalAlign: "-3px" }} /> Avisos por correo</h2>
        <p className="muted">Cada cita nueva o cancelada llega a este correo. Además, el paciente recibe su confirmación con un archivo para agregarla a su calendario.</p>
        <form className="notify-form" onSubmit={saveNotify}>
          <label className="field"><span className="lbl">Correo de quien designa los turnos</span>
            <input type="email" value={notify.email} onChange={(e) => setNotify({ ...notify, email: e.target.value })} placeholder="recepcion@tuclinica.pe" />
          </label>
          <button className="btn-ghost"><Save size={15} /> Guardar</button>
        </form>
        <Notice msg={notifyMsg} />
        <div className="table-wrap mail-log" style={{ marginTop: 16 }}>
          <table className="table">
            <thead><tr><th>Fecha</th><th>Para</th><th>Asunto</th><th>Estado</th></tr></thead>
            <tbody>
              {notify.emails.map((e) => (
                <tr key={e.id}>
                  <td>{String(e.created_at).slice(0, 16).replace("T", " ")}</td><td>{e.to_addr}</td><td>{e.subject}</td>
                  <td><span className={`pill ${e.status}`} title={e.detail || ""}>{STATUS_LABEL[e.status] || e.status}</span></td>
                </tr>
              ))}
              {!notify.emails.length && <tr><td colSpan="4" className="empty">Todavía no se envió ningún correo.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ marginTop: 12 }}>“Simulado” significa que el servidor aún no tiene correo configurado (SMTP en el archivo <code>.env</code>): el aviso queda registrado aquí pero no sale a internet.</p>
      </section>
    </div>
  );
}
