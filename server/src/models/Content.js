import { Setting } from "./Setting.js";
import { SECTIONS, defaultsFor, DEFAULT_SCHEDULE, DEFAULT_WEEKS_AHEAD } from "../../../shared/defaultContent.js";

const sectionOf = (key) => SECTIONS.find((s) => s.key === key);

export const Content = {
  schema: SECTIONS,
  has: (key) => !!sectionOf(key),
  // Valores guardados encima de los valores por defecto.
  async section(key) {
    return { ...defaultsFor(key), ...((await Setting.get(`content:${key}`)) || {}) };
  },
  async all() {
    const entries = await Promise.all(SECTIONS.map(async (s) => [s.key, await Content.section(s.key)]));
    return Object.fromEntries(entries);
  },
  // Valida y guarda solo campos conocidos, según su tipo.
  async saveSection(key, input) {
    const sec = sectionOf(key);
    const current = await Content.section(key);
    const next = { ...current };
    for (const f of sec.fields) {
      if (!(f.key in input)) continue;
      const v = input[f.key];
      if (f.type === "bool") next[f.key] = v === true;
      else if (f.type === "select") { if (f.options.some(([val]) => val === v)) next[f.key] = v; }
      else if (typeof v !== "string") continue;
      else if (f.type === "image") {
        const s = v.trim();
        if (s && !/^(\/(?!\/)|https:\/\/)/.test(s)) throw new Error(`“${f.label}”: la imagen debe subirse desde el panel o ser un enlace https.`);
        next[f.key] = s.slice(0, 500);
      } else if (f.type === "url") {
        const s = v.trim();
        if (s && !/^https?:\/\//i.test(s)) throw new Error(`“${f.label}”: debe empezar con https://`);
        next[f.key] = s.slice(0, 500);
      } else next[f.key] = v.trim().slice(0, f.type === "textarea" ? 1500 : 300);
    }
    await Setting.set(`content:${key}`, next);
    return next;
  },
  reset: (key) => Setting.set(`content:${key}`, {}),

  async schedule() {
    const saved = await Setting.get("schedule");
    return { ...DEFAULT_SCHEDULE, ...(saved || {}) };
  },
  saveSchedule: (s) => Setting.set("schedule", s),
  weeksAhead: async () => (await Setting.get("weeksAhead")) ?? DEFAULT_WEEKS_AHEAD,
  saveWeeksAhead: (n) => Setting.set("weeksAhead", n)
};
