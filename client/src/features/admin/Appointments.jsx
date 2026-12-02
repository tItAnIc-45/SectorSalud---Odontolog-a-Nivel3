import React, { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { addDays, fmtHour, fmtLong, toISO } from "@/lib/dates.js";
import { Notice, PageHead } from "@/features/admin/ui.jsx";
import {BRANCHES,STAFF_IDS} from '@shared/experience.js';
const branchName=id=>BRANCHES.find(b=>b.id===(id||'lima'))?.city||id;
const professionalName=id=>id&&id!=='any'?`Perfil ${STAFF_IDS.indexOf(id)+1}`:'Pendiente de asignar';

const STATUS = { confirmed: "Pendiente", arrived:"Llegó", in_consultation:"En consulta", completed: "Asistió", no_show: "No asistió", cancelled: "Cancelada" };
const FILTERS = [["active", "Todas las activas"], ["confirmed", "Pendientes"], ["completed", "Asistieron"], ["no_show", "No asistieron"], ["cancelled", "Canceladas"], ["", "Todas"]];

// Archivo .csv con tilde y separador de punto y coma: se abre directo en Excel.
function exportCsv(rows) {
  const head = ["Fecha", "Hora", "Paciente", "Teléfono", "Correo", "Tratamiento", "Sede","Profesional","Estado"];
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const body = rows.map((a) => [a.day, a.slot, a.full_name, a.phone, a.email, a.service,branchName(a.branch_id),professionalName(a.professional_id), STATUS[a.workflow_stage||a.status]||STATUS[a.status]].map(q).join(";"));
  const blob = new Blob(["﻿" + [head.map(q).join(";"), ...body].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = `citas-${toISO(new Date())}.csv`; a.click(); URL.revokeObjectURL(url);
}

export default function Appointments() {
  const today = new Date();
  const [from, setFrom] = useState(toISO(today));
  const [to, setTo] = useState(toISO(addDays(today, 30)));
  const [status, setStatus] = useState("active");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState(null);
  const [specialists,setSpecialists]=useState([]),[assigning,setAssigning]=useState(null);
  useEffect(()=>{api.admin.specialists().then(setSpecialists).catch(e=>setMsg({type:'error',text:friendlyError(e)}));},[]);

  const load = () => api.admin.appointments({ from, to, status }).then(setRows).catch((e) => setMsg({ type: "error", text: friendlyError(e) }));
  useEffect(() => { load(); }, [from, to, status]); // eslint-disable-line

  const shown = useMemo(() => {
    const t = search.trim().toLowerCase();
    return t ? rows.filter((a) => `${a.full_name} ${a.phone} ${a.email} ${a.service} ${branchName(a.branch_id)}`.toLowerCase().includes(t)) : rows;
  }, [rows, search]);

  async function mark(a, next) {
    try { await api.admin.setAppointmentStatus(a.id, next); setMsg({ type: "ok", text: next === "confirmed" ? "Cita marcada como pendiente." : `Cita de ${a.full_name} marcada: ${STATUS[next].toLowerCase()}.` }); load(); }
    catch (e) { setMsg({ type: "error", text: friendlyError(e) }); }
  }
  async function cancel(a) {
    if (!window.confirm(`¿Cancelar la cita de ${a.full_name} del ${fmtLong(a.day)} a las ${fmtHour(a.slot)}?`)) return;
    try { await api.admin.cancelAppointment(a.id); setMsg({ type: "ok", text: "Cita cancelada. La hora quedó libre." }); load(); }
    catch (e) { setMsg({ type: "error", text: friendlyError(e) }); }
  }
  async function assign(a,professional_id){setAssigning(a.id);try{await api.admin.assignProfessional(a.id,professional_id);setMsg({type:'ok',text:'Profesional actualizado. La cita aparecerá en su agenda.'});await load();}catch(e){setMsg({type:'error',text:friendlyError(e)});}finally{setAssigning(null);}}

  return (
    <div className="admin-page">
      <PageHead title="Citas">Busca, filtra y marca quién asistió. Descarga la lista para Excel.</PageHead>
      <div className="panel filters">
        <label className="field"><span className="lbl">Desde</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="field"><span className="lbl">Hasta</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <label className="field"><span className="lbl">Estado</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>{FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="field grow"><span className="lbl">Buscar</span><input type="search" placeholder="Nombre, teléfono o tratamiento" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
        <button className="btn btn-ghost" onClick={() => exportCsv(shown)} disabled={!shown.length}><Download size={16} /> Descargar Excel</button>
      </div>
      <Notice msg={msg} />
      <p className="count-note">{shown.length} {shown.length === 1 ? "cita" : "citas"}</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Contacto</th><th>Tratamiento</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a.id} className={a.status === "cancelled" ? "off" : ""}>
                <td>{fmtLong(a.day)}</td><td className="nowrap">{fmtHour(a.slot)}</td><td><strong>{a.full_name}</strong></td>
                <td>{a.phone && <a className="plain-link" href={`tel:${a.phone}`}>{a.phone}</a>}<br /><small>{a.email}</small></td>
                <td>{a.service}<br/><small>{branchName(a.branch_id)} · {professionalName(a.professional_id)}</small>{a.status==='confirmed'&&<select className="admin-professional-select" aria-label={`Profesional de ${a.full_name}`} disabled={assigning===a.id} value={a.professional_id||'any'} onChange={e=>assign(a,e.target.value)}><option value="any">Pendiente de asignar</option>{a.professional_id&&a.professional_id!=='any'&&!specialists.some(u=>u.active&&u.professional_id===a.professional_id)&&<option disabled value={a.professional_id}>{professionalName(a.professional_id)} · Sin acceso</option>}{specialists.filter(u=>u.active).map(u=><option key={u.id} value={u.professional_id}>{u.full_name}</option>)}</select>}</td><td><span className={`pill ${a.workflow_stage||a.status}`}>{STATUS[a.workflow_stage||a.status]||STATUS[a.status]}</span></td>
                <td><div className="row-actions">
                  {a.status === "confirmed" && <><button className="link-btn" onClick={() => mark(a, "completed")}>Asistió</button><button className="link-btn" onClick={() => mark(a, "no_show")}>No asistió</button><button className="link-btn danger" onClick={() => cancel(a)}>Cancelar</button></>}
                  {(a.status === "completed" || a.status === "no_show") && <button className="link-btn" onClick={() => mark(a, "confirmed")}>Deshacer</button>}
                </div></td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan="7" className="empty">No hay citas con esos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
