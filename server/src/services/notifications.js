import { PUBLIC_URL, NOTIFY_EMAIL } from "../config/env.js";
import { Content } from "../models/Content.js";
import { Setting } from "../models/Setting.js";
import { sendMail } from "./mailer.js";
import { buildICS } from "./ics.js";
import { escapeHtml as h, fmtHour, fmtLong } from "./format.js";
import {getBranches} from '../../../shared/experience.js';

export const staffEmail = async () => (await Setting.get("notifyEmail")) || NOTIFY_EMAIL || "";

const wrap = (title, rows, footer) => `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:auto;color:#122c3d">
  <div style="background:#122c3d;color:#fff;padding:18px 24px;border-radius:12px 12px 0 0;font-size:18px">${h(title)}</div>
  <div style="border:1px solid #e3e9e7;border-top:0;padding:22px 24px;border-radius:0 0 12px 12px">
    <table style="width:100%;border-collapse:collapse;font-size:15px">${rows.map(([k, v]) =>
      `<tr><td style="padding:7px 0;color:#5d727a;width:38%">${h(k)}</td><td style="padding:7px 0"><strong>${h(v)}</strong></td></tr>`).join("")}</table>
    <p style="font-size:13px;color:#5d727a;margin:18px 0 0;line-height:1.6">${footer}</p>
  </div>
</div>`;

const when = (a) => `${fmtLong(a.day)}, ${fmtHour(a.slot)}`;

// Cita nueva: confirmación al paciente (con archivo de calendario) y aviso a quien designa los turnos.
export async function notifyBooked(a) {
  const g = await Content.section("general");
  const branch=getBranches(await Content.section('branches')).find(b=>b.id===(a.branch_id||'lima'));
  const place=branch?`${branch.address}, ${branch.city}`:g.address || g.city;
  const ics = buildICS({ id: a.id, day: a.day, slot: a.slot, service: a.service, clinic: g.name, address: place });
  const first = a.full_name.split(" ")[0];

  await sendMail({
    to: a.email,
    subject: `Tu cita está confirmada: ${when(a)}`,
    text: `Hola ${first},\n\nTu cita quedó confirmada.\n\nDía y hora: ${when(a)}\nTratamiento: ${a.service}\nLugar: ${place}\n\nSi no puedes asistir, cancélala desde tu portal para liberar la hora: ${PUBLIC_URL}/portal\n\n${g.name}`,
    html: wrap("Tu cita está confirmada", [["Día y hora", when(a)], ["Tratamiento", a.service], ["Lugar", place]],
      `Hola ${h(first)}, adjuntamos un archivo para agregar la cita a tu calendario. Si no puedes asistir, cancélala desde <a href="${PUBLIC_URL}/portal">tu portal</a> para liberar la hora.`),
    attachments: [{ filename: "cita.ics", content: ics, contentType: "text/calendar; charset=utf-8; method=PUBLISH" }]
  });

  const staff = await staffEmail();
  if (staff) await sendMail({
    to: staff,
    subject: `Nueva cita: ${a.full_name}, ${when(a)}`,
    text: `Se reservó una cita.\n\nPaciente: ${a.full_name}\nTeléfono: ${a.phone}\nCorreo: ${a.email}\nDía y hora: ${when(a)}\nTratamiento: ${a.service}\n\nRevísala en el calendario: ${PUBLIC_URL}/admin/calendario`,
    html: wrap("Nueva cita reservada", [["Paciente", a.full_name], ["Teléfono", a.phone || "–"], ["Correo", a.email], ["Día y hora", when(a)], ["Tratamiento", a.service],["Sede",place]],
      `Revísala en el <a href="${PUBLIC_URL}/admin/calendario">calendario del panel</a> antes de asignar otro turno.`)
  });
}

// Cita cancelada: aviso a quien designa los turnos y, si la canceló la clínica, también al paciente.
export async function notifyCancelled(a, by = "patient") {
  const g = await Content.section("general");
  const staff = await staffEmail();
  if (staff) await sendMail({
    to: staff,
    subject: `Cita cancelada: ${a.full_name}, ${when(a)}`,
    text: `Se canceló una cita y la hora quedó libre.\n\nPaciente: ${a.full_name}\nDía y hora: ${when(a)}\nTratamiento: ${a.service}\nCanceló: ${by === "patient" ? "el paciente" : "la clínica"}`,
    html: wrap("Cita cancelada", [["Paciente", a.full_name], ["Día y hora", when(a)], ["Tratamiento", a.service], ["Canceló", by === "patient" ? "El paciente" : "La clínica"]], "La hora ya está libre para otro paciente.")
  });
  if (by === "admin") await sendMail({
    to: a.email,
    subject: `Tu cita del ${fmtLong(a.day)} fue cancelada`,
    text: `Hola ${a.full_name.split(" ")[0]},\n\nTu cita del ${when(a)} fue cancelada por la clínica. Puedes elegir otra hora desde tu portal: ${PUBLIC_URL}/portal\n\n${g.name}`,
    html: wrap("Tu cita fue cancelada", [["Día y hora", when(a)], ["Tratamiento", a.service]], `Puedes elegir otra hora desde <a href="${PUBLIC_URL}/portal">tu portal</a>.`)
  });
}
