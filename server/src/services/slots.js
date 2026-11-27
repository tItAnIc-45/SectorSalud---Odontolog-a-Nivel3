import { Appointment } from "../models/Appointment.js";
import { BlockedDay } from "../models/BlockedDay.js";
import { Content } from "../models/Content.js";
import { addDaysISO, dow, mondayOf, nowHM, todayISO } from "../utils.js";

// Próximas horas libres (para mostrarlas en la página de inicio sin pedir iniciar sesión).
export async function nextFreeSlots(limit = 6, perDay = 2) {
  const today = todayISO(), now = nowHM();
  const lastOpen = addDaysISO(mondayOf(today), (await Content.weeksAhead()) * 7 - 1);
  const to = lastOpen < addDaysISO(today, 28) ? lastOpen : addDaysISO(today, 28);
  const [schedule, busy, blocked] = await Promise.all([Content.schedule(), Appointment.busy(today, to), BlockedDay.between(today, to)]);
  const taken = new Set(busy.map((b) => `${b.day} ${b.slot}`));
  const off = new Set(blocked.map((b) => b.day));
  const out = [];
  for (let d = today; d <= to && out.length < limit; d = addDaysISO(d, 1)) {
    if (off.has(d)) continue;
    let onThisDay = 0;
    for (const slot of schedule[dow(d)] || []) {
      if (out.length >= limit || onThisDay >= perDay) break;
      if (d === today && slot <= now) continue;
      if (!taken.has(`${d} ${slot}`)) { out.push({ day: d, slot }); onThisDay++; }
    }
  }
  return out;
}
