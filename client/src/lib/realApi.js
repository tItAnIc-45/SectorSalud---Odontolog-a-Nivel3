// Cliente del servidor real (Express + MySQL). Se usa cuando USE_BACKEND es true (src/lib/config.js).
async function request(method, url, body, isForm = false) {
  let res;
  try {
    res = await fetch(`/api${url}`, {
      method,
      credentials: "same-origin",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined
    });
  } catch {
    throw new Error("No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.");
  }
  let data = null;
  try { data = await res.json(); } catch { /* sin cuerpo */ }
  if (!res.ok) {
    const e = new Error(data?.error || "Ocurrió un error. Inténtalo de nuevo.");
    e.status = res.status; e.code = data?.code;
    throw e;
  }
  return data;
}
const get = (u) => request("GET", u);
const post = (u, b) => request("POST", u, b ?? {});
const put = (u, b) => request("PUT", u, b);
const del = (u) => request("DELETE", u);

export const realApi = {
  // Público
  site: () => get("/site"),
  blog: () => get("/blog"),
  post: (slug) => get(`/blog/${encodeURIComponent(slug)}`),
  nextSlots: async () => (await get("/next-slots")).slots,

  // Cuenta
  me: async () => (await get("/auth/me")).user,
  signUp: async (data) => (await post("/auth/register", data)).user,
  signIn: async (data) => (await post("/auth/login", data)).user,
  signOut: () => post("/auth/logout"),
  updateProfile: async (data) => (await put('/auth/profile', data)).user,
  changePassword: (current, next) => post("/auth/password", { current, next }),
  specialist: {
    appointments: (from, to) => get(`/specialist/appointments?${new URLSearchParams({from, to})}`),
    events: id => get(`/specialist/appointments/${id}/events`),
    setStatus: (id, status, expected) => post(`/specialist/appointments/${id}/status`, {status, expected})
  },

  // Paciente
  getTreatments: () => get("/treatments/mine"),
  getMyAppointments: () => get("/appointments/mine"),
  getAvailability: (from, to, branch = 'lima') => get(`/availability?${new URLSearchParams({from,to,branch})}`),
  bookGuest: (data) => post('/appointments/guest', data),
  book: (data) => post("/appointments", data),
  cancel: (id) => post(`/appointments/${id}/cancel`),
  reschedule: (id, data) => post(`/appointments/${id}/reschedule`, data),
  icsUrl: (id) => `/api/appointments/${id}/ics`,

  // Administrador
  admin: {
    specialists: () => get('/admin/specialists'),
    createSpecialist: (data) => post('/admin/specialists', data),
    setSpecialistActive: (id, active) => put(`/admin/specialists/${id}/active`, {active}),
    stats: () => get("/admin/stats"),
    content: () => get("/admin/content"),
    saveSection: (key, values) => put(`/admin/content/${key}`, values),
    resetSection: (key) => del(`/admin/content/${key}`),
    services: () => get("/admin/services"),
    createService: (s) => post("/admin/services", s),
    updateService: (id, s) => put(`/admin/services/${id}`, s),
    deleteService: (id) => del(`/admin/services/${id}`),
    reorderServices: (ids) => put("/admin/services/order", { ids }),
    posts: () => get("/admin/posts"),
    createPost: (p) => post("/admin/posts", p),
    updatePost: (id, p) => put(`/admin/posts/${id}`, p),
    deletePost: (id) => del(`/admin/posts/${id}`),
    upload: (file) => { const f = new FormData(); f.append("file", file); return request("POST", "/admin/upload", f, true); },
    media: () => get("/admin/media"),
    deleteMedia: (name) => del(`/admin/media/${name}`),
    appointments: (q) => get(`/admin/appointments?${new URLSearchParams(q)}`),
    setAppointmentStatus: (id, status) => post(`/admin/appointments/${id}/status`, { status }),
    cancelAppointment: (id) => post(`/admin/appointments/${id}/cancel`),
    assignAppointment: (data) => post("/admin/appointments", data),
    assignProfessional: (id, professional_id) => put(`/admin/appointments/${id}/professional`, {professional_id}),
    calendar: (month) => get(`/admin/calendar?month=${month}`),
    notify: () => get("/admin/notify"),
    saveNotify: (email) => put("/admin/notify", { email }),
    patients: (q = "") => get(`/admin/patients?q=${encodeURIComponent(q)}`),
    patient: (id) => get(`/admin/patients/${id}`),
    addTreatment: (id, t) => post(`/admin/patients/${id}/treatments`, t),
    deleteTreatment: (id) => del(`/admin/treatments/${id}`),
    setRole: (id, role) => put(`/admin/patients/${id}/role`, { role }),
    blocked: () => get("/admin/blocked"),
    block: (day, reason) => post("/admin/blocked", { day, reason }),
    unblock: (day) => del(`/admin/blocked/${day}`),
    schedule: () => get("/admin/schedule"),
    saveSchedule: (schedule, weeksAhead) => put("/admin/schedule", { schedule, weeksAhead })
  }
};

