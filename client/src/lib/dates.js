export const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
export const startOfWeek = (d) => addDays(d, -((d.getDay() + 6) % 7)); // lunes
export const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
export const fmtLong = (iso) => { const d = fromISO(iso); return `${DAY_NAMES[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`; };
export const fmtShort = (iso) => { const d = fromISO(iso); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
export const hhmm = (t) => String(t).slice(0, 5);
export const fmtHour = (t) => { const [h, m] = hhmm(t).split(":").map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "a. m." : "p. m."}`; };
// Formato corto para botones: "lun 23 nov".
export const fmtChip = (iso) => { const d = fromISO(iso); return `${DAY_NAMES[d.getDay()].slice(0, 3).toLowerCase()} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
