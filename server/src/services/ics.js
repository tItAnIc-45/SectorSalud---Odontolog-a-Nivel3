// Archivo .ics para agregar la cita al calendario del teléfono o del correo (Google, Apple, Outlook).
// Lima no tiene horario de verano: siempre es UTC-5, así que se convierte directo a UTC.
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function buildICS({ id, day, slot, service, clinic, address = "" }) {
  const start = new Date(`${day}T${String(slot).slice(0, 5)}:00-05:00`);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tu Plus//Citas//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:cita-${id}@tuplus`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`${service} · ${clinic}`)}`,
    address ? `LOCATION:${esc(address)}` : null,
    `DESCRIPTION:${esc("Si no puedes asistir, cancela tu cita desde el portal para liberar la hora.")}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].filter(Boolean).join("\r\n") + "\r\n";
}
