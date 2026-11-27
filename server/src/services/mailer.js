import nodemailer from "nodemailer";
import { MAIL } from "../config/env.js";
import { EmailLog } from "../models/EmailLog.js";

let transport = null;
const getTransport = () => {
  if (!MAIL.host) return null;
  transport ||= nodemailer.createTransport({ host: MAIL.host, port: MAIL.port, secure: MAIL.secure, auth: MAIL.user ? { user: MAIL.user, pass: MAIL.pass } : undefined });
  return transport;
};

// Envía un correo. Nunca lanza error: si falla, queda anotado en el registro del panel.
// Sin SMTP configurado, el correo se simula (consola + registro) para poder probar todo en local.
export async function sendMail({ to, subject, text, html, attachments }) {
  const list = [].concat(to).filter(Boolean);
  if (!list.length) return;
  const t = getTransport();
  for (const addr of list) {
    try {
      if (!t) {
        console.log(`\n  ✉ Correo simulado → ${addr}\n    Asunto: ${subject}\n`);
        await EmailLog.add({ to: addr, subject, status: "simulado", detail: "Sin SMTP configurado (SMTP_HOST vacío en .env)." });
      } else {
        await t.sendMail({ from: MAIL.from, to: addr, subject, text, html, attachments });
        await EmailLog.add({ to: addr, subject, status: "enviado" });
      }
    } catch (e) {
      console.error(`  ✖ No se pudo enviar el correo a ${addr}: ${e.message}`);
      await EmailLog.add({ to: addr, subject, status: "error", detail: e.message }).catch(() => {});
    }
  }
}
