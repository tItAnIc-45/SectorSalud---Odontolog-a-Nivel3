// API de demostración: hace lo mismo que el servidor (server/) pero guarda todo en el navegador (localStorage).
// Sirve para mostrar la plantilla sin MySQL. Cuenta de paciente: paciente@demo.pe / demo1234
// Cuenta de administrador: admin@demo.pe / demo1234. Para usar el servidor real, mira src/lib/config.js.
import { SECTIONS, resolveSection, DEFAULT_SERVICES, DEFAULT_SCHEDULE, DEFAULT_WEEKS_AHEAD, EXTRA_SERVICE_OPTIONS, DEFAULT_POSTS } from "@shared/defaultContent.js";
import { DEMO_KEY } from "@/lib/config.js";
import { BRANCHES, STAFF_IDS, getBranches, validateGuest } from '@shared/experience.js';
import { accountView, registrationFields, profileFields, documentFields, validatePassword } from '@shared/accounts.js';
import { slugify } from "@/lib/blog.js";
import { addDays, toISO, fromISO, fmtLong, fmtHour, pad } from "@/lib/dates.js";

const DEMO_PASS = "demo1234";
const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms));
const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const todayISO = () => new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'});
const nowHM = () => new Date().toLocaleTimeString('en-GB',{timeZone:'America/Lima',hour:'2-digit',minute:'2-digit',hour12:false});
const mondayOf = (iso) => { const d = fromISO(iso); return toISO(addDays(d, -((d.getDay() + 6) % 7))); };

// ---------- Datos de ejemplo (se generan a partir de la fecha de hoy) ----------
function seed() {
  const t = new Date();
  const day = (n) => toISO(addDays(t, n));
  const users = [
    { id: 1, email: "admin@demo.pe", full_name: "Administrador Demo", phone: "987654321", role: "admin", password: DEMO_PASS, created_at: day(-90) },
    { id: 2, email: "paciente@demo.pe", full_name: "Paciente Demo", phone: "912345678", role: "patient", password: DEMO_PASS, created_at: day(-30) },
    { id: 3, email: "mariana.rojas@ejemplo.pe", full_name: "Mariana Rojas", phone: "954321876", role: "patient", password: DEMO_PASS, created_at: day(-60) },
    { id: 4, email: "luis.herrera@ejemplo.pe", full_name: "Luis Herrera", phone: "965432187", role: "patient", password: DEMO_PASS, created_at: day(-45) },
    { id: 5, email: "carla.mendoza@ejemplo.pe", full_name: "Carla Mendoza", phone: "976543218", role: "patient", password: DEMO_PASS, created_at: day(-20) },
    { id: 6, email: "diego.paredes@ejemplo.pe", full_name: "Diego Paredes", phone: "987654329", role: "patient", password: DEMO_PASS, created_at: day(-12) }
  ];
  users.push({id:7, email:'especialista@demo.pe', full_name:'Especialista Demo', phone:'900000007', role:'specialist', password:DEMO_PASS, document_type:'dni', document_number:'90000007', gender:'unspecified', professional_id:'perfil-1', active:1, created_at:day(-30)});
  users.forEach(u => {u.active=1;u.gender='unspecified';});
  users[1].document_type='dni';users[1].document_number='90000002';
  const svc = DEFAULT_SERVICES.map((s) => s.title);
  const plan = [[1, 1, "10:00", 0], [1, 3, "11:00", 1], [2, 1, "09:00", 2], [2, 2, "16:00", 3], [3, 4, "15:00", 4], [3, 2, "10:00", 5], [4, 3, "17:00", 1], [5, 5, "09:00", 0], [6, 6, "12:00", 2], [7, 2, "18:00", 4]];
  const appts = [];
  for (const [off, uid, slot, s] of plan) {
    let d = day(off);
    const g = new Date(d + "T00:00:00").getDay();
    if (g === 0) d = day(off + 1);
    if ((DEFAULT_SCHEDULE[new Date(d + "T00:00:00").getDay()] || []).includes(slot)) appts.push({ id: appts.length + 1, user_id: uid, day: d, slot, service: svc[s], status: "confirmed", assigned_by: null });
  }
  appts.push({ id: appts.length + 1, user_id: 3, day: day(-8), slot: "10:00", service: svc[1], status: "confirmed", assigned_by: null });
  const treatments = [
    { id: 1, user_id: 2, service: "Limpieza dental", notes: "Control sin hallazgos. Se recomienda repetir en seis meses.", done_on: day(-30) },
    { id: 2, user_id: 3, service: svc[1], notes: "Resina en pieza 26.", done_on: day(-8) }
  ];
  appts.forEach((a,i) => {a.branch_id='lima';a.professional_id=STAFF_IDS[i%4];});
  return {
    v: 2, accountsVersion:1, seq: 100, session: null, users, appts, treatments, blocked: [{ day: day(9), reason: "Feriado de ejemplo" }],
    content: {}, services: DEFAULT_SERVICES.map((s, i) => ({ id: i + 1, ...s, position: i + 1, visible: 1 })),
    posts: DEFAULT_POSTS.map((p, i) => ({ id: i + 1, slug: slugify(p.title), ...p, published: 1, published_at: new Date(Date.now() - (i + 1) * 6 * 864e5).toISOString() })),
    schedule: null, weeksAhead: null, notifyEmail: "recepcion@demo.pe", media: [],
    emails: [
      { id: 1, to_addr: "paciente@demo.pe", subject: "Tu cita está confirmada", status: "simulado", detail: "Modo demostración: el correo no sale a internet.", created_at: new Date().toISOString() }
    ]
  };
}

let state = null;
function load() {
  if (state) return state;
  try { state = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch { state = null; }
  if (!state || state.v !== 2) state = seed();
  if (!state.accountsVersion) {
    state.users.forEach(u=>{u.active=1;u.gender||='unspecified';});
    if (!state.users.some(u=>u.email==='especialista@demo.pe')) state.users.push({id:++state.seq,email:'especialista@demo.pe',full_name:'Especialista Demo',phone:'900000007',role:'specialist',password:DEMO_PASS,document_type:'dni',document_number:'90000007',gender:'unspecified',professional_id:'perfil-1',active:1,created_at:todayISO()});
    state.accountsVersion=1;
    save();
  }
  return state;
}
const save = () => { try { localStorage.setItem(DEMO_KEY, JSON.stringify(state)); } catch { /* sin espacio */ } };
const nid = () => (load().seq += 1);

export const resetDemo = () => { try { localStorage.removeItem(DEMO_KEY); } catch { /* nada */ } state = null; };
export const demoAccounts = [
  { label: "Paciente", email: "paciente@demo.pe", password: DEMO_PASS },
  { label: "Administrador", email: "admin@demo.pe", password: DEMO_PASS },
  { label:'Especialista', email:'especialista@demo.pe', audience:'specialist', document_type:'dni', document_number:'90000007', password:DEMO_PASS }
];

// ---------- Utilidades ----------
const pub = accountView;
const pubFull = (u) => u && { ...pub(u), created_at: u.created_at };
const me = () => { const s = load(); return s.users.find((u) => u.id === s.session && u.active !== 0) || null; };
const needUser = () => me() || (() => { throw fail(401, "Inicia sesión para continuar."); })();
const needAdmin = () => { const u = needUser(); if (u.role !== "admin") throw fail(403, "No tienes permiso para esto."); return u; };
const needSpecialist = () => {const u=needUser();if(u.role!=='specialist'||!u.professional_id)throw fail(403,'Este acceso es solo para especialistas habilitados.');return u;};
const checked = fn => {try{return fn();}catch(e){throw fail(400,e.message);}};
const assertUnique = (fields, exceptId) => {if(load().users.some(u=>u.id!==exceptId&&(u.email===fields.email||(fields.document_number&&u.document_type===fields.document_type&&u.document_number===fields.document_number)||(fields.professional_id&&u.professional_id===fields.professional_id))))throw fail(400,'Ya existe una cuenta con ese correo, documento o perfil.');};
const schedule = () => ({ ...DEFAULT_SCHEDULE, ...(load().schedule || {}) });
const weeksAhead = () => load().weeksAhead ?? DEFAULT_WEEKS_AHEAD;
const visibleServices = () => load().services.filter((s) => s.visible).sort((a, b) => a.position - b.position);
const section = (key) => resolveSection(key, load().content[key] || {});
const withUser = (a) => { const u = load().users.find((x) => x.id === a.user_id) || {}; return { ...a, full_name: a.guest_name||u.full_name, phone: a.guest_phone||u.phone, email: a.guest_email||u.email, branch_id:a.branch_id||'lima' }; };
const withWorkflow = a => ({...withUser(a),workflow_stage:a.status==='confirmed'?((load().appointmentEvents||[]).filter(e=>e.appointment_id===a.id).at(-1)?.next_status||a.status):a.status});
const ACTIVE = ["confirmed", "completed", "no_show"]; // estados que ocupan una hora
const confirmedBetween = (from, to) => load().appts.filter((a) => ACTIVE.includes(a.status) && a.day >= from && a.day <= to);
const sortAppts = (l) => [...l].sort((a, b) => (a.day + a.slot).localeCompare(b.day + b.slot));

function mail(to, subject) {
  const s = load();
  if (!to) return;
  s.emails.unshift({ id: nid(), to_addr: to, subject, status: "simulado", detail: "Modo demostración: el correo no sale a internet.", created_at: new Date().toISOString() });
  s.emails = s.emails.slice(0, 40);
}
const when = (a) => `${fmtLong(a.day)}, ${fmtHour(a.slot)}`;

// ---------- Reserva (mismas reglas que server/services/booking.js) ----------
function bookSlot({ userId = null, day, slot, service, branch_id = 'lima', professional_id = 'any', guest = null,notify=true, assignedBy = null, asAdmin = false, skipLimit = false }) {
  const s = load();
  const options = [...EXTRA_SERVICE_OPTIONS, ...visibleServices().map((x) => x.title)];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") || !/^\d{2}:\d{2}$/.test(slot || "")) throw fail(400, "Fecha u hora inválida.");
  if (!options.includes(service)) throw fail(400, "Elige un tratamiento de la lista.");
  if(!BRANCHES.some(b=>b.id===branch_id))throw fail(400,'Elige una sede válida.');
  if(professional_id!=='any'&&!STAFF_IDS.includes(professional_id))throw fail(400,'Elige un perfil válido.');
  const today = todayISO();
  if (day < today || (day === today && slot <= nowHM())) throw fail(400, "No puedes reservar en una fecha u hora pasada.");
  if (!asAdmin && day > toISO(addDays(fromISO(mondayOf(today)), weeksAhead() * 7 - 1))) throw fail(400, "Aún no se abren reservas para esa fecha.");
  if (!(schedule()[fromISO(day).getDay()] || []).includes(slot)) throw fail(400, "Esa hora no está en el horario de atención.");
  if (s.blocked.some((b) => b.day === day)) throw fail(400, "Ese día no hay atención.");
  const mine = s.appts.filter((a) => (userId ? a.user_id === userId : guest && a.guest_phone===guest.phone) && a.status === "confirmed" && a.day >= today);
  if (!asAdmin && !skipLimit && mine.length >= 5) throw fail(400, "Ya tienes 5 citas pendientes. Cancela una para reservar otra.");
  // Igual que el índice único de MySQL: una hora solo puede tener una cita confirmada.
  if (s.appts.some((a) => ACTIVE.includes(a.status) && a.day === day && a.slot === slot && (a.branch_id||'lima')===branch_id)) throw fail(409, "Esa hora ya fue tomada. Elige otra.", "SLOT_TAKEN");
  const row = { id: nid(), user_id: userId, day, slot, service, branch_id, professional_id, status: "confirmed", assigned_by: assignedBy,...(guest?{guest_name:guest.full_name,guest_email:guest.email,guest_phone:guest.phone}:{}) };
  s.appts.push(row);
  const full = withUser(row);
  if(notify){mail(full.email, `Tu cita está confirmada: ${when(full)}`);mail(s.notifyEmail, `Nueva cita: ${full.full_name}, ${when(full)}`);}
  save();
  return row;
}

function nextSlots(limit = 6, perDay = 2) {
  const today = todayISO(), now = nowHM(), s = load();
  const lastOpen = toISO(addDays(fromISO(mondayOf(today)), weeksAhead() * 7 - 1));
  const to = lastOpen < toISO(addDays(new Date(), 28)) ? lastOpen : toISO(addDays(new Date(), 28));
  const taken = new Set(confirmedBetween(today, to).filter(a=>(a.branch_id||'lima')==='lima').map((a) => `${a.day} ${a.slot}`));
  const off = new Set(s.blocked.map((b) => b.day));
  const out = [];
  for (let d = today; d <= to && out.length < limit; d = toISO(addDays(fromISO(d), 1))) {
    if (off.has(d)) continue;
    let n = 0;
    for (const slot of schedule()[fromISO(d).getDay()] || []) {
      if (out.length >= limit || n >= perDay) break;
      if (d === today && slot <= now) continue;
      if (!taken.has(`${d} ${slot}`)) { out.push({ day: d, slot }); n++; }
    }
  }
  return out;
}

function icsFor(a) {
  const u = (d, t) => `${d.replace(/-/g, "")}T${t.replace(":", "")}00`;
  const end = `${pad(Number(a.slot.slice(0, 2)) + 1)}:${a.slot.slice(3)}`;
  const g = section("general");
  const branch=getBranches(section('branches')).find(b=>b.id===(a.branch_id||'lima'));
  const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Plantilla//Demo//ES", "BEGIN:VEVENT", `UID:cita-${a.id}@demo`, `DTSTART;TZID=America/Lima:${u(a.day, a.slot)}`, `DTEND;TZID=America/Lima:${u(a.day, end)}`,
    `SUMMARY:Cita en ${g.name}`, `DESCRIPTION:${a.service}`, `LOCATION:${branch?`${branch.address}, ${branch.city}`:g.address || g.city || ""}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(text)}`;
}

const cancelBy = (id, byUser, by) => {
  const s = load(), a = s.appts.find((x) => x.id === id);
  if (!a || (byUser && a.user_id !== byUser)) throw fail(404, "No encontramos esa cita.");
  if (a.status === "confirmed") {
    a.status = "cancelled";
    const f = withUser(a);
    mail(s.notifyEmail, `Cita cancelada: ${f.full_name}, ${when(f)}`);
    if (by === "admin") mail(f.email, `Tu cita del ${fmtLong(f.day)} fue cancelada`);
    save();
  }
  return { ok: true };
};

// ---------- API (misma forma que src/lib/realApi.js) ----------
export const mockApi = {
  async site() {
    await wait(80);
    const s = load(), content = Object.fromEntries(SECTIONS.map((x) => [x.key, section(x.key)]));
    const services = visibleServices().map(({ id, icon, title, text }) => ({ id, icon, title, text }));
    return { content, services, schedule: schedule(), weeksAhead: weeksAhead(), serviceOptions: [...EXTRA_SERVICE_OPTIONS, ...services.map((x) => x.title)] };
  },
  async blog() { await wait(80); return load().posts.filter((p) => p.published).sort((a, b) => b.published_at.localeCompare(a.published_at)).map(({ body, ...rest }) => rest); },
  async post(slug) {
    await wait(80); const p = load().posts.find((x) => x.slug === slug && x.published);
    if (!p) throw fail(404, "No encontramos ese artículo."); return p;
  },
  async nextSlots() { await wait(80); return nextSlots(6); },

  async me() { await wait(60); return pub(me()); },
  async signUp(d) {
    await wait();
    const s=load(), fields=checked(()=>registrationFields(d));assertUnique(fields);
    const u = { id: nid(), ...fields, role: "patient", active:1, password: d.password, created_at: todayISO() };
    s.users.push(u); s.session = u.id; save();
    return pub(u);
  },
  async signIn(d) {
    await wait();
    const s=load(), specialist=d.audience==='specialist';let doc=null;
    if(specialist)try{doc=documentFields(d);}catch{/* Respuesta genérica de acceso inválido. */}
    const u=s.users.find(x=>specialist?doc&&x.document_type===doc.document_type&&x.document_number===doc.document_number:x.email===String(d.email||'').trim().toLowerCase());
    if (!u || u.password !== d.password || u.active===0 || (specialist ? u.role!=='specialist'||!u.professional_id : u.role==='specialist')) throw fail(401, 'Datos de acceso incorrectos o cuenta no habilitada.');
    s.session = u.id; save();
    return pub(u);
  },
  async signOut() { load().session = null; save(); return { ok: true }; },
  async updateProfile(d) {
    await wait();const u=needUser(),fields=checked(()=>profileFields(d,{optionalDocument:!u.document_number}));
    const changed=fields.email!==u.email||fields.document_type!==(u.document_type||null)||fields.document_number!==(u.document_number||null);
    if(changed&&d.current_password!==u.password)throw fail(400,'Escribe tu contraseña actual para cambiar el correo o el documento.');
    assertUnique(fields,u.id);Object.assign(u,fields);save();return pub(u);
  },
  async changePassword(current, next) {
    await wait(); const u = needUser();
    if (u.password !== current) throw fail(400, "La contraseña actual no es correcta.");
    checked(()=>validatePassword(next));
    u.password = next; save(); return { ok: true };
  },

  async getTreatments() { await wait(80); const u = needUser(); return load().treatments.filter((t) => t.user_id === u.id).sort((a, b) => b.done_on.localeCompare(a.done_on)); },
  async getMyAppointments() { await wait(80); const u = needUser(); return sortAppts(load().appts.filter((a) => a.user_id === u.id && a.status === "confirmed" && a.day >= todayISO())).map(withUser); },
  async getAvailability(from, to, branch = 'lima') {
    await wait(80);
    if(!BRANCHES.some(b=>b.id===branch))throw fail(400,'Sede inválida.');
    return { busy: confirmedBetween(from, to).filter(a=>(a.branch_id||'lima')===branch).map(({ day, slot }) => ({ day, slot })), blocked: load().blocked.filter((b) => b.day >= from && b.day <= to).map((b) => ({ day: b.day, reason: 'Sin atención' })) };
  },
  async bookGuest(d) { await wait(); let guest;try{guest=validateGuest(d);}catch(e){throw fail(400,e.message);}return bookSlot({...d,userId:me()?.id||null,guest,notify:false,asAdmin:false,skipLimit:false,assignedBy:null}); },
  async book(d) { await wait(); const u = needUser(); return bookSlot({ userId: u.id, day: d.day, slot: d.slot, service: d.service }); },
  async cancel(id) { await wait(); return cancelBy(id, needUser().id, "patient"); },
  async reschedule(id, d) {
    await wait(); const u = needUser(), s = load(), old = s.appts.find((x) => x.id === id);
    if (!old || old.user_id !== u.id || old.status !== "confirmed") throw fail(404, "No encontramos esa cita.");
    if (old.day === d.day && old.slot === d.slot) throw fail(400, "Elige una hora distinta a la actual.");
    const guest=old.guest_name?{full_name:old.guest_name,email:old.guest_email,phone:old.guest_phone}:null;
    const row = bookSlot({ userId: u.id, day: d.day, slot: d.slot, service: old.service, branch_id:old.branch_id||'lima',professional_id:old.professional_id||'any',guest,notify:false,skipLimit: true });
    old.status = "cancelled"; save(); return row;
  },
  icsUrl: (id) => { const a = load().appts.find((x) => x.id === id); return a ? icsFor(a) : "#"; },

  specialist: {
    async appointments(from,to) {
      await wait(80);const u=needSpecialist();
      if(!/^\d{4}-\d{2}-\d{2}$/.test(from||'')||!/^\d{4}-\d{2}-\d{2}$/.test(to||'')||to<from||to>toISO(addDays(fromISO(from),62)))throw fail(400,'Elige un rango de hasta 62 días.');
      return sortAppts(load().appts.filter(a=>a.professional_id===u.professional_id&&a.day>=from&&a.day<=to)).map(withWorkflow);
    },
    async events(id){await wait(80);const u=needSpecialist(),s=load(),a=s.appts.find(a=>a.id===id&&a.professional_id===u.professional_id);if(!a)throw fail(404,'No encontramos esa cita en tu agenda.');return (s.appointmentEvents||[]).filter(e=>e.appointment_id===id).map(e=>({...e,actor:s.users.find(u=>u.id===e.actor_id)?.full_name})).reverse();},
    async setStatus(id,status,expected){await wait();const u=needSpecialist(),s=load(),a=s.appts.find(a=>a.id===id&&a.professional_id===u.professional_id);if(!a)throw fail(404,'No encontramos esa cita en tu agenda.');if(!['arrived','in_consultation','completed','no_show'].includes(status))throw fail(400,'Estado inválido.');const events=(s.appointmentEvents||=[]),latest=events.filter(e=>e.appointment_id===id).at(-1),stage=latest?.next_status||a.status;if(a.status!=='confirmed'||stage!==expected)throw fail(409,'La cita cambió. Actualiza tu agenda antes de continuar.');if(a.day>todayISO()||(a.day===todayISO()&&a.slot>nowHM()))throw fail(400,'La asistencia se registra desde la hora de la cita.');const transitions={confirmed:['arrived','completed','no_show'],arrived:['in_consultation','completed'],in_consultation:['completed']};if(!transitions[stage]?.includes(status))throw fail(400,'Registra primero el paso anterior del recorrido de atención.');events.push({id:nid(),appointment_id:id,actor_id:u.id,previous_status:stage,next_status:status,created_at:new Date().toISOString()});if(['completed','no_show'].includes(status))a.status=status;save();return {...withUser(a),workflow_stage:status};}
  },
  admin: {
    async specialists(){await wait(80);needAdmin();return load().users.filter(u=>u.role==='specialist').map(pubFull);},
    async assignProfessional(id,professional_id){await wait();needAdmin();const s=load(),a=s.appts.find(a=>a.id===id&&a.status==='confirmed');if(!a)throw fail(409,'La cita ya no está pendiente. Actualiza la lista.');if(professional_id!=='any'&&!s.users.some(u=>u.role==='specialist'&&u.professional_id===professional_id&&u.active))throw fail(400,'Selecciona un especialista con acceso habilitado.');a.professional_id=professional_id;save();return withUser(a);},
    async createSpecialist(d){await wait();needAdmin();const fields=checked(()=>profileFields(d));checked(()=>validatePassword(d.password));if(!STAFF_IDS.includes(d.professional_id))throw fail(400,'Selecciona un perfil del equipo.');assertUnique({...fields,professional_id:d.professional_id});const u={id:nid(),...fields,role:'specialist',professional_id:d.professional_id,active:1,password:d.password,created_at:todayISO()};load().users.push(u);save();return pub(u);},
    async setSpecialistActive(id,active){await wait();needAdmin();const u=load().users.find(u=>u.id===id&&u.role==='specialist');if(!u)throw fail(404,'Especialista no encontrado.');if(typeof active!=='boolean')throw fail(400,'Estado inválido.');u.active=active?1:0;save();return pub(u);},
    async stats() {
      await wait(80); needAdmin(); const s = load(), today = todayISO();
      return { patients: s.users.filter((u) => u.role === "patient").length, today: s.appts.filter((a) => a.day === today && ACTIVE.includes(a.status)).length,
        upcoming: s.appts.filter((a) => a.day >= today && a.status === "confirmed").length, todayList: sortAppts(confirmedBetween(today, today)).map(withUser) };
    },
    async content() { await wait(80); needAdmin(); return { sections: SECTIONS, values: Object.fromEntries(SECTIONS.map((x) => [x.key, section(x.key)])) }; },
    async saveSection(key, values) {
      await wait(); needAdmin(); const sec = SECTIONS.find((x) => x.key === key);
      if (!sec) throw fail(404, "Sección no encontrada.");
      const next = { ...section(key) };
      for (const f of sec.fields) if (f.key in values) { if (f.type === "bool") next[f.key] = values[f.key] === true; else if (f.type === "select") { if (f.options.some(([val]) => val === values[f.key])) next[f.key] = values[f.key]; } else next[f.key] = String(values[f.key] ?? ""); }
      load().content[key] = next; save(); return next;
    },
    async resetSection(key) { await wait(); needAdmin(); delete load().content[key]; save(); return section(key); },
    async posts() { await wait(80); needAdmin(); return [...load().posts].sort((a, b) => b.id - a.id); },
    async createPost(b) {
      await wait(); needAdmin(); const s = load(), title = String(b.title || "").trim();
      if (!title) throw fail(400, "El artículo necesita un título."); if (!String(b.body || "").trim()) throw fail(400, "Escribe el contenido del artículo.");
      let slug = slugify(title), n = 2; while (s.posts.some((x) => x.slug === slug)) slug = `${slugify(title)}-${n++}`;
      const row = { id: nid(), slug, title, category: String(b.category || "").trim(), excerpt: String(b.excerpt || "").trim(), body: String(b.body).trim(), image: String(b.image || ""), published: b.published === false ? 0 : 1, published_at: new Date().toISOString() };
      s.posts.push(row); save(); return row;
    },
    async updatePost(id, b) {
      await wait(); needAdmin(); const s = load(), r = s.posts.find((x) => x.id === id); if (!r) throw fail(404, "Artículo no encontrado.");
      const title = String(b.title || "").trim(); if (!title) throw fail(400, "El artículo necesita un título.");
      let slug = slugify(title), n = 2; while (s.posts.some((x) => x.slug === slug && x.id !== id)) slug = `${slugify(title)}-${n++}`;
      Object.assign(r, { slug, title, category: String(b.category || "").trim(), excerpt: String(b.excerpt || "").trim(), body: String(b.body || "").trim(), image: String(b.image || ""), published: b.published === false ? 0 : 1 }); save(); return r;
    },
    async deletePost(id) { await wait(); needAdmin(); const s = load(); s.posts = s.posts.filter((x) => x.id !== id); save(); return { ok: true }; },
    async services() { await wait(80); needAdmin(); return [...load().services].sort((a, b) => a.position - b.position); },
    async createService(b) {
      await wait(); needAdmin(); const s = load();
      if (!String(b.title || "").trim()) throw fail(400, "El tratamiento necesita un nombre.");
      const row = { id: nid(), icon: b.icon || "Sparkles", title: b.title.trim(), text: String(b.text || "").trim(), position: Math.max(0, ...s.services.map((x) => x.position)) + 1, visible: b.visible === false ? 0 : 1 };
      s.services.push(row); save(); return row;
    },
    async updateService(id, b) {
      await wait(); needAdmin(); const r = load().services.find((x) => x.id === id);
      if (!r) throw fail(404, "Tratamiento no encontrado.");
      Object.assign(r, { icon: b.icon || r.icon, title: String(b.title || r.title).trim(), text: String(b.text ?? r.text), visible: b.visible === false || b.visible === 0 ? 0 : 1 }); save(); return r;
    },
    async deleteService(id) { await wait(); needAdmin(); const s = load(); s.services = s.services.filter((x) => x.id !== id); save(); return { ok: true }; },
    async reorderServices(ids) { await wait(); needAdmin(); const s = load(); ids.forEach((id, i) => { const r = s.services.find((x) => x.id === id); if (r) r.position = i + 1; }); save(); return [...s.services].sort((a, b) => a.position - b.position); },
    upload: (file) => new Promise((resolve, reject) => {
      needAdmin();
      if (file.size > 900 * 1024) return reject(fail(400, "En la demostración las imágenes pueden pesar hasta 900 KB."));
      const r = new FileReader();
      r.onload = () => { const url = String(r.result), s = load(); s.media.unshift({ name: `img${nid()}`, url, size: file.size, date: new Date().toISOString() }); save(); resolve({ url }); };
      r.onerror = () => reject(fail(400, "No pudimos leer la imagen."));
      r.readAsDataURL(file);
    }),
    async media() { await wait(80); needAdmin(); return load().media; },
    async deleteMedia(name) { await wait(); needAdmin(); const s = load(); s.media = s.media.filter((m) => m.name !== name); save(); return { ok: true }; },
    async appointments(q = {}) {
      await wait(80); needAdmin(); const today = todayISO(), from = q.from || today, to = q.to || toISO(addDays(fromISO(from), 30));
      return sortAppts(load().appts.filter((a) => a.day >= from && a.day <= to && (!q.status || (q.status === "active" ? ACTIVE.includes(a.status) : a.status === q.status)))).map(withUser);
    },
    async setAppointmentStatus(id, status) {
      await wait(); needAdmin(); const a = load().appts.find((x) => x.id === id);
      if (!a || a.status === "cancelled") throw fail(404, "No encontramos esa cita.");
      if (!["confirmed", "completed", "no_show"].includes(status)) throw fail(400, "Estado inválido.");
      const previous=a.status==='confirmed'?((load().appointmentEvents||[]).filter(e=>e.appointment_id===a.id).at(-1)?.next_status||a.status):a.status;
      a.status = status;(load().appointmentEvents||=[]).push({id:nid(),appointment_id:a.id,actor_id:needUser().id,previous_status:previous,next_status:status,created_at:new Date().toISOString()});save();return withUser(a);
    },
    async cancelAppointment(id) { await wait(); needAdmin(); return cancelBy(id, null, "admin"); },
    async assignAppointment(d) {
      await wait(); const admin = needAdmin(), p = load().users.find((u) => u.id === Number(d.user_id));
      if (!p) throw fail(400, "Elige un paciente de la lista.");
      const row = bookSlot({ userId: p.id, day: d.day, slot: d.slot, service: d.service,branch_id:d.branch_id,professional_id:d.professional_id, assignedBy: admin.id, asAdmin: true });
      return withUser(row);
    },
    async calendar(month) {
      await wait(80); needAdmin(); const m = /^\d{4}-\d{2}$/.test(month || "") ? month : todayISO().slice(0, 7);
      const [y, mo] = m.split("-").map(Number), from = `${m}-01`, to = toISO(new Date(y, mo, 0));
      return { month: m, from, to, appointments: sortAppts(confirmedBetween(from, to)).map(withUser), blocked: load().blocked.filter((b) => b.day >= from && b.day <= to), schedule: schedule() };
    },
    async notify() { await wait(80); needAdmin(); const s = load(); return { email: s.notifyEmail, emails: s.emails.slice(0, 30) }; },
    async saveNotify(email) {
      await wait(); needAdmin(); const e = String(email || "").trim().toLowerCase();
      if (e && !EMAIL.test(e)) throw fail(400, "Escribe un correo válido.");
      const s = load(); s.notifyEmail = e; save(); return { email: e, emails: s.emails.slice(0, 30) };
    },
    async patients(q = "") {
      await wait(80); needAdmin(); const t = q.trim().toLowerCase();
      return load().users.filter((u) => !t || [u.full_name, u.email, u.phone].some((v) => String(v).toLowerCase().includes(t))).map(pubFull);
    },
    async patient(id) {
      await wait(80); needAdmin(); const s = load(), u = s.users.find((x) => x.id === Number(id));
      if (!u) throw fail(404, "Paciente no encontrado.");
      return { user: pubFull(u), treatments: s.treatments.filter((t) => t.user_id === u.id).sort((a, b) => b.done_on.localeCompare(a.done_on)),
        appointments: s.appts.filter((a) => a.user_id === u.id).sort((a, b) => (b.day + b.slot).localeCompare(a.day + a.slot)) };
    },
    async addTreatment(id, t) {
      await wait(); needAdmin(); if (!String(t.service || "").trim()) throw fail(400, "Indica el tratamiento realizado.");
      const row = { id: nid(), user_id: Number(id), service: t.service.trim(), notes: t.notes || "", done_on: t.done_on || todayISO() };
      load().treatments.push(row); save(); return row;
    },
    async deleteTreatment(id) { await wait(); needAdmin(); const s = load(); s.treatments = s.treatments.filter((t) => t.id !== id); save(); return { ok: true }; },
    async setRole(id, role) {
      await wait(); const admin = needAdmin(), u = load().users.find((x) => x.id === Number(id));
      if (!u) throw fail(404, "Usuario no encontrado.");
      if (u.id === admin.id) throw fail(400, "No puedes cambiar tu propio rol.");
      u.role = role; u.professional_id=null;save(); return pubFull(u);
    },
    async blocked() { await wait(80); needAdmin(); return load().blocked.filter((b) => b.day >= todayISO()).sort((a, b) => a.day.localeCompare(b.day)); },
    async block(day, reason) {
      await wait(); needAdmin(); const s = load();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "")) throw fail(400, "Fecha inválida.");
      s.blocked = [...s.blocked.filter((b) => b.day !== day), { day, reason: String(reason || "").slice(0, 100) }]; save();
      return s.blocked.filter((b) => b.day >= todayISO()).sort((a, b) => a.day.localeCompare(b.day));
    },
    async unblock(day) { await wait(); needAdmin(); const s = load(); s.blocked = s.blocked.filter((b) => b.day !== day); save(); return s.blocked.filter((b) => b.day >= todayISO()); },
    async schedule() { await wait(80); needAdmin(); return { schedule: schedule(), weeksAhead: weeksAhead() }; },
    async saveSchedule(sch, weeks) {
      await wait(); needAdmin(); const w = Number(weeks);
      if (!Number.isInteger(w) || w < 1 || w > 26) throw fail(400, "Las semanas de reserva deben estar entre 1 y 26.");
      const s = load(); s.schedule = Object.fromEntries(Object.entries(sch).map(([d, h]) => [d, [...new Set(h)].sort()])); s.weeksAhead = w; save();
      return { schedule: schedule(), weeksAhead: w };
    }
  }
};
