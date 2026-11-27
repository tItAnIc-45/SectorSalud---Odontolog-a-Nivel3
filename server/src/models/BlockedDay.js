import { all, get, run } from "../config/db.js";

export const BlockedDay = {
  between: (from, to) => all("SELECT day, reason FROM blocked_days WHERE day BETWEEN ? AND ? ORDER BY day", [from, to]),
  upcoming: (from) => all("SELECT day, reason FROM blocked_days WHERE day >= ? ORDER BY day", [from]),
  has: async (day) => !!(await get("SELECT 1 AS x FROM blocked_days WHERE day = ?", [day])),
  add: (day, reason) => run("INSERT INTO blocked_days (day, reason) VALUES (?,?) ON DUPLICATE KEY UPDATE reason = VALUES(reason)", [day, reason || null]),
  remove: (day) => run("DELETE FROM blocked_days WHERE day = ?", [day])
};
