import jwt from "jsonwebtoken";
import { JWT_SECRET, isProd } from "../config/env.js";
import { User } from "../models/User.js";
import { HttpError } from "../utils.js";

const COOKIE = "tp_session";
const WEEK = 7 * 24 * 3600 * 1000;

export const issueSession = (res, userId) => {
  const token = jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: isProd, maxAge: WEEK, path: "/" });
};
export const clearSession = (res) => res.clearCookie(COOKIE, { path: "/" });

// Lee la cookie y carga al usuario actual (si hay sesión válida) en req.user.
export async function loadUser(req, _res, next) {
  const token = req.cookies?.[COOKIE];
  if (token) {
    try {
      const { sub } = jwt.verify(token, JWT_SECRET);
      req.user = (await User.findById(sub)) || null;
      if (req.user && !req.user.active) req.user = null;
    } catch { req.user = null; }
  }
  next();
}
export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, "Inicia sesión para continuar."));
  next();
}
export function requireAdmin(req, _res, next) {
  if (!req.user) return next(new HttpError(401, "Inicia sesión para continuar."));
  if (req.user.role !== "admin") return next(new HttpError(403, "No tienes permiso para esta acción."));
  next();
}
export function requireSpecialist(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Inicia sesión para continuar.'));
  if (req.user.role !== 'specialist' || !req.user.professional_id) return next(new HttpError(403, 'Este acceso es solo para especialistas habilitados.'));
  next();
}
