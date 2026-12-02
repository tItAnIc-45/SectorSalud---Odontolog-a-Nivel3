import { Appointment } from "../models/Appointment.js";
import { BlockedDay } from "../models/BlockedDay.js";
import { Service } from "../models/Service.js";
import { Content } from "../models/Content.js";
import { EXTRA_SERVICE_OPTIONS } from "../../../shared/defaultContent.js";
import { addDaysISO, bad, dow, HttpError, isHM, isISODate, mondayOf, nowHM, todayISO } from "../utils.js";
import { notifyBooked } from "./notifications.js";
import {BRANCHES,STAFF_IDS} from '../../../shared/experience.js';

// Reglas para reservar una hora. Las usan el paciente (portal) y la persona que designa turnos (panel).
// asAdmin = true: puede agendar más allá de las semanas abiertas al público y sin el tope de 5 citas.
export async function bookSlot({ userId=null, day, slot, service, branch_id='lima',professional_id='any',guest=null,notify=true,assignedBy = null, asAdmin = false, skipLimit = false }) {
  if (!isISODate(day) || !isHM(slot)) throw bad("Fecha u hora inválida.");
  const options = [...EXTRA_SERVICE_OPTIONS, ...(await Service.visible()).map((s) => s.title)];
  if (!options.includes(service)) throw bad("Elige un tratamiento de la lista.");
  if(!BRANCHES.some(b=>b.id===branch_id))throw bad('Elige una sede válida.');
  if(professional_id!=='any'&&!STAFF_IDS.includes(professional_id))throw bad('Elige un perfil válido.');

  const today = todayISO();
  if (day < today || (day === today && slot <= nowHM())) throw bad("No puedes reservar en una fecha u hora pasada.");
  if (!asAdmin) {
    const lastDay = addDaysISO(mondayOf(today), (await Content.weeksAhead()) * 7 - 1);
    if (day > lastDay) throw bad("Aún no se abren reservas para esa fecha.");
  }
  if (!((await Content.schedule())[dow(day)] || []).includes(slot)) throw bad("Esa hora no está en el horario de atención.");
  if (await BlockedDay.has(day)) throw bad("Ese día no hay atención.");
  if (!asAdmin && !skipLimit && (userId ? await Appointment.upcomingForUser(userId,today) : guest ? await Appointment.upcomingForGuest(guest.phone,today) : []).length >= 5) throw bad("Ya tienes 5 citas pendientes. Cancela una para reservar otra.");

  let created;
  try {
    created = await Appointment.create({ user_id: userId, day, slot, service, branch_id,professional_id,guest,assigned_by: assignedBy });
  } catch (e) {
    // La base de datos tiene un índice único por día y hora: dos personas no pueden tomar el mismo turno.
    if (e.code === "ER_DUP_ENTRY") throw new HttpError(409, "Esa hora ya fue tomada. Elige otra.", "SLOT_TAKEN");
    throw e;
  }
  // Los correos salen en segundo plano: si el correo falla, la cita igual queda reservada.
  if(notify)Appointment.findFull(created.id).then(notifyBooked).catch((e) => console.error("  ✖ Aviso de cita:", e.message));
  return created;
}
