import { all, get, run } from "../config/db.js";

const PUBLIC = "id, email, full_name, phone, role, created_at";

export const User = {
  findById: (id) => get(`SELECT ${PUBLIC} FROM users WHERE id = ?`, [id]),
  findByEmail: (email) => get("SELECT * FROM users WHERE email = ?", [email]),
  getWithHash: (id) => get("SELECT * FROM users WHERE id = ?", [id]),
  async create({ email, password_hash, full_name, phone, role = "patient" }) {
    const r = await run("INSERT INTO users (email, password_hash, full_name, phone, role) VALUES (?,?,?,?,?)", [email, password_hash, full_name, phone, role]);
    return User.findById(r.insertId);
  },
  setPassword: (id, hash) => run("UPDATE users SET password_hash = ? WHERE id = ?", [hash, id]),
  setRole: (id, role) => run("UPDATE users SET role = ? WHERE id = ?", [role, id]),
  countAdmins: async () => (await get("SELECT COUNT(*) n FROM users WHERE role = 'admin'")).n,
  countPatients: async () => (await get("SELECT COUNT(*) n FROM users WHERE role = 'patient'")).n,
  search(q = "") {
    const like = `%${q.trim()}%`;
    return all(`SELECT ${PUBLIC} FROM users WHERE full_name LIKE ? OR email LIKE ? OR phone LIKE ?
                ORDER BY created_at DESC LIMIT 200`, [like, like, like]);
  }
};
