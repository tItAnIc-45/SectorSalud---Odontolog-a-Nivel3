import React, { useEffect, useState } from "react";
import { Plus, Trash2, ShieldCheck, ShieldOff } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { useSite } from "@/context/SiteContext.jsx";
import { fmtHour, fmtLong, fmtShort, toISO } from "@/lib/dates.js";
import { Notice, PageHead } from "@/features/admin/ui.jsx";

function Detail({ id, onChanged }) {
  const { serviceOptions } = useSite();
  const [d, setD] = useState(null);
  const [t, setT] = useState({ service: "", notes: "", done_on: toISO(new Date()) });
  const [msg, setMsg] = useState(null);

  const load = () => api.admin.patient(id).then(setD).catch((e) => setMsg({ type: "error", text: friendlyError(e) }));
  useEffect(() => { setD(null); setMsg(null); load(); }, [id]); // eslint-disable-line
  if (!d) return <div className="panel"><Notice msg={msg} />{!msg && <p className="empty">Cargando…</p>}</div>;
  const { user } = d;

  async function add(e) {
    e.preventDefault(); setMsg(null);
    try { await api.admin.addTreatment(id, t); setT({ ...t, service: "", notes: "" }); setMsg({ type: "ok", text: "Tratamiento agregado al historial." }); load(); }
    catch (er) { setMsg({ type: "error", text: friendlyError(er) }); }
  }
  async function del(tr) {
    if (!window.confirm(`¿Eliminar “${tr.service}” del historial?`)) return;
    await api.admin.deleteTreatment(tr.id); load();
  }
  async function role() {
    const next = user.role === "admin" ? "patient" : "admin";
    if (!window.confirm(next === "admin" ? `¿Dar acceso de administrador a ${user.full_name}? Podrá cambiar toda la página y ver todos los pacientes.` : `¿Quitar el acceso de administrador a ${user.full_name}?`)) return;
    try { await api.admin.setRole(id, next); setMsg({ type: "ok", text: "Rol actualizado." }); load(); onChanged(); }
    catch (er) { setMsg({ type: "error", text: friendlyError(er) }); }
  }

  return (
    <div className="patient-detail">
      <section className="panel">
        <div className="editor-top">
          <div><h2>{user.full_name || "(sin nombre)"}</h2><p>{user.email}{user.phone && <> · <a className="plain-link" href={`tel:${user.phone}`}>{user.phone}</a></>}<br />Registrado el {fmtShort(user.created_at.slice(0, 10))}</p></div>
          <button className="btn-ghost" onClick={role}>{user.role === "admin" ? <><ShieldOff size={14} /> Quitar administrador</> : <><ShieldCheck size={14} /> Hacer administrador</>}</button>
        </div>
        {user.role === "admin" && <p className="form-info">Esta persona es administradora.</p>}
        <Notice msg={msg} />
      </section>

      <section className="panel">
        <h2>Historial de tratamientos</h2>
        <form className="treat-form" onSubmit={add}>
          <label className="field"><span className="lbl">Tratamiento</span>
            <input list="svc-opts" value={t.service} maxLength={100} onChange={(e) => setT({ ...t, service: e.target.value })} required />
            <datalist id="svc-opts">{serviceOptions.map((s) => <option key={s} value={s} />)}</datalist></label>
          <label className="field"><span className="lbl">Fecha</span><input type="date" value={t.done_on} onChange={(e) => setT({ ...t, done_on: e.target.value })} required /></label>
          <label className="field wide"><span className="lbl">Notas (opcional)</span><input value={t.notes} maxLength={600} onChange={(e) => setT({ ...t, notes: e.target.value })} /></label>
          <button className="btn btn-gold"><Plus size={16} /> Agregar</button>
        </form>
        {d.treatments.length ? <ul className="list">{d.treatments.map((tr) => (
          <li key={tr.id}><div><strong>{tr.service}</strong><small>{fmtShort(tr.done_on)}{tr.notes ? ` · ${tr.notes}` : ""}</small></div>
            <button className="row-icon danger" onClick={() => del(tr)} aria-label="Eliminar"><Trash2 size={15} /></button></li>
        ))}</ul> : <p className="empty">Aún no tiene tratamientos registrados.</p>}
      </section>

      <section className="panel">
        <h2>Citas</h2>
        {d.appointments.length ? <ul className="list">{d.appointments.map((a) => (
          <li key={a.id} className={a.status === "cancelled" ? "off" : ""}><div><strong>{fmtLong(a.day)} · {fmtHour(a.slot)}</strong><small>{a.service} · {a.status === "confirmed" ? "Confirmada" : "Cancelada"}</small></div></li>
        ))}</ul> : <p className="empty">Sin citas.</p>}
      </section>
    </div>
  );
}

export default function Patients() {
  const [q, setQ] = useState("");
  const [list, setList] = useState([]);
  const [sel, setSel] = useState(null);
  const load = () => api.admin.patients(q).then(setList).catch(() => setList([]));
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [q]); // eslint-disable-line

  return (
    <div className="admin-page">
      <PageHead title="Pacientes">Busca a un paciente para ver sus citas y registrar su historial de tratamientos.</PageHead>
      <div className="patients">
        <aside className="panel">
          <label className="field"><span className="lbl">Buscar</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, correo o celular" /></label>
          <ul className="pick-list">
            {list.map((u) => (
              <li key={u.id}><button className={sel === u.id ? "on" : ""} onClick={() => setSel(u.id)}>
                <strong>{u.full_name || u.email}</strong><small>{u.role === "admin" ? "Administrador · " : ""}{u.phone || u.email}</small></button></li>
            ))}
            {!list.length && <li className="empty">No se encontraron personas.</li>}
          </ul>
        </aside>
        {sel ? <Detail id={sel} onChanged={load} /> : <div className="panel"><p className="empty">Elige un paciente de la lista.</p></div>}
      </div>
    </div>
  );
}
