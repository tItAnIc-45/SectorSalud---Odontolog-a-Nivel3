import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, LayoutDashboard, LogOut, MessageCircle, Phone } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { useSite } from "@/context/SiteContext.jsx";
import { api, friendlyError } from "@/lib/api.js";
import { DAY_NAMES, MONTHS, addDays, fmtHour, fmtLong, fmtShort, fromISO, hhmm, pad, startOfWeek, toISO } from "@/lib/dates.js";

export default function Portal() {
  const { profile, signOut } = useAuth();
  const { schedule: SCHEDULE, weeksAhead: BOOKING_WEEKS_AHEAD, serviceOptions: SERVICE_OPTIONS, content } = useSite();
  const CLINIC = content.general;
  const nav = useNavigate();
  const today = new Date();
  const todayISO = toISO(today);
  const nowHM = `${pad(today.getHours())}:${pad(today.getMinutes())}`;
  const firstWeek = startOfWeek(today);

  const [weekStart, setWeekStart] = useState(firstWeek);
  const [avail, setAvail] = useState({ busy: [], blocked: [] });
  const [mine, setMine] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [resched, setResched] = useState(null); // cita que se está moviendo a otra hora

  const weekISO = toISO(weekStart);
  const days = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(weekStart, i)).filter((d) => (SCHEDULE[d.getDay()] || []).length), [weekStart, SCHEDULE]);
  const busySet = useMemo(() => new Set(avail.busy.map((b) => `${b.day}|${hhmm(b.slot)}`)), [avail]);
  const mineSet = useMemo(() => new Set(mine.map((a) => `${a.day}|${hhmm(a.slot)}`)), [mine]);
  const blocked = useMemo(() => Object.fromEntries(avail.blocked.map((b) => [b.day, b.reason || "Sin atención"])), [avail]);

  const isPast = (d, s) => d < todayISO || (d === todayISO && s <= nowHM);
  const slotState = (d, s) => mineSet.has(`${d}|${s}`) ? "mine" : busySet.has(`${d}|${s}`) ? "busy" : isPast(d, s) ? "past" : "free";
  const dayInfo = (iso) => {
    const slots = SCHEDULE[fromISO(iso).getDay()] || [];
    if (blocked[iso]) return { state: "blocked", note: "Sin atención" };
    if (iso < todayISO) return { state: "past", note: "Pasado" };
    const free = slots.filter((s) => slotState(iso, s) === "free").length;
    return free ? { state: "open", note: `${free} ${free === 1 ? "libre" : "libres"}` } : { state: "full", note: "Completo" };
  };

  const refreshAvail = useCallback(async () => {
    try { setAvail(await api.getAvailability(weekISO, toISO(addDays(weekStart, 6)))); }
    catch { setMsg({ type: "error", text: "No pudimos actualizar los horarios. Reintentando…" }); }
  }, [weekISO]);
  const refreshMine = useCallback(() => api.getMyAppointments().then(setMine).catch(() => {}), []);

  // Carga inicial, y actualización automática para ver horas que toman otras personas.
  useEffect(() => { refreshAvail(); }, [refreshAvail]);
  useEffect(() => { refreshMine(); api.getTreatments().then(setTreatments).catch(() => {}); }, [refreshMine]);
  useEffect(() => {
    const t = setInterval(refreshAvail, 20000);
    const onFocus = () => refreshAvail();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [refreshAvail]);

  // Elige automáticamente el primer día con horas libres de la semana.
  useEffect(() => {
    const isos = days.map(toISO);
    if (day && isos.includes(day) && ["open", "full"].includes(dayInfo(day).state)) return;
    setDay(isos.find((i) => dayInfo(i).state === "open") || null);
    setSlot(null);
  }, [avail, weekISO]); // eslint-disable-line

  const canPrev = weekStart > firstWeek;
  const canNext = weekStart < addDays(firstWeek, 7 * (BOOKING_WEEKS_AHEAD - 1));
  const goWeek = (n) => { setWeekStart(addDays(weekStart, 7 * n)); setDay(null); setSlot(null); setMsg({ type: "", text: "" }); };
  const last = days[days.length - 1] || weekStart;
  const weekLabel = `${weekStart.getDate()} ${MONTHS[weekStart.getMonth()].slice(0, 3)} – ${last.getDate()} ${MONTHS[last.getMonth()].slice(0, 3)}`;

  async function confirm() {
    setBusy(true); setMsg({ type: "", text: "" });
    try {
      if (resched) {
        await api.reschedule(resched.id, { day, slot });
        setMsg({ type: "ok", text: `Cita movida al ${fmtLong(day)}, ${fmtHour(slot).replace(/\.$/, "")}. Te enviamos un correo con los datos.` });
        setResched(null);
      } else {
        await api.book({ day, slot, service });
        setMsg({ type: "ok", text: `Cita confirmada: ${fmtLong(day)}, ${fmtHour(slot).replace(/\.$/, "")}. Te enviamos un correo con los datos.` });
      }
      setSlot(null);
    } catch (e) { setMsg({ type: "error", text: friendlyError(e) }); setSlot(null); }
    finally { setBusy(false); refreshAvail(); refreshMine(); }
  }
  async function cancel(a) {
    if (!window.confirm(`¿Cancelar tu cita del ${fmtLong(a.day)} a las ${fmtHour(a.slot)}?`)) return;
    try { await api.cancel(a.id); setMsg({ type: "ok", text: "Tu cita fue cancelada." }); }
    catch (e) { setMsg({ type: "error", text: friendlyError(e) }); }
    refreshAvail(); refreshMine();
  }
  const logout = async () => { await signOut(); nav("/"); };
  const first = (profile?.full_name || "").split(" ")[0];
  const wa = CLINIC.whatsapp && `https://wa.me/${CLINIC.whatsapp}`;

  return (
    <div className="portal">
      <header className="header"><div className="container nav-wrap">
        <Brand />
        <div className="portal-user">
          <span>{first ? <>Hola, <strong>{first}</strong></> : "Mi portal"}</span>
          {profile?.role === "admin" && <Link className="btn-ghost" to="/admin"><LayoutDashboard size={15} /> Panel</Link>}
          <button className="btn-ghost" onClick={logout}><LogOut size={15} /> Salir</button>
        </div>
      </div></header>

      <section className="portal-hero"><div className="container">
        <h1>Reserva tu cita</h1>
        <p>Elige un día de la semana y toca una hora libre. Las horas tachadas ya están ocupadas.</p>
      </div></section>

      <div className="container portal-grid">
        <section className="scheduler" aria-label="Calendario de citas">
          <div className="week-bar">
            <button onClick={() => goWeek(-1)} disabled={!canPrev} aria-label="Semana anterior"><ChevronLeft size={18} /></button>
            <h2>{weekLabel}</h2>
            <button onClick={() => goWeek(1)} disabled={!canNext} aria-label="Semana siguiente"><ChevronRight size={18} /></button>
          </div>

          <div className="day-grid" role="group" aria-label="Días de la semana">
            {days.map((d) => {
              const iso = toISO(d), info = dayInfo(iso);
              const off = info.state === "past" || info.state === "blocked";
              return (
                <button key={iso} disabled={off} aria-pressed={day === iso} title={blocked[iso] || ""}
                  className={`day-tile ${info.state}${day === iso ? " sel" : ""}`}
                  onClick={() => { setDay(iso); setSlot(null); setMsg({ type: "", text: "" }); }}>
                  <span className="d-name">{DAY_NAMES[d.getDay()]}</span>
                  <span className="d-num">{d.getDate()}</span>
                  <span className="d-note">{info.note}</span>
                </button>
              );
            })}
          </div>

          {day ? (<>
            <h3 className="slots-title">{fmtLong(day)}</h3>
            <div className="slot-grid" role="group" aria-label="Horas del día">
              {(SCHEDULE[fromISO(day).getDay()] || []).map((s) => {
                const st = slotState(day, s);
                return (
                  <button key={s} disabled={st !== "free"} aria-pressed={slot === s}
                    className={`slot ${st}${slot === s ? " sel" : ""}`} onClick={() => setSlot(s)}>
                    <strong>{fmtHour(s)}</strong>
                    <small>{st === "busy" ? "Ocupado" : st === "mine" ? "Tu cita" : st === "past" ? "Pasó" : "Libre"}</small>
                  </button>
                );
              })}
            </div>
          </>) : <p className="empty">No hay horas libres esta semana. Prueba con la siguiente.</p>}

          {resched && (
            <p className="resched-note">Estás moviendo tu cita del {fmtLong(resched.day)} a las {fmtHour(resched.slot).replace(/\.$/, "")}. Elige la nueva hora.
              {" "}<button className="link-btn" onClick={() => { setResched(null); setSlot(null); }}>Dejar la cita como estaba</button></p>
          )}
          {day && slot && (
            <div className="book-bar">
              <div><small>{resched ? "Nueva hora" : "Tu cita"}</small><strong>{fmtLong(day)} · {fmtHour(slot)}</strong></div>
              {!resched && <label>Tratamiento
                <select value={service} onChange={(e) => setService(e.target.value)}>{SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select>
              </label>}
              <button className="btn btn-gold" onClick={confirm} disabled={busy}>{busy ? "Guardando…" : resched ? "Mover mi cita" : "Confirmar cita"}</button>
            </div>
          )}
          <div role="status" aria-live="polite">{msg.text && <p className={msg.type === "ok" ? "form-info" : "form-error"}>{msg.text}</p>}</div>
        </section>

        <aside className="side">
          <section className="panel">
            <h2>Mis citas</h2>
            {mine.length ? <ul className="list">{mine.map((a) => (
              <li key={a.id}><div><strong>{fmtLong(a.day)}</strong><small>{fmtHour(a.slot)} · {a.service}</small></div>
                <div className="appt-actions"><a className="plain-link" href={api.icsUrl(a.id)} download>Agregar al calendario</a><button className="link-btn" onClick={() => { setResched(a); setSlot(null); setMsg({ type: "", text: "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Cambiar hora</button><button className="link-btn" onClick={() => cancel(a)}>Cancelar</button></div></li>))}</ul>
              : <p className="empty">Aún no tienes citas. Elige un día y una hora en el calendario.</p>}
          </section>

          <section className="panel">
            <h2>Mi historial</h2>
            {treatments.length ? <ul className="list history">{treatments.map((t) => (
              <li key={t.id}><div><strong>{t.service}</strong><small>{fmtShort(t.done_on)}{t.notes ? ` · ${t.notes}` : ""}</small></div></li>))}</ul>
              : <p className="empty">Todavía no hay tratamientos registrados. Aparecerán aquí después de tu primera atención.</p>}
          </section>

          {(CLINIC.phone || wa) && (
            <section className="panel help">
              <h2>¿Necesitas ayuda?</h2>
              {CLINIC.phone && <a href={`tel:${CLINIC.phone.replace(/\s/g, "")}`}><Phone size={15} /> {CLINIC.phone}</a>}
              {wa && <a href={wa} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Escríbenos por WhatsApp</a>}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
