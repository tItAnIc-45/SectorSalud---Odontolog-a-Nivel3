import { all, run } from "../config/db.js";

export const EmailLog = {
  add: ({ to, subject, status, detail = null }) =>
    run("INSERT INTO email_log (to_addr, subject, status, detail) VALUES (?,?,?,?)", [String(to).slice(0, 255), String(subject).slice(0, 200), status, detail && String(detail).slice(0, 300)]),
  recent: (limit = 30) => all("SELECT id, to_addr, subject, status, detail, created_at FROM email_log ORDER BY id DESC LIMIT ?", [limit])
};
