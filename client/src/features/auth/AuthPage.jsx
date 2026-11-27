import React, { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, ArrowUpRight } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { friendlyError } from "@/lib/api.js";
import { USE_BACKEND } from "@/lib/config.js";
import { demoAccounts } from "@/lib/mockApi.js";

const normalizePhone = (v) => v.replace(/[\s-]/g, "").replace(/^\+?51/, "");

export default function Auth() {
  const { user, loading, signIn, signUp } = useAuth();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = params.get("modo") === "ingreso" ? "ingreso" : "registro";
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", password: "", consent: false });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  // Si ya tiene sesión, va directo a su portal.
  if (!loading && user) return <Navigate to={user.role === "admin" ? "/admin" : "/portal"} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const switchMode = (m) => { setParams({ modo: m }); setError(""); setInfo(""); };

  async function submit(e) {
    e.preventDefault();
    setError(""); setInfo("");
    if (mode === "registro") {
      if (form.full_name.trim().length < 3) return setError("Escribe tu nombre completo.");
      if (!/^9\d{8}$/.test(normalizePhone(form.phone))) return setError("Ingresa un celular válido de 9 dígitos (empieza con 9).");
      if (form.password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
      if (!form.consent) return setError("Debes aceptar el uso de tus datos para crear la cuenta.");
    }
    setBusy(true);
    try {
      if (mode === "registro") {
        await signUp({ email: form.email.trim(), password: form.password, full_name: form.full_name.trim(), phone: normalizePhone(form.phone), consent: form.consent });
        nav("/portal");
      } else {
        const u = await signIn({ email: form.email.trim(), password: form.password });
        nav(u.role === "admin" ? "/admin" : "/portal");
      }
    } catch (err) { setError(friendlyError(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Brand light />
        <div>
          <h1>Tu historial y tus citas, en un solo lugar.</h1>
          <p>Con tu cuenta eliges tu horario, ves qué tratamientos te has hecho y gestionas tus citas sin llamadas.</p>
          <ul className="check-list">
            <li><CheckCircle2 /> Horarios libres en tiempo real</li>
            <li><CheckCircle2 /> Registro de tus tratamientos</li>
            <li><CheckCircle2 /> Cancela o cambia tu cita cuando quieras</li>
          </ul>
        </div>
        <img className="auth-art" src="/img/art/smile.svg" alt="" />
        <Link className="text-link" to="/">Volver al inicio <ArrowUpRight size={14} /></Link>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button role="tab" aria-selected={mode === "registro"} className={mode === "registro" ? "on" : ""} onClick={() => switchMode("registro")}>Crear cuenta</button>
            <button role="tab" aria-selected={mode === "ingreso"} className={mode === "ingreso" ? "on" : ""} onClick={() => switchMode("ingreso")}>Ya tengo cuenta</button>
          </div>
          <h2>{mode === "registro" ? "Regístrate para reservar" : "Ingresa a tu portal"}</h2>
          {!USE_BACKEND && (
            <div className="demo-box">
              <p>Demostración: entra con una cuenta de ejemplo para ver cómo funciona cada lado.</p>
              <div>{demoAccounts.map((a) => (
                <button key={a.email} type="button" disabled={busy} onClick={async () => {
                  setBusy(true); setError("");
                  try { const u = await signIn({ email: a.email, password: a.password }); nav(u.role === "admin" ? "/admin" : "/portal"); }
                  catch (err) { setError(friendlyError(err)); setBusy(false); }
                }}>Entrar como {a.label.toLowerCase()}</button>))}</div>
            </div>
          )}

          <form onSubmit={submit} noValidate>
            {mode === "registro" && (<>
              <label>Nombre completo<input value={form.full_name} onChange={set("full_name")} autoComplete="name" required /></label>
              <label>Celular<input value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="999 999 999" required /></label>
            </>)}
            <label>Correo electrónico<input type="email" value={form.email} onChange={set("email")} autoComplete="email" required /></label>
            <label>Contraseña<input type="password" value={form.password} onChange={set("password")} autoComplete={mode === "registro" ? "new-password" : "current-password"} placeholder={mode === "registro" ? "Mínimo 8 caracteres" : ""} required /></label>
            {mode === "registro" && (
              <label className="check"><input type="checkbox" checked={form.consent} onChange={set("consent")} />
                <span>Autorizo el tratamiento de mis datos personales para gestionar mis citas y mi historial (Ley 29733).</span></label>
            )}
            <div role="alert" aria-live="polite">{error && <p className="form-error">{error}</p>}{info && <p className="form-info">{info}</p>}</div>
            <button className="btn btn-gold form-submit" disabled={busy}>{busy ? "Un momento…" : mode === "registro" ? "Crear mi cuenta" : "Ingresar"}</button>
          </form>
        </div>
      </main>
    </div>
  );
}
