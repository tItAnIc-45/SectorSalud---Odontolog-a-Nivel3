import { all, get, run } from "../config/db.js";

const FULL = `SELECT a.id, a.day, a.slot, a.service, a.status, a.assigned_by, u.id AS user_id, u.full_name, u.phone, u.email
              FROM appointments a JOIN users u ON u.id = a.user_id`;

export const Appointment = {
  async create({ user_id, day, slot, service, assigned_by = null }) {
    // El índice único (slot_key) de la base de datos impide dobles reservas aunque dos personas hagan clic a la vez.
    const r = await run("INSERT INTO appointments (user_id, day, slot, service, slot_key, assigned_by) VALUES (?,?,?,?,?,?)", [user_id, day, slot, service, `${day} ${slot}`, assigned_by]);
    return Appointment.findById(r.insertId);
  },
  findById: (id) => get("SELECT * FROM appointments WHERE id = ?", [id]),
  // Cita con los datos del paciente (para correos y para el calendario).
  findFull: (id) => get(`${FULL} WHERE a.id = ?`, [id]),
  upcomingForUser: (user_id, today) =>
    all("SELECT id, day, slot, service, status FROM appointments WHERE user_id = ? AND status = 'confirmed' AND day >= ? ORDER BY day, slot", [user_id, today]),
  busy: (from, to) =>
    all("SELECT day, slot FROM appointments WHERE status IN ('confirmed','completed','no_show') AND day BETWEEN ? AND ?", [from, to]),
  // Al cancelar se libera la hora (slot_key = NULL).
  cancel: (id) => run("UPDATE appointments SET status = 'cancelled', slot_key = NULL WHERE id = ?", [id]),
  setStatus: (id, status) => run("UPDATE appointments SET status = ? WHERE id = ?", [status, id]),
  list({ from, to, status }) {
    let sql = `${FULL} WHERE a.day BETWEEN ? AND ?`;
    const args = [from, to];
    // "active" = todas las que ocupan una hora (pendientes, asistidas y no asistidas).
    if (status === "active") sql += " AND a.status IN ('confirmed','completed','no_show')";
    else if (status) { sql += " AND a.status = ?"; args.push(status); }
    return all(sql + " ORDER BY a.day, a.slot", args);
  },
  forUser: (user_id) => all("SELECT id, day, slot, service, status FROM appointments WHERE user_id = ? ORDER BY day DESC, slot DESC LIMIT 100", [user_id]),
  countOn: async (day) => (await get("SELECT COUNT(*) n FROM appointments WHERE day = ? AND status IN ('confirmed','completed','no_show')", [day])).n,
  countFrom: async (day) => (await get("SELECT COUNT(*) n FROM appointments WHERE day >= ? AND status = 'confirmed'", [day])).n
};
