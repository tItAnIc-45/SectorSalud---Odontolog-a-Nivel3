import VisitTicket from "./VisitTicket.jsx";
import AccountMenu from '@/components/layout/AccountMenu.jsx';
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, LayoutDashboard, LogOut, CalendarDays, Clock3, MapPin, ArrowUpRight, ArrowLeft, Plus, Download, CalendarPlus, UserRound, ShieldCheck, Check, X, Moon, Sun } from "lucide-react";
import Brand from "@/components/layout/Brand.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { useSite } from "@/context/SiteContext.jsx";
import { api, friendlyError } from "@/lib/api.js";
import { DAY_NAMES, MONTHS, addDays, fmtHour, fmtLong, fmtShort, fromISO, hhmm, pad, startOfWeek, toISO } from "@/lib/dates.js";
import {BRANCHES,getBranches,getProfessionals} from '@shared/experience.js';
import {USE_BACKEND} from '@/lib/config.js';
import {useTheme} from '@/hooks/useTheme.js';
import CareArtwork from '@/features/portal/CareArtwork.jsx';

export default function Portal() {
  const { profile, signOut } = useAuth();
  const { schedule: SCHEDULE, weeksAhead: BOOKING_WEEKS_AHEAD, serviceOptions: SERVICE_OPTIONS, content } = useSite();
  const CLINIC = content.general;
  const [theme,toggleTheme]=useTheme(),[view,setView]=useState('appointments'),[loadingMine,setLoadingMine]=useState(true),[loadError,setLoadError]=useState(false),[historyError,setHistoryError]=useState(false),[pdfBusy,setPdfBusy]=useState(null),[cancelCandidate,setCancelCandidate]=useState(null);
  const cancelDialog=useRef(),branches=getBranches(content.branches),professionals=getProfessionals(content.professionals);
  useEffect(()=>{document.title='Mis citas | '+CLINIC.name;},[CLINIC.name]);
  useEffect(()=>{if(!cancelCandidate)return;const trigger=document.activeElement,overflow=document.body.style.overflow;document.body.style.overflow='hidden';cancelDialog.current?.showModal();return()=>{document.body.style.overflow=overflow;trigger?.focus();};},[cancelCandidate]);
  const nav = useNavigate();
  const todayISO = new Date().toLocaleDateString("en-CA",{timeZone:"America/Lima"});
  const today = fromISO(todayISO);
  const nowHM = new Date().toLocaleTimeString("en-GB",{timeZone:"America/Lima",hour:"2-digit",minute:"2-digit",hour12:false});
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
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [resched, setResched] = useState(null); // cita que se está moviendo a otra hora

  const weekISO = toISO(weekStart);
  const days = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(weekStart, i)).filter((d) => (SCHEDULE[d.getDay()] || []).length), [weekStart, SCHEDULE]);
  const busySet = useMemo(() => new Set(avail.busy.map((b) => `${b.day}|${hhmm(b.slot)}`)), [avail]);
  const branch=resched?.branch_id||'lima';
  const mineSet = useMemo(() => new Set(mine.filter(a=>(a.branch_id||'lima')===branch).map((a) => `${a.day}|${hhmm(a.slot)}`)), [mine,branch]);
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

  const availabilityRequest=useRef(0);
  const refreshAvail = useCallback(async () => {
    const request=++availabilityRequest.current;
    setLoadingSlots(true);
    try { const response=await api.getAvailability(weekISO, toISO(addDays(weekStart, 6)),branch);if(request===availabilityRequest.current)setAvail(response); }
    catch { if(request===availabilityRequest.current)setMsg({ type: "error", text: "No pudimos actualizar los horarios. Reintentando…" }); }
    finally { if(request===availabilityRequest.current)setLoadingSlots(false); }
  }, [weekISO,branch]);
  const refreshMine = useCallback(async () => {setLoadError(false);try{setMine(await api.getMyAppointments());}catch(e){setLoadError(true);setMsg({type:"error",text:friendlyError(e)});}finally{setLoadingMine(false);}}, []);

  // Carga inicial, y actualización automática para ver horas que toman otras personas.
  useEffect(() => { if(resched)refreshAvail();return()=>{availabilityRequest.current++;}; }, [refreshAvail,resched]);
  useEffect(() => { refreshMine(); api.getTreatments().then(setTreatments).catch(() => setHistoryError(true)); }, [refreshMine]);
  useEffect(() => {
    if(!resched)return;
    const t = setInterval(refreshAvail, 20000);
    const onFocus = () => refreshAvail();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [refreshAvail,resched]);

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
        setMsg({ type: "ok", text: `Cita movida al ${fmtLong(day)}, ${fmtHour(slot).replace(/\.$/, "")}. Puedes consultar los detalles en Mis citas.` });
        setResched(null);
      } else {
        await api.book({ day, slot, service });
        setMsg({ type: "ok", text: `Cita confirmada: ${fmtLong(day)}, ${fmtHour(slot).replace(/\.$/, "")}. Puedes consultar los detalles en Mis citas.` });
      }
      setSlot(null);
    } catch (e) { setMsg({ type: "error", text: friendlyError(e) }); setSlot(null); }
    finally { setBusy(false); refreshAvail(); refreshMine(); }
  }
  async function cancel(a) {
    setBusy(true);
    try { await api.cancel(a.id); setMsg({ type: "ok", text: "Tu cita fue cancelada." }); }
    catch (e) { setMsg({ type: "error", text: friendlyError(e) }); }
    setBusy(false);setCancelCandidate(null);if(resched?.id===a.id)setResched(null);refreshAvail();refreshMine();
  }
  const logout = async () => { await signOut(); nav("/"); };
  const first = (profile?.full_name || "").split(" ")[0];
  const wa = CLINIC.whatsapp && `https://wa.me/${CLINIC.whatsapp}`;

  const upcoming=mine.filter(a=>!isPast(a.day,hhmm(a.slot)));
  const startReschedule=a=>{setResched(a);setSlot(null);setWeekStart(firstWeek);setMsg({type:'',text:''});window.scrollTo({top:0,behavior:'instant'});};
  async function download(a){setPdfBusy(a.id);try{const {downloadAppointmentPdf}=await import('@/features/booking/appointmentPdf.js');const selectedBranch=branches.find(b=>b.id===(a.branch_id||'lima'));await downloadAppointmentPdf({appointment:a,patient:{full_name:a.full_name||profile.full_name,email:a.email||profile.email,phone:a.phone||profile.phone||''},branch:selectedBranch,professional:professionals.find(p=>p.id===a.professional_id),clinic:CLINIC.name,demo:!USE_BACKEND||selectedBranch?.demo,theme:content.theme});}catch(e){setMsg({type:'error',text:friendlyError(e)});}finally{setPdfBusy(null);}}
  return <div className="portal patient-portal">
   <header className="header"><div className="container nav-wrap"><Brand/><div className="patient-header-actions"><Link to="/" className="patient-back"><ArrowLeft size={15}/> Volver al sitio</Link>{profile?.role==='admin'&&<Link to="/admin" aria-label="Abrir panel"><LayoutDashboard size={19}/></Link>}<button className="theme-btn" onClick={toggleTheme} aria-label={theme==='dark'?'Cambiar a tema claro':'Cambiar a tema oscuro'}>{theme==='dark'?<Sun size={16}/>:<Moon size={16}/>}</button><AccountMenu/></div></div></header>
   <main className="container patient-dashboard"><header className="patient-heading"><div><span className="eyebrow">Tu espacio de cuidado</span><h1>{resched?'Hagamos un cambio.':first?'Hola, '+first+'.':'Mis citas.'}</h1><p>{resched?'Conservamos tu sede y tratamiento. Tú eliges el nuevo horario.':'Tu sonrisa, tu tiempo. Todo listo para tu próxima visita.'}</p></div><Link className="btn btn-gold" to="/cita"><Plus size={17}/> Agendar una cita</Link></header>
   <div role="status" className="patient-feedback">{msg.text&&<p className={msg.type==='ok'?'form-info':'form-error'}>{msg.text}</p>}</div>
   <div className="patient-layout"><div className="patient-main">{resched?<section className="scheduler patient-scheduler" aria-label="Calendario de citas" aria-busy={loadingSlots}>
          <p className="eyebrow">Sede {BRANCHES.find(b=>b.id===branch)?.city}</p>
          {!resched && <label className="booking-service"><span>1. ¿Qué necesitas consultar?</span><select value={service} onChange={(e)=>setService(e.target.value)}>{SERVICE_OPTIONS.map(s=><option key={s}>{s}</option>)}</select></label>}
          <h2 className="booking-stage-title">Elige tu nuevo horario.</h2>
          <p className="availability-status" role="status">{loadingSlots?'Actualizando horarios disponibles…':'Selecciona una hora libre para continuar.'}</p>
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
                  <button key={s} disabled={loadingSlots || st !== "free"} aria-pressed={slot === s}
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
              <div><small>{resched ? "Revisa tu nueva hora" : "3. Revisa tu cita"}</small><strong>{fmtLong(day)} · {fmtHour(slot)}</strong>{!resched&&<span>{service}</span>}</div>
              <button className="btn btn-gold" onClick={confirm} disabled={busy || loadingSlots}>{busy ? "Guardando…" : resched ? "Mover mi cita" : "Confirmar cita"}</button>
            </div>
          )}
          <div role="status" aria-live="polite">{msg.text && <p className={msg.type === "ok" ? "form-info" : "form-error"}>{msg.text}</p>}</div>
        </section>:<>
    <nav className="patient-tabs" aria-label="Tu información"><button aria-pressed={view==='appointments'} onClick={()=>setView('appointments')}><CalendarDays size={18}/> Próximas citas <span>{upcoming.length}</span></button><button aria-pressed={view==='history'} onClick={()=>setView('history')}><ShieldCheck size={18}/> Atenciones <span>{treatments.length}</span></button></nav>
    {view==='appointments'?(loadingMine?<p className="patient-loading" role="status">Cargando tus citas…</p>:loadError?<div className="patient-empty"><h2>No pudimos cargar tus citas.</h2><button className="btn btn-dark" onClick={refreshMine}>Volver a intentar</button></div>:upcoming.length?<div className="patient-appointments">{upcoming.map((a,i)=><VisitTicket key={a.id} appointment={a} next={i===0} branch={branches.find(b=>b.id===(a.branch_id||'lima'))} professional={professionals.find(p=>p.id===a.professional_id)} onDownload={download} pdfBusy={pdfBusy===a.id} onReschedule={startReschedule} onCancel={setCancelCandidate}/>)}</div>:<section className="patient-empty"><CareArtwork/><span className="eyebrow">Un espacio para ti</span><h2>Tu próxima sonrisa<br/>empieza con una cita.</h2><p>Aún no tienes reservas en tu cuenta. Elige el día, la sede y el tratamiento para tu próxima visita.</p><Link className="btn btn-gold" to="/cita">Elegir mi horario <ArrowUpRight size={18}/></Link></section>):<section className="patient-history"><header><span className="eyebrow">Tu recorrido de cuidado</span><h2>Atenciones realizadas.</h2></header>{historyError?<p className="form-error">No pudimos cargar tus atenciones. Vuelve a entrar para intentarlo otra vez.</p>:treatments.length?<ol>{treatments.map(t=><li key={t.id}><span className="history-mark"><Check size={16}/></span><div><time>{fmtShort(t.done_on)}</time><h3>{t.service}</h3>{t.notes&&<p>{t.notes}</p>}</div></li>)}</ol>:<div className="history-empty"><ShieldCheck size={43} strokeWidth={1.2}/><h3>Tu historia está por comenzar.</h3><p>Las atenciones registradas por el equipo aparecerán aquí después de tu visita.</p></div>}</section>}
   </>}</div><aside className="patient-aside"><section className="patient-profile"><span className="patient-avatar">{first?first[0]:'T'}</span><span className="eyebrow">Tu cuenta</span><h2>{profile?.full_name}</h2><p>{profile?.email}</p>{profile?.phone&&<span className="patient-phone">+51 {profile.phone}</span>}<Link to="/mis-datos"><ShieldCheck size={16}/> Mis datos <ArrowUpRight size={15}/></Link><Link to="/privacidad"><ShieldCheck size={16}/> Así se usan tus datos <ArrowUpRight size={15}/></Link></section><section className="patient-reminder"><span className="eyebrow">Antes de venir</span><h2>Los detalles<br/>hacen la diferencia.</h2><p>Revisa tu sede y horario. Guarda tu comprobante para tener la información a mano.</p><Link to="/preguntas">Resolver una duda <ArrowUpRight size={17}/></Link></section></aside></div>
   <footer className="patient-footer"><span>{CLINIC.name}</span><Link to="/">Volver al inicio <ArrowUpRight size={15}/></Link></footer></main>
   {cancelCandidate&&<dialog className="patient-confirm" ref={cancelDialog} onCancel={e=>{e.preventDefault();if(!busy)setCancelCandidate(null);}} aria-labelledby="cancel-title"><button className="patient-dialog-close" disabled={busy} onClick={()=>setCancelCandidate(null)} aria-label="Cerrar confirmación"><X size={20}/></button><CalendarDays size={34} strokeWidth={1.2}/><h2 id="cancel-title">¿Cancelar esta cita?</h2><p>{cancelCandidate.service}<br/>{fmtLong(cancelCandidate.day)} · {fmtHour(cancelCandidate.slot)}</p><div><button className="btn btn-dark" disabled={busy} onClick={()=>setCancelCandidate(null)}>Conservar mi cita</button><button className="patient-confirm-cancel" disabled={busy} onClick={()=>cancel(cancelCandidate)}>{busy?'Cancelando…':'Sí, cancelar'}</button></div></dialog>}
  </div>;
}
