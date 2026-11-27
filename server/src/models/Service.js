import { pool, all, get, run } from "../config/db.js";

export const Service = {
  all: () => all("SELECT id, icon, title, text, `position`, visible FROM services ORDER BY `position`, id"),
  visible: () => all("SELECT id, icon, title, text FROM services WHERE visible = 1 ORDER BY `position`, id"),
  count: async () => (await get("SELECT COUNT(*) n FROM services")).n,
  find: (id) => get("SELECT id, icon, title, text, `position`, visible FROM services WHERE id = ?", [id]),
  async create({ icon, title, text, visible = 1 }) {
    const pos = (await get("SELECT COALESCE(MAX(`position`), 0) + 1 p FROM services")).p;
    const r = await run("INSERT INTO services (icon, title, text, `position`, visible) VALUES (?,?,?,?,?)", [icon, title, text, pos, visible ? 1 : 0]);
    return Service.find(r.insertId);
  },
  async update(id, { icon, title, text, visible }) {
    await run("UPDATE services SET icon = ?, title = ?, text = ?, visible = ? WHERE id = ?", [icon, title, text, visible ? 1 : 0, id]);
    return Service.find(id);
  },
  remove: (id) => run("DELETE FROM services WHERE id = ?", [id]),
  async reorder(ids) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (let i = 0; i < ids.length; i++) await conn.query("UPDATE services SET `position` = ? WHERE id = ?", [i + 1, ids[i]]);
      await conn.commit();
    } catch (e) { await conn.rollback(); throw e; }
    finally { conn.release(); }
  }
};
