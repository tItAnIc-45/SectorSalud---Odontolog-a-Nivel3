import { Appointment } from "../models/Appointment.js";
import { BlockedDay } from "../models/BlockedDay.js";
import { Treatment } from "../models/Treatment.js";
import { Content } from "../models/Content.js";
import { addDaysISO, bad, HttpError, isISODate, str, todayISO } from "../utils.js";
import { bookSlot } from "../services/booking.js";
import { nextFreeSlots } from "../services/slots.js";
import { buildICS } from "../services/ics.js";
import { notifyCancelled } from "../services/notifications.js";

export const AppointmentController = {
  // Horas ocupadas (sin revelar de quién son) y días bloqueados.
  async availability(req, res) {
    const { from, to } = req.query;
    if (!isISODate(from) || !isISODate(to) || to < from || to > addDaysISO(from, 62)) throw bad("Rango de fechas inválido.");
    res.json({ busy: await Appointment.busy(from, to), blocked: await BlockedDay.between(from, to) });
  },

  // Público: próximas horas libres para la página de inicio.
  nextSlots: async (_req, res) => res.json({ slots: await nextFreeSlots(6) }),

  mine: async (req, res) => res.json(await Appointment.upcomingForUser(req.user.id, todayISO())),
  history: async (req, res) => res.json(await Treatment.forUser(req.user.id)),

  async book(req, res) {
    const created = await bookSlot({ userId: req.user.id, day: req.body.day, slot: req.body.slot, service: str(req.body.service, 80) });
    res.status(201).json(created);
  },

  async cancel(req, res) {
    const a = await Appointment.findById(Number(req.params.id));
    if (!a || a.user_id !== req.user.id) throw new HttpError(404, "No encontramos esa cita.");
    if (a.status === "confirmed") {
      await Appointment.cancel(a.id);
      Appointment.findFull(a.id).then((f) => notifyCancelled(f, "patient")).catch(() => {});
    }
    res.json({ ok: true });
  },

  // Cambia una cita propia a otra hora. Primero toma la nueva (el índice único evita choques) y luego libera la anterior.
  async reschedule(req, res) {
    const old = await Appointment.findById(Number(req.params.id));
    if (!old || old.user_id !== req.user.id || old.status !== "confirmed") throw new HttpError(404, "No encontramos esa cita.");
    if (old.day === req.body.day && old.slot === req.body.slot) throw bad("Elige una hora distinta a la actual.");
    const created = await bookSlot({ userId: req.user.id, day: req.body.day, slot: req.body.slot, service: old.service, skipLimit: true });
    await Appointment.cancel(old.id);
    res.status(201).json(created);
  },

  // Descarga el archivo de calendario (.ics) de una cita propia.
  async ics(req, res) {
    const a = await Appointment.findById(Number(req.params.id));
    if (!a || a.user_id !== req.user.id || a.status !== "confirmed") throw new HttpError(404, "No encontramos esa cita.");
    const g = await Content.section("general");
    res.set({ "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="cita-${a.day}.ics"` });
    res.send(buildICS({ id: a.id, day: a.day, slot: a.slot, service: a.service, clinic: g.name, address: g.address || g.city }));
  }
};
