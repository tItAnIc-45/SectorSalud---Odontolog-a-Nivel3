import { all, get, run, pool } from "../config/db.js";
import {HttpError} from '../utils.js';

const FULL = `SELECT a.id, a.day, a.slot, a.service, a.status, a.assigned_by, a.branch_id, a.professional_id, u.id AS user_id,
              CASE WHEN a.status <> 'confirmed' THEN a.status ELSE COALESCE((SELECT e.next_status FROM appointment_events e WHERE e.appointment_id=a.id ORDER BY e.id DESC LIMIT 1),a.status) END AS workflow_stage,
              COALESCE(a.guest_name,u.full_name) AS full_name, COALESCE(a.guest_phone,u.phone) AS phone, COALESCE(a.guest_email,u.email) AS email
              FROM appointments a LEFT JOIN users u ON u.id = a.user_id`;

export const Appointment = {
  async create({ user_id=null, day, slot, service, branch_id='lima',professional_id='any',guest=null,assigned_by = null }) {
    // El índice único (slot_key) de la base de datos impide dobles reservas aunque dos personas hagan clic a la vez.
    const r = await run("INSERT INTO appointments (user_id, day, slot, service, slot_key, assigned_by, branch_id, professional_id, guest_name, guest_email, guest_phone) VALUES (?,?,?,?,?,?,?,?,?,?,?)", [user_id, day, slot, service, `${branch_id}|${day} ${slot}`, assigned_by,branch_id,professional_id,guest?.full_name||null,guest?.email||null,guest?.phone||null]);
    return Appointment.findById(r.insertId);
  },
  findById: (id) => get("SELECT * FROM appointments WHERE id = ?", [id]),
  // Cita con los datos del paciente (para correos y para el calendario).
  findFull: (id) => get(`${FULL} WHERE a.id = ?`, [id]),
  forProfessional: (professional_id, from, to) => all(`${FULL} WHERE a.professional_id = ? AND a.day BETWEEN ? AND ? ORDER BY a.day, a.slot`, [professional_id, from, to]),
  events: (id) => all('SELECT e.id, e.previous_status, e.next_status, e.created_at, u.full_name AS actor FROM appointment_events e LEFT JOIN users u ON e.actor_id=u.id WHERE e.appointment_id=? ORDER BY e.id DESC', [id]),
  async professionalStatus({id, professional_id, actor, expected, status, today, now}) {
    const connection=await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [[a]]=await connection.query('SELECT * FROM appointments WHERE id=? AND professional_id=? FOR UPDATE',[id,professional_id]);
      if(!a)throw new HttpError(404,'No encontramos esa cita en tu agenda.');
      const [[latest]]=await connection.query('SELECT next_status FROM appointment_events WHERE appointment_id=? ORDER BY id DESC LIMIT 1',[id]);
      const stage=latest?.next_status||a.status;
      if(a.status!=='confirmed'||stage!==expected)throw new HttpError(409,'La cita cambió. Actualiza tu agenda antes de continuar.');
      if(a.day>today||(a.day===today&&a.slot>now))throw new HttpError(400,'La asistencia se registra desde la hora de la cita.');
      const transitions={confirmed:['arrived','completed','no_show'],arrived:['in_consultation','completed'],in_consultation:['completed']};
      if(!transitions[stage]?.includes(status))throw new HttpError(400,'Registra primero el paso anterior del recorrido de atención.');
      if(['completed','no_show'].includes(status))await connection.query('UPDATE appointments SET status=? WHERE id=?',[status,id]);
      await connection.query('INSERT INTO appointment_events (appointment_id,actor_id,previous_status,next_status) VALUES (?,?,?,?)',[id,actor,stage,status]);
      await connection.commit();
    }catch(e){await connection.rollback();throw e;}finally{connection.release();}
    return Appointment.findFull(id);
  },
  upcomingForUser: (user_id, today) =>
    all(`${FULL} WHERE a.user_id = ? AND a.status = 'confirmed' AND a.day >= ? ORDER BY a.day, a.slot`, [user_id, today]),
  upcomingForGuest: (phone,today) => all("SELECT id FROM appointments WHERE guest_phone=? AND status='confirmed' AND day>=?",[phone,today]),
  busy: (from, to, branch='lima') =>
    all("SELECT day, slot FROM appointments WHERE status IN ('confirmed','completed','no_show') AND day BETWEEN ? AND ? AND branch_id=?", [from, to,branch]),
  // Al cancelar se libera la hora (slot_key = NULL).
  cancel: (id) => run("UPDATE appointments SET status = 'cancelled', slot_key = NULL WHERE id = ?", [id]),
  async setStatus(id,status,actor) {
    const connection=await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [[a]]=await connection.query('SELECT status FROM appointments WHERE id=? FOR UPDATE',[id]);
      if(!a)throw new HttpError(404,'No encontramos esa cita.');
      const [[latest]]=await connection.query('SELECT next_status FROM appointment_events WHERE appointment_id=? ORDER BY id DESC LIMIT 1',[id]);
      const previous=a.status==='confirmed'?(latest?.next_status||a.status):a.status;
      if(a.status!==status){
        await connection.query('UPDATE appointments SET status=? WHERE id=?',[status,id]);
        await connection.query('INSERT INTO appointment_events (appointment_id,actor_id,previous_status,next_status) VALUES (?,?,?,?)',[id,actor,previous,status]);
      }
      await connection.commit();
    }catch(e){await connection.rollback();throw e;}finally{connection.release();}
    return Appointment.findFull(id);
  },
  assignProfessional: (id, professional_id) => run("UPDATE appointments SET professional_id=? WHERE id=? AND status='confirmed'",[professional_id,id]),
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
