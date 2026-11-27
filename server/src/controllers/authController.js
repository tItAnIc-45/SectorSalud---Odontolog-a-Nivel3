import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { issueSession, clearSession } from "../middleware/auth.js";
import { bad, HttpError, str } from "../utils.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DUMMY = bcrypt.hashSync("no-existe", 10); // evita revelar si un correo existe por el tiempo de respuesta
const normPhone = (v) => String(v || "").replace(/[\s-]/g, "").replace(/^\+?51/, "");
const view = (u) => u && { id: u.id, email: u.email, full_name: u.full_name, phone: u.phone, role: u.role };

export const AuthController = {
  me: (req, res) => res.json({ user: view(req.user) }),

  async register(req, res) {
    const email = str(req.body.email, 120).toLowerCase();
    const full_name = str(req.body.full_name, 100);
    const phone = normPhone(req.body.phone);
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!EMAIL.test(email)) throw bad("Escribe un correo válido.");
    if (full_name.length < 3) throw bad("Escribe tu nombre completo.");
    if (!/^9\d{8}$/.test(phone)) throw bad("Ingresa un celular válido de 9 dígitos (empieza con 9).");
    if (password.length < 8 || password.length > 72) throw bad("La contraseña debe tener entre 8 y 72 caracteres.");
    if (req.body.consent !== true) throw bad("Debes aceptar el uso de tus datos para crear la cuenta.");
    if (await User.findByEmail(email)) throw bad("Ya existe una cuenta con ese correo. Prueba ingresando.");
    const user = await User.create({ email, password_hash: bcrypt.hashSync(password, 12), full_name, phone });
    issueSession(res, user.id);
    res.status(201).json({ user: view(user) });
  },

  async login(req, res) {
    const email = str(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const row = await User.findByEmail(email);
    const ok = bcrypt.compareSync(password, row ? row.password_hash : DUMMY);
    if (!row || !ok) throw new HttpError(401, "Correo o contraseña incorrectos.");
    issueSession(res, row.id);
    res.json({ user: view(await User.findById(row.id)) });
  },

  logout(_req, res) { clearSession(res); res.json({ ok: true }); },

  async changePassword(req, res) {
    const { current, next } = req.body;
    const row = await User.getWithHash(req.user.id);
    if (typeof current !== "string" || !bcrypt.compareSync(current, row.password_hash)) throw bad("La contraseña actual no es correcta.");
    if (typeof next !== "string" || next.length < 8 || next.length > 72) throw bad("La nueva contraseña debe tener entre 8 y 72 caracteres.");
    await User.setPassword(row.id, bcrypt.hashSync(next, 12));
    res.json({ ok: true });
  }
};
