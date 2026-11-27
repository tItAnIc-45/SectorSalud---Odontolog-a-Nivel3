import React, { useState } from "react";
import { api, friendlyError } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { Notice, PageHead } from "@/features/admin/ui.jsx";

export default function Account() {
  const { user } = useAuth();
  const [f, setF] = useState({ current: "", next: "", again: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setMsg(null);
    if (f.next !== f.again) return setMsg({ type: "error", text: "Las contraseñas nuevas no coinciden." });
    setBusy(true);
    try { await api.changePassword(f.current, f.next); setF({ current: "", next: "", again: "" }); setMsg({ type: "ok", text: "Contraseña cambiada." }); }
    catch (er) { setMsg({ type: "error", text: friendlyError(er) }); }
    finally { setBusy(false); }
  }

  return (
    <div className="admin-page">
      <PageHead title="Mi cuenta">Datos de acceso del administrador.</PageHead>
      <form className="panel narrow" onSubmit={submit}>
        <p><strong>{user.full_name}</strong><br /><span className="muted">{user.email}</span></p>
        <h2>Cambiar contraseña</h2>
        <label className="field"><span className="lbl">Contraseña actual</span><input type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} required /></label>
        <label className="field"><span className="lbl">Contraseña nueva (mínimo 8 caracteres)</span><input type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} required /></label>
        <label className="field"><span className="lbl">Repite la contraseña nueva</span><input type="password" autoComplete="new-password" value={f.again} onChange={(e) => setF({ ...f, again: e.target.value })} required /></label>
        <Notice msg={msg} />
        <div className="editor-actions"><button className="btn btn-gold" disabled={busy}>{busy ? "Guardando…" : "Cambiar contraseña"}</button></div>
      </form>
    </div>
  );
}
