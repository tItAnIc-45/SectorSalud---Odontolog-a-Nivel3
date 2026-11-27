import { HttpError } from "../utils.js";
import { isProd } from "../config/env.js";

export const notFound = (_req, _res, next) => next(new HttpError(404, "No encontrado."));

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, code: err.code });
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Datos inválidos." });
  if (err?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Ese registro ya existe." });
  console.error(err);
  res.status(500).json({ error: isProd ? "Ocurrió un error en el servidor." : String(err?.message || err) });
}
