import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { fmtShort } from "@/lib/dates.js";
import { ImageField, Notice, PageHead } from "@/features/admin/ui.jsx";

const EMPTY = { title: "", category: "", excerpt: "", body: "", image: "", published: true };

function Form({ initial, label, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr("");
    try { await onSave(f); } catch (er) { setErr(friendlyError(er)); }
  }
  return (
    <form className="svc-form post-form" onSubmit={submit}>
      <label className="field"><span className="lbl">Título</span><input value={f.title} maxLength={150} onChange={set("title")} required /></label>
      <div className="two-cols">
        <label className="field"><span className="lbl">Categoría</span><input value={f.category} maxLength={40} onChange={set("category")} placeholder="Ejemplo: Prevención" /></label>
        <label className="switch"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /><span>Publicado en el blog</span></label>
      </div>
      <label className="field"><span className="lbl">Resumen (aparece en la tarjeta)</span><textarea rows={2} maxLength={300} value={f.excerpt} onChange={set("excerpt")} /></label>
      <label className="field"><span className="lbl">Contenido (deja una línea en blanco entre párrafos)</span><textarea rows={10} value={f.body} onChange={set("body")} required /></label>
      <ImageField label="Imagen del artículo" value={f.image} defaultValue="" onChange={(url) => setF({ ...f, image: url })} />
      {err && <p className="form-error">{err}</p>}
      <div className="editor-actions"><button className="btn btn-lime">{label}</button><button type="button" className="btn-ghost" onClick={onCancel}>Cancelar</button></div>
    </form>
  );
}

export default function BlogAdmin() {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null); // id | "new" | null
  const [msg, setMsg] = useState(null);

  const load = () => api.admin.posts().then(setList).catch((e) => setMsg({ type: "error", text: friendlyError(e) }));
  useEffect(() => { load(); }, []);
  const done = async (text) => { setEditing(null); setMsg({ type: "ok", text }); await load(); };
  const remove = async (p) => { if (window.confirm(`¿Eliminar “${p.title}”? No se puede deshacer.`)) { await api.admin.deletePost(p.id); done("Artículo eliminado."); } };
  const toggle = async (p) => { await api.admin.updatePost(p.id, { ...p, published: !p.published }); done(p.published ? "Artículo oculto del blog." : "Artículo publicado."); };

  return (
    <div className="admin-page">
      <PageHead title="Blog">Escribe, edita y publica los artículos que aparecen en la página Blog y en el inicio.</PageHead>
      <Notice msg={msg} />
      <div className="panel">
        {editing === "new"
          ? <Form initial={EMPTY} label="Publicar artículo" onCancel={() => setEditing(null)} onSave={async (f) => { await api.admin.createPost(f); await done("Artículo creado."); }} />
          : <button className="btn btn-lime" onClick={() => { setEditing("new"); setMsg(null); }}><Plus size={16} /> Nuevo artículo</button>}
      </div>
      <ul className="svc-list">
        {list.map((p) => (
          <li key={p.id} className={p.published ? "" : "hidden"}>
            {editing === p.id
              ? <Form initial={{ title: p.title, category: p.category, excerpt: p.excerpt, body: p.body, image: p.image, published: !!p.published }} label="Guardar cambios" onCancel={() => setEditing(null)}
                  onSave={async (f) => { await api.admin.updatePost(p.id, f); await done("Cambios guardados."); }} />
              : <>
                <div className="svc-body"><strong>{p.title}{!p.published && <em> · borrador</em>}</strong><small>{p.category || "Sin categoría"} · {fmtShort(String(p.published_at).slice(0, 10))}</small></div>
                <div className="row-actions">
                  <button onClick={() => toggle(p)} aria-label={p.published ? "Ocultar" : "Publicar"}>{p.published ? <Eye size={16} /> : <EyeOff size={16} />}</button>
                  <button onClick={() => { setEditing(p.id); setMsg(null); }} aria-label="Editar"><Pencil size={16} /></button>
                  <button onClick={() => remove(p)} aria-label="Eliminar" className="danger"><Trash2 size={16} /></button>
                </div>
              </>}
          </li>
        ))}
        {list.length === 0 && <li><div className="svc-body"><small>Todavía no hay artículos. Crea el primero con el botón de arriba.</small></div></li>}
      </ul>
    </div>
  );
}
