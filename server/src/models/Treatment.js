import { all, get, run } from "../config/db.js";

export const Treatment = {
  forUser: (user_id) => all("SELECT id, service, notes, done_on FROM treatments WHERE user_id = ? ORDER BY done_on DESC, id DESC", [user_id]),
  async create({ user_id, service, notes, done_on }) {
    const r = await run("INSERT INTO treatments (user_id, service, notes, done_on) VALUES (?,?,?,?)", [user_id, service, notes || null, done_on]);
    return get("SELECT id, service, notes, done_on FROM treatments WHERE id = ?", [r.insertId]);
  },
  remove: (id) => run("DELETE FROM treatments WHERE id = ?", [id])
};
