import React, { useEffect, useState } from "react";
import { ExternalLink, Save, RotateCcw } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { useSite } from "@/context/SiteContext.jsx";
import { ImageField, Notice, PageHead } from "@/features/admin/ui.jsx";

const ANCHOR = { hero: "", intro: "nosotros", servicesHead: "tratamientos", feature: "", results: "resultados", stats: "resultados", process: "primera-visita", team: "equipo", plans: "planes", tips: "primera-visita", faq: "preguntas", appointment: "cita", contact: "contacto", pages: "", cta: "", legal: "privacidad", theme: "" };

export default function ContentEditor() {
  const { reload } = useSite();
  const [data, setData] = useState(null);
  const [key, setKey] = useState("general");
  const [form, setForm] = useState({});
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.admin.content().then((d) => { setData(d); setForm(d.values.general); }).catch((e) => setMsg({ type: "error", text: friendlyError(e) })); }, []);
  if (!data) return <div className="admin-page"><Notice msg={msg} />{!msg && <p className="empty">Cargando…</p>}</div>;

  const section = data.sections.find((s) => s.key === key);
  const choose = (k) => {
    if (k === key) return;
    if (dirty && !window.confirm("Tienes cambios sin guardar. ¿Cambiar de sección y descartarlos?")) return;
    setKey(k); setForm(data.values[k]); setDirty(false); setMsg(null);
  };
  const set = (f, v) => { setForm((x) => ({ ...x, [f]: v })); setDirty(true); setMsg(null); };

  async function save() {
    setBusy(true); setMsg(null);
    try {
      const saved = await api.admin.saveSection(key, form);
      setData((d) => ({ ...d, values: { ...d.values, [key]: saved } })); setForm(saved); setDirty(false);
      await reload();
      setMsg({ type: "ok", text: "Cambios guardados. Ya se ven en la página." });
    } catch (e) { setMsg({ type: "error", text: friendlyError(e) }); }
    finally { setBusy(false); }
  }
  async function reset() {
    if (!window.confirm("¿Volver esta sección a sus textos e imágenes originales?")) return;
    try {
      const v = await api.admin.resetSection(key);
      setData((d) => ({ ...d, values: { ...d.values, [key]: v } })); setForm(v); setDirty(false); await reload();
      setMsg({ type: "ok", text: "Sección restaurada." });
    } catch (e) { setMsg({ type: "error", text: friendlyError(e) }); }
  }

  return (
    <div className="admin-page">
      <PageHead title="Contenido del sitio">Elige una sección, cambia lo que quieras y guarda. Los cambios se ven al instante en la página.</PageHead>
      <div className="editor">
        <ul className="section-list">
          {data.sections.map((s) => (
            <li key={s.key}><button className={s.key === key ? "on" : ""} onClick={() => choose(s.key)}>{s.label}{data.values[s.key].visible === false && <em> · oculta</em>}</button></li>
          ))}
        </ul>

        <div className="editor-form panel">
          <div className="editor-top">
            <div><h2>{section.label}</h2><p>{section.help}</p></div>
            <a className="btn-ghost" href={`/${ANCHOR[key] || ""}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Ver en la página</a>
          </div>

          {section.fields.map((f) => {
            const v = form[f.key] ?? "";
            if (f.type === "bool") return (
              <label key={f.key} className="switch"><input type="checkbox" checked={form[f.key] === true} onChange={(e) => set(f.key, e.target.checked)} /><span>{f.label}</span></label>
            );
            if (f.type === "select") return (
              <label key={f.key} className="field"><span className="lbl">{f.label}</span>
                <select value={v} onChange={(e) => set(f.key, e.target.value)}>{f.options.map(([val, name]) => <option key={val} value={val}>{name}</option>)}</select>
              </label>
            );
            if (f.type === "image") return <ImageField key={f.key} label={f.label} value={v} defaultValue={f.default} onChange={(url) => set(f.key, url)} />;
            return (
              <label key={f.key} className="field"><span className="lbl">{f.label}</span>
                {f.type === "textarea"
                  ? <textarea rows={3} value={v} maxLength={1500} onChange={(e) => set(f.key, e.target.value)} />
                  : <input value={v} maxLength={300} placeholder={f.type === "url" ? "https://" : ""} onChange={(e) => set(f.key, e.target.value)} />}
              </label>
            );
          })}

          <Notice msg={msg} />
          <div className="editor-actions">
            <button className="btn btn-gold" onClick={save} disabled={busy || !dirty}><Save size={16} /> {busy ? "Guardando…" : "Guardar cambios"}</button>
            <button className="btn-ghost" onClick={reset}><RotateCcw size={14} /> Restaurar sección</button>
            {dirty && <small className="dirty">Cambios sin guardar</small>}
          </div>
        </div>
      </div>
    </div>
  );
}
