import { TZ } from "./config/env.js";

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}
export const bad = (msg, code) => new HttpError(400, msg, code);

// Fechas en hora de Lima, en formato AAAA-MM-DD y HH:MM.
export const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
export const nowHM = () => new Date().toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });

export const isISODate = (s) => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
export const isHM = (s) => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export const dow = (iso) => new Date(iso + "T00:00:00Z").getUTCDay();
export const addDaysISO = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const mondayOf = (iso) => addDaysISO(iso, -((dow(iso) + 6) % 7));

export const str = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
