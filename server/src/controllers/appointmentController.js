import { Appointment } from "../models/Appointment.js";
import { BlockedDay } from "../models/BlockedDay.js";
import { Treatment } from "../models/Treatment.js";
import { Content } from "../models/Content.js";
import { addDaysISO, bad, HttpError, isISODate, str, todayISO } from "../utils.js";
import { bookSlot } from "../services/booking.js";
import { nextFreeSlots } from "../services/slots.js";
import { buildICS } from "../services/ics.js";
import { notifyCancelled } from "../services/notifications.js";
import {BRANCHES,getBranches,validateGuest} from '../../../shared/experience.js';

export const AppointmentController = {
  // Horas ocupadas (sin revelar de quién son) y días bloqueados.
  async availability(req, res) {
    const { from, to } = req.query;
    if (!isISODate(from) || !isISODate(to) || to < from || to > addDaysISO(from, 62)) throw bad("Rango de fechas inválido.");
    const branch=req.query.branch||'lima';if(!BRANCHES.some(b=>b.id===branch))throw bad('Sede inválida.');
    res.json({ busy: await Appointment.busy(from, to,branch), blocked: (await BlockedDay.between(from, to)).map(b=>({day:b.day,reason:'Sin atención'})) });
  },

  async bookGuest(req,res){
    let guest;try{guest=validateGuest(req.body);}catch(e){throw bad(e.message);}
    const created=await bookSlot({userId:req.user?.id||null,guest,notify:false,day:req.body.day,slot:req.body.slot,service:str(req.body.service,100),branch_id:req.body.branch_id,professional_id:req.body.professional_id});
    res.status(201).json({id:created.id,day:created.day,slot:created.slot,service:created.service,branch_id:created.branch_id,professional_id:created.professional_id,status:created.status});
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
    const guest=old.guest_name?{full_name:old.guest_name,email:old.guest_email,phone:old.guest_phone}:null;
    const created = await bookSlot({ userId: req.user.id, day: req.body.day, slot: req.body.slot, service: old.service, branch_id:old.branch_id,professional_id:old.professional_id,guest,notify:false,skipLimit: true });
    await Appointment.cancel(old.id);
    res.status(201).json(created);
  },

  // Descarga el archivo de calendario (.ics) de una cita propia.
  async ics(req, res) {
    const a = await Appointment.findById(Number(req.params.id));
    if (!a || a.user_id !== req.user.id || a.status !== "confirmed") throw new HttpError(404, "No encontramos esa cita.");
    const g = await Content.section("general");
    const branch=getBranches(await Content.section('branches')).find(b=>b.id===a.branch_id);
    res.set({ "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="cita-${a.day}.ics"` });
    res.send(buildICS({ id: a.id, day: a.day, slot: a.slot, service: a.service, clinic: g.name, address: branch?`${branch.address}, ${branch.city}`:g.address || g.city }));
  }
};
