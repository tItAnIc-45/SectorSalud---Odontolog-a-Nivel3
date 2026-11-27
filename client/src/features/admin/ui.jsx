import React, { useRef, useState } from "react";
import { ImagePlus, RotateCcw } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";

export const PageHead = ({ title, children }) => (
  <div className="admin-head"><div><h1>{title}</h1>{children && <p>{children}</p>}</div></div>
);

export function Notice({ msg }) {
  if (!msg?.text) return null;
  return <p className={msg.type === "ok" ? "form-info" : "form-error"} role="status">{msg.text}</p>;
}

// Campo de imagen: muestra la actual, permite subir una nueva o volver a la original.
export function ImageField({ label, value, defaultValue, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true); setErr("");
    try { onChange((await api.admin.upload(file)).url); }
    catch (er) { setErr(friendlyError(er)); }
    finally { setBusy(false); }
  }

  return (
    <div className="field image-field">
      <span className="lbl">{label}</span>
      <div className="img-row">
        <div className="img-thumb">{value ? <img src={value} alt="" /> : <span>Sin imagen</span>}</div>
        <div className="img-actions">
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pick} hidden />
          <button type="button" className="btn-ghost" onClick={() => input.current.click()} disabled={busy}><ImagePlus size={15} /> {busy ? "Subiendo…" : "Cambiar imagen"}</button>
          {value !== defaultValue && <button type="button" className="btn-ghost" onClick={() => onChange(defaultValue)}><RotateCcw size={14} /> Usar la original</button>}
          {err && <small className="err">{err}</small>}
          <small>JPG, PNG, WEBP o GIF · máximo 6 MB</small>
        </div>
      </div>
    </div>
  );
}
