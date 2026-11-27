import React, { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff, Pencil, Trash2, Plus } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { useSite } from "@/context/SiteContext.jsx";
import { ICONS, iconFor } from "@/lib/icons.js";
import { Notice, PageHead } from "@/features/admin/ui.jsx";

const EMPTY = { icon: "Sparkles", title: "", text: "", visible: true };

function Form({ initial, onSave, onCancel, label }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState("");
  const Icon = iconFor(f.icon);
  async function submit(e) {
    e.preventDefault(); setErr("");
    try { await onSave(f); } catch (er) { setErr(friendlyError(er)); }
  }
  return (
    <form className="svc-form" onSubmit={submit}>
      <label className="field"><span className="lbl">Nombre</span><input value={f.title} maxLength={80} onChange={(e) => setF({ ...f, title: e.target.value })} required /></label>
      <label className="field"><span className="lbl">Descripción</span><textarea rows={2} maxLength={400} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
      <div className="field"><span className="lbl">Ícono</span>
        <div className="icon-pick">{Object.keys(ICONS).map((n) => { const I = ICONS[n]; return (
          <button type="button" key={n} className={f.icon === n ? "on" : ""} onClick={() => setF({ ...f, icon: n })} aria-label={n} aria-pressed={f.icon === n}><I size={20} /></button>
        ); })}</div>
      </div>
      <label className="switch"><input type="checkbox" checked={f.visible} onChange={(e) => setF({ ...f, visible: e.target.checked })} /><span>Mostrar en la página</span></label>
      {err && <p className="form-error">{err}</p>}
      <div className="editor-actions"><button className="btn btn-gold"><Icon size={16} /> {label}</button><button type="button" className="btn-ghost" onClick={onCancel}>Cancelar</button></div>
    </form>
  );
}

export default function Services() {
  const { reload } = useSite();
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null); // id | "new" | null
  const [msg, setMsg] = useState(null);

  const load = () => api.admin.services().then(setList).catch((e) => setMsg({ type: "error", text: friendlyError(e) }));
  useEffect(() => { load(); }, []);
  const done = async (text) => { setEditing(null); setMsg({ type: "ok", text }); await load(); reload(); };

  const move = async (i, d) => {
    const ids = list.map((s) => s.id); [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
    setList(await api.admin.reorderServices(ids)); reload();
  };
  const remove = async (s) => { if (window.confirm(`¿Eliminar “${s.title}”?`)) { await api.admin.deleteService(s.id); done("Tratamiento eliminado."); } };
  const toggle = async (s) => { await api.admin.updateService(s.id, { ...s, visible: !s.visible }); done(s.visible ? "Tratamiento oculto." : "Tratamiento visible."); };

  return (
    <div className="admin-page">
      <PageHead title="Tratamientos">Las tarjetas que aparecen en la sección “Especialidades”. También son las opciones al reservar una cita.</PageHead>
      <Notice msg={msg} />
      <div className="panel">
        {editing === "new"
          ? <Form initial={EMPTY} label="Agregar tratamiento" onCancel={() => setEditing(null)} onSave={async (f) => { await api.admin.createService(f); await done("Tratamiento agregado."); }} />
          : <button className="btn btn-gold" onClick={() => { setEditing("new"); setMsg(null); }}><Plus size={16} /> Nuevo tratamiento</button>}
      </div>

      <ul className="svc-list">
        {list.map((s, i) => { const Icon = iconFor(s.icon); return (
          <li key={s.id} className={s.visible ? "" : "hidden"}>
            {editing === s.id
              ? <Form initial={{ icon: s.icon, title: s.title, text: s.text, visible: !!s.visible }} label="Guardar cambios" onCancel={() => setEditing(null)}
                  onSave={async (f) => { await api.admin.updateService(s.id, f); await done("Cambios guardados."); }} />
              : <>
                <span className="svc-icon"><Icon size={20} /></span>
                <div className="svc-body"><strong>{s.title}{!s.visible && <em> · oculto</em>}</strong><small>{s.text}</small></div>
                <div className="row-actions">
                  <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir"><ArrowUp size={16} /></button>
                  <button onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Bajar"><ArrowDown size={16} /></button>
                  <button onClick={() => toggle(s)} aria-label={s.visible ? "Ocultar" : "Mostrar"}>{s.visible ? <Eye size={16} /> : <EyeOff size={16} />}</button>
                  <button onClick={() => { setEditing(s.id); setMsg(null); }} aria-label="Editar"><Pencil size={16} /></button>
                  <button onClick={() => remove(s)} aria-label="Eliminar" className="danger"><Trash2 size={16} /></button>
                </div>
              </>}
          </li>
        ); })}
      </ul>
    </div>
  );
}
