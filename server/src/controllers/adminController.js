import { Appointment } from "../models/Appointment.js";
import { BlockedDay } from "../models/BlockedDay.js";
import { Treatment } from "../models/Treatment.js";
import { User } from "../models/User.js";
import { Content } from "../models/Content.js";
import { EmailLog } from "../models/EmailLog.js";
import { Setting } from "../models/Setting.js";
import { addDaysISO, bad, HttpError, isHM, isISODate, str, todayISO } from "../utils.js";
import { bookSlot } from "../services/booking.js";
import { notifyCancelled, staffEmail } from "../services/notifications.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const AdminController = {
  async stats(_req, res) {
    const today = todayISO();
    res.json({
      patients: await User.countPatients(),
      today: await Appointment.countOn(today),
      upcoming: await Appointment.countFrom(today),
      todayList: await Appointment.list({ from: today, to: today, status: "active" })
    });
  },

  // --- Citas ---
  // Marca la asistencia: "completed" (asistió), "no_show" (no vino) o "confirmed" (deshacer).
  async setAppointmentStatus(req, res) {
    const a = await Appointment.findById(Number(req.params.id));
    if (!a || a.status === "cancelled") throw new HttpError(404, "No encontramos esa cita.");
    if (!["confirmed", "completed", "no_show"].includes(req.body.status)) throw bad("Estado inválido.");
    await Appointment.setStatus(a.id, req.body.status, req.user.id);
    res.json(await Appointment.findFull(a.id));
  },
  async appointments(req, res) {
    const today = todayISO();
    const from = isISODate(req.query.from) ? req.query.from : today;
    const to = isISODate(req.query.to) ? req.query.to : addDaysISO(from, 30);
    const status = ["confirmed", "cancelled"].includes(req.query.status) ? req.query.status : null;
    res.json(await Appointment.list({ from, to, status }));
  },
  async cancelAppointment(req, res) {
    const a = await Appointment.findById(Number(req.params.id));
    if (!a) throw new HttpError(404, "Cita no encontrada.");
    if (a.status === "confirmed") {
      await Appointment.cancel(a.id);
      Appointment.findFull(a.id).then((f) => notifyCancelled(f, "admin")).catch(() => {});
    }
    res.json({ ok: true });
  },

  // Designar un turno a un paciente desde el panel. Si la hora ya está tomada, la base de datos lo impide (409).
  async assignAppointment(req, res) {
    const patient = await User.findById(Number(req.body.user_id));
    if (!patient) throw bad("Elige un paciente de la lista.");
    const created = await bookSlot({ userId: patient.id, day: req.body.day, slot: req.body.slot, service: str(req.body.service, 100), branch_id:req.body.branch_id,professional_id:req.body.professional_id,assignedBy: req.user.id, asAdmin: true });
    res.status(201).json(await Appointment.findFull(created.id));
  },

  // Calendario del mes: citas confirmadas, días bloqueados y horario, todo en una sola respuesta.
  async calendar(req, res) {
    const month = /^\d{4}-\d{2}$/.test(req.query.month || "") ? req.query.month : todayISO().slice(0, 7);
    const from = `${month}-01`;
    const to = addDaysISO(`${new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 1)).toISOString().slice(0, 7)}-01`, -1);
    res.json({
      month, from, to,
      appointments: await Appointment.list({ from, to, status: "active" }),
      blocked: await BlockedDay.between(from, to),
      schedule: await Content.schedule()
    });
  },

  // Avisos por correo: quién recibe cada cita nueva y registro de lo enviado.
  async notifySettings(_req, res) { res.json({ email: await staffEmail(), emails: await EmailLog.recent(30) }); },
  async saveNotify(req, res) {
    const email = str(req.body.email, 120).toLowerCase();
    if (email && !EMAIL.test(email)) throw bad("Escribe un correo válido.");
    await Setting.set("notifyEmail", email);
    res.json({ email, emails: await EmailLog.recent(30) });
  },

  // --- Pacientes e historial ---
  patients: async (req, res) => res.json(await User.search(str(req.query.q, 60))),
  async patient(req, res) {
    const u = await User.findById(Number(req.params.id));
    if (!u) throw new HttpError(404, "Paciente no encontrado.");
    res.json({ user: u, treatments: await Treatment.forUser(u.id), appointments: await Appointment.forUser(u.id) });
  },
  async addTreatment(req, res) {
    const u = await User.findById(Number(req.params.id));
    if (!u) throw new HttpError(404, "Paciente no encontrado.");
    const service = str(req.body.service, 100), notes = str(req.body.notes, 600);
    const done_on = isISODate(req.body.done_on) ? req.body.done_on : todayISO();
    if (!service) throw bad("Indica el tratamiento realizado.");
    res.status(201).json(await Treatment.create({ user_id: u.id, service, notes, done_on }));
  },
  async deleteTreatment(req, res) { await Treatment.remove(Number(req.params.id)); res.json({ ok: true }); },
  async setRole(req, res) {
    const u = await User.findById(Number(req.params.id));
    const role = req.body.role;
    if (!u) throw new HttpError(404, "Usuario no encontrado.");
    if (!["admin", "patient"].includes(role)) throw bad("Rol inválido.");
    if (u.id === req.user.id) throw bad("No puedes cambiar tu propio rol.");
    await User.setRole(u.id, role); res.json(await User.findById(u.id));
  },

  // --- Días bloqueados y horario ---
  blocked: async (_req, res) => res.json(await BlockedDay.upcoming(todayISO())),
  async block(req, res) {
    if (!isISODate(req.body.day)) throw bad("Fecha inválida.");
    await BlockedDay.add(req.body.day, str(req.body.reason, 100)); res.status(201).json(await BlockedDay.upcoming(todayISO()));
  },
  async unblock(req, res) { await BlockedDay.remove(req.params.day); res.json(await BlockedDay.upcoming(todayISO())); },

  schedule: async (_req, res) => res.json({ schedule: await Content.schedule(), weeksAhead: await Content.weeksAhead() }),
  async saveSchedule(req, res) {
    const input = req.body.schedule || {}, out = {};
    for (let d = 0; d <= 6; d++) {
      const hours = Array.isArray(input[d]) ? input[d] : [];
      if (!hours.every(isHM)) throw bad("Las horas deben tener formato HH:MM, por ejemplo 09:00.");
      out[d] = [...new Set(hours)].sort();
    }
    const weeks = Number(req.body.weeksAhead);
    if (!Number.isInteger(weeks) || weeks < 1 || weeks > 26) throw bad("Las semanas de reserva deben estar entre 1 y 26.");
    await Content.saveSchedule(out); await Content.saveWeeksAhead(weeks);
    res.json({ schedule: out, weeksAhead: weeks });
  }
};
