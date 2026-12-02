import { all, get, run } from "../config/db.js";

const PUBLIC = "id, email, full_name, phone, role, document_type, document_number, gender, professional_id, active, created_at";

export const User = {
  findById: (id) => get(`SELECT ${PUBLIC} FROM users WHERE id = ?`, [id]),
  findByEmail: (email) => get("SELECT * FROM users WHERE email = ?", [email]),
  findByDocument: (type, number) => get('SELECT * FROM users WHERE document_type = ? AND document_number = ?', [type, number]),
  getWithHash: (id) => get("SELECT * FROM users WHERE id = ?", [id]),
  async create({ email, password_hash, full_name, phone, role = "patient", document_type = null, document_number = null, gender = 'unspecified', professional_id = null }) {
    const r = await run("INSERT INTO users (email, password_hash, full_name, phone, role, document_type, document_number, gender, professional_id) VALUES (?,?,?,?,?,?,?,?,?)", [email, password_hash, full_name, phone, role, document_type, document_number, gender, professional_id]);
    return User.findById(r.insertId);
  },
  setPassword: (id, hash) => run("UPDATE users SET password_hash = ? WHERE id = ?", [hash, id]),
  setRole: (id, role) => run("UPDATE users SET role = ?, professional_id = NULL WHERE id = ?", [role, id]),
  updateProfile: (id, f) => run('UPDATE users SET full_name=?, email=?, phone=?, document_type=?, document_number=?, gender=? WHERE id=?', [f.full_name, f.email, f.phone, f.document_type, f.document_number, f.gender, id]),
  specialists: () => all(`SELECT ${PUBLIC} FROM users WHERE role = 'specialist' ORDER BY full_name`),
  setActive: (id, active) => run('UPDATE users SET active = ? WHERE id = ?', [active ? 1 : 0, id]),
  countAdmins: async () => (await get("SELECT COUNT(*) n FROM users WHERE role = 'admin'")).n,
  countPatients: async () => (await get("SELECT COUNT(*) n FROM users WHERE role = 'patient'")).n,
  search(q = "") {
    const like = `%${q.trim()}%`;
    return all(`SELECT ${PUBLIC} FROM users WHERE full_name LIKE ? OR email LIKE ? OR phone LIKE ?
                ORDER BY created_at DESC LIMIT 200`, [like, like, like]);
  }
};
